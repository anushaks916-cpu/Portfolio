import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import Lenis from 'lenis';
import { ScrollTrigger, gsap, prefersReducedMotion } from '../core/gsap';
import { ThemeService } from '../core/theme.service';
import { pointer, prefs, progress, theme } from './desk-state';

/** Show the page after this long even if the scene has not reported its first frame. */
const READY_TIMEOUT = 8000;

/** The screens are painted on canvas, which does not wait for web fonts by itself. */
const SCREEN_FONTS = [
  '400 20px "Inter Tight Variable"',
  '600 20px "Inter Tight Variable"',
  '400 20px "JetBrains Mono Variable"',
];

/**
 * The live 3D desk behind the whole page. The camera moves from chapter to chapter as you scroll.
 * Browsers without WebGL 2 get a still photo of the same desk.
 */
@Component({
  selector: 'app-desk',
  template: `
    @if (failed()) {
      <div class="still" [style.background-image]="stillPhoto()"></div>
    } @else {
      <canvas #canvas [class.ready]="ready()"></canvas>
    }
  `,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      z-index: 0;
      background: var(--backdrop);
      pointer-events: none;
    }
    canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      transition: opacity 0.7s var(--ease);
    }
    canvas.ready {
      opacity: 1;
    }
    .still {
      position: absolute;
      inset: 0;
      background: 100% 50% / cover no-repeat;
    }
    @media (orientation: portrait) and (max-width: 1366px), (max-width: 599px) {
      /* The large viewport height keeps the desk still while a phone's address bar slides away. */
      :host {
        inset: 0 0 auto;
        height: 100lvh;
      }
      .still {
        background-position: 62% 0;
        background-size: auto 50svh;
      }
    }
  `,
  host: { 'aria-hidden': 'true' },
})
export class Desk {
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly destroyRef = inject(DestroyRef);
  private readonly currentTheme = inject(ThemeService).theme;

  protected readonly ready = signal(false);
  protected readonly failed = signal(false);
  protected readonly stillPhoto = computed(
    () => `url(desk/still-${this.currentTheme() === 'light' ? 'day' : 'night'}.webp)`,
  );

  constructor() {
    effect(() => {
      theme.mode = this.currentTheme();
    });
    afterNextRender(() => {
      prefs.reduced = prefersReducedMotion();
      this.followScroll();
      void this.startScene();
    });
  }

  private async startScene(): Promise<void> {
    const canvas = this.canvas()?.nativeElement;
    if (!canvas || !('WebGL2RenderingContext' in window)) {
      this.failed.set(true);
      return;
    }
    const timer = setTimeout(() => this.ready.set(true), READY_TIMEOUT);
    this.destroyRef.onDestroy(() => clearTimeout(timer));
    try {
      const [{ createScene }] = await Promise.all([
        import('./scene.js'),
        // A missing font only changes how the screens look, so it never stops the scene.
        ...SCREEN_FONTS.map((font) => document.fonts.load(font).catch(() => [])),
      ]);
      if (this.destroyRef.destroyed) {
        return;
      }
      const scene = createScene(canvas, () => this.ready.set(true));
      this.destroyRef.onDestroy(() => scene.destroy());
      await scene.start.catch((error) => {
        scene.destroy();
        throw error;
      });
    } catch (error) {
      console.error('The live desk could not start, showing the still photo instead.', error);
      this.failed.set(true);
    }
  }

  /** Drives the camera from the scroll position, tracks the pointer and smooths wheel scrolling. */
  private followScroll(): void {
    const sections = gsap.utils.toArray<HTMLElement>('main section');
    const measure = () => {
      const distance = Math.max(1, ScrollTrigger.maxScroll(window));
      progress.stops = sections.map((section) =>
        gsap.utils.clamp(0, 1, (section.getBoundingClientRect().top + scrollY) / distance),
      );
    };
    measure();
    ScrollTrigger.addEventListener('refreshInit', measure);

    const context = gsap.context(() => {
      if (prefs.reduced) {
        // The camera cuts from section to section instead of travelling.
        sections.forEach((trigger, index) =>
          ScrollTrigger.create({
            trigger,
            start: 'top center',
            end: 'bottom center',
            onToggle: ({ isActive }) => {
              if (isActive) {
                progress.p = progress.stops[index];
              }
            },
          }),
        );
        return;
      }
      // `scrub: 1` lets the camera take a second to catch up with the page.
      gsap.to(progress, {
        p: 1,
        ease: 'none',
        scrollTrigger: { trigger: 'main', start: 'top top', end: 'bottom bottom', scrub: 1 },
      });
    });

    const movePointer = (event: PointerEvent) => {
      pointer.x = (event.clientX / innerWidth) * 2 - 1;
      pointer.y = 1 - (event.clientY / innerHeight) * 2;
    };
    addEventListener('pointermove', movePointer, { passive: true });

    const stopSmoothScroll = prefs.reduced ? undefined : this.smoothScroll();
    void document.fonts?.ready.then(() => ScrollTrigger.refresh());

    this.destroyRef.onDestroy(() => {
      ScrollTrigger.removeEventListener('refreshInit', measure);
      removeEventListener('pointermove', movePointer);
      stopSmoothScroll?.();
      context.revert();
    });
  }

  /** Lenis runs on GSAP's clock, so the page and the animations move in the same frame. */
  private smoothScroll(): () => void {
    const lenis = new Lenis({ duration: 1.25, easing: (t) => 1 - (1 - t) ** 4, anchors: true });
    const tick = (seconds: number) => lenis.raf(seconds * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }
}

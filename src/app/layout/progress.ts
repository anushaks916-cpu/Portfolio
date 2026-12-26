import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { gsap } from '../core/gsap';

/** Thin bar along the top edge showing how far down the page you are. */
@Component({
  selector: 'app-progress',
  template: `<div #fill class="fill"></div>`,
  styles: `
    :host {
      position: fixed;
      inset: 0 0 auto;
      z-index: 11;
      height: 2px;
      pointer-events: none;
    }
    .fill {
      height: 100%;
      background: var(--accent);
      transform: scaleX(0);
      transform-origin: left;
    }
  `,
  host: { 'aria-hidden': 'true' },
})
export class Progress {
  private readonly fill = viewChild.required<ElementRef<HTMLElement>>('fill');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const tween = gsap.to(this.fill().nativeElement, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: true },
      });
      destroyRef.onDestroy(() => {
        tween.scrollTrigger?.kill();
        tween.kill();
      });
    });
  }
}

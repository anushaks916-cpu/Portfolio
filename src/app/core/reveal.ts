import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';
import { gsap, prefersReducedMotion } from './gsap';

/**
 * Plays an entrance the first time the element scrolls into view.
 * - `rise` (default) fades the element in while it moves up a little.
 * - `fade` only fades it in.
 * - `lines` slides each line of a headline up from behind its mask (`.lines` in `styles.scss`).
 */
@Directive({ selector: '[appReveal]' })
export class Reveal {
  readonly appReveal = input<'rise' | 'fade' | 'lines' | ''>('');
  /** Seconds to wait once the element is in view. */
  readonly revealDelay = input(0);

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (prefersReducedMotion()) {
        return;
      }
      const shared: gsap.TweenVars = {
        delay: this.revealDelay(),
        ease: 'expo.out',
        clearProps: 'all',
        // Not `clamp(...)`: that would leave the hero waiting for the first scroll.
        scrollTrigger: { trigger: element, start: 'top 88%', once: true },
      };
      const kind = this.appReveal() || 'rise';
      const entrance =
        kind === 'lines'
          ? gsap.from(element.querySelectorAll(':scope > span > span'), {
              ...shared,
              yPercent: 125,
              duration: 1.1,
              stagger: 0.09,
            })
          : gsap.from(element, {
              ...shared,
              autoAlpha: 0,
              y: kind === 'rise' ? 18 : 0,
              duration: 0.9,
            });
      destroyRef.onDestroy(() => {
        entrance.scrollTrigger?.kill();
        entrance.kill();
      });
    });
  }
}

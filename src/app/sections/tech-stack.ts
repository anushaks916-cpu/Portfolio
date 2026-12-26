import { Component } from '@angular/core';
import { TECH_STACK } from '../core/portfolio.data';
import { Reveal } from '../core/reveal';

@Component({
  selector: 'app-tech-stack',
  imports: [Reveal],
  template: `
    <section id="tech-stack" class="section" aria-labelledby="tech-stack-title">
      <div class="copy">
        <p class="eyebrow" appReveal>Tech stack</p>
        <h2 id="tech-stack-title" class="title lines" appReveal="lines">
          <span><span>The stack I</span></span> <span><span>build with</span></span>
        </h2>
        <dl class="rows" appReveal [revealDelay]="0.2">
          @for (row of stack; track row.area) {
            <div>
              <dt>{{ row.area }}</dt>
              <dd>{{ row.tools }}</dd>
            </div>
          }
        </dl>
      </div>
    </section>
  `,
  styles: `
    .rows > div {
      display: grid;
      grid-template-columns: 139px 1fr;
      gap: 16px;
      padding-block: 7.5px;
      line-height: 23px;
    }
    dd {
      letter-spacing: -0.028em;
    }
    dt {
      font-weight: 600;
    }
    @media (orientation: portrait) and (max-width: 1366px), (max-width: 599px) {
      .rows > div {
        grid-template-columns: 119px 1fr;
      }
    }
  `,
})
export class TechStack {
  protected readonly stack = TECH_STACK;
}

import { Component } from '@angular/core';
import { EXPERIENCE } from '../core/portfolio.data';
import { Reveal } from '../core/reveal';

@Component({
  selector: 'app-experience',
  imports: [Reveal],
  template: `
    <section id="experience" class="section" aria-labelledby="experience-title">
      <div class="copy">
        <p class="eyebrow" appReveal>Work experience</p>
        <h2 id="experience-title" class="title lines" appReveal="lines">
          <span
            ><span>{{ experience.company }}</span></span
          >
        </h2>
        <ul class="rows" appReveal [revealDelay]="0.2">
          @for (role of experience.roles; track role.title) {
            <li class="role">
              <strong>{{ role.title }}</strong>
              <span>{{ role.period }}</span>
            </li>
          }
          @for (highlight of experience.highlights; track highlight) {
            <li class="highlight">
              <svg viewBox="0 0 12 12" aria-hidden="true"><path d="m1.5 6.5 3 3 6-7" /></svg>
              {{ highlight }}
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: `
    .role {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      column-gap: 16px;
      padding-block: 9px;
      line-height: 23px;
    }
    .highlight {
      display: grid;
      grid-template-columns: 12px 1fr;
      gap: 16px;
      padding-block: 7.5px;
      letter-spacing: -0.026em;
      line-height: 23px;
    }
    svg {
      width: 12px;
      margin-top: 5px;
      fill: none;
      stroke: var(--accent);
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `,
})
export class Experience {
  protected readonly experience = EXPERIENCE;
}

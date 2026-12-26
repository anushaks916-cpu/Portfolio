import { Component } from '@angular/core';
import { PROFILE } from '../core/portfolio.data';
import { Reveal } from '../core/reveal';

@Component({
  selector: 'app-hero',
  imports: [Reveal],
  template: `
    <section id="start" class="section">
      <div class="copy">
        <!-- <p class="status" appReveal="fade" [revealDelay]="0.2">
          <code>{{ profile.role }}</code> · {{ profile.location }}
        </p> -->
        <h1 class="display lines" appReveal="lines" [revealDelay]="0.15">
          <span
            ><span
              ><span class="keyword">const</span> dev =
              <span class="string">'{{ profile.shortName }}'</span>;<span
                class="cursor"
                aria-hidden="true"
              ></span></span
          ></span>
        </h1>
        <div appReveal [revealDelay]="0.6">
          <p class="lead">
            I’m {{ profile.name }}, a frontend developer with 3.5+ years in Angular, React and
            TypeScript, building enterprise web and hybrid mobile apps.
          </p>
          <div class="buttons">
            <a class="button" href="#projects">
              See my projects
              <svg class="arrow" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2 10 10 2M3.5 2H10v6.5" />
              </svg>
            </a>
            <a class="button button--glass" href="#contact">Get in touch</a>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .status {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      height: 40px;
      padding-inline: 14px;
      border: 1px solid var(--glass-line);
      border-radius: 999px;
      background: var(--glass);
      font-size: 13px;

      &::before {
        content: '';
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #7fe0b0;
        box-shadow: 0 0 0 3px rgb(127 224 176 / 25%);
      }
    }
    code,
    .display {
      font-family: 'JetBrains Mono Variable', ui-monospace, monospace;
    }
    code {
      color: var(--accent);
      letter-spacing: -0.03em;
    }
    .display {
      margin-top: 19px;
      /* One line, as wide as the space beside the desk. */
      width: max-content;
      // font-size: 3.1vw;
      line-height: 1.15;
      white-space: nowrap;
    }
    .keyword {
      color: var(--code-keyword);
    }
    .string {
      color: var(--code-string);
    }
    .cursor {
      display: inline-block;
      width: 0.08em;
      height: 1em;
      margin-left: 0.08em;
      background: var(--accent);
      vertical-align: -0.15em;
      animation: blink 1.1s steps(1) infinite;
    }
    @keyframes blink {
      50% {
        opacity: 0;
      }
    }
    .lead {
      max-width: min(400px, 31vw);
      margin-top: 22px;
      font-size: 17px;
      line-height: 30px;
    }
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 32px;
    }
    @media (orientation: portrait) and (max-width: 1366px), (max-width: 599px) {
      .lead {
        max-width: none;
        margin-top: 11px;
        line-height: 27px;
      }
      .display {
        margin-top: 12px;
        font-size: min(7.2vw, 54px);
      }
      .buttons {
        margin-top: 19px;
      }
      .button {
        padding-inline: 20px;
      }
    }
  `,
})
export class Hero {
  protected readonly profile = PROFILE;
}

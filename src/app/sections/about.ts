import { Component, effect, signal } from '@angular/core';
import { Reveal } from '../core/reveal';
import { ABOUT_FILES } from '../desk/about-files';
import { about } from '../desk/desk-state';

@Component({
  selector: 'app-about',
  imports: [Reveal],
  template: `
    <section id="about" class="section section--right" aria-labelledby="about-title">
      <div class="copy">
        <p class="eyebrow" appReveal>About</p>
        <h2 id="about-title" class="title lines" appReveal="lines">
          <span><span>Frontend developer</span></span> <span><span>for Angular</span></span>
          <span><span>and React</span></span>
        </h2>
        <div appReveal [revealDelay]="0.2">
          <p class="lead">
            I have 3.5+ years of experience building enterprise web apps, single page applications
            and hybrid mobile apps. I work on reusable components, state management, REST APIs and
            performance.
          </p>
          <div class="files" role="group" aria-label="Open a file on the laptop">
            @for (file of files; track file.name) {
              <button
                type="button"
                class="file"
                [style.--swatch]="file.color"
                [attr.aria-pressed]="active() === $index"
                (mouseenter)="active.set($index)"
                (focus)="active.set($index)"
                (click)="active.set($index)"
              >
                {{ file.label }}
              </button>
            }
          </div>
          <p class="hint">{{ touch ? 'Tap' : 'Point at' }} a button to load it on the laptop.</p>
        </div>
      </div>
    </section>
  `,
  styles: `
    .lead {
      max-width: min(404px, 31vw);
      margin-top: 17px;
      font-size: 17px;
      line-height: 29px;
    }
    .files {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      max-width: 404px;
      margin-top: 22px;
    }
    .file {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      min-height: 40px;
      padding: 0 15px;
      border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
      border-radius: 20px;
      background: none;
      color: inherit;
      font:
        500 14px 'JetBrains Mono Variable',
        ui-monospace,
        monospace;
      letter-spacing: -0.03em;
      cursor: pointer;
      transition:
        background 0.3s var(--ease),
        border-color 0.3s var(--ease);
    }
    .file::before {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--swatch);
      content: '';
    }
    .file:hover,
    .file[aria-pressed='true'] {
      background: var(--row);
    }
    .file[aria-pressed='true'] {
      border-color: var(--accent);
    }
    @media (orientation: portrait) and (max-width: 1366px), (max-width: 599px) {
      .lead {
        max-width: none;
        margin-top: 12px;
        font-size: 16px;
        line-height: 25.5px;
      }
    }
  `,
})
export class About {
  protected readonly files = ABOUT_FILES;
  protected readonly touch = matchMedia('(pointer: coarse)').matches;
  /** Index of the file open on the laptop. */
  protected readonly active = signal(0);

  constructor() {
    effect(() => {
      about.file = this.active();
    });
  }
}

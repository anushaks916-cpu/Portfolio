import { Component } from '@angular/core';
import { PROFILE } from '../core/portfolio.data';
import { Reveal } from '../core/reveal';

@Component({
  selector: 'app-contact',
  imports: [Reveal],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  protected readonly profile = PROFILE;
  protected readonly touch = matchMedia('(pointer: coarse)').matches;
  /** A new Gmail message on computers. Phones open their mail app, which Gmail's web link can't. */
  protected readonly emailLink = this.touch
    ? `mailto:${PROFILE.email}`
    : `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(PROFILE.email)}`;
}

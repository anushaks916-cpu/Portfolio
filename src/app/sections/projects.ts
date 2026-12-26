import { NgTemplateOutlet } from '@angular/common';
import { Component, effect, signal } from '@angular/core';
import { PROJECTS } from '../core/portfolio.data';
import { Reveal } from '../core/reveal';
import { work } from '../desk/desk-state';

@Component({
  selector: 'app-projects',
  imports: [NgTemplateOutlet, Reveal],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects {
  protected readonly projects = PROJECTS;
  /** Index of the project whose screen is showing on the laptop. */
  protected readonly active = signal(0);

  constructor() {
    effect(() => {
      work.hover = this.active();
    });
  }
}

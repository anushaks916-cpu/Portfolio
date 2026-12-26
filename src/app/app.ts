import { Component } from '@angular/core';
import { Desk } from './desk/desk';
import { Nav } from './layout/nav';
import { Progress } from './layout/progress';
import { About } from './sections/about';
import { Contact } from './sections/contact';
import { Experience } from './sections/experience';
import { Hero } from './sections/hero';
import { Projects } from './sections/projects';
import { TechStack } from './sections/tech-stack';

@Component({
  selector: 'app-root',
  imports: [Desk, Nav, Progress, Hero, About, Experience, Projects, TechStack, Contact],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}

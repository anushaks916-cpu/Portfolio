import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { PROJECTS } from './core/portfolio.data';
import { ABOUT_FILES } from './desk/about-files';
import { about, work } from './desk/desk-state';
import { PROJECT_SCREENS } from './desk/project-screens';

describe('App', () => {
  let page: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    const fixture = TestBed.createComponent(App);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    page = fixture.nativeElement;
  });

  it('has a section for every nav link', () => {
    const links = [...page.querySelectorAll<HTMLAnchorElement>('nav .links a')];
    expect(links.length).toBe(5);
    for (const link of links) {
      expect(page.querySelector(`section${link.getAttribute('href')}`)).not.toBeNull();
    }
  });

  it('switches theme and remembers the choice', async () => {
    const before = document.documentElement.dataset['theme'];
    page.querySelector<HTMLButtonElement>('nav .theme')!.click();
    await new Promise((resolve) => setTimeout(resolve));
    const after = document.documentElement.dataset['theme'];
    expect(after).not.toBe(before);
    expect(localStorage.getItem('portfolio-theme')).toBe(after);
  });

  it('loads the project you point at onto the laptop', async () => {
    const eps = [...page.querySelectorAll<HTMLButtonElement>('.project')][2];
    eps.dispatchEvent(new MouseEvent('mouseenter'));
    await new Promise((resolve) => setTimeout(resolve));
    expect(eps.getAttribute('aria-pressed')).toBe('true');
    expect(page.querySelectorAll('.project--active').length).toBe(1);
    expect(PROJECT_SCREENS[work.hover].name).toBe('EPS');
  });

  it('links a project to its live site in a new tab', () => {
    const links = [...page.querySelectorAll<HTMLAnchorElement>('a.project')];
    expect(links.map((link) => link.href)).toEqual(['https://snapcompare.onrender.com/']);
    expect(links[0].textContent).toContain('SnapCompare');
    expect(links[0].target).toBe('_blank');
  });

  it('opens a new Gmail message from the email button', () => {
    const link = page.querySelector<HTMLAnchorElement>('#contact .button')!;
    const url = new URL(link.href);
    expect(url.host).toBe('mail.google.com');
    expect(url.searchParams.get('to')).toBe(link.textContent?.trim());
    expect(link.target).toBe('_blank');
  });

  it('opens the About file you point at on the laptop', async () => {
    const files = [...page.querySelectorAll<HTMLButtonElement>('#about .file')];
    expect(files.length).toBe(ABOUT_FILES.length);
    files[2].dispatchEvent(new MouseEvent('mouseenter'));
    await new Promise((resolve) => setTimeout(resolve));
    expect(files.map((file) => file.getAttribute('aria-pressed'))).toEqual([
      'false',
      'false',
      'true',
    ]);
    expect(about.file).toBe(2);
  });

  it('keeps every About file small enough for the laptop screen', () => {
    for (const file of ABOUT_FILES) {
      expect(file.lines.length).toBeLessThanOrEqual(13);
      for (const line of file.lines) expect(line.length).toBeLessThanOrEqual(60);
    }
  });

  it('has a laptop screen for every project, in the same order', () => {
    expect(PROJECT_SCREENS.map((screen) => screen.name)).toEqual(
      PROJECTS.map((project) => project.name),
    );
  });

  it('shows the still photo when the browser cannot run the live desk', () => {
    expect(page.querySelector('app-desk canvas')).toBeNull();
    expect(page.querySelector<HTMLElement>('app-desk .still')?.style.backgroundImage).toMatch(
      /desk\/still-(day|night)\.webp/,
    );
  });
});

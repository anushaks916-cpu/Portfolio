/** All copy on the site lives here, so text edits never touch the templates. */

export const PROFILE = {
  name: 'Anusha K.S',
  shortName: 'Anusha',
  /** Written like a component tag, in the code font. */
  role: '<frontend-developer />',
  location: 'Bengaluru, India',
  email: 'anusha.ks.916@gmail.com',
  linkedIn: 'https://www.linkedin.com/in/anusha-ks-446b08228/',
  /** Served from `public/`. */
  resume: 'Anusha_KS_Resume.pdf',
} as const;

export const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'tech-stack', label: 'Tech stack' },
  { id: 'contact', label: 'Contact' },
] as const;

export const EXPERIENCE = {
  company: 'DIATOZ Solutions',
  roles: [
    { title: 'Software Development Engineer', period: 'Sep 2023 – Present' },
    { title: 'Intern', period: 'Jun 2023 – Aug 2023' },
  ],
  highlights: [
    'Responsive enterprise web and hybrid apps with Angular, TypeScript, RxJS and REST APIs',
    '25+ reusable UI components, services and shared modules, plus configurable dynamic forms',
    '10,000+ record lists kept fast with OnPush, trackBy and virtual scrolling',
    'State with NgRx and RxJS, and fewer repeat API calls through caching and debouncing',
    'Route guards, interceptors, validation and error handling across 15+ modules',
  ],
} as const;

export interface Project {
  id: string;
  name: string;
  client: string;
  summary: string;
  /** Dot beside the project while it is on the laptop. */
  color: string;
  /** Live site. Clicking the project opens it in a new tab. */
  url?: string;
}

export const PROJECTS: readonly Project[] = [
  {
    id: 'snapcompare',
    name: 'SnapCompare',
    client: 'Personal',
    summary: 'AI-powered price comparison · Angular, Node.js',
    color: '#5fd4c4',
    url: 'https://snapcompare.onrender.com/',
  },
  {
    id: 'aims-manager',
    name: 'AIMS Manager',
    client: 'Professional',
    summary: 'Electronic shelf label app · Ionic, Angular',
    color: '#6ea8ff',
  },
  {
    id: 'eps',
    name: 'EPS',
    client: 'Professional',
    summary: 'E-paper display manager · Ionic, Capacitor',
    color: '#ffb86b',
  },
  {
    id: 'agri',
    name: 'Agri',
    client: 'Professional',
    summary: 'Agricultural data capture · React, tablet & HHT',
    color: '#8be3b0',
  },
];

export const TECH_STACK = [
  {
    area: 'Frontend',
    tools: 'Angular 10 to 21, React, TypeScript, JavaScript ES6+, HTML5, CSS3, SCSS',
  },
  { area: 'State', tools: 'RxJS, NgRx, Redux, Context API, Signals' },
  { area: 'UI', tools: 'Angular Material, PrimeNG, Bootstrap, WCAG accessibility' },
  { area: 'Testing and tools', tools: 'Jasmine, Karma, Git, GitHub, Postman, CI/CD' },
  { area: 'Mobile and data', tools: 'Ionic, Capacitor, Cordova, SQLite, GoDB' },
  { area: 'Backend (basic)', tools: 'Node.js, Express.js, MongoDB, SQL' },
] as const;

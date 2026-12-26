/** Files you can open on the laptop in the About section. Keep to 13 lines of 60 characters. */
export interface AboutFile {
  name: string;
  /** What the button says. */
  label: string;
  color: string;
  lines: readonly string[];
}

export const ABOUT_FILES: readonly AboutFile[] = [
  {
    name: 'anusha.ts',
    label: 'Who I am',
    color: '#6ea8ff',
    lines: [
      `import { Developer } from './people';`,
      ``,
      `export const anusha: Developer = {`,
      `  role: 'Frontend Developer',`,
      `  location: 'Bengaluru, India',`,
      `  years: 3.5,`,
      `  builds: ['web apps', 'hybrid mobile apps'],`,
      `  loves: ['Angular', 'React', 'TypeScript'],`,
      `  caresAbout: ['speed', 'clean code', 'reuse'],`,
      `};`,
    ],
  },
  {
    name: 'impact.json',
    label: 'My impact',
    color: '#ffcb6b',
    lines: [
      `{`,
      `  "yearsOfExperience": "3.5+",`,
      `  "reusableComponents": "25+",`,
      `  "modulesCovered": "15+",`,
      `  "angularVersions": "10 to 21",`,
      `  "platforms": ["web", "mobile", "tablet", "handheld"]`,
      `}`,
    ],
  },
  {
    name: 'career.log',
    label: 'My journey',
    color: '#c3e88d',
    lines: [
      `$ git log --author='Anusha'`,
      ``,
      `* Sep 2023  Software Development Engineer`,
      `|           DIATOZ Solutions, to present`,
      `* Jun 2023  Intern`,
      `            DIATOZ Solutions`,
    ],
  },
];

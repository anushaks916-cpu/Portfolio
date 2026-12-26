# Resume

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.2.30.

## Content and assets

All text lives in `src/app/core/portfolio.data.ts`.

The files the laptop opens in the About section are in `src/app/desk/about-files.ts`.
The project screens on the laptop are in `src/app/desk/project-screens.ts`, and the notes on the tech
stack icons are in `USED` in `src/app/desk/chapters.js`.

Files in `public/`:

- `Anusha_KS_Resume.pdf`, opened by the Resume links.
- `desk/`, the photo cut-outs the 3D desk is built from and the project pictures.
  `still-day.webp` and `still-night.webp` show when a browser has no WebGL 2.

## The desk

`src/app/desk/` draws the live scene behind the page with plain WebGL 2.

- `desk.ts` is the Angular component. It loads the scene, follows the scroll position and theme, and
  falls back to the still photo.
- `scene.js` places the objects and moves the camera. `SHOTS` holds one camera position per section.
- `shaders.js` lights, focuses and reflects the photos.
- `screens.js` and `chapters.js` paint the laptop and phone displays.

GSAP ScrollTrigger drives everything tied to scrolling: the camera in `desk.ts`, the bar at the top in
`src/app/layout/progress.ts` and the text entrances in `src/app/core/reveal.ts`. Lenis smooths the
scrolling itself.

The breakpoint and text widths in `src/styles.scss` match the camera framing in `scene.js`. Change
them together. With reduced motion turned on, the camera cuts between
sections and the text appears at once.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## Hosting

Vercel tests, builds and publishes the site on every push to `main`, using the settings in `vercel.json`.

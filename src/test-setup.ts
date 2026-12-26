// jsdom has no matchMedia, and GSAP's ScrollTrigger needs it. Tests run as if motion were reduced.
window.matchMedia = (media: string) =>
  Object.assign(new EventTarget(), {
    media,
    matches: media.includes('prefers-reduced-motion'),
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
  });

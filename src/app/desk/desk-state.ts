import type { Theme } from '../core/theme.service';

/**
 * What the page tells the desk. These are plain objects rather than signals because the scene reads
 * them on every frame, outside Angular.
 */

/** `p` is how far along the page the camera is, from 0 to 1. `stops` is where each section starts. */
export const progress = { p: 0, stops: [0, 0.2, 0.4, 0.6, 0.8, 1] };

/** Pointer position, from -1 to 1 on both axes. */
export const pointer = { x: 0, y: 0 };

export const prefs = { reduced: false };

export const theme: { mode: Theme } = { mode: 'dark' };

/** Index of the project showing on the laptop. */
export const work = { hover: 0 };

/** Index of the About file open on the laptop. */
export const about = { file: 0 };

/** URL of a picture in `public/desk/`. */
export const image = (name: string): string => new URL(`desk/${name}.webp`, document.baseURI).href;

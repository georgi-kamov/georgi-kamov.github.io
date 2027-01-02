/** Shape of window.YEARBOOK, written by hand in public/content.js or by edit mode. */
export interface Project {
  title?: string; client?: string; month?: string; role?: string; story?: string;
  number?: string; numberLabel?: string; images?: string[]; color?: string;
  /** Brand logo shown on the card and next to the title (SVG or transparent PNG works best). */
  logo?: string;
  /** Photo for the project card. Falls back to the first photo. */
  cover?: string;
}
export interface Content {
  /** Which of the two designs the page wears. Anything but "mix" is the main one. */
  design?: string;
  name?: string; year?: string; tagline?: string; portrait?: string; marquee?: string[];
  foreword?: { text?: string; signature?: string; image?: string };
  projects?: Project[];
  numbers?: { value?: string; label?: string }[];
  closing?: { title?: string; email?: string; website?: string; linkedin?: string; facebook?: string };
}

export interface App {
  /** Plays the opening animation. */
  intro: () => void;
}

declare global {
  interface Window { YEARBOOK?: Content }
}

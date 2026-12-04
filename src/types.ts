/** Shape of window.YEARBOOK, written by hand in public/content.js or by edit mode. */
export interface Project {
  title?: string; client?: string; month?: string; role?: string; story?: string;
  number?: string; numberLabel?: string; images?: string[]; color?: string;
  /** Brand logo shown next to the title (SVG or transparent PNG works best). */
  logo?: string;
  /** Photo for the project card on the works wheel and the folder backdrop. Falls back to the first photo. */
  cover?: string;
}
export interface Content {
  name?: string; year?: string; tagline?: string; portrait?: string; marquee?: string[];
  foreword?: { text?: string; signature?: string; image?: string };
  projects?: Project[];
  numbers?: { value?: string; label?: string }[];
  closing?: { title?: string; email?: string; website?: string; linkedin?: string; facebook?: string };
}

/** What the page tells the rest of the app while it runs. */
export interface Hooks {
  /** Hero scroll progress, 0 to 1. */
  onHero?: (p: number) => void;
  /** The works wheel has a new front project. */
  onFront?: (index: number, color: string | null) => void;
}

export interface App {
  scrollToY: (y: number) => void;
  intro: () => void;
  lenis: { velocity: number; scroll: number; limit: number; on: (e: string, cb: () => void) => void } | null;
  projects: unknown[];
  name: string;
  year: string;
}

export interface StartOptions {
  hooks?: Hooks;
  /** Resolves when the preloader has finished; the hero intro waits for it. */
  ready?: Promise<void>;
  afterBoot?: (content: Content, app: App) => void;
}

declare global {
  interface Window { YEARBOOK?: Content }
}

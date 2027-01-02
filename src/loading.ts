/*
  The loading screen (its look is in index.html). It stays until the fonts are in, every photo is decoded and the
  page has drawn a few steady frames, so nothing has to load or settle while someone is already scrolling.
*/
import type { Project } from './types';

const screen = document.getElementById('load'), bar = screen?.firstElementChild as HTMLElement | null;
const wait = (ms: number) => new Promise<void>((r) => { setTimeout(r, ms); });
const frame = () => new Promise<number>((r) => { requestAnimationFrame(r); });
// the page behind must not scroll yet
screen?.addEventListener('wheel', (e) => { e.preventDefault(); e.stopPropagation(); }, { passive: false });
let at = 0;

/** How much is done, from 0 to 1. It never goes back. */
export function progress(p: number): void {
  at = Math.max(at, p);
  bar?.style.setProperty('--p', at.toFixed(3));
}

/** Waits until the page is ready to be looked at, but never longer than a few seconds. */
export async function settle(root: HTMLElement): Promise<void> {
  const from = at, photos = [...root.querySelectorAll('img')], jobs: Promise<unknown>[] = [document.fonts.ready, ...photos.map((i) => i.decode())];
  let done = 0;
  const all = Promise.all(jobs.map((j) => j.catch(() => null).then(() => { progress(from + (.95 - from) * (++done / jobs.length)); })));
  await Promise.race([all, wait(6000)]);
  const end = performance.now() + 900;
  let last = await frame();
  for (let steady = 0; steady < 4 && last < end;) { const now = await frame(); steady = now - last < 34 ? steady + 1 : 0; last = now; }
}

/** Uncovers the page. On the first visit the plane gets the time to fly all the way; after that it goes as soon as it can. */
export async function reveal(): Promise<void> {
  progress(1);
  let seen = false;
  try { seen = !!sessionStorage.getItem('gk-seen'); sessionStorage.setItem('gk-seen', '1'); } catch { /* private window */ }
  if (!seen) await wait(Math.max(450, 1100 - performance.now()));
  document.documentElement.classList.remove('loading');
  screen?.classList.add('off');
  setTimeout(() => screen?.remove(), 400);
}

/** Fetches the photos inside the project folders once the page has nothing better to do. */
export function fetchLater(projects: Project[] = []): void {
  const go = () => projects.flatMap((p) => p.images || []).filter((src) => src && !src.startsWith('data:')).forEach((src) => { new Image().src = src; });
  setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(go) : go()), 2500);
}

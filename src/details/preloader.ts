import { gsap } from 'gsap';

interface Options {
  name: string;
  year: string;
  /** Images worth waiting for (the hero photo). */
  images: string[];
  /** Skip the count, e.g. right after saving in edit mode. */
  skip: boolean;
}

const loadImage = (src: string) =>
  new Promise<void>((res) => {
    const img = new Image();
    img.onload = img.onerror = () => res();
    img.src = src;
  });

/**
 * Ink-black curtain with a 000 → 100 counter. It ends on the same ink colour
 * the hero intro starts from, so the hand-off is seamless.
 * Resolves when the hero intro should start.
 */
export function preloader(o: Options): Promise<void> {
  const el = document.getElementById('pre');
  if (!el) return Promise.resolve();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  (document.getElementById('preName') as HTMLElement).textContent = o.name;
  (document.getElementById('preYr') as HTMLElement).textContent = o.year;
  if (o.skip || reduce) { el.remove(); return Promise.resolve(); }

  const num = document.getElementById('preN') as HTMLElement;
  const bar = document.getElementById('preBar') as HTMLElement;
  const tasks: Promise<unknown>[] = [document.fonts?.ready ?? Promise.resolve(), ...o.images.filter(Boolean).map(loadImage)];
  let done = 0;
  tasks.forEach((t) => t.then(() => { done++; }));

  const state = { v: 0 };
  const minTime = 1.5;
  const started = performance.now();
  return new Promise((resolve) => {
    const tick = () => {
      const real = done / tasks.length;
      const elapsed = (performance.now() - started) / 1000;
      // the counter never runs ahead of loading, and never finishes before minTime
      const cap = Math.min(real, elapsed / minTime);
      state.v += (Math.max(cap, Math.min(.95, elapsed / (minTime * 2))) - state.v) * .08;
      if (real >= 1 && elapsed >= minTime) state.v += (1 - state.v) * .2;
      const pct = Math.min(100, Math.round(state.v * 100));
      num.textContent = String(pct).padStart(3, '0');
      bar.style.transform = `scaleX(${state.v.toFixed(4)})`;
      if (pct >= 100) return finish();
      // safety net: never hold the page longer than 6s
      if (elapsed > 6) { state.v = 1; }
      requestAnimationFrame(tick);
    };
    const finish = () => {
      gsap.timeline({ onComplete: () => el.remove() })
        .to('#pre .pre-num', { yPercent: -110, opacity: 0, duration: .7, ease: 'power3.in' })
        .to(['#pre .pre-top', '#pre .pre-bot'], { opacity: 0, duration: .4 }, '<.1')
        .add(() => resolve(), '-=.05')
        .set(el, { opacity: 0 });
    };
    requestAnimationFrame(tick);
  });
}

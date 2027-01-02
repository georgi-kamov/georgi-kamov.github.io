import type Lenis from 'lenis';

/**
 * Rest stops for a pinned scene. When scrolling pauses between two stops, the page itself glides on to
 * the next one in the direction it was going, so the picture and the scroll position always agree.
 * A touch that barely moves the page goes back. `free` is how far into the first gap the page may rest.
 */
export function restStops(lenis: Lenis, stops: () => number[], free = .3): void {
  let dir = 1, last = scrollY, timer = 0, touching = false;
  const gliding = () => lenis.isScrolling === 'smooth';
  const settle = (wheel: boolean) => {
    if (touching || lenis.isStopped || (!wheel && gliding())) return;
    const at = stops(), y = gliding() ? lenis.targetScroll : scrollY;
    if (at.length < 2 || y <= at[0] || y >= at[at.length - 1]) return;
    const k = at.findIndex((_, i) => y >= at[i] && y < at[i + 1]);
    const t = (y - at[k]) / (at[k + 1] - at[k]);
    if (!k && dir > 0 && t < free) return;
    const goal = at[dir > 0 ? (t > .1 ? k + 1 : k) : (t < .9 ? k : k + 1)];
    if (Math.abs(goal - y) > 1) lenis.scrollTo(goal, { lerp: .11, programmatic: false }); // so another turn of the wheel counts on from the goal
  };
  const wait = (ms: number, wheel = false) => { clearTimeout(timer); timer = window.setTimeout(settle, ms, wheel); };
  addEventListener('wheel', (e) => { if (e.deltaY && !e.ctrlKey) { dir = Math.sign(e.deltaY); wait(90, true); } }, { passive: true });
  addEventListener('scroll', () => {
    const y = scrollY;
    if (!gliding()) { if (y !== last) dir = Math.sign(y - last); wait(130); }
    last = y;
  }, { passive: true });
  addEventListener('touchstart', () => { touching = true; }, { passive: true });
  const lift = (e: TouchEvent) => { touching = e.touches.length > 0; wait(130); };
  addEventListener('touchend', lift, { passive: true });
  addEventListener('touchcancel', lift, { passive: true });
}

/** A sideways swipe on a touch screen, or the left and right arrow keys, while `active` is true. */
export function sideways(el: HTMLElement, active: () => boolean, go: (by: number) => void): void {
  el.style.touchAction = 'pan-y'; // otherwise the browser takes the sideways move for itself
  let x = 0, y = 0;
  el.addEventListener('touchstart', (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
    // Lenis stops any glide when a finger lifts, so start ours just after that
    if (active() && Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.5) setTimeout(go, 20, dx < 0 ? 1 : -1);
  }, { passive: true });
  addEventListener('keydown', (e) => {
    if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey || !active()) return;
    if ((e.target as HTMLElement).closest('input,textarea,[role=tablist],#ed,#modal')) return;
    e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1);
  });
}

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Content } from '../types';

interface App { name: string; year: string; scrollToY: (y: number) => void; section: (id: string) => [number, number] | undefined }

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s);
const $$ = <T extends HTMLElement = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Small details around the page: clocks, year labels, progress rail, footer, hover effects. */
export function initChrome(D: Content, app: App): void {
  const name = app.name, year = app.year;

  $$('[data-year]').forEach((el) => { el.textContent = year; });
  const badge = $('#badgeT'); if (badge) badge.textContent = `${name} · Yearbook ${year} · `.toUpperCase();

  clocks();
  footer(D, app);
  rail(app);
  chapters();
  if (fine && !reduce) { scramble(); magnetic(); }
  badgeSpin();
}

/** Live local time in Sofia. data-clock="short" drops the seconds. */
function clocks(): void {
  const els = $$('[data-clock]');
  if (!els.length) return;
  const long = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Sofia', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const short = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Sofia', hour: '2-digit', minute: '2-digit', hour12: false });
  const tick = () => {
    const now = new Date();
    els.forEach((el) => { el.textContent = (el.dataset.clock === 'short' ? short : long).format(now); });
  };
  tick();
  setInterval(tick, 1000);
}

function footer(D: Content, app: App): void {
  const C = D.closing || {};
  const big = $('#footBig');
  if (big) {
    big.innerHTML = [...app.name].map((ch) => `<span>${ch === ' ' ? '&nbsp;' : escapeHtml(ch)}</span>`).join('');
    // size the name so it spans the full width exactly
    const fit = () => {
      big.style.fontSize = '100px';
      const r = document.createRange(); r.selectNodeContents(big);
      const w = r.getBoundingClientRect().width, avail = big.clientWidth;
      if (w > 0) big.style.fontSize = (100 * avail / w * .995).toFixed(2) + 'px';
    };
    fit();
    document.fonts?.ready.then(fit);
    addEventListener('resize', fit);
  }
  const copy = $('#footCopy'); if (copy) copy.textContent = app.name;
  const links = $('#footLinks');
  if (links) {
    const url = (v: string) => (/^https:\/\//.test(v) ? v : 'https://' + v.replace(/^https?:\/\//, ''));
    const items: [string, string | undefined][] = [['LinkedIn', C.linkedin], ['Facebook', C.facebook], ['Website', C.website]];
    links.replaceChildren(...items.filter(([, v]) => v).flatMap(([label, v], i) => {
      const a = document.createElement('a');
      a.href = url(v as string); a.textContent = label; a.target = '_blank'; a.rel = 'noopener';
      return i ? [document.createTextNode(' · '), a] : [a];
    }));
  }
  $('#toTop')?.addEventListener('click', () => app.scrollToY(0));

  // the giant footer name rises letter by letter
  if (!reduce && big) {
    gsap.from(big.children, {
      yPercent: 100, duration: 1.1, ease: 'power4.out', stagger: .04,
      scrollTrigger: { trigger: big, start: 'top 95%' },
    });
  }
}

/** Thin progress line on the right with a mark per chapter. */
function rail(app: App): void {
  const fill = $('#railFill');
  const marks = $$('#railMarks li');
  if (!fill) return;
  marks.forEach((li) => li.addEventListener('click', () => {
    const id = li.dataset.sec as string;
    const el = document.getElementById(id);
    if (!el) return;
    const st = ScrollTrigger.getAll().find((t) => t.trigger === el && t.pin);
    app.scrollToY(id === 'top' ? 0 : st ? st.start : el.getBoundingClientRect().top + scrollY);
  }));
  const rail = $('#rail');
  let max = 0;
  const measure = () => { max = document.documentElement.scrollHeight - innerHeight; update(); };
  const update = () => {
    const p = max > 0 ? scrollY / max : 0;
    fill.style.transform = `scaleY(${p.toFixed(4)})`;
    let cur = 0;
    marks.forEach((li, i) => {
      const at = app.section(li.dataset.sec as string);
      if (at && at[0] - scrollY <= innerHeight * .5) cur = i;
    });
    marks.forEach((li, i) => li.classList.toggle('on', i === cur));
    // dark text on light sections, light on dark ones
    const onDark = ['works', 'close'].includes(marks[cur]?.dataset.sec ?? '');
    rail?.classList.toggle('light', onDark);
    rail?.classList.toggle('off', cur === 0);
  };
  measure();
  addEventListener('scroll', update, { passive: true });
  ScrollTrigger.addEventListener('refresh', measure);
}

/** Chapter headers draw their rule as they enter. */
function chapters(): void {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  $$('.chap').forEach((c) => io.observe(c));
}

/** Nav links shuffle their letters on hover. */
function scramble(): void {
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  $$('[data-scramble]').forEach((el) => {
    const text = el.textContent || '';
    let raf = 0;
    el.addEventListener('pointerenter', () => {
      cancelAnimationFrame(raf);
      const t0 = performance.now();
      const run = (now: number) => {
        const k = (now - t0) / 380;
        el.textContent = [...text].map((ch, i) => (i < k * text.length || ch === ' ' ? ch : glyphs[(Math.random() * glyphs.length) | 0])).join('');
        if (k < 1) raf = requestAnimationFrame(run); else el.textContent = text;
      };
      raf = requestAnimationFrame(run);
    });
  });
}

/** Buttons and contact pills lean toward the pointer. */
function magnetic(): void {
  const els = $$('[data-magnetic], #contact .pill');
  els.forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: .5, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: .5, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * .3);
      yTo((e.clientY - r.top - r.height / 2) * .4);
    });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}

/** The round badge beside the foreword photo turns with the scroll. */
function badgeSpin(): void {
  const b = $('#badge');
  if (!b || reduce) return;
  gsap.to(b, { rotate: 360, ease: 'none', scrollTrigger: { trigger: '#fore', start: 'top bottom', end: 'bottom top', scrub: true } });
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}

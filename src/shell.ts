/*
  What the journey and line designs share around their own drawings:
  the content with its fallbacks, smooth scrolling, the menu, the project folder and the contact links.
*/
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { art } from './art';
import { projectColor } from './colors';
import { createFolder } from './folder';
import { $, $$, esc, f } from './kit';
import type { Content, Project } from './types';

export const SECTIONS = ['top', 'fore', 'works', 'nums', 'close'];
const CREDIT = 'simeonkamov@gmail.com';

export function createShell(D: Content) {
  const projects: Project[] = D.projects?.length ? D.projects : [{}];
  const year = D.year || '2026', name = D.name || 'Georgi Kamov';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colors = projects.map((p, i) => projectColor(p.color, i));
  gsap.registerPlugin(ScrollTrigger);

  const img = (src: string, alt: string) => `<img src="${esc(src)}" alt="${esc(alt)}" decoding="async">`;
  const photo = (src: string | undefined, i: number, k = 0, alt = '') => (src ? img(src, alt) : art(i, colors[i], k));
  /** His portrait also comes cut out of its background; any other photo fills the circle. */
  const own = D.portrait === 'images/georgi.jpg';
  const portrait = D.portrait ? img(own ? 'images/georgi-cutout.webp' : D.portrait, name).replace('<img', `<img class="${own ? 'cut' : ''}"`) : '';

  const C = D.closing || {};
  const href = (v: string) => (/^https:\/\//.test(v) ? v : `https://${v.replace(/^https?:\/\//, '')}`);
  const contact: { text: string; href: string }[] = [
    { text: C.email || 'Email', href: C.email ? `mailto:${C.email}` : '' },
    { text: C.website || 'Website', href: C.website ? href(C.website) : '' },
    { text: 'LinkedIn', href: C.linkedin ? href(C.linkedin) : '' },
    { text: 'Facebook', href: C.facebook ? href(C.facebook) : '' },
  ];

  /** Fills in everything that is only text. Runs once the design has put its page in place. */
  function fill() {
    $('#letter').classList.toggle('ph', !D.foreword?.text);
    $('#letter').textContent = D.foreword?.text || 'A short letter about the year: what it was about, what changed, who you worked with, and what you are proud of.';
    $('#sig').innerHTML = f(D.foreword?.signature, 'Signature');
    $('#tagline').innerHTML = f(D.tagline, 'A short line about the year');
    $('#numsTitle').textContent = `${year} in numbers`;
    $('#closeTitle').classList.toggle('ph', !C.title);
    $('#closeTitle').textContent = C.title || 'A closing line, an invitation to get in touch';
    $('#contact').innerHTML = contact.map((c) => (c.href ? `<a href="${esc(c.href)}"><i></i>${esc(c.text)}</a>` : `<span class="ph"><i></i>${esc(c.text)}</span>`)).join('');
    $('#foot').innerHTML = `<span>&copy; ${esc(year)} ${esc(name)}</span><span>It’s <b id="clock"></b> in Sofia</span><span>Made by <a href="mailto:${CREDIT}">${CREDIT}</a></span>`;
    const time = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Sofia', hour: '2-digit', minute: '2-digit' });
    const tick = () => { $('#clock').textContent = time.format(new Date()); };
    tick(); setInterval(tick, 5000);
    $$('[data-to]').forEach((b) => b.addEventListener('click', () => go(b.dataset.to as string)));
    addEventListener('scroll', mark, { passive: true }); mark();
  }

  const lenis = reduce ? null : new Lenis({ lerp: .1, smoothWheel: true });
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const barH = () => $('#bar').offsetHeight;
  function go(id: string) {
    const y = id === 'top' ? 0 : $(`#${id}`).getBoundingClientRect().top + scrollY - barH() + 1;
    if (lenis) lenis.scrollTo(y, { duration: 1.3 }); else scrollTo({ top: y });
  }
  /** Marks the menu entry of the section that fills most of the screen. */
  let current = '';
  function mark() {
    const now = SECTIONS.filter((id) => $(`#${id}`).getBoundingClientRect().top <= innerHeight * .5).pop() || 'top';
    const end = scrollY > document.documentElement.scrollHeight - innerHeight - 4 ? 'close' : now;
    if (end === current) return;
    current = end;
    $$('#bar [data-to]').forEach((b) => b.toggleAttribute('aria-current', b.dataset.to === end));
  }

  /** Opens project i when its title is pressed, or anywhere on its card. */
  function folders(cards: HTMLElement[]) {
    const { openFolder } = createFolder({
      projects, colors, name, year, reduce, photo, origin: (i) => cards[i].querySelector('.pic') || cards[i],
      hold: () => lenis?.stop(), release: () => lenis?.start(),
    });
    cards.forEach((c, i) => c.querySelector('button')?.addEventListener('click', () => openFolder(i)));
  }
  const caption = (p: Project) => (p.client || p.month ? esc([p.client, p.month].filter(Boolean).join(', ')) : '<span class="ph">Client, month</span>');
  const title = (p: Project) => `<h3><button class="${p.title ? '' : 'ph'}">${esc(p.title || 'Project title')}</button></h3>`;
  const numbers = (D.numbers?.length ? D.numbers : [{}, {}, {}, {}]).slice(0, 4);

  return { projects, colors, year, name, reduce, photo, portrait, img, numbers, lenis, fill, go, folders, caption, title, ScrollTrigger, gsap };
}

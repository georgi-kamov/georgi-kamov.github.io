import { gsap } from 'gsap';
import './styles/folder.css';
import { contrastColor, textOn } from './colors';
import { $, $$, esc, f } from './kit';
import type { Project } from './types';

const HTML = `<div class="modal" id="modal" hidden role="dialog" aria-modal="true" aria-labelledby="mTitle">
  <div class="mbg" id="mbg"><i id="mpaint"></i></div>
  <div class="mnav"><span id="mCount"></span><button id="mPrev" aria-label="Previous project">←</button><button id="mNext" aria-label="Next project">→</button><button id="mClose" aria-label="Close">✕</button></div>
  <div class="mbox" data-lenis-prevent>
    <div class="stagef" id="stagef">
      <div class="folder" id="folder">
        <div class="fback"></div>
        <div class="prints" id="prints"></div>
        <div class="fcover" id="fcover"></div>
      </div>
    </div>
    <article class="sheet" id="sheet"></article>
  </div>
</div>`;

/** A project's brand logo on a white chip, or nothing. */
export const logoHTML = (p: Project, cls: string) => (p.logo ? `<span class="plogo ${cls}"><img src="${esc(p.logo)}" alt="${esc(`${p.client || p.title || 'Brand'} logo`)}"></span>` : '');

interface Options {
  projects: Project[]; colors: string[]; name: string; year: string; reduce: boolean;
  /** The picture for photo k of project i, or its placeholder. */
  photo: (src: string | undefined, i: number, k?: number, alt?: string) => string;
  /** What the folder opens out of. */
  origin: (i: number) => Element;
  hold: () => void; release: () => void;
}

/** The project folder: it opens over the page with up to three photos and the project's story. */
export function createFolder({ projects, colors, name, year, reduce, photo, origin, hold, release }: Options) {
  const N = projects.length;
  document.body.insertAdjacentHTML('beforeend', HTML);
  const modal = $('#modal'), folder = $('#folder'), fcover = $('#fcover'), prints = $('#prints'), sheet = $('#sheet'), mbg = $('#mbg'), mpaint = $('#mpaint');
  let openI = 0, tl: gsap.core.Timeline | null = null, lastFocus: HTMLElement | null = null, fanned = false, lead = -1;
  function fill(i: number) {
    const p = projects[i], folderColor = contrastColor(colors[i], i);
    folder.style.setProperty('--fc', folderColor);
    folder.style.setProperty('--fon', textOn(folderColor));
    fcover.innerHTML = `<div>${f(p.title, 'Project title', 'b')}<small>${esc(name)}, ${esc(year)}</small></div>`;
    prints.innerHTML = [0, 1, 2].map((k) => `<div class="print"><div>${photo(p.images?.[k], i, k + 1)}</div><small>${p.images?.[k] ? '' : `Photo ${k + 1}`}</small></div>`).join('');
    sheet.innerHTML = `<div class="st">${f(p.title, 'Project title', 'h3')}${logoHTML(p, 'in-sheet')}</div>
      <dl><dt>Client</dt><dd>${f(p.client, 'Client or partner')}</dd><dt>When</dt><dd>${f(p.month, 'Month')}</dd><dt>Role</dt><dd>${f(p.role, 'Your role')}</dd></dl>
      ${f(p.story, 'Two or three sentences: the challenge, what you did, and what changed because of it.', 'p', 'story')}
      <div class="imp"><b class="${p.number ? '' : 'ph'}">${esc(p.number || '00')}</b>${f(p.numberLabel, 'One number that shows the impact')}</div>`;
    (sheet.querySelector('h3') as HTMLElement).id = 'mTitle';
  }
  /** Photos fan out with the middle one on top; the one you point at comes forward. */
  const pose = (k: number, ahead: number) => {
    const x = (k - 1) * (innerWidth > 760 ? 46 : 32);
    return ahead === k
      ? { xPercent: x * 1.1, yPercent: -10, rotate: (k - 1) * 3, scale: 1.1, zIndex: 5 }
      : { xPercent: x, yPercent: k === 1 ? -6 : 4, rotate: (k - 1) * 9, scale: 1, zIndex: k === 1 ? 2 : 1 };
  };
  function bringForward(k: number) {
    if (!fanned || k === lead) return;
    lead = k;
    [...prints.children].forEach((el, j) => {
      const { zIndex, ...to } = pose(j, k);
      gsap.set(el, { zIndex });
      if (reduce) gsap.set(el, to); else gsap.to(el, { ...to, duration: .5, ease: 'back.out(1.8)', overwrite: 'auto' });
    });
  }
  prints.addEventListener('pointerover', (e) => { const el = (e.target as HTMLElement).closest('.print'); if (el) bringForward([...prints.children].indexOf(el)); });
  prints.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') bringForward(-1); });

  let from = '50% 50%';
  function openFolder(i: number, at?: Element) {
    const first = modal.hidden;
    const previous = colors[openI];
    openI = (i + N) % N;
    if (first) { lastFocus = document.activeElement as HTMLElement; modal.hidden = false; hold(); document.documentElement.style.overflow = 'hidden'; }
    const r = (at || origin(openI)).getBoundingClientRect();
    from = `${(r.left + r.width / 2).toFixed(0)}px ${(r.top + r.height / 2).toFixed(0)}px`;
    fill(openI);
    $('.mbox').scrollTop = 0;
    $('#mCount').textContent = `${openI + 1} / ${N}`;
    mbg.style.background = first ? 'transparent' : previous;
    mpaint.style.background = colors[openI];
    modal.style.setProperty('--on', textOn(colors[openI]));
    const pr = [...prints.children];
    fanned = false; lead = -1;
    tl?.kill();
    $('#mClose').focus({ preventScroll: true });
    if (reduce) {
      gsap.set(mpaint, { clipPath: 'none' }); gsap.set([folder, sheet], { clearProps: 'transform,opacity' }); gsap.set(fcover, { rotateX: -180, autoAlpha: 0 });
      pr.forEach((el, k) => gsap.set(el, pose(k, -1))); fanned = true;
      return;
    }
    gsap.set(fcover, { rotateX: 0, autoAlpha: 1 });
    gsap.set(pr, { rotate: (k: number) => (k - 1) * 2, scale: .9, zIndex: (k: number) => (k === 1 ? 2 : 1) });
    tl = gsap.timeline({ onComplete: () => { fanned = true; } })
      .fromTo(mpaint, { clipPath: `circle(0% at ${from})` }, { clipPath: `circle(150% at ${from})`, duration: .75, ease: 'power2.inOut' })
      .fromTo(folder, { y: 260, opacity: 0, rotate: 10 }, { y: 0, opacity: 1, rotate: -2, duration: .7, ease: 'back.out(1.5)' }, .25)
      .fromTo(sheet, { y: 120, opacity: 0, rotate: 3 }, { y: 0, opacity: 1, rotate: 0, duration: .7, ease: 'back.out(1.4)' }, .38)
      .to(fcover, { rotateX: -180, duration: .55, ease: 'power2.inOut' }, .8)
      .set(fcover, { autoAlpha: 0 })
      .to(pr, { xPercent: (k: number) => pose(k, -1).xPercent, yPercent: (k: number) => pose(k, -1).yPercent, rotate: (k: number) => pose(k, -1).rotate, scale: 1, duration: .75, ease: 'back.out(2)', stagger: .07 }, 1.1);
  }
  function closeFolder() {
    const done = () => { modal.hidden = true; document.documentElement.style.overflow = ''; release(); lastFocus?.focus({ preventScroll: true }); };
    tl?.kill();
    if (reduce) { done(); return; }
    mbg.style.background = 'transparent';
    tl = gsap.timeline({ onComplete: done })
      .to([folder, sheet], { y: 160, opacity: 0, duration: .3, ease: 'power2.in', stagger: .04 })
      .fromTo(mpaint, { clipPath: `circle(150% at 50% 50%)` }, { clipPath: `circle(0% at 50% 50%)`, duration: .5, ease: 'power2.inOut' }, .12);
  }
  $('#mClose').addEventListener('click', closeFolder);
  $('#mPrev').addEventListener('click', () => openFolder(openI - 1, $('#mPrev')));
  $('#mNext').addEventListener('click', () => openFolder(openI + 1, $('#mNext')));
  addEventListener('keydown', (e) => {
    if (modal.hidden || $('#ed').classList.contains('on')) return;
    if (e.key === 'Escape') closeFolder();
    if (e.key === 'ArrowRight') openFolder(openI + 1, $('#mNext'));
    if (e.key === 'ArrowLeft') openFolder(openI - 1, $('#mPrev'));
    if (e.key === 'Tab') {
      // the only controls in the dialog are its three buttons
      const b = $$('.mnav button'), at = b.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      b[(at + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
    }
  });
  return { openFolder, modal };
}

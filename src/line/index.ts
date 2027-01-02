/*
  The line design: one long line. It writes the year, goes around his portrait, seals the letter, sketches every project,
  outlines the numbers and flies off as a paper plane. Each part is drawn as it scrolls into view.
*/
import '@fontsource-variable/albert-sans';
import '../styles/base.css';
import './line.css';

import page from './page.html?raw';
import { AROUND, CELLS, ENVELOPE, FRAME, heroLine, LOOP, RUN, SHAPES } from './drawings';
import { logoHTML } from '../folder';
import { $, $$, clamp, esc } from '../kit';
import { createShell } from '../shell';
import type { App, Content } from '../types';

const ink = (vb: string, line: string, fill = '') => `<svg class="ink" viewBox="${vb}" aria-hidden="true"><g class="fill">${fill}</g><path pathLength="1" d="${line}"/></svg>`;

export function open(D: Content, root: HTMLElement): App {
  root.innerHTML = page;
  const S = createShell(D);
  const { projects, reduce, gsap, ScrollTrigger } = S;

  /* ---------- content ---------- */
  S.fill();
  $('#barName').textContent = S.name;
  $('#hName').textContent = `${S.name}, ${S.year}. `;
  $('#face').innerHTML = S.portrait;
  const handwritten = S.year === '2026'; // other years are set in type, and the line runs under them
  $('#written').textContent = handwritten ? '' : S.year;
  const pic = D.foreword?.image;
  $('#forePic').innerHTML = `${pic ? `<div class="print">${S.img(pic, S.name)}</div>` : ''}${pic ? ink('0 0 480 400', FRAME, '<rect x="100" y="40" width="312" height="272" fill="#a8dcf5" transform="rotate(3 255 180)"/>') : ink('0 0 480 400', ENVELOPE, '<rect x="110" y="70" width="290" height="220" fill="#a8dcf5" transform="rotate(4 255 180)"/>')}${pic ? '' : '<span class="cap">Foreword photo</span>'}`;
  const cell = (i: number) => {
    const p = projects[i], src = p.cover || p.images?.[0], [line, fill] = CELLS[i % CELLS.length];
    const own = /^#[0-9a-f]{6}$/i.test(p.color || '') ? p.color as string : '';
    return `<article class="card cell"><div class="pic">${src ? `<div class="round">${S.photo(src, i)}</div>${ink('0 0 320 262', AROUND)}` : ink('0 0 320 262', line, fill(own))}${logoHTML(p, 'on-card')}</div><div class="cell-txt">${S.title(p)}<p>${S.caption(p)}</p></div></article>`;
  };
  // the last row is filled up, so that the line always reaches the edge of the page
  const spare = (k: number) => `<div class="cell spare" style="--k:${k}">${ink('0 0 320 262', k ? RUN : LOOP)}</div>`;
  $('#cells').innerHTML = projects.map((_, i) => cell(i)).join('') + [0, 1, 2].map(spare).join('');
  S.folders($$('.card'));
  $('#shapes').innerHTML = S.numbers.map((v, i) => {
    const s = SHAPES[i], t = v.value || '00';
    return `<div class="cell num">${ink('0 0 300 224', s.line, s.fill)}<div class="num-txt" style="--dy:${s.dy};--len:${Math.max(2, t.length)}"><b class="${v.value ? '' : 'ph'}" data-v="${esc(v.value)}">${esc(t)}</b><span class="${v.label ? '' : 'ph'}">${esc(v.label || 'What it counts')}</span></div></div>`;
  }).join('');

  /* ---------- the opening line, fitted to the screen ---------- */
  const stage = $('#stage'), hero = $<SVGPathElement>('#heroLine');
  let fitted = '';
  function fit() {
    const wide = innerWidth > 760, w = stage.clientWidth, off = stage.getBoundingClientRect().left;
    const key = `${wide}${w}${off.toFixed(0)}`;
    if (key === fitted) return;
    fitted = key;
    const units = wide ? 1280 : 390;
    $('#heroInk').setAttribute('viewBox', wide ? '0 0 1280 720' : '0 0 390 500');
    hero.setAttribute('pathLength', '1');
    hero.setAttribute('d', heroLine(wide, handwritten, Math.max(0, off) * units / w + 30));
  }

  /* ---------- drawing ---------- */
  const draw = (p: SVGPathElement, t: number) => {
    p.style.visibility = t > .001 ? 'visible' : 'hidden';
    p.style.strokeDasharray = t >= .999 ? 'none' : `${t.toFixed(4)} 2`;
  };
  function intro() {
    if (reduce || scrollY > 40) { draw(hero, 1); stage.classList.add('done'); return; }
    const o = { t: 0 };
    gsap.timeline()
      .from('.hero h1', { y: 30, opacity: 0, duration: .9, ease: 'power3.out', clearProps: 'transform,opacity' }, .05)
      .to(o, { t: 1, duration: 3.1, ease: 'power1.inOut', onUpdate: () => draw(hero, o.t) }, .15)
      .from('#face', { scale: 0, duration: 1, ease: 'back.out(1.5)', clearProps: 'transform' }, 1.15)
      .add(() => stage.classList.add('done'), 2.5);
  }

  fit();
  const refit = () => { fit(); if (!reduce) { rows(); ScrollTrigger.refresh(); } };
  let wait = 0;
  addEventListener('resize', () => { clearTimeout(wait); wait = window.setTimeout(refit, 150); });
  if (reduce) { document.documentElement.classList.add('still'); draw(hero, 1); stage.classList.add('done'); return { intro }; }
  draw(hero, 0);

  /** Draws a row of drawings from left to right while it moves up the screen. */
  let made: ScrollTrigger[] = [];
  const line = (el: Element) => el.querySelector('path[pathLength]') as SVGPathElement;
  function rows() {
    made.forEach((t) => t.kill()); made = [];
    for (const box of ['#cells', '#shapes']) {
      const byTop = new Map<number, HTMLElement[]>();
      $$(`${box} > .cell`).filter((c) => c.offsetParent).forEach((c) => byTop.set(c.offsetTop, [...(byTop.get(c.offsetTop) || []), c]));
      for (const cells of byTop.values()) {
        const state = { t: 0 };
        const show = (v: number) => cells.forEach((c, i) => { const t = clamp(v * cells.length - i); draw(line(c), t); c.classList.toggle('in', t > .55); });
        show(0);
        const tween = gsap.to(state, { t: 1, ease: 'none', onUpdate: () => show(state.t), scrollTrigger: { trigger: cells[0], start: 'top 86%', end: 'bottom 62%', scrub: .5 } });
        made.push(tween.scrollTrigger as ScrollTrigger);
      }
    }
  }
  rows();
  const scrub = (sel: string, start: string, end: string) => {
    const box = $(sel), p = line(box), o = { t: 0 };
    draw(p, 0);
    gsap.to(o, { t: 1, ease: 'none', onUpdate: () => { draw(p, o.t); box.classList.toggle('in', o.t > .62); }, scrollTrigger: { trigger: box, start, end, scrub: .5 } });
  };
  scrub('#forePic', 'top 88%', 'bottom 70%');
  scrub('#close', 'top 75%', 'bottom bottom');
  ScrollTrigger.create({ trigger: '#shapes', start: 'top 75%', once: true, onEnter: () => $$('.num b').forEach((el) => {
    const raw = el.dataset.v || '', m = raw.match(/^(\D*)(\d+)(\D*)$/); // plain whole numbers only, so "4.8" or "1,200" stay as written
    if (!m) return;
    const o = { v: 0 };
    gsap.to(o, { v: +m[2], duration: 1.6, ease: 'power3.out', onUpdate: () => { el.textContent = m[1] + Math.round(o.v) + m[3]; }, onComplete: () => { el.textContent = raw; } });
  }) });
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
  return { intro };
}

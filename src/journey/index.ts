/*
  The journey design: the year as a transit map. His portrait is the main station, every month is a stop,
  and one orange line runs on through the foreword and past every project, with a little train on it that follows the scroll.
*/
import '@fontsource-variable/overpass';
import '../styles/base.css';
import './journey.css';

import page from './page.html?raw';
import { linePath, Route, type Point } from './route';
import { logoHTML } from '../folder';
import { $, $$, clamp, esc, lerp, MONTHS } from '../kit';
import { createShell } from '../shell';
import type { App, Content } from '../types';

const IN = '#3c42b9', CO = '#ff4d4d', OR = '#e84125', YE = '#ffc62e', MI = '#7ed8b9', NA = '#14163f', PALE = '#fbd9d3';
const FORE_ART = `<svg class="art" viewBox="0 0 400 400" aria-hidden="true"><rect width="400" height="400" fill="#eceefb"/><g fill="none" stroke-width="34" stroke-linejoin="round"><path d="M-10 90H120L290 260V410" stroke="${IN}"/><path d="M-10 320H130L330 120H410" stroke="${YE}"/><path d="M90 -10V410" stroke="${CO}"/></g><g fill="#fff" stroke="${NA}"><circle cx="230" cy="210" r="44" stroke-width="16"/><circle cx="90" cy="90" r="15" stroke-width="9"/><circle cx="90" cy="320" r="15" stroke-width="9"/></g></svg>`;

export function open(D: Content, root: HTMLElement): App {
  root.innerHTML = page;
  const S = createShell(D);
  const { projects, reduce, gsap, ScrollTrigger } = S;

  /* ---------- content ---------- */
  S.fill();
  $('#barName').textContent = S.name;
  $('#hName').textContent = S.name + (/s$/i.test(S.name) ? '’' : '’s');
  $('#hYear').textContent = S.year;
  $('#hub').innerHTML = S.portrait;
  $('#forePic').innerHTML = D.foreword?.image ? S.img(D.foreword.image, S.name) : `${FORE_ART}<span class="cap">Foreword photo</span>`;
  $('#stations').innerHTML = projects.map((p, i) => `<article class="card"><div class="pic">${S.photo(p.cover || p.images?.[0], i)}${logoHTML(p, 'on-card')}</div>${S.title(p)}<p>${S.caption(p)}</p></article>`).join('');
  const cards = $$('.card');
  S.folders(cards);
  $('#board').innerHTML = S.numbers.map((v) => `<div class="dep"><b class="flaps" aria-label="${esc(v.value || '00')}" style="--len:${Math.max(2, (v.value || '00').length)}">${[...(v.value || '00')].map((c) => `<i aria-hidden="true">${esc(c)}</i>`).join('')}</b><span class="${v.label ? '' : 'ph'}">${esc(v.label || 'What it counts')}</span><em></em></div>`).join('');

  /* ---------- the map ---------- */
  const main = $('#main'), svg = $<SVGSVGElement>('#route'), lines = $<SVGGElement>('#lines'), stops = $<SVGGElement>('#stops');
  const train = $('#train'), cars = [...train.children] as HTMLElement[];
  const top = (el: Element) => el.getBoundingClientRect().top - main.getBoundingClientRect().top;
  const left = (el: Element) => el.getBoundingClientRect().left - main.getBoundingClientRect().left;
  let route!: Route, keys: [number, number][] = [], stations: { l: number; el: Element; card?: HTMLElement }[] = [], start = 0, sized = '';
  let at = 0, goal = 0, riding = false;

  function build() {
    const W = main.clientWidth, phone = W <= 760, H = $('#top').offsetHeight, end = top($('#nums')) + 4;
    const size = [W, H, Math.round(end), Math.round(top(cards[cards.length - 1]))].join();
    if (size === sized) return;
    sized = size;
    svg.setAttribute('viewBox', `0 0 ${W} ${end}`); svg.style.height = `${end}px`;
    const t = clamp(W * .0175, 11, 28), g = t * 1.55, k = Math.SQRT1_2;
    main.style.setProperty('--t', `${t.toFixed(1)}px`);
    const T = phone ? top($('#heroTxt')) + $('#heroTxt').offsetHeight : 0, m = H - T; // the map's own room
    const R = phone ? Math.min(W * .215, m * .2) : Math.min(W * .135, m * .235);
    const hx = phone ? W * .62 : W * .7, hy = phone ? T + m * .42 : m * .44;
    const x0 = phone ? 26 : W * .078, y1 = phone ? T + m * .13 : m * .7, y2 = phone ? T + m * .86 : m * .885, c = phone ? 20 : 48;
    const hub = $('#hub');
    hub.style.cssText = `left:${hx - R}px;top:${hy - R}px;width:${R * 2}px`;

    // the line of the year: in from the left, through his portrait, out at the bottom and on down the page
    const dir = phone ? 1 : -1, yo = phone ? hy : hy + g / 2, a = phone ? hx - (hy - y1) : Math.max(W * .3, hx - R - t * 2 - (y1 - yo));
    const pts: Point[] = [[-60, y1], [a, y1]];
    if (phone) pts.push([hx, hy]); else pts.push([a + (y1 - yo), yo], [hx, yo]);
    pts.push([hx, y2 - c], [hx - c, y2], [x0 + c, y2], [x0, y2 + c]);
    const heroBends = pts.length;
    const rows = new Map<number, HTMLElement[]>();
    cards.forEach((el) => { const y = Math.round(top(el)); rows.set(y, [...(rows.get(y) || []), el]); });
    const gap = phone ? 0 : parseFloat(getComputedStyle($('#stations')).rowGap) * .42;
    let x = x0;
    if (!phone) for (const y of rows.keys()) { pts.push([x, y - gap]); x = x === x0 ? W - Math.max(x0 * .55, t * 1.4) : x0; pts.push([x, y - gap]); }
    pts.push([x, end]);
    const radius = (i: number) => (i < heroBends ? (phone ? 22 : 54) : 66);

    const extra = (p: Point[], col: string) => `<path pathLength="1" d="${linePath(p, phone ? 22 : 54)}" stroke="${col}"/>`;
    const up = .4142 * g, my = phone ? T + m * .15 : hy - R - Math.max(26, (hy - R) * .5), yMay = phone ? T + m * .21 : hy - Math.min(hy * .5, W * .84 - hx), yJul = phone ? T + m * .66 : hy + Math.min(y1 - hy, W * .84 - hx);
    lines.setAttribute('stroke-width', t.toFixed(1)); lines.setAttribute('fill', 'none');
    const blueIn: Point[] = phone ? [[-60, y1 - g], [a + up, y1 - g], [hx + up, hy - g]] : [[-60, y1 - g], [a - up, y1 - g], [a - up + (y1 - yo), yo - g], [hx, yo - g]];
    lines.innerHTML = `<path class="pale" d="${linePath(pts.slice(heroBends - 1), 66)}" stroke="${PALE}"/>`
      + extra([[hx, hy], [hx, my], ...(phone ? [[hx + m * .09, my - m * .09], [W + 60, my - m * .09]] : [[hx + 400, my - 400]]) as Point[]], MI) + extra([[hx, hy], [hx + (yJul - hy), yJul], [W + 60, yJul]], YE) + extra([[hx, hy], [W + 60, hy]], CO)
      + extra(blueIn, IN) + extra([[hx, hy], [hx + (hy - yMay), yMay], [W + 60, yMay]], IN);

    // stops: the months on the map, then one big station for the foreword and one for every project
    const fs = phone ? 12.5 : clamp(W * .0145, 15, 21), r = t * .46;
    const stop = (px: number, py: number, s: string, dx = 0, dy = -1, anchor = 'middle') => `<g class="stop"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r.toFixed(1)}" stroke-width="${(t * .25).toFixed(1)}"/><text x="${(px + dx * (t * .9)).toFixed(1)}" y="${(py + (dy ? dy * t * (dy > 0 ? 1.75 : 1.15) : fs * .36)).toFixed(1)}" text-anchor="${anchor}" font-size="${fs.toFixed(1)}">${s}</text></g>`;
    const inX = [.18, .5, .82].map((q) => a * q), mid = y1 - g / 2, edge = (hx + R + W) / 2, diag = (R + t * 1.6) * k, outX = [.2, .5, .8].map((q) => lerp(hx - c, x0 + c, q));
    const spots = [...inX.map((px) => [px, mid, 0, phone ? -1.6 : -1.5]), [hx, (my + hy - R) / 2, 1, 0], [lerp(hx + (hy - yMay), W, phone ? .45 : .5), yMay, 0, -1], [edge, hy, 0, -1],
      [lerp(hx + (yJul - hy), W, phone ? .4 : .5), yJul, 0, 1], [hx + diag, hy + diag, 1, 0], [hx, lerp(hy + R, y2 - c, .55), 1, 0], ...outX.map((px) => [px, y2, 0, -1])];
    stops.innerHTML = spots.map(([px, py, dx, dy], i) => stop(px, py, MONTHS[i], dx, dy, dx ? 'start' : 'middle')).join('');

    route = new Route($<SVGGElement>('#track'), pts, radius, OR, t);
    const heroEnd = route.lengthAt(x0, y2 + c, 0);
    stations = [];
    const big = (px: number, py: number, rad: number, card?: HTMLElement) => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      el.setAttribute('class', 'station'); el.setAttribute('cx', px.toFixed(1)); el.setAttribute('cy', py.toFixed(1)); el.setAttribute('r', rad.toFixed(1)); el.setAttribute('stroke-width', (rad * .46).toFixed(1));
      stops.append(el); stations.push({ l: route.lengthAt(px, py, heroEnd - 1), el, card });
    };
    const ft = $('#foreTitle'); big(x0, top(ft) + ft.offsetHeight * .5, t * (phone ? 1.15 : .95));
    cards.forEach((el) => { if (phone) big(x0, top(el) + 42, t * .95, el); else big(left(el) + t * .7, top(el) - gap, t * .66, el); });

    // where the train should be for every scroll position: level runs are spread out, so it crosses them while they are in view
    const spread = innerHeight * .19, ys = [...rows.keys()], rowGap = ys.length > 1 ? ys[1] - ys[0] : 9999, d = Math.min(spread, rowGap * .4);
    keys = [[-1e4, heroEnd], [y2 + c, heroEnd]];
    let run: { y: number; a: number; b: number } | null = null;
    for (const p of route.pieces) {
      if (p.at < heroEnd - 1) continue;
      if (p.flat) { if (run) run.b = p.at + p.len; else run = { y: p.a[1], a: p.at, b: p.at + p.len }; continue; }
      if (run) { keys.push([run.y - d, run.a], [run.y + d, run.b]); run = null; }
    }
    keys.push([end + 40, route.length]);
    start = y2 + c;
  }
  const follow = (y: number) => {
    let i = 1;
    while (i < keys.length - 1 && y > keys[i][0]) i++;
    const [y0, l0] = keys[i - 1], [yb, l1] = keys[i];
    return y0 < -9e3 ? l1 : lerp(l0, l1, clamp((y - y0) / (yb - y0 || 1)));
  };
  /** At the top the train waits at the end of the map; as you scroll it moves up to the middle of the screen. */
  function aim() {
    const vh = innerHeight, lead = Math.max(.6, start / vh) - .6;
    goal = follow(scrollY + vh * (.6 + lead * (1 - clamp(scrollY / (vh * (lead * 1.6 + .4))))));
  }
  function place(l: number) {
    const gapL = cars[0].offsetWidth * 1.12;
    cars.forEach((c, i) => { const p = route.point(l - i * gapL); c.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%) rotate(${p.deg.toFixed(1)}deg)`; });
  }
  function ride(l: number) {
    route.draw(l); place(l);
    for (const s of stations) { const on = l >= s.l - 2; if (on !== s.el.classList.contains('on')) { s.el.classList.toggle('on', on); s.card?.classList.toggle('on', on); } }
  }

  /* ---------- opening: the lines grow out to the edges and the train pulls in ---------- */
  function intro() {
    if (reduce) return; // the whole line is already drawn
    if (scrollY > 40) { riding = true; at = goal; ride(at); return; }
    const from = { l: 0 };
    gsap.timeline()
      .from('#hub', { scale: 0, duration: .9, ease: 'back.out(1.6)', clearProps: 'transform' }, .05)
      .fromTo('#lines path:not(.pale)', { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', stagger: .07, clearProps: 'strokeDasharray,strokeDashoffset' }, .3)
      .from('#heroTxt > *', { y: 40, opacity: 0, duration: .8, ease: 'power3.out', stagger: .12, clearProps: 'transform,opacity' }, .25)
      .from('#stops .stop', { scale: 0, transformOrigin: '50% 50%', duration: .5, ease: 'back.out(2.4)', stagger: .07, clearProps: 'transform' }, .8)
      .to(from, { l: () => keys[1][1], duration: 2.5, ease: 'power2.inOut', onUpdate: () => { if (!riding) ride(from.l); }, onComplete: () => { if (!riding) { riding = true; at = from.l; } } }, .35);
  }

  /* ---------- wire up ---------- */
  build(); aim(); ride(reduce ? route.length : 0);
  const again = () => { build(); aim(); if (riding || reduce) { at = reduce ? route.length : goal; route.draw(at); ride(at); } };
  let wait = 0;
  new ResizeObserver(() => { clearTimeout(wait); wait = window.setTimeout(again, 120); }).observe(main);
  document.fonts.ready.then(again);
  if (reduce) { document.documentElement.classList.add('still'); return { intro }; }
  addEventListener('scroll', () => { aim(); if (!riding && scrollY > 40) { riding = true; at = Math.max(at, keys[1][1]); } }, { passive: true });
  gsap.ticker.add((_t, ms) => {
    if (!riding || at === goal) return;
    at = Math.abs(goal - at) < .3 ? goal : at + (goal - at) * (1 - Math.exp(-Math.min(.05, ms / 1000) * 9));
    ride(at);
  });

  // the departure board flips to its numbers
  const glyphs = '0123456789';
  ScrollTrigger.create({ trigger: '#board', start: 'top 80%', once: true, onEnter: () => $$('.flaps').forEach((b, row) => ([...b.children] as HTMLElement[]).forEach((el, i) => {
    const want = el.textContent as string; let left2 = 7 + row * 3 + i * 3;
    const flip = () => {
      el.textContent = left2 > 0 && /\d/.test(want) ? glyphs[(Math.random() * 10) | 0] : want;
      el.animate([{ transform: 'rotateX(-80deg)' }, { transform: 'none' }], { duration: 90, easing: 'ease-out' });
      if (left2-- > 0) setTimeout(flip, 85);
    };
    flip();
  })) });
  // the three lines meet at the last station
  const ends = gsap.timeline({ scrollTrigger: { trigger: '#close', start: 'top 65%', once: true } });
  ends.fromTo('#ends g path[pathLength]', { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut', stagger: .1, clearProps: 'strokeDasharray,strokeDashoffset' })
    .from('#endHub', { scale: 0, transformOrigin: '50% 50%', duration: .7, ease: 'back.out(1.9)' }, .75);
  return { intro };
}

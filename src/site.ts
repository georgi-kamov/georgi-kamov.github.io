/*
  The page: side panel with the paper plane, hero, foreword, works deck,
  project folders, numbers and contact.
*/
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { contrastColor, projectColor, textOn } from './colors';
import { closingStrip, forewordArt, monthTiles, poster, yearArt } from './mix';
import { restStops, sideways } from './steps';
import type { App, Content, Project } from './types';

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
/** The value, or a soft placeholder hint when it is empty. */
const f = (v: string | undefined, hint: string, tag = 'span', cls = '') => `<${tag} class="${cls}${v ? '' : ' ph'}">${esc(v || hint)}</${tag}>`;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DOTS = ['#3c42b9', '#e84125', '#ffffff', '#8f3f97'];

export function boot(D: Content): App {
  const P: Project[] = D.projects?.length ? D.projects : [{}];
  const N = P.length;
  const YEAR = D.year || '2026';
  const NAME = D.name || 'Georgi Kamov';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const main = $('#main');
  /** The second design, where everything is built from shapes. */
  const mix = D.design === 'mix';
  document.documentElement.classList.toggle('mix', mix);
  const narrow = () => innerWidth <= 900;
  const colors = P.map((p, i) => projectColor(p.color, i));

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- placeholder art: workshop shapes, shown until there are photos ---------- */
  function art(i: number, k = 0): string {
    const own = colors[i] ?? '#ffc62e', a = contrastColor(own, i + k), b = contrastColor(a, i + k + 1);
    const bg = ['#eceefb', '#fff4d3', '#ffe9e4', '#e6f6f0'][(i + k) % 4];
    // light tints, so the places where the circles overlap stay clean
    const [t1, t2, t3] = [['#ffd35c', '#ff9d96', '#ffb3cd'], ['#a9affa', '#9fdcf7', '#ffb3cd'], ['#ffd35c', '#8fdcc0', '#9fdcf7']][(i + k) % 3];
    const mix = 'style="mix-blend-mode:multiply"';
    const shapes = [
      `<g style="isolation:isolate"><circle cx="155" cy="160" r="92" fill="${t1}"/><circle cx="245" cy="160" r="92" fill="${t2}" ${mix}/><circle cx="200" cy="238" r="92" fill="${t3}" ${mix}/></g>`,
      `<rect x="70" y="80" width="112" height="112" fill="${own}" transform="rotate(-6 126 136)"/><rect x="214" y="66" width="112" height="112" fill="${a}" transform="rotate(5 270 122)"/><rect x="92" y="216" width="112" height="112" fill="${b}" transform="rotate(4 148 272)"/><rect x="226" y="208" width="112" height="112" fill="#ffc62e" transform="rotate(-4 282 264)"/>`,
      `<path d="M40 330a160 160 0 0 1 320 0z" fill="${own}"/><path d="M95 330a105 105 0 0 1 210 0z" fill="${a}"/><path d="M148 330a52 52 0 0 1 104 0z" fill="${b}"/><circle cx="310" cy="92" r="36" fill="#ffc62e"/>`,
      `<path d="M50 320C150 330 130 190 210 210s40 110 120-90" fill="none" stroke="${own}" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 19"/><path d="m272 128 92-62-28 112-32-34z" fill="${a}"/><circle cx="92" cy="110" r="44" fill="${b}"/>`,
      `<path d="M60 84h196v132H142l-42 42v-42H60z" fill="${own}"/><path d="M158 190h186v124h-36v42l-42-42H158z" fill="${a}"/><circle cx="210" cy="252" r="11" fill="#fff"/><circle cx="251" cy="252" r="11" fill="#fff"/><circle cx="292" cy="252" r="11" fill="#fff"/>`,
      `<path d="M50 276h75v64H50z" fill="${own}"/><path d="M125 216h75v124h-75z" fill="${a}"/><path d="M200 156h75v184h-75z" fill="${b}"/><path d="M275 176h75v164h-75z" fill="#3c42b9"/><path d="M309 176V62" stroke="#1d2160" stroke-width="6" stroke-linecap="round"/><path d="m312 64 58 24-58 24z" fill="#e84125"/>`,
      `<circle cx="200" cy="200" r="132" fill="${own}"/><circle cx="200" cy="200" r="92" fill="#fff"/><circle cx="200" cy="200" r="54" fill="${a}"/><path d="M200 200 318 82" stroke="#1d2160" stroke-width="7" stroke-linecap="round"/><path d="m308 92 2-38 36-28 2 26 26 2-28 36z" fill="#ffc62e"/>`,
    ];
    return `<svg class="art" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="400" fill="${bg}"/>${shapes[(i + k) % shapes.length]}</svg>`;
  }
  const img = (src: string, alt: string) => `<img src="${esc(src)}" alt="${esc(alt)}" decoding="async">`;
  const photo = (src: string | undefined, i: number, k = 0, alt = '') => (src ? img(src, alt) : mix ? poster(i + k) : art(i, k));
  const logo = (p: Project, cls: string) => (p.logo ? `<span class="plogo ${cls}"><img src="${esc(p.logo)}" alt="${esc(`${p.client || p.title || 'Brand'} logo`)}"></span>` : '');

  /* ---------- static content ---------- */
  if (mix) {
    // his portrait also comes cut out of its background; any other photo fills the circle
    const own = D.portrait === 'images/georgi.jpg';
    const face = D.portrait ? img(own ? 'images/georgi-cutout.webp' : D.portrait, NAME).replace('<img', `<img class="${own ? 'cut' : ''}"`) : '';
    const year = yearArt(YEAR, face || '<i></i>');
    $('#top').innerHTML = `<div class="hero-in"><h1><span class="h-name" id="hName"></span> <span class="${year ? 'sr' : 'h-year'}" data-year></span></h1>
      ${year ? `<div class="year" id="year" style="--n:${YEAR.length}">${year}</div>` : ''}<p class="h-tag" id="tagline"></p></div>`;
    $('#top').insertAdjacentHTML('afterend', `<div class="quilt" id="quilt" aria-hidden="true">${monthTiles(MONTHS)}</div>`);
    $('#close .foot').insertAdjacentHTML('beforebegin', `<div class="strip" id="strip" aria-hidden="true">${closingStrip()}</div>`);
  }
  $$('[data-year]').forEach((el) => { el.textContent = YEAR; });
  $('#sideName').innerHTML = NAME.split(' ').map(esc).join('<br> ');
  $('#hName').textContent = NAME + (/s$/i.test(NAME) ? '’' : '’s');
  $('#tagline').innerHTML = f(D.tagline, 'A short line about the year');
  if (!mix) {
    $('#heroSq').innerHTML = photo(D.portrait, 0, 0, NAME);
    $('#digits').innerHTML = [...YEAR].map((c) => `<span>${esc(c)}</span>`).join('');
    $('#months').innerHTML = MONTHS.map((m, i) => `<span><i style="background:${DOTS[i % 4]}"></i>${m}</span>`).join('');
  }
  const words = [...(D.marquee?.length ? D.marquee : ['Projects', 'Workshops', 'Talks', 'Teams', 'Ideas']), YEAR];
  const mtrack = $('#mtrack');
  mtrack.innerHTML = words.map((w) => `<span>${esc(w)}<i></i></span>`).join('').repeat(4);

  const text = D.foreword?.text;
  const letter = $('#letter');
  letter.classList.toggle('ph', !text);
  letter.innerHTML = (text || 'A short letter about the year: what it was about, what changed, who you worked with, and what you are proud of.')
    .trim().split(/\s+/).map((w) => `<span>${esc(w)}</span>`).join(' ');
  $('#sig').innerHTML = f(D.foreword?.signature, 'Signature');
  $('#sigName').textContent = `${NAME}, ${YEAR}`;
  $('#foreSq').innerHTML = (mix && !D.foreword?.image ? forewordArt() : photo(D.foreword?.image, 1, 2, NAME)) + (D.foreword?.image ? '' : '<span class="cap">Foreword photo</span>');

  const numbers = (D.numbers?.length ? D.numbers : [{}, {}, {}, {}]).slice(0, 4);
  $('#numsTitle').textContent = `${YEAR} in numbers`;
  $('#venn').innerHTML = numbers.map((n) => {
    const v = n.value || '00';
    return `<div class="num" style="--len:${Math.max(3, v.length)}"><i></i><b class="${n.value ? '' : 'ph'}" data-v="${esc(n.value)}">${esc(v)}</b>${f(n.label, 'What it counts')}</div>`;
  }).join('');

  const C = D.closing || {};
  const href = (v: string) => (/^https:\/\//.test(v) ? v : `https://${v.replace(/^https?:\/\//, '')}`);
  const closeTitle = $('#closeTitle');
  closeTitle.classList.toggle('ph', !C.title);
  closeTitle.innerHTML = (C.title || 'A closing line, an invitation to get in touch').split(/\s+/).map((w) => `<span>${esc(w)}</span>`).join(' ');
  const btn = (v: string | undefined, label: string, link: (v: string) => string, show = label) =>
    (v ? `<a class="btn" href="${esc(link(v))}">${esc(show)}</a>` : `<span class="btn ph">${label}</span>`);
  $('#contact').innerHTML = btn(C.email, 'Email', (v) => `mailto:${v}`, C.email) + btn(C.website, 'Website', href, C.website)
    + btn(C.linkedin, 'LinkedIn', href) + btn(C.facebook, 'Facebook', href);
  $('#footCopy').textContent = NAME;
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Sofia', hour: '2-digit', minute: '2-digit' });
  const tick = () => { $('#clock').textContent = time.format(new Date()); };
  tick(); setInterval(tick, 5000);

  /* ---------- smooth scroll ---------- */
  const lenis = reduce ? null : new Lenis({ lerp: .1, smoothWheel: true });
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollToY = (y: number) => { if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else scrollTo({ top: y }); };
  const IDS = ['top', 'fore', 'works', 'nums', 'close'];
  let stops: number[] = [];
  const barH = () => (narrow() ? $('#side').offsetHeight : 0);
  function measure() {
    stops = IDS.map((id) => {
      if (id === 'top') return 0;
      const el = document.getElementById(id) as HTMLElement;
      const pin = ScrollTrigger.getAll().find((t) => t.trigger === el && t.pin);
      return Math.max(0, pin ? pin.start : el.getBoundingClientRect().top + scrollY - barH());
    });
  }
  $$('[data-to]').forEach((b) => b.addEventListener('click', () => {
    measure();
    scrollToY(stops[IDS.indexOf(b.dataset.to as string)]);
  }));

  /* ---------- the paper plane flies down the side panel as you read ---------- */
  const plane = $<SVGElement>('#plane'), flight = $('#flight');
  const links = $$('#flight button');
  let flown = 0, lean = 0, seenY = -1, still = false;
  function planeFrame() {
    if (!stops.length) return;
    const y = scrollY;
    // nothing to draw once the plane has caught up and the page is still
    if (y === seenY && Math.abs(lean) < .01 && still) return;
    seenY = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    let i = 0;
    while (i < stops.length - 1 && y >= Math.min(stops[i + 1], max) - 2) i++;
    const end = i < stops.length - 1 ? Math.min(stops[i + 1], max) : max;
    const goal = Math.min(IDS.length - 1, i + (i < IDS.length - 1 && end > stops[i] ? clamp((y - stops[i]) / (end - stops[i])) : 0));
    // the section counts as current once it fills half the screen
    let now = i;
    if (i < IDS.length - 1 && y >= Math.min(stops[i + 1] - innerHeight * .5, max - 2)) now++;
    const step = (goal - flown) * (reduce ? 1 : .12);
    flown += step; still = Math.abs(step) < .00005;
    lean += (clamp(step * 500, -38, 38) - lean) * .12;
    links.forEach((b, k) => { const on = k === now; if (on !== b.classList.contains('on')) { b.classList.toggle('on', on); b.toggleAttribute('aria-current', on); } });
    if (narrow()) {
      const x = flown / (IDS.length - 1);
      flight.style.setProperty('--flown', x.toFixed(4));
      plane.style.transform = `translateX(${(x * (flight.clientWidth - 24)).toFixed(1)}px) rotate(${(42 - lean * .5).toFixed(1)}deg)`;
    } else {
      const k = Math.min(Math.floor(flown), links.length - 2), mid = (b: HTMLElement) => b.offsetTop + b.offsetHeight / 2;
      const py = lerp(mid(links[k]), mid(links[k + 1]), flown - k);
      flight.style.setProperty('--flown', (py / flight.offsetHeight).toFixed(4));
      plane.style.transform = `translate(${(Math.sin(flown * Math.PI * 2) * 5).toFixed(1)}px,${(py - 13).toFixed(1)}px) rotate(${(42 + Math.min(90, Math.abs(lean) * 2.4) * Math.sign(lean)).toFixed(1)}deg)`;
    }
  }

  /* ---------- hero: circles burst out of the photo and the year bounces in ---------- */
  const hero = $('#top'), pic = $('#heroPic');
  const back = gsap.parseEase('back.out(2.2)'), inOut = gsap.parseEase('power2.inOut');
  const wipes = $$('#wipes .wipe'), digits = $$('#digits span'), months = $$('#months span');
  const centre = { x: 0, y: 0, r: 0 };
  function measureHero() {
    const h = hero.getBoundingClientRect(), r = pic.getBoundingClientRect();
    centre.x = r.left - h.left + r.width / 2; centre.y = r.top - h.top + r.height / 2;
    centre.r = Math.hypot(Math.max(centre.x, h.width - centre.x), Math.max(centre.y, h.height - centre.y)) + 10;
  }
  function renderHero(p: number) {
    wipes.forEach((w, i) => {
      const t = inOut(clamp((p - .04 - i * .11) / .36));
      w.style.visibility = t > 0 ? 'visible' : 'hidden';
      w.style.clipPath = `circle(${(t * centre.r).toFixed(1)}px at ${centre.x.toFixed(1)}px ${centre.y.toFixed(1)}px)`;
    });
    digits.forEach((d, i) => {
      const t = clamp((p - .4 - i * .07) / .24), e = back(t);
      d.style.opacity = t > 0 ? '1' : '0';
      d.style.transform = `translateY(${((1 - e) * 90).toFixed(2)}%) rotate(${((1 - e) * (i % 2 ? 28 : -28)).toFixed(2)}deg)`;
    });
    months.forEach((m, i) => { m.style.transform = `scale(${Math.max(0, back(clamp((p - .6 - i * .018) / .14))).toFixed(3)})`; });
  }
  if (!reduce && !mix) {
    const circles = $$('.hero .vc');
    const move = circles.map((c) => [gsap.quickTo(c, 'x', { duration: .9, ease: 'power3.out' }), gsap.quickTo(c, 'y', { duration: .9, ease: 'power3.out' })]);
    hero.addEventListener('pointermove', (e) => {
      const dx = e.clientX / innerWidth - .5, dy = e.clientY / innerHeight - .5;
      move.forEach(([x, y], i) => { const k = [70, -90, 50][i]; x(dx * k); y(dy * k); });
    });
  }
  /** The page opens as a full indigo sheet that folds back into the side panel. */
  function intro() {
    const root = document.documentElement;
    if (reduce || scrollY > 40) { root.classList.remove('folded'); return; }
    const side = $('#side');
    const from = narrow() ? { height: '100svh' } : { width: '100vw' };
    root.classList.remove('folded');
    const open = gsap.timeline({ onComplete: measure })
      .from(side, { ...from, duration: .95, ease: 'expo.inOut', clearProps: 'width,height' }, .1);
    if (mix) {
      // the shapes fly in from all over and land as the year
      const far = () => gsap.utils.random(-1, 1) * 420;
      open.from('.year .pc', { x: far, y: far, rotate: () => gsap.utils.random([-270, -180, 180, 270]), scale: .3, transformOrigin: '50% 50%', duration: 1.25, ease: 'back.out(1.15)', stagger: { each: .035, from: 'random' } }, .55)
        .from('.year .pc', { opacity: 0, duration: .2, stagger: { each: .02, from: 'random' } }, .5)
        .from('.hero .h-name', { y: 40, opacity: 0, duration: .7, ease: 'back.out(1.6)', clearProps: 'transform,opacity' }, .8)
        .from('.hero .h-tag', { y: 30, opacity: 0, duration: .7, ease: 'back.out(1.6)', clearProps: 'transform,opacity' }, 1.3);
      return;
    }
    open
      .from('.hero .vc', { scale: 0, duration: 1.1, ease: 'elastic.out(1,.6)', stagger: .09, clearProps: 'scale' }, .7)
      .from('#heroSq', { scale: 0, rotate: -24, duration: .8, ease: 'back.out(1.7)', clearProps: 'transform' }, .8)
      .from('.hero-copy > *', { y: 50, opacity: 0, duration: .7, ease: 'back.out(1.6)', stagger: .1, clearProps: 'transform,opacity' }, .85);
  }

  /* ---------- word band, pushed along by scrolling ---------- */
  let mx = 0, vel = 0, bandW = 0, bandOn = false;
  new IntersectionObserver((es) => { bandOn = es[0].isIntersecting; bandW = mtrack.scrollWidth / 4; }, { rootMargin: '80px' }).observe(mtrack);
  function marqueeFrame(dt: number) {
    if (!bandOn) return;
    vel += ((lenis ? lenis.velocity : 0) - vel) * .1;
    mx -= (70 + Math.abs(vel) * 28) * dt;
    if (bandW && -mx > bandW) mx += bandW;
    mtrack.style.transform = `translateX(${mx.toFixed(1)}px)`;
  }

  /* ---------- works: photos scattered on the wall gather into a deck you flick through ---------- */
  const works = $('#works'), deck = $('#deck'), paintA = $('#paintA'), paintB = $('#paintB');
  deck.innerHTML = P.map((p, i) => `<article class="card" data-i="${i}"><div class="card-pic">${photo(p.cover || p.images?.[0], i)}${logo(p, 'on-card')}</div>
    <div class="card-txt"><div>${f(p.title, 'Project title', 'h3')}<p>${p.client || p.month ? esc([p.client, p.month].filter(Boolean).join(', ')) : '<span class="ph">Client, month</span>'}</p></div><button class="btn sm" aria-label="Open ${esc(p.title || `project ${i + 1}`)}">Open</button></div></article>`).join('');
  const cards = $$('#deck .card');
  $('#windex').innerHTML = P.map((p, i) => `<li><button data-w="${i}" class="${p.title ? '' : 'ph'}">${esc(p.title || `Project ${i + 1}`)}</button></li>`).join('');
  const index = $$('#windex button');
  $('#wmonths').innerHTML = MONTHS.map((m) => `<li>${m}</li>`).join('');
  const count = $('#wcount');
  const monthEls = $$('#wmonths li');
  const monthOf = (m?: string) => (m ? MONTHS.findIndex((x) => m.trim().toLowerCase().startsWith(x.toLowerCase())) : -1);
  const seeded = (i: number, k: number) => { const v = Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v) - .5; };
  const tall = mix ? 1.53 : 1.24; // height of a card for its width
  let spots: { x: number; y: number; r: number; s: number }[] = [];
  let worksST: ScrollTrigger | null = null, turn = 0, target = 0, front = -2, drawn = -1, W = 0, H = 0;

  function measureWorks() {
    W = works.clientWidth; H = deck.offsetTop + deck.clientHeight;
    const low = H < 500;
    const cw = Math.min(narrow() ? W * .78 : W * .42, (H - (low ? 104 : narrow() ? 250 : 190)) / tall, 560);
    works.style.setProperty('--cw', `${cw.toFixed(0)}px`);
    // loose rows for the scattered wall, as even as they can be with the longer ones in the middle
    const perRow = low ? N : narrow() ? (N > 4 ? 3 : 2) : Math.max(3, Math.ceil(N / 2)), rows = Math.ceil(N / perRow);
    const mid = (rows - 1) / 2, base = Math.floor(N / rows);
    const lens = Array<number>(rows).fill(base);
    [...lens.keys()].sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b).slice(0, N - base * rows).forEach((k) => { lens[k]++; });
    const top = low ? 120 : narrow() ? 130 : 140, gx = (W * .95) / Math.max(...lens), gy = (H - top - 16) / rows;
    const s = Math.min(gx / (cw * 1.08), gy / (cw * tall * 1.08), .8);
    const centre = deck.offsetTop + deck.clientHeight / 2;
    spots = [];
    lens.forEach((len, row) => {
      for (let col = 0; col < len; col++) {
        const i = spots.length;
        spots.push({ x: (col - (len - 1) / 2) * gx + seeded(i, 1) * gx * .1, y: top + gy * (row + .5) - centre + seeded(i, 2) * gy * .06, r: seeded(i, 3) * 16, s });
      }
    });
    drawn = -1;
  }
  function renderWorks() {
    if (drawn === turn) return;
    drawn = turn;
    const gather = inOut(clamp(turn / .9));
    const raw = clamp(turn - 1, 0, N - 1), k = Math.min(Math.floor(raw), Math.max(0, N - 2));
    const flick = smooth(raw - k), pos = k + flick;
    cards.forEach((c, i) => {
      const d = i - pos, o = spots[i];
      let x: number, y: number, r: number, s = 1;
      if (d < 0) { const t = -d; x = -t * (W * .5 + c.offsetWidth * .8); y = -Math.sin(Math.min(t, 1) * Math.PI * .5) * 90; r = -t * 26; }
      else { const t = Math.min(d, 3); x = t * (narrow() ? 8 : 20); y = -t * 12; r = Math.min(d, 1) * (i % 2 ? 5 : -5) + Math.max(0, t - 1) * (i % 2 ? 1.5 : -1.5); s = 1 - t * .035; }
      x = lerp(o.x, x, gather); y = lerp(o.y, y, gather); r = lerp(o.r, r, gather); s = lerp(o.s, s, gather);
      c.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`;
      c.style.zIndex = String(N - i);
      c.style.visibility = gather === 1 && (d < -1 || d > 4) ? 'hidden' : 'visible';
    });
    // the background changes colour as a circle growing from behind the deck
    const wall = gather < 1, t = wall ? gather : flick;
    const from = wall ? '#ffffff' : colors[k], to = wall ? colors[0] : colors[Math.min(k + 1, N - 1)];
    paintA.style.background = from; paintB.style.background = to;
    paintB.style.clipPath = `circle(${(t * Math.hypot(W, H) * .56).toFixed(1)}px at 50% ${(deck.offsetTop + deck.clientHeight / 2).toFixed(0)}px)`;
    works.style.setProperty('--on', wall ? (t > .8 ? textOn(to) : '#3c42b9') : textOn(t > .6 ? to : from));
    const now = gather > .9 ? Math.round(pos) : -1;
    if (now !== front) {
      front = now;
      works.classList.toggle('dealt', now >= 0);
      cards.forEach((c, i) => { c.classList.toggle('front', i === now); });
      index.forEach((b, i) => b.classList.toggle('on', i === now));
      if (now >= 0) count.textContent = `${now + 1} / ${N}`;
      const m = now >= 0 ? monthOf(P[now].month) : -1;
      monthEls.forEach((el, i) => el.classList.toggle('on', i === m));
    }
  }
  // the wall gathers over half a screen, then every card takes one turn of the wheel or one short swipe
  const gatherLen = () => innerHeight * .55, cardLen = () => clamp(innerHeight * .38, 220, 400);
  const stopsY = () => (worksST ? [worksST.start, ...P.map((_, i) => cardY(i))] : []);
  const cardY = (i: number) => (worksST ? worksST.start + gatherLen() + cardLen() * i : 0);
  index.forEach((b, i) => b.addEventListener('click', () => scrollToY(cardY(i))));
  cards.forEach((c, i) => {
    c.addEventListener('click', () => { if (reduce || i === front) openFolder(i); else scrollToY(cardY(i)); });
    c.addEventListener('focusin', (e) => { if (!reduce && i !== front && (e.target as HTMLElement).matches(':focus-visible')) scrollToY(cardY(i)); });
  });

  /* ---------- project folder ---------- */
  const modal = $('#modal'), folder = $('#folder'), fcover = $('#fcover'), prints = $('#prints'), sheet = $('#sheet'), mbg = $('#mbg'), mpaint = $('#mpaint');
  let openI = 0, tl: gsap.core.Timeline | null = null, lastFocus: HTMLElement | null = null, fanned = false, lead = -1;
  function fill(i: number) {
    const p = P[i], folderColor = contrastColor(colors[i], i);
    folder.style.setProperty('--fc', folderColor);
    folder.style.setProperty('--fon', textOn(folderColor));
    fcover.innerHTML = `<div>${f(p.title, 'Project title', 'b')}<small>${esc(NAME)}, ${esc(YEAR)}</small></div>`;
    prints.innerHTML = [0, 1, 2].map((k) => `<div class="print"><div>${photo(p.images?.[k], i, k + 1)}</div><small>${p.images?.[k] ? '' : `Photo ${k + 1}`}</small></div>`).join('');
    sheet.innerHTML = `<div class="st">${f(p.title, 'Project title', 'h3')}${logo(p, 'in-sheet')}</div>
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

  let origin = '50% 50%';
  function openFolder(i: number, at?: Element) {
    const first = modal.hidden;
    const previous = colors[openI];
    openI = (i + N) % N;
    if (first) { lastFocus = document.activeElement as HTMLElement; modal.hidden = false; lenis?.stop(); document.documentElement.style.overflow = 'hidden'; }
    const r = (at || cards[openI]).getBoundingClientRect();
    origin = `${(r.left + r.width / 2).toFixed(0)}px ${(r.top + r.height / 2).toFixed(0)}px`;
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
      .fromTo(mpaint, { clipPath: `circle(0% at ${origin})` }, { clipPath: `circle(150% at ${origin})`, duration: .75, ease: 'power2.inOut' })
      .fromTo(folder, { y: 260, opacity: 0, rotate: 10 }, { y: 0, opacity: 1, rotate: -2, duration: .7, ease: 'back.out(1.5)' }, .25)
      .fromTo(sheet, { y: 120, opacity: 0, rotate: 3 }, { y: 0, opacity: 1, rotate: 0, duration: .7, ease: 'back.out(1.4)' }, .38)
      .to(fcover, { rotateX: -180, duration: .55, ease: 'power2.inOut' }, .8)
      .set(fcover, { autoAlpha: 0 })
      .to(pr, { xPercent: (k: number) => pose(k, -1).xPercent, yPercent: (k: number) => pose(k, -1).yPercent, rotate: (k: number) => pose(k, -1).rotate, scale: 1, duration: .75, ease: 'back.out(2)', stagger: .07 }, 1.1);
  }
  function closeFolder() {
    const done = () => { modal.hidden = true; document.documentElement.style.overflow = ''; lenis?.start(); lastFocus?.focus({ preventScroll: true }); };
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

  /* ---------- numbers roll in and count up ---------- */
  function countUp() {
    $$('#venn b').forEach((el) => {
      const raw = el.dataset.v || '', m = raw.match(/^(\D*)(\d+)(\D*)$/); // plain whole numbers only, so "4.8" or "1,200" stay as written
      if (!m) return;
      const o = { v: 0 };
      gsap.to(o, { v: +m[2], duration: 1.4, ease: 'power3.out', onUpdate: () => { el.textContent = m[1] + Math.round(o.v) + m[3]; }, onComplete: () => { el.textContent = raw; } });
    });
  }

  /* ---------- contact: the plane takes off ---------- */
  const loop = $<SVGPathElement>('#loopP'), loopMask = $<SVGPathElement>('#loopMask'), loopPlane = $<SVGGElement>('#loopPlane');
  let loopLen = 0, loopAt = 0;
  /** Wide: under the buttons, up the right-hand side, one loop, and away. Narrow: one loop in the space below the buttons. */
  function measureLoop() {
    const svg = $<SVGSVGElement>('#loop'), w = svg.clientWidth, h = svg.clientHeight;
    const room = innerHeight < 500 ? 100 : 210;
    const pt = (x: number, y: number) => `${(x * w).toFixed(0)} ${(narrow() ? h - room + y * room : y * h).toFixed(0)}`;
    const d = narrow()
      ? `M${pt(-.05, .75)}C${pt(.25, .98)} ${pt(.56, .95)} ${pt(.54, .5)}S${pt(.3, .1)} ${pt(.32, .48)}S${pt(.74, .95)} ${pt(.88, .3)}`
      : `M${pt(-.03, .88)}C${pt(.35, .99)} ${pt(.82, .97)} ${pt(.92, .62)}S${pt(.84, .07)} ${pt(.73, .12)}S${pt(.7, .29)} ${pt(.8, .26)}S${pt(.9, .17)} ${pt(.93, .1)}`;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    loop.setAttribute('d', d); loopMask.setAttribute('d', d);
    loopLen = loop.getTotalLength();
    loopMask.style.strokeDasharray = `${loopLen}`;
    renderLoop(loopAt);
  }
  function renderLoop(p: number) {
    loopAt = p;
    const at = p * loopLen, a = loop.getPointAtLength(Math.max(0, at - 1)), b = loop.getPointAtLength(Math.min(loopLen, at + 1));
    loopMask.style.strokeDashoffset = String(loopLen - Math.max(0, at - 40));
    loopPlane.setAttribute('transform', `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI).toFixed(1)})`);
  }

  /* ---------- wire up ---------- */
  if (reduce) {
    document.documentElement.classList.add('still');
    works.style.setProperty('--on', '#3c42b9');
    loopAt = 1; measureLoop(); addEventListener('resize', measureLoop);
  } else {
    if (!mix) { measureHero(); renderHero(0); }
    measureWorks(); renderWorks(); measureLoop();
    if (mix) {
      // the digits tumble away at their own pace, and every month tile turns half a round into place
      gsap.to('.yd', { y: (i: number) => [-70, -190, -110, -240][i % 4], rotate: (i: number) => [-10, 7, 12, -8][i % 4], ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .5 } });
      gsap.fromTo('#quilt svg', { rotate: (i: number) => (i % 2 ? 180 : -180) }, { rotate: 0, ease: 'power1.out', stagger: .05, scrollTrigger: { trigger: '#quilt', start: 'top 95%', end: 'bottom 97%', scrub: .6 } });
    } else ScrollTrigger.create({ trigger: hero, start: 'top top', end: () => `+=${innerHeight * 1.9}`, pin: true, onUpdate: (s) => renderHero(s.progress) });
    if (text) {
      const ws = [...letter.children] as HTMLElement[];
      ws.forEach((w) => { w.style.opacity = '.25'; });
      ScrollTrigger.create({ trigger: letter, start: 'top 80%', end: 'bottom 50%', onUpdate: (s) => { const n = s.progress * ws.length * 1.1; ws.forEach((w, i) => { w.style.opacity = i < n ? '1' : '.25'; }); } });
    }
    gsap.fromTo('#foreSq', { rotate: 9, y: 70 }, { rotate: -3, y: -20, ease: 'none', scrollTrigger: { trigger: '#fore', start: 'top bottom', end: 'bottom 60%', scrub: .6 } });
    gsap.fromTo('.fore .vc', { scale: .2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '#forePic', start: 'top bottom', end: 'top 30%', scrub: .6 } });
    worksST = ScrollTrigger.create({ trigger: works, start: 'top top', end: () => `+=${gatherLen() + cardLen() * (N - 1)}`, pin: true, onUpdate: (s) => {
      const y = s.progress * (s.end - s.start);
      target = y < gatherLen() ? y / gatherLen() : 1 + (y - gatherLen()) / cardLen();
    } });
    restStops(lenis as Lenis, stopsY);
    sideways(works, () => front >= 0 && !!worksST?.isActive && modal.hidden, (by) => scrollToY(cardY(clamp(front + by, 0, N - 1))));
    gsap.from('.num', { xPercent: -160, rotate: -200, opacity: 0, duration: 1.2, ease: 'back.out(1.2)', stagger: { each: .1, from: 'end' }, scrollTrigger: { trigger: '#venn', start: 'top 82%', once: true, onEnter: countUp } });
    gsap.from('#closeTitle span', { yPercent: 130, rotate: 14, opacity: 0, duration: .7, ease: 'back.out(2)', stagger: .08, scrollTrigger: { trigger: '#closeTitle', start: 'top 88%' } });
    gsap.from('#contact > *', { scale: 0, duration: .55, ease: 'back.out(2)', stagger: .07, scrollTrigger: { trigger: '#contact', start: 'top 95%' } });
    ScrollTrigger.create({ trigger: '#close', start: 'top 75%', end: 'bottom bottom', onUpdate: (s) => renderLoop(s.progress) });
    if (mix) gsap.fromTo('#strip svg', { rotate: (i: number) => (i % 2 ? 270 : -270) }, { rotate: 0, ease: 'power1.out', stagger: .05, scrollTrigger: { trigger: '#close', start: 'top 60%', end: 'bottom bottom', scrub: .6 } });
    ScrollTrigger.addEventListener('refresh', () => { if (!mix) measureHero(); measureWorks(); measureLoop(); measure(); });
    addEventListener('load', () => ScrollTrigger.refresh());
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
  measure();
  addEventListener('resize', () => { measure(); seenY = -1; });
  gsap.ticker.add((_t, ms) => {
    planeFrame();
    if (reduce) return;
    const dt = Math.min(.05, ms / 1000), gap = target - turn;
    turn = Math.abs(gap) < .0005 ? target : turn + gap * (1 - Math.exp(-dt * 14));
    renderWorks();
    if (!mix) marqueeFrame(dt);
  });
  main.classList.add('ready');
  return { intro };
}

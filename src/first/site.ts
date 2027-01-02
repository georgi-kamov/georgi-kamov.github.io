// @ts-nocheck
/*
  The page itself: hero, marquee, foreword, works wheel, frosted folders,
  numbers and contact. Ported from the first single-file version, so it is
  left untyped.
*/
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { restStops, sideways } from '../steps';

export function boot(D, hooks = {}){
const P = (D.projects && D.projects.length) ? D.projects : [{}];
const N = P.length;
const YR = D.year || '2026';
const NAME = D.name || 'Georgi Kamov';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f = (v, hint, tag = 'span', cls = '') => v ? `<${tag} class="${cls}">${esc(v)}</${tag}>` : `<${tag} class="${cls} ph">${esc(hint)}</${tag}>`;
const two = i => String(i + 1).padStart(2, '0');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
/* how far to move in one frame, so things catch up equally fast on a slow screen, a normal one and a 120 Hz one */
const per = (k, dt) => reduce ? 1 : 1 - (1 - k) ** (dt * 60);

/* generated cover art per project, so empty projects still look intentional */
const HUES = [[8,28,350],[262,300,220],[190,160,230],[38,14,330],[148,190,90],[220,260,190],[330,10,280],[52,30,12]];
const hexHue = hex => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return null; const n = parseInt(m[1], 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return 0; const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return Math.round(h * 60 + 360) % 360; };
function art(i, k = 0){
  const ch = hexHue((P[i] || {}).color);
  const [a,b,c] = ch === null ? HUES[(i + k * 3) % HUES.length] : [ch + k * 22, ch + 34 + k * 22, ch - 40 + k * 22];
  let s = (i + 3 + k * 11) * 7919;
  const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  return `radial-gradient(70% 60% at ${20+r()*30}% ${15+r()*25}%, hsl(${a} 52% 66%) 0, transparent 62%),radial-gradient(60% 70% at ${60+r()*30}% ${60+r()*30}%, hsl(${b} 44% 52%) 0, transparent 66%),radial-gradient(50% 50% at ${r()*100}% ${70+r()*30}%, hsl(${c} 36% 74% / .7) 0, transparent 60%),linear-gradient(${120+r()*90}deg, hsl(${a} 26% 24%), hsl(${b} 30% 36%))`;
}
/* brand logo chip: a light tile so any logo (dark or light) stays readable */
const logoHTML = (p, cls = '') => p && p.logo ? `<span class="plogo ${cls}"><img src="${esc(p.logo)}" alt="${esc((p.client || p.title || 'Brand') + ' logo')}"></span>` : '';

const coverHTML = (i, imgIdx = 0, withText = true) => {
  const p = P[i] || {}, src = (withText && p.cover) || (p.images || [])[imgIdx];
  return `<div class="cover">${src ? `<img src="${esc(src)}" alt="" decoding="async">` : `<div class="art" style="background:${art(i, imgIdx)}"></div>`}${withText ? `<span class="ix">${two(i)}</span>${logoHTML(p, 'cv')}<span class="ct ${p.title ? '' : 'ph'}">${esc(p.title || 'Project title')}</span>` : ''}</div>`;
};

/* ---------- static content ---------- */
const splitChars = w => [...w].map(ch => `<span class="c">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('');
const [first, ...rest] = NAME.split(' ');
$('#h1').textContent = NAME + ', ' + YR;
$('#navyr').textContent = YR; $('#yy').textContent = YR.slice(-2);
$('#hyr').textContent = 'Yearbook ' + YR; $('#hbig').innerHTML = ['b1', 'b2', 'b3', 'b4'].map(c => `<b class="${c}">${esc(YR)}</b>`).join('');
$('#tagline').innerHTML = f(D.tagline, 'A short line about the year');
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
$('#ruler').innerHTML = MON.map(m => `<span><i></i><em>${m}</em><em class="s">${m[0]}</em></span>`).join('') + '<b class="ruler-fill"></b>';
const foreImg = (D.foreword && D.foreword.image) || '';
const portraitHTML = (cap) => foreImg ? `<img src="${esc(foreImg)}" alt="${esc(NAME)}">` : `<div class="mono"><b>${esc(NAME.split(' ').map(w => w[0]).join(''))}</b>${cap ? `<span>Portrait</span>` : ''}</div>`;
const heroPortrait = () => D.portrait ? `<img src="${esc(D.portrait)}" alt="">` : `<div class="mono hm"></div>`;
const layerHTML = isInk => `<div class="hport"><div class="pimg${D.portrait ? '' : ' ph'}">${heroPortrait()}</div>${!isInk && !D.portrait ? '<span class="hcap">Hero photo</span>' : ''}</div><div class="hname"><span class="hline a"><span class="w">${splitChars(first)}</span></span><span class="hline b"><span class="w">${splitChars(rest.join(' '))}</span></span></div>`;
$('#hBase').innerHTML = layerHTML(false); $('#hInk').innerHTML = `<div class="hl-in" id="hInkIn">${layerHTML(true)}</div>`;
const mWords = (D.marquee && D.marquee.length ? D.marquee : ['Projects', 'Workshops', 'Talks', 'Teams', 'Ideas']).concat([YR]);
const mtrack = $('#mtrack');
mtrack.innerHTML = Array(4).fill(mWords.map(w => `<span>${esc(w)}<i></i></span>`).join('')).join('');
const mtrack2 = $('#mtrack2');
const mWords2 = [NAME, 'Yearbook ' + YR, 'The year in review'];
mtrack2.innerHTML = Array(6).fill(mWords2.map(w => `<span>${esc(w)}<i></i></span>`).join('')).join('');
$('#arch').innerHTML = portraitHTML(false) + (foreImg ? '' : '<span class="cap">Foreword photo</span>');

const L = $('#letter');
const ftext = D.foreword?.text;
if (ftext){ L.innerHTML = ftext.split(/\s+/).map(w => `<span class="wd">${esc(w)}</span>`).join(' '); }
else { L.classList.add('ph'); L.innerHTML = 'A short letter about the year: what it was about, what changed, who you worked with, and what you are proud of.'.split(' ').map(w => `<span class="wd">${w}</span>`).join(' '); }
$('#sig').innerHTML = f(D.foreword?.signature, 'Signature');
$('#sigName').textContent = NAME + ', ' + YR;
$('#bigname').textContent = NAME;

$('#ngrid').innerHTML = (D.numbers && D.numbers.length ? D.numbers : [{},{},{},{}]).slice(0, 4).map(s =>
  `<div><div class="v" data-v="${esc(s.value || '')}">${s.value ? esc(s.value) : '00'}</div>${f(s.label, 'What it counts', 'div', 'k')}</div>`).join('');
$('#numsTitle').textContent = YR + ' in numbers';

const C = D.closing || {};
const ctitle = C.title || 'A closing line, an invitation to get in touch';
$('#closeTitle').innerHTML = `<span class="${C.title ? '' : 'ph'}">${ctitle.split(/\s+/).map(w => `<span class="fw">${esc(w)}</span>`).join(' ')}</span>`;
const url = v => /^https:\/\//.test(v) ? v : 'https://' + String(v).replace(/^https?:\/\//, '');
$('#contact').innerHTML = [
  C.email ? `<a class="pill" href="mailto:${esc(C.email)}">${esc(C.email)}</a>` : `<span class="pill ph">Email</span>`,
  C.website ? `<a class="pill" href="${esc(url(C.website))}">${esc(C.website)}</a>` : `<span class="pill ph">Website</span>`,
  C.linkedin ? `<a class="pill" href="${esc(url(C.linkedin))}">LinkedIn</a>` : `<span class="pill ph">LinkedIn</span>`,
  C.facebook ? `<a class="pill" href="${esc(url(C.facebook))}">Facebook</a>` : `<span class="pill ph">Facebook</span>`
].join('');
const fillEls = [...document.querySelectorAll('#closeTitle .fw, #contact .pill')], filled = [];
function renderClose(p){
  const x = p * (fillEls.length + 1);
  fillEls.forEach((el, i) => {
    const v = clamp(x - i, 0, 1);
    if (v === filled[i]) return;
    filled[i] = v; el.style.setProperty('--f', v.toFixed(3));
    if (el.classList.contains('pill')) el.classList.toggle('lit', v > .55);
  });
}
$('#footName').textContent = NAME + ' · ' + YR;

/* ---------- smooth scroll ---------- */
const hasG = true;
gsap.registerPlugin(ScrollTrigger);
let lenis = null;
if (!reduce){
  lenis = new Lenis({lerp: 0.1, smoothWheel: true});
  if (hasG){ lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
}
const scrollToY = y => lenis ? lenis.scrollTo(y, {duration: 1.2}) : scrollTo({top: y, behavior: reduce ? 'auto' : 'smooth'});
const sectionY = id => { const el = document.getElementById(id); const st = hasG && ScrollTrigger.getAll().find(t => t.trigger === el && t.pin); return st ? st.start : el.getBoundingClientRect().top + scrollY; };
document.querySelectorAll('[data-to]').forEach(b => b.addEventListener('click', () => scrollToY(b.dataset.to === 'top' ? 0 : sectionY(b.dataset.to))));

/* ---------- hero: ink-spotlight cursor, ink splash intro, scroll flood ---------- */
const hero = $('#top'), inkL = $('#hInk'), inkIn = $('#hInkIn');
/* measured once per screen size, never while drawing */
let HW = hero.clientWidth, HH = hero.clientHeight;
function sizeHero(){ HW = hero.clientWidth; HH = hero.clientHeight; inkIn.style.width = HW + 'px'; inkIn.style.height = HH + 'px'; }
sizeHero();
/* where every section starts and ends on the page; a pinned one lasts as long as its pin */
let spans = new Map();
function measureSpans(){
  spans = new Map([...document.querySelectorAll('section, .marq')].map(el => {
    const r = (el.parentElement.classList.contains('pin-spacer') ? el.parentElement : el).getBoundingClientRect();
    return [el, [r.top + scrollY, r.bottom + scrollY]];
  }));
}
const touch = matchMedia('(hover: none)').matches;
const B = {x: innerWidth / 2, y: innerHeight / 2, tx: innerWidth / 2, ty: innerHeight / 2, r: reduce ? 1 : 0, tr: 0, hover: false, intro: !reduce, sp: 0, vx: 0, vy: 0};
const trail = [0, 1, 2].map(() => ({x: B.x, y: B.y}));
let splash = [], hT = 0, heroP = 0;
const R0 = () => clamp(Math.min(innerWidth, innerHeight) * 0.17, 80, 170);
const diag = () => Math.hypot(innerWidth, innerHeight);
hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); B.tx = e.clientX - r.left; B.ty = e.clientY - r.top; B.hover = true; });
hero.addEventListener('pointerleave', () => { B.hover = false; });
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/* an outline is a list of points; the ink layer is then only as large as all of them together */
function blob(cx, cy, R, vx, vy, t, seed){
  if (R < 0.6) return null;
  const n = 26, sp = Math.hypot(vx, vy), va = Math.atan2(vy, vx), st = Math.min(sp * 0.012, 0.5), pts = [];
  for (let i = 0; i < n; i++){
    const a = i / n * Math.PI * 2;
    const w = 1 + .07 * Math.sin(3 * a + t * 1.6 + seed) + .045 * Math.sin(5 * a - t * 2.1 + seed * 2) + .03 * Math.sin(8 * a + t * 1.2 + seed);
    const c = Math.cos(a - va), r = R * w * (1 + st * c * c * (c > 0 ? 1 : .55));
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return pts;
}
function outline(pts, ox, oy){
  const n = pts.length, at = (q) => `${(q[0] - ox).toFixed(1)},${(q[1] - oy).toFixed(1)}`;
  let d = 'M' + at(mid(pts[0], pts[1]));
  for (let i = 1; i <= n; i++) d += `Q${at(pts[i % n])} ${at(mid(pts[i % n], pts[(i + 1) % n]))}`;
  return d + 'Z';
}
let inkOn = true, skip = false;
function drawInk(blobs){
  let x0 = HW, y0 = HH, x1 = 0, y1 = 0;
  blobs.forEach(b => b.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }));
  x0 = Math.max(0, Math.floor(x0) - 2); y0 = Math.max(0, Math.floor(y0) - 2); x1 = Math.min(HW, Math.ceil(x1) + 2); y1 = Math.min(HH, Math.ceil(y1) + 2);
  const on = x1 > x0 && y1 > y0;
  if (on !== inkOn){ inkOn = on; inkL.style.visibility = on ? 'visible' : 'hidden'; }
  if (!on) return;
  // a small window that moves over the inked picture, so only the spot itself is redrawn and not the whole screen
  inkL.style.width = x1 - x0 + 'px'; inkL.style.height = y1 - y0 + 'px';
  inkL.style.transform = `translate(${x0}px,${y0}px)`; inkIn.style.transform = `translate(${-x0}px,${-y0}px)`;
  inkL.style.clipPath = `path("${blobs.map(b => outline(b, x0, y0)).join('')}")`;
}
function heroFrame(dt){
  hT += Math.min(dt, .05);
  const W = HW, H = HH, follow = per(.14, dt), steps = Math.max(dt * 60, .01);
  if (touch && !B.intro){ B.tx = W / 2 + Math.sin(hT * .55) * W * .3; B.ty = H / 2 + Math.cos(hT * .8) * H * .22; }
  const fl = clamp((heroP - .04) / .36, 0, 1), fe = fl * fl * (3 - 2 * fl);
  const cx = B.tx, cy = B.ty;
  const px = B.x, py = B.y;
  B.x += (cx - B.x) * follow; B.y += (cy - B.y) * follow;
  const kv = per(.3, dt); B.vx = lerp(B.vx, (B.x - px) / steps, kv); B.vy = lerp(B.vy, (B.y - py) / steps, kv);
  if (!B.intro){
    const base = (B.hover || touch || !hasMoved) ? R0() : 0;
    B.tr = lerp(base, 0, fe);
    B.r += (B.tr - B.r) * per(.1, dt);
  }
  const t0 = per(.3, dt), t1 = per(.25, dt);
  trail[0].x += (B.x - trail[0].x) * t0; trail[0].y += (B.y - trail[0].y) * t0;
  for (let i = 1; i < trail.length; i++){ trail[i].x += (trail[i - 1].x - trail[i].x) * t1; trail[i].y += (trail[i - 1].y - trail[i].y) * t1; }
  // at rest only the slow wobble is left, which looks the same drawn on every second frame
  skip = !skip && !B.intro && Math.hypot(B.vx, B.vy) < .3 && Math.abs(B.tr - B.r) < .5;
  if (skip) return;
  const speed = Math.hypot(B.vx, B.vy), drop = clamp(speed / 18, 0, 1) * (1 - fe);
  const blobs = [blob(B.x, B.y, B.r, B.vx, B.vy, hT, 0)];
  for (let i = 1; i < trail.length; i++) blobs.push(blob(trail[i].x, trail[i].y, B.r * (.42 / i) * drop, 0, 0, hT, i * 1.7));
  splash.forEach((s, i) => blobs.push(blob(s.x, s.y, s.r, 0, 0, hT, i)));
  drawInk(blobs.filter(Boolean));
}
let hasMoved = false;
hero.addEventListener('pointermove', () => { hasMoved = true; }, {once: true});
function heroIntro(){
  const W = HW, H = HH;
  B.x = B.tx = W / 2; B.y = B.ty = H / 2;
  trail.forEach(t => { t.x = B.x; t.y = B.y; });
  if (!hasG || reduce){ B.intro = false; return; }
  B.r = diag() * 1.1;
  splash = Array.from({length: 10}, (_, i) => ({x: W / 2, y: H / 2, r: 0, a: i / 10 * Math.PI * 2 + Math.random() * .5}));
  const tl = gsap.timeline({onComplete: () => { B.intro = false; splash = []; }});
  document.querySelectorAll('.hl').forEach(layer => {
    tl.from(layer.querySelectorAll('.hline .c'), {yPercent: 115, duration: 1.2, ease: 'power4.out', stagger: .045}, .15);
    tl.from(layer.querySelector('.pimg'), {yPercent: 100, duration: 1.3, ease: 'power4.out'}, .05);
  });
  tl.to(B, {r: R0(), duration: 1.25, ease: 'expo.inOut'}, 1.05);
  splash.forEach((s, i) => {
    const dist = Math.min(W, H) * (.3 + Math.random() * .22);
    tl.to(s, {x: W / 2 + Math.cos(s.a) * dist, y: H / 2 + Math.sin(s.a) * dist, r: 14 + Math.random() * 40, duration: .8, ease: 'expo.out'}, 1.6)
      .to(s, {r: 0, duration: .6, ease: 'power2.in'}, 2.1 + i * .03);
  });
  tl.from('#hfoot', {opacity: 0, y: 20, duration: .8}, 1.6);
}
const wA = document.querySelectorAll('.hline.a .w'), wB = document.querySelectorAll('.hline.b .w'), ports = document.querySelectorAll('.hport');
const hblank = $('#hblank'), big = $('#hbig'), hfoot = $('#hfoot'), hend = $('#hend');
function renderHero(p){
  heroP = p;
  const W = HW, H = HH;
  const io = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, so = t => t * t * (3 - 2 * t);
  /* 1. the name slides apart */
  const e = io(clamp(p / .55, 0, 1));
  wA.forEach(el => el.style.transform = `translateX(calc(${(-e).toFixed(4)} * (40vw + 70%))) skewX(${(e * 10).toFixed(2)}deg)`);
  wB.forEach(el => el.style.transform = `translateX(calc(${e.toFixed(4)} * (40vw + 70%))) skewX(${(-e * 10).toFixed(2)}deg)`);
  /* 2. the portrait hides: its window closes upward, no zoom */
  const he = io(clamp((p - .08) / .4, 0, 1));
  const pw = clamp(innerWidth * .21, 170, 330), ph = pw * 4 / 3;
  const top = (H - ph) / 2, side = ((W - pw) / 2).toFixed(1), bot = (top + ph * he).toFixed(1), rr = (pw / 2).toFixed(1);
  ports.forEach(el => {
    el.style.clipPath = he >= 1 ? 'inset(50% 50%)' : `inset(${top.toFixed(1)}px ${side}px ${bot}px ${side}px round ${rr}px ${rr}px 20px 20px)`;
    el.firstChild.style.transform = `translateY(${(-he * 8).toFixed(2)}%)`;
  });
  /* 3. what's left fades out to a blank page */
  hblank.style.opacity = so(clamp((p - .3) / .22, 0, 1)).toFixed(3);
  /* 4. 2026 comes into focus */
  const bg = so(clamp((p - .46) / .4, 0, 1));
  const sharp = bg * 3, seen = clamp(bg * 1.6, 0, 1); // 0 is the softest copy, 3 the sharp one
  [...big.children].forEach((el, i) => {
    const o = bg > 0 ? seen * clamp(2 - Math.abs(sharp - i) * 2, 0, 1) : 0;
    el.style.opacity = o.toFixed(3); el.style.visibility = o > 0 ? 'visible' : 'hidden';
  });
  big.style.transform = `translate(-50%,-50%) scale(${lerp(1.08, 1, bg).toFixed(4)})`;
  hfoot.style.opacity = clamp(1 - p * 5, 0, 1).toFixed(3);
  const ep = so(clamp((p - .72) / .26, 0, 1));
  hend.style.opacity = ep.toFixed(3); hend.style.setProperty('--rp', ep.toFixed(4));
  hooks.onHero && hooks.onHero(p);
  navColour();
}

/* ---------- marquee driven by scroll velocity ---------- */
let mX = 0, mVel = 0, lastY = scrollY, loopW = 0, loop2 = 0, marqOn = false;
const measureMarq = () => { loopW = mtrack.scrollWidth / 4; loop2 = mtrack2.scrollWidth / 6; };
new IntersectionObserver(es => { marqOn = es[0].isIntersecting; }, {rootMargin: '80px'}).observe(mtrack.parentElement);
function marqFrame(dt){
  const v = lenis ? lenis.velocity : (scrollY - lastY); lastY = scrollY;
  if (!marqOn) return;
  mVel += (v - mVel) * per(.1, dt);
  mX -= ((reduce ? 0 : 1.1) + Math.abs(mVel) * .5) * dt * 60;
  if (loopW && -mX > loopW) mX += loopW;
  mtrack.style.transform = `translateX(${mX.toFixed(1)}px) skewX(${clamp(-mVel * .5, -14, 14).toFixed(2)}deg)`;
  let x2 = (-mX * .7) % (loop2 || 1) - loop2;
  mtrack2.style.transform = `translateX(${x2.toFixed(1)}px)`;
}

/* ---------- custom cursor ---------- */
const cur = $('#cur'), curR = $('#curR');
let kx = -100, ky = -100, rx = -100, ry = -100, curOn = true;
const wake = () => { curOn = true; };
addEventListener('pointermove', e => { kx = e.clientX; ky = e.clientY; wake(); }, {passive: true});
addEventListener('scroll', wake, {passive: true});
const darkUnder = () => {
  if (!modal.hidden) return true;
  const y = scrollY + ky;
  for (const [el, [top, end]] of spans) if (top <= y && end > y) return el === hero ? B.r > 12 : el.matches('.marq,.works,.close');
  return false;
};
document.addEventListener('pointerover', e => {
  const t = e.target.closest('a,button,[data-cursor]');
  curR.classList.toggle('big', !!t && !!t.dataset.cursor);
  curR.textContent = t && t.dataset.cursor ? t.dataset.cursor : '';
  curR.classList.toggle('hide', !!e.target.closest('.hero') || !!e.target.closest('#modal') || !!e.target.closest('#ed'));
});
function curFrame(dt){
  if (touch || !curOn) return;
  const light = darkUnder(); cur.classList.toggle('light', light); curR.classList.toggle('light', light);
  rx += (kx - rx) * per(.16, dt); ry += (ky - ry) * per(.16, dt);
  if (Math.abs(kx - rx) + Math.abs(ky - ry) < .1 && !(B.hover && heroP < .5)) curOn = false;
  cur.style.transform = `translate(${kx}px,${ky}px)`;
  curR.style.transform = `translate(${rx.toFixed(1)}px,${ry.toFixed(1)}px)`;
}

/* ---------- foreword: words light up as you read ---------- */
const words = [...L.querySelectorAll('.wd')];
let lit = -1;
function renderLetter(p){ const n = Math.round(p * words.length * 1.15); if (n === lit || L.classList.contains('ph')) return; lit = n; words.forEach((w, i) => w.style.opacity = i < n ? 1 : .14); }

/* ---------- works wheel: ring that opens into a 3D drum ---------- */
const wwrap = $('#wwrap');
wwrap.innerHTML = P.map((p, i) => `<div class="wcard" data-cursor="View" tabindex="0" role="button" aria-label="Open project ${i + 1}" data-i="${i}"><div class="face">${coverHTML(i)}</div><span class="view">Open</span></div>`).join('');
const wcards = [...wwrap.children];
$('#windex').innerHTML = P.map((p, i) => `<li><button data-w="${i}"><span class="t ${p.title ? '' : 'ph'}">${esc(p.title || 'Project ' + (i + 1))}</span><span class="k">${two(i)}</span></button></li>`).join('');
const STEP = 36;
$('#wCount').textContent = String(N).padStart(2, '0');
$('#wbar').innerHTML = P.map(() => '<i></i>').join('');
$('#wmonths').innerHTML = MON.map(m => `<i>${m[0]}</i>`).join('');
const monthIndex = (m) => { if (!m) return -1; const k = MON.findIndex(x => String(m).toLowerCase().startsWith(x.toLowerCase())); return k; };
let wg = {}, turn = 0, target = 0, frontI = -1, wheelST = null;
function sizeWheel(){
  const W = innerWidth, H = innerHeight;
  let cardH = H * 0.4, cardW = cardH * 1.45;
  const maxW = W * (W < 760 ? 0.8 : 0.36);
  if (cardW > maxW){ cardW = maxW; cardH = cardW / 1.45; }
  const ringR = Math.min(H * 0.31, W * 0.34);
  const ringScale = clamp((2 * Math.PI * ringR / N) / cardW * 0.7, 0.16, 0.34);
  wg = {cardW, cardH, drumR: cardH * 2.3, ringR, ringScale, bow: cardH * 1.6};
  $('#wstage').style.perspective = (cardH * 2.8) + 'px';
  wcards.forEach(c => { c.style.width = cardW + 'px'; c.style.height = cardH + 'px'; c.style.marginLeft = -cardW / 2 + 'px'; c.style.marginTop = -cardH / 2 + 'px'; });
}
const wlabel = $('#wlabel'), wf = $('#wfront'), whint = $('#whint'), bars = [...document.querySelectorAll('#wbar i')];
function renderWheel(){
  const {drumR, ringR, ringScale, bow} = wg;
  const m = clamp(turn, 0, 1), em = m * m * (3 - 2 * m);
  const pos = Math.max(0, turn - 1);
  wwrap.style.transform = `translateZ(${(-em * drumR).toFixed(1)}px)`;
  wcards.forEach((c, i) => {
    const d = i - pos, dd = d * STEP, rad = dd * Math.PI / 180;
    const ringDeg = i * (360 / N) - turn * 30;
    const bx = -bow * (1 - Math.cos(rad));
    c.style.transform = `translateX(${(em * bx).toFixed(1)}px) rotateZ(${((1 - em) * ringDeg).toFixed(2)}deg) translateY(${(-(1 - em) * ringR).toFixed(1)}px) rotateX(${(-em * dd).toFixed(2)}deg) translateZ(${(em * drumR).toFixed(1)}px)`;
    c.firstChild.style.transform = `scale(${lerp(ringScale, 1, em).toFixed(3)})`;
    c.style.opacity = em > 0.5 && Math.abs(d) > 2.2 ? 0 : 1;
    c.style.zIndex = 100 - Math.round(Math.abs(d) * 2);
    c.classList.toggle('front', em > 0.9 && Math.abs(d) < 0.5);
  });
  wlabel.style.opacity = (1 - em * 1.6).toFixed(3);
  wf.style.opacity = clamp((em - 0.6) * 2.5, 0, 1).toFixed(3);
  whint.style.opacity = (0.5 * clamp((em - 0.6) * 2.5, 0, 1)).toFixed(3);
  const fi = clamp(Math.round(pos), 0, N - 1);
  if (fi !== frontI){
    frontI = fi; const p = P[fi] || {};
    wf.innerHTML = `<div class="n">${two(fi)} / ${two(N - 1)}</div><h3 class="${p.title ? '' : 'ph'}">${esc(p.title || 'Project title')}</h3><p>${p.client || p.month ? esc([p.client, p.month].filter(Boolean).join(' · ')) : '<span class="ph">Client · Month</span>'}</p>`;
    document.querySelectorAll('#windex button').forEach((b, i) => b.classList.toggle('on', i === fi));
    $('#wnum').textContent = two(fi);
    const mi = monthIndex(p.month);
    document.querySelectorAll('#wmonths i').forEach((el, k) => el.classList.toggle('on', k === mi));
    hooks.onFront && hooks.onFront(fi, p.color || null);
  }
  bars.forEach((el, k) => el.style.setProperty('--f', clamp(pos - k + 1, 0, 1).toFixed(3)));
}
function wheelFrame(dt){
  const gap = target - turn;
  if (gap){ turn = Math.abs(gap) < 0.0005 ? target : turn + gap * per(.12, dt); renderWheel(); }
}
const wheelY = i => wheelST ? wheelST.start + (wheelST.end - wheelST.start) * ((i + 1) / N) : 0;
document.querySelectorAll('#windex button').forEach(b => b.addEventListener('click', () => scrollToY(wheelY(+b.dataset.w))));
wcards.forEach(c => {
  const go = () => { const i = +c.dataset.i; if (c.classList.contains('front')) openFolder(i); else scrollToY(wheelY(i)); };
  c.addEventListener('click', go);
  c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); go(); } });
});

/* ---------- numbers count up ---------- */
function countUp(){
  document.querySelectorAll('.ngrid .v').forEach(el => {
    const raw = el.dataset.v, m = raw.match(/^(\D*)([\d.,]+)(.*)$/);
    if (!m || !hasG || reduce) return;
    const n = parseFloat(m[2].replace(/,/g, '')), o = {v: 0};
    gsap.to(o, {v: n, duration: 1.6, ease: 'power3.out', onUpdate: () => el.textContent = m[1] + Math.round(o.v).toLocaleString() + m[3]});
  });
}

/* ---------- frosted folder ---------- */
const modal = $('#modal'), folder = $('#folder'), fcover = $('#fcover'), prints = $('#prints'), clip = $('#clip');
let openI = -1, ftl = null, lastFocus = null;
/* the photo behind the folder is drawn very small and stretched, which looks blurred and costs nothing to keep on screen */
function softPhoto(src){
  const c = document.createElement('canvas'), im = new Image(); c.width = 24; c.height = 16;
  $('#mbg').replaceChildren(c);
  im.onload = () => {
    const k = Math.max(24 / im.width, 16 / im.height), w = im.width * k, h = im.height * k, g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    // halve it step by step so every pixel counts
    let from = im, fw = im.width, fh = im.height;
    while (fw > w * 2){ const t = document.createElement('canvas'); t.width = fw = Math.ceil(fw / 2); t.height = fh = Math.ceil(fh / 2); t.getContext('2d').drawImage(from, 0, 0, fw, fh); from = t; }
    g.drawImage(from, (24 - w) / 2, (16 - h) / 2, w, h);
    // and grow it again the same way, so no pixel edges show
    let small = c;
    for (const k of [2, 4, 8]){ const t = document.createElement('canvas'); t.width = 24 * k; t.height = 16 * k; const q = t.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(small, 0, 0, t.width, t.height); small = t; }
    c.replaceWith(small);
  };
  im.src = src;
}
function fillFolder(i){
  const p = P[i] || {};
  const bg = p.cover || (p.images || [])[0];
  if (bg) softPhoto(bg); else $('#mbg').innerHTML = `<div class="art" style="background:${art(i)}"></div>`;
  fcover.innerHTML = `<div class="lbl">${logoHTML(p, 'sm')}<b class="${p.title ? '' : 'ph'}">${esc(p.title || 'Project title')}</b>${esc(NAME)} · ${esc(YR)}</div><div class="big">${two(i)}</div>`;
  prints.innerHTML = [0, 1, 2].map(k => `<div class="print">${coverHTML(i, k, false)}<small>${(p.images || [])[k] ? '' : 'Photo ' + (k + 1)}</small></div>`).join('');
  $('#sheet').innerHTML = `<div class="n">Project ${two(i)}</div><div class="st">${f(p.title, 'Project title', 'h3')}${logoHTML(p, 'md')}</div><dl><dt>Client</dt><dd>${f(p.client, 'Client or partner')}</dd><dt>When</dt><dd>${f(p.month, 'Month')}</dd><dt>Role</dt><dd>${f(p.role, 'Your role')}</dd></dl>${f(p.story, 'Two or three sentences: the challenge, what you did, and what changed because of it.', 'p')}<div class="imp"><span class="v">${p.number ? esc(p.number) : '00'}</span>${f(p.numberLabel, 'One number that shows the impact', 'span', 'k')}</div>`;
  const h = $('#sheet h3'); if (h) h.id = 'mTitle';
}
/* print poses: fanned out, middle on top; the hovered one comes forward */
let printsReady = false, frontK = 1;
const pose = (k, wide, lead) => {
  const x = (k - 1) * (wide ? 36 : 26);
  if (lead === k) return {xPercent: x * 1.1, yPercent: -10, rotate: (k - 1) * 3, scale: 1.07, z: 90};
  return {xPercent: x, yPercent: k === 1 ? -6 : 4, rotate: (k - 1) * 9, scale: lead == null ? 1 : .97, z: k === 1 ? 30 : 0};
};
function bringForward(lead){
  if (!printsReady || lead === frontK) return;
  frontK = lead;
  const pr = [...prints.children], wide = innerWidth > 760;
  pr.forEach((el, k) => {
    el.classList.toggle('lead', k === lead && lead !== -1);
    const o = pose(k, wide, lead === -1 ? null : lead);
    if (reduce) gsap.set(el, o); else gsap.to(el, {...o, duration: .55, ease: 'power3.out', overwrite: 'auto'});
  });
}
prints.addEventListener('pointerover', e => { const el = e.target.closest('.print'); if (el) bringForward([...prints.children].indexOf(el)); });
prints.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') bringForward(-1); });

function openFolder(i){
  openI = (i + N) % N; lastFocus = document.activeElement;
  fillFolder(openI);
  modal.hidden = false; lenis && lenis.stop(); document.documentElement.style.overflow = 'hidden';
  const pr = [...prints.children], wide = innerWidth > 760;
  printsReady = false; frontK = -1; folder.classList.remove('opened');
  if (!hasG || reduce){ clip.style.opacity = 0; fcover.style.transform = 'rotateY(-170deg)'; pr.forEach((el, k) => gsap.set(el, pose(k, wide, null))); printsReady = true; $('#mClose').focus(); return; }
  ftl && ftl.kill();
  gsap.set(clip, {y: 0, opacity: 1}); gsap.set(fcover, {rotateY: 0}); gsap.set(pr, {x: 0, y: 0, z: 0, rotate: (k) => (k - 1) * 2, scale: .94});
  gsap.set(folder, {y: 40, opacity: 0, rotateX: 10}); gsap.set('#sheet', {opacity: 0, x: 30}); gsap.set('#mbg', {opacity: 0});
  ftl = gsap.timeline({onComplete: () => { printsReady = true; folder.classList.add('opened'); }})
    .to('#mbg', {opacity: 1, duration: .5, ease: 'power1.out'})
    .to(folder, {y: 0, opacity: 1, rotateX: 0, duration: .7, ease: 'power3.out'}, '<.05')
    .to(clip, {y: -70, opacity: 0, rotate: -8, duration: .45, ease: 'power2.in'}, '+=.1')
    .to(fcover, {rotateY: -168, duration: 1.0, ease: 'power3.inOut'}, '-=.1')
    .to(pr, {xPercent: k => pose(k, wide, null).xPercent, yPercent: k => pose(k, wide, null).yPercent, rotate: k => pose(k, wide, null).rotate, z: k => pose(k, wide, null).z, scale: 1, duration: .9, ease: 'back.out(1.3)', stagger: .07}, '-=.55')
    .to('#sheet', {opacity: 1, x: 0, duration: .7, ease: 'power3.out'}, '-=.7');
  $('#mClose').focus({preventScroll: true});
}
function closeFolder(){
  const done = () => { modal.hidden = true; document.documentElement.style.overflow = ''; lenis && lenis.start(); lastFocus && lastFocus.focus({preventScroll: true}); };
  if (!hasG || reduce) return done();
  ftl && ftl.kill();
  ftl = gsap.timeline({onComplete: done}).to(['#sheet', folder], {opacity: 0, y: 20, duration: .3, ease: 'power2.in'}).to('#mbg', {opacity: 0, duration: .3}, '<.1');
}
$('#mClose').addEventListener('click', closeFolder);
$('#mPrev').addEventListener('click', () => openFolder(openI - 1));
$('#mNext').addEventListener('click', () => openFolder(openI + 1));
addEventListener('keydown', e => { if (modal.hidden) return; if (e.key === 'Escape') closeFolder(); if (e.key === 'ArrowRight') openFolder(openI + 1); if (e.key === 'ArrowLeft') openFolder(openI - 1); });
$('#stagef').addEventListener('pointermove', e => {
  if (reduce) return;
  const r = $('#stagef').getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  folder.style.transform = `rotateX(${((0.5 - y) * 12).toFixed(2)}deg) rotateY(${((x - 0.5) * 16).toFixed(2)}deg)`;
  folder.querySelectorAll('.glass').forEach(g => { g.style.setProperty('--sx', (x * 100) + '%'); g.style.setProperty('--sy', (y * 100) + '%'); });
});
$('#stagef').addEventListener('pointerleave', () => { folder.style.transform = ''; });

/* nav colour follows the section under it */
const nav = document.querySelector('.nav');
function navColour(){
  let kind = '';
  for (const [el, [top, end]] of spans) if (top <= scrollY + 30 && end >= scrollY + 30) kind = el.dataset.nav || kind;
  nav.classList.toggle('dark', kind === 'dark'); nav.classList.toggle('blend', kind === 'blend');
}
measureSpans(); navColour();
addEventListener('scroll', navColour, {passive: true});

/* ---------- wire up ---------- */
function layout(){ sizeWheel(); measureMarq(); }
document.fonts.ready.then(measureMarq);
layout();
if (hasG){
  ScrollTrigger.create({trigger: '#top', start: 'top top', end: () => '+=' + innerHeight * 2, pin: true, scrub: true, onUpdate: s => renderHero(s.progress)});
  ScrollTrigger.create({trigger: '#letter', start: 'top 80%', end: 'bottom 45%', scrub: true, onUpdate: s => renderLetter(s.progress)});
  wheelST = ScrollTrigger.create({trigger: '#works', start: 'top top', end: () => '+=' + clamp(innerHeight * .42, 240, 440) * N, pin: true, onUpdate: s => { target = s.progress * N; }});
  if (lenis) restStops(lenis, () => [wheelST.start, ...P.map((_, i) => wheelY(i))]);
  sideways($('#works'), () => wheelST.isActive && turn > .9 && modal.hidden, by => scrollToY(wheelY(clamp(frontI + by, 0, N - 1))));
  ScrollTrigger.create({trigger: '#ngrid', start: 'top 80%', once: true, onEnter: countUp});
  ScrollTrigger.create({trigger: '#close', start: 'top 80%', end: () => 'bottom bottom', scrub: true, onUpdate: s => renderClose(s.progress)});
  if (!reduce){
    gsap.fromTo('#arch > :first-child', {yPercent: -6, scale: 1.18}, {yPercent: 6, scale: 1.18, ease: 'none', scrollTrigger: {trigger: '#arch', start: 'top bottom', end: 'bottom top', scrub: true}});
    gsap.from('.fore .kick, .sig', {opacity: 0, y: 30, duration: .9, ease: 'power3.out', stagger: .15, scrollTrigger: {trigger: '#fore', start: 'top 70%'}});
    gsap.from('.ngrid > div', {opacity: 0, y: 60, duration: 1, ease: 'power3.out', stagger: .1, scrollTrigger: {trigger: '#ngrid', start: 'top 85%'}});
    gsap.from('#bigname', {xPercent: -12, ease: 'none', scrollTrigger: {trigger: '#bigname', start: 'top bottom', end: 'bottom top', scrub: true}});
  }
} else {
  renderLetter(1); renderClose(1);
}
if (hasG) ScrollTrigger.addEventListener('refresh', () => { sizeHero(); measureSpans(); renderHero(heroP); }); // a pinned hero only has its new width by now
measureSpans(); renderHero(0); renderWheel();
let lastT = performance.now();
let heroOn = true;
new IntersectionObserver(es => { heroOn = es[0].isIntersecting; }).observe(hero);
/* the ink spot is drawn only while it can be seen */
function frame(now){ const dt = clamp((now - lastT) / 1000, 0, .1); lastT = now; if (B.intro || (heroOn && (heroP < .5 || B.r > .6))){ heroFrame(dt); nav.classList.toggle('over', !B.intro && B.r > 2 && B.y - B.r * 1.25 < 76); } marqFrame(dt); wheelFrame(dt); curFrame(dt); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layout(); renderWheel(); hasG && ScrollTrigger.refresh(); }, 150); });
return {section: id => spans.get(document.getElementById(id)), scrollToY, intro: heroIntro, lenis, projects: P, name: NAME, year: YR};
}

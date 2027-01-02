// @ts-nocheck
/*
  Content loading and the Alt+E edit mode.
  - On claude.ai the content is saved to the page's database and photos to its asset store.
  - Anywhere else (GitHub Pages) changes are kept in this browser, and
    "Export content.js" gives back the file to upload to public/content.js.
  Ported from the first version, so it is left untyped.
*/
import { AUTO as BRIGHT, FIRST_AUTO } from './colors';
import { fetchLater, progress, reveal, settle } from './loading';
import { heroLine } from './line/drawings';
import { yearArt } from './mix';

/* ---------- content loading + Alt+E edit mode ---------- */
const KEY = 'gk-yearbook-content-v1';
const DKEY = 'gk-yearbook-design'; // the design picked in this browser, kept apart from the text so switching never freezes the content
const FILE = window.YEARBOOK || {};
const DESIGNS = [
  {id: 'first', name: 'First', about: 'Calm and warm. His name in large outlined letters with an ink spot that follows the pointer, and the works on a turning wheel.', photo: 'the arch between his names', open: () => import('./first')},
  {id: 'main', name: 'Main', about: 'His round photo with circles behind it. The circles burst open into the year.', photo: 'the circle beside your name', open: () => import('./modern')},
  {id: 'mix', name: 'Mix', about: 'The year built from shapes with his photo in the zero, a tile for every month, and poster cards.', photo: 'the inside of the zero', open: () => import('./modern')},
  {id: 'journey', name: 'Journey map', about: 'The year as a transit map. His portrait is the main station, and a little train rides past the months and every project.', photo: 'the main station', open: () => import('./journey')},
  {id: 'line', name: 'One line', about: 'A single line writes 2026, goes around his portrait, sketches every project and flies off as a paper plane.', photo: 'the circle the line goes around', open: () => import('./line')},
];
const designOf = o => (DESIGNS.find(d => d.id === (o && o.design)) || DESIGNS[0]).id;
const designInfo = o => DESIGNS.find(d => d.id === designOf(o));
let AUTO = BRIGHT; // colours for projects that have none, set to match the design
const clone = o => JSON.parse(JSON.stringify(o || {}));
const ED = {mode: 'local', db: null, assets: null, downloads: null, canSave: true, W: null, dirty: false, built: false, app: null};
const withTimeout = (pr, ms) => Promise.race([Promise.resolve(pr).catch(() => null), new Promise(r => setTimeout(() => r(null), ms))]);
const ss = {get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} }, del: k => { try { sessionStorage.removeItem(k); } catch {} }};

export async function start(){
  let D = clone(FILE);
  const viewer = !!(window.claude && typeof window.claude.use === 'function');
  if (viewer){
    const db = await withTimeout(window.claude.use('db'), 3500);
    if (db){
      ED.db = db; ED.mode = 'db';
      try { const snap = await withTimeout(db.doc('site/content').get(), 3500); if (snap && snap.exists){ const j = snap.data().json; if (typeof j === 'string') D = JSON.parse(j); } } catch {}
    }
  }
  if (ED.mode === 'local'){
    try { const ls = localStorage.getItem(KEY); if (ls) D = JSON.parse(ls); } catch {}
    D.design = FILE.design; // saved text keeps following the site's design, unless another was picked here
    try { const d = localStorage.getItem(DKEY); if (d) D.design = designOf({design: d}); } catch {}
  }
  const asked = new URLSearchParams(location.search).get('design'); // ?design=mix shows a design without saving anything
  if (asked) D.design = designOf({design: asked});
  ED.D = D;
  if (designOf(D) === 'first') AUTO = FIRST_AUTO;
  document.documentElement.dataset.design = designOf(D);
  progress(.15);
  const design = await designInfo(D).open(), page = document.getElementById('page');
  progress(.45);
  await new Promise(r => setTimeout(r, 30)); // let the plane move on before the page is built
  ED.app = design.open(D, page);
  await settle(page);
  await reveal();
  fetchLater(D.projects);
  document.querySelector('meta[name=theme-color]').content = {first: '#1f1e1b', journey: '#14163f', line: '#ffffff'}[designOf(D)] || '#3c42b9';
  const y = ss.get('gk-y'); if (y){ ss.del('gk-y'); setTimeout(() => scrollTo(0, +y), 60); }
  const tab = ss.get('gk-tab'); if (tab){ ss.del('gk-tab'); ED.tab = tab; }
  const touch = matchMedia('(pointer: coarse)').matches;
  if (ss.get('gk-edit')){ ss.del('gk-edit'); openEditor(); }
  else if (ss.get('gk-tip')){ ss.del('gk-tip'); tip('This is the ' + designInfo(D).name.toLowerCase() + ' design. Tap here to edit', 12000); }
  else if (/[?&]edit\b/.test(location.search)) openEditor();
  else if (viewer || /^(localhost|127\.)/.test(location.hostname)) touch ? tip('Tap here to edit', 9000) : tip('Press Alt+E to edit', 3200);
  ED.app.intro();
  if (viewer){
    window.claude.use('assets').then(a => { ED.assets = a; }).catch(() => {});
    window.claude.use('downloads').then(d => { ED.downloads = d; }).catch(() => {});
    window.claude.use('user').then(async u => { if (u && ED.mode === 'db'){ const c = await u.canEdit(); ED.canSave = c !== false; refreshHeader(); } }).catch(() => {});
  }
}

let tipEl = null;
function tip(text, ms){
  if (!tipEl){ tipEl = document.createElement('button'); tipEl.type = 'button'; tipEl.className = 'edtip'; tipEl.addEventListener('click', () => { hideTip(); openEditor(); }); document.body.appendChild(tipEl); }
  tipEl.textContent = text; tipEl.classList.remove('off');
  clearTimeout(tip.t); tip.t = setTimeout(hideTip, ms);
}
const hideTip = () => tipEl && tipEl.classList.add('off');

/* tiny DOM builder: text always goes in as textContent / value */
function h(tag, props, ...kids){
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})){
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else el.setAttribute(k, v);
  }
  kids.flat().forEach(c => c != null && el.append(c));
  return el;
}
const edEl = document.getElementById('ed');
let statusEl, saveBtn;
function setStatus(t, bad){ if (statusEl){ statusEl.textContent = t; statusEl.classList.toggle('bad', !!bad); } }
function dirty(){ ED.dirty = true; setStatus('Unsaved changes'); refreshHeader(); }
function refreshHeader(){ if (saveBtn){ saveBtn.disabled = !ED.canSave; saveBtn.textContent = ED.canSave ? 'Save & view' : 'Only editors can save'; }
  if (ED.designs) buildDesigns(); }

function field(label, obj, key, opts = {}){
  const inp = opts.area ? h('textarea', {value: obj[key] || '', rows: 4}) : h('input', {type: 'text', value: obj[key] || '', placeholder: opts.ph || ''});
  inp.addEventListener('input', () => { obj[key] = inp.value; dirty(); opts.onInput && opts.onInput(); });
  return h('label', {}, label, inp);
}

async function processImage(file, logo = false){
  let blob = file;
  if (logo && /svg/.test(file.type)) {} // keep SVG logos as they are
  else try {
    const bmp = await createImageBitmap(file);
    const sc = Math.min(1, (logo ? 800 : 1800) / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    blob = await new Promise(r => c.toBlob(b => r(b || file), logo ? 'image/png' : 'image/jpeg', .86));
  } catch {}
  if (ED.assets){
    try { const a = await ED.assets.upload(blob); return a.url; }
    catch (e) { setStatus('Photo upload failed (' + (e && e.code || 'error') + '), keeping it in this browser only', true); }
  }
  return await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
}
const picker = h('input', {type: 'file', accept: 'image/*', hidden: ''});
document.body.appendChild(picker);
function pickImage(logo = false){
  return new Promise(res => {
    picker.value = '';
    picker.onchange = async () => { const fl = picker.files && picker.files[0]; if (!fl) return res(null); setStatus(logo ? 'Processing logo…' : 'Processing photo…'); const u = await processImage(fl, logo); setStatus(logo ? 'Logo added, unsaved' : 'Photo added, unsaved'); res(u); };
    picker.click();
  });
}
function slot(src, label, onSet, onClear, cls = ''){
  const el = h('div', {class: 'slot ' + cls + (src ? ' has' : ''), tabindex: '0', role: 'button', 'aria-label': src ? 'Replace ' + label : 'Add ' + label, text: src ? '' : '+ ' + label});
  if (src) el.style.backgroundImage = 'url(' + JSON.stringify(src) + ')';
  const go = async () => { const u = await pickImage(/\blogo\b/.test(cls)); if (u){ onSet(u); dirty(); } };
  el.addEventListener('click', go);
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); go(); } });
  if (src){ const x = h('button', {class: 'x', type: 'button', 'aria-label': 'Remove ' + label, text: '✕', onclick: e => { e.stopPropagation(); onClear(); dirty(); }}); el.append(x); }
  return el;
}

function buildProjects(box){
  box.replaceChildren();
  const W = ED.W; W.projects = W.projects || [];
  W.projects.forEach((p, i) => {
    p.images = p.images || [];
    const sw = h('span', {class: 'sw'}); sw.style.background = p.color || AUTO[i % AUTO.length];
    const title = h('b', {text: (String(i + 1).padStart(2, '0')) + ' · ' + (p.title || 'Untitled project')});
    const move = d => { const j = i + d; if (j < 0 || j >= W.projects.length) return; [W.projects[i], W.projects[j]] = [W.projects[j], W.projects[i]]; dirty(); buildProjects(box); };
    const head = h('div', {class: 'pjh'}, sw, title,
      h('button', {class: 'ib', type: 'button', 'aria-label': 'Move up', text: '↑', onclick: () => move(-1)}),
      h('button', {class: 'ib', type: 'button', 'aria-label': 'Move down', text: '↓', onclick: () => move(1)}),
      h('button', {class: 'ib', type: 'button', 'aria-label': 'Delete project', text: '🗑', onclick: () => { if (W.projects.length < 2) return setStatus('Keep at least one project', true); W.projects.splice(i, 1); dirty(); buildProjects(box); }}));
    const col = h('input', {type: 'color', value: p.color || AUTO[i % AUTO.length], 'aria-label': 'Project colour'});
    col.addEventListener('input', () => { p.color = col.value; sw.style.background = col.value; dirty(); });
    const autoB = h('button', {class: 'eb', type: 'button', text: 'Auto', onclick: () => { delete p.color; sw.style.background = AUTO[i % AUTO.length]; col.value = AUTO[i % AUTO.length]; dirty(); }});
    const imgs = h('div', {class: 'imgs'}, [0, 1, 2].map(k => slot(p.images[k], 'photo ' + (k + 1), u => { p.images[k] = u; p.images = p.images.filter(Boolean); buildProjects(box); }, () => { p.images.splice(k, 1); buildProjects(box); })));
    const cover = h('div', {class: 'logorow'}, slot(p.cover, 'card background', u => { p.cover = u; buildProjects(box); }, () => { delete p.cover; buildProjects(box); }, 'cover'),
      h('p', {class: 'hint', text: 'Card background (optional). Fills the project card. Without it, the first folder photo is used.'}));
    const logo = h('div', {class: 'logorow'}, slot(p.logo, 'brand logo', u => { p.logo = u; buildProjects(box); }, () => { delete p.logo; buildProjects(box); }, 'logo'),
      h('p', {class: 'hint', text: 'Brand logo (optional). Shows in the corner of the project card and next to the title in the folder. An SVG or a PNG with a transparent background works best.'}));
    const det = h('details', {}, h('summary', {text: 'Details'}),
      field('Title', p, 'title', {onInput: () => { title.textContent = (String(i + 1).padStart(2, '0')) + ' · ' + (p.title || 'Untitled project'); }}),
      h('div', {class: 'two'}, field('Client or partner', p, 'client'), field('Month', p, 'month')),
      field('Your role', p, 'role'),
      field('Story', p, 'story', {area: true}),
      h('div', {class: 'two'}, field('Big number', p, 'number', {ph: 'e.g. 120'}), field('What it counts', p, 'numberLabel')));
    box.append(h('div', {class: 'pj'}, head, h('div', {class: 'colr'}, col, 'Background colour behind this project', autoB), cover, h('p', {class: 'hint', text: 'Folder photos (up to three)'}), imgs, logo, det));
  });
  box.append(h('button', {class: 'eb add', type: 'button', text: '+ Add project', onclick: () => { W.projects.push({title: '', client: '', month: '', role: '', story: '', number: '', numberLabel: '', images: [], logo: '', cover: ''}); dirty(); buildProjects(box); }}));
}

function buildEditor(){
  ED.W = clone(ED.D);
  const W = ED.W;
  W.foreword = W.foreword || {}; W.closing = W.closing || {}; W.numbers = W.numbers && W.numbers.length ? W.numbers : [{}, {}, {}, {}];
  while (W.numbers.length < 4) W.numbers.push({});
  statusEl = h('div', {class: 'st', 'aria-live': 'polite'});
  saveBtn = h('button', {class: 'eb pri', type: 'button', text: 'Save & view', onclick: save});
  const where = ED.mode === 'db' ? 'Saves to this page for everyone who opens it' : 'Saves in this browser. Use Export for the real site';
  const header = h('header', {},
    h('h2', {}, 'Edit mode', h('small', {text: 'Alt+E to close'})),
    h('div', {class: 'row'}, saveBtn,
      h('button', {class: 'eb', type: 'button', text: 'Export content.js', onclick: exportFile}),
      h('button', {class: 'eb', type: 'button', text: 'Reset', title: 'Go back to the content.js file', onclick: () => { ED.W = clone(FILE); rebuildBody(); dirty(); setStatus('Reset to content.js, not saved yet'); }}),
      h('button', {class: 'eb', type: 'button', text: 'Close', onclick: closeEditor})),
    h('div', {class: 'st', text: where}), statusEl, tabs());
  const bd = h('div', {class: 'bd', id: 'edContent', role: 'tabpanel', 'aria-labelledby': 'edTabContent', 'data-lenis-prevent': ''});
  const dz = h('div', {class: 'bd', id: 'edDesign', role: 'tabpanel', 'aria-labelledby': 'edTabDesign', 'data-lenis-prevent': ''});
  edEl.replaceChildren(header, bd, dz);
  ED.body = bd; ED.designs = dz;
  rebuildBody();
  showTab(ED.tab || 'content');
  refreshHeader();
}
/* ---------- the two tabs: what the page says, and which design it wears ---------- */
const TABS = {content: 'Content', design: 'Design'};
function tabs(){
  const list = h('div', {class: 'tabs', role: 'tablist', 'aria-label': 'Edit mode'});
  Object.entries(TABS).forEach(([id, label]) => list.append(h('button', {type: 'button', role: 'tab', id: 'edTab' + label, 'aria-controls': 'ed' + label, text: label, onclick: () => showTab(id)})));
  list.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    showTab(ED.tab === 'content' ? 'design' : 'content');
    document.getElementById('edTab' + TABS[ED.tab]).focus();
  });
  return list;
}
function showTab(id){
  ED.tab = id;
  Object.entries(TABS).forEach(([k, label]) => {
    const t = document.getElementById('edTab' + label), on = k === id;
    t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
    document.getElementById('ed' + label).hidden = !on;
  });
}
/** A small drawing of each design's first screen. It holds no text from the page. */
const thumb = id => '<span class="thumb ' + id + '" aria-hidden="true">' + (id === 'main' || id === 'mix' ? '<i class="bar"></i>' : '') + (id === 'mix'
  ? '<span class="year">' + yearArt('2026', '<i></i>') + '</span>'
  : id === 'journey' ? '<svg viewBox="0 0 220 100"><g fill="none" stroke-width="5" stroke-linejoin="round"><path d="M-5 63H64L90 36H240" stroke="#3c42b9"/><path d="M150 42V-5" stroke="#7ed8b9"/><path d="M150 42L172 64H240" stroke="#ffc62e"/><path d="M-5 71H67L94 43H150V76L140 86H26L16 96V110" stroke="#e84125"/></g><circle cx="150" cy="42" r="23" fill="#ffc62e" stroke="#14163f" stroke-width="6"/><g fill="#fff" stroke="#14163f" stroke-width="2"><circle cx="20" cy="67" r="3.4"/><circle cx="44" cy="67" r="3.4"/><circle cx="60" cy="86" r="3.4"/><circle cx="100" cy="86" r="3.4"/><circle cx="200" cy="64" r="3.4"/></g></svg>'
  : id === 'line' ? '<svg viewBox="0 0 220 100"><circle cx="172" cy="46" r="27" fill="#ffc62e"/><path d="' + heroLine(true, true, 60) + '" transform="translate(6 2) scale(.163)" fill="none" stroke="#3c42b9" stroke-width="15" stroke-linecap="round"/></svg>'
  : id === 'first' ? '<em class="n1">Georgi</em><em class="n2">Kamov</em><i class="ar"></i><i class="ink"></i>'
  : '<b>2026</b><i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="sq1"></i>') + '</span>';
function buildDesigns(){
  const now = designOf(ED.W);
  ED.designs.replaceChildren(
    h('p', {class: 'hint', text: 'Pick a design and the page changes to it. They all use the same text and photos.'}),
    h('div', {class: 'designs', role: 'group', 'aria-label': 'Design'}, DESIGNS.map(d => {
      const b = h('button', {class: 'design', type: 'button', 'aria-pressed': String(d.id === now), onclick: () => pickDesign(d.id)});
      b.innerHTML = thumb(d.id);
      b.append(h('span', {class: 'dn'}, h('b', {text: d.name}), h('small', {text: d.id === now ? 'In use' : 'Switch to this'})), h('span', {class: 'da', text: d.about}));
      b.disabled = !ED.canSave;
      return b;
    })),
    h('p', {class: 'hint', text: ED.mode === 'db'
      ? 'Switching saves, together with any other changes you have made here.'
      : 'Switching changes the page in this browser only. To change it for everyone, press Export content.js and upload that file to public/content.js.'}));
}
async function pickDesign(id){
  const was = ED.W.design;
  if (id === designOf(ED.W)) return setStatus('The page already has this design');
  ED.W.design = id;
  if (!await save(true)){ ED.W.design = was; }
}
function rebuildBody(){
  const W = ED.W, bd = ED.body;
  buildDesigns();
  W.foreword = W.foreword || {}; W.closing = W.closing || {};
  const portBox = h('div');
  const drawPort = () => portBox.replaceChildren(slot(W.portrait, 'portrait', u => { W.portrait = u; drawPort(); }, () => { W.portrait = ''; drawPort(); }, 'port'));
  drawPort();
  const forePortBox = h('div');
  const drawFore = () => forePortBox.replaceChildren(slot(W.foreword.image, 'foreword photo', u => { W.foreword.image = u; drawFore(); }, () => { W.foreword.image = ''; drawFore(); }, 'port'));
  drawFore();
  const marq = h('input', {type: 'text', value: (W.marquee || []).join(', '), placeholder: 'Projects, Workshops, Talks'});
  marq.addEventListener('input', () => { W.marquee = marq.value.split(',').map(x => x.trim()).filter(Boolean); dirty(); });
  const projBox = h('div'); buildProjects(projBox);
  const nums = h('div', {}, (W.numbers || []).slice(0, 4).map((n, i) => h('div', {class: 'two'}, field('Number ' + (i + 1), n, 'value', {ph: 'e.g. 48'}), field('Label', n, 'label', {ph: 'e.g. workshops'}))));
  bd.replaceChildren(
    h('details', {open: ''}, h('summary', {text: 'Hero'}),
      h('div', {class: 'two'}, field('Name', W, 'name'), field('Year', W, 'year')),
      field('Tagline', W, 'tagline'),
      h('p', {class: 'hint', text: 'Hero photo (' + designInfo(W).photo + ')'}), portBox,
      h('label', {}, 'Words in the scrolling band' + (['first', 'main'].includes(designOf(W)) ? '' : ', shown only in First and Main') + ' (comma separated)', marq)),
    h('details', {}, h('summary', {text: 'Foreword'}), h('p', {class: 'hint', text: 'Foreword photo (beside the letter)'}), forePortBox, field('Letter', W.foreword, 'text', {area: true}), field('Signature', W.foreword, 'signature')),
    h('details', {open: ''}, h('summary', {text: 'Projects (' + (W.projects || []).length + ')'}), projBox),
    h('details', {}, h('summary', {text: 'Year in numbers'}), nums),
    h('details', {}, h('summary', {text: 'Contact'}), field('Closing line', W.closing, 'title'), field('Email', W.closing, 'email'), field('Website', W.closing, 'website'), field('LinkedIn', W.closing, 'linkedin'), field('Facebook', W.closing, 'facebook')),
    h('p', {class: 'hint', text: 'Changes show on the page after Save & view.' + (ED.mode === 'db' ? ' Photos uploaded here are stored with this page.' : '')})
  );
}
function openEditor(){
  if (!ED.built){ buildEditor(); ED.built = true; }
  edEl.classList.add('on'); edEl.setAttribute('aria-hidden', 'false');
  const first = edEl.querySelector('input,textarea,button'); first && first.focus({preventScroll: true});
}
function closeEditor(){
  if (ED.dirty) setStatus('Unsaved changes are kept while this page is open');
  edEl.classList.remove('on'); edEl.setAttribute('aria-hidden', 'true');
}
function toggleEditor(){ edEl.classList.contains('on') ? closeEditor() : openEditor(); }
addEventListener('keydown', e => {
  if (e.altKey && !e.ctrlKey && !e.metaKey && (e.code === 'KeyE' || e.key === 'e' || e.key === 'E' || e.key === '€' || e.key === '´')){ e.preventDefault(); toggleEditor(); }
}, true);

/** Saves and reloads. When switching designs, the page starts from the top so the new opening plays. */
async function save(switching){
  switching = switching === true;
  if (!ED.canSave) return false;
  const json = JSON.stringify(ED.W);
  saveBtn.disabled = true; setStatus(switching ? 'Switching…' : 'Saving…');
  try {
    if (ED.mode === 'db') await ED.db.doc('site/content').set({json, savedAt: Date.now()});
    else {
      if (!switching || ED.dirty) localStorage.setItem(KEY, json);
      if (designOf(ED.W) === designOf(FILE)) localStorage.removeItem(DKEY); else localStorage.setItem(DKEY, designOf(ED.W));
    }
  } catch (e) {
    saveBtn.disabled = false;
    const code = e && (e.code || e.name) || 'error';
    setStatus(code === 'invalid_argument' ? 'Could not save: too large or no permission. Try fewer or smaller photos.' : code === 'QuotaExceededError' ? 'Browser storage is full. Remove some photos or use Export.' : 'Could not save (' + code + ')', true);
    return false;
  }
  ED.dirty = false;
  // on a phone the panel covers the page, so after a switch it stays closed and a button brings it back
  ss.set(switching && innerWidth <= 700 ? 'gk-tip' : 'gk-edit', '1');
  ss.set('gk-tab', ED.tab); ss.set('gk-y', String(switching ? 0 : scrollY));
  setStatus('Saved. Reloading…');
  if (switching) scrollTo(0, 0);
  const url = new URL(location.href); // an address that asks for a design would undo the switch
  if (url.searchParams.has('design')){ url.searchParams.delete('design'); history.replaceState(null, '', url); }
  location.reload();
  return true;
}
async function exportFile(){
  const txt = '/*\n  GEORGI KAMOV · ' + (ED.W.year || '') + ' · CONTENT FILE (exported from edit mode)\n  Upload this file to public/content.js in the repository.\n*/\n\nwindow.YEARBOOK = ' + JSON.stringify(ED.W, null, 2).replace(/</g, '\\u003c') + ';\n';
  try {
    if (ED.downloads){ const r = await ED.downloads.save({filename: 'content.js', data: txt}); setStatus(r && r.status === 'saved' ? 'Exported content.js' : 'Export handed over'); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], {type: 'text/javascript'})); a.download = 'content.js'; document.body.appendChild(a); a.click(); a.remove();
    setStatus('Exported content.js');
  } catch (e) { setStatus('Export was cancelled or blocked', true); }
}
addEventListener('beforeunload', e => { if (ED.dirty){ e.preventDefault(); e.returnValue = ''; } });


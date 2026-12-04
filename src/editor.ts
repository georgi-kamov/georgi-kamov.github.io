// @ts-nocheck
/*
  Content loading and the Alt+E edit mode.
  - On claude.ai the content is saved to the page's database and photos to its asset store.
  - Anywhere else (GitHub Pages) changes are kept in this browser, and
    "Export content.js" gives back the file to upload to public/content.js.
  Ported from the first version, so it is left untyped.
*/
import { boot } from './site';
import type { StartOptions } from './types';

/* ---------- content loading + Alt+E edit mode ---------- */
const KEY = 'gk-yearbook-content-v1';
const FILE = window.YEARBOOK || {};
const clone = o => JSON.parse(JSON.stringify(o || {}));
const ED = {mode: 'local', db: null, assets: null, downloads: null, canSave: true, W: null, dirty: false, built: false, app: null};
const withTimeout = (pr, ms) => Promise.race([pr, new Promise(r => setTimeout(() => r(null), ms))]);
const ss = {get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} }, del: k => { try { sessionStorage.removeItem(k); } catch {} }};

export async function start(opts: StartOptions = {}){
  let D = clone(FILE);
  const viewer = !!(window.claude && typeof window.claude.use === 'function');
  if (viewer){
    const db = await withTimeout(window.claude.use('db'), 3500);
    if (db){
      ED.db = db; ED.mode = 'db';
      try { const snap = await withTimeout(db.doc('site/content').get(), 3500); if (snap && snap.exists){ const j = snap.data().json; if (typeof j === 'string') D = JSON.parse(j); } } catch {}
    }
  } else {
    try { const ls = localStorage.getItem(KEY); if (ls) D = JSON.parse(ls); } catch {}
  }
  ED.D = D;
  ED.app = boot(D, opts.hooks);
  opts.afterBoot && opts.afterBoot(D, ED.app);
  const y = ss.get('gk-y'); if (y){ ss.del('gk-y'); setTimeout(() => scrollTo(0, +y), 60); }
  if (ss.get('gk-edit')){ ss.del('gk-edit'); openEditor(); }
  else if (viewer || /[?&]edit\b/.test(location.search) || /^(localhost|127\.)/.test(location.hostname)) tip('Press Alt+E to edit', 3200);
  if (opts.ready) await opts.ready;
  ED.app.intro();
  if (viewer){
    window.claude.use('assets').then(a => { ED.assets = a; }).catch(() => {});
    window.claude.use('downloads').then(d => { ED.downloads = d; }).catch(() => {});
    window.claude.use('user').then(async u => { if (u && ED.mode === 'db'){ const c = await u.canEdit(); ED.canSave = c !== false; refreshHeader(); } }).catch(() => {});
  }
}

let tipEl = null;
function tip(text, ms){
  if (!tipEl){ tipEl = document.createElement('div'); tipEl.className = 'edtip'; document.body.appendChild(tipEl); }
  tipEl.textContent = text; tipEl.style.opacity = 1;
  clearTimeout(tip.t); tip.t = setTimeout(() => { tipEl.style.opacity = 0; }, ms);
}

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
function refreshHeader(){ if (saveBtn){ saveBtn.disabled = !ED.canSave; saveBtn.textContent = ED.canSave ? 'Save & view' : 'Only editors can save'; } }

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
const AUTO = ['#a8775f', '#7d8471', '#6f7f8a', '#b09a72', '#8a7a8e', '#6e8a7a', '#a5806f', '#8c8a6e'];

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
      h('p', {class: 'hint', text: 'Card background (optional). Fills the project card on the works wheel and the backdrop behind the open folder. Without it, the first folder photo is used.'}));
    const logo = h('div', {class: 'logorow'}, slot(p.logo, 'brand logo', u => { p.logo = u; buildProjects(box); }, () => { delete p.logo; buildProjects(box); }, 'logo'),
      h('p', {class: 'hint', text: 'Brand logo (optional). Shows in the top corner of the project card and next to the title in the folder. An SVG or a PNG with a transparent background works best.'}));
    const det = h('details', {}, h('summary', {text: 'Details'}),
      field('Title', p, 'title', {onInput: () => { title.textContent = (String(i + 1).padStart(2, '0')) + ' · ' + (p.title || 'Untitled project'); }}),
      h('div', {class: 'two'}, field('Client or partner', p, 'client'), field('Month', p, 'month')),
      field('Your role', p, 'role'),
      field('Story', p, 'story', {area: true}),
      h('div', {class: 'two'}, field('Big number', p, 'number', {ph: 'e.g. 120'}), field('What it counts', p, 'numberLabel')));
    box.append(h('div', {class: 'pj'}, head, h('div', {class: 'colr'}, col, 'Colour for the cover art', autoB), cover, h('p', {class: 'hint', text: 'Folder photos (up to three)'}), imgs, logo, det));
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
    h('div', {class: 'st', text: where}), statusEl);
  const bd = h('div', {class: 'bd', 'data-lenis-prevent': ''});
  edEl.replaceChildren(header, bd);
  ED.body = bd;
  rebuildBody();
  refreshHeader();
}
function rebuildBody(){
  const W = ED.W, bd = ED.body;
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
      h('p', {class: 'hint', text: 'Hero photo (behind the name)'}), portBox,
      h('label', {}, 'Words in the scrolling band (comma separated)', marq)),
    h('details', {}, h('summary', {text: 'Foreword'}), h('p', {class: 'hint', text: 'Foreword photo (the arch beside the letter)'}), forePortBox, field('Letter', W.foreword, 'text', {area: true}), field('Signature', W.foreword, 'signature')),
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

async function save(){
  if (!ED.canSave) return;
  const json = JSON.stringify(ED.W);
  saveBtn.disabled = true; setStatus('Saving…');
  try {
    if (ED.mode === 'db') await ED.db.doc('site/content').set({json, savedAt: Date.now()});
    else localStorage.setItem(KEY, json);
  } catch (e) {
    saveBtn.disabled = false;
    const code = e && (e.code || e.name) || 'error';
    setStatus(code === 'invalid_argument' ? 'Could not save: too large or no permission. Try fewer or smaller photos.' : code === 'QuotaExceededError' ? 'Browser storage is full. Remove some photos or use Export.' : 'Could not save (' + code + ')', true);
    return;
  }
  ED.dirty = false;
  ss.set('gk-edit', '1'); ss.set('gk-y', String(scrollY));
  setStatus('Saved. Reloading…');
  location.reload();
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


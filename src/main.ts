import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/inter-tight';
import './styles/site.css';
import './styles/details.css';

import { start } from './editor';
import { preloader } from './details/preloader';
import { initChrome } from './details/chrome';
import { Backdrop } from './gl/backdrop';

const content = window.YEARBOOK || {};
let skip = false;
try { skip = !!sessionStorage.getItem('gk-y'); } catch { /* storage blocked */ }

const ready = preloader({
  name: content.name || 'Georgi Kamov',
  year: content.year || '2026',
  images: [content.portrait || ''],
  skip,
});

const gl = Backdrop.create(document.getElementById('gl') as HTMLCanvasElement);

start({
  ready,
  hooks: {
    onFront: (i, color) => gl?.setTint(i, color),
  },
  afterBoot: (D, app) => {
    initChrome(D, app);
    app.lenis?.on('scroll', () => gl?.setVelocity(app.lenis?.velocity ?? 0));
  },
});

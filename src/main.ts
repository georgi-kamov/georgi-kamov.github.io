import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/inter-tight';
import './styles/site.css';
import './styles/details.css';

import { start } from './editor';
import { initChrome } from './details/chrome';

/** Muted fallbacks, matching edit mode's "Auto" swatches. */
const AUTO = ['#a8775f', '#7d8471', '#6f7f8a', '#b09a72', '#8a7a8e', '#6e8a7a', '#a5806f', '#8c8a6e'];

/** Turn any project colour into a soft, low-saturation glow colour. */
function softGlow(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return '#8a6a58';
  const n = parseInt(m[1], 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return `hsl(${Math.round(h * 60 + 360) % 360} 38% 46%)`;
}

const aura = document.getElementById('waura');

start({
  hooks: {
    onFront: (i, color) => aura?.style.setProperty('--aura', softGlow(color || AUTO[i % AUTO.length])),
  },
  afterBoot: (D, app) => initChrome(D, app),
});

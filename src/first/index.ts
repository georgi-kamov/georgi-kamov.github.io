/* The first design: warm paper, his name in outline with an ink spot, the works wheel and frosted folders. */
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/inter-tight';
import './site.css';
import './details.css';

import page from './page.html?raw';
import { boot } from './site';
import { initChrome } from './chrome';
import { FIRST_AUTO } from '../colors';
import type { App, Content } from '../types';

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

export function open(D: Content, root: HTMLElement): App {
  root.innerHTML = page;
  const aura = document.getElementById('waura');
  const projects = (D.projects?.length ? D.projects : [{}]).map((p, i) => ({ ...p, color: p.color || FIRST_AUTO[i % FIRST_AUTO.length] }));
  const app = boot({ ...D, projects }, { onFront: (_i: number, color: string) => aura?.style.setProperty('--aura', softGlow(color)) });
  initChrome(D, app);
  return app;
}

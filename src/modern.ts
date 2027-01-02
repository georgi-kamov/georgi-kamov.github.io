/* The main and the mix design, which share their page, fonts and most of their styles. */
import '@fontsource-variable/jost/wght-italic.css';
import '@fontsource/pt-serif/400.css';
import '@fontsource/pt-serif/400-italic.css';
import '@fontsource/pt-serif/700.css';
import './styles/site.css';
import './styles/mix.css';

import page from './modern.html?raw';
import { boot } from './site';
import type { App, Content } from './types';

export function open(D: Content, root: HTMLElement): App {
  document.documentElement.classList.add('folded'); // the indigo sheet the page opens with
  root.innerHTML = page;
  return boot(D);
}

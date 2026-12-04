import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/inter-tight';
import './styles/site.css';
import './styles/details.css';

import { start } from './editor';
import { initChrome } from './details/chrome';

start({
  afterBoot: (D, app) => initChrome(D, app),
});

import '@fontsource-variable/jost'; // edit mode uses it in every design
import './styles/editor.css';

import { start } from './editor';

start().catch((e) => { document.getElementById('load')?.remove(); throw e; });

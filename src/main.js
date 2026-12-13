import { createRoot, html } from './utilities/reactHtml.js';
import { App } from './App.js';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(html`<${App} />`);
}

import { PAGES } from './lib/pages.js';
import { HOSTED, host } from './lib/hosted.js';
import './root.css';

/* A test drive or a role simulation (access "host" in pages.txt) is its original
   page, built from its file: nothing of the app runs there, so the page's own
   scripts check the session and talk to the database exactly as before. */
const here = PAGES.find((p) => p.path === window.location.pathname);
if (here && here.access === 'host' && HOSTED[here.path]) {
  host(here.path);
} else {
  Promise.all([import('react'), import('react-dom/client'), import('./App.jsx')]).then(([{ StrictMode, createElement }, { createRoot }, { default: App }]) => {
    createRoot(document.getElementById('root')).render(createElement(StrictMode, null, createElement(App)));
  });
}

import { PAGES } from './lib/pages.js';
import { HOSTED, host } from './lib/hosted.js';
import './root.css';

/* A test drive or a role simulation (access "host" in pages.txt) is its original
   page, built from its file: nothing of the app runs there, so the page's own
   scripts check the session and talk to the database exactly as before. */
/* The code of the next page could not be loaded: the session ended while the tab was open (the server
   refuses the code of signed-in pages), or the site was updated and that file is gone. Load the address
   again, as the plain pages always did: the server sends the new page, or the sign in. At most once
   every 15 seconds, so a file that is really missing does not reload for ever. */
window.addEventListener('vite:preloadError', () => {
  try {
    if (Date.now() - (+sessionStorage.getItem('sc_reloaded') || 0) < 15000) return;
    sessionStorage.setItem('sc_reloaded', String(Date.now()));
  } catch (e) { return; }
  window.location.reload();
});

const here = PAGES.find((p) => p.path === window.location.pathname);
if (here && here.access === 'host' && HOSTED[here.path]) {
  host(here.path);
} else {
  Promise.all([import('react'), import('react-dom/client'), import('./App.jsx')]).then(([{ StrictMode, createElement }, { createRoot }, { default: App }]) => {
    createRoot(document.getElementById('root')).render(createElement(StrictMode, null, createElement(App)));
  });
}

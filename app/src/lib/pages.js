/* The pages already in React (app/pages.txt). A link to one of them stays
   inside the app; a link to any other page loads the plain HTML page. */
import raw from '../../pages.txt?raw';

export const PAGES = raw.split(/\r?\n/)
  .map((l) => l.replace(/#.*/, '').trim()).filter(Boolean)
  .map((l) => { const [path, access] = l.split(/\s+/); return { path, access }; });

/* "index.html#x", "/paths.html", "va/asana.html?y" → is the page itself in React? */
export function isReactPage(href) {
  if (!href || /^(https?:|mailto:|tel:|#)/.test(href)) return false;
  const p = '/' + href.replace(/^\//, '').split(/[?#]/)[0];
  /* a hosted page owns the whole document: links to it load a full page */
  return PAGES.some((x) => x.path === p && x.access !== 'host');
}

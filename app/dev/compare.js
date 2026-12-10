/* ══════════════════════════════════════════════════════════
   Page comparison (development only).
   Takes a snapshot of every visible element of the page: tag, classes,
   own text, link target, layout box and the main computed styles. Take
   one on the plain page (/__legacy/<page>) and one on its React version,
   in the same tab and window size, then diff them.

   In the browser console (dev server):
     const c = await import('/dev/compare.js');
     c.save('legacy');            // on /__legacy/index.html
     c.save('react');             // on /index.html
     await c.diff('legacy', 'react');   // → no diffs when they match
   ══════════════════════════════════════════════════════════ */
function pos(el) { let x = 0, y = 0, e = el; while (e) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return [x, y]; }
const strip = (u) => String(u).replace(/\/__legacy\//g, '/').replace(/__legacy%2F/g, '');

export function snapshot(root = document.body) {
  const out = [];
  root.querySelectorAll('*').forEach((el) => {
    if (/^(SCRIPT|STYLE|LINK|NOSCRIPT)$/.test(el.tagName) || el.id === 'root') return;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || !el.getClientRects().length) return;
    const own = strip([...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\s+/g, ' ').trim());
    const [x, y] = pos(el);
    /* the reveal-on-scroll marks depend on when the page was scrolled, not on what it shows */
    /* a toast hides on its own timer (the same in both versions, 3.2 s in the player): a step can land
       on that edge, so whether it is still showing is left out; its text and place are compared */
    const toast = [...el.classList].some((c) => /(^|-)toast$/.test(c));
    /* (hiding also drops its kind, "bad" or "lock", so only the toast's own class is kept) */
    const cls = [...el.classList].filter((c) => c !== 'in' && c !== 'gd-in' && (!toast || /(^|-)toast$/.test(c))).sort().join('.');
    const href = el.href ? strip(el.href.baseVal !== undefined ? el.href.baseVal : el.href) : '';
    out.push([el.tagName.toLowerCase() + (cls ? '.' + cls : ''), own, href, Math.round(x), Math.round(y), el.offsetWidth, el.offsetHeight,
      toast ? '' : cs.color, toast ? '' : cs.backgroundColor, cs.fontSize, cs.fontWeight, cs.fontFamily.slice(0, 30), toast ? '' : cs.opacity,
      el.getAttribute('aria-hidden') || '', el.disabled ? 'disabled' : '', el.value !== undefined && el.tagName !== 'BUTTON' && el.tagName !== 'LI' ? String(el.value) : ''].join(' | '));
  });
  return out;
}
/* single snapshots go to localStorage; step snapshots ("<name>:<n>", hundreds of them per
   flow) to IndexedDB, which has room for them */
const idb = () => new Promise((res, rej) => {
  const r = indexedDB.open('__cmp', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('s');
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
const pending = [];
async function put(k, v) {
  const db = await idb();
  await new Promise((res, rej) => { const tx = db.transaction('s', 'readwrite'); tx.objectStore('s').put(v, k); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
  db.close();
}
async function get(k) {
  if (!k.includes(':')) return JSON.parse(localStorage.getItem('__cmp_' + k) || '[]');
  await Promise.all(pending);
  const db = await idb();
  const v = await new Promise((res) => { const r = db.transaction('s').objectStore('s').get(k); r.onsuccess = () => res(r.result); r.onerror = () => res(undefined); });
  db.close();
  return v || [];
}
export function save(name, root) {
  const s = snapshot(root);
  if (name.includes(':')) pending.push(put(name, s));
  else localStorage.setItem('__cmp_' + name, JSON.stringify(s));
  return s.length;
}
/* every step snapshot written */
export const flush = () => Promise.all(pending);
/* a step snapshot, to look at */
export const load = get;
export async function diff(a, b, max = 30) {
  const A = await get(a), B = await get(b);
  const out = [];
  for (let i = 0; i < Math.max(A.length, B.length) && out.length < max; i++) if (A[i] !== B[i]) out.push({ i, [a]: A[i], [b]: B[i] });
  return { [a]: A.length, [b]: B.length, diffs: out };
}
/* scroll through the whole page (so reveal-on-scroll runs everywhere), then back to the top */
export async function scrollThrough(step = 400, wait = 60) {
  /* the site scrolls smoothly; jump instead, and wait for every step to land */
  const to = async (y) => { window.scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, wait)); };
  for (let y = 0; y < document.documentElement.scrollHeight; y += step) await to(y);
  await to(document.documentElement.scrollHeight);
  await new Promise((r) => setTimeout(r, 400));
  await to(0);
  /* compare the settled page: whatever reveal animation is still running ends now */
  document.querySelectorAll('.rv').forEach((el) => el.classList.add('in'));
  await new Promise((r) => setTimeout(r, 1200));
}
/* every state of a page: clicks each element matching the selector in turn (tabs, filters)
   and saves one snapshot per click, as "<name>:<i>". Compare them with diffEach. */
export async function each(name, selector, wait = 300) {
  const n = document.querySelectorAll(selector).length;
  for (let i = 0; i < n; i++) {
    document.querySelectorAll(selector)[i].click();
    await new Promise((r) => setTimeout(r, wait));
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.querySelectorAll('.rv').forEach((el) => el.classList.add('in'));
    await new Promise((r) => setTimeout(r, wait));
    save(name + ':' + i);
  }
  return n;
}
export async function diffEach(a, b, n, max = 6) {
  const out = {};
  for (let i = 0; i < n; i++) { const d = await diff(a + ':' + i, b + ':' + i, max); out[i] = d.diffs.length ? d : d[a + ':' + i] + ' same'; }
  return out;
}

/* the requests a page made to the practice API (dev/fake), as comparable lines */
export async function requests() {
  const log = await fetch('/__fake/log').then((r) => r.json());
  /* the moment a write happens differs between two runs: times read as TIME */
  const time = (x) => String(x).replace(/\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(Z|[+-]\d\d:?\d\d)?/g, 'TIME');
  return log.filter((e) => !/realtime/.test(e.path)).map((e) => [e.method, e.path, time(e.query), time(strip(JSON.stringify(e.body || null)).replace(/__legacy\//g, '')), e.status].join(' '));
}
/* same requests, ignoring order and the doubled reads React's StrictMode makes in development */
export function sameRequests(L, R) {
  const set = (a) => [...new Set(a)].sort();
  const l = set(L), r = set(R);
  const writes = (a) => a.filter((x) => !x.startsWith('GET ')).sort();
  return { onlyLegacy: l.filter((x) => !r.includes(x)), onlyReact: r.filter((x) => !l.includes(x)),
    writesLegacy: writes(L).length, writesReact: writes(R).length };
}

/* one call per step, from a page of the dev server: legacy → react → result */
export async function run(page) {
  const step = sessionStorage.getItem('__cmp_step');
  await new Promise((r) => setTimeout(r, 1500));
  if (!step) { await scrollThrough(); save('legacy'); sessionStorage.setItem('__cmp_step', '1'); location.href = page; return 'legacy saved, now on the React page: call run() again'; }
  sessionStorage.removeItem('__cmp_step');
  await scrollThrough(); save('react');
  return diff('legacy', 'react');
}

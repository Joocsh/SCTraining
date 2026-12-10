/* ══════════════════════════════════════════════════════════
   Host: a page served by the React app whose markup and scripts are its
   original HTML file (the test drives and the role simulations).

   The file is bundled as text. build() makes the page the way the browser
   did when it loaded that file: the <html> attributes and the title, the
   <head> styles and scripts, then <body> in document order, each script
   run where it stood (deferred ones after the markup, as the browser
   does), with document.readyState "loading" until then, and then
   DOMContentLoaded and load, as on a fresh page. What a script writes
   with document.write while the page loads (app-core.js loads the
   database scripts that way) is put and run right after it. Inline handlers
   (onclick="…") and relative addresses work unchanged: the page keeps its
   own address.

   main.jsx calls it instead of starting the React app, so nothing else
   runs on the page: its own scripts check the session and talk to the
   database exactly as before. Links to and from it load a full page.
   ══════════════════════════════════════════════════════════ */

/* a script the parser made does not run when inserted: make a fresh one */
function live(old) {
  const s = document.createElement('script');
  for (const a of old.attributes) s.setAttribute(a.name, a.value);
  s.async = false;
  if (old.hasAttribute('src')) {
    const done = new Promise((res) => { s.onload = res; s.onerror = res; });
    return { el: s, done };
  }
  s.textContent = old.textContent;
  return { el: s, done: Promise.resolve() };
}

const deferred = (s) => s.hasAttribute('src') && s.hasAttribute('defer');

/* What a script writes with document.write while the page loads goes right after
   that script, as the browser's parser did (app-core.js loads supabase-js and
   sc-db.js this way). A script added by code cannot write into the page, so
   while the page is built document.write collects the text instead. */
let written = [];
/* run the script s where the marker m stands, then what it wrote; returns the last node put in */
async function run(s, m, later) {
  const { el, done } = live(s);
  m.replaceWith(el);
  await done;
  let at = el;
  while (written.length) {
    const html = written.join('');
    written = [];
    for (const n of [...new DOMParser().parseFromString('<body>' + html, 'text/html').body.childNodes]) {
      at = await place(n, at.parentNode, at.nextSibling, later);
    }
  }
  return at;
}

/* insert a node; the scripts in it run in document order, each after the one before;
   a deferred script waits in place until the markup is done. Returns the last node put in. */
async function place(node, parent, before, later) {
  if (node.nodeName === 'SCRIPT') {
    const m = document.createComment('script');
    parent.insertBefore(m, before);
    if (deferred(node)) { later.push([m, node]); return m; }
    return run(node, m, later);
  }
  const copy = document.importNode(node, true);
  const scripts = copy.querySelectorAll ? [...copy.querySelectorAll('script')] : [];
  const marks = scripts.map((s) => { const m = document.createComment('script'); s.replaceWith(m); return [m, s]; });
  parent.insertBefore(copy, before);
  for (const [m, s] of marks) {
    if (deferred(s)) { later.push([m, s]); continue; }
    await run(s, m, later);
  }
  return copy;
}

export async function build(html) {
  /* the app's own empty page finishes first: its load event must not reach the hosted page's
     scripts, which get theirs at the end (a script waiting for load would run twice) */
  if (document.readyState !== 'complete') await new Promise((res) => { window.addEventListener('load', res, { once: true }); });
  /* a file saved with a byte order mark: the browser drops it when it reads the file, so do the same */
  const doc = new DOMParser().parseFromString(html.replace(/^\uFEFF/, ''), 'text/html');
  /* the app's own mount point and module script are not part of the page */
  const root = document.getElementById('root');
  if (root) root.remove();
  document.querySelectorAll('body > script[type=module]').forEach((s) => s.remove());

  /* the page loads: readyState reads "loading" until its markup and scripts are in */
  let state = 'loading';
  Object.defineProperty(document, 'readyState', { configurable: true, get: () => state });
  document.write = (...t) => { written.push(t.join('')); };
  document.writeln = (...t) => { written.push(t.join('') + '\n'); };

  for (const a of doc.documentElement.attributes) document.documentElement.setAttribute(a.name, a.value);
  document.title = doc.title;

  const later = [];
  /* <head>: stylesheets (a script waits for the ones before it, as in the browser), styles, scripts */
  const sheets = [];
  for (const n of [...doc.head.childNodes]) {
    if (n.nodeType !== 1 || n.nodeName === 'TITLE' || n.nodeName === 'META') continue;
    if (n.nodeName === 'LINK' && /stylesheet/i.test(n.rel)) {
      const l = document.importNode(n, true);
      sheets.push(new Promise((res) => { l.onload = res; l.onerror = res; }));
      document.head.appendChild(l);
    } else if (n.nodeName === 'SCRIPT') {
      await Promise.all(sheets);
      await place(n, document.head, null, later);
    } else {
      document.head.appendChild(document.importNode(n, true));
    }
  }
  await Promise.all(sheets);

  /* <body>: its attributes, then each node in order */
  for (const a of doc.body.attributes) document.body.setAttribute(a.name, a.value);
  for (const n of [...doc.body.childNodes]) await place(n, document.body, null, later);

  /* the markup is in: deferred scripts, in order, then DOMContentLoaded
     (from here on document.write is the browser's own, as after parsing) */
  delete document.write;
  delete document.writeln;
  state = 'interactive';
  document.dispatchEvent(new Event('readystatechange'));
  for (const [m, s] of later) {
    const { el, done } = live(s);
    el.removeAttribute('defer');
    m.replaceWith(el);
    await done;
  }
  document.dispatchEvent(new Event('DOMContentLoaded', { bubbles: true }));
  /* the images the markup asked for, then "load" */
  await Promise.all([...document.images].filter((i) => !i.complete && i.loading !== 'lazy')
    .map((i) => new Promise((res) => { i.addEventListener('load', res, { once: true }); i.addEventListener('error', res, { once: true }); })));
  state = 'complete';
  delete document.readyState;   /* back to the browser's own value */
  document.dispatchEvent(new Event('readystatechange'));
  window.dispatchEvent(new Event('load'));
}

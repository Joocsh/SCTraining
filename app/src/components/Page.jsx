/* ══════════════════════════════════════════════════════════
   Page: what each plain HTML page set in its <head> and <body> tag.
   It loads the page's own stylesheets (the same files under /assets/css),
   sets the title, the description and the body classes, and shows the
   page once its styles are in, so nothing flashes unstyled. A page's
   stylesheets are taken out when another page no longer needs them, as
   when the browser loaded a new HTML page.
   ══════════════════════════════════════════════════════════ */
import { useEffect, useLayoutEffect, useState } from 'react';

const links = new Map();   /* href → { el, loaded: Promise, users } */

function acquire(href) {
  let rec = links.get(href);
  if (!rec) {
    const el = document.createElement('link');
    el.rel = 'stylesheet'; el.href = href; el.dataset.scPage = '';
    const loaded = new Promise((res) => { el.onload = res; el.onerror = res; });
    document.head.appendChild(el);
    rec = { el, loaded, users: 0, done: false };
    loaded.then(() => { rec.done = true; });
    links.set(href, rec);
  }
  rec.users++;
  return rec.loaded;
}
function release(href) { const rec = links.get(href); if (rec) rec.users--; }
/* drop what no page uses any more, once the new page's styles are in */
function sweep() {
  links.forEach((rec, href) => { if (rec.users <= 0) { rec.el.remove(); links.delete(href); } });
}

export default function Page({ title, description, css = [], bodyClass = '', children }) {
  const key = css.join('|');
  /* styles another page already loaded: show at once */
  const [ready, setReady] = useState(() => css.every((h) => links.get(h) && links.get(h).done));

  useLayoutEffect(() => { if (title) document.title = title; }, [title]);
  useLayoutEffect(() => {
    if (!description) return undefined;
    let m = document.querySelector('meta[name="description"]');
    if (!m) { m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m); }
    m.content = description;
    return () => { m.content = ''; };
  }, [description]);
  useLayoutEffect(() => {
    const cls = bodyClass.split(/\s+/).filter(Boolean);
    cls.forEach((c) => document.body.classList.add(c));
    return () => cls.forEach((c) => document.body.classList.remove(c));
  }, [bodyClass]);

  useEffect(() => {
    let live = true;
    const list = key ? key.split('|') : [];
    Promise.all(list.map(acquire)).then(() => { if (live) { sweep(); setReady(true); } });
    return () => { live = false; list.forEach(release); };
  }, [key]);

  /* once the page shows: go to the #section the link named, else the top */
  useEffect(() => {
    if (!ready) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    const el = id && document.getElementById(id);
    if (el) el.scrollIntoView(); else if (!id) window.scrollTo(0, 0);
  }, [ready]);

  return ready ? children : null;
}

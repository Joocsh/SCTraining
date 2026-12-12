/** @jsxImportSource ./jsx */
/* ══════════════════════════════════════════════════════════
   How the DocuSign test drive draws (see DocuSign.jsx).

   The plain page put each part of the screen in with innerHTML when one of its
   functions ran, and only then; what it showed was the state at that moment.
   Here such a part is a region: setRegion(id, jsx) keeps the JSX made at that
   moment and draws it again from scratch (a new key), as innerHTML did; a part
   the page never redrew keeps what it showed. What the page changed in place
   afterwards (a class, a label) is read by a <Live> piece when it is drawn,
   from the region's own state, which starts over when the region is redrawn.
   Boxes the page added to <body> (dialogs, menus) are layers, in the order
   they were added.
   Every change is drawn at once (flushSync), so code that reads the page right
   after a change finds it, as before.
   ══════════════════════════════════════════════════════════ */
import { Fragment, cloneElement, useSyncExternalStore } from 'react';
import { createPortal, flushSync } from 'react-dom';

let ver = 0;
const subs = new Set();
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
const version = () => ver;
let drawing = 0;
/* draw what changed now */
export function draw() {
  ver++;
  if (drawing) return;
  drawing++;
  try { flushSync(() => subs.forEach((f) => f())); } finally { drawing--; }
}
export function useDraw() { return useSyncExternalStore(subscribe, version); }

/* ── regions ── */
const regions = {};
export function setRegion(id, el) {
  const r = regions[id] || (regions[id] = { v: 0, drawn: false, el: null, st: {} });
  r.v++; r.drawn = true; r.el = el; r.st = {};
  /* The focused control goes with the old content, and it loses focus right there,
     as it did under innerHTML. Removed one node at a time, as React removes them, the
     browser lays the page out at that moment, half empty, and a scrolled box above it
     snaps back to the top; innerHTML swapped everything at once and kept the scroll. */
  const host = r.host && document.getElementById(r.host);
  const a = document.activeElement;
  if (host && a && a !== document.body && host.contains(a) && a.blur) a.blur();
  draw();
}
/* the state a region's <Live> pieces read; it starts over when the region is drawn again */
export function regionState(id) { return (regions[id] || (regions[id] = { v: 0, drawn: false, el: null, st: {} })).st; }
export function regionDrawn(id) { return !!(regions[id] && regions[id].drawn); }
/* change what a region shows in place (no new key): what the page did to the nodes it had */
export function patchRegion(id, fn) {
  const r = regions[id];
  if (!r || !r.drawn) return;
  r.el = fn(r.el);
  draw();
}
/* a region inside another one that was just drawn again shows its first content again */
export function clearRegion(id) {
  const r = regions[id];
  if (r && r.drawn) { r.v++; r.drawn = false; r.el = null; r.st = {}; }
}
/* host: the id of the element the region fills (see setRegion) */
export function Region({ id, host, initial = null }) {
  useDraw();
  if (host) (regions[id] || (regions[id] = { v: 0, drawn: false, el: null, st: {} })).host = host;
  const r = regions[id];
  if (!r || !r.drawn) return initial;
  return <Fragment key={r.v}>{r.el}</Fragment>;
}
/* a piece drawn from the current state each time something changes */
export function Live({ children }) { useDraw(); return children(); }

/* ── layers: boxes added at the end of <body> ── */
let layers = [];
let seq = 0;
/* add (or put new content into) the box with this id; a new one goes last */
/* a box added at the end of <body>, as appendChild did: opened again without the old one
   being taken away first, there are two (the page did that too) */
export function openLayer(id, el) {
  layers.push({ id, key: 'L' + (++seq), v: 1, el, st: {} });
  draw();
}
/* the box with this id filled again where it is, or added if there is none
   (the page looked it up and set its innerHTML) */
export function fillLayer(id, el) {
  const old = layers.find((l) => l.id === id);
  if (!old) { openLayer(id, el); return; }
  old.v++; old.el = el; old.st = {};
  draw();
}
/* what the page changed in place in a box after adding it; it starts over when the box is filled again */
export function layerState(id) { const l = layers.find((x) => x.id === id); return l ? l.st : {}; }
/* the first box with this id goes (getElementById(id).remove()) */
export function closeLayer(id) {
  const i = layers.findIndex((l) => l.id === id);
  if (i < 0) return;
  layers = layers.filter((_, k) => k !== i);
  draw();
}
export function hasLayer(id) { return layers.some((l) => l.id === id); }
export function resetUi() { layers = []; decos = []; Object.keys(regions).forEach((k) => delete regions[k]); }
export function Layers() {
  useDraw();
  return layers.map((l) => createPortal(cloneElement(l.el, {}, <Fragment key={l.v}>{l.el.props.children}</Fragment>), document.body, l.key));
}

/* ── small helpers for the JSX made from the plain page's templates ── */
export const cx = (...a) => a.filter(Boolean).join(' ');
/* data strings that carry markup (icon paths, a brand's logo), put in as the plain page did */
export const H = (html) => ({ dangerouslySetInnerHTML: { __html: html } });
/* a style attribute written as text with parts in it: the same declarations as a style object */
export function css(text) {
  const out = {};
  String(text || '').split(/;(?![^(]*\))/).forEach((decl) => {
    const i = decl.indexOf(':');
    if (i < 0) return;
    let k = decl.slice(0, i).trim();
    const v = decl.slice(i + 1).trim();
    if (!k || v === '') return;
    if (!k.startsWith('--')) {
      k = k.toLowerCase();
      const vendor = /^-(webkit|moz)-/.test(k);
      k = k.replace(/^-/, '').replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      if (vendor) k = k.charAt(0).toUpperCase() + k.slice(1);
    }
    out[k] = v;
  });
  return out;
}
/* a text field's onchange fires when the field is left (React's onChange fires on every key) */
export function nativeChange(fn) {
  return (el) => {
    if (!el) return undefined;
    const h = (event) => fn(event);
    el.addEventListener('change', h);
    return () => el.removeEventListener('change', h);
  };
}

/* ── what the page added to the documents shown in its frames (a field tag on a page
   of the contract, the viewer's page bar): portals into those documents' nodes, in
   the order they were added; a group is replaced as a whole, as the page removed
   its pieces and added new ones ── */
let decos = [];
let decoSeq = 0;
/* replace every piece whose key starts with `group` by these: [{ key, container, el }] */
export function setFrameDecos(group, list) {
  decos = decos.filter((d) => d.key.indexOf(group) !== 0)
    .concat(list.map((d) => ({ ...d, key: group + d.key, pk: 'F' + (++decoSeq) })));
  draw();
}
export function FrameDecos() {
  useDraw();
  return decos.filter((d) => d.container && d.container.isConnected).map((d) => createPortal(d.el, d.container, d.pk));
}
export function resetFrameDecos() { decos = []; }

/* A listener the page added with addEventListener (not an onclick attribute): set on
   the element itself, the way the page did, through its ref. */
export function listen(type, fn) {
  let at = null;
  const h = (e) => fn(e);
  return (el) => {
    if (at) at.removeEventListener(type, h);
    at = el;
    if (el) el.addEventListener(type, h);
  };
}

/* href="javascript:void(0)" as the page wrote it: React refuses javascript: URLs as
   a prop, so the attribute is set on the element itself */
/* a style attribute kept as the page wrote it, for markup that is saved as text
   (React writes a style object back as "margin-top: 6px;") */
export function styleAttr(text) { return (el) => { if (el && el.getAttribute('style') !== text) el.setAttribute('style', text); }; }
export function voidHref(el) { if (el && !el.hasAttribute('href')) el.setAttribute('href', 'javascript:void(0)'); }

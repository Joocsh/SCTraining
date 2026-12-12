/* ══════════════════════════════════════════════════════════
   Qualia test drive: how the plain page's ways of drawing map to React.

   The plain scripts built HTML strings and put them into an element with
   innerHTML, each at its own moment; the React modules build the same markup
   as JSX, and:
   - a part of the page the plain page filled with innerHTML is a <Region>:
     setRegion(id, tree) draws it again, as innerHTML did (everything inside
     is new: typed text, scroll and changes made in place are gone);
   - an element the plain page added to the end of <body> (a modal, the ask
     card, the engine's overlay) is a layer: addLayer(tree) adds it and
     returns its element, removeEl(element) takes it out again;
   - what the plain page changed in place on its own elements (a class, a
     style, a text) is in the object `ui`, read by the components that draw
     those elements; paint() draws them again.
   Each of these draws at once (flushSync), so the code that runs next finds
   the page as the plain page's code found it.
   ══════════════════════════════════════════════════════════ */
import { Fragment, cloneElement, createElement, isValidElement, memo, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

/* ---------- drawing at once ---------- */
let depth = 0;
export function now(fn) {
  /* nested calls (a draw that leads to another) join the outer one */
  if (depth) { fn(); return; }
  depth++;
  try { flushSync(fn); } finally { depth--; }
}

/* ---------- what was changed in place ---------- */
export const ui = {};
const painters = new Set();
export function paint() { now(() => painters.forEach((f) => f())); }
export function useUi() {
  const [, force] = useReducer((x) => x + 1, 0);
  useLayoutEffect(() => { painters.add(force); return () => { painters.delete(force); }; }, []);
  return ui;
}

/* ---------- regions ---------- */
const regions = new Map();
let ver = 0;
/* the element's children: what it was drawn with, until setRegion draws it again */
export const Region = memo(function Region({ id, children }) {
  const [s, set] = useState(null);
  useLayoutEffect(() => {
    regions.set(id, set);
    return () => { if (regions.get(id) === set) regions.delete(id); };
  }, [id]);
  return s ? <Fragment key={s.v}>{s.tree}</Fragment> : (children === undefined ? null : children);
});
export function setRegion(id, tree) {
  const set = regions.get(id);
  if (!set) throw new Error('Qualia: no region #' + id);
  const v = ++ver;
  now(() => set({ v, tree: tree === '' ? null : tree }));
}
export const hasRegion = (id) => regions.has(id);
/* el.innerHTML = markup, el.textContent = text: the element is a region (found by its id) */
export function setHTML(el, tree) {
  if (!el) throw new TypeError('Qualia: setHTML on nothing');
  setRegion(el.id, typeof tree === 'string' ? R(tree) : tree);
}
export function setText(el, text) {
  if (!el) throw new TypeError('Qualia: setText on nothing');
  setRegion(el.id, String(text));
}

/* ---------- layers (elements added to the end of <body>) ---------- */
let layers = [];
let lkey = 0;
const nodes = new Map();   /* element → layer key */
let drawLayers = null;
export function Layers() {
  const [, force] = useReducer((x) => x + 1, 0);
  useLayoutEffect(() => { drawLayers = force; return () => { drawLayers = null; }; }, []);
  return layers.map((l) => <Fragment key={l.key}>{l.el}</Fragment>);
}
export function addLayer(el) {
  const key = ++lkey;
  let node = null;
  const ref = (n) => { if (n) { node = n; nodes.set(n, key); } };
  layers = [...layers, { key, el: cloneElement(el, { ref }) }];
  now(() => drawLayers());
  return node;
}
export function removeEl(node) {
  if (!node) return;
  const key = nodes.get(node);
  if (key === undefined) throw new Error('Qualia: removeEl on an element that is not a layer');
  nodes.delete(node);
  layers = layers.filter((l) => l.key !== key);
  now(() => drawLayers());
}
export function clearLayers() { layers = []; nodes.clear(); }

/* ---------- elements changed in place ---------- */
/* A button the plain code changed through its dataset and textContent ("Click again to
   confirm"): its handler gets, as `btn`, an object with the same dataset and textContent,
   kept as this element's state (gone when its part of the page is drawn again). */
export function Live({ tag = 'button', onClick, children, ...props }) {
  const [st, set] = useState({ data: {}, text: null });
  const ref = useRef(null);
  const face = useRef(null);
  if (!face.current) {
    let cur = { data: {}, text: null };
    const upd = (n) => { cur = n; now(() => set(n)); };
    face.current = {
      dataset: new Proxy({}, {
        get: (o, k) => cur.data[k],
        set: (o, k, v) => { upd({ ...cur, data: { ...cur.data, [k]: String(v) } }); return true; },
        deleteProperty: (o, k) => { const d = { ...cur.data }; delete d[k]; upd({ ...cur, data: d }); return true; }
      }),
      get textContent() { return ref.current ? ref.current.textContent : ''; },
      set textContent(v) { upd({ ...cur, text: String(v) }); }
    };
  }
  const data = {};
  Object.keys(st.data).forEach((k) => { data['data-' + k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())] = st.data[k]; });
  return createElement(tag, { ...props, ...data, ref, onClick: onClick && ((e) => onClick(e, face.current)) }, st.text !== null ? st.text : children);
}

/* An element whose text, classes or style the plain code changed in place, found by its
   id: spot(id, (s) => s) changes them (s.text, s.cls[name], s.style[prop]), until its part
   of the page is drawn again. */
const spots = new Map();
export function Spot({ tag = 'span', id, className, style, children, ...props }) {
  const [st, set] = useState({ cls: {}, style: {} });
  useLayoutEffect(() => {
    spots.set(id, set);
    return () => { if (spots.get(id) === set) spots.delete(id); };
  }, [id]);
  const more = Object.keys(st.cls).filter((c) => st.cls[c]);
  const cls = [className, ...more].filter(Boolean).join(' ');
  return createElement(tag, { ...props, id, className: cls || undefined, style: { ...style, ...st.style } }, st.text !== undefined ? st.text : children);
}
export function spot(id, fn) {
  const set = spots.get(id);
  if (!set) return;
  now(() => set((s) => fn({ ...s, cls: { ...s.cls }, style: { ...s.style } })));
}

/* A tab the walkthrough flashes: the plain engine added "tab-flash" to the active tabs
   and took it off when the animation ended. */
const tabs = new Set();
export function Tab({ tag = 'div', className, children, ...props }) {
  const [flash, setFlash] = useState(false);
  const ref = useRef(null);
  const me = useRef(null);
  if (!me.current) me.current = { ref, setFlash };
  useLayoutEffect(() => { const m = me.current; tabs.add(m); return () => { tabs.delete(m); }; }, []);
  return createElement(tag, { ...props, ref, className: className + (flash ? ' tab-flash' : ''), onAnimationEnd: () => setFlash(false) }, children);
}
export function flashTabs(selector) {
  tabs.forEach((t) => {
    const el = t.ref.current;
    if (!el || !el.matches(selector)) return;
    now(() => t.setFlash(false));
    void el.offsetWidth;
    now(() => t.setFlash(true));
  });
}

/* ---------- markup values ---------- */
const ATTR = {
  class: 'className', for: 'htmlFor', tabindex: 'tabIndex', colspan: 'colSpan', rowspan: 'rowSpan', readonly: 'readOnly',
  maxlength: 'maxLength', contenteditable: 'contentEditable', autocomplete: 'autoComplete', spellcheck: 'spellCheck',
  'stroke-width': 'strokeWidth', 'stroke-linecap': 'strokeLinecap', 'stroke-linejoin': 'strokeLinejoin', 'fill-rule': 'fillRule',
  'clip-rule': 'clipRule', 'stroke-dasharray': 'strokeDasharray', 'font-size': 'fontSize', 'font-weight': 'fontWeight',
  'text-anchor': 'textAnchor', 'stop-color': 'stopColor', 'dominant-baseline': 'dominantBaseline'
};
const VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
function toReact(n, key) {
  if (n.nodeType === 3) return n.data;
  if (n.nodeType !== 1) return null;
  const tag = n.namespaceURI === 'http://www.w3.org/1999/xhtml' ? n.localName : n.tagName;
  const props = { key };
  for (const a of n.attributes) {
    if (/^on/i.test(a.name)) throw new Error('Qualia: a handler in data markup: ' + a.name);
    let name = ATTR[a.name] || a.name, v = a.value;
    if (name === 'style') v = S(v);
    if (/^(disabled|checked|selected|hidden|readOnly|multiple|open)$/.test(name)) v = true;
    if (tag === 'input' && name === 'value') name = 'defaultValue';
    if (tag === 'input' && name === 'checked') name = 'defaultChecked';
    props[name] = v;
  }
  const kids = [...(tag === 'template' ? n.content.childNodes : n.childNodes)].map((c, i) => toReact(c, i));
  if (tag === 'textarea') { props.defaultValue = n.textContent; return createElement(tag, props); }
  return VOID.test(tag) ? createElement(tag, props) : createElement(tag, props, ...kids);
}
/* Text next to text is one text node, as in a page built from an HTML string (Chrome lays out
   two nodes a fraction of a pixel differently from one): strings are joined, markup stays. */
function flat(p, out) {
  if (p === null || p === undefined || typeof p === 'boolean' || p === '') return;
  if (typeof p === 'string' || typeof p === 'number') {
    const s = String(p);
    if (typeof out[out.length - 1] === 'string') out[out.length - 1] += s; else out.push(s);
    return;
  }
  if (Array.isArray(p)) { p.forEach((x) => flat(x, out)); return; }
  if (isValidElement(p) && p.type === Fragment) { flat(p.props.children, out); return; }
  out.push(p);
}
function merge(parts) {
  const out = [];
  parts.forEach((x) => flat(x, out));
  if (out.length < 2) return out.length ? out[0] : '';
  let k = 0;
  const res = out.map((x) => (typeof x === 'string' ? x : <Fragment key={'e' + k++}>{x}</Fragment>));
  res.joined = true;
  return res;
}
/* the text and the holes between two tags of a template (see dev/convert/qualia-mergetext.mjs) */
export function T(...parts) { return merge(parts); }
const parsed = new Map();
/* a value put between tags in a template: markup in it is markup, as with innerHTML */
export function R(v) {
  if (v === null || v === undefined || typeof v === 'boolean') return String(v);
  if (isValidElement(v)) return v;
  if (Array.isArray(v) && v.joined) return v;   /* J's markup, already joined */
  if (Array.isArray(v)) {
    /* `${array}` joined the items with commas */
    const out = [];
    v.forEach((x, i) => { if (i) out.push(','); out.push(R(x)); });
    return merge(out);
  }
  if (typeof v === 'object') return String(v);
  const s = String(v);
  if (!/[<&]/.test(s)) return s;
  let hit = parsed.get(s);
  if (!hit) {
    const t = document.createElement('template');
    t.innerHTML = s;
    const kids = [...t.content.childNodes].map((c, i) => toReact(c, i));
    hit = kids.length === 1 ? kids[0] : kids;
    if (parsed.size > 4000) parsed.clear();
    parsed.set(s, hit);
  }
  return hit;
}
/* a value put in an attribute: entities in it are characters */
const dec = typeof document !== 'undefined' ? document.createElement('textarea') : null;
export function A(v) {
  const s = String(v);
  if (s.indexOf('&') < 0) return s;
  dec.innerHTML = s;
  return dec.value;
}
/* a style attribute as React's style object */
export function S(css) {
  const out = {};
  String(css == null ? '' : A(css)).split(';').forEach((d) => {
    const i = d.indexOf(':');
    if (i < 0) return;
    const k = d.slice(0, i).trim(), val = d.slice(i + 1).trim();
    if (!k) return;
    out[k.startsWith('--') ? k : k.toLowerCase().replace(/-([a-z])/g, (m, c) => c.toUpperCase())] = val;
  });
  return out;
}
/* list.join(sep): text stays text; markup becomes the list of its parts */
export function J(list, sep = '') {
  if (!list.length) return '';
  if (list.every((x) => !isValidElement(x) && !Array.isArray(x))) return R(list.join(sep));
  const out = [];
  list.forEach((x, i) => { if (i && sep) out.push(sep); out.push(R(x)); });
  return merge(out);
}
/* a native handler the plain markup set as an attribute that React has no same event for
   (onchange fires when a field is left, not on every key) */
export const onNative = (type, fn) => (el) => { if (el) el['on' + type] = fn; };

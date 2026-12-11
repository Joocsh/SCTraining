/* ══════════════════════════════════════════════════════════
   Small helpers the AppFolio screens share.

   H(html)  A data string that carries HTML (an entity, an icon's SVG, a bold
            word in a label), turned into React elements: the same nodes the
            plain page got when it put the string into its markup, with no
            wrapper element around them. Only for strings from the page's own
            data and constants (or where the plain page itself put a value in
            unescaped); a plain string comes back as it is.
              H('Owner&rsquo;s draw')        → 'Owner’s draw'
              H('<b>3</b> overdue')          → [<b>3</b>, ' overdue']
              H(svgChildren, { svg: true })  → children of an <svg> (rect, line, …)
   raw(x)   H(x) for a string, x itself for anything React can draw.
   txt(x)   what esc(x) showed, as text: '' for null/undefined, else String(x).
   on(type, fn)
            a ref that sets the element's own on<type> handler, for the
            plain page's onchange on a text field (fired when the field is left,
            not on every key, which is what React's onChange would do).
   ══════════════════════════════════════════════════════════ */
import { createElement } from 'react';

const ATTR = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', colspan: 'colSpan', rowspan: 'rowSpan', readonly: 'readOnly', maxlength: 'maxLength', autocomplete: 'autoComplete', 'xlink:href': 'xlinkHref', 'xml:space': 'xmlSpace', 'accept-charset': 'acceptCharset', 'http-equiv': 'httpEquiv' };
const BOOL = { disabled: 1, hidden: 1, required: 1, multiple: 1, open: 1, novalidate: 'noValidate', readonly: 'readOnly', autoplay: 'autoPlay', controls: 1, loop: 1, muted: 1 };
const camel = (s) => s.replace(/-([a-z])/g, (m, c) => c.toUpperCase());

function styleObject(css) {
  const out = {};
  String(css).split(';').forEach((decl) => {
    const i = decl.indexOf(':');
    if (i < 0) return;
    const k = decl.slice(0, i).trim(), v = decl.slice(i + 1).trim();
    if (!k) return;
    out[k.startsWith('--') ? k : camel(k.toLowerCase().replace(/^-ms-/, 'ms-'))] = v;
  });
  return out;
}

function convert(node, key) {
  if (node.nodeType === 3) return node.nodeValue;
  if (node.nodeType !== 1) return null;
  const tag = node.localName;
  const props = { key };
  for (const a of node.attributes) {
    const n = a.name;
    if (/^on/i.test(n)) continue;                       /* data strings carry no handlers */
    if (n === 'style') props.style = styleObject(a.value);
    else if (n === 'checked') props.defaultChecked = true;
    else if (n === 'selected') props.selected = true;
    else if (n === 'value' && (tag === 'input' || tag === 'textarea' || tag === 'select')) props.defaultValue = a.value;
    else if (BOOL[n]) props[BOOL[n] === 1 ? n : BOOL[n]] = true;
    else if (ATTR[n]) props[ATTR[n]] = a.value;
    else if (/^(data|aria)-/.test(n)) props[n] = a.value;
    else if (n.indexOf('-') > 0 || n.indexOf(':') > 0) props[camel(n.replace(':', '-'))] = a.value;
    else props[n] = a.value;
  }
  if (tag === 'textarea') { props.defaultValue = node.value; return createElement(tag, props); }
  const kids = [...node.childNodes].map((c, i) => convert(c, i)).filter((x) => x !== null);
  return createElement(tag, props, ...kids);
}

export function H(html, opts) {
  if (html == null || html === '' || html === false) return null;
  const s = String(html);
  if (!/[<&]/.test(s)) return s;
  const t = document.createElement('template');
  const svg = opts && opts.svg;
  t.innerHTML = svg ? '<svg>' + s + '</svg>' : s;
  const nodes = svg ? [...t.content.firstChild.childNodes] : [...t.content.childNodes];
  const out = nodes.map((n, i) => convert(n, i)).filter((x) => x !== null);
  if (out.length === 1 && typeof out[0] === 'string') return out[0];
  return out;
}

export function raw(x) {
  if (x == null || x === false || x === true) return null;
  if (typeof x === 'string') return H(x);
  if (typeof x === 'number') return String(x);
  return x;
}

export function txt(x) { return x == null ? '' : String(x); }

export function on(type, fn) {
  return function (el) { if (el) el['on' + type] = fn; };
}

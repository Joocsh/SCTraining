/* ══════════════════════════════════════════════════════════
   Virginia case: the case's HTML strings (email bodies, callouts, the
   step texts, all verbatim from tc-va-case.js) as React elements.
   The parts a step is made of (V.inbox, V.form, V.decision …) are nodes;
   a node prints as a token inside the strings it is concatenated into, and
   toReact() draws the node where its token is (ctx.node).
   ══════════════════════════════════════════════════════════ */
import { createElement } from 'react';

const TOK_A = '', TOK_B = '';
const TOK_SPLIT = /(\d+)/;

/* a node of the step being built: B.nodes holds it, its token is its index there */
export function makeNode(B, o) {
  const n = B.nodes.push(o) - 1;
  Object.defineProperty(o, 'toString', { value: () => TOK_A + n + TOK_B, enumerable: false });
  return o;
}

const RENAME = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', colspan: 'colSpan', rowspan: 'rowSpan', maxlength: 'maxLength', autocomplete: 'autoComplete', inputmode: 'inputMode' };
const BOOL = { disabled: 1, selected: 1, checked: 1, readonly: 1, open: 1, hidden: 1, multiple: 1, required: 1 };
const camel = (s) => s.replace(/-([a-z])/g, (m, c) => c.toUpperCase());
function styleObj(s) {
  const o = {};
  s.split(';').forEach((d) => {
    const i = d.indexOf(':');
    if (i < 0) return;
    const k = d.slice(0, i).trim();
    if (!k) return;
    const v = d.slice(i + 1).trim().replace(/\s*!important\s*$/i, '');
    o[k.indexOf('--') === 0 ? k : camel(k.toLowerCase())] = v;
  });
  return o;
}
/* an inline handler of the strings: name(args) with literal arguments */
function handler(code, ctx) {
  const m = /^\s*([A-Za-z_$][\w$]*)\((.*)\)\s*;?\s*$/.exec(code);
  if (!m) return undefined;
  let args = [];
  if (m[2].trim()) { try { args = JSON.parse('[' + m[2].replace(/'/g, '"') + ']'); } catch (e) { return undefined; } }
  return () => { const f = ctx.fn(m[1]); if (f) f(...args); };
}

const parsed = new Map();
function parse(html) {
  let f = parsed.get(html);
  if (!f) {
    const t = document.createElement('template');
    t.innerHTML = html;
    f = t.content;
    parsed.set(html, f);
  }
  return f;
}
function text(s, ctx, out) {
  if (s.indexOf(TOK_A) < 0) { out.push(s); return; }
  const parts = s.split(TOK_SPLIT);
  for (let i = 0; i < parts.length; i++) {
    if (i % 2) { const node = ctx.nodes[+parts[i]]; if (node) out.push(ctx.node(node, 'n' + parts[i])); } else if (parts[i]) out.push(parts[i]);
  }
}
function conv(node, ctx, out, key) {
  if (node.nodeType === 3) { text(node.nodeValue, ctx, out); return; }
  if (node.nodeType !== 1) return;
  const props = { key };
  for (let i = 0; i < node.attributes.length; i++) {
    const a = node.attributes[i];
    const name = a.name;
    if (name === 'style') props.style = styleObj(a.value);
    else if (/^on/.test(name)) { const h = handler(a.value, ctx); if (h) props[camel('on-' + name.slice(2))] = h; }
    else if (BOOL[name]) props[RENAME[name] || name] = true;
    else if (name === 'value' && /^(input|textarea|select)$/.test(node.localName)) props.defaultValue = a.value;
    else props[RENAME[name] || name] = a.value;
  }
  const kids = [];
  node.childNodes.forEach((c, i) => conv(c, ctx, kids, i));
  out.push(kids.length ? createElement(node.localName, props, ...kids) : createElement(node.localName, props));
}
const statics = new Map();
const NO_CTX = { nodes: [], node: () => null, fn: () => null };
/* the React children of an HTML string (strings without tokens or handlers are kept) */
export function toReact(html, ctx) {
  html = html == null ? '' : String(html);
  if (!html) return null;
  const plain = html.indexOf(TOK_A) < 0 && !/\son[a-z]+=/i.test(html);
  if (plain && statics.has(html)) return statics.get(html);
  ctx = ctx || NO_CTX;
  const out = [];
  parse(html).childNodes.forEach((c, i) => conv(c, plain ? NO_CTX : ctx, out, i));
  if (plain) statics.set(html, out);
  return out;
}
/* text as the plain file's esc() wrote it into HTML */
export const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ── icons (the plain file's ICON_* strings) ── */
const svg = (s) => toReact(s)[0];
export const ICON = {
  DOC: svg('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>'),
  CAL: svg('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>'),
  ALERT: svg('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'),
  MAIL: svg('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><polyline points="22 6 12 13 2 6"/></svg>'),
  INBOX: svg('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>'),
  SENT: svg('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>'),
  REPLY: svg('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></svg>'),
  SPLIT: svg('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="14" y1="3" x2="14" y2="21"/></svg>'),
  CHECK: svg('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'),
  PEN: svg('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>'),
  LOCK: svg('<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>'),
  COLLAPSE: svg('<svg class="tc-ico-collapse" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line><polyline points="16 15 13 12 16 9"></polyline></svg>'),
  EXPAND: svg('<svg class="tc-ico-expand" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line><polyline points="13 9 16 12 13 15"></polyline></svg>'),
  R_INBOX: svg('<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"></path><polyline points="22 6 12 13 2 6"></polyline></svg>'),
  R_FACTS: svg('<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1"></rect><line x1="8" y1="11" x2="16" y2="11"></line><line x1="8" y1="15" x2="14" y2="15"></line></svg>'),
  R_CONTACTS: svg('<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>'),
  R_DOCS: svg('<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>')
};

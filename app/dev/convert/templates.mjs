/* ══════════════════════════════════════════════════════════
   HTML templates in a script → JSX (development only).
     node dev/convert/templates.mjs <in.js> <out.jsx>

   Used once for the DocuSign test drive: its view code built every screen as
   HTML strings (template literals and '+' chains) put in with innerHTML.
   This rewrites each such string as the JSX of the same tree and leaves the
   rest of the code as it was, so the hand edits that follow start from code
   that already draws the same elements, classes, attributes and text.
   The output is then edited by hand and is the source from then on.

   - a string that builds markup becomes JSX; its ${…} / '+' parts become
     {…} children, attribute values or spread props (cond ? 'checked' : '');
   - esc(x) and escAttr(x) around a part are dropped (React escapes);
   - inline handlers (onclick="dsGoto('x')") become arrow functions, with
     this → e.currentTarget and event → e;
   - .map(...).join('') over markup becomes .map(...);
   - whitespace between elements is kept as {' '} (it matters between
     inline-block elements, and does nothing elsewhere);
   - <tr> directly in <table> gets the <tbody> the HTML parser adds.
   - KEEP_WS=1 keeps every piece of text exactly (used for the certificate,
     whose markup is saved as a file).
   What it cannot do is listed on stdout (FIXME notes in the output).
   ══════════════════════════════════════════════════════════ */
import { parseAst } from 'rolldown/parseAst';
import fs from 'node:fs';

const [inFile, outFile] = process.argv.slice(2);
const SRC = fs.readFileSync(inFile, 'utf8');
const ast = parseAst(SRC, { lang: 'js', sourceType: 'script' });
const lineOf = (pos) => SRC.slice(0, pos).split('\n').length;
const notes = [];
const note = (pos, what) => notes.push(lineOf(pos) + ': ' + what);

/* ── parents ── */
(function link(n, p) {
  if (!n || typeof n !== 'object') return;
  if (Array.isArray(n)) { n.forEach((c) => link(c, p)); return; }
  if (n.type) Object.defineProperty(n, 'parent', { value: p, enumerable: false, writable: true });
  for (const k in n) if (k !== 'parent') link(n[k], n.type ? n : p);
})(ast, null);
const kids = (n) => { const out = []; for (const k in n) { const v = n[k]; if (k === 'parent') continue; if (Array.isArray(v)) v.forEach((c) => c && c.type && out.push(c)); else if (v && v.type) out.push(v); } return out; };

/* ── strings: literal, template, '+' chain ── */
const isStrLit = (n) => n && n.type === 'Literal' && typeof n.value === 'string';
const isPlus = (n) => n && n.type === 'BinaryExpression' && n.operator === '+';
function hasStr(n) { return isStrLit(n) || (n && n.type === 'TemplateLiteral') || (isPlus(n) && (hasStr(n.left) || hasStr(n.right))); }
function flatten(n) {
  if (isPlus(n) && hasStr(n)) {
    /* x + 1 + '…' : the left part is a number, it stays one expression */
    const L = hasStr(n.left) ? flatten(n.left) : [{ e: n.left }];
    const R = hasStr(n.right) ? flatten(n.right) : [{ e: n.right }];
    return L.concat(R);
  }
  if (isStrLit(n)) return [{ s: n.value }];
  if (n.type === 'TemplateLiteral') {
    const out = [];
    n.quasis.forEach((q, i) => { if (q.value.cooked) out.push({ s: q.value.cooked }); if (i < n.expressions.length) out.push({ e: n.expressions[i] }); });
    return out;
  }
  if (n.type === 'ParenthesizedExpression') return flatten(n.expression);
  return [{ e: n }];
}
const TAG = /<\/?[a-zA-Z][\w-]*[\s>/]|<\/?[a-zA-Z][\w-]*$|<!--/;
const DOC = /<!DOCTYPE|<html[\s>]|<head[\s>]|<body[\s>]/i;
function markupOf(n) {
  if (!hasStr(n)) return false;
  const parts = flatten(n);
  const text = parts.filter((p) => p.s != null).map((p) => p.s).join('\u0000');
  return TAG.test(text) && !DOC.test(text);
}
/* a string handed to these is data, not markup */
const STRING_USE = /^(replace|replaceAll|indexOf|includes|split|startsWith|endsWith|match|test|lastIndexOf|search|writeText|createTextNode|setAttribute|log|warn|error)$/;
function isRoot(n) {
  if (!markupOf(n)) return false;
  const p = n.parent;
  if (isPlus(p) && hasStr(p)) return false;          /* part of a longer chain */
  if (p && p.type === 'ParenthesizedExpression') return isRoot(p) ? false : true;
  if (p && (p.type === 'CallExpression' || p.type === 'NewExpression') && p.arguments.includes(n)) {
    const c = p.callee;
    const name = c.type === 'MemberExpression' ? (c.property.name || c.property.value) : c.name;
    if (STRING_USE.test(name || '')) { note(n.start, 'markup string passed to ' + name + '() left as a string'); return false; }
    if (name === 'Blob') { note(n.start, 'markup in a Blob left as a string'); return false; }
  }
  if (p && p.type === 'BinaryExpression' && /^(===|!==|==|!=)$/.test(p.operator)) return false;
  if (p && p.type === 'AssignmentExpression' && p.right === n && p.left.type === 'MemberExpression' && /^(srcdoc|textContent|value|title)$/.test(p.left.property.name || '')) { note(n.start, 'markup assigned to .' + p.left.property.name + ' left as a string'); return false; }
  return true;
}

/* ── entities ── */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', mdash: '\u2014', ndash: '\u2013', middot: '\u00b7',
  rarr: '\u2192', larr: '\u2190', uarr: '\u2191', darr: '\u2193', harr: '\u2194', hellip: '\u2026', times: '\u00d7', copy: '\u00a9',
  reg: '\u00ae', trade: '\u2122', bull: '\u2022', laquo: '\u00ab', raquo: '\u00bb', lsaquo: '\u2039', rsaquo: '\u203a',
  lsquo: '\u2018', rsquo: '\u2019', ldquo: '\u201c', rdquo: '\u201d', sect: '\u00a7', deg: '\u00b0', check: '\u2713', minus: '\u2212' };
function decode(s, pos) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    if (ENT[e] != null) return ENT[e];
    note(pos, 'unknown entity ' + m);
    return m;
  });
}

/* ── source of a node with the markup inside it converted ── */
function code(n) {
  if (isRoot(n)) return convert(n);
  return rewrite(n);
}
function rewrite(n) {
  /* .map(…).join('') over markup: an array of elements renders as they were joined */
  if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.property.name === 'join' && containsRoot(n.callee.object)) {
    const a = n.arguments[0];
    if (!a || (isStrLit(a) && a.value === '')) return code(n.callee.object);
    note(n.start, 'markup joined with ' + SRC.slice(a.start, a.end) + ' (FIXME)');
    return 'joinJsx(' + code(n.callee.object) + ', ' + SRC.slice(a.start, a.end) + ')';
  }
  const inner = [];
  (function find(m) { for (const c of kids(m)) { if (isRoot(c) || isJoin(c)) inner.push(c); else find(c); } })(n);
  if (!inner.length) return SRC.slice(n.start, n.end);
  inner.sort((a, b) => a.start - b.start);
  let out = '', at = n.start;
  for (const c of inner) { out += SRC.slice(at, c.start) + code(c); at = c.end; }
  return out + SRC.slice(at, n.end);
}
const isJoin = (n) => n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.property.name === 'join' && containsRoot(n.callee.object);
function containsRoot(n) { if (isRoot(n)) return true; return kids(n).some(containsRoot); }
const unwrapEsc = (n) => (n.type === 'CallExpression' && n.callee.type === 'Identifier' && /^(esc|escAttr)$/.test(n.callee.name) && n.arguments.length === 1 ? n.arguments[0] : n);

/* ── the markup of one string, as a tree ── */
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
function parse(parts, pos) {
  const root = { tag: '#root', attrs: [], kids: [] };
  const stack = [root];
  const top = () => stack[stack.length - 1];
  const toks = [];
  parts.forEach((p) => { if (p.s != null) for (const ch of p.s) toks.push(ch); else toks.push(p); });
  let i = 0;
  const ch = () => toks[i];
  const isCh = (t) => typeof t === 'string';
  let text = [];
  const flushText = () => { if (text.length) { top().kids.push({ text: text.join('') }); text = []; } };
  while (i < toks.length) {
    const t = ch();
    if (!isCh(t)) { flushText(); top().kids.push({ hole: t.e }); i++; continue; }
    if (t === '<' && isCh(toks[i + 1]) && toks[i + 1] === '!' && toks[i + 2] === '-' && toks[i + 3] === '-') {
      flushText();
      i += 4;
      while (i < toks.length && !(toks[i] === '-' && toks[i + 1] === '-' && toks[i + 2] === '>')) { if (!isCh(toks[i])) note(pos, 'a ${} inside an HTML comment is dropped'); i++; }
      i += 3; continue;
    }
    if (t === '<' && isCh(toks[i + 1]) && /[a-zA-Z/]/.test(toks[i + 1])) {
      flushText();
      const closing = toks[i + 1] === '/';
      i += closing ? 2 : 1;
      let name = '';
      while (i < toks.length && isCh(ch()) && /[\w-]/.test(ch())) { name += ch(); i++; }
      if (!isCh(ch()) && i < toks.length) throw new Error('a ${} in a tag name');
      if (closing) {
        while (i < toks.length && ch() !== '>') i++;
        i++;
        const lname = name.toLowerCase();
        let k = stack.length - 1;
        while (k > 0 && stack[k].tag.toLowerCase() !== lname) k--;
        if (k === 0) throw new Error('</' + name + '> without its start');
        if (k !== stack.length - 1) note(pos, '</' + name + '> closes ' + stack.slice(k + 1).map((x) => x.tag).join(','));
        stack.length = k;
        continue;
      }
      const el = { tag: name, attrs: [], kids: [] };
      /* attributes */
      for (;;) {
        while (i < toks.length && isCh(ch()) && /\s/.test(ch())) i++;
        if (i >= toks.length) throw new Error('unclosed <' + name);
        if (!isCh(ch())) { el.attrs.push({ spread: ch().e }); i++; continue; }
        if (ch() === '>') { i++; break; }
        if (ch() === '/' && toks[i + 1] === '>') { i += 2; el.selfClose = true; break; }
        let an = '';
        while (i < toks.length && isCh(ch()) && !/[\s=>]/.test(ch()) && !(ch() === '/' && toks[i + 1] === '>')) { an += ch(); i++; }
        if (!isCh(ch())) throw new Error('a ${} right after attribute ' + an);
        while (i < toks.length && isCh(ch()) && /\s/.test(ch())) i++;
        if (ch() !== '=') { el.attrs.push({ name: an, value: null }); continue; }
        i++;
        while (i < toks.length && isCh(ch()) && /\s/.test(ch())) i++;
        const val = [];
        if (ch() === '"' || ch() === "'") {
          const q = ch(); i++;
          while (i < toks.length && ch() !== q) { val.push(ch()); i++; }
          i++;
        } else {
          while (i < toks.length && !(isCh(ch()) && /[\s>]/.test(ch()))) { val.push(ch()); i++; }
        }
        /* join chars into strings, keep holes */
        const vp = [];
        val.forEach((v) => { if (isCh(v)) { if (vp.length && typeof vp[vp.length - 1] === 'string') vp[vp.length - 1] += v; else vp.push(v); } else vp.push(v.e); });
        el.attrs.push({ name: an, value: vp });
      }
      const lname = name.toLowerCase();
      /* the parser's own fixes */
      if (lname === 'tr' && /^(table)$/i.test(top().tag)) { const tb = { tag: 'tbody', attrs: [], kids: [], implied: true }; top().kids.push(tb); stack.push(tb); }
      if (/^(tr|tbody|thead|tfoot)$/.test(lname) && top().implied && lname !== 'tr') stack.pop();
      if (lname === 'p' || /^(div|ul|ol|table|h\d|p|section|form)$/.test(lname)) {
        if (top().tag.toLowerCase() === 'p') { note(pos, '<' + name + '> inside <p> (the parser closes the p)'); }
      }
      top().kids.push(el);
      if (!VOID.has(lname) && !el.selfClose) stack.push(el);
      continue;
    }
    text.push(t); i++;
  }
  flushText();
  /* implied tbody closes with its table */
  while (stack.length > 1 && stack[stack.length - 1].implied) stack.pop();
  if (stack.length > 1) throw new Error('unclosed ' + stack.slice(1).map((x) => '<' + x.tag + '>').join(''));
  return root;
}

/* ── JSX out ── */
const RENAME = {
  class: 'className', for: 'htmlFor', tabindex: 'tabIndex', colspan: 'colSpan', rowspan: 'rowSpan', maxlength: 'maxLength',
  minlength: 'minLength', readonly: 'readOnly', autocomplete: 'autoComplete', autofocus: 'autoFocus', spellcheck: 'spellCheck',
  contenteditable: 'contentEditable', crossorigin: 'crossOrigin', allowfullscreen: 'allowFullScreen', frameborder: 'frameBorder',
  enctype: 'encType', novalidate: 'noValidate', datetime: 'dateTime', inputmode: 'inputMode', accesskey: 'accessKey',
  cellpadding: 'cellPadding', cellspacing: 'cellSpacing', srcdoc: 'srcDoc', enterkeyhint: 'enterKeyHint',
  'xlink:href': 'xlinkHref', 'xml:space': 'xmlSpace', 'xmlns:xlink': 'xmlnsXlink', viewbox: 'viewBox', referrerpolicy: 'referrerPolicy'
};
const EVENTS = { onclick: 'onClick', onchange: 'onChange', oninput: 'onInput', onkeydown: 'onKeyDown', onkeyup: 'onKeyUp', onkeypress: 'onKeyPress',
  onsubmit: 'onSubmit', onfocus: 'onFocus', onblur: 'onBlur', onmouseenter: 'onMouseEnter', onmouseleave: 'onMouseLeave', onmouseover: 'onMouseOver',
  onmouseout: 'onMouseOut', onmousedown: 'onMouseDown', onmouseup: 'onMouseUp', onmousemove: 'onMouseMove', ondragstart: 'onDragStart',
  ondragover: 'onDragOver', ondragleave: 'onDragLeave', ondragenter: 'onDragEnter', ondrop: 'onDrop', ondragend: 'onDragEnd',
  onerror: 'onError', onload: 'onLoad', onpaste: 'onPaste', onscroll: 'onScroll', ondblclick: 'onDoubleClick', oncontextmenu: 'onContextMenu',
  onpointerdown: 'onPointerDown', onpointermove: 'onPointerMove', onpointerup: 'onPointerUp', ontouchstart: 'onTouchStart', onwheel: 'onWheel',
  oncopy: 'onCopy', oncut: 'onCut', onselect: 'onSelect', oninvalid: 'onInvalid', onreset: 'onReset', ontoggle: 'onToggle' };
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const SVGTAGS = new Set(['svg', 'path', 'g', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'text', 'tspan', 'defs', 'lineargradient', 'radialgradient', 'stop', 'clippath', 'mask', 'use', 'symbol', 'pattern', 'filter', 'title', 'marker', 'image', 'foreignobject']);
function propName(tag, name) {
  const n = name.toLowerCase();
  if (RENAME[n]) return RENAME[n];
  if (n.startsWith('data-') || n.startsWith('aria-')) return n;
  if (SVGTAGS.has(tag.toLowerCase()) && n.includes('-')) return camel(n);
  if (n.includes('-')) return n;
  return name;
}
const jsStr = (s) => (s.includes("'") && !s.includes('"') ? JSON.stringify(s) : "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\u2028/g, '\\u2028') + "'");
const tmplStr = (parts, wrap = (c) => c) => {
  /* parts: strings and holes → a template literal (or one expression / one string) */
  if (parts.length === 1 && typeof parts[0] !== 'string') return wrap(textExpr(parts[0], 0), parts[0]);
  if (parts.every((p) => typeof p === 'string')) return jsStr(parts.join(''));
  return '`' + parts.map((p) => (typeof p === 'string' ? p.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') : '${' + textExpr(p, 0) + '}')).join('') + '`';
};

const STRINGY = /(^|\.)(\w*Id|id|ids?|name|\w*Name|email|slug|subject|title|label|key|type|role|status|view|tab|cat|kind|file|filter|folder|f|q|s|v|value|text|which|mode|field|action|page)$/;
function handler(tag, an, valueParts, pos) {
  /* the code with each ${} as a placeholder */
  const holes = [];
  let codeStr = '';
  valueParts.forEach((p) => { if (typeof p === 'string') codeStr += decode(p, pos); else { codeStr += '__HOLE' + holes.length + '__'; holes.push(p); } });
  codeStr = codeStr.trim();
  const wrapped = 'function __h__(){' + codeStr + '\n}';
  let hast;
  try { hast = parseAst(wrapped, { lang: 'js', sourceType: 'script' }); } catch (e) { note(pos, 'handler does not parse: ' + codeStr.slice(0, 80)); return '{(event) => { /* FIXME */ ' + codeStr + ' }}'; }
  const fn = hast.body[0];
  const reps = [];
  let usesE = false;
  (function walk(n, parent) {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach((c) => walk(c, parent)); return; }
    if (n.type === 'Literal' && typeof n.value === 'string' && /__HOLE\d+__/.test(n.value)) {
      const segs = n.value.split(/(__HOLE\d+__)/).filter((x) => x !== '');
      let out;
      if (segs.length === 1) {
        const h = holes[+segs[0].match(/\d+/)[0]];
        const inner = unwrapEsc(h);
        const c = code(inner);
        const src = SRC.slice(inner.start, inner.end);
        out = (isStrLit(inner) || inner.type === 'TemplateLiteral' || STRINGY.test(src)) ? c : 'String(' + c + ')';
      } else {
        out = '`' + segs.map((s) => { const m = s.match(/^__HOLE(\d+)__$/); return m ? '${' + code(unwrapEsc(holes[+m[1]])) + '}' : s.replace(/[`\\]/g, '\\$&').replace(/\$\{/g, '\\${'); }).join('') + '`';
      }
      reps.push([n.start, n.end, out]); return;
    }
    if (n.type === 'Identifier' && /^__HOLE\d+__$/.test(n.name)) {
      let h = unwrapEsc(holes[+n.name.match(/\d+/)[0]]);
      if (h.type === 'CallExpression' && h.callee.type === 'MemberExpression' && h.callee.object.name === 'JSON' && h.callee.property.name === 'stringify') h = h.arguments[0];
      reps.push([n.start, n.end, /^(Identifier|MemberExpression|Literal|CallExpression)$/.test(h.type) ? code(h) : '(' + code(h) + ')']); return;
    }
    if (n.type === 'ThisExpression') { reps.push([n.start, n.end, 'event.currentTarget']); usesE = true; return; }
    if (n.type === 'Identifier' && n.name === 'event' && !(parent && parent.type === 'MemberExpression' && parent.property === n && !parent.computed)) { usesE = true; return; }
    if (n.type === 'Identifier' && /^__HOLE/.test(n.name)) return;
    for (const k in n) if (k !== 'parent' && typeof n[k] === 'object') walk(n[k], n);
  })(fn.body, null);
  reps.sort((a, b) => b[0] - a[0]);
  let body = wrapped;
  for (const [s, e, r] of reps) body = body.slice(0, s) + r + body.slice(e);
  body = body.slice('function __h__(){'.length, body.length - 2).trim();
  if (/__HOLE/.test(body)) note(pos, 'handler hole left: ' + body.slice(0, 80));
  if (/getElementById|querySelector|innerHTML|\.remove\(\)|classList|\.style\./.test(body)) note(pos, 'handler touches the DOM: ' + body.slice(0, 100));
  const stmts = fn.body.body;
  const single = stmts.length === 1 && stmts[0].type === 'ExpressionStatement' && !/;\s*\S/.test(body.replace(/;\s*$/, ''));
  const prm = usesE ? '(event)' : '()';
  if (single) return '{' + prm + ' => ' + body.replace(/;\s*$/, '') + '}';
  return '{' + prm + ' => { ' + body + ' }}';
}

function styleProp(valueParts, pos) {
  const dynamic = valueParts.some((p) => typeof p !== 'string');
  if (!dynamic) {
    const css = decode(valueParts.join(''), pos);
    const out = [];
    css.split(/;(?![^(]*\))/).forEach((decl) => {
      const k0 = decl.indexOf(':'); if (k0 < 0) { if (decl.trim()) note(pos, 'style part without a colon: ' + decl); return; }
      let k = decl.slice(0, k0).trim(); const v = decl.slice(k0 + 1).trim();
      if (!k) return;
      if (/!important/.test(v)) note(pos, 'style with !important: ' + decl.trim());
      if (!k.startsWith('--')) { k = k.toLowerCase(); const vendor = /^-(webkit|moz|ms)-/.test(k); k = camel(k.replace(/^-/, '')); if (vendor && !k.startsWith('ms')) k = k.charAt(0).toUpperCase() + k.slice(1); }
      out.push((/^[a-zA-Z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ': ' + jsStr(v));
    });
    return '{{ ' + out.join(', ') + ' }}';
  }
  return '{css(' + tmplStr(valueParts.map((p) => (typeof p === 'string' ? decode(p, pos) : p))) + ')}';
}

/* one attribute → JSX prop source (or a [key, value] for a props object) */
function attrProp(el, a, pos, asObject) {
  const tag = el.tag.toLowerCase();
  const n = a.name.toLowerCase();
  let key, val;
  if (/^on/.test(n)) {
    if (!EVENTS[n]) note(pos, 'unknown event ' + n);
    key = EVENTS[n] || n;
    val = handler(tag, n, a.value || [''], pos);
    if (n === 'onchange' && tag === 'input') {
      /* a text field's change fires when it is left, not on every key as React's onChange */
      const ty = (el.attrs.find((x) => x.name && x.name.toLowerCase() === 'type') || {}).value;
      const tv = ty && ty.every((x) => typeof x === 'string') ? ty.join('').toLowerCase() : 'text';
      if (!/^(checkbox|radio|file|date|color|range|time|month|week|datetime-local)$/.test(tv)) { note(pos, 'onchange on a text field → native change (FIXME check)'); key = 'ref'; val = '{nativeChange(' + val.slice(1, -1) + ')}'; }
    }
    if (n === 'onchange' && tag === 'textarea') { note(pos, 'onchange on a textarea → native change'); key = 'ref'; val = '{nativeChange(' + val.slice(1, -1) + ')}'; }
  } else if (n === 'style') {
    key = 'style'; val = styleProp(a.value || [''], pos);
  } else {
    key = propName(el.tag, a.name);
    if (n === 'value' && (tag === 'input' || tag === 'textarea' || tag === 'select')) {
      const ty = (el.attrs.find((x) => x.name && x.name.toLowerCase() === 'type') || {}).value;
      const tv = ty && ty.every((x) => typeof x === 'string') ? ty.join('').toLowerCase() : '';
      if (!/^(checkbox|radio|button|submit|reset|hidden)$/.test(tv)) key = 'defaultValue';
    }
    if (n === 'checked') key = 'defaultChecked';
    if (a.value == null) val = (n === 'contenteditable' ? '"true"' : null);
    else {
      const parts = a.value.map((p) => (typeof p === 'string' ? decode(p, pos) : p));
      if (parts.length === 0) val = '""';
      else if (parts.every((p) => typeof p === 'string')) { const s = parts.join(''); val = /["\\{}\n]/.test(s) ? '{' + jsStr(s) + '}' : '"' + s + '"'; }
      else val = '{' + tmplStr(parts) + '}';
    }
    if (n === 'contenteditable') { /* React warns about children otherwise */ }
  }
  if (asObject) return [key, val == null ? 'true' : (val.startsWith('{') ? val.slice(1, -1) : val)];
  return val == null ? key : key + '=' + val;
}

/* an expression in the place of attributes: 'checked', cond ? 'x="1"' : '' … → a spread */
function spreadProp(el, expr, pos) {
  const asProps = (n) => {
    if (isStrLit(n) && n.value.trim() === '') return '{}';
    if (hasStr(n)) {
      let tree;
      try { tree = parse([{ s: '<x ' }, ...flatten(n), { s: ' />' }], pos); } catch (e) { return null; }
      const x = tree.kids.find((k) => k.tag === 'x');
      if (!x || x.attrs.some((a) => a.spread)) return null;
      return '{ ' + x.attrs.map((a) => { const [k, v] = attrProp({ ...el, attrs: el.attrs }, a, pos, true); return (/^[a-zA-Z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ': ' + v; }).join(', ') + ' }';
    }
    return null;
  };
  if (expr.type === 'ConditionalExpression') {
    const A = asProps(expr.consequent), B = asProps(expr.alternate);
    if (A && B) return '{...(' + code(expr.test) + ' ? ' + A + ' : ' + B + ')}';
  }
  if (expr.type === 'LogicalExpression' && expr.operator === '&&') {
    const A = asProps(expr.right);
    if (A) return '{...(' + code(expr.left) + ' ? ' + A + ' : {})}';
  }
  const D = asProps(expr);
  if (D) return '{...' + D + '}';
  note(pos, 'attributes from an expression: ' + SRC.slice(expr.start, expr.end).slice(0, 80) + ' (FIXME)');
  return '{...attrs(' + code(expr) + ')}';
}

/* a part shown as text (or an attribute value): esc() is dropped wherever the
   value comes from, and the entities of a literal are read as the parser did */
function textExpr(n, pos) {
  if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && /^(esc|escAttr)$/.test(n.callee.name) && n.arguments.length === 1) return code(n.arguments[0]);
  if (isRoot(n)) return code(n);
  if (isStrLit(n)) return jsStr(decode(n.value, pos));
  if (n.type === 'ParenthesizedExpression') return '(' + textExpr(n.expression, pos) + ')';
  if (n.type === 'ConditionalExpression') return code(n.test) + ' ? ' + textExpr(n.consequent, pos) + ' : ' + textExpr(n.alternate, pos);
  if (n.type === 'LogicalExpression') return textExpr(n.left, pos) + ' ' + n.operator + ' ' + textExpr(n.right, pos);
  if ((n.type === 'TemplateLiteral' || (isPlus(n) && hasStr(n))) && !containsRoot(n)) {
    const parts = flatten(n);
    if (parts.every((p) => p.s != null)) return jsStr(decode(parts.map((p) => p.s).join(''), pos));
    return '`' + parts.map((p) => (p.s != null ? decode(p.s, pos).replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') : '${' + textExpr(p.e, pos) + '}')).join('') + '`';
  }
  return code(n);
}

/* what a ${} in text gives: markup (another template, a *HTML() call, an icon) or text */
function holeChild(h, pos) {
  const inner = unwrapEsc(h);
  if (inner !== h) return '{' + code(inner) + '}';
  const c = textExpr(h, pos);
  const src = SRC.slice(h.start, h.end);
  const looksMarkup = containsRoot(h) || /HTML\s*\(|Icon\s*\(|^ds\w*\(|SVG\(|Html\b|html\b|Badge|Chip|Pill|Row|Rows|Btn|Button|Cards|Bar|Svg|Pager|Panel|Section|Field|Toggle|Select|Input|Block|Banner|Card|List|Tabs|Grid|Body|Foot|Head|Chrome|Menu/.test(src);
  if (!looksMarkup) note(pos, 'raw ${' + src.slice(0, 60) + '} in text: shown as text (check it is not markup)');
  return '{' + c + '}';
}

const BLOCK = new Set(['div', 'p', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th',
  'section', 'header', 'footer', 'nav', 'aside', 'main', 'form', 'hr', 'pre', 'blockquote', 'dl', 'dt', 'dd', 'figure', 'article', 'details',
  'summary', 'fieldset', 'legend', 'option', 'optgroup', 'colgroup', 'caption', 'br']);
const isBlock = (k) => !k || (k.tag && BLOCK.has(k.tag.toLowerCase()));
let DEPTH = 0;
/* the children as a list of JSX pieces; a piece of whitespace is ' ' */
function kidPieces(el, pos, depth, pre, rootTree) {
  /* KEEP_WS=1: every piece of text exactly as it was, so the element's innerHTML is the same */
  if (process.env.KEEP_WS) pre = true;
  const out = [];
  const ks = el.kids;
  ks.forEach((k, idx) => {
    if (k.text != null) {
      let t = decode(k.text.replace(/\r\n/g, '\n'), pos);
      if (!pre) t = t.replace(/[ \t\n\r\f]+/g, ' ');
      if (t === '') return;
      if (t === ' ') {
        /* between two blocks (or a block and the edge) a space does nothing */
        if (isBlock(ks[idx - 1]) && isBlock(ks[idx + 1])) return;
        out.push({ ws: true }); return;
      }
      if (pre) { out.push({ code: '{' + jsStr(t) + '}' }); return; }
      const lead = t.startsWith(' '), trail = t.endsWith(' ');
      const mid = t.slice(lead ? 1 : 0, trail ? -1 : undefined);
      if (lead && !(isBlock(ks[idx - 1]) && idx === 0)) out.push({ ws: true });
      if (mid) out.push({ text: mid });
      if (trail && !(isBlock(ks[idx + 1]) && idx === ks.length - 1)) out.push({ ws: true });
      return;
    }
    if (k.hole) { const d = DEPTH; DEPTH = depth + 1; out.push({ code: holeChild(k.hole, pos) }); DEPTH = d; return; }
    out.push({ code: emitEl(k, pos, depth + 1), block: isBlock(k) });
  });
  /* edges of the element: whitespace there is dropped by the browser in a block, kept in JSX as nothing */
  /* (a string's own edges: its space is kept next to inline content, it may be put inline) */
  while (out.length && out[0].ws && !(rootTree && out[1] && !out[1].block)) out.shift();
  while (out.length && out[out.length - 1].ws && !(rootTree && out[out.length - 2] && !out[out.length - 2].block)) out.pop();
  return out;
}
const safeText = (t) => (/[{}<>&]/.test(t) || /^\s|\s$/.test(t) ? '{' + jsStr(t) + '}' : t);
function joinPieces(pieces, depth) {
  /* one line when it is short and nothing in it spans lines */
  const one = pieces.map((p) => (p.ws ? ' ' : p.text != null ? safeText(p.text) : p.code));
  const flat = one.join('');
  if (!flat.includes('\n') && flat.length + depth * 2 < 120 && !pieces.some((p) => p.block)) return { inline: true, s: flat };
  const ind = '  '.repeat(depth + 1);
  const lines = [];
  pieces.forEach((p, i) => {
    if (p.ws) { lines.push("{' '}"); return; }
    if (p.text != null) {
      /* text next to a space piece keeps it through the {' '} line */
      lines.push(/^[ ]|[ ]$/.test(p.text) ? '{' + jsStr(p.text) + '}' : safeText(p.text)); return;
    }
    lines.push(p.code);
  });
  return { inline: false, s: '\n' + lines.map((l) => ind + l).join('\n') + '\n' + '  '.repeat(depth) };
}
function emitEl(el, pos, depth) {
  const tag = el.tag;
  const lt = tag.toLowerCase();
  const attrs = el.attrs.map((a) => (a.spread ? spreadProp(el, a.spread, pos) : attrProp(el, a, pos)));
  if (el.attrs.some((a) => a.name && a.name.toLowerCase() === 'contenteditable')) attrs.push('suppressContentEditableWarning');
  const open = '<' + tag + (attrs.length ? ' ' + attrs.join(' ') : '');
  if (lt === 'textarea') {
    const txt = el.kids.map((k) => (k.text != null ? jsStr(decode(k.text.replace(/^\r?\n/, ''), pos)) : textExpr(k.hole, pos))).join(' + ');
    return open + (txt ? ' defaultValue={' + txt + '}' : '') + ' />';
  }
  if (VOID.has(lt)) return open + ' />';
  const pieces = kidPieces(el, pos, depth, lt === 'pre');
  if (!pieces.length) return open + '></' + tag + '>';
  const j = joinPieces(pieces, depth);
  return open + '>' + j.s + '</' + tag + '>';
}

function convert(n) {
  const parts = flatten(n);
  let tree;
  try { tree = parse(parts, n.start); } catch (e) {
    note(n.start, 'not converted (' + e.message + ') (FIXME)');
    return '/* FIXME markup */ ' + rewriteParts(n);
  }
  let depth = DEPTH;
  if (!depth) { const ls = SRC.lastIndexOf('\n', n.start - 1) + 1; depth = Math.floor(SRC.slice(ls).match(/^ */)[0].length / 2); }
  const pieces = kidPieces(tree, n.start, depth, false, true);
  if (pieces.length === 1 && pieces[0].code && !pieces[0].code.startsWith('{')) return pieces[0].code;
  if (pieces.length === 0) return "''";
  if (pieces.length === 1 && pieces[0].text != null) return jsStr(pieces[0].text);
  const j = joinPieces(pieces, depth);
  return '<>' + j.s + '</>';
}
/* a string we could not convert: its holes still have their markup converted */
function rewriteParts(n) {
  if (isPlus(n)) return code(n.left) + ' + ' + code(n.right);
  return rewriteInner(n);
}
function rewriteInner(n) {
  const inner = [];
  (function find(m) { for (const c of kids(m)) { if (isRoot(c) || isJoin(c)) inner.push(c); else find(c); } })(n);
  inner.sort((a, b) => a.start - b.start);
  let out = '', at = n.start;
  for (const c of inner) { out += SRC.slice(at, c.start) + code(c); at = c.end; }
  return out + SRC.slice(at, n.end);
}

ast.start = 0; ast.end = SRC.length;
const out = rewrite(ast);
fs.writeFileSync(outFile, out);
console.log(notes.length + ' notes');
console.log(notes.join('\n'));

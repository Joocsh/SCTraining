/* ══════════════════════════════════════════════════════════
   Qualia: HTML strings → JSX (development only).
     node dev/convert/qualia.mjs <in.js> <out.jsx> [--skip=name,name]
   Used once to write the first version of the Qualia test drive's React
   source (src/pages/user/testdrives/qualia/); the files it wrote were then
   finished by hand and are the source of truth.

   The plain scripts built every screen as a string (template literals and
   '+' chains) and put it in with innerHTML. This reads each such string with
   the rules of the HTML parser, the pieces of code inside it (${…}) kept in
   place, and writes the same tree as JSX:
     - text holes: esc(x) becomes {x}; anything else goes through R(), which
       shows a JSX value as it is and reads a string as HTML (as innerHTML did);
     - attribute holes stay in a template string; escAttr(x) becomes x and a raw
       value goes through A() (which reads its entities, as the parser did);
     - attribute fragments added by a condition (… ${on ? 'disabled' : ''} …)
       become a spread of the same attributes;
     - inline handlers (onclick="f('${id}')") become functions with the same
       code, the values of the holes put in their place;
     - list.map(…).join('') becomes J(list.map(…)), which keeps the parts;
     - white space between tags stays as one space ({' '}), as the parser kept it.
   What it cannot write (a hole in a tag name, a handler built as a string, a tag
   opened in one string and closed in another) is reported with its line.
   ══════════════════════════════════════════════════════════ */
import fs from 'node:fs';
import { parseAst } from 'rolldown/parseAst';

const [IN, OUT, ...opts] = process.argv.slice(2);
const SKIP = new Set((opts.find((o) => o.startsWith('--skip=')) || '--skip=').slice(7).split(',').filter(Boolean));
const src = fs.readFileSync(IN, 'utf8').replace(/\r\n/g, '\n');
const ast = parseAst(src);
const problems = [];
const lineOf = (pos) => src.slice(0, pos).split('\n').length;
const report = (node, msg) => problems.push('line ' + lineOf(node.start) + ': ' + msg + ' :: ' + src.slice(node.start, Math.min(node.end, node.start + 90)).replace(/\s+/g, ' '));

/* ---------- entities ---------- */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', mdash: '—', ndash: '–', times: '×', rarr: '→', larr: '←',
  hellip: '…', raquo: '»', laquo: '«', bull: '•', minus: '−', sect: '§', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', rsaquo: '›', lsaquo: '‹',
  copy: '©', reg: '®', trade: '™', deg: '°', uarr: '↑', darr: '↓', harr: '↔', check: '✓', cross: '✗', para: '¶', plusmn: '±', frac12: '½', hearts: '♥', star: '☆', starf: '★', le: '≤', ge: '≥', ne: '≠' };
function decode(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (m, e) => {
    if (e[0] === '#') { const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return String.fromCodePoint(n); }
    if (ENT[e] !== undefined) return ENT[e];
    if (ENT[e.toLowerCase()] !== undefined) return ENT[e.toLowerCase()];
    problems.push('unknown entity ' + m);
    return m;
  });
}

/* ---------- AST helpers ---------- */
const S = (n) => src.slice(n.start, n.end);
function kids(n) {
  const out = [];
  for (const k in n) {
    if (k === 'type' || k === 'start' || k === 'end' || k === 'range' || k === 'loc') continue;
    const v = n[k];
    if (Array.isArray(v)) v.forEach((x) => { if (x && typeof x.type === 'string') out.push(x); });
    else if (v && typeof v.type === 'string') out.push(v);
  }
  return out.sort((a, b) => a.start - b.start);
}
const unparen = (n) => { while (n && n.type === 'ParenthesizedExpression') n = n.expression; return n; };
const isStr = (n) => n && n.type === 'Literal' && typeof n.value === 'string';
const isTpl = (n) => n && n.type === 'TemplateLiteral';
const calleeName = (n) => {
  n = unparen(n);
  if (!n || n.type !== 'CallExpression') return null;
  const c = n.callee;
  if (c.type === 'Identifier') return c.name;
  if (c.type === 'MemberExpression' && !c.computed) return (c.object.type === 'Identifier' ? c.object.name + '.' : '') + c.property.name;
  return null;
};
const HTMLFN = /(HTML|Html|SVG|Svg)$/;
const isHtmlCall = (n) => { const c = calleeName(n); return !!c && HTMLFN.test(c.split('.').pop()) && !/^(esc|escAttr)$/.test(c); };
/* names known (per function) to hold markup */
let htmlVars = new Set();
function stringy(n) {
  n = unparen(n);
  if (!n) return false;
  if (isStr(n) || isTpl(n)) return true;
  if (n.type === 'BinaryExpression' && n.operator === '+') return stringy(n.left) || stringy(n.right) || htmlTyped(n.left) || htmlTyped(n.right);
  return false;
}
function htmlTyped(n) { n = unparen(n); return !!n && (isHtmlCall(n) || (n.type === 'Identifier' && htmlVars.has(n.name))); }
/* the pieces of a string expression: text and holes */
function flatten(n, out = []) {
  n = unparen(n);
  if (isStr(n)) { out.push({ t: 'text', s: n.value, at: n }); return out; }
  if (isTpl(n)) {
    n.quasis.forEach((q, i) => {
      if (q.value.cooked) out.push({ t: 'text', s: q.value.cooked, at: q });
      if (i < n.expressions.length) out.push({ t: 'hole', e: n.expressions[i] });
    });
    return out;
  }
  if (n.type === 'BinaryExpression' && n.operator === '+' && (stringy(n.left) || stringy(n.right) || htmlTyped(n.left) || htmlTyped(n.right))) {
    /* only a chain that is already a string concatenates: (x + 1) stays one hole */
    const leftStr = stringy(n.left) || htmlTyped(n.left);
    if (leftStr || stringy(n.right) || htmlTyped(n.right)) {
      if (unparen(n.left).type === 'BinaryExpression' && !leftStr) out.push({ t: 'hole', e: n.left });
      else flatten(n.left, out);
      if (unparen(n.right).type === 'BinaryExpression' && unparen(n.right).operator === '+' && n.right.type === 'ParenthesizedExpression' && !stringy(n.right)) out.push({ t: 'hole', e: n.right });
      else flatten(n.right, out);
      return out;
    }
  }
  out.push({ t: 'hole', e: n });
  return out;
}
const MARK = /<\/?[a-zA-Z]|<!--/;
function markup(n) {
  if (!stringy(n) && !htmlTyped(n)) return false;
  const segs = flatten(n);
  if (segs.some((s) => s.t === 'text' && MARK.test(s.s))) return true;
  /* a '+' chain of markup values (head + body) */
  const un = unparen(n);
  return un.type === 'BinaryExpression' && segs.some((s) => s.t === 'hole' && htmlTyped(s.e));
}

/* ---------- the HTML reader ---------- */
const SVG = new Set(['svg', 'path', 'line', 'circle', 'rect', 'polyline', 'polygon', 'ellipse', 'g', 'text', 'tspan', 'defs', 'linearGradient', 'radialGradient', 'stop', 'clipPath', 'use']);
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const BLOCKS_P = new Set(['address', 'article', 'aside', 'blockquote', 'div', 'dl', 'fieldset', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hr', 'main', 'nav', 'ol', 'p', 'pre', 'section', 'table', 'ul']);
function readHtml(segs, node) {
  const root = { tag: '#frag', attrs: [], kids: [] };
  const stack = [root];
  const top = () => stack[stack.length - 1];
  let state = 'data', buf = '', el = null, attr = null, quote = null, nl = false;
  const flushText = () => { if (buf) { top().kids.push({ text: buf }); buf = ''; } };
  const open = (tag) => {
    const t = top().tag;
    if (t === 'p' && BLOCKS_P.has(tag)) { report(node, 'implicit </p> before <' + tag + '>'); stack.pop(); }
    if ((t === 'li' && tag === 'li') || (t === 'option' && tag === 'option') || ((t === 'td' || t === 'th') && /^(td|th|tr)$/.test(tag)) || (t === 'tr' && tag === 'tr')) { report(node, 'implicit close of <' + t + '>'); stack.pop(); }
    el = { tag, attrs: [], kids: [] };
  };
  const finishOpen = (self) => {
    const inSvg = stack.some((x) => x.tag === 'svg') || SVG.has(el.tag);
    top().kids.push(el);
    if (self && !VOID.has(el.tag) && !inSvg) report(node, '<' + el.tag + '/> is an open tag in HTML');
    if (!VOID.has(el.tag) && !(self && inSvg)) stack.push(el);
    el = null; state = 'data';
  };
  const close = (tag) => {
    let i = stack.length - 1;
    while (i > 0 && stack[i].tag.toLowerCase() !== tag.toLowerCase()) i--;
    if (i === 0) { report(node, 'stray </' + tag + '>'); return; }
    for (let j = stack.length - 1; j > i; j--) report(node, 'implicit close of <' + stack[j].tag + '> by </' + tag + '>');
    stack.length = i;
  };
  for (const seg of segs) {
    if (seg.t === 'hole') {
      if (state === 'data') { flushText(); top().kids.push({ hole: seg.e }); }
      else if (state === 'tag') el.attrs.push({ spread: seg.e });
      else if (state === 'value' || state === 'unq') attr.parts.push({ hole: seg.e });
      else if (state === 'vstart') { attr.parts.push({ hole: seg.e }); state = 'unq'; }
      else if (state === 'comment') { /* dropped */ }
      else { report(node, 'a hole in ' + state); }
      continue;
    }
    const s = seg.s;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (state === 'data') {
        if (c === '<') {
          const rest = s.slice(i);
          let m;
          if (rest.startsWith('<!--')) { flushText(); state = 'comment'; i += 3; continue; }
          if ((m = rest.match(/^<\/([a-zA-Z][\w:-]*)\s*>/))) { flushText(); close(m[1]); i += m[0].length - 1; continue; }
          if ((m = rest.match(/^<([a-zA-Z][\w:-]*)/))) { flushText(); open(m[1]); state = 'tag'; i += m[0].length - 1; continue; }
          if (/^<\/?$/.test(rest)) { report(node, 'tag split by a hole'); }
        }
        buf += c;
      } else if (state === 'comment') {
        if (s.startsWith('-->', i)) { state = 'data'; i += 2; }
      } else if (state === 'tag') {
        if (/\s/.test(c)) continue;
        if (c === '>') { finishOpen(false); continue; }
        if (c === '/' && s[i + 1] === '>') { i++; finishOpen(true); continue; }
        attr = { name: c, parts: null }; state = 'name';
      } else if (state === 'name') {
        if (c === '=') { attr.parts = []; state = 'vstart'; continue; }
        if (/\s/.test(c)) { state = 'aftername'; continue; }
        if (c === '>') { el.attrs.push(attr); finishOpen(false); continue; }
        if (c === '/' && s[i + 1] === '>') { el.attrs.push(attr); i++; finishOpen(true); continue; }
        attr.name += c;
      } else if (state === 'aftername') {
        if (/\s/.test(c)) continue;
        if (c === '=') { attr.parts = []; state = 'vstart'; continue; }
        el.attrs.push(attr); state = 'tag'; i--;
      } else if (state === 'vstart') {
        if (/\s/.test(c)) continue;
        if (c === '"' || c === "'") { quote = c; state = 'value'; continue; }
        attr.parts.push({ text: c }); state = 'unq';
      } else if (state === 'value') {
        if (c === quote) { el.attrs.push(attr); attr = null; state = 'tag'; continue; }
        const last = attr.parts[attr.parts.length - 1];
        if (last && last.text !== undefined) last.text += c; else attr.parts.push({ text: c });
      } else if (state === 'unq') {
        if (/\s/.test(c) || c === '>') { el.attrs.push(attr); attr = null; state = 'tag'; i--; continue; }
        const last = attr.parts[attr.parts.length - 1];
        if (last && last.text !== undefined) last.text += c; else attr.parts.push({ text: c });
      }
    }
  }
  if (state === 'unq') { el.attrs.push(attr); state = 'tag'; }
  if (state !== 'data') report(node, 'string ends inside a tag (' + state + ')');
  flushText();
  if (stack.length > 1) report(node, 'unclosed <' + stack.slice(1).map((x) => x.tag).join('>, <') + '>');
  void nl;
  return root;
}
/* reads attribute text (a fragment like ' type="x" disabled') into attrs */
function readAttrs(segs, node) {
  const fake = [{ t: 'text', s: '<x ' }, ...segs, { t: 'text', s: '></x>' }];
  const r = readHtml(fake, node);
  const el = r.kids.find((k) => k.tag === 'x');
  return el ? el.attrs : [];
}

/* ---------- JSX writing ---------- */
const RENAME = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', colspan: 'colSpan', rowspan: 'rowSpan', maxlength: 'maxLength',
  readonly: 'readOnly', autocomplete: 'autoComplete', spellcheck: 'spellCheck', contenteditable: 'contentEditable', srcdoc: 'srcDoc',
  cellpadding: 'cellPadding', cellspacing: 'cellSpacing', frameborder: 'frameBorder', allowfullscreen: 'allowFullScreen', enterkeyhint: 'enterKeyHint',
  inputmode: 'inputMode', 'accept-charset': 'acceptCharset', 'http-equiv': 'httpEquiv', novalidate: 'noValidate', 'xlink:href': 'xlinkHref' };
const BOOL = new Set(['hidden', 'disabled', 'multiple', 'required', 'readonly', 'checked', 'selected', 'open', 'novalidate']);
const EVENTS = { onclick: 'onClick', oninput: 'onInput', onkeydown: 'onKeyDown', onkeyup: 'onKeyUp', onkeypress: 'onKeyPress', onsubmit: 'onSubmit',
  onfocus: 'onFocus', onblur: 'onBlur', onmouseenter: 'onMouseEnter', onmouseleave: 'onMouseLeave', onmousedown: 'onMouseDown', onmouseover: 'onMouseOver',
  ondragstart: 'onDragStart', ondragover: 'onDragOver', ondrop: 'onDrop', ondragend: 'onDragEnd', ondragleave: 'onDragLeave', ondblclick: 'onDoubleClick' };
const camel = (s) => s.replace(/[-:]([a-z])/g, (_, c) => c.toUpperCase());
const jstr = (s) => JSON.stringify(s);
const tplText = (s) => s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');

/* esc(x) / escAttr(x) → x */
function unEsc(e) {
  e = unparen(e);
  const c = calleeName(e);
  if (c && /^(esc|escAttr|SimEngine\.esc|SimEngine\.escAttr)$/.test(c) && e.arguments.length === 1) return e.arguments[0];
  return null;
}
const simpleCond = (e) => { e = unparen(e); return (e.type === 'ConditionalExpression' && [e.consequent, e.alternate].every((b) => (isStr(unparen(b)) && !/&/.test(unparen(b).value)) || simpleCond(b))) || (isStr(e) && !/&/.test(e.value)); };
const numeric = (e) => { e = unparen(e); return (e.type === 'Literal' && typeof e.value === 'number') || (e.type === 'BinaryExpression' && /^[-*/%]$/.test(e.operator)) || (e.type === 'UpdateExpression'); };

/* an attribute value (text and holes) as a JS string expression */
function attrValueExpr(parts) {
  if (parts.every((p) => p.text !== undefined)) return { lit: decode(parts.map((p) => p.text).join('')) };
  if (parts.length === 1 && parts[0].hole) return { expr: attrHole(parts[0].hole) };
  return { expr: '`' + parts.map((p) => (p.text !== undefined ? tplText(decode(p.text)) : '${' + attrHole(p.hole) + '}')).join('') + '`' };
}
function attrHole(e) {
  const u = unEsc(e);
  if (u) return rewrite(u);
  if (simpleCond(e) || numeric(e)) return rewrite(e);
  return 'A(' + rewrite(e) + ')';
}

/* an inline handler's code, the holes put in place */
function handlerCode(parts, node) {
  const marks = [];
  let code = parts.map((p) => { if (p.text !== undefined) return decode(p.text); marks.push(p.hole); return '\u0001' + (marks.length - 1) + '\u0001'; }).join('');
  /* string literals that hold a hole become template literals */
  let out = '', i = 0;
  while (i < code.length) {
    const c = code[i];
    if (c === "'" || c === '"' || c === '`') {
      let j = i + 1, body = '';
      while (j < code.length && code[j] !== c) { if (code[j] === '\\') { body += code[j] + code[j + 1]; j += 2; continue; } body += code[j]; j++; }
      if (/\u0001\d+\u0001/.test(body)) {
        const only = body.match(/^\u0001(\d+)\u0001$/);
        if (only) out += 'String(' + holeCode(marks[+only[1]]) + ')';
        else out += '`' + body.replace(/`/g, '\\`').replace(/\u0001(\d+)\u0001/g, (m, k) => '${' + holeCode(marks[+k]) + '}') + '`';
      } else out += c + body + c;
      i = j + 1;
      continue;
    }
    if (c === '\u0001') { const m = code.slice(i).match(/^\u0001(\d+)\u0001/); const h = marks[+m[1]]; if (!numeric(h)) report(node, 'handler code from a hole (a number?): ' + S(h)); out += '(' + holeCode(h) + ')'; i += m[0].length; continue; }
    out += c; i++;
  }
  out = out.replace(/(^|[^.\w$])this\b/g, '$1event.currentTarget').replace(/return false;?\s*$/, 'event.preventDefault();').trim();
  return out;
}
const holeCode = (e) => rewrite(unEsc(e) || e);

function propsOf(el, node, inSvg) {
  const out = [];
  const tag = el.tag.toLowerCase();
  for (const a of el.attrs) {
    if (a.spread) { out.push(spreadOf(a.spread, el, node, inSvg)); continue; }
    out.push(...attrProp(a.name, a.parts, tag, node, inSvg, false));
  }
  return out;
}
/* one attribute as JSX props (or, with asObj, as object entries) */
function attrProp(rawName, parts, tag, node, inSvg, asObj) {
  const name = rawName.toLowerCase();
  const kv = (k, v) => (asObj ? [(/^[a-zA-Z_$][\w$]*$/.test(k) ? k : jstr(k)) + ': ' + v] : [k + '=' + (v.startsWith('"') && !/[\\&{}]/.test(v) ? v : '{' + v + '}')]);
  if (/^on/.test(name)) {
    const code = handlerCode(parts || [{ text: '' }], node);
    const fn = (/\bevent\b/.test(code) ? '(event) => ' : '() => ') + '{ ' + code + (code.endsWith(';') || code.endsWith('}') ? '' : ';') + ' }';
    if (name === 'onchange') return asObj ? ['ref: on("change", ' + fn + ')'] : ['ref={on(\'change\', ' + fn + ')}'];
    const ev = EVENTS[name];
    if (!ev) { report(node, 'no React event for ' + name); return []; }
    return kv(ev, fn);
  }
  if (parts === null) {
    if (name === 'checked') return kv('defaultChecked', 'true').map((x) => (asObj ? x : 'defaultChecked'));
    /* the browser's own autofocus, as for markup put in with innerHTML (React's autoFocus would focus on every mount) */
    if (name === 'autofocus') return asObj ? ['autofocus: ""'] : ['autofocus=""'];
    const k = RENAME[name] || name;
    return asObj ? [k + ': true'] : [k];
  }
  const v = attrValueExpr(parts);
  const val = v.lit !== undefined ? jstr(v.lit) : v.expr;
  if (name === 'style') {
    if (v.lit !== undefined) return kv('style', styleObj(v.lit));
    return kv('style', 'S(' + v.expr + ')');
  }
  if (BOOL.has(name) && !inSvg) {
    if (name === 'checked') return kv('defaultChecked', 'true');
    if (name === 'selected') return kv('selected', 'true');
    return kv(RENAME[name] || name, 'true');
  }
  if (name === 'value' && (tag === 'input' || tag === 'textarea')) return kv('defaultValue', val);
  if (name === 'value' && tag === 'select') report(node, 'value on a select');
  let k = RENAME[name] || (name.startsWith('data-') || name.startsWith('aria-') ? name : inSvg && /[-:]/.test(name) ? camel(name) : rawName);
  if (inSvg && name === 'class') k = 'className';
  return kv(k, val);
}
function styleObj(css) {
  const out = [];
  css.split(/;(?![^(]*\))/).forEach((d) => {
    const i = d.indexOf(':'); if (i < 0) return;
    let k = d.slice(0, i).trim(); const v = d.slice(i + 1).trim();
    if (!k) return;
    if (/!important/.test(v)) problems.push('!important in style: ' + css);
    if (!k.startsWith('--')) { k = k.toLowerCase(); k = k.startsWith('-ms-') ? camel(k.slice(1)) : camel(k.replace(/^-/, '')); if (/^-(webkit|moz)-/.test(d.trim())) k = k.charAt(0).toUpperCase() + k.slice(1); }
    out.push((/^[a-zA-Z_$][\w$]*$/.test(k) ? k : jstr(k)) + ': ' + jstr(v));
  });
  return '{ ' + out.join(', ') + ' }';
}
/* attributes added by a hole: ${on ? 'disabled' : ''} → {...(on ? { disabled: true } : {})} */
function spreadOf(e, el, node, inSvg) {
  return '{...' + attrObj(e, el, node, inSvg) + '}';
}
function attrObj(e, el, node, inSvg) {
  e = unparen(e);
  if (e.type === 'ConditionalExpression') return '(' + rewrite(e.test) + ' ? ' + attrObj(e.consequent, el, node, inSvg) + ' : ' + attrObj(e.alternate, el, node, inSvg) + ')';
  if (e.type === 'LogicalExpression' && e.operator === '&&') return '(' + rewrite(e.left) + ' && ' + attrObj(e.right, el, node, inSvg) + ')';
  if (stringy(e)) {
    const attrs = readAttrs(flatten(e), node);
    const entries = [];
    for (const a of attrs) {
      if (a.spread) { report(node, 'nested attribute hole'); continue; }
      entries.push(...attrProp(a.name, a.parts, el.tag.toLowerCase(), node, inSvg, true));
    }
    return '{ ' + entries.join(', ') + ' }';
  }
  report(node, 'attributes from a value: ' + S(e));
  return 'ATTRS(' + rewrite(e) + ')';
}

const TABLEISH = new Set(['table', 'thead', 'tbody', 'tfoot', 'tr', 'colgroup', 'select', 'datalist', 'optgroup']);
function emitKids(el, node, inSvg, depth) {
  const tag = el.tag.toLowerCase();
  let kidsList = el.kids;
  /* the parser puts the rows of a table in a <tbody> */
  if (tag === 'table' && kidsList.some((k) => k.tag && k.tag.toLowerCase() === 'tr')) {
    const out = []; let body = null;
    for (const k of kidsList) {
      if (k.tag && k.tag.toLowerCase() === 'tr') { if (!body) { body = { tag: 'tbody', attrs: [], kids: [] }; out.push(body); } body.kids.push(k); }
      else if (body && (k.text !== undefined && !k.text.trim())) body.kids.push(k);
      else { if (k.tag && /^(tbody|thead|tfoot)$/i.test(k.tag)) body = null; out.push(k); }
    }
    kidsList = out;
  }
  const pad = '  '.repeat(depth + 1);
  let out = '';
  kidsList.forEach((k, idx) => {
    if (k.text !== undefined) {
      if (tag === 'textarea') return;
      const raw = k.text;
      if (!raw.trim()) {
        if (TABLEISH.has(tag)) return;
        out += "{' '}" + (/\n/.test(raw) ? '\n' + pad : '');
        return;
      }
      const lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
      const core = decode(raw.trim().replace(/[\t\n\r\f ]+/g, ' '));
      /* a space on the same line stays in the text (JSX drops only white space with a line break) */
      const nlL = /\n/.test(lead), nlT = /\n/.test(trail);
      const t = (lead && !nlL ? ' ' : '') + core + (trail && !nlT ? ' ' : '');
      if (nlL) out += "{' '}\n" + pad;
      out += /^[^{}<>&]*$/.test(t) && !/^ +$/.test(t) ? t : '{' + jstr(t) + '}';
      if (nlT) out += "{' '}\n" + pad;
      void idx;
      return;
    }
    if (k.hole) { if (tag === 'textarea') return; out += '{' + childExpr(k.hole, node) + '}'; return; }
    out += emitEl(k, node, inSvg, depth + 1);
  });
  return out;
}
function emitEl(el, node, inSvgParent, depth) {
  const tag = el.tag;
  const lt = tag.toLowerCase();
  const inSvg = inSvgParent || SVG.has(tag);
  const name = inSvg ? tag : lt;
  const props = propsOf(el, node, inSvg);
  if (lt === 'textarea') {
    const k = el.kids;
    if (k.length) {
      const parts = k.map((x) => (x.text !== undefined ? { text: x.text.replace(/^\n/, '') } : { hole: x.hole }));
      const v = parts.every((p) => p.text !== undefined) ? jstr(decode(parts.map((p) => p.text).join(''))) : '`' + parts.map((p) => (p.text !== undefined ? tplText(decode(p.text)) : '${' + textHole(p.hole) + '}')).join('') + '`';
      if (v !== '""') props.push('defaultValue={' + v + '}');
    }
  }
  const open = '<' + name + (props.length ? ' ' + props.join(' ') : '');
  if (VOID.has(lt)) return open + ' />';
  const body = lt === 'textarea' ? '' : emitKids(el, node, inSvg, depth);
  if (!body && inSvg) return open + ' />';
  return open + '>' + body + '</' + name + '>';
}
/* a hole in a <textarea>: its text, as a string */
function textHole(e) { const u = unEsc(e); return u ? rewrite(u) : 'A(' + rewrite(e) + ')'; }

/* markup expression → one JSX expression */
function toJsx(n) {
  const segs = flatten(n);
  const tree = readHtml(segs, n);
  const kidsList = tree.kids;
  const solid = kidsList.filter((k) => !(k.text !== undefined && !k.text.trim()));
  if (solid.length === 1 && solid[0].tag && kidsList.length === 1) return emitEl(solid[0], n, false, 0);
  return '<>' + emitKids({ tag: '#frag', kids: kidsList }, n, false, 0) + '</>';
}

/* a value shown as content: ${x} in a template */
function childExpr(e, node) {
  e = unparen(e);
  const u = unEsc(e);
  if (u) return rewrite(u);
  if (isStr(e) && !MARK.test(e.value)) return jstr(decode(e.value));
  if (stringy(e) || htmlTyped(e) && unparen(e).type === 'BinaryExpression') return toJsx(e);
  if (e.type === 'ConditionalExpression') return rewrite(e.test) + ' ? ' + wrapP(childExpr(e.consequent, node)) + ' : ' + wrapP(childExpr(e.alternate, node));
  if (e.type === 'LogicalExpression' && e.operator === '&&') return rewrite(e.left) + ' && ' + wrapP(childExpr(e.right, node));
  if (e.type === 'LogicalExpression' && e.operator === '||') return wrapP(childExpr(e.left, node)) + ' || ' + wrapP(childExpr(e.right, node));
  if (isHtmlCall(e)) return rewrite(e);
  if (e.type === 'Identifier' && htmlVars.has(e.name)) return rewrite(e);
  if (e.type === 'Literal' && typeof e.value === 'number') return S(e);
  return 'R(' + rewrite(e) + ')';
}
const wrapP = (s) => (/^[\w$.]+$|^<[\s\S]*>$|^R\([\s\S]*\)$|^'[^']*'$|^"[^"]*"$/.test(s) ? s : '(' + s + ')');

/* ---------- the program ---------- */
const sinks = /^(simToast|SimEngine\.toast|alert|console\.\w+|qzCsvCell|encodeURIComponent)$/;
function rewrite(n, parent) {
  if (!n) return '';
  /* functions and constants left as they are (documents rendered as HTML files) */
  if ((n.type === 'FunctionDeclaration' && n.id && SKIP.has(n.id.name)) || (n.type === 'VariableDeclarator' && n.id.name && SKIP.has(n.id.name))) return S(n);
  if (n.type === 'Function' || n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression') {
    const saved = htmlVars; htmlVars = new Set(saved); collectHtmlVars(n.body); const r = generic(n); htmlVars = saved; return r;
  }
  if ((stringy(n) || htmlTyped(n)) && markup(n)) {
    if (parent && parent.type === 'CallExpression' && sinks.test(calleeName(parent) || '')) return generic(n);
    if (parent && !/^(ReturnStatement|VariableDeclarator|ConditionalExpression|LogicalExpression|ArrowFunctionExpression|Property|ArrayExpression|ParenthesizedExpression)$/.test(parent.type) && !(parent.type === 'AssignmentExpression' && parent.operator === '=') && !(parent.type === 'CallExpression' && isHtmlCall(parent))) report(n, 'markup in a ' + parent.type + ' ' + (calleeName(parent) || ''));
    return toJsx(n);
  }
  /* list.map(…).join('') → J(list.map(…)) */
  if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && !n.callee.computed && n.callee.property.name === 'join' && n.arguments.length <= 1) {
    const a = n.arguments[0];
    const objSrc = rewrite(n.callee.object, n);
    if (a && isStr(a) && a.value === '') return 'J(' + objSrc + ')';
    if (a && stringy(a) && markup(a)) return 'J(' + objSrc + ', ' + toJsx(a) + ')';
    return generic(n);
  }
  if (n.type === 'AssignmentExpression' && n.operator === '+=' && markup(n.right)) report(n, '+= with markup');
  if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && !n.left.computed && /^(innerHTML|outerHTML)$/.test(n.left.property.name)) report(n, 'innerHTML');
  return generic(n);
}
function generic(n) {
  let out = '', pos = n.start;
  for (const k of kids(n)) {
    if (k.start < pos) continue;
    out += src.slice(pos, k.start) + rewrite(k, n);
    pos = k.end;
  }
  return out + src.slice(pos, n.end);
}
/* variables of this function that are given markup */
function collectHtmlVars(body) {
  const visit = (n) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) return n.forEach(visit);
    if (/Function/.test(n.type) && n !== body) return;
    if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && n.init && (markup(n.init) || htmlTyped(n.init) || isJoinOfMarkupMap(n.init))) htmlVars.add(n.id.name);
    if (n.type === 'AssignmentExpression' && n.left.type === 'Identifier' && (markup(n.right) || htmlTyped(n.right))) htmlVars.add(n.left.name);
    for (const k of kids(n)) visit(k);
  };
  visit(body);
}
function isJoinOfMarkupMap(n) {
  n = unparen(n);
  if (n.type !== 'CallExpression' || n.callee.type !== 'MemberExpression' || n.callee.property.name !== 'join') return false;
  return /`[^`]*<[a-zA-Z]|'[^']*<[a-zA-Z]|"[^"]*<[a-zA-Z]/.test(S(n.callee.object));
}

/* earlier copies of a function declared twice (the later one was the one in use) */
const seen = new Map();
for (const st of ast.body) if (st.type === 'FunctionDeclaration') seen.set(st.id.name, st);
let out = '', pos = 0;
for (const st of ast.body) {
  if (st.type === 'FunctionDeclaration' && seen.get(st.id.name) !== st) { out += src.slice(pos, st.start) + '/* (an earlier ' + st.id.name + ' was here; the later one below was the one in use) */'; pos = st.end; continue; }
  collectHtmlVars(st);
  out += src.slice(pos, st.start) + rewrite(st);
  pos = st.end;
}
out += src.slice(pos);
/* a modal built with createElement and put at the end of <body> → a layer (see ui.jsx) */
out = out.replace(/const (\w+) = document\.createElement\('div'\);\n\s*\1\.id = '(\w+)';\n\s*\1\.className = '([\w -]+)';\n(?:\s*\1\.style\.zIndex = '(\d+)';\n)?\s*\1\.innerHTML =\s*([\s\S]*?);\n\s*document\.body\.appendChild\(\1\);/g,
  (m, v, id, cls, z, body) => 'const ' + v + ' = addLayer(<div id="' + id + '" className="' + cls + '"' + (z ? " style={{ zIndex: '" + z + "' }}" : '') + '>{' + body + '}</div>);');
/* elements taken out of the page */
out = out.replace(/document\.getElementById\(([^()]*)\)\??\.remove\(\)/g, 'removeEl(document.getElementById($1))')
  .replace(/event\.currentTarget\.parentElement\.remove\(\)/g, 'removeEl(event.currentTarget.parentElement)')
  .replace(/\b(existing|existingMod|old|m|mod|el|modal|wrap|panel)\.remove\(\)/g, 'removeEl($1)');
fs.writeFileSync(OUT, out);
console.log(OUT + ': ' + out.split('\n').length + ' lines, ' + problems.length + ' to finish by hand');
fs.writeFileSync(OUT + '.problems.txt', problems.join('\n') + '\n');

/* ══════════════════════════════════════════════════════════
   HTML → JSX (development only). Runs in the browser, on the plain page's
   own markup read with the browser's HTML parser, so the result is the
   same tree the plain page had. Used once per page to write its React
   source; the generated files are then the source of truth.

   Whitespace follows the browser: runs collapse to one space; space between
   inline content is kept, space between blocks is dropped. Inline content is
   written on one line, so JSX keeps every space as it is.
   ══════════════════════════════════════════════════════════ */

const RENAME = {
  class: 'className', for: 'htmlFor', tabindex: 'tabIndex', colspan: 'colSpan', rowspan: 'rowSpan',
  maxlength: 'maxLength', minlength: 'minLength', readonly: 'readOnly', autocomplete: 'autoComplete',
  autofocus: 'autoFocus', spellcheck: 'spellCheck', contenteditable: 'contentEditable', srcset: 'srcSet',
  crossorigin: 'crossOrigin', referrerpolicy: 'referrerPolicy', allowfullscreen: 'allowFullScreen',
  frameborder: 'frameBorder', enctype: 'encType', novalidate: 'noValidate', datetime: 'dateTime',
  playsinline: 'playsInline', inputmode: 'inputMode', fetchpriority: 'fetchPriority', accesskey: 'accessKey',
  cellpadding: 'cellPadding', cellspacing: 'cellSpacing', usemap: 'useMap', formaction: 'formAction',
  'accept-charset': 'acceptCharset', 'http-equiv': 'httpEquiv', srcdoc: 'srcDoc', hreflang: 'hrefLang',
  marginwidth: 'marginWidth', marginheight: 'marginHeight', allowtransparency: 'allowTransparency',
  'xlink:href': 'xlinkHref', 'xml:space': 'xmlSpace', 'xml:lang': 'xmlLang', 'xmlns:xlink': 'xmlnsXlink'
};
const BOOL = new Set(['hidden', 'disabled', 'open', 'multiple', 'required', 'autoplay', 'muted', 'loop', 'controls',
  'playsinline', 'readonly', 'autofocus', 'allowfullscreen', 'novalidate', 'default', 'reversed', 'async', 'defer',
  'nomodule', 'inert', 'itemscope', 'formnovalidate', 'ismap', 'checked', 'selected']);
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
export const INLINE = new Set(['a', 'abbr', 'b', 'bdi', 'bdo', 'br', 'cite', 'code', 'data', 'dfn', 'em', 'i', 'img', 'input',
  'kbd', 'label', 'mark', 'q', 's', 'samp', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'var', 'wbr', 'button',
  'select', 'textarea', 'svg', 'picture', 'del', 'ins', 'output', 'meter', 'progress', 'font', 'strike', 'tt', 'big', 'nobr']);

const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

/* "a: b; c: d" → {a:'b', c:'d'} as source */
export function styleObject(css) {
  const out = [];
  css.split(/;(?![^(]*\))/).forEach((decl) => {
    const i = decl.indexOf(':'); if (i < 0) return;
    let k = decl.slice(0, i).trim(); const v = decl.slice(i + 1).trim();
    if (!k) return;
    if (!k.startsWith('--')) { k = k.toLowerCase(); k = k.startsWith('-ms-') ? camel(k.slice(1)) : camel(k.replace(/^-/, '')); if (/^-[a-z]/.test(decl.trim())) k = k.charAt(0).toUpperCase() + k.slice(1); }
    out.push(JSON.stringify(k) + ': ' + JSON.stringify(v));
  });
  return '{ ' + out.join(', ') + ' }';
}

function attrName(el, name) {
  if (RENAME[name]) return RENAME[name];
  if (name.startsWith('data-') || name.startsWith('aria-')) return name;
  if (el.namespaceURI === 'http://www.w3.org/2000/svg' && name.includes('-')) return camel(name);
  if (name.includes(':')) return camel(name.replace(':', '-'));
  return name;
}
export function attrValue(v) { return /["&\n\\{}]/.test(v) ? '{' + JSON.stringify(v) + '}' : '"' + v + '"'; }

const EVENTS = { onclick: 'onClick', onchange: 'onChange', oninput: 'onInput', onkeydown: 'onKeyDown', onkeyup: 'onKeyUp',
  onsubmit: 'onSubmit', onfocus: 'onFocus', onblur: 'onBlur', onmouseenter: 'onMouseEnter', onmouseleave: 'onMouseLeave' };
function eventProp(n) { if (!EVENTS[n]) throw new Error('no React name for ' + n); return EVENTS[n]; }
/* an inline handler's code: this is the element, the page's functions are on h */
const KEYWORDS = new Set(['if', 'for', 'while', 'return', 'function', 'typeof', 'switch', 'catch']);
function inlineCode(code) {
  return code.replace(/\bthis\b/g, 'event.currentTarget')
    .replace(/(^|[^.\w$])([A-Za-z_$][\w$]*)(\s*\()/g, (m, pre, name, par) => (KEYWORDS.has(name) ? m : pre + 'h.' + name + par));
}

/* the props of an element as JSX source; notes collects what needs a hand (event handlers) */
export function props(el, notes, skip = []) {
  const out = [];
  const tag = el.tagName.toLowerCase();
  for (const a of el.attributes) {
    const n = a.name.toLowerCase();
    if (skip.includes(n)) continue;
    if (/^on/.test(n)) {
      /* notes.inline: the page's handlers become calls on h (the page's handler object, see useHandlers);
         the ones listed in notes.inline are left out (a component does that job) */
      if (notes && notes.inline) {
        const code = a.value.trim();
        const fn = (code.match(/^([A-Za-z_$][\w$]*)\s*\(/) || [])[1];
        if (fn && notes.inline.includes(fn)) continue;
        out.push(eventProp(n) + '={(event) => { ' + inlineCode(code) + ' }}');
        continue;
      }
      if (notes) notes.push(tag + ' ' + n + '="' + a.value + '"');
      continue;
    }
    if (n === 'style') { out.push('style={' + styleObject(a.value) + '}'); continue; }
    if (n === 'value' && (tag === 'input' || tag === 'select')) { out.push('defaultValue=' + attrValue(a.value)); continue; }
    if (n === 'checked' && tag === 'input') { out.push('defaultChecked'); continue; }
    if (n === 'selected' && tag === 'option') continue;    /* written on the select as defaultValue */
    if (BOOL.has(n) && el.namespaceURI !== 'http://www.w3.org/2000/svg') { out.push(attrName(el, n)); continue; }
    out.push(attrName(el, a.name) + '=' + attrValue(a.value));
  }
  if (tag === 'select' && !el.hasAttribute('value')) {
    const sel = [...el.options].find((o) => o.hasAttribute('selected'));
    if (sel) out.push('defaultValue=' + attrValue(sel.value));
  }
  return out;
}

/* elements that keep their white space: <pre>, <textarea>, and anything CSS gives white-space: pre… (found by load) */
const KEEP = new WeakSet();
function keeps(el) { for (let e = el; e; e = e.parentElement) { if (KEEP.has(e) || /^(PRE|TEXTAREA)$/.test(e.tagName)) return true; } return false; }

const isInline = (n) => n && (n.nodeType === 3 || (n.nodeType === 1 && INLINE.has(n.tagName.toLowerCase())));
function sib(n, dir) { let s = n[dir]; while (s && s.nodeType === 8) s = s[dir]; return s; }

export function text(t) {
  if (!t) return '';
  /* plain JSX text only when JSX keeps it as it is: no line breaks, tabs or runs of spaces */
  if (/^[^{}<>&\n\r\t]+$/.test(t) && t === t.trim() && !/ {2}/.test(t)) return t;
  return '{' + JSON.stringify(t) + '}';
}

/* JSX for a node. map(el, inner) may return a replacement source string for an element
   (inner() converts the element's children), or null for the default. */
export function jsx(node, opt = {}, depth = 0) {
  const pad = '  '.repeat(depth);
  if (node.nodeType === 3) {
    const pre = node.parentElement && keeps(node.parentElement);
    const t = pre ? node.textContent : node.textContent.replace(/[\t\n\r\f ]+/g, ' ');
    return t ? text(t) : '';
  }
  if (node.nodeType !== 1) return '';
  const el = node;
  const tag = el.tagName.toLowerCase();
  if (tag === 'script') return '';
  const inner = (d = depth) => children(el, opt, d);
  if (opt.map) { const r = opt.map(el, inner, depth); if (r != null) return r; }
  const p = props(el, opt.notes);
  const open = '<' + (el.namespaceURI === 'http://www.w3.org/2000/svg' ? el.tagName : tag) + (p.length ? ' ' + p.join(' ') : '');
  if (VOID.has(tag)) return open + ' />';
  if (tag === 'textarea') return open + (el.textContent ? ' defaultValue=' + attrValue(el.textContent.replace(/^\n/, '')) : '') + '></textarea>';
  if (tag === 'style') return open + '>{' + JSON.stringify(el.textContent) + '}</style>';
  const body = inner();
  const name = el.namespaceURI === 'http://www.w3.org/2000/svg' ? el.tagName : tag;
  return open + '>' + body + '</' + name + '>';
}

/* children: inline content on one line; block children one per line */
export function children(el, opt, depth) {
  const kids = [...(el.content ? el.content.childNodes : el.childNodes)].filter((n) => n.nodeType !== 8);
  const blocky = kids.every((n) => (n.nodeType === 3 ? !n.textContent.trim() : !isInline(n)));
  const pre = keeps(el);
  if (blocky && !pre) {
    const pad = '  '.repeat(depth + 1);
    const parts = kids.filter((n) => n.nodeType === 1).map((n) => jsx(n, opt, depth + 1)).filter(Boolean);
    return parts.length ? '\n' + parts.map((s) => pad + s).join('\n') + '\n' + '  '.repeat(depth) : '';
  }
  let out = '';
  kids.forEach((n, i) => {
    if (n.nodeType === 3 && !pre && !n.textContent.trim()) {
      /* space between two inline things counts; at the edges or next to a block it does not */
      const a = sib(n, 'previousSibling'), b = sib(n, 'nextSibling');
      if (a && b && isInline(a) && isInline(b)) out += "{' '}";
      else if (a && b && (isInline(a) || isInline(b)) && i > 0 && i < kids.length - 1) out += "{' '}";
      return;
    }
    out += jsx(n, opt, depth);
  });
  return out;
}

/* the CSS of a page's <style> elements, in order */
export function styles(doc) { return [...doc.querySelectorAll('head style, body style')].map((s) => s.textContent).join('\n'); }
/* the stylesheets a page links, as paths from the site root */
export function links(doc, pageUrl) {
  return [...doc.querySelectorAll('link[rel=stylesheet]')].map((l) => new URL(l.getAttribute('href'), new URL(pageUrl, location.origin)).pathname + (new URL(l.getAttribute('href'), new URL(pageUrl, location.origin)).search));
}

export async function load(pageUrl) {
  const html = await fetch('/__legacy/' + pageUrl.replace(/^\//, '')).then((r) => r.text());
  const doc = new DOMParser().parseFromString(html, 'text/html');
  /* elements whose CSS keeps white space (white-space: pre, pre-wrap…): their line breaks are content */
  const css = [styles(doc)];
  for (const href of links(doc, pageUrl)) css.push(await fetch(href).then((r) => (r.ok ? r.text() : '')).catch(() => ''));
  const sheet = new CSSStyleSheet();
  const walk = (rules) => [...rules].forEach((r) => {
    if (r.cssRules && !r.selectorText) return walk(r.cssRules);
    if (r.selectorText && /^(pre|pre-wrap|pre-line|break-spaces)$/.test(r.style.whiteSpace || r.style.getPropertyValue('white-space'))) {
      r.selectorText.split(',').forEach((sel) => {
        sel = sel.replace(/::?[\w-]+(\([^)]*\))?/g, '').trim();
        try { doc.querySelectorAll(sel).forEach((el) => KEEP.add(el)); } catch (e) { /* not a selector querySelectorAll knows */ }
      });
    }
  });
  for (const t of css) { try { sheet.replaceSync(t); walk(sheet.cssRules); } catch (e) { /* skip */ } }
  return doc;
}
export async function write(file, content) {
  const r = await fetch('/__dev/write', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ file, content }) });
  if (!r.ok) throw new Error(await r.text());
  return file + ' (' + content.length + ' chars)';
}

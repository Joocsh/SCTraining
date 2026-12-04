/* ══════════════════════════════════════════════════════════
   An AI Lab guide (guides/*.html, assets/js/guide.js) → React source
   (development only). Does to the markup what guide.js did when the page
   loaded (numbered sections, the long-prompt wrapper, the reference
   library's panels), then writes:
     src/pages/user/guides/<name>.gen.jsx   the markup, with the parts guide.js
                                            drove as components (guides/parts.jsx)
     src/pages/user/guides/<name>.css       the page's own <style>, if any
   In the browser console of the dev server:
     const g = await import('/dev/convert/guide.js');
     await g.convert('guides/blog-post-with-claude.html', 'blog-post-with-claude');
   ══════════════════════════════════════════════════════════ */
import { load, jsx, write, styles, links } from './jsx.js';

const $$ = (s, r) => [...r.querySelectorAll(s)];
const slug = (text, fallback) => String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || fallback;
const pad = (n) => (n < 10 ? '0' + n : String(n));
/* a link on the page, written from the site root as the React nav takes it */
const root = (href, page) => new URL(href, 'http://x/' + page).pathname.slice(1) + new URL(href, 'http://x/' + page).hash;

/* dir: the folder under src/pages/user (guides by default). slots: parts the page draws
   itself (see course/parts.jsx Slot), each an id or [selector, name]. A page without .ai-article (ai-lab, the study
   guide) is converted as it is, with the React nav. */
export async function convert(page, name, { dir = 'guides', slots = [] } = {}) {
  const doc = await load(page);
  const notes = [];
  /* slots given as [selector, name]: the first element that matches */
  const ids = [];
  slots.forEach((x) => {
    if (typeof x === 'string') { ids.push(x); return; }
    const el = doc.querySelector(x[0]);
    if (el) el.setAttribute('data-sc-slot', x[1]); else notes.push('no element for slot ' + x[0]);
  });
  const article = doc.querySelector('.ai-article') || doc.createElement('div');
  /* 1. the section rail, from the article's h2s */
  const heads = $$('h2', article), rail = [];
  if (heads.length > 1) {
    heads.forEach((h, idx) => {
      if (!h.id) h.id = 'sec-' + slug(h.textContent, 'section') + '-' + (idx + 1);
      const n = doc.createElement('span'); n.className = 'gd-n'; n.textContent = pad(idx + 1) + ' / ' + pad(heads.length);
      h.insertBefore(n, h.firstChild);
      rail.push({ id: h.id, label: h.textContent.replace(/^\s*\d+\s*\/\s*\d+\s*/, '').trim() });
    });
    const hero = doc.querySelector('.ai-hero');
    if (hero && hero.parentNode) hero.parentNode.insertBefore(doc.createElement('sc-rail'), hero.nextSibling);
  }
  /* 2. a copy button on every prompt panel */
  $$('.prompt-box, .long-prompt, .hint-prompt', article).forEach((panel) => {
    if (panel.querySelector('pre') || panel.querySelector('p')) panel.appendChild(doc.createElement('sc-copy'));
  });
  /* 3. long prompts: the pre in its wrapper (the player measures it and clamps it) */
  $$('.long-prompt', article).forEach((box) => {
    const pre = box.querySelector('pre');
    if (!pre) return;
    const wrap = doc.createElement('div'); wrap.className = 'gd-pre-wrap';
    pre.parentNode.insertBefore(wrap, pre); wrap.appendChild(pre);
    box.setAttribute('data-sc-long', '');
  });
  /* 4. a reference library (more than three entries) becomes panels that open */
  const entries = $$('.hint-num', article);
  let count = 0;
  if (entries.length > 3) {
    count = entries.length;
    entries.forEach((head, idx) => {
      const panel = doc.createElement('div'); panel.className = 'gd-panel'; panel.id = 'gd-entry-' + (idx + 1);
      panel.setAttribute('data-sc-i', idx);
      let node = head.nextSibling;
      while (node) {
        const next = node.nextSibling;
        if (node.nodeType === 1) {
          const cn = node.className || '';
          if (cn.indexOf('hint-num') > -1 || cn.indexOf('hint-group') > -1 || cn.indexOf('guide-nav') > -1 || node.tagName === 'H2') break;
        }
        panel.appendChild(node);
        node = next;
      }
      const label = head.textContent.trim();
      head.textContent = '';
      const h = doc.createElement('sc-entry'); h.setAttribute('data-i', idx); h.setAttribute('data-label', label);
      head.appendChild(h);
      head.parentNode.insertBefore(panel, head.nextSibling);
    });
    const firstGroup = article.querySelector('.hint-group') || entries[0];
    const tb = doc.createElement('sc-toolbar'); tb.setAttribute('data-count', count);
    firstGroup.parentNode.insertBefore(tb, firstGroup);
  }

  const map = (el, inner) => {
    const tag = el.tagName.toLowerCase();
    /* 6. the article's blocks fade in as they come into view (not the library's panels) */
    const rv = el.parentElement === article && !el.classList.contains('gd-panel');
    if (el.hasAttribute('data-sc-slot')) {
      const name = el.getAttribute('data-sc-slot'); el.removeAttribute('data-sc-slot');
      return '<Slot name="' + name + '" as="' + tag + '"' + attrs(el) + '>' + inner() + '</Slot>';
    }
    if (el.id && ids.includes(el.id)) return '<Slot name="' + el.id + '" as="' + tag + '"' + attrs(el) + '>' + inner() + '</Slot>';
    if (tag === 'sc-rail') return '<Rail items={' + JSON.stringify(rail) + '} />';
    if (tag === 'sc-copy') return '<CopyBtn />';
    if (tag === 'sc-entry') return '<EntryHead i={' + el.getAttribute('data-i') + '} label={' + JSON.stringify(el.getAttribute('data-label')) + '} />';
    if (tag === 'sc-toolbar') return '<Toolbar count={' + el.getAttribute('data-count') + '}' + (rv ? ' rv' : '') + ' />';
    if (el.hasAttribute('data-sc-long')) {
      el.removeAttribute('data-sc-long');
      return '<LongPrompt as="' + tag + '"' + (rv ? ' rv' : '') + attrs(el) + '>' + inner() + '</LongPrompt>';
    }
    if (el.hasAttribute('data-sc-i')) {
      const i = el.getAttribute('data-sc-i'); el.removeAttribute('data-sc-i');
      return '<EntryPanel i={' + i + '} as="' + tag + '"' + attrs(el) + '>' + inner() + '</EntryPanel>';
    }
    if (tag === 'nav' && el.classList.contains('nav')) {
      const ls = $$('.menu a.navlink', el).map((a) => [root(a.getAttribute('href'), page), a.textContent.trim()]);
      const pill = el.querySelector('a.pill');
      return '<Nav links={' + JSON.stringify(ls) + '}' + (pill ? ' pill={' + JSON.stringify([root(pill.getAttribute('href'), page), pill.textContent.trim()]) + '}' : '') + ' />';
    }
    if (rv) return '<Rv as="' + tag + '"' + attrs(el) + '>' + inner() + '</Rv>';
    return null;
  };
  const attrs = (el) => { const p = propsOf(el); return p ? ' ' + p : ''; };
  const propsOf = (el) => jsxProps(el, notes);

  const body = [...doc.body.children].filter((n) => n.tagName !== 'SCRIPT');
  const src = '/* Generated from ' + page + ' by dev/convert/guide.js: the page\'s markup as it was\n' +
    '   once guide.js prepared it. guides/parts.jsx drives the components. */\n' +
    'import Nav from \'../../../components/Nav.jsx\';\n' +
    'import { Rail, CopyBtn, LongPrompt, EntryHead, EntryPanel, Toolbar, Rv } from \'' + (dir === 'guides' ? '.' : '../guides') + '/parts.jsx\';   // eslint-disable-line no-unused-vars\n' +
    (slots.length ? 'import { Slot } from \'../course/parts.jsx\';\n' : '') + '\n' +
    'export const LINKS = ' + JSON.stringify(links(doc, page)) + ';\n' +
    'export const TITLE = ' + JSON.stringify(doc.title) + ';\n' +
    'export const DESCRIPTION = ' + JSON.stringify((doc.querySelector('meta[name=description]') || {}).content || '') + ';\n' +
    'export const BODY = ' + JSON.stringify({ className: doc.body.className }) + ';\n' +
    'export const ENTRIES = ' + count + ';\n\n' +
    'export function Body() {\n  return (\n    <>\n' + body.map((n) => '      ' + jsx(n, { map, notes }, 3)).join('\n') + '\n    </>\n  );\n}\n';
  const out = [await write('pages/user/' + dir + '/' + name + '.gen.jsx', src)];
  const css = styles(doc);
  if (css.trim()) out.push(await write('pages/user/' + dir + '/' + name + '.css', css));
  return { out, sections: rail.length, entries: count, notes };
}
import { props as jsxPropsList } from './jsx.js';
function jsxProps(el, notes) { return jsxPropsList(el, notes).join(' '); }

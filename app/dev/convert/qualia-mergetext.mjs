/* Qualia (development only): one text node where the plain page had one.
   innerHTML makes "Lesson ${n}" a single text node; JSX makes "Lesson " and {n} two,
   and Chrome lays two nodes out a fraction of a pixel differently. Each run of text and
   {holes} between elements becomes {T(…)} (ui.jsx), which joins what is text at render.
     node dev/convert/qualia-mergetext.mjs file.jsx … */
import fs from 'node:fs';
import { parseAst } from 'rolldown/parseAst';

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', middot: '·', hellip: '…',
  rarr: '→', larr: '←', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', bull: '•', sect: '§', times: '×', copy: '©' };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => {
  if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1));
  if (!(e in ENT)) throw new Error('entity ' + m);
  return ENT[e];
});
/* what a JSX text child is, as Babel cooks it */
function cook(raw) {
  const lines = raw.split(/\r\n|\n|\r/);
  let last = 0;
  for (let i = 0; i < lines.length; i++) if (/[^ \t]/.test(lines[i])) last = i;
  let str = '';
  for (let i = 0; i < lines.length; i++) {
    const first = i === 0, isLast = i === lines.length - 1, lastNonEmpty = i === last;
    let t = lines[i].replace(/\t/g, ' ');
    if (!first) t = t.replace(/^[ ]+/, '');
    if (!isLast) t = t.replace(/[ ]+$/, '');
    if (t) { if (!lastNonEmpty) t += ' '; str += t; }
  }
  return decode(str);
}

function runs(src) {
  const ast = parseAst(src, { lang: 'jsx' });
  const found = [];
  const visit = (n) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach(visit); return; }
    if ((n.type === 'JSXElement' || n.type === 'JSXFragment') && n.children.length) {
      let cur = [];
      const flush = () => {
        const real = cur.filter((c) => (c.type === 'JSXText' ? cook(c.value) !== '' : c.expression.type !== 'JSXEmptyExpression'));
        if (real.length >= 2) found.push(cur.slice());
        cur = [];
      };
      for (const c of n.children) {
        if (c.type === 'JSXText' || c.type === 'JSXExpressionContainer') cur.push(c); else flush();
      }
      flush();
    }
    for (const k in n) if (k !== 'type' && n[k] && typeof n[k] === 'object') visit(n[k]);
  };
  visit(ast);
  return found;
}

for (const f of process.argv.slice(2)) {
  let src = fs.readFileSync(f, 'utf8');
  let total = 0;
  for (let pass = 0; pass < 20; pass++) {
    const all = runs(src).sort((a, b) => a[0].start - b[0].start);
    if (!all.length) break;
    /* the outermost of nested runs first; the inner ones on the next pass */
    const take = [];
    let end = -1;
    for (const r of all) { if (r[0].start >= end) { take.push(r); end = r[r.length - 1].end; } }
    for (const r of take.reverse()) {
      const args = [];
      for (const c of r) {
        if (c.type === 'JSXText') { const v = cook(c.value); if (v) args.push(JSON.stringify(v)); }
        else if (c.expression.type === 'JSXEmptyExpression') args.push(src.slice(c.start + 1, c.end - 1).trim());
        else args.push(src.slice(c.expression.start, c.expression.end));
      }
      /* a comment alone is not an argument */
      const text = args.map((a, i) => (/^\/\*[\s\S]*\*\/$/.test(a) ? a + ' ' : a + (i < args.length - 1 ? ', ' : ''))).join('').replace(/,\s*$/, '');
      src = src.slice(0, r[0].start) + '{T(' + text + ')}' + src.slice(r[r.length - 1].end);
      total++;
    }
  }
  fs.writeFileSync(f, src);
  console.log(f.split(/[\\/]/).pop() + ': ' + total + ' runs joined');
}

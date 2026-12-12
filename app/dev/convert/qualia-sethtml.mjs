/* Qualia (development only): `el.innerHTML = tree;` → `setHTML(el, tree);` in the
   converted modules (see ui.jsx: the element draws `tree` as a region).
     node dev/convert/qualia-sethtml.mjs file.jsx … */
import fs from 'node:fs';
import { parseAst } from 'rolldown/parseAst';

for (const f of process.argv.slice(2)) {
  const src = fs.readFileSync(f, 'utf8');
  const ast = parseAst(src, { lang: 'jsx' });
  const hits = [];
  const walk = (n) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach(walk); return; }
    if (n.type === 'AssignmentExpression' && n.operator === '=' && n.left.type === 'MemberExpression' && !n.left.computed && n.left.property.name === 'innerHTML') hits.push(n);
    for (const k in n) if (k !== 'type' && n[k] && typeof n[k] === 'object') walk(n[k]);
  };
  walk(ast);
  let out = src;
  for (const h of hits.sort((a, b) => b.start - a.start)) {
    const el = src.slice(h.left.object.start, h.left.object.end);
    const val = src.slice(h.right.start, h.right.end);
    out = out.slice(0, h.start) + 'setHTML(' + el + ', ' + val + ')' + out.slice(h.end);
  }
  fs.writeFileSync(f, out);
  console.log(f + ': ' + hits.length);
}

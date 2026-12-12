/* Qualia (development only): `${a || b}` came out of the converter as {R(a) || b}, which
   tests R's result instead of a; it is {R(a || b)}.
     node dev/convert/qualia-logical.mjs file.jsx … */
import fs from 'node:fs';
import { parseAst } from 'rolldown/parseAst';

for (const f of process.argv.slice(2)) {
  const src = fs.readFileSync(f, 'utf8');
  const ast = parseAst(src, { lang: 'jsx' });
  const edits = [];
  const walk = (n) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach(walk); return; }
    if (n.type === 'LogicalExpression' && n.left.type === 'CallExpression' && n.left.callee.type === 'Identifier' && n.left.callee.name === 'R' && n.left.arguments.length === 1) {
      const a = n.left.arguments[0];
      edits.push({ start: n.start, end: n.end, text: 'R(' + src.slice(a.start, a.end) + ' ' + n.operator + ' ' + src.slice(n.right.start, n.right.end) + ')' });
      return;
    }
    for (const k in n) if (k !== 'type' && n[k] && typeof n[k] === 'object') walk(n[k]);
  };
  walk(ast);
  let out = src;
  for (const e of edits.sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  fs.writeFileSync(f, out);
  console.log(f + ': ' + edits.length);
}

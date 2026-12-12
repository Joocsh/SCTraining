/* Qualia (development only): the elements the plain code filled again with innerHTML or
   textContent get their children as a <Region> (ui.jsx), so setHTML can draw them again.
     node dev/convert/qualia-regions.mjs file.jsx id1,id2,… */
import fs from 'node:fs';
import { parseAst } from 'rolldown/parseAst';

const [f, list] = process.argv.slice(2);
const ids = new Set(list.split(','));
const src = fs.readFileSync(f, 'utf8');
const ast = parseAst(src, { lang: 'jsx' });
const edits = [];
const seen = {};
const walk = (n) => {
  if (!n || typeof n !== 'object') return;
  if (Array.isArray(n)) { n.forEach(walk); return; }
  if (n.type === 'JSXElement') {
    const idAttr = n.openingElement.attributes.find((a) => a.type === 'JSXAttribute' && a.name.name === 'id' && a.value && a.value.type === 'Literal');
    if (idAttr && ids.has(idAttr.value.value)) {
      const id = idAttr.value.value;
      seen[id] = (seen[id] || 0) + 1;
      if (n.closingElement) {
        const a = n.openingElement.end, b = n.closingElement.start;
        edits.push({ start: a, end: b, text: '<Region id="' + id + '">' + src.slice(a, b) + '</Region>' });
      } else {
        /* <x id="…" /> */
        const tag = src.slice(n.openingElement.name.start, n.openingElement.name.end);
        edits.push({ start: n.openingElement.end - 2, end: n.openingElement.end, text: '><Region id="' + id + '" /></' + tag + '>' });
      }
    }
  }
  for (const k in n) if (k !== 'type' && n[k] && typeof n[k] === 'object') walk(n[k]);
};
walk(ast);
let out = src;
for (const e of edits.sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.text + out.slice(e.end);
fs.writeFileSync(f, out);
console.log(f + ': ' + JSON.stringify(seen) + ' missing: ' + [...ids].filter((x) => !seen[x]).join(','));

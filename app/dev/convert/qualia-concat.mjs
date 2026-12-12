/* Qualia (development only): markup glued with + or += or put in a `template` (left over
   from HTML strings). A function returns markup when one of its returns is JSX, or the
   result of T/J/R or of another such function.
     node dev/convert/qualia-concat.mjs file.jsx … */
import fs from 'node:fs';
import { parseAst } from 'rolldown/parseAst';

const files = process.argv.slice(2).map((f) => ({ f, src: fs.readFileSync(f, 'utf8') }));
files.forEach((x) => { x.ast = parseAst(x.src, { lang: 'jsx' }); });
const each = (n, fn, parent) => {
  if (!n || typeof n !== 'object') return;
  if (Array.isArray(n)) { n.forEach((x) => each(x, fn, parent)); return; }
  if (n.type) fn(n, parent);
  for (const k in n) if (k !== 'type' && n[k] && typeof n[k] === 'object') each(n[k], fn, n);
};
const MARK = new Set(['T', 'J', 'R']);
const isJsx = (e) => e && (e.type === 'JSXElement' || e.type === 'JSXFragment' || (e.type === 'CallExpression' && e.callee.type === 'Identifier' && MARK.has(e.callee.name)));
/* fixpoint over functions returning markup */
const fns = new Map();
files.forEach((x) => each(x.ast, (n) => { if (n.type === 'FunctionDeclaration' && n.id) fns.set(n.id.name, n); }));
const markup = new Set();
const vars = new Set();
const returnsOf = (fnNode) => { const out = []; each(fnNode.body, (n) => { if (n.type === 'ReturnStatement' && n.argument) out.push(n.argument); }); return out; };
const isMk = (e) => {
  if (!e) return false;
  if (isJsx(e)) return true;
  if (e.type === 'CallExpression' && e.callee.type === 'Identifier' && markup.has(e.callee.name)) return true;
  if (e.type === 'Identifier' && vars.has(e.name)) return true;
  if (e.type === 'ConditionalExpression') return isMk(e.consequent) || isMk(e.alternate);
  if (e.type === 'LogicalExpression') return isMk(e.left) || isMk(e.right);
  return false;
};
for (let i = 0; i < 10; i++) {
  const before = markup.size;
  for (const [name, fn] of fns) if (!markup.has(name) && returnsOf(fn).some(isMk)) markup.add(name);
  files.forEach((x) => each(x.ast, (n) => { if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && isMk(n.init)) vars.add(n.id.name); if (n.type === 'AssignmentExpression' && n.left.type === 'Identifier' && isMk(n.right)) vars.add(n.left.name); }));
  if (markup.size === before) break;
}
let hits = 0;
for (const x of files) {
  const line = (p) => x.src.slice(0, p).split('\n').length;
  each(x.ast, (n) => {
    if (n.type === 'BinaryExpression' && n.operator === '+' && (isMk(n.left) || isMk(n.right))) { hits++; console.log(x.f.split(/[\\/]/).pop() + ':' + line(n.start) + ' +  ' + x.src.slice(n.start, n.start + 120).replace(/\s+/g, ' ')); }
    if (n.type === 'AssignmentExpression' && n.operator === '+=' && isMk(n.right)) { hits++; console.log(x.f.split(/[\\/]/).pop() + ':' + line(n.start) + ' += ' + x.src.slice(n.start, n.start + 120).replace(/\s+/g, ' ')); }
    if (n.type === 'TemplateLiteral' && n.expressions.some(isMk)) { hits++; console.log(x.f.split(/[\\/]/).pop() + ':' + line(n.start) + ' `` ' + x.src.slice(n.start, n.start + 120).replace(/\s+/g, ' ')); }
  });
}
console.log([...vars].join(' '));
console.log(markup.size + ' functions return markup; ' + hits + ' places');

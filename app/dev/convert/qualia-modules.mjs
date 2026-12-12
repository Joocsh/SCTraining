/* ══════════════════════════════════════════════════════════
   Qualia: the plain scripts as ES modules (development only).
     node dev/convert/qualia-modules.mjs <dir> name.js name.jsx …
   The plain page loaded its scripts one after the other into one global
   scope. As modules, each file exports what it declares at the top and
   imports what it uses from the others (and the helpers of ui.jsx), in the
   order the page loaded them. Run once, after qualia.mjs.
   ══════════════════════════════════════════════════════════ */
import fs from 'node:fs';
import path from 'node:path';
import { parseAst } from 'rolldown/parseAst';

const [dir, ...files] = process.argv.slice(2);
const HELPERS = ['R', 'A', 'S', 'J', 'onNative', 'addLayer', 'removeEl', 'setRegion', 'setHTML', 'setText', 'Region', 'ui', 'paint', 'useUi', 'Live', 'Tab', 'flashTabs', 'Spot', 'spot', 'now'];
const CORE = ['currentUser', 'logout', 'setModeScore'];
const mods = files.map((f) => {
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  const ast = parseAst(src, { lang: 'jsx' });
  const top = [];
  for (const st of ast.body) {
    if (st.type === 'FunctionDeclaration') top.push(st.id.name);
    if (st.type === 'VariableDeclaration') st.declarations.forEach((d) => { if (d.id.type === 'Identifier') top.push(d.id.name); });
  }
  const used = new Set();
  const walk = (n, parent, key) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach((x) => walk(x, parent, key)); return; }
    if (n.type === 'Identifier') {
      const prop = parent && ((parent.type === 'MemberExpression' && key === 'property' && !parent.computed) || (parent.type === 'Property' && key === 'key' && !parent.computed && !parent.shorthand));
      if (!prop) used.add(n.name);
    }
    for (const k in n) if (k !== 'type' && n[k] && typeof n[k] === 'object') walk(n[k], n, k);
  };
  walk(ast, null, null);
  return { f, src, ast, top, used };
});
for (const m of mods) {
  const own = new Set(m.top);
  const lines = [];
  for (const o of mods) {
    if (o === m) continue;
    const names = o.top.filter((n) => m.used.has(n) && !own.has(n));
    if (names.length) lines.push('import { ' + names.join(', ') + " } from './" + o.f + "';");
  }
  const helpers = HELPERS.filter((n) => m.used.has(n) && !own.has(n));
  if (helpers.length) lines.push('import { ' + helpers.join(', ') + " } from './ui.jsx';");
  const core = CORE.filter((n) => m.used.has(n) && !own.has(n));
  if (core.length) lines.unshift('import { ' + core.join(', ') + " } from '../../../../lib/core.js';");
  /* export every top-level declaration */
  let out = '', pos = 0;
  for (const st of m.ast.body) {
    if (st.type === 'FunctionDeclaration' || st.type === 'VariableDeclaration') { out += m.src.slice(pos, st.start) + 'export '; pos = st.start; }
  }
  out += m.src.slice(pos);
  fs.writeFileSync(path.join(dir, m.f), lines.join('\n') + '\n' + out);
  console.log(m.f + ': ' + m.top.length + ' exports, imports from ' + lines.length);
}

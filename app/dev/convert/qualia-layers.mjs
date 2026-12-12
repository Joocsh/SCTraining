/* Qualia (development only): an element made with document.createElement('div'), given an
   id, classes and markup and put at the end of <body>, becomes a layer (ui.jsx):
       const wrap = document.createElement('div'); wrap.id = 'x'; wrap.className = 'y';
       …; setHTML(wrap, tree); …; document.body.appendChild(wrap);
   →   let wrap = null; …; wrap = addLayer(<div id="x" className="y">{tree}</div>);
     node dev/convert/qualia-layers.mjs file.jsx … */
import fs from 'node:fs';
import { parseAst } from 'rolldown/parseAst';

const isCreate = (d) => d.init && d.init.type === 'CallExpression' && d.init.callee.type === 'MemberExpression' && d.init.callee.property.name === 'createElement' && d.init.arguments[0] && d.init.arguments[0].value === 'div';
for (const f of process.argv.slice(2)) {
  const src = fs.readFileSync(f, 'utf8');
  const ast = parseAst(src, { lang: 'jsx' });
  const edits = [];
  const blocks = [];
  const walk = (n) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach(walk); return; }
    if ((n.type === 'BlockStatement' || n.type === 'Program') && n.body) blocks.push(n.body);
    for (const k in n) if (k !== 'type' && n[k] && typeof n[k] === 'object') walk(n[k]);
  };
  walk(ast);
  const S = (n) => src.slice(n.start, n.end);
  for (const body of blocks) {
    body.forEach((st, i) => {
      if (st.type !== 'VariableDeclaration' || st.declarations.length !== 1 || !isCreate(st.declarations[0])) return;
      const v = st.declarations[0].id.name;
      const props = {};
      let tree = null, append = null;
      const drop = [];
      for (let j = i + 1; j < body.length; j++) {
        const s2 = body[j];
        const code = S(s2);
        let m;
        if ((m = code.match(new RegExp('^' + v + '\\.(id|className) = (\'[^\']*\');$')))) { props[m[1]] = m[2]; drop.push(s2); continue; }
        if ((m = code.match(new RegExp('^' + v + "\\.style\\.zIndex = ('\\d+');$")))) { props.z = m[1]; drop.push(s2); continue; }
        if (s2.type === 'ExpressionStatement' && s2.expression.type === 'CallExpression' && S(s2.expression.callee) === 'setHTML' && S(s2.expression.arguments[0]) === v) { tree = S(s2.expression.arguments[1]); drop.push(s2); continue; }
        if (code === 'document.body.appendChild(' + v + ');') { append = s2; break; }
      }
      if (!append || tree === null) { console.log(f + ': ' + v + ' at ' + src.slice(0, st.start).split('\n').length + ' left as it is'); return; }
      const el = '<div' + (props.id ? ' id=' + JSON.stringify(eval(props.id)) : '') + (props.className ? ' className=' + JSON.stringify(eval(props.className)) : '') + (props.z ? ' style={{ zIndex: ' + props.z + ' }}' : '') + '>{' + tree + '}</div>';
      edits.push({ start: st.start, end: st.end, text: 'let ' + v + ' = null;' });
      drop.forEach((d) => edits.push({ start: src.lastIndexOf('\n', d.start), end: d.end, text: '' }));
      edits.push({ start: append.start, end: append.end, text: v + ' = addLayer(' + el + ');' });
    });
  }
  let out = src;
  for (const e of edits.sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  fs.writeFileSync(f, out);
  console.log(f + ': ' + edits.length + ' edits');
}

/* Qualia (development only): names a module uses that nothing declares or imports (as
   ESLint's no-undef would say). The plain scripts shared one global scope; as modules,
   a name another file declared has to be imported.
     node dev/convert/qualia-undef.mjs file.jsx … */
import fs from 'node:fs';
import { parseAst } from 'rolldown/parseAst';

const GLOBALS = new Set(('window document location history navigator localStorage sessionStorage console setTimeout clearTimeout setInterval ' +
  'clearInterval requestAnimationFrame cancelAnimationFrame performance URL URLSearchParams Blob File FileReader Date Math JSON Number String Boolean ' +
  'Array Object Promise Error TypeError RangeError ReferenceError SyntaxError RegExp Map Set WeakMap WeakSet Symbol Proxy Reflect Intl isNaN isFinite ' +
  'parseInt parseFloat encodeURIComponent decodeURIComponent encodeURI decodeURI undefined NaN Infinity alert confirm prompt fetch getComputedStyle ' +
  'Element HTMLElement Node Event CustomEvent KeyboardEvent MouseEvent queueMicrotask structuredClone crypto atob btoa globalThis self print ' +
  'AbortController TextEncoder TextDecoder Uint8Array ArrayBuffer DataView CSS matchMedia innerWidth innerHeight scrollTo open close arguments').split(/\s+/));

function check(f) {
  const src = fs.readFileSync(f, 'utf8');
  const ast = parseAst(src, { lang: 'jsx' });
  const out = new Map();
  /* scopes: { vars:Set, parent, fn:boolean } */
  const declPattern = (p, add) => {
    if (!p) return;
    if (p.type === 'Identifier') add(p.name);
    else if (p.type === 'ObjectPattern') p.properties.forEach((q) => declPattern(q.type === 'RestElement' ? q.argument : q.value, add));
    else if (p.type === 'ArrayPattern') p.elements.forEach((q) => declPattern(q, add));
    else if (p.type === 'AssignmentPattern') declPattern(p.left, add);
    else if (p.type === 'RestElement') declPattern(p.argument, add);
  };
  /* hoist: var and function declarations to the function scope, let/const/class to the block */
  const hoist = (body, scope, fnScope) => {
    const visit = (n, inBlock) => {
      if (!n || typeof n !== 'object') return;
      if (Array.isArray(n)) { n.forEach((x) => visit(x, inBlock)); return; }
      if (/Function/.test(n.type) || n.type === 'ClassExpression') {
        if (n.type === 'FunctionDeclaration' && n.id) (inBlock ? scope : fnScope).vars.add(n.id.name);
        return;
      }
      if (n.type === 'VariableDeclaration') {
        n.declarations.forEach((d) => declPattern(d.id, (x) => (n.kind === 'var' ? fnScope : (inBlock ? null : scope))?.vars.add(x)));
        n.declarations.forEach((d) => visit(d.init, true));
        return;
      }
      if (n.type === 'ClassDeclaration') { if (!inBlock) scope.vars.add(n.id.name); return; }
      if (n.type === 'BlockStatement' || n.type === 'ForStatement' || n.type === 'ForInStatement' || n.type === 'ForOfStatement' || n.type === 'SwitchStatement' || n.type === 'CatchClause') {
        /* var inside still goes to the function; let/const stay in the block (handled when walked) */
        for (const k in n) if (k !== 'type' && n[k] && typeof n[k] === 'object') visit(n[k], true);
        return;
      }
      if (n.type === 'ImportDeclaration') { n.specifiers.forEach((s) => scope.vars.add(s.local.name)); return; }
      for (const k in n) if (k !== 'type' && n[k] && typeof n[k] === 'object') visit(n[k], inBlock);
    };
    body.forEach((st) => visit(st, false));
  };
  const resolve = (name, scope) => { for (let s = scope; s; s = s.parent) if (s.vars.has(name)) return true; return GLOBALS.has(name); };
  const ref = (name, scope, n) => { if (!resolve(name, scope)) { const line = src.slice(0, n.start).split('\n').length; if (!out.has(name)) out.set(name, line); } };

  const walk = (n, scope, parent, key) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach((x) => walk(x, scope, parent, key)); return; }
    switch (n.type) {
      case 'Program': { const s = { vars: new Set(), parent: null }; hoist(n.body, s, s); n.body.forEach((x) => walk(x, s, n)); return; }
      case 'ImportDeclaration': return;
      case 'FunctionDeclaration': case 'FunctionExpression': case 'ArrowFunctionExpression': {
        const s = { vars: new Set(), parent: scope };
        if (n.type === 'FunctionExpression' && n.id) s.vars.add(n.id.name);
        n.params.forEach((p) => declPattern(p, (x) => s.vars.add(x)));
        n.params.forEach((p) => walkPatternDefaults(p, s));
        if (n.body.type === 'BlockStatement') { hoist(n.body.body, s, s); n.body.body.forEach((x) => walk(x, s, n.body)); } else walk(n.body, s, n);
        return;
      }
      case 'BlockStatement': case 'StaticBlock': { const s = { vars: new Set(), parent: scope }; letsOf(n.body, s); n.body.forEach((x) => walk(x, s, n)); return; }
      case 'SwitchStatement': { walk(n.discriminant, scope, n); const s = { vars: new Set(), parent: scope }; n.cases.forEach((c) => letsOf(c.consequent, s)); n.cases.forEach((c) => { walk(c.test, s, c); c.consequent.forEach((x) => walk(x, s, c)); }); return; }
      case 'ForStatement': case 'ForInStatement': case 'ForOfStatement': {
        const s = { vars: new Set(), parent: scope };
        const init = n.init || n.left;
        if (init && init.type === 'VariableDeclaration' && init.kind !== 'var') init.declarations.forEach((d) => declPattern(d.id, (x) => s.vars.add(x)));
        for (const k of ['init', 'left', 'test', 'update', 'right', 'body']) if (n[k]) walk(n[k], s, n, k);
        return;
      }
      case 'CatchClause': { const s = { vars: new Set(), parent: scope }; declPattern(n.param, (x) => s.vars.add(x)); walk(n.body, s, n); return; }
      case 'VariableDeclaration': n.declarations.forEach((d) => { walkPatternDefaults(d.id, scope); walk(d.init, scope, d); }); return;
      case 'ClassDeclaration': case 'ClassExpression': walk(n.superClass, scope, n); walk(n.body, scope, n); return;
      case 'MemberExpression': walk(n.object, scope, n); if (n.computed) walk(n.property, scope, n); return;
      case 'Property': if (n.computed) walk(n.key, scope, n); if (n.shorthand) ref(n.key.name, scope, n); else walk(n.value, scope, n); return;
      case 'MethodDefinition': case 'PropertyDefinition': if (n.computed) walk(n.key, scope, n); walk(n.value, scope, n); return;
      case 'LabeledStatement': walk(n.body, scope, n); return;
      case 'BreakStatement': case 'ContinueStatement': return;
      case 'Identifier': ref(n.name, scope, n); return;
      case 'JSXElement': {
        const nm = n.openingElement.name;
        if (nm.type === 'JSXIdentifier' && /^[A-Z]/.test(nm.name)) ref(nm.name, scope, nm);
        if (nm.type === 'JSXMemberExpression') { let o = nm; while (o.object) o = o.object; ref(o.name, scope, o); }
        n.openingElement.attributes.forEach((a) => { if (a.type === 'JSXSpreadAttribute') walk(a.argument, scope, a); else if (a.value) walk(a.value, scope, a); });
        n.children.forEach((c) => walk(c, scope, n));
        return;
      }
      case 'JSXExpressionContainer': walk(n.expression, scope, n); return;
      case 'JSXSpreadChild': walk(n.expression, scope, n); return;
      case 'JSXFragment': n.children.forEach((c) => walk(c, scope, n)); return;
      case 'JSXText': case 'JSXEmptyExpression': case 'Literal': case 'TemplateElement': return;
      default:
        for (const k in n) if (k !== 'type' && n[k] && typeof n[k] === 'object') walk(n[k], scope, n, k);
    }
  };
  function letsOf(body, s) {
    body.forEach((st) => {
      if (st.type === 'VariableDeclaration' && st.kind !== 'var') st.declarations.forEach((d) => declPattern(d.id, (x) => s.vars.add(x)));
      if (st.type === 'ClassDeclaration') s.vars.add(st.id.name);
      if (st.type === 'FunctionDeclaration' && st.id) s.vars.add(st.id.name);
    });
  }
  function walkPatternDefaults(p, s) {
    if (!p) return;
    if (p.type === 'AssignmentPattern') { walk(p.right, s, p); walkPatternDefaults(p.left, s); }
    else if (p.type === 'ObjectPattern') p.properties.forEach((q) => { if (q.computed) walk(q.key, s, q); walkPatternDefaults(q.type === 'RestElement' ? q.argument : q.value, s); });
    else if (p.type === 'ArrayPattern') p.elements.forEach((q) => walkPatternDefaults(q, s));
  }
  walk(ast, null, null);
  return out;
}
for (const f of process.argv.slice(2)) {
  const out = check(f);
  console.log(f.split(/[\\/]/).pop() + ': ' + (out.size ? [...out].map(([n, l]) => n + '@' + l).join(' ') : 'ok'));
}

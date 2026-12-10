/* Who may open what, on the built site (development only).
     node dev/built/gates.mjs
   Every page, script and app chunk, as a visitor, an associate and an admin,
   against what deploy/nginx.conf.template says. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './cdp.mjs';
const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const P = 5290, O = 'http://127.0.0.1:' + P;
await serve(P, 'react');
const token = async (who) => (await (await fetch(O + '/__fake/session/' + who)).json()).access_token;
const PEOPLE = { visitor: null, expired: 'x.y.practice', associate: await token('ana'), coach: await token('carlos.coach'), admin: await token('paula.admin') };
const get = async (u, t) => { const r = await fetch(O + u, { redirect: 'manual', headers: t ? { cookie: 'sc_at=' + t } : {} }); return r.status === 302 ? 'to ' + r.headers.get('location') : String(r.status); };
const pages = fs.readFileSync(path.join(app, 'pages.txt'), 'utf8').split(/\r?\n/).map((l) => l.replace(/#.*/, '').trim()).filter(Boolean).map((l) => l.split(/\s+/));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const chunks = walk(path.join(app, 'dist/app-assets')).map((f) => '/' + path.relative(path.join(app, 'dist'), f).replace(/\\/g, '/'));
const want = (kind, u, who) => {
  if (kind === 'public') return '200';
  if (who === 'visitor' || who === 'expired') return 'to /login.html?next=' + u;
  if (kind === 'staff' && who === 'associate') return 'to /profile.html';
  return '200';
};
let n = 0; const bad = [];
const check = async (kind, u, must) => { for (const [who, t] of Object.entries(PEOPLE)) { n++; const got = await get(u, t), w = must || want(kind, u, who); if (got !== w) bad.push([who, u, 'wanted ' + w, 'got ' + got]); } };
for (const [u, a] of pages) await check(a === 'public' || a === 'staff' ? a : 'user', u);
for (const u of chunks) await check(u.startsWith('/app-assets/u/') ? 'user' : u.startsWith('/app-assets/s/') ? 'staff' : 'public', u);
for (const u of ['/app/src/main.jsx', '/app/pages.txt', '/app/dist/index.html', '/deploy/setup.sh', '/supabase/migrations/0001_init.sql', '/.git/config', '/README.md', '/Docusign/PROMPT-docusign-world.md']) await check('', u, '404');
for (const u of ['/Docusign/docusign-app.js', '/Quialia/qualia-data.js', '/roles/lead-manager-sim.js', '/assets/js/workflow.js', '/assets/js/staff.js']) await check('user', u);
/* a public page's code must not need a private chunk */
const idx = fs.readFileSync(path.join(app, 'dist/index.html'), 'utf8');
const start = [...idx.matchAll(/\/app-assets\/[^"]+\.js/g)].map((m) => m[0]);
const seen = new Set(), todo = [...start];
while (todo.length) { const u = todo.pop(); if (seen.has(u)) continue; seen.add(u); const src = fs.readFileSync(path.join(app, 'dist', u), 'utf8');
  for (const m of src.matchAll(/(?:from|import)\s*["'`](\.{1,2}\/[^"'`]+\.js)["'`]/g)) todo.push(path.posix.join(path.posix.dirname(u), m[1])); }
const priv = [...seen].filter((u) => /\/(u|s)\//.test(u)); if (priv.length) bad.push(['visitor', priv.join(' '), 'loaded by a public page']);
console.log(n + ' checks, ' + pages.length + ' pages, ' + chunks.length + ' files of the app; wrong: ' + bad.length); bad.slice(0, 40).forEach((b) => console.log(' ', b.join(' | ')));
process.exit(bad.length ? 1 : 0);

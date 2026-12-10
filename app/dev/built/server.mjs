/* ══════════════════════════════════════════════════════════
   The built site, on this computer (development only).
   Follows deploy/nginx.conf.template rule by rule: which addresses are
   public, which need a session or a staff session (asked to the same
   database functions, sc_require_user and sc_require_staff), what is
   never served, and the address of each page in app/pages.txt. The API
   is the practice one (dev/fake), on the same origin, as on our server.

     node dev/built/server.mjs 5201 react    the React build (app/dist)
     node dev/built/server.mjs 5202 plain    the plain pages, as today

   Only for the checks, and not on our server: /__fake (practice people,
   request log, reset), /dev (the flows) and /__legacy (the plain page).
   It is not nginx: it shows the rules are right, not that nginx reads
   the file. For that, "nginx -t" runs when deploy/web-conf.sh installs it.
   ══════════════════════════════════════════════════════════ */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handle, log } from '../fake/rest.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const app = path.resolve(here, '../..'), site = path.resolve(app, '..'), dist = process.env.DIST ? path.resolve(process.env.DIST) : path.join(app, 'dist');
const port = +process.argv[2] || 5201, mode = process.argv[3] || 'react';

const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.txt': 'text/plain' };
const PUBLIC_EXT = /\.(css|png|jpe?g|webp|svg|gif|ico|woff2?|ttf|otf)$/i;

/* the same lines deploy/web-conf.sh writes */
const REACT = new Map();
if (mode === 'react') {
  for (const l of fs.readFileSync(path.join(app, 'pages.txt'), 'utf8').split(/\r?\n/)) {
    const f = l.replace(/#.*/, '').trim().split(/\s+/);
    if (f.length >= 2) REACT.set(f[0], f[1] === 'staff' ? 'staff' : f[1] === 'public' ? null : 'user');
  }
}

/* auth_request: the session cookie, checked by the database function */
async function gate(req, kind) {
  const c = /(?:^|;\s*)sc_at=([^;]*)/.exec(req.headers.cookie || '');
  if (!c || !c[1]) return 401;
  let out = '';
  const res = { statusCode: 200, setHeader() {}, end(b) { out = b || ''; } };
  await handle({ url: '/rest/v1/rpc/sc_require_' + kind, method: 'GET', headers: { authorization: 'Bearer ' + c[1] } }, res);
  /* the server's own checks are not requests of the page */
  const L = log();
  for (let i = L.length - 1; i >= 0; i--) if (L[i].path === '/rest/v1/rpc/sc_require_' + kind) { L.splice(i, 1); break; }
  if (res.statusCode === 200) return 200;
  return /PT403/.test(out) ? 403 : 401;
}

function send(res, file, { expires } = {}) {
  const ext = path.extname(file).toLowerCase();
  const type = MIME[ext] || 'application/octet-stream';
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', expires ? 'max-age=' + expires : PUBLIC_EXT.test(file) ? 'max-age=604800' : 'no-cache');
  if (type === 'text/html') {   /* sub_filter */
    res.end(fs.readFileSync(file, 'utf8').replace('<head>', '<head><script>window.SC_BACKEND={key:"practice"};</script>'));
    return;
  }
  fs.createReadStream(file).pipe(res);
}
const isFile = (f) => { try { return fs.statSync(f).isFile(); } catch (e) { return false; } };
const isDir = (f) => { try { return fs.statSync(f).isDirectory(); } catch (e) { return false; } };
const inside = (root, u) => { const f = path.join(root, u); return f === root || f.startsWith(root + path.sep) ? f : null; };
/* the server's disk tells A from a; this one's does not: a wrong capital must fail here too */
function sameCase(f) {
  let dir = site;
  for (const part of path.relative(site, f).split(path.sep)) {
    if (!part || part === '..') return true;
    if (!fs.readdirSync(dir).includes(part)) return false;
    dir = path.join(dir, part);
  }
  return true;
}
function tryFiles(u, list) {
  for (const t of list) {
    const f = inside(site, t === 'dir' ? u.replace(/\/?$/, '/index.html') : u + t);
    if (f && (t !== 'dir' || isDir(path.dirname(f))) && isFile(f) && sameCase(f)) return f;
  }
  return null;
}

const missing = new Set();
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    const u = decodeURIComponent(url.pathname);
    const go = (to) => { res.statusCode = 302; res.setHeader('Location', to); res.end(); };
    const none = () => { missing.add(u); res.statusCode = 404; res.end('404'); };

    /* for the checks only */
    if (u === '/__missing') { res.end(JSON.stringify([...missing])); return; }
    if (u === '/__blank') { res.setHeader('Content-Type', 'text/html'); res.end('<!doctype html><title>blank</title><body></body>'); return; }
    if (u.startsWith('/__fake/')) return void await handle(req, res);
    if (u.startsWith('/dev/')) { const f = inside(app, u); if (!f || !isFile(f)) return none(); res.setHeader('Content-Type', 'text/javascript'); res.setHeader('Cache-Control', 'no-store'); return void fs.createReadStream(f).pipe(res); }
    if (u.startsWith('/__legacy/')) { const f = tryFiles(u.slice(9), ['', 'dir', '.html']); return f ? send(res, f) : none(); }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    const allowed = async (kind) => {
      if (!kind) return true;
      const s = await gate(req, kind);
      if (s === 200) return true;
      go(s === 403 ? '/profile.html' : '/login.html?next=' + u);
      return false;
    };
    const file = (f, o) => (f ? send(res, f, o) : none());

    /* location = */
    if (mode === 'react' && REACT.has(u)) { if (await allowed(REACT.get(u))) file(path.join(dist, 'index.html')); return; }
    if (mode === 'plain' && u === '/') return file(path.join(site, 'index.html'));
    if (mode === 'plain' && (u === '/index.html' || u === '/login.html')) return file(path.join(site, u));
    if (u === '/login') return go('/login.html' + url.search);
    /* location ^~ */
    if (u.startsWith('/app-assets/')) {
      const kind = u.startsWith('/app-assets/u/') ? 'user' : u.startsWith('/app-assets/s/') ? 'staff' : null;
      if (await allowed(kind)) { const f = inside(dist, u); file(f && isFile(f) ? f : null, { expires: 2592000 }); }
      return;
    }
    /* location ~ in the order of the file */
    if (/^\/(\.|deploy\/|supabase\/|app\/|scratch|archive\/|skills-source\/|tools\/|README|CONTRIBUTING)/.test(u)) return none();
    if (/\.(md|sh|py|sql|env|log|bak)$/i.test(u)) return none();
    if (/^\/(auth|rest|functions|storage|realtime|graphql|pg)\/v1\//.test(u)) return void await handle(req, res);
    if (/^\/assets\/js\/(app-core|site|home|courses|learn-dash|sc-db)\.js$/.test(u)) return file(tryFiles(u, ['']));
    if (PUBLIC_EXT.test(u)) return file(tryFiles(u, ['']));
    if (/^\/(associates|admin|coach)(\.html)?$/.test(u)) { if (await allowed('staff')) file(tryFiles(u, ['', '.html'])); return; }
    /* location / */
    if (await allowed('user')) file(tryFiles(u, ['', 'dir', '.html']));
  } catch (e) { res.statusCode = 500; res.end(String(e && e.stack)); }
});
server.listen(port, () => { console.log('ready ' + mode + ' ' + port); if (process.send) process.send('ready'); });

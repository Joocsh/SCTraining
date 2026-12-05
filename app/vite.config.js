/* ══════════════════════════════════════════════════════════
   Skill Cloud Academy · React build
   The pages move from plain HTML to React one at a time. pages.txt lists
   the ones already in React and who may open them; every other path is
   still the plain HTML page in the repo root.

   Built files go to dist/: index.html plus app-assets/. Code that belongs
   to signed-in pages is written to app-assets/u/ and staff pages to
   app-assets/s/, so the web server can refuse those files to a browser
   without the right session (see deploy/nginx.conf.template).
   ══════════════════════════════════════════════════════════ */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..');

/* "path access" per line, # comments */
function readPages() {
  return fs.readFileSync(path.join(here, 'pages.txt'), 'utf8').split(/\r?\n/)
    .map((l) => l.replace(/#.*/, '').trim()).filter(Boolean)
    .map((l) => { const [p, access] = l.split(/\s+/); return { path: p, access }; });
}

/* where a chunk goes: staff-only code, signed-in code, or public */
function gateDir(ids) {
  const norm = ids.map((id) => id.replace(/\\/g, '/'));
  /* the hosted test drives and simulations (their HTML read as text) are signed-in pages too */
  const user = norm.some((id) => id.includes('/src/pages/user/') || /\.html\?raw$/.test(id));
  const staff = norm.some((id) => id.includes('/src/pages/staff/'));
  /* the app itself (routes, session, the page list) is loaded on every page, public ones too */
  if (norm.some((id) => id.endsWith('/src/App.jsx'))) return 'app-assets/';
  if (user) return 'app-assets/u/';      /* shared with a signed-in page: any session may load it */
  if (staff) return 'app-assets/s/';
  return 'app-assets/';
}

/* Local development: the pages not moved yet are served from the repo root
   exactly as the web server serves them, so links between old and new pages work. */
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.pdf': 'application/pdf',
  '.mp4': 'video/mp4', '.ttf': 'font/ttf' };
/* With the cookie sc_fake=1 (dev/mock.js sets it) every page, plain or React, talks to
   the practice API in dev/fake instead of the real database, the way nginx points the
   pages at our server's API with window.SC_BACKEND. */
const PRACTICE = '<script>if (/(^|; )sc_fake=1/.test(document.cookie)) window.SC_BACKEND = { key: "practice", url: location.origin + "/__fake" };</script>';

function legacyPages() {
  return {
    name: 'sc-legacy-pages',
    apply: 'serve',
    transformIndexHtml: (html) => html.replace('<head>', '<head>' + PRACTICE),
    configureServer(server) {
      server.middlewares.use('/__fake', async (req, res) => {
        const { handle } = await server.ssrLoadModule(path.join(here, 'dev/fake/rest.js'));
        req.url = '/__fake' + req.url;
        handle(req, res).catch((e) => { res.statusCode = 500; res.end(String(e && e.message)); });
      });
      /* the page converters (dev/convert) write the React source they generate, under src/ only */
      server.middlewares.use('/__dev/write', (req, res) => {
        let body = '';
        req.on('data', (c) => { body += c; });
        req.on('end', () => {
          try {
            const { file, content } = JSON.parse(body);
            const out = path.resolve(here, 'src', file);
            if (!out.startsWith(path.join(here, 'src') + path.sep)) throw new Error('outside src/');
            fs.mkdirSync(path.dirname(out), { recursive: true });
            fs.writeFileSync(out, content);
            res.end('ok');
          } catch (e) { res.statusCode = 400; res.end(String(e.message)); }
        });
      });
      server.middlewares.use((req, res, next) => {
        let url = decodeURIComponent((req.url || '/').split('?')[0]);
        /* /__legacy/<page>: the plain HTML page, to compare it with its React version */
        const legacy = url.startsWith('/__legacy/');
        if (legacy) url = url.slice('/__legacy'.length);
        else if (/^\/(@|src\/|node_modules\/|app-assets\/)/.test(url)) return next();
        else if (readPages().some((p) => p.path === url)) return next();
        let file = path.join(repo, url);
        if (!file.startsWith(repo + path.sep)) return next();
        if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
        if (!fs.existsSync(file) && fs.existsSync(file + '.html')) file += '.html';
        if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
        const ext = path.extname(file).toLowerCase();
        res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
        if (ext === '.html') { res.end(fs.readFileSync(file, 'utf8').replace('<head>', '<head>' + PRACTICE)); return; }
        fs.createReadStream(file).pipe(res);
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), legacyPages()],
  server: { port: 5173, fs: { allow: [repo] } },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsDir: 'app-assets',
    rollupOptions: {
      output: {
        entryFileNames: 'app-assets/[name]-[hash].js',
        chunkFileNames: (chunk) => gateDir(chunk.moduleIds || []) + '[name]-[hash].js',
        assetFileNames: 'app-assets/[name]-[hash][extname]'
      }
    }
  }
});

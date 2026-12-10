/* A separate, invisible Chrome for the checks (its own empty profile, never the
   person's), driven over the DevTools protocol. No packages needed. */
import { spawn, fork } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((f) => fs.existsSync(f));
process.setMaxListeners(100);
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function serve(port, mode) {
  return new Promise((res, rej) => {
    const p = fork(path.join(here, 'server.mjs'), [String(port), mode], { silent: true });
    let err = ''; p.stderr.on('data', (d) => { err += d; });
    p.on('message', () => res(p)); p.on('exit', (c) => rej(new Error('server ' + port + ' stopped: ' + c + ' ' + err.slice(0, 500))));
    process.on('exit', () => p.kill());
  });
}

export async function browser() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'sc-check-'));
  const p = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-extensions',
    '--disable-sync', '--mute-audio', '--hide-scrollbars=false', '--window-size=1400,1000', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const ws = await new Promise((res, rej) => {
    let buf = '';
    p.stderr.on('data', (d) => { buf += d; const m = /ws:\/\/\S+/.exec(buf); if (m) res(m[0]); });
    p.on('exit', () => rej(new Error('Chrome did not start: ' + buf.slice(0, 400))));
  });
  process.on('exit', () => p.kill());
  const sock = new WebSocket(ws);
  await new Promise((r) => { sock.onopen = r; });
  let id = 0; const calls = new Map(), subs = new Map();
  sock.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) { const c = calls.get(m.id); calls.delete(m.id); if (c) (m.error ? c.rej(new Error(m.error.message)) : c.res(m.result)); return; }
    const s = subs.get(m.sessionId); if (s) s.forEach((f) => f(m.method, m.params));
  };
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const i = ++id; calls.set(i, { res, rej }); sock.send(JSON.stringify({ id: i, method, params, sessionId })); });

  async function page({ width = 1280, height = 800, dpr = 1, mobile = false, inject = '', block = [] } = {}) {
    const { browserContextId } = await send('Target.createBrowserContext');
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const on = []; subs.set(sessionId, on);
    const s = (m, a) => send(m, a, sessionId);
    const errors = [];
    on.push((m, a) => { if (m === 'Page.javascriptDialogOpening') s('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
    await s('Page.enable'); await s('Runtime.enable'); await s('Network.enable');
    await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile });
    if (mobile) await s('Emulation.setTouchEmulationEnabled', { enabled: true });
    if (block.length) await s('Network.setBlockedURLs', { urls: block });
    await send('Browser.setDownloadBehavior', { behavior: 'deny', browserContextId }).catch(() => {});
    if (inject) await s('Page.addScriptToEvaluateOnNewDocument', { source: inject });
    const pg = {
      on: (f) => on.push(f), send: s, errors,
      async goto(url, ms = 30000) {
        const loaded = new Promise((r) => { const f = (m) => { if (m === 'Page.loadEventFired') { on.splice(on.indexOf(f), 1); r(); } }; on.push(f); });
        const n = await s('Page.navigate', { url });
        if (n.errorText) throw new Error(n.errorText + ' ' + url);
        await Promise.race([loaded, wait(ms)]);
      },
      async eval(expression, ms = 60000) {
        let t;
        const r = await Promise.race([s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }),
          new Promise((_, rej) => { t = setTimeout(() => rej(new Error('no answer in ' + ms / 1000 + ' s: ' + expression.slice(0, 80))), ms); })]).finally(() => clearTimeout(t));
        if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text);
        return r.result.value;
      },
      async shot(file) { const r = await s('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(file, Buffer.from(r.data, 'base64')); },
      close: () => send('Target.disposeBrowserContext', { browserContextId }).catch(() => {})
    };
    return pg;
  }
  return { page, close: async () => { try { await send('Browser.close'); } catch (e) { /* gone */ } p.kill(); await wait(500); try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* in use */ } } };
}

/* signed in as a practice person, as after a real sign in (see dev/flowcheck.js signIn) */
export async function signIn(pg, origin, person) {
  await pg.goto(origin + '/__blank');
  await pg.eval(`(async () => { localStorage.clear(); sessionStorage.clear(); const m = await import('/dev/mock.js'); m.signOut(); ${person ? `await m.practice('${person}');` : ''} await m.fresh(); })()`);
  if (!person) return;
  await pg.goto(origin + '/login.html');
  for (let i = 0; i < 100; i++) { await wait(100); let p = ''; try { p = await pg.eval('location.pathname + (location.href === "about:blank" ? "login.html" : "")', 5000); } catch (e) { continue; } if (!/login\.html/.test(p)) break; }
  await wait(2500);
}

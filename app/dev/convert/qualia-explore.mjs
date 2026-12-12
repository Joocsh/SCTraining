/* Qualia (development only): play some walk steps on one version and print the controls
   then on screen, to write dev/built/walks/qualia.mjs.
     node dev/convert/qualia-explore.mjs plain|react steps.json [filter regex] */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, browser, signIn, wait } from '../built/cdp.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const [mode, file, filter] = process.argv.slice(2);
const steps = JSON.parse(fs.readFileSync(file, 'utf8'));
const port = 5920;
await serve(port, mode);
const O = 'http://127.0.0.1:' + port;
const ch = await browser();
let inject = fs.readFileSync(path.join(here, '../built/inpage.js'), 'utf8').replace('__BASE__', String(Date.now()));
/* TIMERS=1: note where every timer comes from (window.__timers) */
if (process.env.TIMERS) inject += ';(() => { window.__timers = []; for (const k of ["setTimeout", "setInterval", "requestAnimationFrame", "requestIdleCallback"]) { const f = window[k]; window[k] = function (...a) { const id = f.apply(this, a); window.__timers.push(id + " " + k + " " + (new Error().stack || "").split("\\n").slice(2, 5).map((s) => s.trim()).join(" < ")); return id; }; } })();';
const p = await ch.page({ width: 1280, height: 800, inject, block: ['*fonts.googleapis.com*', '*fonts.gstatic.com*'] });
await signIn(p, O, 'paula.admin');
await p.goto(O + '/__blank');
await p.eval(`(async () => { for (const st of [localStorage, sessionStorage]) Object.keys(st).filter((k) => !/^(__|scc_|sb-)/.test(k)).forEach((k) => st.removeItem(k)); await fetch('/__fake/reset', { method: 'POST' }); })()`);
/* PRESET=walkfile.mjs: save that walk's `preset` (localStorage) before the page loads */
if (process.env.PRESET) {
  const { preset = {} } = await import(new URL(process.env.PRESET, 'file:///' + process.cwd().replace(/\\/g, '/') + '/').href);
  await p.eval('(() => { const s = ' + JSON.stringify(preset) + '; for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); })()');
}
await p.goto(O + '/Quialia/testdrive-qualia.html');
await wait(300);
await p.eval('__t.start(' + Math.floor(Date.now() / 60000) * 60000 + ')');
let keys = (await p.eval('__t.list()')).map((x) => x[0]);
for (const st of steps) {
  if (st && st.wait) { await p.eval('__t.settle(' + st.wait + ')'); keys = (await p.eval('__t.list()')).map((x) => x[0]); continue; }
  if (st && st.do) await p.eval('__t.value = ' + JSON.stringify(st.value));
  const [pat, ms] = Array.isArray(st) ? st : st && st.do ? [st.do, st.ms || 0] : [st, 0];
  const optional = pat.startsWith('?');
  const re = new RegExp(optional ? pat.slice(1) : pat, 'i');
  const key = keys.find((k) => re.test(k));
  if (!key) { if (optional) { console.log('(skipped)', pat); continue; } console.log('STUCK at', pat); break; }
  console.log('>', key.slice(0, 150));
  const r = await p.eval('__t.act(' + JSON.stringify(key) + ')');
  if (r.notes && r.notes.length) console.log('   notes', JSON.stringify(r.notes).slice(0, 300));
  if (r.left) console.log('   left', r.left);
  if (ms) await p.eval('__t.settle(' + ms + ')');
  keys = (await p.eval('__t.list()')).map((x) => x[0]);
  if (process.env.TIP) console.log('   tip:', await p.eval("(document.getElementById('simWalkTipBody') || {}).innerText || ''").then((t) => t.replace(/\s+/g, ' ').slice(0, 300)));
}
const fre = filter ? new RegExp(filter, 'i') : null;
console.log('---- controls');
const seen = {};
for (const k of keys) {
  if (fre && !fre.test(k)) continue;
  const t = k.replace(/ §\d+$/, '').replace(/\d+/g, '0');
  seen[t] = (seen[t] || 0) + 1;
  if (seen[t] > 2) continue;
  console.log(k.slice(0, 220));
}
if (process.env.EVAL) console.log('---- eval', JSON.stringify(await p.eval(fs.readFileSync(process.env.EVAL, 'utf8'))));
console.log('---- errors', JSON.stringify(await p.eval('__t.errors')));
console.log('---- text', (await p.eval('document.body.innerText')).replace(/\s+/g, ' ').slice(0, +(process.env.TEXT || 600)));
await ch.close();
process.exit(0);

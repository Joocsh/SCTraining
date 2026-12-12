/* Qualia (development only): open the plain page and the React one side by side, run
   some script on both and print the console errors and what it returned.
     node dev/convert/qualia-smoke.mjs [file with an expression to evaluate after load] */
import fs from 'node:fs';
import { serve, browser, signIn, wait } from '../built/cdp.mjs';

const base = 5920;
await Promise.all([serve(base, 'plain'), serve(base + 1, 'react')]);
const ch = await browser();
const expr = process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') : 'document.body.innerText.slice(0, 400)';
const out = [];
for (const [name, origin] of [['plain', 'http://127.0.0.1:' + base], ['react', 'http://127.0.0.1:' + (base + 1)]]) {
  const p = await ch.page({ width: 1280, height: 800 });
  const errs = [];
  p.on((m, a) => {
    if (m === 'Runtime.exceptionThrown') errs.push('EXC ' + ((a.exceptionDetails.exception && a.exceptionDetails.exception.description) || a.exceptionDetails.text).slice(0, 600));
    if (m === 'Runtime.consoleAPICalled' && (a.type === 'error' || a.type === 'warning')) errs.push(a.type + ' ' + a.args.map((x) => x.value || x.description).join(' ').slice(0, 600));
  });
  await signIn(p, origin, 'paula.admin');
  await p.goto(origin + '/Quialia/testdrive-qualia.html' + (process.argv[3] || ''));
  await wait(2500);
  let r;
  try { r = await p.eval(expr); } catch (e) { r = 'EVAL ERROR ' + e.message; }
  out.push([name, errs, r]);
  await p.close();
}
for (const [n, e, r] of out) console.log('=====', n, '\n', e.join('\n '), '\n---\n', typeof r === 'string' ? r : JSON.stringify(r, null, 1));
await ch.close();
process.exit(0);

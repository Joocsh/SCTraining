/* ══════════════════════════════════════════════════════════
   A case played to the end, on the plain page and the React one (development only).
     node dev/built/walk.mjs propertymanager            every walk of dev/built/walks/propertymanager.mjs
     node dev/built/walk.mjs propertymanager mobile     one size
   deep.mjs explores at random and seldom gets to the end of a case that needs
   its steps in order. A walk is that order: each step names a control by a
   pattern of its name (the same names deep.mjs uses) and does it on both;
   after each one the whole page, what it saved in the browser, where a click
   would go and the messages must be the same, and so must the controls.
   A step is  'pattern'  or  ['pattern', ms]  (then let the clock run ms more),
   or  { wait: ms },  or  { do: 'pattern', value: 'what to type' }  (add  pause: ms  to let real time pass and then wait until both pages are still, for a smooth scroll);  a pattern starting with ? may be missing.
   A walk opens the file's  page,  or its own when its list of steps carries one (steps.page). Results: dev/built/results/walk-<name>-<size>.json
   ══════════════════════════════════════════════════════════ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { serve, browser, signIn, wait } from './cdp.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, 'results'); fs.mkdirSync(OUT, { recursive: true });
const SIZES = { desktop: { width: 1280, height: 800, dpr: 1 }, mobile: { width: 375, height: 812, dpr: 2, mobile: true } };
const BLOCK = ['*fonts.googleapis.com*', '*fonts.gstatic.com*'];
const BOTH = (a, b) => Promise.all([a, b]);

const [name, ...rest] = process.argv.slice(2);
const { page, walks, person = 'paula.admin' } = await import(pathToFileURL(path.join(here, 'walks', name + '.mjs')).href);
const sizes = rest.filter((a) => SIZES[a]).length ? rest.filter((a) => SIZES[a]) : Object.keys(SIZES);
const only = rest.filter((a) => !SIZES[a]);

const base = +process.env.PORT || 5400;
await BOTH(serve(base, 'plain'), serve(base + 1, 'react'));
const OL = 'http://127.0.0.1:' + base, OR = 'http://127.0.0.1:' + (base + 1);
const ch = await browser();
let bad = 0;

for (const size of sizes) for (const [wname, steps] of Object.entries(walks).filter(([w]) => !only.length || only.includes(w))) {
  const inject = fs.readFileSync(path.join(here, 'inpage.js'), 'utf8').replace('__BASE__', String(Date.now()));
  const o = { ...SIZES[size], inject, block: BLOCK };
  const L = await ch.page(o), R = await ch.page(o);
  const at = steps.page || page;
  const res = { page: at, walk: wname, size, steps: 0, diffs: [], stuck: null, trace: [] };
  const diff = (what, at, a, b) => { res.diffs.push({ step: res.steps, what, at, plain: a, react: b }); };
  await BOTH(signIn(L, OL, person), signIn(R, OR, person));
  for (const [p, O] of [[L, OL], [R, OR]]) {
    await p.goto(O + '/__blank');
    await p.eval(`(async () => { for (const st of [localStorage, sessionStorage]) Object.keys(st).filter((k) => !/^(__|scc_|sb-)/.test(k)).forEach((k) => st.removeItem(k)); await fetch('/__fake/reset', { method: 'POST' }); })()`);
  }
  await BOTH(L.goto(OL + at), R.goto(OR + at));
  await wait(300);
  const t0 = Math.floor(Date.now() / 60000) * 60000;
  const go = async (p) => { for (let i = 0; i < 20; i++) { try { return await p.eval('__t.start(' + t0 + ')'); } catch (e) { if (i === 19) throw e; await wait(500); } } };
  await BOTH(go(L), go(R));

  async function check(at) {
    const [a, b] = await BOTH(L.eval('__t.snap()'), R.eval('__t.snap()'));
    if (a[0] !== b[0]) {
      const [x, y] = await BOTH(L.eval('__t.lines'), R.eval('__t.lines'));
      const i = x.findIndex((l, k) => l !== y[k]);
      diff('screen (' + x.length + '/' + y.length + ' elements)', at, x.slice(Math.max(i, 0), i + 3), y.slice(Math.max(i, 0), i + 3));
    }
    if (a[2] !== b[2]) {
      const [x, y] = await BOTH(L.eval('__t.kept'), R.eval('__t.kept'));
      const i = x.findIndex((l, k) => l !== y[k]);
      const p = x[i] || '', q = y[i] || ''; let c = 0; while (c < p.length && p[c] === q[c]) c++;
      const from = Math.max(0, c - 80);
      diff('saved in the browser', at, (from ? '…' : '') + p.slice(from, from + 400), (from ? '…' : '') + q.slice(from, from + 400));
    }
    const [l, r] = await BOTH(L.eval('__t.list()'), R.eval('__t.list()'));
    const ks = l.map((x) => x[0]), kr = r.map((x) => x[0]);
    if (String(ks) !== String(kr)) diff('controls', at, ks.filter((x) => !kr.includes(x)).slice(0, 4), kr.filter((x) => !ks.includes(x)).slice(0, 4));
    return ks;
  }

  let keys = await check('start');
  for (const st of steps) {
    res.steps++;
    if (st && st.wait) { await BOTH(L.eval('__t.settle(' + st.wait + ')'), R.eval('__t.settle(' + st.wait + ')')); keys = await check('wait ' + st.wait); continue; }
    /* { do: 'fill …', value: '5' }: fill that field with this value */
    if (st && st.do) { await BOTH(L.eval('__t.value = ' + JSON.stringify(st.value)), R.eval('__t.value = ' + JSON.stringify(st.value))); }
    const [pat, ms] = Array.isArray(st) ? st : st && st.do ? [st.do, st.ms || 0] : [st, 0];
    /* '?pattern': a step that one width does not have (both versions must agree on that) */
    const optional = pat.startsWith('?');
    const re = new RegExp(optional ? pat.slice(1) : pat, 'i');
    const key = keys.find((k) => re.test(k));
    if (!key && optional) { res.trace.push('(skipped) ' + pat); continue; }
    if (!key) { res.stuck = { step: res.steps, pattern: pat, controls: keys }; break; }
    res.trace.push(key.slice(0, 160));
    const [a, b] = await BOTH(L.eval('__t.act(' + JSON.stringify(key) + ')'), R.eval('__t.act(' + JSON.stringify(key) + ')'));
    if (!!a.missing !== !!b.missing) diff('a control is missing', key, !!a.missing, !!b.missing);
    if (a.left !== b.left) diff('where the click goes', key, a.left, b.left);
    if (String(a.notes) !== String(b.notes)) diff('messages and files', key, a.notes, b.notes);
    if (ms) await BOTH(L.eval('__t.settle(' + ms + ')'), R.eval('__t.settle(' + ms + ')'));
    /* { do: 'pattern', pause: ms }: real time too (a smooth scroll runs on the browser's clock, not the page's) */
    if (st && st.pause) {
      await wait(st.pause);
      /* and until both pages have stopped moving (a long scroll on a busy machine takes longer) */
      for (let k = 0; k < 10; k++) {
        const [a1, b1] = await BOTH(L.eval('__t.snap()'), R.eval('__t.snap()'));
        await wait(300);
        const [a2, b2] = await BOTH(L.eval('__t.snap()'), R.eval('__t.snap()'));
        if (a1[0] === a2[0] && b1[0] === b2[0]) break;
      }
    }
    keys = await check(key);
  }
  const [ea, eb] = await BOTH(L.eval('__t.errors'), R.eval('__t.errors'));
  const ua = [...new Set(ea)].sort(), ub = [...new Set(eb)].sort();
  if (String(ua) !== String(ub)) diff('errors', 'end', ua, ub);
  res.errors = ub;
  fs.writeFileSync(path.join(OUT, 'walk-' + name + '-' + wname + '-' + size + '.json'), JSON.stringify(res, null, 1));
  if (res.diffs.length || res.stuck) bad++;
  console.log(`${name} ${wname} ${size}: ${res.steps}/${steps.length} steps${res.stuck ? ' STUCK at ' + res.stuck.pattern : ''}, ${res.diffs.length} differences`);
  for (const d of res.diffs.slice(0, 3)) console.log('   step ' + d.step + ' ' + d.what + ' | ' + String(d.at).slice(-120) + '\n     P ' + JSON.stringify(d.plain).slice(0, 400) + '\n     R ' + JSON.stringify(d.react).slice(0, 400));
  await L.close(); await R.close();
}
await ch.close();
process.exit(bad ? 1 : 0);

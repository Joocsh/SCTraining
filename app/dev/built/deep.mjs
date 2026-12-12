/* ══════════════════════════════════════════════════════════
   Every control of the hosted pages (development only).
     node dev/built/deep.mjs                      all of them, both sizes
     node dev/built/deep.mjs qualia desktop       some
   Opens the plain page and the built React one side by side and goes
   through the page the way a person exploring it would: clicks every
   control, fills every field and picks every option it can find, in every
   screen those lead to (it goes back, or starts again, to reach what is
   left). Each action is done on both, and after each one the whole page,
   what the page saved in the browser, where a click would go, files,
   messages and errors must be the same. At the end, so must the requests.
   A long list of the same thing (the rows of a table) is tried 40 times,
   and counted. Results: dev/built/results/.
   ══════════════════════════════════════════════════════════ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, browser, signIn, wait } from './cdp.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, 'results'); fs.mkdirSync(OUT, { recursive: true });
const SAME = 40, MAXSTEPS = +process.env.STEPS || 6000, MAXSTARTS = +process.env.STARTS || 120, WORKERS = +process.env.WORKERS || 6;
const PAGES = ['testdrive-followupboss', 'testdrive-propertymanager', 'testdrive-sierra', 'testdrive-turbotenant', 'QuickBooks/testdrive-quickbooks', 'AppFolio/testdrive-appfolio',
  'Docusign/testdrive-docusign', 'Quialia/testdrive-qualia', 'roles/transaction-coordinator', 'roles/listing-coordinator', 'roles/property-manager', 'roles/cfo-bookkeeper', 'roles/lead-manager', 'roles/admin-social'];
const SIZES = { desktop: { width: 1280, height: 800, dpr: 1 }, mobile: { width: 375, height: 812, dpr: 2, mobile: true } };
const JOBS = [];
for (const size of Object.keys(SIZES)) for (const p of PAGES) JOBS.push({ page: '/' + p + '.html', name: p.replace(/^.*\//, ''), size, person: 'paula.admin' });
for (const size of Object.keys(SIZES)) JOBS.push({ page: '/roles/transaction-coordinator.html', name: 'transaction-coordinator-associate', size, person: 'ana' });
const args = process.argv.slice(2);
const jobs = JOBS.filter((j) => !args.length || ((args.some((a) => !SIZES[a]) ? args.filter((a) => !SIZES[a]).some((a) => j.name.includes(a)) : true) && (args.some((a) => SIZES[a]) ? args.includes(j.size) : true)));
const LAST = /sign ?out|log ?out|signOut|logout/i;   /* ends the session: tried at the end */
/* fonts from the internet: the same fallback on both, whatever the connection */
const BLOCK = ['*fonts.googleapis.com*', '*fonts.gstatic.com*'];
const BOTH = (a, b) => Promise.all([a, b]);

async function run(job, ch, OL, OR) {
  const t0 = Date.now();
  const inject = fs.readFileSync(path.join(here, 'inpage.js'), 'utf8').replace('__BASE__', String(Date.now()));
  const o = { ...SIZES[job.size], inject, block: BLOCK };
  const L = await ch.page(o), R = await ch.page(o);
  const res = { ...job, steps: 0, starts: 0, controls: 0, tried: 0, forced: 0, diffs: [], notReached: [], sameKind: 0, errors: [], requests: null };
  const save = () => fs.writeFileSync(path.join(OUT, job.name + '-' + job.size + '.json'), JSON.stringify({ ...res, minutes: +((Date.now() - t0) / 60000).toFixed(1) }, null, 1));
  const known = new Map();   /* key → { tmpl, from, at, done, fails } */
  const kinds = new Map();
  let visible = [], order = 0, trace = [], session = null, signedAt = 0;
  const diff = (what, at, a, b) => { res.diffCount = (res.diffCount || 0) + 1; if (res.diffs.length < 40) res.diffs.push({ step: res.steps, what, at: String(at).slice(-200), plain: a, react: b, before: trace.slice(-8).map((x) => x.slice(-140)) }); };

  async function compare(at) {
    let [a, b] = await BOTH(L.eval('__t.snap()'), R.eval('__t.snap()'));
    if (a[0] !== b[0] || a[2] !== b[2]) {   /* a picture or an answer still on its way? */
      for (let k = 0; k < 3 && (a[0] !== b[0] || a[2] !== b[2]); k++) { await wait(400); await BOTH(L.eval('__t.settle(1600)'), R.eval('__t.settle(1600)')); [a, b] = await BOTH(L.eval('__t.snap()'), R.eval('__t.snap()')); }
    }
    if (a[0] !== b[0]) {
      const [x, y] = await BOTH(L.eval('__t.lines'), R.eval('__t.lines'));
      const i = x.findIndex((l, k) => l !== y[k]);
      diff('screen (' + x.length + '/' + y.length + ' elements)', at, i < 0 ? x.slice(-1) : x.slice(Math.max(i, 0), i + 3), i < 0 ? y.slice(x.length, x.length + 3) : y.slice(i, i + 3));
    }
    if (a[2] !== b[2]) {
      const [x, y] = await BOTH(L.eval('__t.kept'), R.eval('__t.kept'));
      let i = x.findIndex((l, k) => l !== y[k]); if (i < 0) i = x.length;   /* (or one has more) */
      diff('saved in the browser', at, (x[i] || '').slice(0, 400), (y[i] || '').slice(0, 400));
    }
  }
  async function look(from) {
    const [l, r] = await BOTH(L.eval('__t.list()'), R.eval('__t.list()'));
    const ks = l.map((x) => x[0]), kr = r.map((x) => x[0]);
    if (String(ks) !== String(kr)) diff('controls', from || 'start', ks.filter((x) => !kr.includes(x)).slice(0, 4), kr.filter((x) => !ks.includes(x)).slice(0, 4));
    order++;
    visible = l;
    for (const [key, tmpl] of l) if (!known.has(key)) {
      const n = (kinds.get(tmpl) || 0) + 1; kinds.set(tmpl, n);
      known.set(key, { tmpl, from, at: order, done: n > SAME ? 'same' : null, soft: 0, hard: 0, trace, upTo: trace.length });
      if (n > SAME) res.sameKind++;
    }
    res.controls = known.size;
  }
  async function start() {
    res.starts++;
    if (res.starts > 1) await finishPart();
    trace = [];
    /* signed in once; every other start puts that browser and the seeded data back */
    if (!session || Date.now() - signedAt > 30 * 60000) {
      await BOTH(signIn(L, OL, job.person), signIn(R, OR, job.person));
      session = await BOTH(L.eval('JSON.stringify(localStorage)'), R.eval('JSON.stringify(localStorage)')); signedAt = Date.now();
    } else {
      await BOTH(L.goto(OL + '/__blank'), R.goto(OR + '/__blank'));
      const back = (p, s) => p.eval(`(async () => { localStorage.clear(); sessionStorage.clear(); const s = ${s}; Object.keys(s).forEach((k) => localStorage.setItem(k, s[k])); const t = JSON.parse(s['sb-eagpqzqgzzfmmdbyeoau-auth-token'] || '{}'); if (t.access_token) document.cookie = 'sc_at=' + t.access_token + '; Path=/; SameSite=Lax'; await fetch('/__fake/reset', { method: 'POST' }); })()`);
      await BOTH(back(L, session[0]), back(R, session[1]));
    }
    for (const [p, O] of [[L, OL], [R, OR]]) {
      await p.goto(O + '/__blank');
      await p.eval(`(async () => { for (const st of [localStorage, sessionStorage]) Object.keys(st).filter((k) => !/^(__|scc_|sb-)/.test(k)).forEach((k) => st.removeItem(k)); await fetch('/__fake/log', { method: 'DELETE' }); })()`);
    }
    await BOTH(L.goto(OL + job.page), R.goto(OR + job.page));
    await wait(300);
    const base = Math.floor(Date.now() / 60000) * 60000;
    const go = async (p) => { for (let i = 0; i < 20; i++) { try { return await p.eval('__t.start(' + base + ')'); } catch (e) { if (i === 19) throw e; await wait(500); } } };
    const [a, b] = await BOTH(go(L), go(R));
    if (a !== b) diff('where the page opened', 'start', a, b);
    if (res.starts === 1) {
      const [fa, fb] = await BOTH(L.eval('__t.fired'), R.eval('__t.fired'));
      for (const k of new Set([...Object.keys(fa), ...Object.keys(fb)])) /* (one added after the page was in does not run at all: it did its work at once instead) */ if ((fa[k] === undefined ? 1 : fa[k]) !== (fb[k] === undefined ? 1 : fb[k])) diff('start-up listener runs', k, fa[k], fb[k]);
    }
    await compare('start'); await look(null);
  }
  const mask = (x) => String(x).replace(/\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(Z|[+-]\d\d:?\d\d)?/g, 'TIME');
  async function finishPart() {
    /* the page stays a moment before the next start: what it was about to send (a save waits a second or two) goes out */
    await BOTH(L.eval('__t.settle(3200)'), R.eval('__t.settle(3200)'));
    const [ea, eb] = await BOTH(L.eval('__t.errors'), R.eval('__t.errors'));
    const ua = [...new Set(ea)].sort(), ub = [...new Set(eb)].sort();
    if (String(ua) !== String(ub)) diff('errors', 'part ' + res.starts, ua.filter((x) => !ub.includes(x)), ub.filter((x) => !ua.includes(x)));
    for (const e of ua) if (!res.errors.includes(e)) res.errors.push(e);
    const get = async (O) => (await (await fetch(O + '/__fake/log')).json()).filter((e) => !/sc_require_|realtime/.test(e.path)).map((e) => [e.method, e.path, mask(e.query), mask(JSON.stringify(e.body || null)), e.status].join(' '));
    const [la, lb] = await BOTH(get(OL), get(OR));
    const sa = [...new Set(la)], sb = [...new Set(lb)];
    const w = (l) => l.filter((x) => !x.startsWith('GET ')).length;
    res.requests = res.requests || { writesPlain: 0, writesReact: 0 };
    res.requests.writesPlain += w(la); res.requests.writesReact += w(lb);
    /* a page rewritten in React reads the account when it starts (the app's session: who it is, its courses and
       simulations); the plain test drive read nothing. Those three reads are not a difference of the page, and
       neither is the session renewing its sign-in when a run lasts past the practice token's hour. */
    const SESSION = /^(GET \/rest\/v1\/(profiles|my_courses|my_simulations) |POST \/auth\/v1\/token\?grant_type=refresh_token)/;
    const xa = sa.filter((x) => !sb.includes(x)), xb = sb.filter((x) => !sa.includes(x) && !SESSION.test(x));
    if (xa.length || xb.length) diff('requests', 'part ' + res.starts, xa.slice(0, 4).map((x) => x.slice(0, 400)), xb.slice(0, 4).map((x) => x.slice(0, 400)));
  }
  async function act(key, forced) {
    res.steps++; trace.push(key);
    const [a, b] = await BOTH(L.eval('__t.act(' + JSON.stringify(key) + ')'), R.eval('__t.act(' + JSON.stringify(key) + ')'));
    if (LAST.test(key)) { await wait(1500); for (const [p, x] of [[L, a], [R, b]]) { await p.eval('__t.settle(6000)'); x.left = await p.eval('__t.left()'); } }
    const k = known.get(key);
    if (k && !k.done) { k.done = forced ? 'forced' : 'yes'; res.tried++; if (forced) res.forced++; }
    if (a.missing || b.missing) { if (a.missing !== b.missing) diff('a control is missing', key, !!a.missing, !!b.missing); return false; }
    if (a.left !== b.left) diff('where the click goes', key, a.left, b.left);
    if (String(a.notes) !== String(b.notes)) diff('messages and files', key, a.notes, b.notes);
    await compare(key); await look(key);
    if (res.steps % 25 === 0) save();
    return true;
  }
  const shows = (key) => visible.some((v) => v[0] === key);
  async function next(all) {
    const idx = [];
    visible.forEach(([key], i) => { const k = known.get(key); if (!k.done && (all || !LAST.test(key))) idx.push(i); });
    if (!idx.length) return null;
    idx.sort((x, y) => known.get(visible[y][0]).at - known.get(visible[x][0]).at || x - y);
    /* on both, so both scroll the same */
    const ask = '__t.free(' + JSON.stringify(idx.slice(0, 150)) + ')';
    const [i, j] = await BOTH(L.eval(ask), R.eval(ask));
    if (i !== j) diff('what is on top', i < 0 ? 'nothing' : visible[i][0], i, j);
    if (i >= 0) return { key: visible[i][0], forced: false };
    return { key: visible[idx[0]][0], forced: true };
  }
  /* what opened it, and what opened that … back to something on screen */
  async function reach(key) {
    const chain = [key]; let k = known.get(key).from;
    while (k && chain.length < 30 && !chain.includes(k)) { chain.unshift(k); k = known.get(k) ? known.get(k).from : null; }
    let i = chain.length - 1; while (i >= 0 && !shows(chain[i])) i--;
    if (i < 0) return false;
    for (; i < chain.length - 1; i++) { if (!shows(chain[i])) return false; if (!await act(chain[i])) return false; if (shows(key)) return true; }
    return shows(key);
  }
  async function replay(k, key) {
    for (const x of k.trace.slice(0, k.upTo)) { if (shows(key)) return true; if (!shows(x) || !await act(x)) return false; }
    return shows(key);
  }
  const left = (all) => [...known].filter(([key, k]) => !k.done && k.hard < 2 && (all || !LAST.test(key)));

  async function explore() {
    while (res.steps < MAXSTEPS) {
      const n = await next(false);
      if (n && !n.forced) { await act(n.key, false); continue; }
      /* something covers the rest (a window on top), or nothing new here: go where something is left */
      let moved = false;
      for (const [key, k] of left(false).filter(([key, k]) => !k.soft && !shows(key)).slice(0, 5)) {
        k.soft++;
        if (await reach(key)) { moved = true; break; }
        if (res.steps >= MAXSTEPS) break;
      }
      if (moved) { const m = await next(false); if (m) await act(m.key, m.forced); continue; }
      if (n) { await act(n.key, true); continue; }
      if (!left(false).length || res.starts >= MAXSTARTS) break;
      /* start again and get there: by what opened it, then by everything done before it was first seen */
      const [key, k] = left(false).sort(([, a], [, b]) => a.hard - b.hard || a.upTo - b.upTo)[0];
      k.hard++;
      await start();
      if (shows(key) || (k.hard === 1 ? await reach(key) : await replay(k, key))) await act(key, false);
    }
  }
  /* A case that moves on only when things are done in some order needs the same control again
     later: from a fresh start, walks that take what was used least, until three find nothing new. */
  let rnd = 7; const random = () => { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647; };
  async function wander() {
    const before = known.size, used = new Map();
    await start();
    for (let i = 0; i < 160 && res.steps < MAXSTEPS; i++) {
      const n = await next(false);
      let key = n && !n.forced ? n.key : null;
      if (!key) {
        const idx = visible.map((v, j) => j).filter((j) => !LAST.test(visible[j][0]));
        if (!idx.length) break;
        const w = new Map(idx.map((j) => [j, (used.get(visible[j][0]) || 0) + random()]));
        idx.sort((x, y) => w.get(x) - w.get(y));
        const ask = '__t.free(' + JSON.stringify(idx.slice(0, 150)) + ')';
        const [j, jr] = await BOTH(L.eval(ask), R.eval(ask));
        if (j !== jr) diff('what is on top', j < 0 ? 'nothing' : visible[j][0], j, jr);
        key = visible[j >= 0 ? j : idx[0]][0];
      }
      used.set(key, (used.get(key) || 0) + 1);
      await act(key, false);
    }
    return known.size - before;
  }

  try {
    await start();
    await explore();
    for (let dry = 0, i = 0; dry < 3 && i < 12 && res.steps < MAXSTEPS; i++) { res.walks = i + 1; if (await wander() > 0) { dry = 0; await explore(); } else dry++; }
    /* signing out, last */
    for (const [key, k] of [...known].filter(([key, k]) => !k.done && LAST.test(key)).slice(0, 4)) { if (!shows(key)) await reach(key); if (shows(key)) await act(key, false); else k.hard++; }
    await finishPart();
    res.finished = true;
  } catch (e) { res.crash = String((e && e.stack) || e).slice(0, 600); }
  res.notReached = [...known].filter(([, k]) => !k.done).map(([key]) => key);
  res.list = [...known].map(([key, k]) => (k.done || 'no') + ' ' + key);
  res.missing = [];
  for (const O of [OL, OR]) res.missing.push(await (await fetch(O + '/__missing')).json());
  save();
  await L.close(); await R.close();
  console.log(`${job.name} ${job.size}: ${res.finished ? '' : 'NOT FINISHED '}${res.tried}/${res.controls} controls (${res.sameKind} more of the same kind, ${res.notReached.length} not reached, ${res.forced} covered), ${res.steps} steps, ${res.starts} starts, ${res.diffCount || 0} differences, writes ${res.requests ? res.requests.writesPlain + '/' + res.requests.writesReact : '?'}, ${((Date.now() - t0) / 60000).toFixed(1)} min ${res.crash || ''}`);
}

/* a page already finished (an earlier run) is not done again; delete its file to redo it */
const finished = (j) => { try { return JSON.parse(fs.readFileSync(path.join(OUT, j.name + '-' + j.size + '.json'))).finished; } catch (e) { return false; } };
process.on('unhandledRejection', (e) => console.log('unhandled: ' + String((e && e.stack) || e).slice(0, 300)));
const queue = jobs.filter((j) => !finished(j));
await Promise.all(Array.from({ length: Math.min(WORKERS, queue.length) }, async (_, w) => {
  const base = (+process.env.PORT || 5300) + w * 2;
  await BOTH(serve(base, 'plain'), serve(base + 1, 'react'));
  const ch = await browser();
  while (queue.length) await run(queue.shift(), ch, 'http://127.0.0.1:' + base, 'http://127.0.0.1:' + (base + 1));
  await ch.close();
}));
process.exit(0);

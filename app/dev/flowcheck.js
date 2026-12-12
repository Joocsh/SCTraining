/* ══════════════════════════════════════════════════════════
   Every scripted flow, on the plain page and on its React version, at a
   desktop and a phone size (development only). Each version opens in a
   frame of that size, the flow runs inside the frame, and the snapshots,
   the requests to the practice database and the flow's own results
   (downloads, where the page ended) are compared.
     const s = await import('/dev/flowcheck.js');
     s.start(['desktop', 'mobile']);          // in the background
     JSON.parse(localStorage.__suite)         // progress and results
     s.start(['mobile'], (c) => c.key === 'mls');   // a few cases
   Open it from a page with no React on it (for example /dev/mock.js), so a
   change to the source does not reload the page running the check.
   ══════════════════════════════════════════════════════════ */
import { fresh, practice, signOut } from './mock.js';
import { diffEach, requests, sameRequests } from './compare.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const SIZES = { desktop: [1280, 800], mobile: [375, 812] };
const ANA = 'a0000000-0000-4000-8000-000000000003';
const GUIDES = ['blog-post-with-claude', 'caption-signoff-generator', 'chatgpt-ads-agent', 'chatgpt-ads-targeting-playbook',
  'crm-health-call-list', 'heygen-hook-writer', 'hyperlocal-market-emails', 'persuasion-skill-claude', 'review-interview-bot',
  'room-to-reel-video'];

const B = '/dev/flows/basic.js', C = '/dev/flows/course.js', P = '/dev/flows/pages.js';
const S = '/dev/flows/settings.js', A = '/dev/flows/associates.js', H = '/dev/flows/crawl.js';
const REWRITTEN = ['/testdrive-followupboss.html', '/testdrive-propertymanager.html', '/testdrive-sierra.html',
  '/testdrive-turbotenant.html', '/AppFolio/testdrive-appfolio.html', '/Quialia/testdrive-qualia.html', '/QuickBooks/testdrive-quickbooks.html',
  '/Docusign/testdrive-docusign.html',
  '/roles/listing-coordinator.html', '/roles/property-manager.html',
  '/roles/cfo-bookkeeper.html', '/roles/lead-manager.html', '/roles/admin-social.html'];
const HOSTED = ['/testdrive-followupboss.html', '/testdrive-propertymanager.html', '/testdrive-sierra.html',
  '/testdrive-turbotenant.html', '/QuickBooks/testdrive-quickbooks.html', '/AppFolio/testdrive-appfolio.html',
  '/Docusign/testdrive-docusign.html', '/Quialia/testdrive-qualia.html', '/roles/transaction-coordinator.html',
  '/roles/listing-coordinator.html', '/roles/property-manager.html', '/roles/cfo-bookkeeper.html',
  '/roles/lead-manager.html', '/roles/admin-social.html']
  /* the ones rewritten in React (Step B) are checked by dev/built/deep.mjs and walk.mjs instead: this walk
     picks controls by their onclick attribute, which a React page does not have */
  .filter((p) => !REWRITTEN.includes(p));
/* person: who is signed in (null: nobody); min: how long the flow may take */
export const CASES = [
  { key: 'home visitor', page: '/index.html', mod: B, person: null },
  { key: 'home first visit', page: '/index.html', mod: B, person: 'ben' },
  { key: 'home associate', page: '/index.html', mod: B, person: 'ana' },
  { key: 'home admin', page: '/index.html', mod: B, person: 'paula.admin' },
  { key: 'login', page: '/login.html', mod: B, person: null },
  { key: 'login new password', page: '/login.html', mod: B, person: 'cara' },
  { key: 'paths associate', page: '/paths.html', mod: B, person: 'ana' },
  { key: 'paths admin', page: '/paths.html', mod: B, person: 'paula.admin' },
  { key: 'profile own', page: '/profile.html', mod: B, person: 'ana' },
  { key: 'profile coach on Ana', page: '/profile.html?id=' + ANA, mod: B, person: 'carlos.coach' },
  { key: 'settings admin', page: '/settings.html', mod: S, fn: 'admin', person: 'paula.admin', min: 4 },
  { key: 'settings coach', page: '/settings.html', mod: S, fn: 'coach', person: 'carlos.coach' },
  { key: 'settings associate', page: '/settings.html', mod: S, fn: 'associate', person: 'ana' },
  { key: 'associates admin', page: '/associates.html', mod: A, fn: 'admin', person: 'paula.admin', min: 4 },
  { key: 'associates coach', page: '/associates.html', mod: A, fn: 'coach', person: 'carlos.coach', min: 4 },
  { key: 'course ai', page: '/ai.html', mod: C, person: 'ben', min: 5 },
  { key: 'course sop', page: '/va/sop-foundations.html', mod: C, person: 'ana', min: 5 },
  { key: 'course marketing', page: '/marketing-training.html', mod: C, person: 'ana', min: 10 },
  { key: 'course asana', page: '/va/asana.html', mod: C, person: 'paula.admin', min: 5 },
  { key: 'course aiops', page: '/va/ai-real-estate-ops.html', mod: C, person: 'paula.admin', min: 15 },
  { key: 'course ops', page: '/va/operations-manager.html', mod: C, person: 'paula.admin', min: 30 },
  { key: 'ai-lab', page: '/ai-lab.html', mod: P, person: 'paula.admin' },
  { key: 'study-guide', page: '/study-guide.html', mod: P, person: 'paula.admin' },
  { key: 'mls', page: '/mls.html', mod: P, person: 'paula.admin' },
  { key: 'simulator', page: '/simulator.html', mod: P, person: 'paula.admin', min: 4 },
  ...GUIDES.map((g) => ({ key: 'guide ' + g, page: '/guides/' + g + '.html', mod: P, person: 'paula.admin' })),
  /* the hosted test drives and role simulations: a walk through the first 60 controls of each */
  ...HOSTED.map((p) => ({ key: 'hosted ' + p.replace(/^.*\//, '').replace('.html', ''), page: p, mod: H, person: 'paula.admin', min: 3 })),
  { key: 'hosted transaction-coordinator associate', page: '/roles/transaction-coordinator.html', mod: H, person: 'ana', min: 3 },
  { key: 'hosted lead-manager first visit', page: '/roles/lead-manager.html', mod: H, person: 'ben', min: 3 }
];

/* the last step saved under this prefix (compare.js keeps them in IndexedDB "__cmp") */
async function lastStep(prefix) {
  const db = await new Promise((r) => { const q = indexedDB.open('__cmp', 1); q.onupgradeneeded = () => q.result.createObjectStore('s'); q.onsuccess = () => r(q.result); q.onerror = () => r(null); });
  if (!db) return -1;
  const st = [...db.objectStoreNames][0];
  const keys = await new Promise((r) => { const q = db.transaction(st).objectStore(st).getAllKeys(); q.onsuccess = () => r(q.result); q.onerror = () => r([]); });
  db.close();
  return Math.max(-1, ...keys.filter((k) => String(k).indexOf(prefix + ':') === 0).map((k) => +String(k).split(':').pop()));
}
/* forget an earlier run's steps under this prefix */
async function clearSteps(prefix) {
  const db = await new Promise((r) => { const q = indexedDB.open('__cmp', 1); q.onupgradeneeded = () => q.result.createObjectStore('s'); q.onsuccess = () => r(q.result); q.onerror = () => r(null); });
  if (!db) return;
  const st = [...db.objectStoreNames][0];
  await new Promise((r) => {
    const tx = db.transaction(st, 'readwrite'), os = tx.objectStore(st);
    const q = os.getAllKeys();
    q.onsuccess = () => q.result.filter((k) => String(k).indexOf(prefix + ':') === 0).forEach((k) => os.delete(k));
    tx.oncomplete = r; tx.onerror = r;
  });
  db.close();
}

/* one version: a frame of the size, the flow inside it */
async function side(prefix, url, c, size) {
  const [w, h] = SIZES[size];
  await clearSteps(prefix);
  const f = document.createElement('iframe');
  /* pointer-events: the real mouse resting over the frame would show :hover styles on one version only */
  f.style.cssText = 'position:fixed;left:0;top:0;border:0;z-index:2147483647;background:#fff;pointer-events:none;width:' + w + 'px;height:' + h + 'px';
  await new Promise((res) => { f.onload = res; f.src = url; document.body.appendChild(f); });
  await wait(2000);
  const win = f.contentWindow;
  let out;
  /* a page that leaves during the flow takes the flow with it: the time limit ends the wait */
  const run = async () => {
    const m = await win.eval('import(' + JSON.stringify(c.mod + '?t=' + Date.now()) + ')');
    return m[c.fn || 'flow'](prefix);
  };
  try {
    /* A page that leaves or a flow that hangs stops saving steps: the wait ends once no new step has
       been saved for 3 minutes (a browser in the background runs slowly, so the total time varies) */
    let stop = false;
    const stalled = async () => {
      let last = -1, since = performance.now();
      while (!stop) {
        await wait(15000);
        const n = await lastStep(prefix);
        if (n !== last) { last = n; since = performance.now(); }
        else if (performance.now() - since > 3 * 60000) return { error: 'timeout' };
      }
      return null;
    };
    out = await Promise.race([run(), stalled()]);
    stop = true;
  } catch (e) { out = { error: String((e && e.stack) || e).slice(0, 400) }; }
  /* the screen's pixel ratio: text widths round differently when the window moves to another screen */
  try { out = { ...out, dpr: win.devicePixelRatio }; } catch (e) { /* gone */ }
  let href = '?';
  try { href = win.location.pathname.replace('/__legacy', '') + win.location.search + win.location.hash; } catch (e) { /* gone */ }
  f.remove();
  return { ...out, href };
}

const SKIP = ['steps', 'names', 'times', 'toasts', 'error', 'retried'];
const extras = (o) => JSON.stringify(Object.keys(o).filter((k) => SKIP.indexOf(k) === -1).sort().map((k) => [k, o[k]]));

/* as after a real sign in: the sign-in page reads the profile, the page it moves on to
   copies the account's progress into the browser (the Introduction done, the trainings) */
export async function signIn(person) {
  await practice(person);
  await fresh();
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;left:0;top:0;border:0;width:800px;height:600px;opacity:0';
  await new Promise((res) => { f.onload = res; f.src = '/login.html'; document.body.appendChild(f); });
  for (let i = 0; i < 25 && /login\.html/.test(f.contentWindow.location.pathname); i++) await wait(200);
  await wait(3000);
  f.remove();
}

export async function pair(c, size) {
  const res = {}, req = {};
  /* each case keeps its own snapshots ("L <case> <size>:<n>"), to look at after the run */
  const tag = ' ' + c.key + ' ' + size;
  for (const [p, url] of [['L', '/__legacy' + c.page], ['R', c.page]]) {
    if (c.person) await signIn(c.person); else { signOut(); await fresh(); }
    /* the test drives keep their own progress in the browser: each version starts without it */
    if (c.mod === H) {
      for (const st of [localStorage, sessionStorage]) {
        Object.keys(st).filter((k) => !/^(__|scc_|sb-)/.test(k)).forEach((k) => st.removeItem(k));
      }
    }
    await fetch('/__fake/log', { method: 'DELETE' });
    res[p] = await side(p + tag, url, c, size);
    req[p] = await requests();
  }
  const L = res.L, R = res.R;
  const out = { steps: [L.steps, R.steps] };
  if (L.error || R.error) { out.error = [L.error, R.error]; }
  if (String(L.names) !== String(R.names)) out.names = [L.names, R.names];
  if (extras(L) !== extras(R)) out.extras = [extras(L).slice(0, 600), extras(R).slice(0, 600)];
  const n = Math.min(L.steps || 0, R.steps || 0);
  if (n) {
    const d = await diffEach('L' + tag, 'R' + tag, n, 3);
    const bad = Object.entries(d).filter(([, v]) => typeof v !== 'string');
    out.tag = tag;
    if (bad.length) out.diffs = bad.slice(0, 4).map(([i, v]) => ({ step: (L.names || [])[i], diffs: v.diffs.map((x) => JSON.stringify(x).slice(0, 400)) }));
    out.diffSteps = bad.length;
  }
  const sr = sameRequests(req.L, req.R);
  if (sr.onlyLegacy.length || sr.onlyReact.length) out.requests = { onlyLegacy: sr.onlyLegacy.slice(0, 5), onlyReact: sr.onlyReact.slice(0, 5) };
  out.writes = [sr.writesLegacy, sr.writesReact];
  out.ok = !out.error && !out.names && !out.extras && !out.diffSteps && !out.requests && L.steps > 0;
  return out;
}

export function start(sizes = ['desktop', 'mobile'], filter = () => true) {
  const state = { started: new Date().toISOString(), done: [], now: null };
  const put = () => localStorage.setItem('__suite', JSON.stringify(state));
  (async () => {
    for (const size of sizes) {
      for (const c of CASES.filter(filter)) {
        state.now = size + ' · ' + c.key; put();
        const t = performance.now();
        let r;
        try { r = await pair(c, size); } catch (e) { r = { ok: false, error: String((e && e.stack) || e).slice(0, 400) }; }
        /* a browser in the background slows its timers down: a case that ran out of time runs once more */
        if (r.error && /timeout/.test(String(r.error))) {
          try { r = await pair(c, size); r.retried = true; } catch (e) { r = { ok: false, retried: true, error: String((e && e.stack) || e).slice(0, 400) }; }
        }
        r.s = Math.round((performance.now() - t) / 1000);
        state.done.push({ size, key: c.key, ...r }); put();
      }
    }
    state.now = null; state.finished = new Date().toISOString(); put();
  })();
  return 'running';
}

/* a short view of the results */
export function summary() {
  const s = JSON.parse(localStorage.getItem('__suite') || '{}');
  return { now: s.now, finished: s.finished, ok: (s.done || []).filter((r) => r.ok).map((r) => r.size[0] + ' ' + r.key + ' (' + r.steps[0] + ')'),
    bad: (s.done || []).filter((r) => !r.ok) };
}

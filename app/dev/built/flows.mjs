/* Every case of dev/flowcheck.js on the built site instead of the dev server (development only).
     node dev/built/flows.mjs                     all, both sizes
     node dev/built/flows.mjs desktop "course sop"
   Results: dev/built/flows.json */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, browser } from './cdp.mjs';
import { CASES } from '../flowcheck.js';
const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), keys = args.filter((a) => a !== 'desktop' && a !== 'mobile'), sizes = args.filter((a) => a === 'desktop' || a === 'mobile');
const queue = [];
for (const size of sizes.length ? sizes : ['desktop', 'mobile']) for (const c of CASES) if (!keys.length || keys.includes(c.key)) queue.push({ key: c.key, size, min: c.min || 2 });
queue.sort((a, b) => b.min - a.min);   /* the long ones first */
const done = [], total = queue.length;
await Promise.all(Array.from({ length: Math.min(+process.env.WORKERS || 8, total) }, async (_, w) => {
  const port = (+process.env.PORT || 5400) + w, O = 'http://localhost:' + port;
  await serve(port, 'react');
  const ch = await browser();
  while (queue.length) {
    const j = queue.shift(), t = Date.now();
    let r;
    try {
      const pg = await ch.page({ width: 1400, height: 1000 });
      const bad = [];
      pg.on((m, a) => { if (m === 'Runtime.exceptionThrown') bad.push(String((a.exceptionDetails.exception && a.exceptionDetails.exception.description) || a.exceptionDetails.text).slice(0, 200)); });
      await pg.goto(O + '/__blank');
      r = await pg.eval(`import('/dev/flowcheck.js').then((m) => m.pair(m.CASES.find((c) => c.key === ${JSON.stringify(j.key)}), '${j.size}'))`, 90 * 60000);
      r.uncaught = [...new Set(bad)];
      await pg.close();
    } catch (e) { r = { ok: false, error: String((e && e.stack) || e).slice(0, 400) }; }
    done.push({ ...j, ...r, s: Math.round((Date.now() - t) / 1000) });
    fs.writeFileSync(path.join(here, 'flows.json'), JSON.stringify(done, null, 1));
    console.log(done.length + '/' + total, j.size, j.key, r.ok ? 'OK' : 'DIFFERENT ' + (r.diffSteps || 0), 'steps', String(r.steps), 'writes', String(r.writes), r.error || '', (r.uncaught || []).length ? 'uncaught: ' + r.uncaught : '');
  }
  await ch.close();
}));
process.exit(0);

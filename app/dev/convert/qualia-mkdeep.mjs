/* Qualia (development only): dev/built/deep.mjs with one change, for a second look at the
   desktop run. The buttons "Restart this lesson" and "Reset my exam attempt" keep the browser's
   number for their timer in data-timer, and the React page's number is 3 higher (React sets
   three timers of its own while the page's code loads; MIGRATION.md section 6). deep.mjs names a
   control by its data-* attributes, so it cannot find that button on the React side and the two
   runs part ways. This copy leaves data-timer out of the names (and nothing else), so the rest of
   the run is still compared. dev/built/deep.mjs and inpage.js are not changed.
     node dev/convert/qualia-mkdeep.mjs && PORT=5940 WORKERS=2 node dev/convert/qualia-deepnt.mjs testdrive-qualia
   Results: dev/built/results/notimer/. */
import fs from 'node:fs';
const deep = fs.readFileSync(new URL('../built/deep.mjs', import.meta.url), 'utf8');
const inpage = fs.readFileSync(new URL('../built/inpage.js', import.meta.url), 'utf8');
const ATTR = ".filter((a) => /^(data-[\\w-]+|name|href|aria-label|title|for|value|placeholder|type)$/.test(a.name)";
if (!inpage.includes(ATTR)) throw new Error('inpage.js changed: update qualia-mkdeep.mjs');
fs.writeFileSync(new URL('./qualia-inpage-nt.js', import.meta.url),
  '/* made by qualia-mkdeep.mjs from dev/built/inpage.js: do not edit */\n' + inpage.replace(ATTR, ATTR + " && a.name !== 'data-timer'"));
const out = deep
  .replace("import { serve, browser, signIn, wait } from './cdp.mjs';", "import { serve, browser, signIn, wait } from '../built/cdp.mjs';")
  .replace("const OUT = path.join(here, 'results');", "const OUT = path.join(here, '../built/results/notimer');")
  .replace("path.join(here, 'inpage.js')", "path.join(here, 'qualia-inpage-nt.js')");
if (out.includes("'./cdp.mjs'") || !out.includes('notimer') || !out.includes('qualia-inpage-nt.js')) throw new Error('deep.mjs changed: update qualia-mkdeep.mjs');
fs.writeFileSync(new URL('./qualia-deepnt.mjs', import.meta.url), '/* made by qualia-mkdeep.mjs from dev/built/deep.mjs: do not edit */\n' + out);
console.log('dev/convert/qualia-deepnt.mjs and qualia-inpage-nt.js written');

/* Qualia (development only): dev/built/walk.mjs, for walks that need something saved in
   the browser first (the exam opens only once every lesson is done, ten lessons of real
   work). Writes dev/convert/qualia-walkpre.mjs: the same walk, which reads `preset`
   ({ key: value } for localStorage) from the walk file and saves it before the page loads.
     node dev/convert/qualia-mkexam.mjs && node dev/convert/qualia-walkpre.mjs qualia-exam desktop */
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../built/walk.mjs', import.meta.url), 'utf8');
let out = src
  .replace("import { serve, browser, signIn, wait } from './cdp.mjs';", "import { serve, browser, signIn, wait } from '../built/cdp.mjs';")
  .replace("const OUT = path.join(here, 'results');", "const OUT = path.join(here, '../built/results');")
  .replace("const { page, walks, person = 'paula.admin' } = await import(pathToFileURL(path.join(here, 'walks', name + '.mjs')).href);",
    "const { page, walks, preset = {}, person = 'paula.admin' } = await import(pathToFileURL(path.join(here, name + '.mjs')).href);")
  .replace("  await BOTH(L.goto(OL + page), R.goto(OR + page));",
    "  for (const p of [L, R]) await p.eval('(() => { const s = ' + JSON.stringify(preset) + '; for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); })()');\n  await BOTH(L.goto(OL + page), R.goto(OR + page));")
  .replace("path.join(here, 'inpage.js')", "path.join(here, '../built/inpage.js')");
if (out.split('preset').length < 3 || out.includes("'./cdp.mjs'")) throw new Error('walk.mjs changed: update qualia-mkexam.mjs');
fs.writeFileSync(new URL('./qualia-walkpre.mjs', import.meta.url), '/* made by qualia-mkexam.mjs from dev/built/walk.mjs: do not edit */\n' + out);
console.log('dev/convert/qualia-walkpre.mjs written');

/* the differences deep.mjs found: node dev/built/show.mjs [name] [how many of each kind] */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'results');
const s = (x) => String(JSON.stringify(x)).slice(0, 450);
for (const f of fs.readdirSync(dir).filter((f) => f.includes(process.argv[2] || ''))) {
  const r = JSON.parse(fs.readFileSync(path.join(dir, f)));
  console.log('=====', r.name, r.size, 'differences', r.diffCount || 0, 'errors', s(r.errors), r.crash || '');
  const seen = {};
  for (const d of r.diffs) { const k = d.what.replace(/\d+/g, '0'); seen[k] = (seen[k] || 0) + 1; if (seen[k] > (+process.argv[3] || 2)) continue; console.log(' step', d.step, d.what, '|', d.at.slice(-110)); console.log('    P', s(d.plain)); console.log('    R', s(d.react)); }
}

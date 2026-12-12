/* Qualia (development only): what a walk ended with.
     node dev/convert/qualia-walkres.mjs <walk> <size> [regex for the controls to list] [regex to leave out] */
import fs from 'node:fs';
const [w, size = 'desktop', inc = 'Modal|panel|qzRoot', exc = 'tr.link|qzs-cal-pill|cal-cell|=ORD'] = process.argv.slice(2);
const r = JSON.parse(fs.readFileSync(new URL('../built/results/walk-qualia-' + w + '-' + size + '.json', import.meta.url), 'utf8'));
console.log('steps', r.steps, 'diffs', r.diffs.length, 'errors', JSON.stringify(r.errors));
for (const d of r.diffs.slice(0, 6)) console.log('  step', d.step, d.what, '|', String(d.at).slice(-110), '\n    P', JSON.stringify(d.plain).slice(0, 500), '\n    R', JSON.stringify(d.react).slice(0, 500));
console.log(r.trace.slice(-3).map((t) => '  > ' + t.slice(0, 180)).join('\n'));
if (r.stuck) {
  console.log('STUCK at', r.stuck.pattern);
  const a = new RegExp(inc, 'i'), b = new RegExp(exc, 'i');
  console.log(r.stuck.controls.filter((k) => a.test(k) && !b.test(k)).slice(0, 50).map((k) => k.slice(0, 200)).join('\n'));
}

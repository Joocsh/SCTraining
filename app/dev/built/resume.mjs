/* The "Continue where you left off?" card on a role simulation, five times on each version.
   Ana has a saved case; the card must show every time (it was lost when the database answered
   before role-hub.js drew the hub). Usage: node dev/built/resume.mjs [real]  ("real": no virtual clock) */
import fs from 'node:fs';
import { serve, browser, signIn, wait } from './cdp.mjs';
await serve(5280, 'plain'); await serve(5281, 'react');
const ch = await browser();
const withClock = process.argv[2] !== 'real';
const spy = `(()=>{ if(window!==top) return; window.__ev=[]; const t0=performance.now(); const push=(x)=>window.__ev.push(Math.round(performance.now()-t0)+' '+x); const a=EventTarget.prototype.addEventListener; a.call(window,'load',(e)=>push('load trusted='+e.isTrusted+' scripts='+document.scripts.length+' state='+document.readyState),true); a.call(document,'DOMContentLoaded',(e)=>push('DCL trusted='+e.isTrusted+' scripts='+document.scripts.length),true); EventTarget.prototype.addEventListener=function(t,f,o){ if(t==='load'&&this===window) push('window load listener added: '+String(f).slice(0,40).replace(/\s+/g,' ')); return a.call(this,t,f,o);} })();`;
for (let i = 0; i < 5; i++) for (const [O, n] of [['http://127.0.0.1:5280', 'plain'], ['http://127.0.0.1:5281', 'react']]) {
  const inject = (withClock ? fs.readFileSync(new URL('./inpage.js', import.meta.url), 'utf8').replace('__BASE__', String(Date.now())) : '') + spy;
  const p = await ch.page({ inject });
  await signIn(p, O, 'ana');
  await p.goto(O + '/roles/transaction-coordinator.html'); await wait(4000);
  console.log(n, i, await p.eval('!!document.querySelector(".sr-card")'), JSON.stringify(await p.eval('window.__ev')), await p.eval('JSON.stringify(window.__t ? __t.errors : [])'));
  const lg = await (await fetch(O + "/__fake/log")).json(); console.log("   ", lg.filter((e) => /simulation_sessions|practice_roles|/.test(e.path) && /simulation_sess|roles/.test(e.path)).map((e) => e.method + e.path + e.query + " " + e.status).join(" ; ").slice(0, 900), await p.eval("JSON.stringify(Object.keys(localStorage))+location.pathname+(document.querySelector(\"#panel-sim.open\")?\" OPEN\":\"\")")); await p.close();
}
await ch.close(); process.exit(0);

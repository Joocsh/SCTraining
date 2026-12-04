/* ══════════════════════════════════════════════════════════
   Learner home (was assets/js/learn-dash.js)
   A signed in person gets a guided home: one welcome line that says where
   they are, and the three steps in order (Introduction, a training path,
   the Simulations). Only the current step carries a button, done steps
   show a check and a step that is not open yet shows a lock.
   The first visit opens a three screen welcome that hands off to step 1.
   ══════════════════════════════════════════════════════════ */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import A from '../../components/A.jsx';
import * as db from '../../lib/db.js';
import { isIntroDone, getRoleBreakdown } from '../../lib/core.js';
import { getCourse, mine, progress } from '../../lib/courses.js';

const svg = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', viewBox: '0 0 24 24' };
const ICON = {
  learn: <svg {...svg} strokeWidth="2"><path d="M4 5h16v11H8l-4 4z" /><path d="M8 9h8M8 12h5" /></svg>,
  study: <svg {...svg} strokeWidth="2"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5" /></svg>,
  practice: <svg {...svg} strokeWidth="2"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.3" fill="currentColor" /></svg>,
  check: <svg {...svg} strokeWidth="3"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>,
  lock: <svg {...svg} strokeWidth="2.2"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
};

function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } return null; }

/* what the dashboard says, from the local copy (same rules as learn-dash.js) */
function compute(me) {
  const introDone = isIntroDone(me);
  const introP = progress(getCourse('intro'), me.id);
  const introSeen = introDone ? introP.total : introP.done;

  const trainings = mine().filter((c) => c.id !== 'intro');
  const mySims = db.read('scc_my_sims__' + me.id, []) || [];
  let tDone = 0, tTotal = 0, tComplete = 0, resumeHref = null;
  trainings.forEach((c) => {
    const p = progress(c, me.id);
    tDone += p.done; tTotal += p.total; if (p.complete) tComplete++;
    if (!resumeHref && p.done && !p.complete) resumeHref = c.href;   /* straight back into the training you left open */
  });
  const practiced = Object.keys(getRoleBreakdown(me.id) || {}).length;

  const steps = [
    { n: 1, icon: 'learn', title: 'Learn the tools', desc: 'What Claude, ChatGPT and Manus are, and when to use each one.',
      done: introDone, pct: introDone ? 100 : Math.round(introSeen / introP.total * 100),
      meta: introDone ? 'Complete' : (introSeen ? introSeen + ' of ' + introP.total + ' lessons' : 'Required · 3 short modules'),
      href: 'ai.html', go: introSeen ? 'Continue the Introduction' : 'Start the Introduction', again: 'Review' },
    { n: 2, icon: 'study', title: 'Study your role', desc: 'Pick a training path, VA or Marketing, and work through it lesson by lesson.',
      done: tComplete > 0, pct: tTotal ? Math.round(tDone / tTotal * 100) : 0,
      locked: !introDone || !trainings.length,
      meta: !introDone ? 'Opens after step 1' : !trainings.length ? 'Not assigned yet. You will get a notification when your coach assigns one.'
        : (tComplete ? tComplete + ' of ' + trainings.length + ' trainings done' : (tDone ? 'In progress' : 'Not started yet')),
      href: resumeHref || 'paths.html', go: resumeHref ? 'Continue your training' : 'Choose a path', again: 'Open the paths' },
    { n: 3, icon: 'practice', title: 'Practice real cases', desc: 'Run the scenario your role handles every day, with instant feedback.',
      done: practiced > 0, locked: !introDone || !mySims.length, pct: null,
      meta: !introDone ? 'Opens after step 1' : !mySims.length ? 'Not assigned yet. You will get a notification when your coach assigns one.'
        : (practiced ? practiced + ' simulation' + (practiced > 1 ? 's' : '') + ' practiced' : mySims.length + ' assigned to you'),
      href: '#simulations', go: 'Choose a simulation', again: 'Practice again' }
  ];
  let cur = steps.filter((s) => !s.done && !s.locked)[0];
  const allDone = steps.every((s) => s.done);
  const waiting = !cur && !allDone;   /* step 1 done, nothing assigned yet */
  if (allDone) cur = steps[2];

  const first = (me.name || '').split(' ')[0];
  const fresh = !introDone && introSeen === 0 && !tDone && !practiced;
  const hello = (fresh ? 'Welcome' : 'Welcome back') + (first ? ', ' + first : '');
  const line = fresh ? 'Three steps take you from the classroom to your first real case. Start with step 1: it opens the other two.'
    : allDone ? 'You have been through all three steps. Keep your skills sharp in the simulations.'
    : waiting ? 'Step 1 is done. Your coach assigns your trainings and simulations next, and you will get a notification.'
    : 'You are on step ' + cur.n + ': ' + cur.title.toLowerCase() + '.';
  return { steps, cur, allDone, fresh, hello, line };
}

function Step({ s, cur, allDone, fresh }) {
  const state = s === cur && !allDone ? 'current' : (s.done ? 'done' : (s.locked ? 'locked' : 'next'));
  const node = state === 'done' ? ICON.check : (state === 'locked' ? ICON.lock : ICON[s.icon]);
  return (
    <li className={'gp-step ' + state}>
      <div className="gp-node">{node}{state === 'current' ? <span className="gp-here">{fresh ? 'Start here' : 'You are here'}</span> : null}</div>
      <div className="gp-body">
        <span className="gp-n">Step {s.n}</span><h3>{s.title}</h3><p>{s.desc}</p>
        {s.pct != null && state !== 'locked' ? <div className="gp-bar"><i style={{ width: s.pct + '%' }}></i></div> : null}
        <div className="gp-meta">{s.meta}</div>
        {state === 'current' ? <A className="hb cyan gp-go" href={s.href}>{s.go} &rarr;</A>
          : state === 'done' ? <A className="link-go" href={s.href}>{s.again} &rarr;</A>
          : state === 'next' ? <A className="link-go muted" href={s.href}>{s.go} &rarr;</A>
          : null}
      </div>
    </li>
  );
}

const SLIDES = [
  { t: 'Welcome to Skill Cloud Academy', p: 'This is where you practice your role before your first real day, on real Skill Cloud cases, with no risk to a client.' },
  { t: 'Three steps, in order',
    list: [<><b>Learn the tools.</b> The Introduction to Claude, ChatGPT and Manus.</>, <><b>Study your role.</b> A training path, VA or Marketing.</>, <><b>Practice real cases.</b> The simulations your coach assigns you.</>] },
  { t: 'Start with step 1', p: 'The Introduction comes first: three short modules, including how to keep client data safe with AI, with a quick check after each lesson. Then your coach assigns your trainings and simulations, and you get a notification. Your progress saves as you go.' }
];

/* first visit: a short welcome that explains the site */
function Welcome({ me, onDone }) {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const next = useRef(null);
  const last = at === SLIDES.length - 1;
  const seen = () => { store('scc_onboard__' + me.id, '1'); db.onboarded(); };
  const close = () => { seen(); setOpen(false); setTimeout(onDone, 250); };

  useEffect(() => {
    const f = requestAnimationFrame(() => { setOpen(true); next.current && next.current.focus(); });
    const esc = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    return () => { cancelAnimationFrame(f); document.removeEventListener('keydown', esc); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  const s = SLIDES[at];
  /* added at the end of <body>, where the plain page put it */
  return createPortal(
    <div className={'ob' + (open ? ' open' : '')} id="ob" role="dialog" aria-modal="true" aria-labelledby="obT" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="ob-card">
        <button className="ob-x" type="button" aria-label="Close" onClick={close}>&times;</button>
        <div className="ob-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" /></svg></div>
        <div className="ob-body" id="obBody">
          <h2 id="obT">{s.t}</h2>
          {s.p ? <p>{s.p}</p> : null}
          {s.list ? <ol className="ob-list">{s.list.map((x, i) => <li key={i}><span>{i + 1}</span><div>{x}</div></li>)}</ol> : null}
        </div>
        <div className="ob-dots" id="obDots">{SLIDES.map((_, i) => <i key={i} className={i === at ? 'on' : ''}></i>)}</div>
        <div className="ob-actions">
          <button className="hb line" type="button" id="obBack" style={{ visibility: at === 0 ? 'hidden' : 'visible' }}
            onClick={() => { if (last) close(); else setAt(Math.max(0, at - 1)); }}>{last ? 'Look around first' : 'Back'}</button>
          <button className="hb cyan" type="button" id="obNext" ref={next}
            onClick={() => { if (last) { seen(); window.location.href = '/ai.html'; } else setAt(at + 1); }}>{last ? <>Start the Introduction &rarr;</> : 'Next'}</button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function LearnDash({ me }) {
  const d = compute(me);
  const [welcome, setWelcome] = useState(() => d.fresh && !store('scc_onboard__' + me.id));
  return (
    <>
      <section className="learn-dash only-in" id="my-learning" aria-label="My learning">
        <div className="ld-top"><div className="ld-inner"><div className="ld-hello">
          <h1>{d.hello}</h1><p>{d.line}</p>
        </div></div></div>
        <div className="ld-path"><div className="ld-inner">
          <ol className="gp" aria-label="Your three steps">
            {d.steps.map((s) => <Step key={s.n} s={s} cur={d.cur} allDone={d.allDone} fresh={d.fresh} />)}
          </ol>
        </div></div>
      </section>
      {welcome ? <Welcome me={me} onDone={() => setWelcome(false)} /> : null}
    </>
  );
}

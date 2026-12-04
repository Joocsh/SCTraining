/* ══════════════════════════════════════════════════════════
   SOP Foundations (was va/sop-foundations.html): the course player plus
   the parts this page draws itself: the six-question wheel, the template
   explorer, the final knowledge check and "Restart course".
   ══════════════════════════════════════════════════════════ */
import { useContext, useLayoutEffect, useRef, useState } from 'react';
import CoursePage, { resetCourse } from '../course/player.jsx';
import { GateCtx } from '../course/ctx.js';
import * as gen from './sop.gen.jsx';
import css from './sop.css?raw';

const OPTS = { id: 'sop', title: 'SOP Foundations', kick: 'VA training', store: 'sc_va_sop_foundations_v2__' };

/* ── six question wheel ── */
const Q = [
  { k: 'WHY', t: 'WHY: Purpose / Objective', x: 'State the reason the process exists and the outcome it supports. The handbook recommends one or two sentences about why the process matters.', e: '“What is the goal of this process? What are we trying to accomplish?”' },
  { k: 'WHEN', t: 'WHEN: Scope', x: 'Document when work should be done, how often it occurs, and whether an event triggers it. This establishes sequence and schedule.', e: '“When does this need to be done? How often? Is it triggered by something?”' },
  { k: 'WHO', t: 'WHO: Roles & Responsibilities', x: 'Name who is involved and clarify who does each part. Include review or approval responsibility where applicable.', e: '“Who is responsible for doing each part? Is anyone reviewing or approving?”' },
  { k: 'HOW', t: 'HOW: Procedure', x: 'Write exact steps in a clear, logical order. Numbers and bullets help someone unfamiliar with the task complete it without guessing.', e: '“Write the steps clearly and in order. Use numbers or bullets.”' },
  { k: 'WITH WHAT', t: 'WITH WHAT: Documented Information', x: 'Identify the tools, platforms, documents, templates, or resources needed to perform the process. This promotes readiness and consistency.', e: '“What tools, templates, or platforms are used to complete this process?”' },
  { k: 'WHAT IF', t: 'WHAT IF: Exceptions & Troubleshooting', x: 'Anticipate deviations, errors, and support needs. Explain what can go wrong and what action is appropriate in those cases.', e: '“What can go wrong? What should be done in those cases?”' }
];
const cx0 = 130, cy0 = 130, RO = 124, RI = 52;
const pt = (rad, a) => [cx0 + rad * Math.cos(a), cy0 + rad * Math.sin(a)];
const SEGS = Q.map((q, i) => {
  const a0 = -Math.PI / 2 - Math.PI / 6 + i * Math.PI / 3 + 0.02, a1 = a0 + Math.PI / 3 - 0.04, am = (a0 + a1) / 2;
  const p1 = pt(RO, a0), p2 = pt(RO, a1), p3 = pt(RI, a1), p4 = pt(RI, a0), tp = pt((RO + RI) / 2, am);
  /* the same path text the page built (an array prints as "x,y") */
  const d = 'M' + p1 + 'A' + RO + ',' + RO + ' 0 0 1 ' + p2 + 'L' + p3 + 'A' + RI + ',' + RI + ' 0 0 0 ' + p4 + 'Z';
  return { d, tp, lines: q.k.split(' ') };
});

/* ── template explorer ── */
const T = [
  { n: 'Purpose', q: 'WHY', d: 'WHY: purpose / objective, the goal of the process and what it is trying to accomplish.' },
  { n: 'Scope', q: 'WHEN', d: 'WHEN: timing, frequency, or triggers; when the SOP needs to be used.' },
  { n: 'Definitions', q: '', d: 'Explain terms needed to understand the SOP.' },
  { n: 'Roles and Responsibilities', q: 'WHO', d: 'WHO: who performs each part, and who reviews or approves.' },
  { n: 'Procedure', q: 'HOW', d: 'HOW: clear, ordered, step by step instructions.' },
  { n: 'Documented Information', q: 'WITH WHAT', d: 'WITH WHAT: tools, platforms, templates, or resources used to complete the process.',
    subs: [['6.1 References', 'Document/letter, form, and platform.'], ['6.2 Troubleshooting', 'WHAT IF: exceptions, errors, support, and what to do when something goes wrong.'], ['6.3 Related SOPs', 'Related code and documentation name.']] },
  { n: 'Flowchart', q: '', d: 'A visual representation of the process.' },
  { n: 'Version Control', q: '', d: 'Version, date modified, description, and author.' }
];

/* ── final quiz ── */
const QZ = [
  { q: 'Which section answers “How often? What triggers this work?”', o: [['a', 'Purpose'], ['b', 'Scope'], ['c', 'Procedure']], a: 'b' },
  { q: 'Where should you document the systems, templates, and platforms needed for the work?', o: [['a', 'Documented Information'], ['b', 'Definitions'], ['c', 'Version Control']], a: 'a' },
  { q: 'What is the appropriate source for the assessment SOP content?', o: [['a', 'Prior experience and any online guidance'], ['b', 'The handbook, without external assumptions unless it explicitly allows them'], ['c', 'A sample learner draft']], a: 'b' },
  { q: 'Which item belongs in the official template after Procedure?', o: [['a', 'Documented Information'], ['b', 'Only an approval signature'], ['c', 'A list of marketing ideas']], a: 'a' },
  { q: 'What must happen before submitting the assessment SOP?', o: [['a', 'Export it as a PDF'], ['b', 'Delete version control'], ['c', 'Replace the template with a blank document']], a: 'a' }
];
function Quiz() {
  const g = useContext(GateCtx);
  const [s, set] = useState({ qi: 0, picks: {}, done: false });
  const { qi, picks } = s;
  if (s.done) {
    const score = QZ.filter((x, i) => picks[i] === x.a).length;
    return (
      <>
        <div className="score"><div className="ring" style={{ '--p': score / QZ.length * 100 }}><b>{score + '/' + QZ.length}</b></div>
          <p style={{ color: '#44566c' }}>{score === QZ.length ? 'Excellent. You have a strong foundation for applying the template.' : 'Review the marked items, revisit the relevant lesson, and submit again.'}</p></div>
        <ul className="review">{QZ.map((x, i) => { const ok = picks[i] === x.a; return <li key={i} className={ok ? 'ok' : 'no'}>{(ok ? '✓ ' : '✗ ') + (i + 1) + '. ' + (ok ? 'Correct' : 'Review this answer')}</li>; })}</ul>
        <p className="note"><b>Remember:</b> the actual assessment requires handbook based content, the official template, PDF export, and email submission.</p>
        {score === QZ.length ? null : <div className="c-actions"><button className="c-btn ghost" id="qzRetry" onClick={() => set({ qi: 0, picks: {}, done: false })}>Try again</button></div>}
      </>
    );
  }
  const item = QZ[qi];
  return (
    <>
      <div className="qz-top"><div className="qz-dots">{QZ.map((_, i) => <i key={i} className={i <= qi ? 'on' : ''}></i>)}</div><span className="qz-count">{'Question ' + (qi + 1) + ' of ' + QZ.length}</span></div>
      <p className="qz-q">{item.q}</p>
      {item.o.map((o) => <button key={qi + o[0]} className={'opt' + (picks[qi] === o[0] ? ' sel' : '')} data-v={o[0]} onClick={() => set({ ...s, picks: { ...picks, [qi]: o[0] } })}><i></i><span>{o[1]}</span></button>)}
      <div className="qz-nav"><button className="c-btn ghost" id="qzBack" disabled={qi === 0} onClick={() => set({ ...s, qi: qi - 1 })}>&larr; Back</button>
        <button className="c-btn primary" id="qzNext" disabled={!picks[qi]} onClick={() => {
          if (qi < QZ.length - 1) return set({ ...s, qi: qi + 1 });
          set({ ...s, done: true });
          if (QZ.filter((x, i) => picks[i] === x.a).length >= 4) g.pass();
          return undefined;
        }}>{qi === QZ.length - 1 ? 'Submit answers' : <>Next &rarr;</>}</button></div>
    </>
  );
}

/* the page's panels replay their "rise" animation each time they change, as before */
function useRise(id, tick) {
  useLayoutEffect(() => {
    const p = document.getElementById(id);
    if (!p) return;
    p.style.animation = 'none'; void p.offsetWidth; p.style.animation = 'rise .3s ease';
  }, [id, tick]);
}

export default function Sop() {
  const [wq, setWq] = useState({ i: 0, seen: { 0: 1 }, tick: 0 });
  const [tp, setTp] = useState({ i: 0, seen: { 0: 1 }, tick: 0 });
  const showQ = (i) => setWq((w) => ({ i, seen: { ...w.seen, [i]: 1 }, tick: w.tick + 1 }));
  const showT = (i) => setTp((w) => ({ i, seen: { ...w.seen, [i]: 1 }, tick: w.tick + 1 }));
  useRise('wheelPanel', wq.tick);
  useRise('tplPanel', tp.tick);
  const quiz = useRef(<Quiz />);

  const q = Q[wq.i], s = T[tp.i];
  const slots = {
    wheel: {
      onClick: (e) => { const g = e.target.closest('.seg'); if (g) showQ(+g.dataset.i); },
      onKeyDown: (e) => { const g = e.target.closest('.seg'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); showQ(+g.dataset.i); } },
      children: (
        <>
          {SEGS.map((sg, i) => (
            <g key={i} className={'seg' + (i === wq.i ? ' on' : '') + (wq.seen[i] ? ' seen' : '')} data-i={i} tabIndex="0" role="tab"><path d={sg.d} />
              <text x={sg.tp[0]} y={sg.tp[1]}>{sg.lines.map((w, j) => <tspan key={j} x={sg.tp[0]} dy={j === 0 ? (sg.lines.length > 1 ? -4 : 4) : 13}>{w}</tspan>)}</text></g>
          ))}
          <circle cx="130" cy="130" r="44" fill="#0a2647" /><text x="130" y="136" textAnchor="middle" fontFamily="Helvetica Neue,Arial" fontWeight="900" fontSize="17" fill="#17c3d4">SOP</text>
        </>
      )
    },
    wheelPanel: { children: (
      <><span className="label">{'Question ' + (wq.i + 1) + ' of 6'}</span><h3>{q.t}</h3><p style={{ color: '#44566c' }}>{q.x}</p><p className="quote"><b>What good documentation asks:</b><br />{q.e}</p></>
    ) },
    wheelHint: { children: 'Explored ' + Object.keys(wq.seen).length + ' of 6' },
    doc: {
      onClick: (e) => { const b = e.target.closest('button'); if (b) showT(+b.dataset.i); },
      children: (
        <><div className="doc-h"></div>{T.map((x, i) => [
          <button key={'b' + i} data-i={i} className={[i === tp.i ? 'on' : '', tp.seen[i] ? 'seen' : ''].filter(Boolean).join(' ') || undefined}><i>{i + 1}</i>{x.n}</button>,
          x.subs ? <div key={'s' + i} className="subs">{x.subs.map((y) => <span key={y[0]}>{y[0]}</span>)}</div> : null
        ])}</>
      )
    },
    tplPanel: { children: (
      <>{s.q ? null : <span className="label">{'Section ' + (tp.i + 1)}</span>}<h3>{(tp.i + 1) + '. ' + s.n}</h3><p style={{ color: '#44566c' }}>{s.d}</p>
        {s.subs ? <ul className="checks" style={{ marginTop: '16px' }}>{s.subs.map((x) => <li key={x[0]}><b>{x[0]}</b><br />{x[1]}</li>)}</ul> : null}
        <p className="note" style={{ marginTop: '16px' }}>{'Explored ' + Object.keys(tp.seen).length + ' of ' + T.length + ' sections'}</p></>
    ) },
    quizBox: { children: quiz.current },
    restart: { onClick: () => resetCourse(OPTS) }
  };
  return <CoursePage gen={gen} css={css} slots={slots} opts={OPTS} />;
}

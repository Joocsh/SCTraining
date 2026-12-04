/* ══════════════════════════════════════════════════════════
   General Practice Sandbox (was simulator.html): branching scenarios,
   prompt practice, a timed quiz and deadline drills. Opens once the
   Introduction is finished (pages.txt: intro). Every score goes to the
   progress engine as before (role "general").
   ══════════════════════════════════════════════════════════ */
import { Fragment, useEffect, useRef, useState } from 'react';
import GuidePage from '../guides/parts.jsx';
import * as gen from './simulator.gen.jsx';
import css from './simulator.css?raw';
import { DEALS, SCENARIOS, PROMPTS, QUIZ, DRILLS } from './sim-data.js';
import { currentUser, setModeScore } from '../../../lib/core.js';

const MODES = [['scenario', 'Branching Scenarios'], ['sandbox', 'Prompt Practice'], ['quiz', 'Timed Quiz'], ['drill', 'Deadline Drills']];
const score = (mode, s, max) => { const me = currentUser(); if (me) setModeScore(me.id, 'general', mode, s, max); };

/* ================= SCENARIOS ================= */
function Scenarios() {
  const [cat, setCat] = useState('deals');
  /* play: the deal or scenario open, its step, right calls, the pick on this step, finished */
  const [play, setPlay] = useState(null);
  const [run, setRun] = useState(0);
  const start = (item, type) => { setPlay({ item, type, idx: 0, right: 0, pick: null, done: false }); setRun((r) => r + 1); };
  const reset = () => setPlay((p) => (p ? { ...p, open: false } : p));
  const open = play && play.open !== false;

  function pickOne(i) {
    if (play.pick !== null) return;
    const ok = play.item.steps[play.idx].choices[i].ok;
    setPlay({ ...play, pick: i, right: play.right + (ok ? 1 : 0) });
  }
  function finish() {
    score('scenario', play.right, play.item.steps.length);
    setPlay({ ...play, done: true });
  }

  let head = null, body = null, n = 0;
  if (play) {
    const it = play.item;
    n = it.steps.length;
    head = play.type === 'deal' ? (
      <><h2>{it.state + ' — ' + it.address}</h2><div className="callout info" style={{ marginTop: '6px' }}><b>The file:</b>{' ' + it.buyers + ' (buyers) · ' + it.seller + ' (seller) · ' + it.price}<br /><span className="small muted">{it.form + ' · ' + it.facts}</span></div></>
    ) : (
      <><span className="scn-tag">{it.cat}</span><h2 style={{ marginTop: '8px' }}>{it.title}</h2><div className="callout info"><b>Scenario:</b>{' ' + it.context}</div></>
    );
    if (play.done) {
      const pct = Math.round(play.right / n * 100);
      const msg = pct >= 80 ? 'Excellent — you handled this like a seasoned pro.' : pct >= 50 ? 'Solid. Review the feedback on the ones you missed.' : 'Keep practicing — revisit the playbook and try again.';
      body = (
        <div className="result"><div className="big">{pct + '%'}</div><p><b>{play.right + ' of ' + n}</b> right calls.</p><p className="muted">{msg}</p>
          <button className="btn" onClick={() => start(it, it.address ? 'deal' : 'scn')}>Replay</button><button className="btn outline" onClick={reset}>Back to scenarios</button></div>
      );
    } else {
      const step = it.steps[play.idx], picked = play.pick !== null, ok = picked && step.choices[play.pick].ok;
      body = (
        <Fragment key={run + ':' + play.idx}>
          <h3>{step.q}</h3>
          {step.choices.map((ch, j) => (
            <button key={j} className={'choice' + (picked && ch.ok ? ' correct' : '') + (picked && j === play.pick && !ch.ok ? ' wrong' : '')} disabled={picked} onClick={() => pickOne(j)}>{ch.t}</button>
          ))}
          <div className={picked ? 'fb show ' + (ok ? 'good' : 'bad') : 'fb'} id="sc-fb">{picked ? <><b>{ok ? 'Right call.' : 'Not the best call.'}</b>{' ' + step.fb}</> : null}</div>
          <div id="sc-next">{picked ? (play.idx < n - 1
            ? <button className="btn" style={{ marginTop: '14px' }} onClick={() => setPlay({ ...play, idx: play.idx + 1, pick: null })}>Next decision &rarr;</button>
            : <button className="btn gold" style={{ marginTop: '14px' }} onClick={finish}>See results &rarr;</button>) : null}</div>
        </Fragment>
      );
    }
  }
  const bar = play ? (play.done ? 100 : play.idx / n * 100) : 0;

  return (
    <>
      <div id="sc-pick" style={{ display: open ? 'none' : (play ? 'block' : undefined) }}>
        <div className="cat-tabs">
          <button className={'cat' + (cat === 'deals' ? ' active' : '')} data-cat="deals" onClick={() => setCat('deals')}>Transaction Deals</button>
          <button className={'cat' + (cat === 'roles' ? ' active' : '')} data-cat="roles" onClick={() => setCat('roles')}>Role &amp; General Scenarios</button>
        </div>
        <div className="grid g3" id="sc-cards">
          {cat === 'deals' ? Object.keys(DEALS).map((k) => {
            const d = DEALS[k];
            return (
              <div key={k} className="card link" style={{ cursor: 'pointer' }} onClick={() => start(d, 'deal')}>
                <span className="code-badge">{d.code}</span><h3 style={{ margin: '12px 0 4px' }}>{d.state}</h3>
                <p className="small muted">{d.address}</p>
                <p className="small"><b>Buyers:</b>{' ' + d.buyers}<br /><b>Price:</b>{' ' + d.price}</p>
                <span className="badge state">{d.steps.length + ' decisions'}</span>
              </div>
            );
          }) : SCENARIOS.map((s, i) => (
            <div key={i} className="card link" style={{ cursor: 'pointer' }} onClick={() => start(s, 'scn')}>
              <span className="scn-tag">{s.cat}</span>
              <h3 style={{ margin: '10px 0 4px' }}>{s.title}</h3>
              <p className="small muted">{s.role}</p>
              <span className="badge state">{s.steps.length + ' decisions'}</span>
            </div>
          ))}
        </div>
      </div>
      <div id="sc-play" style={{ display: open ? 'block' : 'none' }}>
        <div id="sc-head">{head}</div>
        <div className="progress"><i id="sc-bar" style={play ? { width: bar + '%' } : undefined}></i></div>
        <div className="scorebar"><span className="chip" id="sc-step">{play ? 'Step ' + (play.idx + 1) + ' of ' + n : ''}</span><span className="chip" id="sc-score">{play ? 'Correct: ' + play.right + '/' + n : ''}</span><button className="btn outline sm" onClick={reset}>&larr; Back to scenarios</button></div>
        <div className="scenario" id="sc-body">{body}</div>
      </div>
    </>
  );
}

/* ================= PROMPT PRACTICE ================= */
function Sandbox() {
  const [idx, setIdx] = useState(0);
  const [turn, setTurn] = useState(0);      /* a new scenario starts over (empty answer, nothing revealed) */
  const [shown, setShown] = useState(false);
  const [self, setSelf] = useState(null);   /* null until the first self score */
  const go = (d) => { setIdx((i) => (i + d + PROMPTS.length) % PROMPTS.length); setShown(false); setTurn((t) => t + 1); };
  const rate = (n) => {
    const s = (self || 0) + n;
    setSelf(s);
    score('prompt', Math.min(s, PROMPTS.length), PROMPTS.length);
    go(1);
  };
  const p = PROMPTS[idx];
  return (
    <>
      <h2>Prompt practice sandbox</h2>
      <p className="muted">Read the scenario, write the best prompt you can, then reveal a model strong prompt and why it works. Score yourself honestly.</p>
      <div className="scorebar"><span className="chip" id="sb-count">{'Scenario ' + (idx + 1) + ' of ' + PROMPTS.length}</span><span className="chip" id="sb-score">{self === null ? 'Self score: 0' : 'Self-score: ' + self}</span></div>
      <div className="scenario" id="sb-body" key={turn}>
        <span className="badge">{p.role}</span>
        <h3 style={{ marginTop: '8px' }}>{p.task}</h3>
        <label className="small muted">Write your prompt:</label>
        <textarea className="answer" id="sb-input" placeholder="You are a... Draft/Write/Summarize..."></textarea>
        <button className="btn sm" style={{ marginTop: '10px' }} onClick={() => setShown(true)}>Reveal model answer</button>
        <div className="reveal" id="sb-reveal">{shown ? <>
          <div className="prompt"><span className="lbl">WEAK PROMPT</span>{p.weak}</div>
          <div className="prompt"><span className="lbl">STRONG PROMPT</span>{p.strong}</div>
          <div className="callout"><b>Why it works:</b>{' ' + p.why}</div>
          <p className="small muted">How did your prompt compare?</p>
          <button className="btn sm gold" onClick={() => rate(1)}>Mine was just as strong (+1)</button>{' '}
          <button className="btn sm outline" onClick={() => rate(0)}>I will tighten mine</button>
        </> : null}</div>
      </div>
      <div style={{ marginTop: '14px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button className="btn outline sm" onClick={() => go(-1)}>&larr; Previous</button>
        <button className="btn sm" onClick={() => go(1)}>Next &rarr;</button>
      </div>
    </>
  );
}

/* ================= TIMED QUIZ ================= */
const clock = (sec) => Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
function Quiz() {
  /* stage: intro → play → done; the clock text keeps the last time until the next tick, as before */
  const [q, setQ] = useState({ stage: 'intro', idx: 0, score: 0, pick: null, run: 0 });
  const [time, setTime] = useState('0:00');
  const sec = useRef(0), timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);
  function begin() {
    sec.current = 0;
    clearInterval(timer.current);
    timer.current = setInterval(() => { sec.current++; setTime(clock(sec.current)); }, 1000);
    setQ((x) => ({ stage: 'play', idx: 0, score: 0, pick: null, run: x.run + 1 }));
  }
  function pickOne(i) {
    if (q.pick !== null) return;
    setQ({ ...q, pick: i, score: q.score + (i === QUIZ[q.idx].c ? 1 : 0) });
  }
  function finish() {
    clearInterval(timer.current);
    score('quiz', q.score, QUIZ.length);
    setQ({ ...q, stage: 'done', time: clock(sec.current) });
  }
  const item = QUIZ[q.idx], picked = q.pick !== null, ok = picked && q.pick === item.c;
  const pct = Math.round(q.score / QUIZ.length * 100);
  return (
    <>
      <div id="qz-intro" style={{ display: q.stage === 'intro' ? undefined : 'none' }}>
        <h2>Timed knowledge quiz</h2>
        <p className="muted">Questions across every market and role in this practice library. The clock runs while you answer, aim for speed and accuracy.</p>
        <button className="btn" onClick={begin}>Start the clock &rarr;</button>
      </div>
      <div id="qz-play" style={{ display: q.stage === 'play' ? 'block' : 'none' }}>
        <div className="scorebar"><span className="chip" id="qz-num">{q.run ? 'Q ' + (q.idx + 1) + ' / ' + QUIZ.length : ''}</span><span className="chip" id="qz-time">{time}</span><span className="chip" id="qz-score">{'Score: ' + q.score}</span></div>
        <div className="progress"><i id="qz-bar" style={q.run ? { width: (q.idx / QUIZ.length * 100) + '%' } : undefined}></i></div>
        <div className="scenario" id="qz-body">{q.run ? (
          <Fragment key={q.run + ':' + q.idx}>
            <h3>{item.q}</h3>
            {item.a.map((opt, j) => (
              <button key={j} className={'choice' + (picked && j === item.c ? ' correct' : '') + (picked && j === q.pick && q.pick !== item.c ? ' wrong' : '')} disabled={picked} onClick={() => pickOne(j)}>{opt}</button>
            ))}
            <div className={picked ? 'fb show ' + (ok ? 'good' : 'bad') : 'fb'} id="qz-fb">{picked ? (ok ? <b>Correct.</b> : <><b>Correct answer:</b>{' ' + item.a[item.c]}</>) : null}</div>
            <div id="qz-next">{picked ? (q.idx < QUIZ.length - 1
              ? <button className="btn" style={{ marginTop: '14px' }} onClick={() => setQ({ ...q, idx: q.idx + 1, pick: null })}>Next &rarr;</button>
              : <button className="btn gold" style={{ marginTop: '14px' }} onClick={finish}>Finish &rarr;</button>) : null}</div>
          </Fragment>) : null}</div>
      </div>
      <div id="qz-done" style={{ display: q.stage === 'done' ? 'block' : 'none' }}>{q.stage === 'done' ? (
        <div className="scenario"><div className="result">
          <div className="big">{pct + '%'}</div>
          <p><b>{q.score + ' / ' + QUIZ.length}</b> correct in <b>{q.time}</b></p>
          <p className="chip">{pct >= 87 ? 'SkillCloud Pro' : pct >= 67 ? 'Solid Associate' : 'Keep Studying'}</p>
          <div style={{ marginTop: '16px' }}><button className="btn" onClick={begin}>Retake quiz</button></div>
        </div></div>) : null}</div>
    </>
  );
}

/* ================= DEADLINE DRILLS ================= */
function addCal(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function addBiz(d, n) { const x = new Date(d); let added = 0; while (added < n) { x.setDate(x.getDate() + 1); const dow = x.getDay(); if (dow !== 0 && dow !== 6) added++; } return x; }
function subBiz(d, n) { const x = new Date(d); let r = 0; while (r < n) { x.setDate(x.getDate() - 1); const dow = x.getDay(); if (dow !== 0 && dow !== 6) r++; } return x; }
function iso(d) { return d.toISOString().slice(0, 10); }
function pretty(d) { return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }); }
function expected(row, startISO) {
  const start = new Date(startISO + 'T00:00:00');
  if (row.mode === 'cal') return addCal(start, row.n);
  if (row.mode === 'biz') return addBiz(start, row.n);
  if (row.mode === 'bizBefore') return subBiz(new Date(row.ref + 'T00:00:00'), row.n);
  return start;
}
function Drills() {
  const [key, setKey] = useState('tx');
  const [turn, setTurn] = useState(0);
  const [fb, setFb] = useState({});         /* row id → ['good' | 'bad' | 'show', text] */
  const [result, setResult] = useState(null);
  const d = DRILLS[key];
  const input = (id) => document.getElementById('dr-' + id);
  function pick(k) { setKey(k); setFb({}); setResult(null); setTurn((t) => t + 1); }
  function check() {
    let right = 0;
    const out = {};
    d.rows.forEach((r) => {
      const inp = input(r.id);
      if (inp.value && inp.value === iso(expected(r, d.start))) { right++; out[r.id] = ['good']; inp.style.borderColor = 'var(--good)'; }
      else { out[r.id] = ['bad']; inp.style.borderColor = 'var(--bad)'; }
    });
    setFb(out);
    setResult({ right });
    score('drill', right, d.rows.length);
  }
  function show() {
    const out = {};
    d.rows.forEach((r) => {
      const exp = expected(r, d.start);
      input(r.id).value = iso(exp);
      out[r.id] = ['show', pretty(exp)];
      input(r.id).style.borderColor = 'var(--teal)';
    });
    setFb(out);
    setResult({ shown: true });
  }
  const all = result && result.right === d.rows.length;
  return (
    <>
      <h2>Deadline tracker drills</h2>
      <p className="muted">Given the contract dates, fill in the correct deadline for each milestone. The tool checks every date against that state's rules.</p>
      <div className="cat-tabs" id="dr-pick">{Object.keys(DRILLS).map((k) => (
        <button key={k} className={'cat' + (k === key ? ' active' : '')} onClick={() => pick(k)}>{DRILLS[k].state}</button>
      ))}</div>
      <div className="scenario" id="dr-body" key={turn}>
        <h3><span className="code-badge">{d.code}</span>{'  ' + d.deal}</h3>
        <div className="callout info">{d.startLabel}</div>
        <table className="tbl"><tbody><tr><th>Milestone</th><th>Rule</th><th>Your deadline</th></tr>
          {d.rows.map((r) => (
            <tr key={r.id}><td>{r.label}</td><td className="small muted">{r.rule}</td>
              <td><input type="date" id={'dr-' + r.id} style={{ padding: '7px', border: '1px solid #c9d4df', borderRadius: '8px' }} />
                <div className="small" id={'drfb-' + r.id}>{fb[r.id] ? (fb[r.id][0] === 'show'
                  ? <span className="muted">{fb[r.id][1]}</span>
                  : fb[r.id][0] === 'good' ? <span style={{ color: 'var(--good)' }}>Correct</span> : <span style={{ color: 'var(--bad)' }}>Try again</span>) : null}</div></td></tr>
          ))}</tbody></table>
        <button className="btn" onClick={check}>Check my deadlines</button>{' '}
        <button className="btn outline" onClick={show}>Show answers</button>
        <div id="dr-result" style={{ marginTop: '12px' }}>{result ? (result.shown
          ? <div className="callout"><b>Answers filled in.</b>{' Each date follows the ' + d.state + ' rule shown in the middle column.'}</div>
          : <div className={'callout ' + (all ? '' : 'warn')}><b>{result.right + ' / ' + d.rows.length + ' correct.'}</b>{' ' + (all ? 'Perfect deadline table.' : 'Use Show answers to learn the ones you missed.')}</div>) : null}</div>
      </div>
    </>
  );
}

export default function Simulator() {
  const [mode, setMode] = useState('scenario');
  const panel = (id, C) => ({ className: 'panel' + (mode === id ? ' active' : ''), children: <C /> });
  const slots = {
    modeTabs: { children: MODES.map(([id, label]) => (
      <button key={id} className={'tab' + (mode === id ? ' active' : '')} data-mode={id} onClick={() => setMode(id)}>{label}</button>
    )) },
    scenario: panel('scenario', Scenarios), sandbox: panel('sandbox', Sandbox), quiz: panel('quiz', Quiz), drill: panel('drill', Drills)
  };
  return <GuidePage gen={gen} css={css} slots={slots} />;
}

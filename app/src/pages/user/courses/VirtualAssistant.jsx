/* ══════════════════════════════════════════════════════════
   Real Estate Virtual Assistant: video lessons, the Area Flowchart, the
   TransactionDesk guide and four assessments, on the course player.
   The content is in virtual-assistant.data.js. The videos are served from
   /media/va-training/ to signed-in people only (deploy/media.sh); three come from YouTube.
   ══════════════════════════════════════════════════════════ */
import { useEffect, useRef, useState } from 'react';
import CoursePage from '../course/player.jsx';
import * as db from '../../../lib/db.js';
import { useCourse } from '../course/ctx.js';
import { Draft, Jump, Lesson, OutlineBtn } from '../course/parts.jsx';
import { FLOW_PAGES, FLOW_TEXT, GUIDE_PAGES, LESSONS, PASS, QUIZZES } from './virtual-assistant.data.js';
import css from './virtual-assistant.css?raw';

const OPTS = { id: 'va-training', title: 'Real Estate Virtual Assistant', kick: 'VA training', store: 'sc_va_training__', kit: true };
const IMG = '/assets/img/va/training/', MEDIA = '/media/va-training/', PDF = '/assets/docs/transactiondesk-guide.pdf';
const cx = (...a) => a.filter(Boolean).join(' ') || undefined;
const two = (n) => String(n).padStart(2, '0');
const clock = (s) => Math.floor(s / 60) + ':' + two(s % 60);
const many = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const graded = (quiz) => QUIZZES[quiz].qs.filter((q) => q.t !== 'open');

/* ── images that open full size, with their own keys ── */
function Zoom({ src, count, at, onMove, onClose, label }) {
  const [big, setBig] = useState(false);
  const closeBtn = useRef(null);
  const now = useRef(null); now.current = { at, count, onMove, onClose };
  useEffect(() => {
    const before = document.activeElement;
    closeBtn.current.focus();
    /* the course's own arrow keys change lesson: they stop here while an image is open */
    const onKey = (e) => {
      const s = now.current;
      if (e.key === 'Escape') s.onClose();
      else if (e.key === 'ArrowLeft' && s.at > 1) s.onMove(s.at - 1);
      else if (e.key === 'ArrowRight' && s.at < s.count) s.onMove(s.at + 1);
      else if (!/^Arrow/.test(e.key)) return;
      e.stopPropagation();
    };
    document.addEventListener('keydown', onKey, true);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = '';
      if (before && before.focus) before.focus({ preventScroll: true });
    };
  }, []);
  return (
    <div className={cx('vt-zoom', big && 'big')} role="dialog" aria-modal="true" aria-label={label}>
      <div className="vt-zoom-bar">
        <button className="c-btn ghost" disabled={at === 1} onClick={() => onMove(at - 1)}>&larr; Previous</button>
        <span>{'Page ' + at + ' of ' + count}</span>
        <button className="c-btn ghost" disabled={at === count} onClick={() => onMove(at + 1)}>Next &rarr;</button>
        <button className="c-btn primary" ref={closeBtn} onClick={onClose}>Close</button>
      </div>
      <div className="vt-zoom-in"><button onClick={() => setBig(!big)} aria-label={big ? 'Fit to the screen' : 'Zoom in'}><img src={src(at)} alt={label + ', page ' + at} /></button></div>
    </div>
  );
}

/* ── a video: only the lesson on screen loads its file, and leaving the lesson stops it ── */
function Video({ n, l }) {
  const on = useCourse().cur === n;
  const [bad, setBad] = useState(false);
  if (!l.sec) return <div className="vt-video soon"><b>Video coming soon</b><span>You can continue to the next lesson. Come back for this one when it is ready.</span></div>;
  if (!on) return <div className="vt-video"></div>;
  if (l.yt) {
    return (
      <>
        <div className="vt-video"><iframe src={'https://www.youtube-nocookie.com/embed/' + l.yt + '?rel=0'} title={l.title} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"></iframe></div>
        <p className="vt-credit">Video by {l.by} on YouTube. <a href={'https://www.youtube.com/watch?v=' + l.yt} target="_blank" rel="noopener">Open it on YouTube</a> if it does not play here.</p>
      </>
    );
  }
  if (bad) return <div className="vt-video soon" role="alert"><b>The video did not load</b><button className="c-btn primary" onClick={() => setBad(false)}>Try again</button></div>;
  return (
    <div className="vt-video"><video controls playsInline preload="metadata" controlsList="nodownload" aria-label={l.title}
      src={MEDIA + l.id + '.mp4'} poster={MEDIA + l.id + '.jpg'} onError={() => setBad(true)}></video></div>
  );
}

function VideoLesson({ n, l }) {
  const inMod = LESSONS.filter((x) => x.mod === l.mod && x.t === 'video');
  const k = inMod.indexOf(l) + 1;
  return (
    <>
      <h2>{l.title}</h2>
      <p className="vt-meta">{inMod.length > 1 ? 'Video ' + k + ' of ' + inMod.length : 'Video'}{l.sec ? ' · ' + clock(l.sec) : ''}</p>
      <Video n={n} l={l} />
      <div className="c-actions"><button className="c-btn primary" data-next="">Next: {LESSONS[n + 1].title} &rarr;</button></div>
    </>
  );
}

/* ── the Area Flowchart ── */
const flowSrc = (i) => IMG + 'flow-' + two(i) + '.jpg';
function Flowchart() {
  const [at, setAt] = useState(0);
  return (
    <>
      <h2>Area Flowchart</h2>
      <p className="lead">Use this Area Flowchart to understand each role, how the roles connect, and what is expected of you. Select any page to enlarge it.</p>
      <div className="vt-pages">
        {Array.from({ length: FLOW_PAGES }, (_, i) => i + 1).map((i) => (
          <figure key={i}>
            <button className="vt-page" onClick={() => setAt(i)} aria-label={'Enlarge page ' + i}><img src={flowSrc(i)} alt={'Area Flowchart, page ' + i + ' of ' + FLOW_PAGES} width="2000" height="1126" loading="lazy" /></button>
            <figcaption>{'Page ' + i + ' of ' + FLOW_PAGES}</figcaption>
            {FLOW_TEXT[i] ? (
              <details className="more"><summary>Read the text of this page</summary><div className="more-body">
                {FLOW_TEXT[i].map(([h, lines]) => <div key={h} className="vt-text"><h3>{h}</h3><ul>{lines.map((x) => <li key={x}>{x}</li>)}</ul></div>)}
              </div></details>
            ) : null}
          </figure>
        ))}
      </div>
      <div className="c-actions"><button className="c-btn primary" data-next="">Continue to Module 2 &rarr;</button></div>
      {at ? <Zoom src={flowSrc} count={FLOW_PAGES} at={at} onMove={setAt} onClose={() => setAt(0)} label="Area Flowchart" /> : null}
    </>
  );
}

/* ── the TransactionDesk guide ── */
const guideSrc = (i) => IMG + 'guide-' + two(i) + '.jpg';
function Guide({ n }) {
  const [pg, setPg] = useState(1);
  const [zoom, setZoom] = useState(false);
  const pager = (
    <div className="vt-pager">
      <button className="c-btn ghost" disabled={pg === 1} onClick={() => setPg(pg - 1)}>&larr; Previous</button>
      <label>Page <select value={pg} onChange={(e) => setPg(+e.target.value)}>{Array.from({ length: GUIDE_PAGES }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select> {'of ' + GUIDE_PAGES}</label>
      <button className="c-btn ghost" disabled={pg === GUIDE_PAGES} onClick={() => setPg(pg + 1)}>Next &rarr;</button>
    </div>
  );
  return (
    <>
      <h2>TransactionDesk guide</h2>
      <p className="lead">The step-by-step TransactionDesk process for creating a transaction. Keep it open while you work, and come back to it any time.</p>
      <div className="c-actions"><a className="c-btn ghost" href={PDF} target="_blank" rel="noopener">Open PDF</a><a className="c-btn ghost" href={PDF} download="TransactionDesk_Guide.pdf">Download PDF</a></div>
      {pager}
      <button className="vt-page" onClick={() => setZoom(true)} aria-label={'Enlarge page ' + pg}><img src={guideSrc(pg)} alt={'TransactionDesk guide, page ' + pg + ' of ' + GUIDE_PAGES} width="1105" height="1430" loading="lazy" /></button>
      {pager}
      <div className="c-actions"><button className="c-btn primary" data-next="">Next: {LESSONS[n + 1].title} &rarr;</button></div>
      {zoom ? <Zoom src={guideSrc} count={GUIDE_PAGES} at={pg} onMove={setPg} onClose={() => setZoom(false)} label="TransactionDesk guide" /> : null}
    </>
  );
}

/* ── an assessment: answer once, see why, 80% to pass, retry as often as needed ── */
const KIND = { single: 'Choose one', tf: 'True or false', multi: 'Select all that apply', open: 'Written answer' };
function shuffled(a) {
  const s = a.slice();
  for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; }
  return s;
}
function fresh(def) {
  return { ans: {}, sel: {}, order: def.qs.map((q) => { const o = (q.o || []).map((_, i) => i); return q.fixed || q.t === 'tf' ? o : shuffled(o); }) };
}
function isRight(q, a) {
  if (a === undefined) return false;
  if (q.t === 'multi') return a.length === q.a.length && a.every((x) => q.a.includes(x));
  if (q.t === 'open') return !!a;
  return a === q.a;
}

function Assessment({ n, l }) {
  const api = useCourse();
  const def = QUIZZES[l.quiz], total = def.qs.length, need = Math.ceil(PASS * total);
  const passedBefore = api.passedAll(n);
  const [run, setRun] = useState(() => fresh(def));
  const [review, setReview] = useState(passedBefore);   /* passed on an earlier visit: the result, not the questions */
  const [empty, setEmpty] = useState(null);
  const top = useRef(null);

  /* k of a graded question, as the database numbers them */
  const gateOf = (i) => def.qs.slice(0, i).filter((q) => q.t !== 'open').length;
  function answer(i, a) {
    if (run.ans[i] !== undefined) return;
    const q = def.qs[i], ans = { ...run.ans, [i]: a };
    if (q.t !== 'open') api.record(n, gateOf(i), isRight(q, a));
    setRun({ ...run, ans });
    if (Object.keys(ans).length === total && def.qs.filter((x, j) => isRight(x, ans[j])).length >= need) {
      for (let k = 0; k < api.meta[n].gates; k++) api.state.passed[l.id + ':' + k] = 1;
      api.save(); api.render();
    }
  }
  function toggle(i, o) {
    const s = run.sel[i] || [];
    setRun({ ...run, sel: { ...run.sel, [i]: s.includes(o) ? s.filter((x) => x !== o) : [...s, o] } });
  }
  function submit(i, key) {
    const v = (api.C.drafts[key] || '').trim();
    setEmpty(v ? null : i);
    if (!v) return;
    /* saved now, not only by the box's own timer */
    api.persistDrafts(); db.draft(key, v);
    answer(i, v);
  }
  function retry() {
    setRun(fresh(def)); setReview(false); setEmpty(null);
    top.current.scrollIntoView({ block: 'start' });
  }

  const done = Object.keys(run.ans).length;
  const score = def.qs.filter((q, i) => isRight(q, run.ans[i])).length;
  const ok = score >= need;
  const nextBtn = <button className="c-btn primary" data-next="">Next: {LESSONS[n + 1].title} &rarr;</button>;

  return (
    <>
      <h2 ref={top} className="vt-top">{def.title}</h2>
      <p className="lead">{(def.intro ? def.intro + ' ' : '') + 'You need ' + Math.round(PASS * 100) + '% to pass (' + need + ' of ' + total + '), and you can retry as often as you need.'}</p>
      {review ? (
        <div className="vt-result ok"><div><b>Assessment passed</b><span>Your result is saved. Retake it any time to practice.</span></div>
          <div className="c-actions">{nextBtn}<button className="c-btn ghost" onClick={retry}>Retake</button></div></div>
      ) : (
        <div className="checkpoint vt-quiz">
          <div className="cp-head"><span className="cp-badge">✓</span><div><h3>Assessment</h3><p>{many(total, 'question')}</p></div><span className="cp-state">{done + ' of ' + total + ' answered'}</span></div>
          <div className="cp-body">
            {def.qs.map((q, i) => {
              const a = run.ans[i], shut = a !== undefined, good = isRight(q, a), sel = shut && q.t === 'multi' ? a : (run.sel[i] || []);
              return (
                <div key={i} className="task" role="group" aria-labelledby={l.id + '-q' + i}>
                  <p className="task-q" id={l.id + '-q' + i}><small>{'Question ' + (i + 1) + ' · ' + KIND[q.t]}</small>{q.q}</p>
                  {q.t === 'open' ? (
                    <>
                      <Draft className="vt-write" data-draft={q.draft} rows="4" disabled={shut} aria-labelledby={l.id + '-q' + i} placeholder="Type your answer here" />
                      {shut ? <p className="fb good">Answer recorded.</p> : <div className="c-actions"><button className="c-btn ghost" onClick={() => submit(i, q.draft)}>Submit answer</button></div>}
                      {empty === i ? <p className="fb bad" role="alert">Write your answer first.</p> : null}
                    </>
                  ) : (
                    <>
                      {run.order[i].map((o, pos) => {
                        const correct = q.t === 'multi' ? q.a.includes(o) : q.a === o, mine = q.t === 'multi' ? sel.includes(o) : a === o;
                        return (
                          <button key={o} className={cx('choice', shut && correct && 'right', shut && mine && !correct && 'wrong', !shut && mine && 'picked')} disabled={shut}
                            aria-pressed={q.t === 'multi' ? mine : undefined} onClick={() => (q.t === 'multi' ? toggle(i, o) : answer(i, o))}>
                            <span className="key">{q.t === 'multi' ? (mine ? '✓' : '') : 'ABCDEF'[pos]}</span>{q.o[o]}</button>
                        );
                      })}
                      {q.t === 'multi' && !shut ? <div className="c-actions"><button className="c-btn ghost" disabled={!sel.length} onClick={() => answer(i, sel)}>Check answer</button></div> : null}
                      {shut ? <p className={'fb ' + (good ? 'good' : 'bad')} role="status">{(good ? 'Correct. ' : 'Not quite. ') + (q.why || (good ? '' : 'The correct answer is marked in green.'))}</p> : null}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
      {!review && done === total ? (
        <div className={cx('vt-result', ok && 'ok')} role="status"><div><b>{(ok ? 'Passed: ' : 'Not passed yet: ') + score + ' of ' + total + ' (' + Math.round(score / total * 100) + '%)'}</b>
          <span>{ok ? 'Your progress is saved.' : 'You need ' + need + ' of ' + total + '. Review the feedback above, then try again.'}</span></div>
          <div className="c-actions">{ok || passedBefore ? nextBtn : null}<button className={'c-btn ' + (ok ? 'ghost' : 'primary')} onClick={retry}>{ok ? 'Retake' : 'Retry assessment'}</button></div></div>
      ) : null}
    </>
  );
}

/* ── welcome and finish ── */
const MODULES = LESSONS.reduce((out, l) => {
  if (!/^Module/.test(l.mod)) return out;
  const last = out[out.length - 1];
  if (last && last.mod === l.mod) last.list.push(l);
  else out.push({ mod: l.mod, title: l.mod.replace(/^Module \d+ · /, ''), goal: l.goal, list: [l] });
  return out;
}, []);
function inside(list) {
  const v = list.filter((l) => l.t === 'video').length, q = list.some((l) => l.t === 'quiz'), r = list.some((l) => l.t === 'flow' || l.t === 'guide');
  return [v && many(v, 'video'), r && 'reference', q && 'assessment'].filter(Boolean).join(' · ');
}
const VIDEOS = LESSONS.filter((l) => l.sec).length, CHECKS = LESSONS.filter((l) => l.t === 'quiz').length;

function Welcome() {
  return (
    <>
      <div className="cover" style={{ backgroundImage: "url('/assets/img/va/ai-ops/m2-foundations.jpg')" }}><div><h3>Real Estate Virtual Assistant</h3></div></div>
      <h2>Learn the work of a real estate virtual assistant.</h2>
      <p className="lead">{'Work through ' + MODULES.length + ' modules in order: the Area Flowchart, customer service, the real estate transaction process, your VA tools, and the final assessment.'}</p>
      <div className="block"><h3 className="blk-h">How this training works</h3>
        <ul className="checks">
          <li>{VIDEOS + ' short videos. Watch them in the order shown in each module.'}</li>
          <li>Two references, the Area Flowchart and the TransactionDesk guide. Come back to them any time.</li>
          <li>{CHECKS + ' assessments. You need ' + Math.round(PASS * 100) + '% to pass, and you can retry.'}</li>
        </ul></div>
      <div className="block"><h3 className="blk-h">The modules</h3>
        <div className="vt-mods">{MODULES.map((m, i) => (
          <Jump key={m.mod} as="button" className="vt-mod" data-jump={m.list[0].id}><b>{i + 1}</b><span><strong>{m.title}</strong><small>{inside(m.list)}</small></span></Jump>
        ))}</div></div>
      <div className="c-actions"><button className="c-btn primary" data-next="">Start Module 1 &rarr;</button></div>
    </>
  );
}
function Finish() {
  return (
    <>
      <div className="done-card"><div className="done-mark">✓</div><div>
        <h2>You finished Real Estate Virtual Assistant.</h2>
        <p className="lead">You passed the four assessments. Come back to any video or reference from the outline whenever you need it.</p></div></div>
      <div className="c-actions"><button className="c-btn primary" data-cert="">View certificate</button><a className="c-btn ghost" href="/paths.html#va">Back to Paths</a></div>
    </>
  );
}

const BODY = { welcome: Welcome, video: VideoLesson, flow: Flowchart, guide: Guide, quiz: Assessment, finish: Finish };
const gen = {
  META: LESSONS.map((l) => ({ id: l.id, mod: l.mod, title: l.title, split: false, gates: l.t === 'quiz' ? graded(l.quiz).length : 0 })),
  LINKS: ['/assets/css/topbar.css?v=20260925', '/assets/css/course.css?v=20261016d', '/assets/css/course-kit.css?v=20261016'],
  TITLE: 'Real Estate Virtual Assistant · VA · SkillCloud Academy',
  DESCRIPTION: 'Real Estate Virtual Assistant: customer service, the transaction process and the tools of a real estate VA.',
  BODY: { className: '', data: {} },
  Before: () => (
    <header className="scbar light"><OutlineBtn /><a className="scbar-logo" href="/index.html" aria-label="Skill Cloud Academy home"><img src="/assets/img/skillcloud-navlogo.png" alt="Skill Cloud" /></a>{' '}<span className="scbar-ctx">Real Estate Virtual Assistant</span>{' '}<div className="scbar-right"><a className="scbar-exit" href="/paths.html#va">Back to Paths</a></div></header>
  ),
  Main: () => (
    <main className="c-stage" id="stage" tabIndex="-1">
      {LESSONS.map((l, n) => { const T = BODY[l.t]; return <Lesson key={l.id} n={n} as="section" className={'lesson vt vt-' + l.t} id={l.id} data-mod={l.mod} data-title={l.title}><T n={n} l={l} /></Lesson>; })}
    </main>
  ),
  After: () => null
};

export default function VirtualAssistant() {
  return <CoursePage gen={gen} css={css} opts={OPTS} />;
}

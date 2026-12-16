/* ══════════════════════════════════════════════════════════
   Visual & Social Media Fundamentals for Real Estate Admin Roles: a
   Marketing training that complements Marketing Training. Ten reading
   modules with a quiz each, a final check, and a practical assessment
   whose two written answers the coach reads in the profile.
   The content is in visual-social.data.js and visual-social.gen.jsx. The
   Module 2 video is served from /media/visual-social/ to signed-in people
   only (deploy/media.sh).
   ══════════════════════════════════════════════════════════ */
import { useRef, useState } from 'react';
import CoursePage from '../course/player.jsx';
import * as db from '../../../lib/db.js';
import { useCourse } from '../course/ctx.js';
import { Draft, Jump, Lesson, OutlineBtn } from '../course/parts.jsx';
import { GLOSSARY, LESSONS, LIFE, PASS, PROMPTS, QUIZZES } from './visual-social.data.js';
import { BODIES } from './visual-social.gen.jsx';
import css from './visual-social.css?raw';

const OPTS = { id: 'visual-social', title: 'Visual & Social Media Fundamentals', kick: 'Marketing training', store: 'sc_visual_social__', kit: true };
const IMG = '/assets/img/marketing/visual/', MEDIA = '/media/visual-social/';
const cx = (...a) => a.filter(Boolean).join(' ') || undefined;
const many = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const shuffled = (a) => {
  const s = a.slice();
  for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; }
  return s;
};
const nextOf = (n) => LESSONS[n + 1];

/* ── the Module 2 video: only the lesson on screen loads it ── */
function clipFor(n) {
  return function Clip() {
    const on = useCourse().cur === n;
    const [bad, setBad] = useState(false);
    return (
      <div className="sm-vid"><h3>Social Media Conversation</h3>
        {!on ? <div className="vt-video"></div>
          : bad ? <div className="vt-video soon" role="alert"><b>The video did not load</b><button className="c-btn primary" onClick={() => setBad(false)}>Try again</button></div>
            : <div className="vt-video"><video controls playsInline preload="metadata" controlsList="nodownload" aria-label="Social Media Conversation"
              src={MEDIA + 'social-media-conversation.mp4'} poster={MEDIA + 'social-media-conversation.jpg'} onError={() => setBad(true)}></video></div>}
      </div>
    );
  };
}

/* ── a reading lesson; the first one of a module opens with the module's goal ── */
function Read({ n, l }) {
  const Body = BODIES[l.id];
  const first = LESSONS[n - 1].mod !== l.mod;
  const [Clip] = useState(() => clipFor(n));
  return (
    <>
      {first ? <div className="sm-goal"><b>Goal</b><span>{l.goal}</span></div> : null}
      <h2>{l.title}</h2>
      <div className="sm-body"><Body Clip={Clip} /></div>
      {l.id === 'copyright-checklist' ? <figure className="sm-fig info"><a href={IMG + 'sourcing-copyright.jpg'} target="_blank" rel="noopener"><img src={IMG + 'sourcing-copyright.jpg'} alt="Content sourcing and copyright safety in real estate: approved sources, safe external use, never use, copyright basics, listing controls and the professional safeguard" width="1142" height="2048" loading="lazy" /></a><figcaption>Content sourcing and copyright safety. Select it to open it full size.</figcaption></figure> : null}
      <div className="c-actions"><button className="c-btn primary" data-next="">Next: {nextOf(n).title} &rarr;</button></div>
    </>
  );
}

/* ── a quiz: answer once, see why, 80% to pass, retry as often as needed ── */
function fresh(def) {
  return { ans: {}, qorder: def.shuffle ? shuffled(def.qs.map((_, i) => i)) : def.qs.map((_, i) => i), order: def.qs.map((q) => shuffled(q.o.map((_, i) => i))) };
}
function Quiz({ n, l }) {
  const api = useCourse();
  const def = QUIZZES[l.quiz], total = def.qs.length, need = Math.ceil(PASS * total);
  const passedBefore = api.passedAll(n);
  const [run, setRun] = useState(() => fresh(def));
  const [review, setReview] = useState(passedBefore);   /* passed on an earlier visit: the result, not the questions */
  const top = useRef(null);

  function answer(i, o) {
    if (run.ans[i] !== undefined) return;
    const ans = { ...run.ans, [i]: o };
    api.record(n, i, o === def.qs[i].a);   /* i is the question's place in the database, whatever order it shows in */
    setRun({ ...run, ans });
    if (Object.keys(ans).length === total && def.qs.filter((q, j) => ans[j] === q.a).length >= need) {
      for (let k = 0; k < api.meta[n].gates; k++) api.state.passed[l.id + ':' + k] = 1;
      api.save(); api.render();
    }
  }
  function retry() {
    setRun(fresh(def)); setReview(false);
    top.current.scrollIntoView({ block: 'start' });
  }

  const done = Object.keys(run.ans).length;
  const score = def.qs.filter((q, i) => run.ans[i] === q.a).length;
  const ok = score >= need;
  const nextBtn = <button className="c-btn primary" data-next="">Next: {nextOf(n).title} &rarr;</button>;

  return (
    <>
      {l.id === 'final-check' ? <div className="sm-goal"><b>Goal</b><span>{l.goal}</span></div> : null}
      <h2 ref={top} className="vt-top">{l.id === 'final-check' ? 'Show what you know' : 'Check your understanding'}</h2>
      <p className="lead">{(def.intro ? def.intro + ' ' : '') + 'You need ' + Math.round(PASS * 100) + '% to pass (' + need + ' of ' + total + '), and you can retry as often as you need.'}</p>
      {review ? (
        <div className="vt-result ok"><div><b>Quiz passed</b><span>Your result is saved. Retake it any time to practice.</span></div>
          <div className="c-actions">{nextBtn}<button className="c-btn ghost" onClick={retry}>Retake</button></div></div>
      ) : (
        <div className="checkpoint vt-quiz">
          <div className="cp-head"><span className="cp-badge">✓</span><div><h3>{def.title}</h3><p>{many(total, 'question')}</p></div><span className="cp-state">{done + ' of ' + total + ' answered'}</span></div>
          <div className="cp-body">
            {run.qorder.map((i, pos) => {
              const q = def.qs[i], a = run.ans[i], shut = a !== undefined, good = a === q.a;
              return (
                <div key={i} className="task" role="group" aria-labelledby={l.id + '-q' + i}>
                  <p className="task-q" id={l.id + '-q' + i}><small>{'Question ' + (pos + 1) + ' of ' + total}</small>{q.q}</p>
                  {run.order[i].map((o, k) => (
                    <button key={o} className={cx('choice', shut && o === q.a && 'right', shut && a === o && o !== q.a && 'wrong')} disabled={shut} onClick={() => answer(i, o)}>
                      <span className="key">{'ABCDEF'[k]}</span>{q.o[o]}</button>
                  ))}
                  {shut ? <p className={'fb ' + (good ? 'good' : 'bad')} role="status">{(good ? 'Correct. ' : 'Not quite. ') + q.why}</p> : null}
                </div>
              );
            })}
          </div>
        </div>
      )}
      {!review && done === total ? (
        <div className={cx('vt-result', ok && 'ok')} role="status"><div><b>{(ok ? 'Passed: ' : 'Not passed yet: ') + score + ' of ' + total + ' (' + Math.round(score / total * 100) + '%)'}</b>
          <span>{ok ? 'Your progress is saved.' : 'You need ' + need + ' of ' + total + '. Review the explanations above, then try again.'}</span></div>
          <div className="c-actions">{ok || passedBefore ? nextBtn : null}<button className={'c-btn ' + (ok ? 'ghost' : 'primary')} onClick={retry}>{ok ? 'Retake' : 'Try again'}</button></div></div>
      ) : null}
    </>
  );
}

/* ── the practical assessment: the assignment, then the link and the captions for the coach ── */
function Practical({ n, l }) {
  const api = useCourse();
  const Body = BODIES[l.id];
  const [sent, setSent] = useState(() => PROMPTS.reduce((o, p) => ({ ...o, [p.key]: !!(api.C.drafts[p.key] || '').trim() }), {}));
  const [empty, setEmpty] = useState(null);
  function submit(key) {
    const v = (api.C.drafts[key] || '').trim();
    setEmpty(v ? null : key);
    if (!v) return;
    api.persistDrafts(); db.draft(key, v);
    setSent((s) => ({ ...s, [key]: true }));
  }
  return (
    <>
      <div className="sm-goal"><b>Goal</b><span>{l.goal}</span></div>
      <h2>{l.title}</h2>
      <div className="sm-body"><Body /></div>
      <div className="block"><h3 className="blk-h">Send it to your coach</h3>
        <p className="sm-help">Share your four posts from Canva (or put the four files in a shared folder) and paste the link here, then add your captions. Your coach sees both in your profile.</p>
        {PROMPTS.map((p) => (
          <div key={p.key} className="sm-ask">
            <label htmlFor={'f-' + p.key}>{p.label}</label>
            <Draft id={'f-' + p.key} className="vt-write" data-draft={p.key} rows={p.key === 'vs-captions' ? 8 : 2} placeholder={p.key === 'vs-captions' ? 'Instagram: …\nFacebook: …\nLinkedIn: …\nGoogle Business Profile: …' : 'https://…'} />
            <div className="c-actions"><button className="c-btn ghost" onClick={() => submit(p.key)}>{sent[p.key] ? 'Save changes' : 'Submit'}</button>{sent[p.key] ? <span className="sm-ok">Sent to your coach.</span> : null}</div>
            {empty === p.key ? <p className="fb bad" role="alert">Write it first.</p> : null}
          </div>
        ))}
      </div>
      <div className="c-actions"><button className="c-btn primary" data-next="">Finish the training &rarr;</button></div>
    </>
  );
}

/* ── welcome and finish ── */
const MODULES = LESSONS.reduce((out, l) => {
  if (!/^Module/.test(l.mod)) return out;
  const last = out[out.length - 1];
  if (last && last.mod === l.mod) last.list.push(l);
  else out.push({ mod: l.mod, title: l.mod.replace(/^Module \d+ · /, ''), list: [l] });
  return out;
}, []);
const READS = MODULES.slice(0, 10);

function Glossary() {
  const [q, setQ] = useState('');
  const s = q.trim().toLowerCase();
  const list = GLOSSARY.filter(([t, d]) => !s || t.toLowerCase().includes(s) || d.toLowerCase().includes(s));
  return (
    <div className="block"><h3 className="blk-h">Glossary</h3>
      <p className="sm-help">Terms you will meet in the modules. Filter to find one.</p>
      <input className="sm-filter" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter terms, for example brand or CTA" aria-label="Filter the glossary" />
      <dl className="sm-gloss">{list.length ? list.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>) : <div><dt>No match</dt><dd>Try a shorter word.</dd></div>}</dl>
    </div>
  );
}

function Welcome() {
  return (
    <>
      <div className="cover" style={{ backgroundImage: "url('/assets/img/marketing-path.jpg')" }}><div><h3>Visual &amp; Social Media Fundamentals</h3></div></div>
      <h2>Produce clean, consistent, brand-compliant posts and emails.</h2>
      <p className="lead">Administrative professionals are often asked to assemble posts, format graphics, prepare listing announcements and organize visual communications. This training gives you clear, practical standards for doing that work with structure, accuracy and reliability. It complements Marketing Training.</p>
      <div className="sm-cols">
        <div className="sm-card"><h3>This training is</h3><ul><li>Visual literacy</li><li>Platform awareness</li><li>Canva execution</li><li>Brand compliance</li></ul></div>
        <div className="sm-card"><h3>This training is not</h3><ul><li>Graphic design</li><li>Marketing strategy</li><li>Paid ads management</li><li>Branding creation</li></ul></div>
        <div className="sm-card"><h3>Who it is for</h3><ul><li>Administrative assistants</li><li>Transaction and listing coordinators</li><li>Processors and CSRs</li><li>Operations support staff</li></ul></div>
      </div>
      <div className="sm-note"><b>Your role</b>Execution, not strategy. You prepare posts from approved templates, verify the details and protect the brand.</div>
      <div className="block"><h3 className="blk-h">How this training works</h3>
        <ul className="checks">
          <li>{'Learn ' + READS.length + ' short modules, with a quiz after each. You need ' + Math.round(PASS * 100) + '% to pass, and you can retry.'}</li>
          <li>{'Pass the final check: ' + QUIZZES.final.qs.length + ' questions from all the modules.'}</li>
          <li>Complete the practical assessment: four Canva posts, sent to your coach with their captions.</li>
        </ul></div>
      <div className="block"><h3 className="blk-h">Every post travels the same road</h3>
        <p className="sm-help">Content is produced in response to an operational need and follows the same four steps each time. Canva is used in the Prepare step.</p>
        <div className="sm-life">{LIFE.map(([t, d]) => <div key={t}><b>{t}</b><span>{d}</span></div>)}</div></div>
      <figure className="sm-fig info"><a href={IMG + 'operational-system.jpg'} target="_blank" rel="noopener"><img src={IMG + 'operational-system.jpg'} alt="Social media as an operational system: visibility, structure, platform roles, admin execution, boundaries and outcome. Core principle: consistency protects professionalism." width="527" height="945" loading="lazy" /></a><figcaption>Social media as an operational system</figcaption></figure>
      <Glossary />
      <div className="block"><h3 className="blk-h">The modules</h3>
        <div className="vt-mods">{MODULES.map((m, i) => (
          <Jump key={m.mod} as="button" className="vt-mod" data-jump={m.list[0].id}><b>{i + 1}</b><span><strong>{m.title}</strong><small>{m.list.some((x) => x.t === 'quiz') ? 'reading · quiz' : 'assignment'}</small></span></Jump>
        ))}</div></div>
      <div className="c-actions"><button className="c-btn primary" data-next="">Start Module 1 &rarr;</button></div>
    </>
  );
}
function Finish() {
  return (
    <>
      <div className="done-card"><div className="done-mark">✓</div><div>
        <h2>You finished Visual &amp; Social Media Fundamentals.</h2>
        <p className="lead">You passed every quiz and the final check. Your coach reviews your practical assessment. Come back to any module from the outline whenever you need it.</p></div></div>
      <div className="c-actions"><button className="c-btn primary" data-cert="">View certificate</button><a className="c-btn ghost" href="/paths.html#marketing">Back to Paths</a></div>
    </>
  );
}

const BODY = { welcome: Welcome, read: Read, quiz: Quiz, practical: Practical, finish: Finish };
const gen = {
  META: LESSONS.map((l) => ({ id: l.id, mod: l.mod, title: l.title, split: false, gates: l.t === 'quiz' ? QUIZZES[l.quiz].qs.length : 0 })),
  LINKS: ['/assets/css/topbar.css?v=20260925', '/assets/css/course.css?v=20261016d', '/assets/css/course-kit.css?v=20261016'],
  TITLE: 'Visual & Social Media Fundamentals · Marketing · SkillCloud Academy',
  DESCRIPTION: 'Visual & Social Media Fundamentals for Real Estate Admin Roles: platforms, color and type, copyright, Canva and quality control.',
  BODY: { className: '', data: {} },
  Before: () => (
    <header className="scbar light"><OutlineBtn /><a className="scbar-logo" href="/index.html" aria-label="Skill Cloud Academy home"><img src="/assets/img/skillcloud-navlogo.png" alt="Skill Cloud" /></a>{' '}<span className="scbar-ctx">Visual &amp; Social Media Fundamentals</span>{' '}<div className="scbar-right"><a className="scbar-exit" href="/paths.html#marketing">Back to Paths</a></div></header>
  ),
  Main: () => (
    <main className="c-stage" id="stage" tabIndex="-1">
      {LESSONS.map((l, n) => { const T = BODY[l.t]; return <Lesson key={l.id} n={n} as="section" className={'lesson vt sm sm-' + l.t} id={l.id} data-mod={l.mod} data-title={l.title}><T n={n} l={l} /></Lesson>; })}
    </main>
  ),
  After: () => null
};

export default function VisualSocial() {
  return <CoursePage gen={gen} css={css} opts={OPTS} />;
}

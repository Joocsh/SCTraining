/* ══════════════════════════════════════════════════════════
   The sections of Associates (was staff.js):
     Overview           team numbers, who needs attention, one card per
                        associate (each card opens their full profile)
     Leaderboard        four ways to compare, one training at a time if
                        wanted, a podium and a short table
     Emails to grade    the inbox to grade (coaches grade their associates)
     Question insights  how each checkpoint question does
   Row level security decides what each person sees (a coach: their team;
   an admin: everyone).
   ══════════════════════════════════════════════════════════ */
import { useState } from 'react';
import * as db from '../../lib/db.js';
import A from '../../components/A.jsx';
import {
  day, isoDay, plural, check, Bar, statusOf, StatusChip, ProfileLink, Avatar, toast, saveCsv, useLoad, Loading, LoadError
} from './kit.jsx';

const sb = db.sb;

/* emails nobody graded yet, per associate (your own never count) */
function waitingByUser(me) {
  return sb.from('email_submissions').select('id,user_id,grade:email_grades(submission_id)').then((r) => {
    const by = {};
    check(r).forEach((s) => {
      const g = Array.isArray(s.grade) ? s.grade[0] : s.grade;
      if (!g && s.user_id !== me.id) by[s.user_id] = (by[s.user_id] || 0) + 1;
    });
    return by;
  });
}
export function emailsWaiting(me) {
  return waitingByUser(me).then((by) => Object.keys(by).reduce((t, k) => t + by[k], 0)).catch(() => 0);
}
function ago(t) {
  if (!t) return 'No activity yet';
  const days = Math.floor((Date.now() - Date.parse(t)) / 864e5);
  return days < 1 ? 'Active today' : days === 1 ? 'Active yesterday' : 'Active ' + days + ' days ago';
}
const av = (x, cls) => <Avatar p={{ id: x.user_id, full_name: x.full_name }} cls={cls} />;

/* ─────────── Overview ───────────
   Kept simple on purpose: three numbers, a short list of who needs
   attention, and one card per associate. Every detail lives in the
   associate's profile, one click away. Search and filter are kept between visits. */
const team2 = { q: '', status: 'all' };
export function Team({ mode, me }) {
  const L = useLoad(() => Promise.all([sb.rpc('team_leaderboard'), waitingByUser(me)]).then((r) => {
    const rows = check(r[0]), waiting = r[1];
    rows.forEach((x) => { x.st = statusOf(x.last_activity_at, x.last_sign_in_at, x.banned_until); x.waiting = waiting[x.user_id] || 0; });
    return rows;
  }));
  const [, setT] = useState(0);
  if (L.state === 'loading') return <Loading />;
  if (L.state === 'error') return <LoadError e={L.error} />;
  const rows = L.data;
  if (!rows.length) {
    return (
      <div className="tm-empty st-card"><h3>{mode === 'coach' ? 'Your team is empty' : 'No associates yet'}</h3>
        <p>{mode === 'coach' ? 'Add associates in Settings, under Members. They join your team and show up here.' : 'Add associates in Settings, under Users.'}</p>
        <A className="st-btn" href="settings.html#users">Open Settings</A></div>
    );
  }
  const n = rows.length, active = rows.filter((x) => x.st.k === 'on').length;
  const avg = Math.round(rows.reduce((t, x) => t + x.overall, 0) / n);
  const toGrade = rows.reduce((t, x) => t + x.waiting, 0);

  /* one list, most urgent first, five lines at most */
  const att = [];
  const person = (x, why) => (
    <A key={'p' + x.user_id + why} className="as-row" href={'profile.html?id=' + x.user_id}>{av(x)}<span><b>{x.full_name}</b><small>{why}</small></span><span className="as-go">&rarr;</span></A>
  );
  if (toGrade) {
    att.push(<a key="mail" className="as-row as-row-mail" href="#emails"><span className="as-ico">&#9993;</span><span><b>{plural(toGrade, 'email') + (toGrade === 1 ? ' is' : ' are')} waiting for your grade</b></span><span className="as-go">Grade &rarr;</span></a>);
  }
  rows.filter((x) => x.st.k === 'none' || x.st.k === 'idle')
    .sort((x, y) => (Date.parse(x.last_activity_at || 0) || 0) - (Date.parse(y.last_activity_at || 0) || 0))
    .forEach((x) => { att.push(person(x, !x.lessons_done && !x.questions ? 'Has not started yet' : 'No activity in ' + Math.floor((Date.now() - Date.parse(x.last_activity_at || x.last_sign_in_at)) / 864e5) + ' days')); });
  rows.filter((x) => x.st.k === 'on' && x.questions >= 5 && x.first_try != null && x.first_try < 60)
    .forEach((x) => { att.push(person(x, 'Missing many checkpoints')); });
  const more = att.length - 5;

  const q2 = team2.q.toLowerCase();
  const list = rows.filter((x) => (team2.status === 'all' || x.st.k === team2.status) && (!q2 || (x.full_name + ' ' + x.email).toLowerCase().indexOf(q2) > -1))
    .sort((x, y) => (y.overall - x.overall) || String(x.full_name).localeCompare(String(y.full_name)));
  const redraw = () => setT((t) => t + 1);
  return (
    <>
      <div className="as-nums">
        <div><b>{n}</b><span>{n === 1 ? 'associate' : 'associates'}</span></div>
        <div><b>{active}</b><span>active this week</span></div>
        <div><b>{avg}%</b><span>average progress</span></div></div>
      <section className="as-attn"><h2 className="as-h2">Needs your attention</h2>
        {att.length ? <><div className="as-list">{att.slice(0, 5)}</div>{more > 0 ? <p className="as-more">and {more} more in the cards below</p> : null}</>
          : <div className="as-allgood">&#10003; All good. Everyone is active and on track.</div>}</section>
      <section><div className="as-bar"><h2 className="as-h2">{mode === 'coach' ? 'Your associates' : 'All associates'}</h2>
        <div className="as-tools"><input className="tm-search" id="asQ" type="search" placeholder="Search a name" aria-label="Search associates" value={team2.q}
          onChange={(e) => { team2.q = e.target.value; redraw(); }} />
          <div className="st-seg" id="asSt">{[['all', 'All'], ['on', 'Active'], ['idle', 'Idle'], ['none', 'Inactive']].map(([s, t]) => (
            <button key={s} type="button" data-s={s} className={team2.status === s ? 'on' : undefined} onClick={() => { team2.status = s; redraw(); }}>{t}</button>
          ))}</div></div></div>
        <div className="as-grid" id="asGrid">{list.length ? list.map((x) => (
          <A key={x.user_id} className="as-card" href={'profile.html?id=' + x.user_id}>
            <div className="as-top">{av(x)}<span className="as-who"><b>{x.full_name}</b></span><StatusChip s={x.st} /></div>
            <div className="as-prog"><Bar p={x.overall} /><b>{x.overall}%</b></div>
            <p className="as-sum">{(x.trainings ? x.trainings_done + ' of ' + plural(x.trainings, 'training') + ' done' : 'No trainings assigned yet') + ' · ' + ago(x.last_activity_at)}</p>
            {x.waiting ? <p className="as-wait">{plural(x.waiting, 'email')} to grade</p> : null}</A>
        )) : <p className="st-empty as-none">Nobody matches.</p>}</div></section>
    </>
  );
}

/* ─────────── Leaderboard ─────────── */
const BOARD = [
  { k: 'overall', t: 'Progress', v: (r) => r.overall, f: (v) => v + '%', max: 100 },
  { k: 'trainings', t: 'Trainings completed', v: (r) => r.trainings_done, f: (v, r) => v + ' of ' + r.trainings },
  { k: 'first', t: 'Right on the first try', v: (r) => r.first_try, f: (v) => v + '%', max: 100 },
  { k: 'misses', t: 'Most mistakes', v: (r) => r.wrong_tries, f: (v) => plural(v, 'mistake'), warn: true }
];
const board = { by: 'overall', scope: '' };
export function Board({ mode }) {
  const L = useLoad(() => Promise.all([sb.rpc('team_leaderboard'), sb.from('progress_items').select('user_id,category,item_id,title,percent,completed')]).then((r) => {
    const rows = check(r[0]), items = check(r[1]);
    rows.forEach((x) => { x.st = statusOf(x.last_activity_at, x.last_sign_in_at, x.banned_until); });
    return { rows, items };
  }));
  const [, setT] = useState(0);
  if (L.state === 'loading') return <Loading />;
  if (L.state === 'error') return <LoadError e={L.error} />;
  const { rows, items } = L.data;
  if (!rows.length) return <p className="st-empty">{mode === 'coach' ? 'Your team is empty. Add associates in Settings, under Members.' : 'No associates yet.'}</p>;
  const scopes = {}; items.forEach((i) => { scopes[i.category + ':' + i.item_id] = i.title; });
  const redraw = () => setT((t) => t + 1);

  let m, list;
  if (board.scope) {
    /* one training or simulation: the people doing it, by their progress in it */
    const parts = board.scope.split(':');
    m = { k: 'scope', t: 'Progress in ' + scopes[board.scope], f: (v, x) => (x._done ? 'Completed' : v + '%'), max: 100 };
    list = rows.map((x) => {
      const it = items.filter((i) => i.user_id === x.user_id && i.category === parts[0] && String(i.item_id) === parts[1])[0];
      return it ? { ...x, _v: it.percent, _done: it.completed } : null;
    }).filter(Boolean);
  } else {
    m = BOARD.filter((bd) => bd.k === board.by)[0];
    list = rows.map((x) => ({ ...x, _v: m.v(x) }));
  }
  list.sort((x, y) => {
    if (x._v == null && y._v == null) return 0; if (x._v == null) return 1; if (y._v == null) return -1;
    return (y._v - x._v) || (y.overall - x.overall);
  });
  const top = m.max || Math.max.apply(null, list.map((x) => x._v || 0).concat([1]));
  const val = (x) => (x._v == null ? <span className="st-muted">No data yet</span> : m.f(x._v, x));
  const podium = list.filter((x) => x._v).slice(0, 3);

  function csv() {
    const out = [['Rank', 'Associate', 'Email', 'Coach', 'Status', m.t, 'Progress %', 'Trainings completed', 'Trainings', 'Lessons done', 'Simulations %', 'First try %', 'Missed on the first try', 'Mistakes', 'Emails sent', 'Email grade', 'Last activity', 'Last sign in']];
    list.forEach((x, i) => {
      out.push([x._v == null ? '' : i + 1, x.full_name, x.email, x.coaches || '', x.st.t, x._v == null ? '' : x._v, x.overall, x.trainings_done, x.trainings, x.lessons_done,
        x.sims_avg == null ? '' : x.sims_avg, x.first_try == null ? '' : x.first_try, x.missed_first, x.wrong_tries, x.emails_sent, x.email_avg == null ? '' : x.email_avg,
        isoDay(x.last_activity_at), isoDay(x.last_sign_in_at)]);
    });
    saveCsv(out, 'skillcloud-leaderboard-' + isoDay(Date.now()) + '.csv');
  }
  return (
    <>
      <div className="lb-head"><div className="st-seg lb-by" id="lbBy">{BOARD.map((b) => (
        <button key={b.k} type="button" data-k={b.k} className={b.k === board.by ? 'on' : undefined} disabled={!!board.scope}
          onClick={() => { board.by = b.k; redraw(); }}>{b.t}</button>
      ))}</div>
        <select className="tm-sel" id="lbScope" aria-label="Compare in" value={board.scope} onChange={(e) => { board.scope = e.target.value; redraw(); }}><option value="">In all trainings</option>
          {Object.keys(scopes).sort((x, y) => scopes[x].localeCompare(scopes[y])).map((k) => <option key={k} value={k}>In {scopes[k]}</option>)}</select>
        <span className="lb-acts"><button type="button" className="st-link" id="lbPrint" onClick={() => { document.body.classList.add('print-board'); window.print(); document.body.classList.remove('print-board'); }}>Print</button>
          {mode === 'admin' ? <button type="button" className="st-link" id="lbCsv" onClick={csv}>Download CSV</button> : null}</span></div>
      <div id="lbBody">{!list.length ? <p className="st-empty">Nobody is doing this one yet.</p> : (
        <>
          {podium.length ? (
            <>
              <div className={'lb-pod' + (m.warn ? ' warn' : '')}>{podium.map((x, i) => (
                <A key={x.user_id} className={'lb-place p' + (i + 1)} href={'profile.html?id=' + x.user_id}><span className="lb-medal">{i + 1}</span>{av(x, 'big')}
                  <b>{x.full_name}</b><span className="lb-val">{val(x)}</span></A>
              ))}</div>
              {m.warn ? <p className="lb-hint">The people with the most mistakes are a good place to start a review.</p> : null}
            </>
          ) : null}
          <div className="lb-list">{list.map((x, i) => {
            const pct = x._v == null ? 0 : Math.round(100 * x._v / top);
            return (
              <A key={x.user_id} className="lb-row" href={'profile.html?id=' + x.user_id}><span className="lb-rank">{x._v == null ? '—' : i + 1}</span>
                {av(x)}<span className="lb-who"><b>{x.full_name}</b><StatusChip s={x.st} /></span>
                <span className={'lb-metric' + (m.warn ? ' warn' : '')}><Bar p={pct} /><span>{val(x)}</span></span></A>
            );
          })}</div>
        </>
      )}</div>
    </>
  );
}

/* ─────────── Question insights ─────────── */
const QTYPE = { choice: 'Multiple choice', match: 'Match', sort: 'Order' };
export function Insights({ mode }) {
  const L = useLoad(() => sb.from('question_stats').select('*').gt('people', 0).then(check));
  const [course, setCourse] = useState('');
  const [q, setQ] = useState('');
  if (L.state === 'loading') return <Loading />;
  if (L.state === 'error') return <LoadError e={L.error} />;
  const all = L.data;
  if (!all.length) {
    return <p className="st-empty">No answers yet. As {mode === 'coach' ? 'your associates' : 'associates'} pass the checkpoints of the Introduction and the trainings, each question shows here: how many got it right on the first try and how many tries it took.</p>;
  }
  const courses = []; all.forEach((x) => { if (courses.indexOf(x.course) < 0) courses.push(x.course); });
  const rate = (list) => {
    const p = list.reduce((t, x) => t + x.people, 0), c = list.reduce((t, x) => t + x.first_try_correct, 0);
    return p ? Math.round(100 * c / p) : 0;
  };
  const hardest = courses.map((c) => ({ c, r: rate(all.filter((x) => x.course === c)) })).sort((a, b) => a.r - b.r)[0];
  const ql = q.toLowerCase();
  const list = all.filter((x) => (!course || x.course === course) && (!ql || (x.prompt + ' ' + x.lesson).toLowerCase().indexOf(ql) > -1))
    .sort((a, b) => (a.first_try_rate - b.first_try_rate) || (b.people - a.people));
  function csv() {
    const rows = [['Training', 'Module', 'Lesson', 'Question', 'Type', 'People', 'Right on the first try', 'First try %', 'Attempts', 'Tries per person']];
    all.slice().sort((a, b) => a.first_try_rate - b.first_try_rate).forEach((x) => {
      rows.push([x.course, x.module_position, x.lesson, x.prompt, QTYPE[x.type] || x.type, x.people, x.first_try_correct, x.first_try_rate, x.attempts, (x.attempts / x.people).toFixed(1)]);
    });
    saveCsv(rows, 'skillcloud-questions-' + isoDay(Date.now()) + '.csv');
  }
  return (
    <>
      <div className="tm-kpis">
        <div className="tm-kpi"><b>{all.length}</b><span>Questions answered</span></div>
        <div className="tm-kpi"><b>{rate(all)}%</b><span>Right on the first try</span></div>
        <div className={'tm-kpi' + (hardest.r < 60 ? ' warn' : '')}><b>{hardest.r}%</b><span>Hardest: {hardest.c}</span></div></div>
      <div className="st-bar-top"><div className="st-filters"><select className="tm-sel" id="qiCourse" aria-label="Training" value={course} onChange={(e) => setCourse(e.target.value)}><option value="">All trainings</option>
        {courses.map((c) => <option key={c}>{c}</option>)}</select>
        <input className="tm-search" id="qiQ" type="search" placeholder="Search a question" aria-label="Search a question" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        {mode === 'admin' ? <button type="button" className="st-btn st-dl" id="qiCsv" onClick={csv}>Download CSV</button> : null}</div>
      <p className="st-muted" style={{ margin: '0 0 10px' }}>Hardest first. A low first try rate usually means the lesson needs a clearer explanation, or the question is ambiguous.</p>
      <table className="st-table st-qtable"><thead><tr><th>Question</th><th>People</th><th>Right on the first try</th><th>Tries per person</th></tr></thead><tbody id="qiRows">
        {list.length ? list.map((x, i) => {
          const tone = x.first_try_rate < 50 ? ' bad' : (x.first_try_rate < 75 ? ' mid' : '');
          return (
            <tr key={i}><td><b className="qi-q">{x.prompt}</b><small className="qi-where">{x.course} · Module {x.module_position} · {x.lesson} · {QTYPE[x.type] || x.type}</small></td>
              <td>{x.people}</td><td><div className={'st-cell qi-rate' + tone}><Bar p={x.first_try_rate} /><span>{x.first_try_rate}%</span></div></td>
              <td>{(x.attempts / x.people).toFixed(1)}</td></tr>
          );
        }) : <tr><td colSpan="4" className="st-muted">Nothing matches.</td></tr>}</tbody></table>
    </>
  );
}

/* ─────────── Emails to grade ─────────── */
let emailFilter = 'pending';
export function Emails({ me }) {
  const [f, setF] = useState(emailFilter);
  const [n, setN] = useState(0);
  const pick = (x) => { emailFilter = x; setF(x); setN((k) => k + 1); };
  return (
    <>
      <div className="st-seg">{[['pending', 'To grade'], ['graded', 'Graded']].map(([k, t]) => (
        <button key={k} data-f={k} className={k === f ? 'on' : undefined} onClick={() => pick(k)}>{t}</button>
      ))}</div>
      <div id="stInbox"><Inbox key={n} me={me} filter={f} again={() => setN((k) => k + 1)} /></div>
    </>
  );
}
function Inbox({ me, filter, again }) {
  const L = useLoad(() => sb.from('email_submissions')
    .select('id,user_id,body,submitted_at,author:profiles!user_id(full_name),scenario:email_scenarios(prompt,max_score,role:sim_roles(title)),grade:email_grades(score,feedback,graded_at,grader:profiles!grader_id(full_name))')
    .order('submitted_at', { ascending: false })
    .then((r) => check(r).map((s) => { s.g = Array.isArray(s.grade) ? s.grade[0] : s.grade; return s; })
      .filter((s) => s.user_id !== me.id && (filter === 'graded' ? !!s.g : !s.g))));
  if (L.state === 'loading') return <Loading />;
  if (L.state === 'error') return <LoadError e={L.error} />;
  if (!L.data.length) return <p className="st-empty">{filter === 'pending' ? 'Nothing to grade right now.' : 'No graded emails yet.'}</p>;
  return L.data.map((s) => <Mail key={s.id} s={s} me={me} again={again} />);
}
function Mail({ s, me, again }) {
  const [score, setScore] = useState(0);
  const [busy, setBusy] = useState(false);
  const max = s.scenario.max_score;
  const head = (
    <div className="st-meta"><b><ProfileLink id={s.user_id} name={s.author ? s.author.full_name : 'Associate'} /></b><span>{s.scenario.role.title}</span><span>{day(s.submitted_at)}</span>
      {s.g ? <span className="st-tag">Graded {s.g.score}/{max}{s.g.grader ? ' by ' + s.g.grader.full_name : ''}</span> : null}</div>
  );
  const body = <><p className="st-scn">{s.scenario.prompt}</p><div className="st-email">{s.body}</div></>;
  if (s.g) return <div className="st-card">{head}{body}{s.g.feedback ? <div className="st-fb"><b>Feedback</b><p>{s.g.feedback}</p></div> : null}</div>;
  const stars = [];
  for (let i = 1; i <= max; i++) {
    stars.push(<button key={i} type="button" className={'st-star' + (score && i <= score ? ' on' : '')} data-n={i} aria-label={i + ' of ' + max} onClick={() => setScore(i)}>&#9733;</button>);
  }
  function grade(e) {
    const ta = e.currentTarget.parentNode.querySelector('textarea');
    const text = ta.value.trim();
    if (!text) { ta.focus(); toast('Add a short feedback before grading.', true); return; }
    setBusy(true);
    sb.from('email_grades').insert({ submission_id: +s.id, grader_id: me.id, score, feedback: text }).then((res) => {
      if (res.error) { setBusy(false); toast(res.error.message, true); return; }
      toast('Grade saved. The associate was notified.'); again();
    });
  }
  return (
    <div className="st-card" data-id={s.id}>{head}{body}<div className="st-stars" data-score={score}>{stars}</div>
      <textarea className="st-input" rows="3" placeholder="Feedback: what worked, what to improve"></textarea>
      <button className="st-btn" disabled={!score || busy} onClick={grade}>Submit grade</button></div>
  );
}

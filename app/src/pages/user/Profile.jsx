/* ══════════════════════════════════════════════════════════
   Profile (was profile.html + assets/js/profile.js). Everyone opens their
   own as "My profile" (no id, or their own id); coaches open the associates
   on their team and admins anyone (profile.html?id=<user id>). Everything
   in one place, read live from Supabase:
     Overview       progress, key numbers, what they have, recent activity
     Achievements   certificates (one per completed training, printable)
                    and medals, earned or still to earn
     Trainings      every lesson with the day it was finished
     Simulations    practice mode scores, graded emails, the case in progress
     Emails         each simulation email with its grade and feedback
     Checkpoints    right on the first try, and the questions that were not
     Written work   what they wrote in the trainings and the toolkit
     Activity       the full timeline
   Row level security decides who may open whom.
   ══════════════════════════════════════════════════════════ */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import Page from '../../components/Page.jsx';
import Nav from '../../components/Nav.jsx';
import Footer from '../../components/Footer.jsx';
import A from '../../components/A.jsx';
import { CSS } from '../../lib/css.js';
import * as db from '../../lib/db.js';
import { currentUser, getLastPage, loginUrl } from '../../lib/core.js';

/* ─────────── helpers (same as profile.js) ─────────── */
function day(t) { return t ? new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''; }
function when(t) {
  if (!t) return '';
  const m = Math.round((Date.now() - Date.parse(t)) / 60000);
  if (m < 1) return 'just now'; if (m < 60) return m + ' min ago';
  const h = Math.round(m / 60); if (h < 24) return h + ' h ago';
  const d = Math.round(h / 24); if (d < 8) return d + ' day' + (d === 1 ? '' : 's') + ' ago';
  return day(t);
}
const Bar = ({ p }) => <div className="st-bar"><i style={{ width: (p || 0) + '%' }}></i></div>;
function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
function initials(n) { const w = String(n || '?').trim().split(/\s+/); return ((w[0] || '?').charAt(0) + (w.length > 1 ? w[w.length - 1].charAt(0) : '')).toUpperCase(); }
function hue(id) { let h = 0; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 360; return h; }
function check(r) { if (r && r.error) throw r.error; return r ? r.data : null; }
/* the same activity status as the Leaderboard */
function statusOf(lastActivity, lastSignIn, bannedUntil) {
  if (bannedUntil && Date.parse(bannedUntil) > Date.now()) return { k: 'off', t: 'Deactivated' };
  const last = Math.max(lastActivity ? Date.parse(lastActivity) : 0, lastSignIn ? Date.parse(lastSignIn) : 0);
  if (!last) return { k: 'none', t: 'Inactive' };
  const days = (Date.now() - last) / 864e5;
  return days <= 7 ? { k: 'on', t: 'Active' } : days <= 30 ? { k: 'idle', t: 'Idle' } : { k: 'none', t: 'Inactive' };
}
const MODE = { sim: 'Case simulator', mls: 'MLS practice', prompt: 'AI prompts', quiz: 'Quiz', email: 'Emails' };
const ROLE = { associate: 'Associate', coach: 'Coach', admin: 'Admin' };
const TAB_LIST = [['overview', 'Overview'], ['achieve', 'Achievements'], ['trainings', 'Trainings'], ['sims', 'Simulations'], ['emails', 'Emails'], ['checks', 'Checkpoints'], ['written', 'Written work'], ['activity', 'Activity']];
const g = (e) => (Array.isArray(e.grade) ? e.grade[0] : e.grade);
const root = (p) => '/' + String(p || '').replace(/^\//, '');

/* ─────────── loading ─────────── */
/* your own account details: people_directory() is for staff, so My
   profile reads the profile, the session and your coaches directly */
function myAccount(sb, me) {
  return Promise.all([
    sb.from('profiles').select('id,full_name,app_role,created_at').eq('id', me.id).single(),
    sb.from('coach_assignments').select('coach:profiles!coach_id(full_name)').eq('associate_id', me.id),
    sb.auth.getSession()
  ]).then((r) => {
    const pr = check(r[0]), user = (r[2] && r[2].data && r[2].data.session && r[2].data.session.user) || {};
    const coaches = (check(r[1]) || []).map((x) => x.coach && x.coach.full_name).filter(Boolean);
    return { data: [{ id: pr.id, full_name: pr.full_name, app_role: pr.app_role, created_at: pr.created_at, email: user.email || me.email,
      last_sign_in_at: user.last_sign_in_at || null, banned_until: null, coaches: coaches.join(', ') || null }], error: null };
  });
}
function load(id, self, me) {
  const sb = db.sb;
  const eq = (q) => q.eq('user_id', id);
  return Promise.all([
    self ? myAccount(sb, me) : sb.rpc('people_directory'),
    eq(sb.from('progress_summary').select('category,items,completed_items,percent,last_activity_at')),
    eq(sb.from('progress_items').select('category,item_id,title,percent,completed,last_activity_at')),
    eq(sb.from('lesson_completions').select('lesson_id,completed_at')),
    eq(sb.from('course_completions').select('course_id,completed_at')),
    sb.from('courses').select('id,slug,title,page_path,is_open'),
    sb.from('course_modules').select('id,course_id,position,title'),
    sb.from('lessons').select('id,module_id,position,title'),
    eq(sb.from('question_attempts').select('question_id,is_correct,attempted_at').order('attempted_at')),
    sb.from('questions').select('id,lesson_id,position,type,prompt'),
    eq(sb.from('role_mode_scores').select('role_mode_id,score,updated_at')),
    sb.from('role_modes').select('id,role_id,mode,max_score'),
    sb.from('sim_roles').select('id,slug,title,page_path'),
    eq(sb.from('email_submissions').select('id,body,submitted_at,scenario:email_scenarios(prompt,max_score,role_id),grade:email_grades(score,feedback,graded_at,grader:profiles!grader_id(full_name))').order('submitted_at', { ascending: false })),
    eq(sb.from('simulation_sessions').select('role_id,state,updated_at')),
    sb.from('course_assignments').select('course_id,assigned_at').eq('associate_id', id),
    sb.from('simulation_assignments').select('role_id,assigned_at').eq('associate_id', id),
    eq(sb.from('prompt_responses').select('body,updated_at,prompt:lesson_prompts(label,lesson_id,position)')),
    eq(sb.from('template_responses').select('body,updated_at,field:template_fields(label,position,template:toolkit_templates(title,position))'))
  ]).then((r) => {
    const person = (check(r[0]) || []).filter((x) => x.id === id)[0];
    if (!person) return null;
    const D = {
      p: person, sum: check(r[1]), items: check(r[2]), lc: check(r[3]), cc: check(r[4]),
      courses: check(r[5]), mods: check(r[6]), lessons: check(r[7]), att: check(r[8]), qs: check(r[9]),
      scores: check(r[10]), modes: check(r[11]), roles: check(r[12]), emails: check(r[13]), sessions: check(r[14]),
      ca: check(r[15]), sa: check(r[16]), prompts: check(r[17]), fields: check(r[18])
    };
    index(D);
    return D;
  });
}
/* lookups between the catalog and the person's activity */
function index(D) {
  D.course = {}; D.courses.forEach((c) => { D.course[c.id] = c; });
  D.mod = {}; D.mods.forEach((m) => { D.mod[m.id] = m; });
  D.lesson = {}; D.lessons.forEach((l) => { D.lesson[l.id] = l; l.course = D.mod[l.module_id] ? D.mod[l.module_id].course_id : null; });
  D.done = {}; D.lc.forEach((x) => { D.done[x.lesson_id] = x.completed_at; });
  D.cert = {}; D.cc.forEach((x) => { D.cert[x.course_id] = x.completed_at; });
  D.q = {}; D.qs.forEach((q) => { D.q[q.id] = q; });
  D.role = {}; D.roles.forEach((x) => { D.role[x.id] = x; });
  D.modeOf = {}; D.modes.forEach((m) => { D.modeOf[m.id] = m; });
  /* checkpoint attempts per question: first try, tries, right in the end */
  D.byQ = {};
  D.att.forEach((a) => {
    const q = D.q[a.question_id]; if (!q || q.type === 'poll') return;
    const s = D.byQ[a.question_id] || (D.byQ[a.question_id] = { q, first: a.is_correct, tries: 0, right: false, at: a.attempted_at });
    s.tries++; if (a.is_correct) s.right = true; s.last = a.attempted_at;
  });
}
function firstTry(list) {
  const n = list.length, ok = list.filter((s) => s.first).length;
  return n ? Math.round(100 * ok / n) : null;
}
const allQ = (D) => Object.keys(D.byQ).map((k) => D.byQ[k]);

/* ─────────── shared pieces ─────────── */
/* a card that folds open and closed (open on screen when not complete; always open in print) */
function Fold({ open: start, print, head, children }) {
  const [open, setOpen] = useState(start);
  const isOpen = print || open;
  return (
    <section className={'pf-card pf-fold' + (isOpen ? ' open' : '')}>
      <button type="button" aria-expanded={print ? start : open} onClick={() => setOpen(!open)}>{head}</button>
      <div className="pf-fold-b">{children}</div>
    </section>
  );
}
function Kpi({ v, l, cls }) { return <div className={'tm-kpi' + (cls ? ' ' + cls : '')}><b>{v}</b><span>{l}</span></div>; }
function Timeline({ list }) {
  if (!list.length) return <p className="st-muted">No activity yet.</p>;
  return (
    <ol className="pf-tl">
      {list.map((e, i) => (
        <li key={i} className={'k-' + e.k}><span className="pf-tl-dot"></span><div><b>{e.t}</b>{e.s ? <span>{e.s}</span> : null}</div>
          <small title={new Date(e.at).toLocaleString()}>{when(e.at)}</small></li>
      ))}
    </ol>
  );
}

/* ─────────── Activity ─────────── */
function timeline(D) {
  const ev = [];
  D.lc.forEach((x) => { const l = D.lesson[x.lesson_id], c = l && D.course[l.course]; if (l) ev.push({ at: x.completed_at, k: 'lesson', t: 'Finished a lesson', s: (c ? c.title + ' · ' : '') + l.title }); });
  D.cc.forEach((x) => { const c = D.course[x.course_id]; ev.push({ at: x.completed_at, k: 'cert', t: 'Completed a training', s: c ? c.title : '' }); });
  D.emails.forEach((e) => {
    ev.push({ at: e.submitted_at, k: 'mail', t: 'Sent a simulation email', s: e.scenario ? e.scenario.prompt : '' });
    const gr = g(e); if (gr) ev.push({ at: gr.graded_at, k: 'grade', t: 'Email graded ' + gr.score + '/' + (e.scenario ? e.scenario.max_score : 5), s: e.scenario ? e.scenario.prompt : '' });
  });
  D.scores.forEach((x) => { const m = D.modeOf[x.role_mode_id], r = m && D.role[m.role_id]; if (m) ev.push({ at: x.updated_at, k: 'sim', t: 'Simulation practice', s: (r ? r.title + ' · ' : '') + (MODE[m.mode] || m.mode) + ': ' + (+x.score) + ' / ' + (+m.max_score) }); });
  D.sessions.forEach((x) => { const r = D.role[x.role_id]; ev.push({ at: x.updated_at, k: 'sim', t: 'Worked on a case', s: r ? r.title : '' }); });
  D.ca.forEach((x) => { const c = D.course[x.course_id]; ev.push({ at: x.assigned_at, k: 'assign', t: 'Training assigned', s: c ? c.title : '' }); });
  D.sa.forEach((x) => { const r = D.role[x.role_id]; ev.push({ at: x.assigned_at, k: 'assign', t: 'Simulation assigned', s: r ? r.title : '' }); });
  /* checkpoint answers, one line per training and day */
  const days = {};
  D.att.forEach((a) => {
    const q = D.q[a.question_id], l = q && D.lesson[q.lesson_id]; if (!l) return;
    const k = l.course + '|' + String(a.attempted_at).slice(0, 10);
    const d = days[k] || (days[k] = { at: a.attempted_at, n: 0, ok: 0, c: D.course[l.course] });
    d.n++; if (a.is_correct) d.ok++; if (a.attempted_at > d.at) d.at = a.attempted_at;
  });
  Object.keys(days).forEach((k) => { const d = days[k]; ev.push({ at: d.at, k: 'check', t: 'Answered ' + plural(d.n, 'checkpoint question'), s: (d.c ? d.c.title + ' · ' : '') + d.ok + ' right' }); });
  if (D.p.last_sign_in_at) ev.push({ at: D.p.last_sign_in_at, k: 'in', t: 'Signed in', s: '' });
  ev.push({ at: D.p.created_at, k: 'in', t: 'Account created', s: D.p.created_by ? 'By ' + D.p.created_by : '' });
  return ev.filter((e) => e.at).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}
function Activity({ D }) { return <section className="pf-card"><Timeline list={timeline(D)} /></section>; }

/* ─────────── Overview ─────────── */
function Overview({ D, go }) {
  const trainings = D.items.filter((i) => i.category !== 'simulation');
  const simsL = D.items.filter((i) => i.category === 'simulation');
  const graded = D.emails.filter((e) => g(e)), pending = D.emails.length - graded.length;
  const avgEmail = graded.length ? (graded.reduce((t, e) => t + g(e).score, 0) / graded.length).toFixed(1) : null;
  const ft = firstTry(allQ(D));
  const simAvg = simsL.length ? Math.round(simsL.reduce((t, i) => t + i.percent, 0) / simsL.length) : null;
  const intro = D.items.filter((i) => i.category === 'introduction')[0];
  const tl = timeline(D).slice(0, 8);
  const tr = trainings.filter((i) => i.category === 'training');
  return (
    <>
      <div className="tm-kpis pf-kpis">
        <Kpi v={intro ? (intro.completed ? 'Done' : intro.percent + '%') : '—'} l="Introduction" cls={intro && !intro.completed ? 'warn' : ''} />
        <Kpi v={trainings.filter((i) => i.completed && i.category === 'training').length + '/' + tr.length} l="Trainings complete" />
        <Kpi v={simAvg == null ? '—' : simAvg + '%'} l="Simulations, average" />
        <Kpi v={avgEmail == null ? '—' : avgEmail + '/5'} l={'Email grade, average' + (pending ? ' · ' + pending + ' to grade' : '')} cls={pending ? 'warn' : ''} />
        <Kpi v={ft == null ? '—' : ft + '%'} l="Checkpoints right on the first try" cls={ft != null && ft < 60 ? 'warn' : ''} />
      </div>
      <div className="pf-grid">
        <section className="pf-card"><div className="pf-card-h"><h2>{D.self ? 'What you have' : 'What they have'}</h2><span>{plural(D.items.length, 'item')}</span></div>
          {D.items.length ? (
            <ul className="pf-items">
              {D.items.map((i, k) => {
                /* on My profile every item opens its training or simulation */
                const page = i.category === 'simulation' ? (D.role[i.item_id] || {}).page_path : (D.course[i.item_id] || {}).page_path;
                const inner = (
                  <>
                    <em>{i.category === 'simulation' ? 'Simulation' : i.category === 'introduction' ? 'Introduction' : 'Training'}</em><b>{i.title}</b><Bar p={i.percent} />
                    <span className="pf-pct">{i.completed ? '✓' : i.percent + '%'}</span>
                    <small>{i.last_activity_at ? when(i.last_activity_at) : 'Not started'}{D.self && page ? ' · ' + (i.completed ? 'Review' : i.percent ? 'Continue' : 'Start') + ' →' : ''}</small>
                  </>
                );
                return D.self && page ? <li key={k} className="pf-link"><A href={page}>{inner}</A></li> : <li key={k}>{inner}</li>;
              })}
            </ul>
          ) : <p className="st-muted">{D.self ? 'Your coach assigns your trainings and simulations. You get a notification for each one.' : 'Nothing assigned yet besides the Introduction.'}</p>}
        </section>
        <section className="pf-card"><div className="pf-card-h"><h2>Recent activity</h2><a href="#activity" data-go="activity" onClick={go('activity')}>See all</a></div><Timeline list={tl} /></section>
      </div>
    </>
  );
}

/* ─────────── Trainings ─────────── */
function Trainings({ D, print }) {
  const have = D.items.filter((i) => i.category !== 'simulation');
  if (!have.length) return <p className="st-empty">No trainings yet.</p>;
  return have.map((i, k) => {
    const c = D.course[i.item_id];
    const mods = D.mods.filter((m) => m.course_id === c.id).sort((a, b) => a.position - b.position);
    let total = 0, done = 0;
    const body = mods.map((m) => {
      const ls = D.lessons.filter((l) => l.module_id === m.id).sort((a, b) => a.position - b.position);
      const md = ls.filter((l) => D.done[l.id]).length; total += ls.length; done += md;
      return (
        <div key={m.id} className="pf-mod"><div className="pf-mod-h"><b>{m.title}</b><span>{md}/{ls.length}</span></div>
          <ul>{ls.map((l) => <li key={l.id} className={D.done[l.id] ? 'ok' : ''}><span className="pf-dot"></span>{l.title}<small>{D.done[l.id] ? day(D.done[l.id]) : ''}</small></li>)}</ul>
        </div>
      );
    });
    const ft = firstTry(allQ(D).filter((s) => { const l = D.lesson[s.q.lesson_id]; return l && l.course === c.id; }));
    const head = (
      <>
        <span className="pf-fold-t"><b>{c.title}</b>
          <small>{done} of {total} lessons{D.cert[c.id] ? ' · certificate ' + day(D.cert[c.id]) : ''}{ft != null ? ' · ' + ft + '% right on the first try' : ''}</small></span>
        <Bar p={i.percent} /><span className="pf-pct">{i.completed ? '✓' : i.percent + '%'}</span><span className="st-chev"></span>
      </>
    );
    return <Fold key={k} open={!i.completed} print={print} head={head}>{body}</Fold>;
  });
}

/* ─────────── Simulations ─────────── */
function Sims({ D }) {
  const have = D.items.filter((i) => i.category === 'simulation');
  if (!have.length) return <p className="st-empty">No simulations assigned yet.</p>;
  return have.map((i, k) => {
    const role = D.role[i.item_id];
    const modes = D.modes.filter((m) => m.role_id === role.id);
    const em = D.emails.filter((e) => e.scenario && e.scenario.role_id === role.id);
    const ses = D.sessions.filter((s) => s.role_id === role.id)[0];
    const st = (ses && ses.state) || {};
    return (
      <section key={k} className="pf-card"><div className="pf-card-h"><h2>{role.title}</h2><Bar p={i.percent} /><span className="pf-pct">{i.percent}%</span></div>
        {ses ? <p className="pf-case">▶ Case in progress{st.city ? ' · ' + String(st.city).toUpperCase() + ' market' : ''} · step {(st.step || 0) + 1} · saved {when(ses.updated_at)}</p> : null}
        <table className="st-table pf-table"><thead><tr><th>Practice</th><th>Score</th><th>Updated</th></tr></thead><tbody>
          {modes.map((m) => {
            const s = D.scores.filter((x) => x.role_mode_id === m.id)[0];
            return <tr key={m.id}><td>{MODE[m.mode] || m.mode}</td><td>{s ? (+s.score) + ' / ' + (+m.max_score) : <span className="st-muted">Not yet</span>}</td><td>{s ? when(s.updated_at) : ''}</td></tr>;
          })}
          {em.length ? <tr><td>Emails</td><td>{em.filter(g).length} graded of {em.length} sent</td><td>{when(em[0].submitted_at)}</td></tr> : null}
        </tbody></table>
      </section>
    );
  });
}

/* ─────────── Emails ─────────── */
function Emails({ D }) {
  if (!D.emails.length) return <p className="st-empty">No simulation emails sent yet.</p>;
  return D.emails.map((e) => {
    const gr = g(e), role = e.scenario ? D.role[e.scenario.role_id] : null;
    return (
      <section key={e.id} className="pf-card pf-mail"><div className="pf-card-h"><h2>{e.scenario ? e.scenario.prompt : 'Email'}</h2>
        {gr ? <span className="pf-grade">{gr.score}/{e.scenario ? e.scenario.max_score : 5}</span> : <A className="pf-tag warn" href="associates.html#emails">To grade</A>}</div>
        <p className="st-muted">{role ? role.title + ' · ' : ''}sent {day(e.submitted_at)}</p>
        <div className="st-email">{e.body}</div>
        {gr ? <div className="st-fb"><b>Feedback from {gr.grader ? gr.grader.full_name : 'the coach'}, {day(gr.graded_at)}</b><p>{gr.feedback || 'No comment.'}</p></div> : null}
      </section>
    );
  });
}

/* ─────────── Checkpoints ─────────── */
function Checks({ D }) {
  const qs = allQ(D);
  if (!qs.length) return <p className="st-empty">No checkpoint answers yet.</p>;
  const byCourse = {};
  qs.forEach((s) => { const l = D.lesson[s.q.lesson_id]; const c = l && l.course; (byCourse[c] = byCourse[c] || []).push(s); });
  const missed = qs.filter((s) => !s.first).sort((a, b) => b.tries - a.tries);
  return (
    <>
      <section className="pf-card"><div className="pf-card-h"><h2>By training</h2></div>
        <table className="st-table pf-table"><thead><tr><th>Training</th><th>Questions answered</th><th>Right on the first try</th><th>Tries per question</th></tr></thead><tbody>
          {Object.keys(byCourse).map((c) => {
            const list = byCourse[c], ft = firstTry(list), tries = list.reduce((t, s) => t + s.tries, 0);
            return <tr key={c}><td>{D.course[c] ? D.course[c].title : 'Other'}</td><td>{list.length}</td><td><div className="st-cell"><Bar p={ft} /><span>{ft}%</span></div></td><td>{(tries / list.length).toFixed(1)}</td></tr>;
          })}
        </tbody></table>
      </section>
      <section className="pf-card"><div className="pf-card-h"><h2>Not right on the first try</h2><span>{missed.length}</span></div>
        {missed.length ? (
          <>
            <p className="st-muted">{D.self ? 'Good topics to review again.' : 'Good topics to go over together.'}</p>
            <ul className="pf-missed">{missed.map((s, k) => {
              const l = D.lesson[s.q.lesson_id], c = l && D.course[l.course];
              return <li key={k}><b>{s.q.prompt}</b><small>{c ? c.title : ''}{l ? ' · ' + l.title : ''} · {plural(s.tries, 'try').replace('trys', 'tries')}{s.right ? ', then right' : ', not right yet'}</small></li>;
            })}</ul>
          </>
        ) : <p className="st-muted">Every question was right on the first try.</p>}
      </section>
    </>
  );
}

/* ─────────── Written work ─────────── */
function Written({ D }) {
  if (!D.prompts.length && !D.fields.length) return <p className="st-empty">Nothing written yet. Writing prompts in the trainings and the Operations toolkit show up here.</p>;
  const groups = {};
  D.prompts.forEach((x) => {
    const l = x.prompt && D.lesson[x.prompt.lesson_id], c = l && D.course[l.course];
    const k = (c ? c.title : 'Training') + ' · ' + (l ? l.title : '');
    (groups[k] = groups[k] || []).push({ label: x.prompt ? x.prompt.label : '', body: x.body, at: x.updated_at, pos: x.prompt ? x.prompt.position : 0 });
  });
  D.fields.forEach((x) => {
    const k = 'Operations toolkit · ' + (x.field && x.field.template ? x.field.template.title : 'Template');
    (groups[k] = groups[k] || []).push({ label: x.field ? x.field.label : '', body: x.body, at: x.updated_at, pos: x.field ? x.field.position : 0 });
  });
  return Object.keys(groups).sort().map((k) => (
    <section key={k} className="pf-card"><div className="pf-card-h"><h2>{k}</h2></div>
      {groups[k].sort((a, b) => a.pos - b.pos).map((x, i) => (
        <div key={i} className="pf-answer"><b>{x.label}</b><div className="st-email">{x.body}</div><small>{day(x.at)}</small></div>
      ))}
    </section>
  ));
}

/* ─────────── Achievements: certificates and medals ─────────── */
function medals(D) {
  const trainings = D.items.filter((i) => i.category === 'training');
  const simsL = D.items.filter((i) => i.category === 'simulation');
  const intro = D.items.filter((i) => i.category === 'introduction')[0];
  const qs = allQ(D), ft = firstTry(qs);
  const days = {}; D.lc.forEach((x) => { days[String(x.completed_at).slice(0, 10)] = 1; });
  return [
    { g: 'AI', t: 'Foundation', s: 'Finished the AI Introduction', how: 'Finish the AI Introduction', on: !!(intro && intro.completed) },
    { g: '1', t: 'First training', s: 'Completed a whole training', how: 'Complete one training', on: trainings.some((i) => i.completed) },
    { g: 'ALL', t: 'All trainings', s: 'Completed every assigned training', how: 'Complete every training you have', on: trainings.length > 0 && trainings.every((i) => i.completed) },
    { g: 'SIM', t: 'First case', s: 'Practiced a simulation', how: 'Practice any simulation', on: D.scores.length > 0 || D.sessions.length > 0 || D.emails.length > 0 },
    { g: '100', t: 'Case master', s: 'Reached 100% in a simulation', how: 'Reach 100% in one simulation', on: simsL.some((i) => i.completed) },
    { g: 'A+', t: 'Great email', s: 'A simulation email graded 4 or 5', how: 'Get a 4 or 5 on a simulation email', on: D.emails.some((e) => { const gr = g(e); return gr && gr.score >= 4; }) },
    { g: '90', t: 'Sharp', s: '90% right on the first try, 20+ questions', how: 'Answer 20 checkpoint questions, 90% right on the first try', on: qs.length >= 20 && ft >= 90 },
    { g: '5d', t: 'Steady learner', s: 'Learned on 5 different days', how: 'Learn on 5 different days', on: Object.keys(days).length >= 5 }
  ];
}
function earned(D) { return medals(D).filter((m) => m.on).length; }
function Achievements({ D, onCert }) {
  const who = D.self ? 'you' : String(D.p.full_name).split(' ')[0];
  const certs = D.cc.slice().sort((a, b) => Date.parse(b.completed_at) - Date.parse(a.completed_at));
  const list = medals(D), got = list.filter((m) => m.on).length;
  return (
    <>
      <section className="pf-card"><div className="pf-card-h"><h2>Certificates</h2><span>{certs.length}</span></div>
        {certs.length ? (
          <div className="pf-certs">{certs.map((x) => {
            const c = D.course[x.course_id] || { title: 'Training' };
            return (
              <div key={x.course_id} className="pf-certc"><span className="pf-cert-ico">★</span><div><b>{c.title}</b><small>Completed {day(x.completed_at)}</small></div>
                <button type="button" className="pf-btn" data-cert={x.course_id} onClick={() => onCert && onCert(x.course_id)}>View certificate</button></div>
            );
          })}</div>
        ) : <p className="st-muted">{D.self ? 'Finish a training to earn its certificate. It shows up here, ready to print.' : 'No certificates yet. Each finished training adds one here.'}</p>}
      </section>
      <section className="pf-card"><div className="pf-card-h"><h2>Medals</h2><span>{got} of {list.length}</span></div>
        <div className="pf-medals">{list.map((m) => (
          <div key={m.t} className={'pf-medal' + (m.on ? ' on' : '')}><span className="pf-medal-ico">{m.g}</span><b>{m.t}</b><small>{m.on ? m.s : 'To earn: ' + m.how.charAt(0).toLowerCase() + m.how.slice(1)}</small></div>
        ))}</div>
        {got < list.length ? <p className="st-muted pf-medal-note">Grey medals are still to earn. {D.self ? 'Keep going.' : 'They show what ' + who + ' can work on next.'}</p> : null}
      </section>
    </>
  );
}

/* the certificate, the same words as at the end of each training, printable */
function Certificate({ D, courseId, open, onClose }) {
  const x = D.cc.filter((c) => String(c.course_id) === String(courseId))[0];
  if (!x) return null;
  const c = D.course[x.course_id] || { title: 'Training' };
  const print = () => { document.body.classList.add('print-cert'); window.print(); document.body.classList.remove('print-cert'); };
  return createPortal(
    <div id="pfCert" className={'pf-cert-wrap' + (open ? ' open' : '')} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="pf-cert" role="dialog" aria-modal="true" aria-label="Certificate"><div className="pf-cert-in">
        <img src="/assets/img/skillcloud-navlogo.png" alt="Skill Cloud" className="pf-cert-logo" />
        <small>SkillCloud Academy · Certificate of completion</small><h2>Well done</h2><p>This certifies that</p>
        <div className="pf-cert-name">{D.p.full_name}</div><p>completed the training</p><div className="pf-cert-course">{c.title}</div>
        <div className="pf-cert-date">Completed on {new Date(x.completed_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div></div>
        <div className="pf-cert-acts"><button type="button" className="pf-btn" id="pfCertPrint" onClick={print}>Print or save as PDF</button>
          <button type="button" className="pf-btn ghost dark" id="pfCertClose" onClick={onClose}>Close</button></div>
      </div>
    </div>,
    document.body
  );
}

/* The printable report: every section in one document, folds open,
   without the navigation. Also saves as a PDF from the print dialog. */
function Report({ D, sections }) {
  const p = D.p, all = D.sum.filter((x) => !x.category)[0] || { percent: 0, items: 0, completed_items: 0 };
  const me2 = currentUser();
  return createPortal(
    <div id="pfPrint">
      <div className="pr-head"><div><p className="pr-kick">Skill Cloud Academy · Associate report</p><h1>{p.full_name}</h1>
        <p>{p.email} · {ROLE[p.app_role]}{p.coaches ? ' · Coach: ' + p.coaches : ''} · Joined {day(p.created_at)}</p>
        <p>Status: <b>{D.status.t}</b> · {p.last_sign_in_at ? 'Last sign in ' + day(p.last_sign_in_at) : 'Never signed in'}</p></div>
        <div className="pr-score"><b>{all.percent}%</b><span>overall · {all.completed_items} of {all.items} items</span></div></div>
      {TAB_LIST.map(([k, label]) => <section key={k} className="pr-sec"><h2>{label}</h2>{sections(k, true)}</section>)}
      <p className="pr-foot">Printed {new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}{me2 ? ' by ' + me2.name : ''}. Internal use only.</p>
    </div>,
    document.body
  );
}

/* ─────────── the page ─────────── */
export default function Profile() {
  const nav = useNavigate();
  const me = currentUser();
  const params = new URLSearchParams(window.location.search);
  const asked = params.get('id');
  const self = !asked || (me && asked === me.id);   /* My profile */
  const id = asked || (me && me.id);
  const staff = me && (me.role === 'admin' || me.role === 'coach');

  const [D, setD] = useState(null);
  const [state, setState] = useState('loading');   /* loading | ready | missing | error */
  const [err, setErr] = useState('');
  const [tab, setTab] = useState(window.location.hash.slice(1));
  const [cert, setCert] = useState({ id: null, open: false });
  const [printing, setPrinting] = useState(0);

  useEffect(() => {
    if (!me) return;
    if (!self && !staff) { nav('/profile.html', { replace: true }); return; }
    let live = true;
    db.ready.then((p) => {
      if (!p) { window.location.href = loginUrl('profile.html' + window.location.search); return null; }
      return load(id, self, me).then((data) => {
        if (!live) return;
        if (!data) { setState('missing'); return; }
        const all = data.sum.filter((x) => !x.category)[0];
        const lastAct = (timeline(data).filter((e) => e.k !== 'in')[0] || {}).at;
        data.status = statusOf(lastAct, data.p.last_sign_in_at, data.p.banned_until);
        data.self = self;
        data.all = all || { percent: 0, items: 0, completed_items: 0 };
        document.title = (self ? 'My profile' : data.p.full_name) + ' · Skill Cloud Academy';
        setD(data); setState('ready');
      });
    }).catch((e) => { if (live) { setErr(e.message); setState('error'); } });
    return () => { live = false; };
  }, [id]);   // eslint-disable-line react-hooks/exhaustive-deps

  const TABS = { overview: 1, achieve: 1, trainings: 1, sims: 1, emails: 1, checks: 1, written: 1, activity: 1 };
  const current = TABS[tab] ? tab : 'overview';
  /* the tab on screen is written into the address, as the plain page did */
  useEffect(() => {
    if (state !== 'ready') return;
    try { window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search + '#' + current); } catch (e) { /* old browsers */ }
  }, [state, current]);
  /* print once the report is in the page */
  useEffect(() => { if (printing) window.print(); }, [printing]);

  const go = (t) => (e) => { e.preventDefault(); setTab(t); };
  const sections = (t, print) => {
    switch (t) {
      case 'achieve': return <Achievements D={D} onCert={print ? null : (cid) => setCert({ id: cid, open: true })} />;
      case 'trainings': return <Trainings D={D} print={print} />;
      case 'sims': return <Sims D={D} />;
      case 'emails': return <Emails D={D} />;
      case 'checks': return <Checks D={D} />;
      case 'written': return <Written D={D} />;
      case 'activity': return <Activity D={D} />;
      default: return <Overview D={D} go={go} />;
    }
  };

  let head, main;
  if (state === 'loading') {
    head = <><A className="pf-back" href="associates.html">&larr; Back to Associates</A><p className="pf-loading">Loading…</p></>;
  } else if (state === 'missing') {
    head = <><A className="pf-back" href="associates.html">&larr; Back to Associates</A><h1>Profile not available</h1></>;
    main = <p className="st-empty">{me && me.role === 'coach' ? 'You can only open the associates on your team.' : 'This person does not exist.'}</p>;
  } else if (state === 'error') {
    head = <><A className="pf-back" href="associates.html">&larr; Back to Associates</A><p className="pf-loading">Loading…</p></>;
    main = <p className="st-empty">Could not load: {err}</p>;
  } else {
    const p = D.p, st = D.status;
    let resume = self ? getLastPage(me.id) : null;
    if (resume && /profile\.html|login\.html|settings\.html|associates\.html/.test(resume)) resume = null;
    const printBtn = <button type="button" className="pf-btn ghost" id="pfPrintBtn" onClick={() => setPrinting(printing + 1)}>{self ? 'Print my report' : 'Print report'}</button>;
    head = (
      <>
        {self ? <p className="pf-kick">My profile</p> : <A className="pf-back" href="associates.html">&larr; Back to Associates</A>}
        <div className="pf-id"><span className="tm-av big pf-av" style={{ '--h': hue(p.id) }}>{initials(p.full_name)}</span>
          <div className="pf-who"><h1>{p.full_name}</h1><p>{p.email}</p>
            <div className="pf-tags"><span className="pf-tag">{ROLE[p.app_role]}</span>
              {p.coaches ? <span className="pf-tag">Coach: {p.coaches}</span> : (p.app_role === 'associate' ? <span className="pf-tag warn">No coach</span> : null)}
              <span className={'lb-st lb-st-' + st.k}>{st.t}</span>
              <a className="pf-tag pf-ach-tag" href="#achieve" data-go="achieve" onClick={go('achieve')}>★ {plural(earned(D), 'medal')} · {plural(D.cc.length, 'certificate')}</a>
              <span className="pf-tag">Joined {day(p.created_at)}</span>
              <span className="pf-tag">{p.last_sign_in_at ? 'Last sign in ' + when(p.last_sign_in_at) : 'Never signed in'}</span></div></div>
          <div className="pf-ring" style={{ '--p': D.all.percent }}><b>{D.all.percent}%</b><span>overall</span></div></div>
        <div className="pf-actions">
          {self
            ? <>{resume ? <A className="pf-btn" href={resume}>Continue where you left off &rarr;</A> : <A className="pf-btn" href="paths.html">Go to my trainings &rarr;</A>}{printBtn}</>
            : <><A className="pf-btn" href={'settings.html?open=' + p.id + '#assign'}>Assign trainings and simulations</A><A className="pf-btn ghost" href="associates.html#emails">Emails to grade</A>{printBtn}</>}
        </div>
        <div className="st-tabs pf-tabs" role="tablist">
          {TAB_LIST.map(([k, label]) => <button key={k} type="button" role="tab" data-t={k} className={k === current ? 'on' : ''} aria-selected={k === current} onClick={() => setTab(k)}>{label}</button>)}
        </div>
      </>
    );
    main = sections(current, false);
  }

  return (
    <Page title="Associate profile · Skill Cloud Academy" css={[CSS.styles, CSS.staff]} bodyClass="fill">
      <Nav links={[['index.html', 'Home'], ['ai.html', 'Introduction'], ['paths.html', 'Paths'], ['index.html#simulations', 'Simulations']]}
        pill={['index.html#simulations', 'Start Practicing']} />
      <header className="st-hero pf-hero"><div className="in" id="pfHead">{head}</div></header>
      <main className="st-wrap" id="pfMain">{main}</main>
      <div className="st-toast" id="stToast" role="status"></div>
      <Footer />
      {D && cert.id ? <Certificate D={D} courseId={cert.id} open={cert.open} onClose={() => setCert({ ...cert, open: false })} /> : null}
      {D && printing ? <Report D={D} sections={sections} /> : null}
    </Page>
  );
}

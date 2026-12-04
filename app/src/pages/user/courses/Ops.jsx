/* ══════════════════════════════════════════════════════════
   Operations Manager (was va/operations-manager.html): the course player
   with the course kit, plus this page's skill map and the "My work /
   My progress" panel, as in the original platform.
   ══════════════════════════════════════════════════════════ */
import { useEffect, useRef, useState } from 'react';
import CoursePage from '../course/player.jsx';
import { useCourse } from '../course/ctx.js';
import { currentUser } from '../../../lib/core.js';
import * as gen from './ops.gen.jsx';
import css from './ops.css?raw';

const OPTS = { id: 'ops', title: 'Operations Manager', kick: 'VA training', store: 'sc_va_ops__', kit: true };

const SKILLS = ['Operational Thinking', 'Communication', 'People Management', 'Negotiation', 'Prioritization',
  'Organization', 'Process Improvement', 'Decision-Making', 'Stakeholder Management', 'Strategic Thinking'];
const LEVELS = ['Beginning', 'Developing', 'Proficient', 'Advanced'];
const PRACTICE = /^(think|people|negotiate|organize|systems|lead)-\d+$/;
const level = (n) => (n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0);
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];

/* how many finished lessons practice each skill */
function counts(meta, done) {
  const count = {};
  done.forEach((i) => { const sk = meta[i] && meta[i].skills; if (sk) sk.split('|').forEach((k) => { count[k] = (count[k] || 0) + 1; }); });
  return count;
}

/* Skill map: a skill levels up as you finish the lessons that practice it
   (1 or 2 Developing, 3 or 4 Proficient, 5 or more Advanced) */
function SkillMap() {
  const api = useCourse();
  const count = counts(api.meta, api.state.done || []);
  return SKILLS.map((k) => {
    const lv = level(count[k] || 0);
    return <div key={k}><span>{k}</span><i><b style={{ width: (lv + 1) * 25 + '%' }}></b></i><span>{LEVELS[lv]}</span></div>;
  });
}

/* ── My work and My progress: read when the panel opens, as before ── */
function prompt(ta) {
  const lab = ta.closest('label');
  if (lab) return lab.childNodes[0].textContent.trim();
  const q = $('.task-q', ta.closest('.task'));
  if (!q) return '';
  const c = q.cloneNode(true), sm = $('small', c); if (sm) sm.remove();
  return c.textContent.trim();
}
function entries(l, d) {
  const out = [];
  if (PRACTICE.test(l.id)) {
    const g = $('.task.gate[data-type="choice"]', l);
    if (g && $$('.gate', l).every((x, k) => d.passed[l.id + ':' + k])) {
      /* the first right answer (the plain page looked for all of them as one, found nothing on a
         task with two right answers, and "My work" stopped opening) */
      const b = $('.choice[data-choice="' + g.dataset.answer.split(',')[0] + '"]', g), c = b.cloneNode(true), key = $('.key', c); if (key) key.remove();
      out.push(['Decision', c.textContent.trim()]);
    }
  }
  $$('.task[data-type="poll"]', l).forEach((t) => {
    const n = $$('.task[data-type="poll"]').indexOf(t), v = d.drafts['poll:' + l.id + ':' + n];
    if (v != null) { const c = $$('.choice', t)[v].cloneNode(true), k = $('.key', c); if (k) k.remove(); out.push(['Your choice', c.textContent.trim()]); }
  });
  $$('textarea[data-draft]', l).forEach((ta) => {
    const v = (d.drafts[ta.getAttribute('data-draft')] || '').trim();
    if (!v) return;
    const id = ta.getAttribute('data-draft'), label = /-apply$/.test(id) ? 'Applied to my work' : /-decide$/.test(id) ? 'Your triage' : prompt(ta);
    out.push([label, v]);
  });
  return out;
}
function read(api) {
  const S = api.state;
  const d = { lessons: $$('.lesson'), done: S.done || [], drafts: api.C.drafts, passed: S.passed || {} };
  /* progress */
  let practiceDone = 0, casesDone = 0, practiceAll = 0, casesAll = 0;
  d.lessons.forEach((l, i) => {
    const isCase = /^sim-/.test(l.id), isPr = PRACTICE.test(l.id), isDone = d.done.indexOf(i) > -1;
    if (isPr) { practiceAll++; if (isDone) practiceDone++; }
    if (isCase) { casesAll++; if (isDone) casesDone++; }
  });
  const progress = { done: d.done.length, total: d.lessons.length, practiceDone, practiceAll, casesDone, casesAll, count: counts(api.meta, d.done) };
  /* work */
  const lessons = [], cases = [], docs = [];
  d.lessons.forEach((l, i) => {
    if (l.id === 'welcome' || l.id === 'finish') return;
    if (l.id === 'toolkit') {
      $$('details', l).forEach((det) => {
        const fields = $$('textarea[data-draft]', det), filled = fields.filter((t) => (d.drafts[t.getAttribute('data-draft')] || '').trim());
        if (filled.length) docs.push({ title: $('summary', det).textContent, n: filled.length, of: fields.length, items: filled.map((t) => [prompt(t), d.drafts[t.getAttribute('data-draft')].trim()]) });
      });
      return;
    }
    const e = entries(l, d), isDone = d.done.indexOf(i) > -1;
    if (!isDone && !e.length) return;
    const item = { title: l.dataset.title, mod: (l.dataset.mod || '').replace(/^Module \d+ · /, ''), done: isDone, e };
    (/^sim-/.test(l.id) ? cases : lessons).push(item);
  });
  return { progress, work: { lessons, cases, docs } };
}

function download(x) {
  const me = currentUser(), L = [];
  L.push('Operations Manager training · My work', me ? me.name : '', new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), '');
  const block = (title, list) => {
    L.push('== ' + title + ' ==', '');
    list.forEach((i) => { L.push(i.title + (i.mod ? ' (' + i.mod + ')' : '')); (i.e || i.items).forEach((r) => { L.push('  ' + r[0] + ': ' + r[1]); }); L.push(''); });
  };
  block('Lessons', x.lessons); block('Case studies', x.cases); block('Toolkit documents', x.docs);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([L.join('\n')], { type: 'text/plain' }));
  a.download = 'operations-manager-my-work.txt';
  document.body.appendChild(a); a.click(); a.remove();
}

function Progress({ p }) {
  return (
    <>
      <h3>Overview</h3><div className="mw-stat">
        <div><b>{p.done + '/' + p.total}</b><span>Lessons in the training</span></div>
        <div><b>{p.practiceDone + '/' + p.practiceAll}</b><span>Practice lessons</span></div>
        <div><b>{p.casesDone + '/' + p.casesAll}</b><span>Case studies</span></div></div>
      <p className="mw-empty" style={{ marginTop: '12px' }}>{(p.practiceDone + p.casesDone) + ' of ' + (p.practiceAll + p.casesAll) + ' lessons and case studies complete. Skill development, not module completion, is what matters here.'}</p>
      <h3>Skill map</h3><div className="mw-lvl">{SKILLS.map((k) => {
        const lv = level(p.count[k] || 0);
        return <div key={k}><div className="row">{k}<em>{LEVELS[lv]}</em></div><div className="mw-seg">{[0, 1, 2, 3].map((i) => <i key={i} className={i <= lv ? 'on' : ''}></i>)}</div></div>;
      })}</div>
      <p className="mw-empty" style={{ marginTop: '12px' }}>A skill levels up as you finish the lessons and cases that practice it: 1 or 2 Developing, 3 or 4 Proficient, 5 or more Advanced.</p>
    </>
  );
}
function Card({ x }) {
  return (
    <div className="mw-item"><b>{x.title}</b><small>{x.mod + (x.done ? '' : ' · in progress')}</small>
      {x.e.map((r, i) => <p key={i}><span>{r[0] + ':'}</span>{' ' + r[1]}</p>)}</div>
  );
}
function Work({ w }) {
  return (
    <>
      <div className="mw-actions"><button className="c-btn ghost sm" type="button" id="mwDownload" onClick={() => download(w)}>Download my work</button></div>
      <p className="mw-empty">Everything you have submitted: lessons, case studies, and toolkit documents. It is saved on this device.</p>
      <h3>{'Completed lessons (' + w.lessons.filter((x) => x.done).length + ')'}</h3>
      {w.lessons.length ? w.lessons.map((x, i) => <Card key={i} x={x} />) : <p className="mw-empty">No lessons completed yet.</p>}
      <h3>{'Case studies (' + w.cases.filter((x) => x.done).length + ')'}</h3>
      {w.cases.length ? w.cases.map((x, i) => <Card key={i} x={x} />) : <p className="mw-empty">No case studies completed yet.</p>}
      <h3>{'Toolkit documents (' + w.docs.length + ')'}</h3>
      {w.docs.length ? <div className="mw-docs">{w.docs.map((x, i) => <div key={i}>{x.title}<small>{'In progress · ' + x.n + ' of ' + x.of + ' fields'}</small></div>)}</div>
        : <p className="mw-empty">No toolkit documents started yet.</p>}
    </>
  );
}

export default function Ops() {
  const player = useRef(null);
  const [mw, setMw] = useState({ open: false, tab: 'progress', data: null });
  const focus = useRef(null);
  const open = () => { focus.current = 'mwClose'; setMw((m) => ({ ...m, open: true, data: read(player.current) })); };
  const close = () => { focus.current = 'mwOpen'; setMw((m) => ({ ...m, open: false })); };
  const tab = (t) => setMw((m) => ({ ...m, tab: t }));
  useEffect(() => {
    if (focus.current) { const el = document.getElementById(focus.current); focus.current = null; if (el) el.focus(); }
  });
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !document.getElementById('mw').hidden) close(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const tabBtn = (t) => ({ className: mw.tab === t ? 'on' : '', 'aria-selected': String(mw.tab === t), onClick: () => tab(t) });
  const slots = {
    skillmap: { children: <SkillMap /> },
    mwOpen: { onClick: open },
    mwScrim: { hidden: !mw.open, onClick: close },
    mw: { hidden: !mw.open },
    mwTitle: { children: mw.tab === 'progress' ? 'My progress' : 'My work' },
    mwClose: { onClick: close },
    mwTabProgress: tabBtn('progress'),
    mwTabWork: tabBtn('work'),
    mwProgress: { hidden: mw.tab !== 'progress', children: mw.data ? <Progress p={mw.data.progress} /> : null },
    mwWork: { hidden: mw.tab !== 'work', children: mw.data ? <Work w={mw.data.work} /> : null }
  };
  return <CoursePage gen={gen} css={css} slots={slots} opts={OPTS} playerRef={player} />;
}

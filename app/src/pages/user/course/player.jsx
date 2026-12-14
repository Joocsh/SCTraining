/* ══════════════════════════════════════════════════════════
   SkillCloud course player (was assets/js/course.js + course-kit.js).
   A course page is its generated markup (src/pages/user/courses/*.gen.jsx,
   lessons with data-mod, data-title, data-goals) and this player around it:
   the outline, the progress meter, the "next" button, toasts and the
   certificate. Lessons open one at a time; a lesson with a checkpoint
   runs in two steps, read first, answer after.
   Progress is kept as before: localStorage (<store><user id>) and the
   database (db.courseState, db.attempt).
   ══════════════════════════════════════════════════════════ */
import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import Page from '../../../components/Page.jsx';
import { CSS } from '../../../lib/css.js';
import * as db from '../../../lib/db.js';
import { currentUser, hasCourse, isIntroDone } from '../../../lib/core.js';
import { CourseCtx, HandlersCtx, SlotCtx } from './ctx.js';

export const ARROW = <path d="M5 12h14M13 6l6 6-6 6" />;
const CHECK = <path d="M5 12.5l4.5 4.5L19 7.5" />;
export const LOCK = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
);

/* the modules, in order: name and the lessons in it */
function modsOf(meta) {
  const out = [];
  meta.forEach((l, i) => {
    const m = l.mod || '';
    if (!out.length || out[out.length - 1].name !== m) out.push({ name: m, idx: [] });
    out[out.length - 1].idx.push(i);
  });
  return out;
}

/* "Restart course": this device's progress for the course is cleared, and the page loads again */
export function resetCourse(opts) {
  const me = currentUser();
  localStorage.removeItem((opts.store || ('sc_course_' + opts.id + '__')) + (me ? me.id : 'guest'));
  window.location.reload();
}

/* the player: state and actions, kept in one object as course.js did */
function usePlayer(opts, meta) {
  const [, render] = useReducer((x) => x + 1, 0);
  const R = useRef(null);
  if (!R.current) {
    const me = currentUser();
    const key = (opts.store || ('sc_course_' + opts.id + '__')) + (me ? me.id : 'guest');
    const state = { done: [], passed: {}, at: 0, modulesDone: [] };
    try { Object.assign(state, JSON.parse(localStorage.getItem(key) || '{}')); } catch (e) { /* bad JSON */ }
    state.passed = state.passed || {};
    /* course-kit: drafts and poll picks, saved on this device */
    const dkey = opts.kit ? (opts.store + 'drafts__' + (me ? me.id : 'guest')) : null;
    let drafts = {};
    if (dkey) { try { drafts = JSON.parse(localStorage.getItem(dkey) || '{}') || {}; } catch (e) { drafts = {}; } }
    const C = { key, state, cur: 0, quiz: false, open: null, nav: false, obExpanded: false, cleared: {},
      toast: { t: '', s: '', show: false, lock: false }, cert: { open: false, name: '', date: '' }, dkey, drafts,
      scroll: false, focus: false };
    const L = meta.length;
    const frontier = () => { let i = 0; while (i < L && state.done.indexOf(i) > -1) i++; return i; };
    C.frontier = frontier;
    C.unlocked = (i) => i <= frontier() || state.done.indexOf(i) > -1;
    C.cur = Math.min(state.at || 0, L - 1);
    if (!C.unlocked(C.cur)) C.cur = Math.min(frontier(), L - 1);
    R.current = C;
  }
  const C = R.current;
  const S = C.state;
  const L = meta.length;
  const mods = modsOf(meta);

  const api = {
    meta, opts, mods, C, render,
    get state() { return S; },
    get cur() { return C.cur; },
    isSplit: (i) => meta[i].split,
    reading: (i) => meta[i].split && !(i === C.cur && C.quiz),
    passedAll: (i) => { for (let k = 0; k < meta[i].gates; k++) if (!S.passed[meta[i].id + ':' + k]) return false; return true; },
    unlocked: (i) => C.unlocked(i),
    save() {
      try { localStorage.setItem(C.key, JSON.stringify(S)); } catch (e) { /* storage full */ }
      db.courseState(opts.id, S);
    },
    record(n, k, correct) { db.attempt(opts.id, meta[n].id, k, correct); },
    pass(n, k) {
      const key = meta[n].id + ':' + k;
      if (!S.passed[key]) api.record(n, k, true);
      S.passed[key] = 1; api.save();
      render();
    },
    fail(n, k) { api.record(n, k, false); },
    toast(t, s) {
      clearTimeout(C.toastT);
      C.toast = { t, s, show: true, lock: t === 'Locked for now' };
      C.toastT = setTimeout(() => { C.toast = { ...C.toast, show: false }; render(); }, 3200);
      render();
    },
    focusModule() { C.open = {}; mods.forEach((m) => { if (m.idx.indexOf(C.cur) > -1) C.open[m.name] = true; }); },
    go(i, phase) {
      i = Math.max(0, Math.min(i, L - 1));
      if (!C.unlocked(i)) { api.toast('Locked for now', 'Finish ' + meta[C.frontier()].title + ' to unlock it.'); return; }
      C.cur = i; S.at = i;
      C.quiz = phase === 'quiz' && meta[i].split;
      api.focusModule();
      C.scroll = true; C.nav = false; C.obExpanded = false; C.hideNext = true;
      api.save(); C.focus = true; render();
    },
    setPhase(p) {
      if (!meta[C.cur].split) return;
      C.quiz = p === 'quiz';
      C.scroll = true; C.hideNext = true;
      render();
      setTimeout(() => api.reveal(), 320);
    },
    complete(i) {
      if (S.done.indexOf(i) === -1) S.done.push(i);
      S.modulesDone = S.modulesDone || [];
      mods.forEach((m) => {
        if (!m.name || /^start$/i.test(m.name) || S.modulesDone.indexOf(m.name) > -1) return;
        if (m.idx.every((k) => S.done.indexOf(k) > -1)) {
          S.modulesDone.push(m.name);
          api.toast('Module complete', m.name.replace(/^Module \d+ · /, ''));
        }
      });
      if (S.done.length === L && !S.completedAt) {
        S.completedAt = Date.now();
        api.save();
        if (opts.onComplete) opts.onComplete(S);
        if (opts.certificate !== false) setTimeout(api.showCert, 600);
      }
      api.save();
    },
    next() {
      if (api.reading(C.cur)) return api.setPhase('quiz');
      if (!api.passedAll(C.cur)) return undefined;
      api.complete(C.cur);
      if (C.cur === L - 1) { render(); return undefined; }
      return api.go(C.cur + 1);
    },
    showCert() {
      const me = currentUser();
      const d = S.completedAt ? new Date(S.completedAt) : new Date();
      C.cert = { open: true, name: me ? me.name : 'SkillCloud associate', date: 'Completed on ' + d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) };
      render();
    },
    closeCert() { if (C.cert.open) { C.cert = { ...C.cert, open: false }; render(); } },
    /* the "next" button and the hint, at the end of the page */
    reveal() {
      const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60;
      const read = api.reading(C.cur), open = read || api.passedAll(C.cur);
      const finished = C.cur === L - 1 && S.done.indexOf(C.cur) > -1 && !read;
      const next = end && open && !finished, hint = end && !open;
      if (C.hideNext || next !== C.showNext || hint !== C.showHint) { C.hideNext = false; C.showNext = next; C.showHint = hint; render(); }
    },
    /* course-kit */
    persistDrafts() { try { localStorage.setItem(C.dkey, JSON.stringify(C.drafts)); } catch (e) { /* storage full */ } }
  };
  return api;
}

/* ── the outline ── */
function Outline({ api }) {
  const { meta, mods, C, state: S } = api;
  /* as course.js: the lesson row is "on" while reading, the checkpoint row while answering
     (so a lesson without a checkpoint never shows as "on") */
  const item = (i) => {
    const d = S.done.indexOf(i) > -1, lk = !api.unlocked(i);
    const row = (
      <button key={'i' + i} className={'c-item' + (i === C.cur && api.reading(i) ? ' on' : '') + (d ? ' done' : '') + (lk ? ' locked' : '')} data-i={i}
        aria-disabled={String(lk)} onClick={() => api.go(i)}>
        <span className="c-dot">{d ? '✓' : (lk ? LOCK : (i + 1))}</span><span>{meta[i].title}</span></button>
    );
    if (!meta[i].split) return row;
    const sd = api.passedAll(i);
    return [row, (
      <button key={'s' + i} className={'c-item c-sub' + (i === C.cur && !api.reading(i) ? ' on' : '') + (sd ? ' done' : '') + (lk ? ' locked' : '')} data-i={i}
        aria-disabled={String(lk)} onClick={() => api.go(i, 'quiz')}>
        <span className="c-dot">{sd ? '✓' : (lk ? LOCK : '·')}</span><span>Checkpoint</span></button>
    )];
  };
  return (
    <nav id="cNav">{mods.map((m, mi) => {
      if (!m.name) return m.idx.map(item);
      const cut = m.name.indexOf(' · '), label = cut > -1 ? m.name.slice(0, cut) : '', title = cut > -1 ? m.name.slice(cut + 3) : m.name;
      const open = !!(C.open && C.open[m.name]);
      const cls = 'c-modbox' + (open ? ' open' : '') + ((S.modulesDone || []).indexOf(m.name) > -1 ? ' done' : '') +
        (!api.unlocked(m.idx[0]) ? ' locked' : '') + (m.idx.indexOf(C.cur) > -1 ? ' current' : '');
      return (
        <div key={'m' + mi} className={cls} data-mod={m.name} data-first={m.idx[0]} data-idx={m.idx.join(',')}>
          <button className="c-mod" type="button" aria-expanded={String(open)}
            onClick={() => { C.open = { ...(C.open || {}), [m.name]: !open }; api.render(); }}>
            <span className="c-mod-t">{label ? <small>{label}</small> : null}<b>{title}</b></span>
            <span className="c-mod-meta"><span className="c-badge" title="Module complete">&#9733;</span><span className="c-lock" title="Finish the previous module to unlock">{LOCK}</span><span className="c-chev" aria-hidden="true"></span></span></button>
          <div className="c-mod-body">{m.idx.map(item)}</div></div>
      );
    })}</nav>
  );
}

/* ── a course page: the generated markup (gen) with the player around it ── */
export default function CoursePage({ gen, css, opts, slots = {}, extra = null, playerRef = null }) {
  const api = usePlayer(opts, gen.META);
  /* a page that reads the player's state in its own handlers (My work, say) */
  if (playerRef) playerRef.current = api;
  const { C, meta, state: S } = api;
  const L = meta.length;
  const apiRef = useRef(api); apiRef.current = api;
  /* the generated markup is drawn once: only the parts that read the player or a slot
     (lessons, checkpoints, slots) draw again when they change */
  const slotsRef = useRef(slots); slotsRef.current = slots;
  const handlers = useMemo(() => new Proxy({}, { get: (_, k) => (...a) => slotsRef.current.__on[k](...a) }), []);
  const body = useMemo(() => <><gen.Before /><gen.Main /><gen.After /></>, [gen]);
  const [gate] = useState(() => {
    /* the Introduction comes first: it opens every other training */
    if (opts.id !== 'intro' && !isIntroDone()) return 'intro';
    /* a training that is not assigned to this person (open ones are for everyone) */
    if (!hasCourse(opts.id)) return 'assign';
    return null;
  });

  /* first paint: the module of the lesson open, the certificate if the link asks */
  useState(() => { api.focusModule(); return null; });
  useEffect(() => {
    const t = setTimeout(() => apiRef.current.reveal(), 400);
    if (window.location.hash === '#certificate' && S.completedAt && opts.certificate !== false) apiRef.current.showCert();
    return () => clearTimeout(t);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  /* scroll to the top and focus the stage after moving, then place the "next" button */
  useLayoutEffect(() => {
    if (C.scroll) { C.scroll = false; window.scrollTo({ top: 0, behavior: 'instant' }); }
    if (C.focus) { C.focus = false; const st = document.querySelector('.c-stage'); if (st) st.focus({ preventScroll: true }); }
    api.reveal();
  });

  /* nav-open on the body, as before */
  useEffect(() => { document.body.classList.toggle('nav-open', C.nav); });
  useEffect(() => () => document.body.classList.remove('nav-open'), []);
  useEffect(() => {
    const data = (gen.BODY && gen.BODY.data) || {};
    Object.keys(data).forEach((k) => { document.body.dataset[k] = data[k]; });
    return () => Object.keys(data).forEach((k) => { delete document.body.dataset[k]; });
  }, [gen]);

  /* the page-wide listeners course.js added */
  useEffect(() => {
    const a = () => apiRef.current;
    const reveal = () => a().reveal();
    const onToggle = () => setTimeout(reveal, 50);
    const onClickLate = () => setTimeout(reveal, 60);
    const onClick = (e) => {
      const t = e.target.closest && e.target.closest('[data-jump],[data-next],[data-cert],[data-phase],[data-advance]');
      if (!t) return undefined;
      if (t.hasAttribute('data-cert')) return a().showCert();
      if (t.hasAttribute('data-phase')) return a().setPhase(t.dataset.phase);
      if (t.hasAttribute('data-advance')) return a().next();
      if (t.hasAttribute('data-next')) { a().complete(a().cur); return a().go(a().cur + 1); }
      return a().go(a().meta.findIndex((l) => l.id === t.dataset.jump));
    };
    const onKey = (e) => {
      if (e.key === 'Escape') a().closeCert();
      if (/INPUT|TEXTAREA|SELECT|VIDEO/.test(e.target.tagName) || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight') a().next();
      if (e.key === 'ArrowLeft') { if (a().C.quiz) a().setPhase('read'); else a().go(a().cur - 1); }
    };
    window.addEventListener('scroll', reveal, { passive: true });
    window.addEventListener('resize', reveal);
    document.addEventListener('toggle', onToggle, true);
    document.addEventListener('click', onClickLate);
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', reveal);
      window.removeEventListener('resize', reveal);
      document.removeEventListener('toggle', onToggle, true);
      document.removeEventListener('click', onClickLate);
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
      clearTimeout(C.toastT);
    };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  const pct = Math.round(S.done.length / L * 100);
  const last = C.cur === L - 1, read = api.reading(C.cur);
  if (api.passedAll(C.cur)) C.cleared[C.cur] = true; else delete C.cleared[C.cur];
  const links = gen.LINKS.map((h) => Object.values(CSS).find((c) => c.split('?')[0] === h.split('?')[0]) || h);
  const bodyClass = ((gen.BODY && gen.BODY.className) || '') + ' course';
  const showNext = C.hideNext ? false : C.showNext;

  return (
    <Page title={gen.TITLE} description={gen.DESCRIPTION} css={links} bodyClass={bodyClass}>
      {css ? <style>{css}</style> : null}
      <CourseCtx.Provider value={api}>
        <SlotCtx.Provider value={slots}><HandlersCtx.Provider value={handlers}>{body}</HandlersCtx.Provider></SlotCtx.Provider>
      </CourseCtx.Provider>
      <div className="c-topline"><i id="cTop" style={{ width: ((C.cur + 1) / L * 100) + '%' }}></i></div>
      <aside className="c-outline" id="cOutline" aria-label="Course outline"><div className="c-outline-hd"><h1>{opts.title}</h1>
        <div className="c-meter"><div className="c-meter-bar"><i id="cMeter" style={{ width: pct + '%' }}></i></div><span id="cMeterTxt">{pct + '%'}</span></div></div><Outline api={api} /></aside>
      <div className="c-scrim" id="cScrim" onClick={() => { C.nav = false; api.render(); }}></div>
      <div className={'c-hint' + (C.showHint ? ' show' : '')} id="cHint">Answer the checkpoint to continue</div>
      <button className={'c-next' + (showNext ? ' show' : '')} id="cNext" aria-label={read ? 'Go to the checkpoint' : (last ? 'Finish training' : 'Next lesson')} onClick={() => api.next()}>
        <span className="c-tip" id="cTip">{read ? 'Go to the checkpoint' : (last ? 'Finish training' : 'Next: ' + meta[C.cur + 1].title)}</span>
        <svg id="cIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{(last && !read) ? CHECK : ARROW}</svg></button>
      <div className={'c-toast' + (C.toast.lock ? ' lock' : '') + (C.toast.show ? ' show' : '')} id="cToast" role="status">
        <div className="c-medal">{C.toast.lock ? LOCK : '★'}</div><div><b id="cToastT">{C.toast.t}</b><span id="cToastS">{C.toast.s}</span></div></div>
      <div className={'c-cert-wrap' + (C.cert.open ? ' open' : '')} id="cCert" role="dialog" aria-modal="true" aria-label="Certificate"
        onClick={(e) => { if (e.target === e.currentTarget) api.closeCert(); }}>
        <div className="c-cert"><div className="c-cert-in">
          <svg className="c-cloud" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" /></svg>
          <small>SkillCloud Academy · Certificate of completion</small><h2>Well done</h2><p>This certifies that</p><div className="c-name" id="cCertName">{C.cert.name}</div>
          <p>completed the training <span className="c-course">{opts.title}</span></p><div className="c-date" id="cCertDate">{C.cert.date}</div></div>
          <div className="c-cert-actions"><button className="c-btn primary" id="cPrint" onClick={() => window.print()}>Print or save as PDF</button><button className="c-btn ghost" id="cClose" onClick={() => api.closeCert()}>Close</button></div></div></div>
      {gate === 'intro' ? (
        <div className="c-cert-wrap open" role="dialog" aria-modal="true"><div className="c-cert"><div className="c-cert-in">
          <h2>Finish the Introduction first</h2><p>The Introduction comes before every training and simulation. It is three short modules, including how to keep client data safe with AI.</p></div>
          <div className="c-cert-actions"><a className="c-btn primary" href="/ai.html">Go to the Introduction</a></div></div></div>
      ) : gate === 'assign' ? (
        <div className="c-cert-wrap open" role="dialog" aria-modal="true"><div className="c-cert"><div className="c-cert-in">
          <h2>Not assigned yet</h2><p>This training opens once your admin assigns it to you. You will get a notification when it does.</p></div>
          <div className="c-cert-actions"><a className="c-btn primary" href="/paths.html">Back to Paths</a></div></div></div>
      ) : null}
      {extra}
    </Page>
  );
}

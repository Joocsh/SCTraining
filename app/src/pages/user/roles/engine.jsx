/* ══════════════════════════════════════════════════════════
   The role simulations' shared engine, in React. It does what three plain
   scripts did on roles/*.html:
     assets/js/workflow.js    the Case Simulator (cards, decision scenarios,
                              the step-by-step workflow with its floating
                              buttons and notepad), the Deadline Quiz, Prompt
                              Practice and the progress keys (sc_<role>_<mode>)
     assets/js/role-shell.js  the dark section rail that frames the page,
                              its overview and the panels shown beside it
     assets/js/role-hub.js    the start screen (hub.jsx draws it)
   The plain scripts changed the page in place (classes, style.display,
   innerHTML). Here one store per page (useRolePage) holds what they changed,
   and a region the plain page drew again with innerHTML has a counter that
   remounts it (its inputs and in-place changes start over, as then).
   ══════════════════════════════════════════════════════════ */
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { currentUser, emailStepStatus, loginUrl, pagePath, submitEmail } from '../../../lib/core.js';

export const cx = (...a) => a.filter(Boolean).join(' ') || undefined;
export const H = (html) => ({ __html: html });
const WF_STATE_KEY = 'sc_wf_state';
const SAVE_SEL = '#sim-workflow, #tc-mail-app, #tc-mail-dock, .zf-modal-overlay, #wf-dec-modal';

/* ── progress (workflow.js) ── */
export function scProgress(role, modeId, value) {
  const key = 'sc_' + role + '_' + modeId;
  const current = parseInt(localStorage.getItem(key) || '0', 10);
  if (value > current) localStorage.setItem(key, String(value));
  return Math.max(value, current);
}
export function scMarkSimDone(role, stateKey, totalStates) {
  const key = 'sc_' + role + '_sim_states';
  let done = [];
  try { done = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { done = []; }
  if (!done.includes(stateKey)) done.push(stateKey);
  localStorage.setItem(key, JSON.stringify(done));
  scProgress(role, 'sim', Math.min(done.length, totalStates));
}

/* ── the shell's icons (role-shell.js) ── */
const ICONS = {
  home: 'M3 11.5 12 4l9 7.5M5 10v9.5h5V15h4v4.5h5V10',
  sim: 'M4 5h16v11H4zM8 20h8M12 16v4M8 9h3M8 12h5',
  prompt: 'M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z',
  quiz: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2',
  mls: 'M3 11.5 12 4l9 7.5M5 10v9.5h14V10M9 19.5V14h6v5.5',
  tax: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h4',
  resources: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z'
};
function iconFor(id, label) {
  if (ICONS[id]) return ICONS[id];
  const t = (label || '').toLowerCase();
  if (t.indexOf('mls') > -1) return ICONS.mls;
  if (t.indexOf('tax') > -1) return ICONS.tax;
  if (t.indexOf('quiz') > -1) return ICONS.quiz;
  if (t.indexOf('prompt') > -1) return ICONS.prompt;
  if (t.indexOf('librar') > -1 || t.indexOf('resource') > -1) return ICONS.resources;
  return ICONS.sim;
}
const RsSvg = ({ d }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;

function reloaded() {
  try {
    const n = performance.getEntriesByType('navigation');
    if (n && n.length) return n[0].type === 'reload';
    return performance.navigation && performance.navigation.type === 1;
  } catch (e) { return false; }
}

/* ══════════════ the store ══════════════
   cfg: { role (SC_ROLE), sections (as role-shell.js read them off the mode
   cards: {id, name, desc} or {name, desc, href}), roleName, roleDesc,
   sim (SIM_DATA), quiz (QUIZ_DATA), prompts (PROMPT_TEMPLATES),
   hub (the role-hub.js entry, or null) } */
function makeStore() {
  let pinned = false;
  try {
    const oldCol = localStorage.getItem('sc_role_sidebar_collapsed');
    if (oldCol !== null) {
      if (oldCol === '0') localStorage.setItem('sc_role_sidebar_pinned', '1');
      localStorage.removeItem('sc_role_sidebar_collapsed');
    }
    pinned = localStorage.getItem('sc_role_sidebar_pinned') === '1';
  } catch (e) { /* */ }
  return {
    refs: {},
    shell: { built: false, nav: 'home', open: new Set(), homeHidden: false, framed: false, frame: null, frameOpen: false, pinned, expanded: pinned },
    hub: { started: false, v: 0, drawn: false },
    sim: { disp: { pick: undefined, play: undefined, wf: 'none' }, cardsV: 0, sc: null, idx: 0, right: 0, v: 0, headV: 0, done: false },
    wf: { step: 0, max: 0, active: null, labels: null, steps: null, v: 0 },
    fab: { made: false, shown: false, hintHidden: false },
    notes: { made: false, open: false },
    quiz: { disp: null, idx: 0, score: 0, sec: 0, active: false, timer: null, time: '0:00', count: 'Questions', v: 0, done: 0 },
    prompt: { idx: 0, listV: 0, detailV: 0, made: false, query: null },
    layerOrder: [], hintPanel: false, hintOpen: false   /* panels appended to body in the order first opened */
  };
}

export function useRolePage(cfg) {
  const [, bump] = useReducer((x) => x + 1, 0);
  const ref = useRef(null);
  if (!ref.current) ref.current = makeStore();
  const E = ref.current;
  E.cfg = cfg;
  E.draw = () => { try { flushSync(bump); } catch (e) { bump(); } };
  E.bump = bump;
  return E;
}

/* ══════════════ the engine's actions ══════════════ */
export function actions(E) {
  const C = E.cfg;
  const A = {};
  const role = () => C.role;

  /* ── role-shell.js show(): one section (a panel or a framed page) or the overview ── */
  A.show = (id, href) => {
    const S = E.shell;
    S.open = new Set(); S.frameOpen = false; S.framed = false; S.homeHidden = !!id;
    try { localStorage.removeItem('sc_role_active_section'); } catch (e) { /* */ }
    if (href) {
      S.frame = href + (href.indexOf('?') > -1 ? '&' : '?') + 'embed=1';
      S.frameOpen = true; S.framed = true;
    } else if (id) {
      S.open.add(id);
      if (A.onOpen[id]) A.onOpen[id]();
    }
    S.nav = id || 'home';
    E.draw();
    if (E.refs.main) E.refs.main.scrollTop = 0;
  };
  A.onOpen = { sim: () => A.simInit(), prompt: () => A.initPromptPlayground(), quiz: () => A.quizReset() };
  A.isOpen = (id) => E.shell.open.has(id);

  /* ── role-hub.js on/off ── */
  A.hubOn = () => {
    if (!E.hub.started) return;
    if (E.hub.drawn && E.resume) E.resume.drop();   /* the hub drawn again erased the card in it */
    E.hub.drawn = true;
    E.hub.v++;
    document.documentElement.classList.add('hub-on'); document.body.classList.add('hub-on'); document.body.classList.remove('hub-away');
    E.draw();
    window.scrollTo(0, 0);
  };
  A.hubOff = () => { document.documentElement.classList.remove('hub-on'); document.body.classList.remove('hub-on'); };
  A.hubAway = () => { document.body.classList.add('hub-away'); };
  const anyOpen = () => !!document.querySelector('.lc-panel.open, .rd-resources-panel.open, iframe.rs-frame.open');
  const backSoon = () => setTimeout(() => { if (!anyOpen()) A.hubOn(); }, 0);

  /* the page's openPanel / closePanel: the shell's, wrapped by the hub when it has one */
  A.openPanel = (id) => { if (E.cfg.hub) { A.hubOff(); document.body.classList.remove('hub-away'); } A.show(id); };
  A.closePanel = () => { A.show(null); if (E.cfg.hub) backSoon(); };
  A.toggleResources = () => A.show('resources');
  A.openResources = () => A.show('resources');
  /* a rail button: as clicking it (the Overview one brings the hub back) */
  A.navClick = (sec) => {
    if (sec === 'home') { A.show(null); if (E.cfg.hub) setTimeout(A.hubOn, 0); return; }
    const s = sections().find((x) => x.id === sec);
    if (s) A.show(s.id, s.href);
  };
  const sections = () => E.secs || [];

  /* ── Case Simulator ── */
  const data = () => C.sim || [];
  A.simInit = () => {
    /* (no states on these pages: the state bar stays hidden) */
    E.sim.cardsV++;
  };
  A.simPanelBack = () => {
    const el = (id) => document.getElementById(id);
    const vis = (x) => x && getComputedStyle(x).display !== 'none';
    if (vis(el('sim-workflow'))) { A.wfReset(); return; }
    if (vis(el('sim-play'))) { A.simReset(); return; }
    A.closePanel('sim');
  };
  A.simStart = (sc) => {
    if (sc.type === 'workflow') { A.wfStart(sc); return; }
    Object.assign(E.sim, { sc, idx: 0, right: 0, done: false });
    E.sim.disp.pick = 'none'; E.sim.disp.play = 'block';
    E.sim.headV++; E.sim.v++;
    E.draw();
  };
  A.simAdvance = () => { E.sim.idx++; E.sim.v++; E.draw(); };
  A.simFinish = () => { E.sim.done = true; E.sim.v++; E.draw(); };
  A.simReset = () => {
    E.sim.disp.play = 'none'; E.sim.disp.wf = 'none'; E.sim.disp.pick = 'block';
    E.sim.cardsV++;
    E.draw();
  };

  /* ── the workflow ── */
  A.save = () => {
    const W = E.wf;
    if (!W.active) return;
    try {
      const caseIdx = data().indexOf(W.active);
      const payload = { city: null, caseIdx, step: W.step, maxStep: W.max };
      if (typeof W.active.getState === 'function') payload.caseState = W.active.getState();
      if (W.active._mh) payload.mh = W.active._mh;
      if (W.active._decisions && W.active._decisions.length) payload.decisions = W.active._decisions;
      localStorage.setItem(WF_STATE_KEY, JSON.stringify(payload));
    } catch (e) { /* */ }
  };
  const clearState = () => { try { localStorage.removeItem(WF_STATE_KEY); } catch (e) { /* */ } };
  A.wfStart = (sc, restoreStep, saved) => {
    const W = E.wf;
    W.step = typeof restoreStep === 'number' && restoreStep > 0 ? restoreStep : 0;
    W.active = sc || null;
    W.labels = sc.wfLabels; W.steps = sc.wfSteps;
    W.step = Math.max(0, Math.min(W.step, W.steps.length - 1));
    W.max = saved && typeof saved.maxStep === 'number' ? Math.max(W.step, Math.min(saved.maxStep, W.steps.length - 1)) : W.step;
    sc._decisions = saved && Array.isArray(saved.decisions) ? saved.decisions : [];
    sc._mh = (saved && saved.mh) || {};
    sc._mhFor = sc._decisions;
    if (!saved && !restoreStep && typeof sc.onReset === 'function') { try { sc.onReset(); } catch (e) { /* */ } }
    E.sim.disp.pick = 'none'; E.sim.disp.play = 'none'; E.sim.disp.wf = 'block';
    E.fab.made = true; E.fab.shown = true;
    A.wfRender();
  };
  A.wfRender = () => {
    E.wf.v++;
    E.draw();
    A.save();
  };
  A.wfNext = () => { const W = E.wf; if (W.step < W.labels.length - 1) { W.step++; A.wfRender(); } };
  A.wfPrev = () => { const W = E.wf; if (W.step > 0) { W.step--; A.wfRender(); } };
  A.wfRestartCase = () => {
    if (!window.confirm('Are you sure you want to reset this case to the beginning? All your entered answers and progress will be cleared.')) return;
    const W = E.wf;
    W.step = 0; W.max = 0;
    clearState();
    if (W.active) {
      W.active._decisions = []; W.active._mh = {}; W.active._mhFor = null;
      if (typeof W.active.onReset === 'function') { try { W.active.onReset(); } catch (e) { /* */ } }
    }
    A.wfRender();
    if (E.resume) E.resume.restarted();
    setTimeout(() => {
      const top = document.querySelector('.mh-top') || document.getElementById('sim-workflow');
      if (top) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };
  A.wfRestart = () => A.wfRestartCase();
  A.wfReset = () => {
    const end = !!E.wf.steps && E.wf.step >= E.wf.steps.length - 1;
    clearState();
    const W = E.wf;
    if (W.active && typeof W.active.onReset === 'function') { try { W.active.onReset(); } catch (e) { /* */ } }
    W.active = null;
    E.sim.disp.wf = 'none'; E.sim.disp.pick = 'block';
    E.sim.cardsV++;
    if (E.fab.made) { E.fab.shown = false; E.fab.hintHidden = true; }
    W.max = 0;
    document.body.classList.remove('wf-modal-open');   /* wfCloseDoc */
    E.hintOpen = false;   /* wfCloseHintPanel */
    E.draw();
    if (E.resume) E.resume.reset(end);
  };

  /* ── notepad ── */
  A.toggleNotes = () => {
    if (E.notes.made && E.notes.open) { E.notes.open = false; E.draw(); return; }
    if (!E.notes.made) E.layerOrder.push('notes');
    E.notes.made = true; E.notes.open = true; E.notes.v = (E.notes.v || 0) + 1;
    E.draw();
  };
  A.closeNotes = () => { E.notes.open = false; E.draw(); };

  /* ── Deadline Quiz ── */
  const Q = () => E.quiz;
  const quizData = () => C.quiz || [];
  const quizStop = () => { clearInterval(Q().timer); Q().active = false; };
  A.quizReset = () => {
    quizStop();
    Q().disp = 'intro';
    Q().count = quizData().length + ' Questions';
  };
  A.quizStart = () => {
    const q = Q();
    q.idx = 0; q.score = 0; q.sec = 0; q.active = true;
    q.disp = 'play';
    clearInterval(q.timer);
    q.timer = setInterval(() => {
      if (!q.active) return;
      q.sec++;
      q.time = Math.floor(q.sec / 60) + ':' + String(q.sec % 60).padStart(2, '0');
      E.draw();
    }, 1000);
    q.v++;
    E.draw();
  };
  A.quizAdvance = () => { Q().idx++; Q().v++; E.draw(); };
  A.quizFinish = () => {
    quizStop();
    const q = Q();
    q.disp = 'done'; q.done++;
    scProgress(role(), 'quiz', q.score);
    E.draw();
  };

  /* ── Prompt Practice ── */
  A.initPromptPlayground = () => {
    const P = E.prompt;
    P.made = true; P.listV++; P.query = null;
    A.selectPrompt(0, true);
  };
  A.selectPrompt = (idx, quiet) => {
    const P = E.prompt;
    P.idx = idx; P.detailV++;
    if (!quiet) E.draw();
    const list = C.prompts || [];
    const key = 'sc_' + role() + '_prompt_viewed';
    let viewed = [];
    try { viewed = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { viewed = []; }
    if (!viewed.includes(idx)) {
      viewed.push(idx);
      localStorage.setItem(key, JSON.stringify(viewed));
      scProgress(role(), 'prompt', Math.min(viewed.length, list.length));
    }
  };
  A.filterPrompts = (q) => { E.prompt.query = q.toLowerCase(); E.draw(); };

  return A;
}

/* ══════════════ the shell ══════════════ */
export function RoleShell({ E, A, children, after = null }) {
  const S = E.shell, C = E.cfg;
  const aside = useRef(null), hover = useRef(null);
  const enter = () => { clearTimeout(hover.current); if (!S.pinned && window.innerWidth > 860) { S.expanded = true; E.draw(); } };
  const leave = () => {
    clearTimeout(hover.current);
    if (!S.pinned && window.innerWidth > 860) hover.current = setTimeout(() => { S.expanded = false; E.draw(); }, 200);
  };
  useEffect(() => {
    const onResize = () => { if (window.innerWidth <= 860 && !S.pinned && S.expanded) { S.expanded = false; E.draw(); } };
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); clearTimeout(hover.current); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const pin = (e) => {
    e.stopPropagation();
    S.pinned = !S.pinned;
    try { localStorage.setItem('sc_role_sidebar_pinned', S.pinned ? '1' : '0'); } catch (err) { /* */ }
    if (S.pinned) S.expanded = true;
    else { let over = false; try { over = aside.current.matches(':hover'); } catch (err) { /* */ } if (!over) S.expanded = false; }
    E.draw();
  };
  const secs = E.secs;
  return (
    <div className="rs">
      <aside className={cx('rs-side', S.expanded && 'expanded', S.pinned && 'pinned')} id="rsSide" ref={aside} onMouseEnter={enter} onMouseLeave={leave}>
        <div className="rs-side-hd">
          <div className="rs-side-hd-text"><div className="kick">Role training</div><div className="nm">{C.roleName}</div></div>
          <button type="button" className={cx('rs-toggle-btn', S.pinned && 'pinned')} id="rsToggleBtn" title={S.pinned ? 'Unpin sidebar' : 'Pin sidebar open'} aria-label={S.pinned ? 'Unpin sidebar' : 'Pin sidebar open'} onClick={pin}>
            {S.pinned
              ? <svg className="rs-toggle-icon rs-pin-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="17" x2="12" y2="22"></line><path d="M5 17h14v-2l-3-3V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v7l-3 3v2z"></path></svg>
              : <svg className="rs-toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="11 17 6 12 11 7"></polyline><polyline points="18 17 13 12 18 7"></polyline></svg>}
          </button>
        </div>
        <nav className="rs-nav" id="rsNav">
          <button data-sec="home" title="Overview" aria-label="Overview" className={S.nav === 'home' ? 'on' : undefined} onClick={() => A.navClick('home')}><RsSvg d={ICONS.home} /><span>Overview</span></button>
          {secs.map((s) => (
            <button key={s.id} data-sec={s.id} title={s.name} aria-label={s.name} className={S.nav === s.id ? 'on' : undefined} onClick={() => A.show(s.id, s.href)}>
              <RsSvg d={iconFor(s.href ? null : s.id, s.name)} /><span>{s.name}</span>
            </button>
          ))}
        </nav>
        <div className="rs-side-ft">
          <a href="../index.html#roles" title="All roles"><span className="rs-back-arr">&larr;</span> <span className="rs-back-txt">All roles</span></a>
        </div>
      </aside>
      <div className={cx('rs-main', S.framed && 'framed')} id="rsMain" ref={(el) => { E.refs.main = el; }}>
        <div className="rs-home" id="rsHome" style={S.homeHidden ? { display: 'none' } : undefined}>
          <h1>{C.roleName}</h1>
          {C.roleDesc ? <p className="lead">{C.roleDesc}</p> : null}
          <div className="rs-cards">
            {secs.map((s) => (
              <button key={s.id} className="rs-card" onClick={() => A.show(s.id, s.href)}>
                <span className="nm" dangerouslySetInnerHTML={H(s.name)} /><span className="ds" dangerouslySetInnerHTML={H(s.desc)} /><span className="go">Open &rarr;</span>
              </button>
            ))}
          </div>
        </div>
        {children}
        {S.frame !== null ? <iframe className={cx('rs-frame', S.frameOpen && 'open')} title="Section" src={S.frame} /> : null}
      </div>
      {after}
    </div>
  );
}

/* the sections as role-shell.js read them: an external card becomes ext<i> */
export function shellSections(list) {
  return list.map((s, i) => (s.href ? { ...s, id: 'ext' + i } : s));
}

/* ══════════════ the page's mount: shell first, then the hub, then the case's own listeners ══════════════ */
export function useRoleMount(E, A) {
  useLayoutEffect(() => {
    /* role-shell.js build(): it ran before the page showed */
    document.body.classList.add('rshell');
    return () => {
      ['rshell', 'hub-on', 'hub-away', 'wf-modal-open'].forEach((c) => document.body.classList.remove(c));
      document.documentElement.classList.remove('hub-on');
      clearInterval(E.quiz.timer);
    };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    /* workflow.js: save the open case after anything inside it changes */
    const save = (event) => {
      const t = event.target;
      const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
      if (path.some((n) => n.matches && n.matches(SAVE_SEL)) || (t && t.closest && t.closest(SAVE_SEL))) A.save();
    };
    const types = ['input', 'change', 'click', 'drop'];
    types.forEach((t) => document.addEventListener(t, save));
    const vis = () => { if (document.visibilityState === 'hidden') A.save(); };
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('pagehide', A.save);
    /* role-hub.js start(): a moment after the page is up */
    let t1 = null, t2 = null;
    if (E.cfg.hub) {
      t1 = setTimeout(() => {
        E.hub.started = true;
        E.draw();
        t2 = setTimeout(() => { if (anyPanelOpen()) return; A.hubOn(); }, 0);
      }, 0);
    }
    return () => {
      types.forEach((t) => document.removeEventListener(t, save));
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('pagehide', A.save);
      clearTimeout(t1); clearTimeout(t2);
    };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
}
const anyPanelOpen = () => !!document.querySelector('.lc-panel.open, .rd-resources-panel.open, iframe.rs-frame.open');

/* what sim-resume.js asked of workflow.js */
export function resumeHooks(E, A) {
  return {
    active: () => E.wf.active,
    save: A.save,
    atLastStep: () => !!E.wf.steps && E.wf.step >= E.wf.steps.length - 1,
    simOpen: () => !!document.querySelector('#panel-sim.open'),
    describe: (st) => {
      const sc = (E.cfg.sim || [])[st.caseIdx];
      const decode = (h) => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent; };
      const total = sc ? (sc.stepCount || (sc.wfSteps || []).length || (sc.wfLabels || []).length) : 0;
      const label = sc && sc.wfLabels ? decode(sc.wfLabels[st.step || 0]) : '';
      return { title: sc && sc.title ? decode(sc.title) : 'Your case', step: 'Step ' + ((st.step || 0) + 1) + (total ? ' of ' + total : '') + (label ? ': ' + label : '') };
    },
    /* wfRestoreSession: after "Continue the case" reloaded the page */
    restore: () => {
      if (!reloaded()) { try { localStorage.removeItem('sc_active_panel'); localStorage.removeItem(WF_STATE_KEY); } catch (e) { /* */ } return; }
      const panel = localStorage.getItem('sc_active_panel');
      if (panel === 'sim') {
        let st = null; try { st = JSON.parse(localStorage.getItem(WF_STATE_KEY)); } catch (e) { /* */ }
        const sc = st && (E.cfg.sim || [])[typeof st.caseIdx === 'number' && st.caseIdx >= 0 ? st.caseIdx : 0];
        if (sc) {
          E.shell.open.add('sim');
          document.body.style.overflow = 'hidden';
          A.wfStart(sc, st.step || 0, st);
          return;
        }
        A.openPanel('sim');
      } else if (panel && document.getElementById('panel-' + panel)) {
        A.openPanel(panel);
      }
    }
  };
}

/* ══════════════ Case Simulator panel ══════════════ */
const DEFAULT_SPECS = [
  { label: 'Workflow', value: null },
  { label: 'Role', value: 'Transaction Coordinator' },
  { label: 'Milestone', value: 'Executed Contract &rarr; Close' },
  { label: 'Scope', value: 'Real Client Emails &amp; Forms' }
];
function SimCard({ sc, A }) {
  const isWF = sc.type === 'workflow';
  if (!isWF) {
    return (
      <div className="lc-sc-card" onClick={() => A.simStart(sc)}>
        <div className="lc-sc-tag">{sc.tag}</div>{'\n'}
        <h4>{sc.title}</h4>{'\n'}
        <p>{sc.desc}</p>{'\n'}
        <span className="lc-sc-steps-badge">{sc.steps.length} decisions</span>
      </div>
    );
  }
  const hasCover = !!sc.cover;
  const specs = sc.specs || DEFAULT_SPECS.map((s) => (s.value === null ? { ...s, value: (sc.stepCount || 8) + ' Steps End-to-End' } : s));
  const topbar = (
    <div className="wf-card-topbar">{' '}
      <span className="lc-sc-tag">{sc.tag}</span>{' '}
      <span className="wf-card-steps-pill">{sc.stepCount || 10} Progressive Phases</span>{' '}
    </div>
  );
  return (
    <div className={'lc-sc-card lc-sc-card-wf st-null' + (hasCover ? ' has-cover' : '')}>
      {hasCover ? <div className="wf-card-photo" style={{ backgroundImage: "url('" + sc.cover + "')" }}>{topbar}</div> : topbar}{' '}
      <div className="wf-card-main-content">{' '}
        <div className="wf-card-property-header">{' '}
          <h3 className="wf-card-title">{sc.title}</h3>{' '}
          <div className="wf-card-subtitle" dangerouslySetInnerHTML={H(sc.subtitle || 'Real-World Client File &middot; Active Escrow')} />{' '}
        </div>{' '}
        <p className="wf-card-desc">{sc.desc}</p>{' '}
        <div className="wf-card-specs-grid">{' '}
          {specs.map((s, i) => (
            <div key={i} className="wf-card-spec-item">{' '}
              <span className="wf-spec-label">{s.label}</span>{' '}
              <span className="wf-spec-value" dangerouslySetInnerHTML={H(s.value)} />{' '}
            </div>
          ))}{' '}
        </div>{' '}
        <div className="wf-card-footer">{' '}
          <button type="button" className="wf-card-cta-btn" onClick={() => A.simStart(sc)}>{' '}
            <span>Start the simulation</span>{' '}
            <span className="wf-cta-arr">&rarr;</span>{' '}
          </button>{' '}
          <div className="wf-card-guarantee">{' '}
            <span className="wf-guarantee-icon">&#10004;</span>{' '}
            <span dangerouslySetInnerHTML={H(sc.guarantee || 'Authentic client emails, Zipforms drafting &amp; escrow audit trail')} />{' '}
          </div>{' '}
        </div>{' '}
      </div>{' '}
    </div>
  );
}

/* one decision of a decision scenario (simRender / simPick) */
function SimStep({ E, A }) {
  const sc = E.sim.sc, step = sc.steps[E.sim.idx], n = sc.steps.length;
  const [picked, setPicked] = useState(null);
  const pick = (i) => {
    if (picked !== null) return;
    if (step.choices[i].ok) E.sim.right++;
    setPicked(i);
    E.draw();
  };
  const ok = picked !== null && step.choices[picked].ok;
  return (
    <>
      <h3>{step.q}</h3>
      {step.choices.map((ch, i) => (
        <button key={i} className={cx('lc-choice', picked !== null && ch.ok && 'correct', picked === i && !ch.ok && 'wrong')} disabled={picked !== null} onClick={() => pick(i)}>{ch.t}</button>
      ))}
      <div className={picked !== null ? 'lc-fb show ' + (ok ? 'good' : 'bad') : 'lc-fb'} id="sim-fb">{picked !== null ? <><strong>{ok ? 'Right call.' : 'Not the best call.'}</strong> {step.fb}</> : null}</div>
      <div id="sim-nxt">{picked === null ? null : E.sim.idx < n - 1
        ? <button className="lc-next-btn" onClick={A.simAdvance}>Next decision &rarr;</button>
        : <button className="lc-next-btn gold" onClick={A.simFinish}>See results &rarr;</button>}</div>
    </>
  );
}
function SimResult({ E, A }) {
  const sc = E.sim.sc, n = sc.steps.length, pct = Math.round(E.sim.right / n * 100);
  const msg = pct >= 80 ? 'Excellent, you handled this like a seasoned professional.' : pct >= 50 ? 'Solid. Review the feedback on the ones you missed.' : 'Keep practicing. Revisit the playbook and try again.';
  return (
    <div className="lc-result">
      <div className="lc-result-pct">{pct}%</div>
      <p><strong>{E.sim.right} of {n}</strong> right calls.</p>
      <p>{msg}</p>
      <div className="lc-result-actions">
        <button className="lc-result-btn primary" onClick={() => A.simStart(sc)}>Replay</button>{' '}
        <button className="lc-result-btn outline" onClick={A.simReset}>Back to scenarios</button>
      </div>
    </div>
  );
}

export function SimPanel({ E, A, title, intro, pickStyle = { fontSize: '14px', color: 'var(--v-muted)', margin: '0 0 20px' } }) {
  const D = E.sim.disp, W = E.wf, sc = E.sim.sc;
  const Step = W.active ? W.steps[W.step] : null;
  const n = sc && sc.steps ? sc.steps.length : 0;
  return (
    <div className={cx('lc-panel', A.isOpen('sim') && 'open')} id="panel-sim">
      <div className="lc-panel-header">
        <button className="lc-panel-back" onClick={A.simPanelBack}>Back</button>
        <span className="lc-panel-title">{title}</span>
      </div>
      <div className="lc-panel-body">
        <div className="lc-state-bar" id="sim-state-bar" style={{ display: 'none' }}></div>
        <div id="sim-pick" style={D.pick ? { display: D.pick } : undefined}>
          <p style={pickStyle}>{intro}</p>
          <div className="lc-sc-grid" id="sim-cards" key={E.sim.cardsV}>{E.sim.cardsV ? (E.cfg.sim || []).map((s, i) => <SimCard key={i} sc={s} A={A} />) : null}</div>
        </div>
        <div id="sim-play" className="lc-play" style={D.play ? { display: D.play } : undefined}>
          <div className="lc-progress-track"><div className="lc-progress-fill" id="sim-prog" style={sc && sc.steps ? { width: (E.sim.done ? 100 : E.sim.idx / n * 100) + '%' } : undefined}></div></div>
          <div className="lc-scorebar">
            <span className="lc-chip" id="sim-step-chip">{sc && sc.steps ? 'Step ' + (E.sim.idx + 1) + ' of ' + n : null}</span>
            <span className="lc-chip" id="sim-score-chip">{sc && sc.steps ? 'Correct: ' + E.sim.right + '/' + n : null}</span>
          </div>
          <div id="sim-head">{sc && sc.steps ? <div className="lc-callout-info" style={{ marginBottom: '20px' }}>{' '}<strong>{sc.tag}:</strong> {sc.desc}{' '}</div> : null}</div>
          <div className="lc-scenario-box" id="sim-body" key={E.sim.v}>{sc && sc.steps ? (E.sim.done ? <SimResult E={E} A={A} /> : <SimStep E={E} A={A} />) : null}</div>
        </div>
        <div id="sim-workflow" style={{ display: D.wf }}>
          <div className="lc-progress-track"><div className="lc-progress-fill" id="wf-prog" style={W.labels ? { width: ((W.step + 1) / W.labels.length * 100) + '%' } : undefined}></div></div>
          <div className="lc-scorebar">
            <span className="lc-chip" id="wf-step-chip">{W.labels ? 'Step ' + (W.step + 1) + ' of ' + W.labels.length : null}</span>
            <span className="lc-chip" id="wf-label-chip">{W.labels ? W.labels[W.step] : null}</span>
          </div>
          <div id="wf-body" key={W.v}>{Step ? <Step E={E} A={A} /> : null}</div>
        </div>
      </div>
    </div>
  );
}

/* ── the pieces a workflow step is made of (workflow.js wfNav, wfField, wfDecision, …) ── */
export function WfNav({ A, prev }) {
  return (
    <div className="wf-nav">{' '}
      {prev ? <><button className="wf-nav-btn outline" onClick={A.wfPrev}>&larr; Previous</button>{' '}</> : null}
      <button className="wf-nav-btn primary" onClick={A.wfNext}>Continue &rarr;</button>{' '}
    </div>
  );
}
export function WfField({ id, label, type = 'text', placeholder = '', val = '', ro = false }) {
  return (
    <div className="wf-field">{' '}
      <label htmlFor={id} dangerouslySetInnerHTML={H(label)} />{' '}
      <input type={type || 'text'} id={id} placeholder={placeholder || ''} defaultValue={val || undefined} readOnly={ro || undefined} />{' '}
    </div>
  );
}
/* an embedded decision: a wrong pick can be tried again; only the first pick counts for the score */
export function WfDecision({ E, id, q, choices, fb }) {
  const [st, set] = useState({ wrong: [], answered: false, tried: false, first: true });
  const pick = (i) => {
    if (st.answered) return;
    const ok = choices[i].ok;
    const firstTry = !st.tried;
    if (firstTry && E.wf.active) { E.wf.active._decisions = E.wf.active._decisions || []; E.wf.active._decisions.push({ correct: ok }); }
    if (!ok) { set({ ...st, wrong: st.wrong.concat(i), tried: true, last: 'bad' }); return; }
    set({ ...st, answered: true, tried: true, first: firstTry, last: 'good' });
  };
  return (
    <div id={id} data-choices={JSON.stringify(choices)} data-fb={fb} data-tried={st.tried ? '1' : undefined} data-answered={st.answered ? '1' : undefined}>
      <div className="lc-scenario-box"><h3>{q}</h3>
        {choices.map((ch, i) => (
          <button key={i} className={cx('lc-choice', st.wrong.includes(i) && 'wrong', st.answered && ch.ok && 'correct')} disabled={st.answered || st.wrong.includes(i)} onClick={() => pick(i)}>{ch.t}</button>
        ))}
        <div className={st.last ? 'lc-fb show ' + st.last : 'lc-fb'} id={id + '-fb'}>
          {st.last === 'bad' ? <><strong>Not quite.</strong> Take another look and try a different answer.</> : null}
          {st.last === 'good' ? <><strong>{st.first ? 'Right call.' : 'Got it on a second try.'}</strong> {fb}</> : null}
        </div>
      </div>
    </div>
  );
}
/* the run's score, written once each time the last step is drawn (wfRenderFinalScore) */
export function WfFinalScore({ E, id, role, stateKey, total: totalStates }) {
  const [res] = useState(() => {
    const decisions = (E.wf.active && E.wf.active._decisions) || [];
    const total = decisions.length, correct = decisions.filter((d) => d.correct).length;
    const pct = total > 0 ? Math.round(correct / total * 100) : 100;
    scMarkSimDone(role, stateKey, totalStates);
    return { total, correct, pct };
  });
  const { total, correct, pct } = res;
  const band = total === 0 ? 'No graded decision points in this run.'
    : pct >= 80 ? 'Excellent decision-making on this file.'
      : pct >= 50 ? 'Solid work. Review the feedback on any decisions you missed.'
        : 'Worth revisiting the decision points before your next file.';
  return (
    <div id={id}>
      {total > 0
        ? <div className="wf-eval-badge">{' '}<div className="wf-eval-pct">{pct}%</div>{' '}<div className="wf-eval-detail"><strong>{correct} of {total}</strong> decision points correct<br />{band}</div>{' '}</div>
        : <div className="wf-eval-badge wf-eval-badge-neutral">{' '}<div className="wf-eval-detail">{band}</div>{' '}</div>}
    </div>
  );
}
/* a case email the associate writes and sends for grading (SCApp.submitEmailStep /
   renderEmailStepStatus): once sent it shows read-only with its status */
export function EmailStep({ id, role, scenario, prompt, placeholder, maxScore = 5, minLen = 25 }) {
  const [sub, setSub] = useState(() => emailStepStatus(role, scenario));
  const [short, setShort] = useState(false);
  const ta = useRef(null);
  useLayoutEffect(() => { if (sub && ta.current) { ta.current.value = sub.text; } }, [sub]);
  const send = () => {
    const me = currentUser();
    if (!me) { window.location.href = loginUrl(pagePath(window.location.pathname)); return; }
    const text = (ta.current.value || '').trim();
    if (text.length < minLen) { setShort(true); return; }
    submitEmail({ userId: me.id, role, scenarioId: scenario, scenarioPrompt: prompt, text, maxScore });
    setSub(emailStepStatus(role, scenario));
  };
  return (
    <>
      <textarea id={id} data-role={role} data-scenario={scenario} placeholder={placeholder} readOnly={sub ? true : undefined} ref={ta}></textarea>
      <div style={{ marginTop: '10px' }}><button className="btn sm" id={id + '-btn'} style={sub ? { display: 'none' } : undefined} onClick={send}>Submit for grading</button></div>
      <div id={id + '-status'} className="small" style={{ marginTop: '6px' }}>
        {sub
          ? (sub.status === 'graded'
            ? <><span className="graded-tag">Graded {sub.score}/{sub.maxScore}</span>{sub.feedback ? <p className="small" style={{ marginTop: '6px' }}>{sub.feedback}</p> : null}</>
            : <span className="badge state">Submitted, waiting for your supervisor to grade</span>)
          : (short ? <span style={{ color: 'var(--bad)', fontWeight: 700, fontSize: '13px' }}>Write a more complete email before submitting.</span> : null)}
      </div>
    </>
  );
}

/* ── the floating buttons and the notepad, appended to body the first time a case starts ── */
export function WfLayers({ E, A }) {
  const F = E.fab, N = E.notes;
  return (
    <>
      {F.made ? (
        <div id="wf-fab-stack" className="wf-fab-stack" style={{ display: F.shown ? 'flex' : 'none' }}>
          <button type="button" id="wf-hint-fab" className="wf-hint-fab" aria-label="Ask for a hint" title="Ask for a hint" style={F.hintHidden ? { display: 'none' } : undefined} onClick={() => { /* no hints on these cases: the panel it opens stays empty */ if (!E.hintPanel) E.layerOrder.push('hint'); E.hintPanel = true; E.hintOpen = !E.hintOpen; E.draw(); }}>
            <span className="wf-fab-icon"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18h6"></path><path d="M10 22h4"></path><path d="M12 2a7 7 0 0 0-4 12.74V17h8v-2.26A7 7 0 0 0 12 2z"></path></svg></span><span className="wf-hint-fab-label">Ask for a hint</span>
          </button>
          <button type="button" id="wf-notes-fab" className="wf-fab-btn wf-fab-notes" aria-label="Notepad" title="Notepad" onClick={A.toggleNotes}>
            <span className="wf-fab-icon"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg></span><span className="wf-hint-fab-label">Notepad</span>
          </button>
          <button type="button" id="wf-reset-fab" className="wf-fab-btn wf-fab-reset" aria-label="Reset case" title="Reset case to the beginning" onClick={A.wfRestartCase}>
            <span className="wf-fab-icon">&#8635;</span><span className="wf-hint-fab-label">Reset case</span>
          </button>
          <button type="button" id="wf-exit-fab" className="wf-fab-btn wf-fab-exit" aria-label="Exit to scenarios" title="Exit to scenarios" onClick={A.wfReset}>
            <span className="wf-fab-icon"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg></span><span className="wf-hint-fab-label">Exit to scenarios</span>
          </button>
        </div>
      ) : null}
      {E.layerOrder.map((k) => (k === 'notes' && N.made ? <NotesPanel key="notes" E={E} A={A} /> : k === 'hint' && E.hintPanel ? <div key="hint" id="wf-hint-panel" className={cx('wf-hint-panel', E.hintOpen && 'open')}></div> : null))}
    </>
  );
}
function NotesPanel({ E, A }) {
  const ta = useRef(null);
  /* opening it reads the saved notes again */
  useLayoutEffect(() => { if (E.notes.open && ta.current) { try { ta.current.value = localStorage.getItem('sc_tc_ca_notepad') || ''; } catch (e) { /* */ } } }, [E.notes.v]);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div id="wf-notes-panel" className={cx('wf-notes-panel', E.notes.open && 'open')}>
      <div className="wf-notes-panel-header">
        <div className="wf-notes-panel-title">&#128221; My Notes</div>
        <button type="button" className="wf-notes-panel-close" aria-label="Close" onClick={A.closeNotes}>&times;</button>
      </div>
      <textarea id="wf-notes-textarea" className="wf-notes-textarea" placeholder="Take notes here &mdash; you'll need these details in later steps..." ref={ta}
        onInput={(e) => { try { localStorage.setItem('sc_tc_ca_notepad', e.target.value); } catch (err) { /* */ } }}></textarea>
    </div>
  );
}

/* ══════════════ Prompt Practice panel ══════════════ */
function PromptDetail({ E, prompt }) {
  const out = useRef(null);
  const [copied, setCopied] = useState(false);
  const preview = () => {
    let text = prompt.template;
    prompt.vars.forEach((v) => {
      const input = document.getElementById('var-' + v.id);
      text = text.split('[' + v.id + ']').join(input ? input.value : v.default);
    });
    if (out.current) out.current.value = text;
  };
  useLayoutEffect(preview, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => clearTimeout(E.copyTimer), []);   // eslint-disable-line react-hooks/exhaustive-deps
  const copy = () => {
    const t = out.current;
    t.select();
    try { document.execCommand('copy'); } catch (e) { /* */ }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).catch(() => {});
    setCopied(true);
    clearTimeout(E.copyTimer);
    E.copyTimer = setTimeout(() => setCopied(false), 1500);
  };
  return (
    <>
      <div className="prompt-detail-header">{' '}
        <span className="prompt-detail-badge">{prompt.badge}</span>{' '}
        <h3 className="prompt-detail-title">{prompt.title}</h3>{' '}
        <p className="prompt-detail-desc">{prompt.desc}</p>{' '}
      </div>{' '}
      <div>{' '}
        <h4 className="prompt-section-title">1. Customize Parameters</h4>{' '}
        <div className={'prompt-vars-grid ' + (prompt.vars.length === 1 ? 'single-col' : '')}>
          {prompt.vars.map((v) => (v.type === 'textarea'
            ? <div key={v.id} className="prompt-var-field full-width"><label htmlFor={'var-' + v.id}>{v.label}</label><textarea id={'var-' + v.id} rows="3" defaultValue={v.default} onInput={preview}></textarea></div>
            : <div key={v.id} className="prompt-var-field"><label htmlFor={'var-' + v.id}>{v.label}</label><input type="text" id={'var-' + v.id} defaultValue={v.default} onInput={preview} /></div>))}
        </div>{' '}
      </div>{' '}
      <div>{' '}
        <h4 className="prompt-section-title">2. Live Prompt Preview</h4>{' '}
        <div className="prompt-preview-container">{' '}
          <div className="prompt-preview-header"><span className="prompt-preview-title">Template Output</span></div>{' '}
          <textarea id="prompt-preview-text" className="prompt-preview-text" readOnly ref={out}></textarea>{' '}
        </div>{' '}
      </div>{' '}
      <div className="prompt-playground-actions">{' '}
        <button className={cx('prompt-btn-copy', copied && 'copied')} id="prompt-btn-copy" onClick={copy}>
          {copied ? 'Copied!' : <>{' '}<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '2px' }}><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>{' '}Copy Prompt{' '}</>}
        </button>{' '}
      </div>{' '}
      <div className="prompt-tip-box">{' '}
        <div className="prompt-tip-icon">&#128161;</div>{' '}
        <div className="prompt-tip-content"><h5>Why this works</h5><p>{prompt.tip}</p></div>{' '}
      </div>
    </>
  );
}

export function PromptPanel({ E, A, title, info }) {
  const P = E.prompt, list = E.cfg.prompts || [];
  const q = P.query;
  const shown = (p) => q === null || (p.title + ' ' + p.desc + ' ' + p.badge).toLowerCase().includes(q);
  let last = null;
  const items = [];
  if (P.made) {
    list.forEach((p, i) => {
      if (p.category !== last) {
        const cat = p.category;
        const any = list.some((x) => x.category === cat && shown(x));
        items.push(<div key={'c' + i} className="prompt-category-label" style={q !== null && !any ? { display: 'none' } : undefined}>{cat}</div>);
        last = cat;
      }
      const search = (p.title + ' ' + p.desc + ' ' + p.badge).toLowerCase();
      items.push(
        <button key={i} className={cx('prompt-item-card', i === P.idx && 'active')} data-index={i} data-cat={p.category} data-title={search}
          style={q !== null ? { display: shown(p) ? 'block' : 'none' } : undefined} onClick={() => A.selectPrompt(i)}>
          {' '}<div className="prompt-card-top"><span className="prompt-card-badge">{p.badge}</span><span className="prompt-card-num">#{i + 1}</span></div>{' '}
          <h4 className="prompt-card-title">{p.title}</h4>{' '}
        </button>
      );
    });
  }
  return (
    <div className={cx('lc-panel', A.isOpen('prompt') && 'open')} id="panel-prompt">
      <div className="lc-panel-header">
        <button className="lc-panel-back" onClick={() => A.closePanel('prompt')}>Back</button>
        <span className="lc-panel-title">{title}</span>
      </div>
      <div className="lc-panel-body" style={{ maxWidth: '1080px', margin: '0 auto', padding: '24px 20px 80px' }}>
        <div className="lc-callout-info" style={{ marginBottom: '24px' }}>
          <strong>Prompt Practice Playground:</strong> {info}
        </div>
        <div className="prompt-layout">
          <div className="prompt-sidebar">
            <div className="prompt-search-wrap">
              <span className="prompt-search-icon">&#128269;</span>
              <input type="text" id="prompt-search" className="prompt-search-input" placeholder="Search prompts..." onInput={(e) => A.filterPrompts(e.target.value)} />
            </div>
            <div className="prompt-list-scroll" id="prompt-list-scroll" key={P.listV}>{items}</div>
          </div>
          <div className="prompt-detail-panel" id="prompt-detail-view" key={'d' + P.detailV}>{P.made && list[P.idx] ? <PromptDetail E={E} prompt={list[P.idx]} /> : null}</div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════ Deadline Quiz panel ══════════════ */
function QuizQuestion({ E, A }) {
  const data = E.cfg.quiz || [], q = E.quiz, item = data[q.idx];
  const [picked, setPicked] = useState(null);
  const pick = (i) => {
    if (picked !== null) return;
    if (i === item.c) q.score++;
    setPicked(i);
    E.draw();
  };
  const ok = picked === item.c;
  return (
    <>
      <h3>{item.q}</h3>
      {item.a.map((opt, i) => (
        <button key={i} className={cx('lc-choice', picked !== null && i === item.c && 'correct', picked === i && i !== item.c && 'wrong')} disabled={picked !== null} onClick={() => pick(i)}>{opt}</button>
      ))}
      <div className={picked !== null ? 'lc-fb show ' + (ok ? 'good' : 'bad') : 'lc-fb'} id="quiz-fb">{picked === null ? null : ok ? <strong>Correct.</strong> : <><strong>Correct answer:</strong> {item.a[item.c]}</>}</div>
      <div id="quiz-nxt">{picked === null ? null : q.idx < data.length - 1
        ? <button className="lc-next-btn" onClick={A.quizAdvance}>Next &rarr;</button>
        : <button className="lc-next-btn gold" onClick={A.quizFinish}>See results &rarr;</button>}</div>
    </>
  );
}
function QuizDone({ E, A }) {
  const data = E.cfg.quiz || [], q = E.quiz;
  const [r] = useState(() => {
    const pct = Math.round(q.score / data.length * 100);
    return { pct, score: q.score, time: Math.floor(q.sec / 60) + ':' + String(q.sec % 60).padStart(2, '0'), band: pct >= 87 ? 'Pro-level knowledge.' : pct >= 67 ? 'Solid associate.' : 'Keep studying.' };
  });
  return (
    <div className="lc-result">{' '}
      <div className="lc-result-pct">{r.pct}%</div>{' '}
      <p><strong>{r.score} / {data.length}</strong> correct in <strong>{r.time}</strong></p>{' '}
      <p style={{ fontSize: '13px', color: 'var(--v-muted)' }}>{r.band}</p>{' '}
      <div className="lc-result-actions">{' '}
        <button className="lc-result-btn primary" onClick={A.quizStart}>Retake quiz</button>{' '}
        <button className="lc-result-btn outline" onClick={() => A.closePanel('quiz')}>Back to dashboard</button>{' '}
      </div>{' '}
    </div>
  );
}
export function QuizPanel({ E, A, title, heading, text, study }) {
  const q = E.quiz, data = E.cfg.quiz || [];
  const show = (part) => (q.disp === null ? undefined : { display: q.disp === part ? 'block' : 'none' });
  const playing = q.v > 0;
  return (
    <div className={cx('lc-panel', A.isOpen('quiz') && 'open')} id="panel-quiz">
      <div className="lc-panel-header">
        <button className="lc-panel-back" onClick={() => A.closePanel('quiz')}>Back</button>
        <span className="lc-panel-title">{title}</span>
      </div>
      <div className="lc-panel-body">
        <div id="quiz-intro" className="lc-quiz-intro" style={show('intro')}>
          <div className="lc-quiz-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="13" r="8" stroke="#fff" strokeWidth="1.8" /><path d="M12 9v4l2.5 2.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /><path d="M9.5 2.5h5M12 2.5v2.2" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" /></svg></div>
          <h2>{heading}</h2>
          <p>{text}</p>
          <div className="lc-quiz-meta"><span id="quiz-meta-count">{q.count}</span><span>Timed</span></div>
          <p className="lc-quiz-study">Need to review first? <a href={study} style={{ color: 'var(--v-cyan-d)', fontWeight: 700 }}>Open the Study Guide &rarr;</a></p>
          <button className="lc-quiz-start-btn" onClick={A.quizStart}>Start the clock &rarr;</button>
        </div>
        <div id="quiz-play" style={q.disp === null ? { display: 'none' } : show('play')}>
          <div className="lc-progress-track"><div className="lc-progress-fill" id="quiz-prog" style={playing ? { width: (q.idx / data.length * 100) + '%' } : undefined}></div></div>
          <div className="lc-scorebar">
            <span className="lc-chip" id="quiz-num-chip">{playing ? 'Q ' + (q.idx + 1) + ' / ' + data.length : null}</span>
            <span className="lc-chip" id="quiz-time-chip">{q.time}</span>
            <span className="lc-chip" id="quiz-score-chip">Score: {q.score}</span>
          </div>
          <div className="lc-scenario-box" id="quiz-body" key={q.v}>{playing ? <QuizQuestion E={E} A={A} /> : null}</div>
        </div>
        <div id="quiz-done" style={q.disp === null ? { display: 'none' } : show('done')} key={'q' + q.done}>{q.done ? <QuizDone E={E} A={A} /> : null}</div>
      </div>
    </div>
  );
}

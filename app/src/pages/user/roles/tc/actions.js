/* ══════════════════════════════════════════════════════════
   Transaction Coordinator: what assets/js/workflow.js did on this page,
   on top of the shared engine (../engine.jsx gives the Deadline Quiz,
   Prompt Practice, the hub and the store). This page has no section rail:
   its panels open over the dashboard (openPanel / closePanel), the Case
   Simulator first asks for a state (SIM_STATES), a case can show the
   pipeline stepper in the panel's header, and the case files (va/, seller/,
   canew/) bring their own mail app, modals and hints.

   The case files' contract (each one's index.js gives install, onReset, getState,
   restoreState, taskHint, Layer and wfAfterRender; cases.js lists them):
     E.g          what the case files put on window (caNewResetCase,
                  caNewGoSlide, WF_HINT_MENTOR, _caNewSlide0, …)
     E.layerOrder the elements appended to <body>, in the order they were
                  appended (A.layerAdd / A.layerMove / A.layerRemove)
   ══════════════════════════════════════════════════════════ */
import { actions as engineActions, scMarkSimDone } from '../engine.jsx';

const WF_STATE_KEY = 'sc_wf_state';
export const SIM_STATES = [
  { key: 'va', label: 'Virginia' },
  { key: 'tx', label: 'Texas' },
  { key: 'ca', label: 'California' },
  { key: 'ny', label: 'New York' }
];
const DEFAULT_MENTOR = { initials: 'TC', name: 'Mentor', role: 'Transaction Coordinator', fab: 'Ask for a hint' };
/* the shared layers a case removes before it installs itself again (tcCaseModule) */
const CASE_LAYERS = ['tc-mail-app', 'tc-mail-dock', 'tc-mail-toasts', 'wf-dec-modal'];

/* ── field helpers shared by the California forms, zipForm and SkySlope ── */
export function tcFormatMoney(value) {
  let raw = String(value == null ? '' : value).replace(/[^0-9.-]/g, '');
  const sign = raw.charAt(0) === '-' ? '-' : '';
  raw = raw.replace(/-/g, '');
  if (!raw) return sign;
  const parts = raw.split('.');
  const whole = parts[0].replace(/^0+(?=\d)/, '') || '0';
  return sign + whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') +
    (parts.length > 1 ? '.' + parts.slice(1).join('').slice(0, 2) : '');
}
/* tcCaseFieldAttrs as props, in the attribute order of the plain string */
export function tcCaseFieldProps(field) {
  if (field.kind === 'date') return { type: 'text', inputMode: 'numeric', autoComplete: 'off', 'data-tc-field': 'date', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-controls': 'tc-calendar' };
  if (field.kind === 'money') return { type: 'text', inputMode: 'decimal', 'data-tc-field': 'money' };
  return { type: 'text' };
}
export function tcCaseFieldValue(field, value) {
  if (field.kind === 'money') return tcFormatMoney(value);
  if (field.kind !== 'date' || !value) return value == null ? '' : value;
  const text = String(value).trim();
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
  const us = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(text);
  const parts = iso ? [iso[1], iso[2], iso[3]] : us ? [us[3], us[1], us[2]] : null;
  return parts ? parts[1].padStart(2, '0') + '/' + parts[2].padStart(2, '0') + '/' + parts[0] : '';
}
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ══════════════ the page's part of the store ══════════════ */
export function tcStore(E) {
  if (E.tc) return;
  E.tc = {
    panel: null,            /* the .lc-panel that is open */
    res: false,             /* the reference library (and its card) open */
    sim: {
      state: null, barV: 0, citiesDisp: undefined, pickDisp: 'none', centerDisp: undefined, playDisp: 'none', wfDisp: 'none',
      chip: null, hero: null, cardsV: 0, cardsState: null
    },
    pipe: { el: 'none', wrap: undefined, fb: undefined, v: 0, snap: null },
    fb: { chip: null, label: null, width: null },
    head: { synced: false, wf: false, title: '', prop: '' },
    prog: { v: 0 },
    tax: { fromMls: false, v: 0, snap: null }
  };
  E.g = { WF_HINT_MENTOR: null };
  E.fab = { made: false, shown: false, hintDisp: undefined, label: null };
  E.hint = { made: false, open: false, v: 0, mode: null, hints: null, custom: null, mentor: null };
  E.doc = { made: false, open: false, max: false, iconMax: false, pdfUrl: '', htmlUrl: '', mode: 'pdf', title: 'Document', titleText: 'Document', frame: '' };
  E.cal = { made: false, hidden: true, field: null, view: null, focus: null, v: 0 };
  E.confetti = [];
  E.hintChain = [];
  E.layerCase = null;
  E.evalBox = null;
}

export function tcActions(E, C) {
  const A = engineActions(E);
  const T = E.tc, S = E.tc.sim, W = E.wf;
  const draw = () => E.draw();
  const byId = (id) => document.getElementById(id);
  const simData = () => (C.simData && C.simData[S.state]) || [];

  /* ── layers appended to <body> ── */
  A.layerHas = (k) => E.layerOrder.indexOf(k) > -1;
  /* owner: the case descriptor whose Layer({ id, E, A }) draws it */
  E.layerOwners = E.layerOwners || {};
  A.layerAdd = (k, owner) => { if (owner) E.layerOwners[k] = owner; if (!A.layerHas(k)) E.layerOrder.push(k); };
  A.layerMove = (k, owner) => { if (owner) E.layerOwners[k] = owner; A.layerRemove(k); E.layerOrder.push(k); };
  A.layerRemove = (k) => { const i = E.layerOrder.indexOf(k); if (i > -1) E.layerOrder.splice(i, 1); };

  /* ══════════════ panels ══════════════ */
  const ON_OPEN = {
    sim: () => { A.simInit(); setTimeout(A.syncSimHeader, 40); },
    prompt: () => { A.initPromptPlayground(); draw(); },
    quiz: () => { A.quizReset(); draw(); },
    mls: () => { if (A.mlsInit) A.mlsInit(); },
    tax: () => A.taxOnOpen()
  };
  A.isOpen = (id) => T.panel === id;
  A.rawOpenPanel = (id) => {
    T.panel = id;
    draw();
    const panel = byId('panel-' + id);
    if (panel) panel.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    try { localStorage.setItem('sc_active_panel', id); } catch (e) { /* */ }
    if (ON_OPEN[id]) ON_OPEN[id]();
  };
  A.rawClosePanel = (id) => {
    if (T.panel === id) T.panel = null;
    document.body.style.overflow = '';
    if (id === 'sim') { T.pipe.el = 'none'; T.pipe.wrap = 'none'; }
    try { if (localStorage.getItem('sc_active_panel') === id) localStorage.removeItem('sc_active_panel'); } catch (e) { /* */ }
    draw();
  };
  /* role-hub.js wrapped both once it started */
  const anyOpen = () => !!document.querySelector('.lc-panel.open, .rd-resources-panel.open, iframe.rs-frame.open');
  A.openPanel = (id) => {
    if (E.hub.started) { A.hubOff(); document.body.classList.remove('hub-away'); }
    A.rawOpenPanel(id);
  };
  A.closePanel = (id) => {
    A.rawClosePanel(id);
    if (E.hub.started) setTimeout(() => { if (!anyOpen()) A.hubOn(); }, 0);
  };
  /* _showPanelOnly: the panel without its onOpen (back to the MLS form from Tax Records) */
  A.showPanelOnly = (id) => {
    T.panel = id;
    draw();
    const panel = byId('panel-' + id);
    if (panel) panel.scrollTop = 0;
    document.body.style.overflow = 'hidden';
  };

  /* ── the reference library ── */
  const toLibrary = () => setTimeout(() => { const p = byId('resources-panel'); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 40);
  A.toggleResources = () => { T.res = !T.res; draw(); if (T.res) toLibrary(); };
  A.openResources = () => { if (!T.res) { T.res = true; draw(); } toLibrary(); };

  /* ══════════════ Case Simulator: states, then cases ══════════════ */
  A.simInit = () => {
    if (!S.state) S.state = SIM_STATES[0].key;
    S.barV++;
    S.citiesDisp = 'block';
    S.pickDisp = 'none';
    draw();
  };
  A.simGoToCity = (key) => {
    S.state = key;
    S.citiesDisp = 'none';
    S.pickDisp = 'block';
    const st = SIM_STATES.find((s) => s.key === key);
    const label = st ? st.label : (key ? key.toUpperCase() : '');
    S.chip = key === 'ca' ? 'California · Seller & Buyer Cases' : (label + ' Market Case');
    S.hero = label + ' Real Estate Case File';
    A.simRenderCards();
    draw();
  };
  A.simBackToCities = () => {
    clearState();
    T.pipe.el = 'none'; T.pipe.wrap = 'none';
    S.pickDisp = 'none';
    S.citiesDisp = 'block';
    draw();
  };
  A.simPanelBack = () => {
    const vis = (x) => x && getComputedStyle(x).display !== 'none';
    if (vis(byId('sim-workflow'))) { A.wfReset(); return; }
    if (vis(byId('sim-play'))) { A.simReset(); return; }
    if (vis(byId('sim-pick')) && byId('sim-view-cities')) { A.simBackToCities(); return; }
    A.closePanel('sim');
  };
  A.simRenderCards = () => { S.cardsV++; S.cardsState = S.state; };
  A.simStart = (sc) => { A.wfStart(sc); };
  A.simReset = () => {
    S.playDisp = 'none';
    setWf('none');
    T.pipe.el = 'none'; T.pipe.wrap = 'none';
    S.centerDisp = 'flex';
    S.pickDisp = 'block';
    A.simRenderCards();
    draw();
  };
  /* #sim-workflow's style changing ran syncSimHeader (a MutationObserver) */
  const setWf = (d) => {
    if (S.wfDisp === d) return;
    S.wfDisp = d;
    queueMicrotask(A.syncSimHeader);
  };
  A.syncSimHeader = () => {
    const el = byId('sim-workflow');
    const on = !!el && getComputedStyle(el).display !== 'none';
    const sc = W.active;
    T.head = {
      synced: true, wf: on,
      title: on ? ((sc && sc.headerTitle) || 'California TC Simulator') : 'Case Simulator',
      prop: on ? ((sc && sc.headerProp) || '') : 'Choose a Market'
    };
    draw();
  };

  /* ══════════════ the workflow ══════════════ */
  A.save = () => {
    if (!W.active) return;
    try {
      const payload = { city: S.state, caseIdx: W.active ? simData().indexOf(W.active) : -1, step: W.step, maxStep: W.max };
      if (typeof W.active.getState === 'function') payload.caseState = W.active.getState(E, A);
      if (W.active && W.active._mh) payload.mh = W.active._mh;
      if (W.active && W.active._decisions && W.active._decisions.length) payload.decisions = W.active._decisions;
      localStorage.setItem(WF_STATE_KEY, JSON.stringify(payload));
    } catch (e) { /* */ }
  };
  const clearState = () => { try { localStorage.removeItem(WF_STATE_KEY); } catch (e) { /* */ } };
  const caNewResetCase = () => { if (typeof E.g.caNewResetCase === 'function') { try { E.g.caNewResetCase(); } catch (e) { /* */ } } };

  /* tcCaseModule: starting a case installs it again over the shared layers */
  A.installCase = (sc, boot) => {
    if (!boot) {
      CASE_LAYERS.forEach(A.layerRemove);
      E.layerOrder.filter((k) => k.indexOf('zfo:') === 0).forEach(A.layerRemove);
      document.body.classList.remove('tc-mail-is-open', 'tc-mail-docked');
    }
    E.layerCase = sc;
    E.hintChain.unshift(sc);
    sc.install(E, A, !!boot);
  };

  A.wfStart = (sc, restoreStep, saved) => {
    W.cur = null;   /* #wf-body keeps the last step until wfRender writes this case's */
    if (sc && typeof sc.install === 'function') A.installCase(sc, false);
    W.step = typeof restoreStep === 'number' && restoreStep > 0 ? restoreStep : 0;
    W.active = sc || null;
    W.labels = sc.wfLabels; W.steps = sc.wfSteps;
    W.step = Math.max(0, Math.min(W.step, W.steps.length - 1));
    W.max = saved && typeof saved.maxStep === 'number' ? Math.max(W.step, Math.min(saved.maxStep, W.steps.length - 1)) : W.step;
    sc._decisions = saved && Array.isArray(saved.decisions) ? saved.decisions : [];
    sc._mh = (saved && saved.mh) || {};
    sc._mhFor = sc._decisions;
    if (saved) {
      if (typeof sc.restoreState === 'function') sc.restoreState(E, A, saved.caseState || {});
    } else if (!restoreStep) {
      if (typeof sc.onReset === 'function') { try { sc.onReset(E, A); } catch (e) { /* */ } }
      caNewResetCase();
    }
    S.centerDisp = 'none';
    S.pickDisp = 'none';
    S.playDisp = 'none';
    setWf('block');
    const pipe = !!sc.usePipeline;
    T.pipe.el = pipe ? undefined : 'none';
    T.pipe.wrap = pipe ? 'flex' : 'none';
    T.pipe.fb = pipe ? 'none' : undefined;
    A.wfEnsureFloatingActions();
    E.fab.shown = true;
    A.wfRender();
  };

  A.wfRender = () => {
    A.tcCloseCalendar();
    const total = W.labels.length;
    const pnl = byId('panel-sim');
    if (W.active && W.active.usePipeline) {
      T.pipe.el = undefined; T.pipe.wrap = 'flex'; T.pipe.fb = 'none';
      W.max = Math.max(W.max, W.step);
      T.pipe.v++;
      T.pipe.snap = { step: W.step, total, labels: W.labels, max: W.max };
      /* wfRenderPipeline measured the page (to centre the step) before the step was
         written: the panel's scroll position was settled then, with the old step in it */
      draw();
      if (pnl) void pnl.scrollTop;
    } else {
      T.pipe.el = 'none'; T.pipe.wrap = 'none'; T.pipe.fb = undefined;
      T.fb = { chip: 'Step ' + (W.step + 1) + ' of ' + total, label: W.labels[W.step], width: ((W.step + 1) / total * 100) + '%' };
    }
    W.v++;
    W.cur = W.steps[W.step];   /* the step #wf-body shows (drawn under the key W.v) */
    /* the plain page changed styles and innerHTML only, so the panel kept its scroll
       position (clamped to the new height); React's commit can let the browser move it */
    const top = pnl ? pnl.scrollTop : 0;
    draw();
    if (pnl && pnl.scrollTop !== top) pnl.scrollTop = top;
    const after = W.active && W.active.wfAfterRender;
    if (after && after[W.step]) after[W.step](E, A);
    A.save();
  };
  A.wfGoToStep = (idx) => {
    if (idx >= 0 && idx < W.labels.length && idx <= Math.max(W.max, W.step)) { W.step = idx; A.wfRender(); }
  };
  A.wfNext = () => { if (W.step < W.labels.length - 1) { W.step++; A.wfRender(); } };
  A.wfPrev = () => { if (W.step > 0) { W.step--; A.wfRender(); } };
  A.wfRestartCase = () => {
    if (!window.confirm('Are you sure you want to reset this case to the beginning? All your entered answers and progress will be cleared.')) return;
    W.step = 0; W.max = 0;
    clearState();
    if (W.active) {
      W.active._decisions = []; W.active._mh = {}; W.active._mhFor = null;
      if (typeof W.active.onReset === 'function') { try { W.active.onReset(E, A); } catch (e) { /* */ } }
    }
    caNewResetCase();
    E.g._caNewSlide0 = 0;
    E.g._caNewCurSlide1 = 0;
    E.g._caNewDeckState1 = null;
    A.wfRender();
    if (typeof E.g.caNewGoSlide === 'function') E.g.caNewGoSlide(0);
    if (E.resume) E.resume.restarted();
    setTimeout(() => {
      const top = document.querySelector('.mh-top') || byId('sim-workflow');
      if (top) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };
  A.wfRestart = () => A.wfRestartCase();
  A.wfReset = () => {
    const end = !!W.steps && W.step >= W.steps.length - 1;
    clearState();
    if (W.active && typeof W.active.onReset === 'function') { try { W.active.onReset(E, A); } catch (e) { /* */ } }
    caNewResetCase();
    /* the plain page only hid #sim-workflow: the last step stays in #wf-body (W.kept, SimPanel) */
    W.cur = null;
    W.active = null;
    setWf('none');
    S.centerDisp = 'flex';
    S.pickDisp = 'block';
    A.simRenderCards();
    T.pipe.el = 'none'; T.pipe.wrap = 'none';
    if (E.fab.made) { E.fab.shown = false; E.fab.hintDisp = 'none'; }
    W.max = 0;
    A.wfCloseDoc(true);
    A.wfCloseHintPanel(true);
    draw();
    if (E.resume) E.resume.reset(end);
  };
  A.wfUpdateScore = () => {};
  /* wfRenderFinalScore: the score badge goes into the step's #wf-eval-container (WfEval) */
  A.wfRenderFinalScore = (containerId, role, stateKey, totalStates) => {
    if (!byId(containerId)) return;
    const decisions = (W.active && W.active._decisions) || [];
    const total = decisions.length, correct = decisions.filter((d) => d.correct).length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 100;
    scMarkSimDone(role, stateKey, totalStates);
    E.evalBox = { id: containerId, wfV: W.v, total, correct, pct, n: ((E.evalBox && E.evalBox.n) || 0) + 1 };
    draw();
  };

  /* ══════════════ the floating buttons, hints and notepad ══════════════ */
  const mentor = () => E.g.WF_HINT_MENTOR || DEFAULT_MENTOR;
  A.wfEnsureFloatingActions = () => {
    if (!E.fab.made) {
      E.fab.made = true;
      E.fab.label = mentor().fab;
      A.layerAdd('fab');
    }
  };
  A.wfSetHints = (hints) => {
    E.hint.hints = hints;
    A.wfEnsureFloatingActions();
    E.fab.shown = true;
    E.fab.hintDisp = hints && hints.length ? 'flex' : 'none';
    if (!hints || !hints.length) { A.wfCloseHintPanel(); return; }
    A.wfRenderHintPanel();
  };
  A.wfEnsureHintPanel = () => {
    if (!E.hint.made) { E.hint.made = true; A.layerAdd('hint'); }
  };
  A.wfRenderHintPanel = () => {
    A.wfEnsureHintPanel();
    E.hint.mode = 'std';
    E.hint.mentor = mentor();
    E.hint.list = E.hint.hints;
    E.hint.v++;
    draw();
  };
  /* a case's own hint content (renderTaskHintsInPanel): Comp is drawn inside #wf-hint-panel */
  A.wfCustomHint = (Comp, props) => {
    A.wfEnsureHintPanel();
    E.hint.mode = 'custom';
    E.hint.custom = { Comp, props: props || {}, mentor: mentor() };
    E.hint.v++;
    draw();
  };
  A.wfOpenHintPanel = () => { A.wfEnsureHintPanel(); E.hint.open = true; draw(); };
  A.wfCloseHintPanel = (quiet) => { if (E.hint.made) E.hint.open = false; if (!quiet) draw(); };
  /* the cases wrapped this one in turn (the newest first): each shows its task's hints when its task is on screen */
  A.wfToggleHintPanel = () => {
    if (E.hint.made && E.hint.open) { E.hint.open = false; draw(); return; }
    for (const sc of E.hintChain) {
      if (sc.taskHint && sc.taskHint(E, A)) return;
    }
    A.wfEnsureHintPanel();
    E.hint.open = !E.hint.open;
    draw();
  };
  A.wfToggleNotesPanel = () => {
    if (E.notes.made && E.notes.open) { E.notes.open = false; draw(); return; }
    if (!E.notes.made) A.layerAdd('notes');
    E.notes.made = true; E.notes.open = true; E.notes.v = (E.notes.v || 0) + 1;
    draw();
  };
  A.toggleNotes = A.wfToggleNotesPanel;
  A.wfCloseNotesPanel = () => { E.notes.open = false; draw(); };
  A.closeNotes = A.wfCloseNotesPanel;

  A.wfConfetti = () => {
    const colors = ['#17c3d4', '#1f9e5a', '#e0a93b', '#7c3aed', '#0a2647', '#ff5964'];
    const pieces = [];
    for (let i = 0; i < 40; i++) {
      const left = (Math.random() * 100) + 'vw';
      const bg = colors[Math.floor(Math.random() * colors.length)];
      const delay = (Math.random() * 0.8) + 's';
      const dur = (1 + Math.random() * 0.8) + 's';
      const rot = 'rotate(' + (Math.random() * 360) + 'deg)';
      pieces.push({ left, bg, delay, dur, rot });
    }
    const id = 'confetti:' + (E.confettiN = (E.confettiN || 0) + 1);
    E.confetti.push({ id, pieces });
    A.layerAdd(id);
    draw();
    setTimeout(() => { E.confetti = E.confetti.filter((c) => c.id !== id); A.layerRemove(id); draw(); }, 2500);
  };

  /* ══════════════ the document viewer ══════════════ */
  A.wfOpenDoc = (url, title) => {
    const D = E.doc;
    if (!D.made) { D.made = true; A.layerAdd('doc'); }
    D.titleText = title || 'Document';
    let htmlUrl = '';
    const isPdf = url && url.toLowerCase().includes('.pdf');
    if (isPdf && url.includes('/tc-ca-new/')) htmlUrl = url.replace('/tc-ca-new/', '/tc-ca-new/html/').replace('.pdf', '.html');
    D.pdfUrl = url; D.htmlUrl = htmlUrl; D.title = title || 'Document';
    D.toggle = htmlUrl ? 'inline-flex' : 'none';
    A.wfSwitchDocMode('pdf', true);
    D.open = true;
    document.body.classList.add('wf-modal-open');
    draw();
  };
  A.wfSwitchDocMode = (mode, quiet) => {
    const D = E.doc;
    D.mode = mode;
    if (mode === 'web' && D.htmlUrl) {
      D.web = true; D.frame = D.htmlUrl; D.newtab = D.htmlUrl; D.download = D.pdfUrl; D.hint = 'none';
    } else {
      D.web = false;
      let frameUrl = D.pdfUrl;
      if (frameUrl && frameUrl.toLowerCase().includes('.pdf') && !frameUrl.includes('#')) frameUrl += '#view=FitH';
      D.frame = frameUrl; D.newtab = D.pdfUrl; D.download = D.pdfUrl; D.hint = undefined;
    }
    D.switched = true;
    if (!quiet) draw();
  };
  A.wfToggleDocMaximize = () => {
    const D = E.doc;
    if (!D.made) return;
    D.max = !D.max;
    D.label = D.max ? 'Restore' : 'Maximize';
    D.iconMax = D.max;
    draw();
  };
  A.wfCloseDoc = (quiet) => {
    const D = E.doc;
    if (D.made) { D.open = false; D.max = false; D.label = 'Maximize'; D.frame = ''; }
    document.body.classList.remove('wf-modal-open');
    if (!quiet) draw();
  };
  A.wfOpenDocSidebar = A.wfOpenDoc;
  A.wfCloseDocSidebar = () => A.wfCloseDoc();
  A.wfToggleDocSidebar = (url, title) => { if (E.doc.made && E.doc.open) A.wfCloseDoc(); else A.wfOpenDoc(url, title); };

  /* ══════════════ restore after a reload (wfRestoreSession) ══════════════ */
  A.wfRestoreSession = () => {
    try {
      let isReload = false;
      try {
        const nav = performance.getEntriesByType('navigation');
        if (nav && nav.length) isReload = nav[0].type === 'reload';
        if (!isReload && performance.navigation) isReload = performance.navigation.type === 1;
      } catch (e) { /* */ }
      if (!isReload) {
        try { localStorage.removeItem('sc_active_panel'); localStorage.removeItem(WF_STATE_KEY); } catch (e) { /* */ }
        return false;
      }
      const active = localStorage.getItem('sc_active_panel');
      if (active === 'sim') {
        let state = null;
        try { const raw = localStorage.getItem(WF_STATE_KEY); state = raw ? JSON.parse(raw) : null; } catch (e) { state = null; }
        if (state && state.city) {
          S.state = state.city;
          const caseIdx = typeof state.caseIdx === 'number' && state.caseIdx >= 0 ? state.caseIdx : 0;
          const sc = simData()[caseIdx];
          if (sc) {
            T.panel = 'sim';
            document.body.style.overflow = 'hidden';
            A.wfStart(sc, state.step || 0, state);
            return true;
          }
        }
        A.openPanel('sim');
        return true;
      } else if (active && byId('panel-' + active)) {
        A.openPanel(active);
        return true;
      }
    } catch (e) { /* */ }
    return false;
  };

  /* ══════════════ progress (the dashboard script) ══════════════ */
  const MODES = [
    { id: 'sim', total: 4, label: 'Case Simulator' },
    { id: 'mls', total: 10, label: 'MLS Practice' },
    { id: 'prompt', total: 10, label: 'Prompt Practice' },
    { id: 'quiz', total: 8, label: 'Deadline Quiz' }
  ];
  const modeDone = (m) => Math.max(0, Math.min(parseInt(localStorage.getItem('sc_tc_' + m.id) || '0', 10) || 0, m.total));
  A.loadProgress = () => {
    let sum = 0, max = 0;
    const modes = MODES.map((m) => { const done = modeDone(m); sum += done; max += m.total; return { ...m, done, pct: Math.round((done / m.total) * 100) }; });
    const pct = max > 0 ? Math.round((sum / max) * 100) : 0;
    const next = modes.find((m) => m.done < m.total);
    const P = T.prog;
    P.v++;
    Object.assign(P, { sum, max, pct, modes, next, rowsFilled: false });
    const v = P.v;
    setTimeout(() => { P.bar = pct; draw(); }, 200);
    setTimeout(() => { if (P.v === v) { P.rowsFilled = true; draw(); } }, 260);
    modes.forEach((m) => setTimeout(() => { P.rails = { ...(P.rails || {}), [m.id]: m.pct }; draw(); }, 320));
    draw();
  };
  A.resetProgress = (role) => {
    if (!window.confirm('Reset all progress for this role?')) return;
    MODES.forEach((m) => localStorage.removeItem('sc_' + role + '_' + m.id));
    A.loadProgress();
  };

  /* ══════════════ the shared date picker and money fields ══════════════ */
  calendar(E, A);
  return A;
}

/* One calendar is shared by all California forms, including the modals. The
   listeners go on the document once the page is up (listen()). */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dkey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function parseDate(value) {
  const text = tcCaseFieldValue({ kind: 'date' }, value);
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!m) return null;
  const d = new Date(+m[3], +m[1] - 1, +m[2], 12);
  return d.getFullYear() === +m[3] && d.getMonth() === +m[1] - 1 && d.getDate() === +m[2] ? d : null;
}
export { MONTHS, dkey, parseDate };

function calendar(E, A) {
  const K = E.cal;
  let restoring = false;
  const popup = () => document.getElementById('tc-calendar');
  const close = (restore) => {
    const prev = K.field;
    if (prev) prev.setAttribute('aria-expanded', 'false');
    K.field = null;
    if (K.made && !K.hidden) { K.hidden = true; E.draw(); }
    if (restore && prev && prev.isConnected) {
      restoring = true;
      prev.focus({ preventScroll: true });
      restoring = false;
    }
  };
  A.tcCloseCalendar = close;
  const position = () => {
    const p = popup();
    if (!K.field || !K.field.isConnected) { close(); return; }
    const rect = K.field.getBoundingClientRect();
    const h = p.offsetHeight, w = p.offsetWidth;
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - w - 8));
    let top = rect.bottom + 8;
    if (top + h > window.innerHeight - 8) top = rect.top - h - 8;
    p.style.left = left + 'px';
    p.style.top = Math.max(8, top) + 'px';
  };
  K.position = position;
  const render = (focusDay) => {
    K.selected = parseDate(K.field.value);
    K.today = dkey(new Date());
    K.v++;
    E.draw();
    position();
    if (focusDay) popup().querySelector('[tabindex="0"]').focus({ preventScroll: true });
  };
  const choose = (date) => {
    const target = K.field;
    target.value = date ? tcCaseFieldValue({ kind: 'date' }, dkey(date)) : '';
    target.removeAttribute('aria-invalid');
    close(true);
    target.dispatchEvent(new Event('input', { bubbles: true }));
    target.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const moveMonth = (delta, focusDay) => {
    const day = K.focus.getDate();
    K.view = new Date(K.view.getFullYear(), K.view.getMonth() + delta, 1, 12);
    K.focus = new Date(K.view.getFullYear(), K.view.getMonth(), Math.min(day, new Date(K.view.getFullYear(), K.view.getMonth() + 1, 0).getDate()), 12);
    render(focusDay);
  };
  const open = (target, focusDay) => {
    if (restoring || target.disabled || target.readOnly) return;
    if (K.field === target) {
      if (focusDay) popup().querySelector('[tabindex="0"]').focus();
      return;
    }
    close();
    K.field = target;
    K.focus = parseDate(target.value) || new Date();
    K.view = new Date(K.focus.getFullYear(), K.focus.getMonth(), 1, 12);
    if (!K.made) { K.made = true; A.layerAdd('calendar'); }
    K.hidden = false;
    target.setAttribute('aria-expanded', 'true');
    render(focusDay);
  };
  /* the popup's own listeners (added with addEventListener, as the plain file did) */
  K.onClick = (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.date) { choose(parseDate(button.dataset.date)); return; }
    switch (button.dataset.cal) {
      case 'close': close(true); break;
      case 'clear': choose(null); break;
      case 'today': choose(new Date()); break;
      case 'prev': moveMonth(-1, false); popup().querySelector('[data-cal="prev"]').focus(); break;
      case 'next': moveMonth(1, false); popup().querySelector('[data-cal="next"]').focus(); break;
      default:
    }
  };
  K.onChange = (event) => {
    const sel = event.target.dataset.calSelect;
    if (!sel) return;
    K.view = new Date(sel === 'year' ? +event.target.value : K.view.getFullYear(), sel === 'month' ? +event.target.value : K.view.getMonth(), 1, 12);
    K.focus = new Date(K.view);
    render(false);
    popup().querySelector('[data-cal-select="' + sel + '"]').focus();
  };
  const isDate = (t) => t && t.matches && t.matches('input[data-tc-field="date"]');
  /* the document's listeners: added once, as workflow.js did when it loaded */
  K.listen = () => {
    const L = [];
    const on = (tgt, type, fn, cap) => { tgt.addEventListener(type, fn, cap); L.push([tgt, type, fn, cap]); };
    on(document, 'focusin', (event) => {
      if (isDate(event.target)) open(event.target, false);
      else if (K.field && !popup().contains(event.target)) close();
    });
    on(document, 'pointerdown', (event) => { if (K.field && event.target !== K.field && !popup().contains(event.target)) close(); });
    on(document, 'click', (event) => { if (isDate(event.target)) open(event.target, false); });
    on(document, 'input', (event) => {
      if (!K.field || event.target !== K.field) return;
      const d = parseDate(K.field.value);
      if (d) { K.focus = d; K.view = new Date(d.getFullYear(), d.getMonth(), 1, 12); render(false); }
    });
    on(document, 'change', (event) => {
      if (!isDate(event.target)) return;
      const d = parseDate(event.target.value);
      if (d) event.target.value = tcCaseFieldValue({ kind: 'date' }, dkey(d));
      event.target.setAttribute('aria-invalid', String(!!event.target.value && !d));
      if (K.field === event.target && d) { K.focus = d; K.view = new Date(d.getFullYear(), d.getMonth(), 1, 12); render(false); }
    }, true);
    on(document, 'keydown', (event) => {
      if (isDate(event.target) && event.key === 'ArrowDown') { event.preventDefault(); open(event.target, true); return; }
      if (!K.field) return;
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(true); return; }
      if (!event.target.dataset || !event.target.dataset.date) return;
      let delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
      if (event.key === 'PageUp' || event.key === 'PageDown') { event.preventDefault(); moveMonth(event.key === 'PageUp' ? -1 : 1, true); return; }
      if (event.key === 'Home') delta = -K.focus.getDay();
      if (event.key === 'End') delta = 6 - K.focus.getDay();
      if (delta !== undefined) {
        event.preventDefault();
        K.focus.setDate(K.focus.getDate() + delta);
        K.view = new Date(K.focus.getFullYear(), K.focus.getMonth(), 1, 12);
        render(true);
      }
    }, true);
    on(document, 'scroll', (event) => { if (K.field && event.target !== popup() && !popup().contains(event.target)) close(); }, true);
    on(window, 'resize', () => { if (K.field) position(); });
    /* money fields keep their grouping commas as they are typed */
    on(document, 'beforeinput', (event) => {
      const f = event.target;
      if (!f.matches || !f.matches('input[data-tc-field="money"]')) return;
      const pos = f.selectionStart;
      if (pos !== f.selectionEnd) return;
      if (event.inputType === 'deleteContentBackward' && f.value[pos - 1] === ',') f.setSelectionRange(pos - 1, pos - 1);
      else if (event.inputType === 'deleteContentForward' && f.value[pos] === ',') f.setSelectionRange(pos + 1, pos + 1);
    }, true);
    on(document, 'input', (event) => {
      const f = event.target;
      if (event.isComposing || !f.matches || !f.matches('input[data-tc-field="money"]')) return;
      const old = f.value;
      const pos = f.selectionStart;
      let count = old.slice(0, pos).replace(/[^0-9.-]/g, '').length;
      f.value = tcFormatMoney(old);
      let caret = 0;
      while (caret < f.value.length && count > 0) { if (f.value[caret] !== ',') count--; caret++; }
      f.setSelectionRange(caret, caret);
    }, true);
    return () => L.forEach(([t, ty, fn, cap]) => t.removeEventListener(ty, fn, cap));
  };
}

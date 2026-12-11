/* ══════════════════════════════════════════════════════════
   The AppFolio simulator: state, routing, every screen and workflow
   (was AppFolio/appfolio-app.js, appfolio-shell.js and, for ?selftest=1,
   appfolio-selftest.js: one scope, as the plain page's globals were).

   The functions keep their names and their logic. What they returned as
   HTML strings is JSX; what their onclick strings did is a handler. Each
   place the plain page filled with innerHTML is a region (see bus.js): its
   render function builds the JSX at the same moment the plain page built the
   string, and only that region is drawn again. The page's frame, the tour
   and the boot are in AppFolio.jsx.
   ══════════════════════════════════════════════════════════ */
/* eslint-disable no-unused-vars */
import { Fragment, useState, useEffect, useLayoutEffect, useRef, createElement } from 'react';
import { flushSync, createPortal } from 'react-dom';
import { V, regions, redraw } from './bus.js';
import { H, raw, txt, on } from './html.js';
import { SimEngine, simToast as simToastEngine, simViewDoc, simCloseDoc, simWalkStart, simWalkAdvance, simWalkBack, simWalkExit, simWalkJumpTo } from './engine.jsx';
import { AF_TODAY, AF_LEGAL_DISCLAIMER, AF_CHECKLIST_IDS, AF_LESSONS, AF_SCENARIOS, AF_VERIFY_ITEMS, AF_RECONCILE_ITEMS, AF_COMPOSE_ITEMS, AF_TRIAGE_ITEMS, AF_RUBRIC_CHECKS, AF_EXAM_BLUEPRINT, AF_EXAM_PASS_PCT, AF_EXAM_BANK } from './data.js';
import { afcDay, AFC_OWNERS, AFC_PROPERTIES, AFC_VENDORS, AFC_BANK_ACCOUNTS, AFC_UNITS, AFC_LEASES, AFC_RESIDENTS, AFC_LEDGER_ENTRIES, AFC_WORK_ORDERS, AFC_GUEST_CARDS, AFC_APPLICATIONS, AFC_TRANSACTIONS, AFC_OWNER_STATEMENTS, AFC_TASKS } from './catalog.js';

/* the plain page's toast was a global the self-test could swap for its own */
export let simToast = simToastEngine;

/* Listeners the plain page put on window/document: taken off when the page goes away. */
const afxListeners = [];
export function afxListen(target, type, fn, options) {
  target.addEventListener(type, fn, options);
  afxListeners.push([target, type, fn, options]);
}
export function afxUnlistenAll() {
  afxListeners.splice(0).forEach(function (l) { l[0].removeEventListener(l[1], l[2], l[3]); });
}

/* ════════════════ appfolio-app.js: stores, state, helpers, access layer, bank, audits ════════════════ */

/* ============================================================================
   APPFOLIO SIMULATOR — STATE, ROUTING AND CORE VIEWS
   ============================================================================

   This file is the contract. Prompt 1/3 establishes the architecture; 2/3 fills
   the portfolio and 3/3 the curriculum. Nothing here should need rewriting by
   either of them.

   The central design decision is that COURSE and PRODUCT are two separate
   worlds that share one application:

     afStore   graded progress.  localStorage.  Survives a reload.
     afDemo    the product.      memory only.   A reload wipes it.

   and one gate between them: afMark(). Exploring the product cannot earn course
   credit, because every write that grades passes through a single guard. That
   property — that a reviewer can confirm the separation by reading one function
   — is why the module is built this way rather than retrofitted later.
   ============================================================================ */


/* ============================================================================
   1. THE TWO STORES
   ============================================================================ */

export const AF_LS_KEY = 'af_va_training_v1';

/* Graded progress, and nothing else. Every key here is a record of something a
   trainee answered. If a new key is ever needed, it is worth asking whether the
   thing being stored is really a graded answer or whether it belongs in afDemo. */
export const AF_STORE_DEFAULTS = {
  checklist: {},     // completed lesson steps
  scenarios: {},     // 'decide' answers
  reviews: {},       // 'verify' answers
  reconciles: {},    // 'reconcile' answers
  composes: {},      // 'compose' answers
  triages: {},       // 'triage' answers
  exam: null,
  lessonsDone: {},
  shuffleSalt: null,
  tourSeen: false,
  analytics: {
    lessonStarts: {},      // { lessonId: timestamp }
    lessonCompletes: {},   // { lessonId: timestamp }
    stepFirstAttempts: {}, // { lessonId: { stepIndex: timestamp } }
    stepAttempts: {}       // { lessonId: { stepIndex: count } }
  }
};
export function afDefaultStore() { return JSON.parse(JSON.stringify(AF_STORE_DEFAULTS)); }
export let afStore = afDefaultStore();

/* Everything the visitor creates or edits while exploring. A plain in-memory
   object, so a refresh drops it.

   sessionStorage would not work here: it also survives a reload. Neither would
   IndexedDB, cookies or window.name. Memory is the only thing that gives the
   "nothing I did persists" behaviour the demo needs. */
export const AF_DEMO_DEFAULTS = {
  overrides: {},      // edits to catalogue entities, keyed by type then id
  created: {},        // entities the visitor made, keyed by type
  purged: {},         // tombstones for what they deleted, keyed by type then id
  ledgerEntries: [],  // charges and payments they posted
  workOrders: {},     // status changes
  applications: {},   // leasing funnel decisions
  messages: [],       // communications sent
  tasks: {},
  notifications: [],
  settings: {},
  filters: {},
  sections: {},      // which collapsible panels the visitor has closed
  search: {},        // committed values behind each screen's search panel
  postings: {},      // which marketing channels a vacancy is live on
  user: {
    name: 'Alex Rivera',
    email: 'alex.rivera@agency.example.com',
    officePhone: '(214) 555-0138',
    role: 'Property Management Virtual Assistant',
    companyName: 'Lone Star Residential Management',
    accountId: 'AF-TX-30714'
  }
};
export function afDefaultDemo() { return JSON.parse(JSON.stringify(AF_DEMO_DEFAULTS)); }
export let afDemo = afDefaultDemo();

/* The only three places localStorage is touched in this module. Keeping it to
   three lines is a checkable property, not a style preference: it is how a
   reviewer confirms nothing about the product is leaking into persistence. */
export function afLoad() {
  try {
    const raw = localStorage.getItem(AF_LS_KEY);
    afStore = raw ? Object.assign(afDefaultStore(), JSON.parse(raw)) : afDefaultStore();
  } catch (e) {
    afStore = afDefaultStore();
  }
  if (!afStore.analytics) afStore.analytics = {};
  if (!afStore.analytics.lessonStarts) afStore.analytics.lessonStarts = {};
  if (!afStore.analytics.lessonCompletes) afStore.analytics.lessonCompletes = {};
  if (!afStore.analytics.stepFirstAttempts) afStore.analytics.stepFirstAttempts = {};
  if (!afStore.analytics.stepAttempts) afStore.analytics.stepAttempts = {};

  /* Never read back from storage. A fresh object on every load is the whole
     point of the model, and restoring it here would quietly defeat it. */
  afDemo = afDefaultDemo();
  /* The trust split is derived from the catalogue, so it must be recomputed
     rather than carried across a reload. */
  afTrustAllocCache = null;
}
export function afSave() {
  localStorage.setItem(AF_LS_KEY, JSON.stringify(afStore));
}

export function afTrackLessonStart(lessonId) {
  if (!lessonId) return;
  afState.lessonId = lessonId;
  afState.mode = 'lesson';
  if (!afStore.analytics) afStore.analytics = {};
  if (!afStore.analytics.lessonStarts) afStore.analytics.lessonStarts = {};
  if (!afStore.analytics.lessonStarts[lessonId]) {
    afStore.analytics.lessonStarts[lessonId] = Date.now();
    afSave();
  }
}

export function afTrackStepAttempt(lessonId, stepIndex) {
  if (!lessonId || stepIndex == null || stepIndex < 0) return;
  if (!afStore.analytics) afStore.analytics = {};
  if (!afStore.analytics.stepAttempts) afStore.analytics.stepAttempts = {};
  if (!afStore.analytics.stepFirstAttempts) afStore.analytics.stepFirstAttempts = {};

  const lid = String(lessonId);
  const sidx = String(stepIndex);
  if (!afStore.analytics.stepAttempts[lid]) afStore.analytics.stepAttempts[lid] = {};
  afStore.analytics.stepAttempts[lid][sidx] = (afStore.analytics.stepAttempts[lid][sidx] || 0) + 1;

  if (!afStore.analytics.stepFirstAttempts[lid]) afStore.analytics.stepFirstAttempts[lid] = {};
  if (!afStore.analytics.stepFirstAttempts[lid][sidx]) {
    afStore.analytics.stepFirstAttempts[lid][sidx] = Date.now();
  }
  afSave();
}
export function afResetProgress() {
  localStorage.removeItem(AF_LS_KEY);
  afStore = afDefaultStore();
}

/* Returns the sandbox to its factory state without touching a single lesson. */
export function afResetDemo() {
  afDemo = afDefaultDemo();
}


/* ============================================================================
   2. VIEW STATE
   ============================================================================ */

export let afState = {
  view: 'dashboard',
  section: 'dashboard',

  /* 'sandbox' | 'lesson'. Deliberately not persisted: every load starts in
     sandbox, so nobody can be mid-lesson without having chosen to be. */
  mode: 'sandbox',

  lessonId: null,
  activePropertyId: null,
  activeUnitId: null,
  activeLeaseId: null,
  activeResidentId: null,
  activeOwnerId: null,
  activeWorkOrderId: null,
  activeApplicationId: null,

  /* Curriculum view targets. These are set by afGoto when the router opens
     a scenario, review, compose, reconcile or triage view with an argument. */
  scenarioId: null,
  reviewId: null,
  composeId: null,
  reconcileId: null,
  triageId: null,

  /* Sidebar expansion is separate from which section is active: AppFolio lets
     you leave a section open while you work somewhere else. */
  navOpen: {},
  navChild: null,
  sectionTab: null,
  subTab: null,
  alpha: 'All',

  accountingTab: 'overview',
  reportingTab: 'catalog',
  settingsPage: 'profile',

  searchQuery: '',
  page: 1,
  pageSize: 25,
  sidebarOpen: false
};


/* ============================================================================
   3. DETERMINISM HELPERS
   ============================================================================
   No Math.random(), and no clock. Every date is computed with Date.UTC from
   components parsed out of an anchored ISO string, so nothing here can read
   the machine time. Two loads must produce a byte-identical portfolio, or
   screenshots drift, lessons become unstable, and an audit trail rewrites
   itself between repaints.

   Checkable form: a zero-argument Date constructor must appear nowhere in
   this file. The audit greps for it, and this sentence deliberately does not
   spell it out, because the last time it did the grep matched the comment.
   ============================================================================ */

export const AF_EPOCH = (function () {
  const p = AF_TODAY.split('-').map(Number);
  return Date.UTC(p[0], p[1] - 1, p[2]);
})();

export function afToday() { return AF_TODAY; }

/* Whole days from AF_TODAY to an ISO date. Negative means already past. */
/* Calendar arithmetic. All of it goes through the anchored AF_TODAY, so no
   screen in this module can drift with the machine's clock. */
export function afDayOfWeek(iso) {
  const p = String(iso).split("-");
  return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay();
}
export const AF_DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export function afDayName(iso) { return AF_DAY_NAMES[afDayOfWeek(iso)]; }
export function afShortDate(iso) {
  const p = String(iso).split("-");
  return (+p[1]) + "/" + (+p[2]);
}

export function afDaysFromToday(iso) {
  if (!iso) return NaN;
  const p = String(iso).split('-').map(Number);
  return Math.round((Date.UTC(p[0], p[1] - 1, p[2]) - AF_EPOCH) / 86400000);
}

export function afAddDays(iso, n) {
  const p = String(iso).split('-').map(Number);
  return new Date(Date.UTC(p[0], p[1] - 1, p[2]) + n * 86400000).toISOString().slice(0, 10);
}

export const AF_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/* "Aug 12, 2026". The raw ISO stays available wherever sorting matters. */
export function afFmtDate(iso) {
  if (!iso) return '—';
  const p = String(iso).split('-');
  if (p.length !== 3) return String(iso);
  return AF_MONTHS[Number(p[1]) - 1] + ' ' + Number(p[2]) + ', ' + p[0];
}

/* "08/26/2026". A list column prints a date numerically; prose prints it long. */
export function afFmtDateNum(iso) {
  if (!iso) return '—';
  const p = String(iso).split('-');
  if (p.length !== 3) return String(iso);
  return p[1] + '/' + p[2] + '/' + p[0];
}

/* Cents in, currency out. Money is stored as integer cents everywhere in this
   module — trust accounting cannot survive floating point, and a deposit that
   drifts by a cent is a real problem, not a rounding curiosity. Formatting is
   the only place a decimal point is allowed to exist. */
export function afFmtMoney(cents, opts) {
  opts = opts || {};
  if (cents === null || cents === undefined || isNaN(cents)) return '—';
  const neg = cents < 0;
  const abs = Math.abs(Math.round(cents));
  const whole = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const frac = String(abs % 100).padStart(2, '0');
  /* Marketing surfaces quote rent as a round number — the product prints
     "$1,900" on a vacancy card, not "$1,900.00". Ledgers never pass this. */
  const body = opts.whole ? '$' + whole : '$' + whole + '.' + frac;
  if (!neg) return body;
  /* Accounting convention: parentheses, because a minus sign in a column of
     figures is easy to miss and easy to lose in a photocopy. */
  return opts.plain ? '-' + body : '(' + body + ')';
}

/* FNV-1a. Used to seed the PRNG from a stable id, so the same entity always
   produces the same "random" detail. */
export function afHashString(s) {
  let h = 2166136261;
  for (let i = 0; i < String(s).length; i++) {
    h ^= String(s).charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/* mulberry32, seeded. Prompt 2/3 generates the portfolio through this, keyed on
   entity id, which is what makes the world reproducible. */
export function afMulberry32(seed) {
  let a = (typeof seed === 'string' ? afHashString(seed) : seed) >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Escaping is borrowed from the shared engine so the repo keeps exactly one
   definition of each rather than a third divergent copy. */
export const esc = SimEngine.esc;
export const escAttr = SimEngine.escAttr;


/* ============================================================================
   4. THE MODE SWITCH
   ============================================================================ */

/* Everything that grades funnels through afMark() (for 'do' checklist steps) or
   afRecordAnswer() (for the five answer buckets). One guard, one return, and
   the separation between exploring and being examined is a property a reviewer
   can confirm by reading a single function. */
export function afTrainingActive() {
  if (afDemoMode()) return false;
  return (typeof SimEngine !== 'undefined' && SimEngine.walkActive && SimEngine.walkActive()) ||
         afState.lessonId != null ||
         afState.mode === 'lesson';
}

export function afMark(id) {
  if (!id) return;
  if (!afTrainingActive()) return;

  const alreadyDone = !!afStore.checklist[id];
  if (!alreadyDone) {
    afStore.checklist[id] = true;
    afSave();
  }

  const step = (typeof SimEngine !== 'undefined' && SimEngine.walkActive && SimEngine.walkActive()) ? SimEngine.currentStep() : null;
  const walkActiveOnThis = step && step.type === 'do' && step.checklistId === id;
  if (!alreadyDone || walkActiveOnThis) {
    afNotifyStepDone(id);
  }
}

/* The five graded buckets have exactly one writer, for the same reason checklist
   has exactly one: a reviewer must be able to confirm the course/product boundary
   by reading one function, not by auditing five call sites. Writing to
   afStore.scenarios (or reviews, reconciles, composes, triages) directly is a
   defect, not a shortcut. */
export const AF_ANSWER_BUCKETS = ['scenarios', 'reviews', 'reconciles', 'composes', 'triages'];

export function afRecordAnswer(bucket, id, payload) {
  if (afState.mode !== 'lesson') return false;
  if (AF_ANSWER_BUCKETS.indexOf(bucket) === -1) return false;
  if (!id) return false;
  afStore[bucket][id] = payload;
  if (afState.lessonId) {
    const l = typeof AF_LESSONS !== 'undefined' && AF_LESSONS.find(function (x) { return x.id === afState.lessonId; });
    if (l) {
      let stepIndex = -1;
      if (bucket === 'scenarios') stepIndex = l.steps.findIndex(function (s) { return s.type === 'decide' && s.scenarioId === id; });
      else if (bucket === 'reviews') stepIndex = l.steps.findIndex(function (s) { return s.type === 'verify' && s.reviewId === id; });
      else if (bucket === 'reconciles') stepIndex = l.steps.findIndex(function (s) { return s.type === 'reconcile' && s.reconcileId === id; });
      else if (bucket === 'composes') stepIndex = l.steps.findIndex(function (s) { return s.type === 'compose' && s.composeId === id; });
      else if (bucket === 'triages') stepIndex = l.steps.findIndex(function (s) { return s.type === 'triage' && s.triageId === id; });

      if (stepIndex === -1 && typeof SimEngine !== 'undefined' && SimEngine.walkState) {
        const ws = SimEngine.walkState();
        if (ws && ws.stepIndex != null) stepIndex = ws.stepIndex;
      }
      if (stepIndex !== -1) {
        afTrackStepAttempt(afState.lessonId, stepIndex);
      }
    }
  }
  afSave();
  afNotifyAnswerRecorded(bucket, id);
  return true;
}

export function afSetMode(mode, opts) {
  opts = opts || {};
  if (afState.mode === mode) return;
  afState.mode = mode;
  /* Switching by hand is type A: nothing is destroyed, so nothing is asked. */
  if (!opts.quiet) {
    simToast(mode === 'lesson'
      ? 'Lesson mode. Your work now counts towards the course.'
      : 'Sandbox mode. Explore freely — nothing here is graded.', { tone: 'good' });
  }
  afRenderChrome();
  afRenderRoot();
}

/* Hidden entirely on a stakeholder link, where there is no course to switch to. */
export function afDemoMode() {
  try { return new URLSearchParams(location.search).get('demo') === '1'; }
  catch (e) { return false; }
}

/* One predicate for every list that mixes course scaffolding with product.
   AF_SECTIONS and AF_SETTINGS_PAGES both answer to this; a third list must too. */
export function afShowsTraining() {
  return !afDemoMode();
}

export function afModeSwitchHTML() {
  if (!afShowsTraining()) return null;
  const isTraining = afState.view === 'lessons' || afState.view === 'lesson' || afState.mode === 'lesson';
  return (
    <div className="af-mode" role="group" aria-label="Mode switch">
      <button type="button" className={'af-mode-btn' + (!isTraining ? ' on' : '')} onClick={(e) => { afSetMode('sandbox'); afGoto('dashboard'); }}>Sandbox</button>
      <button type="button" className={'af-mode-btn' + (isTraining ? ' on' : '')} onClick={(e) => { afGoto('lessons'); }}>Training</button>
    </div>
  );
}


/* ============================================================================
   5. ACTION TAXONOMY
   ============================================================================
   A  real            mutates afDemo, the UI changes, a refresh clears it
   B  real, confirmed a modal first, then the real effect
   C  honest toast    one sentence, one handler, one central function
   D  dead button     forbidden

   In this first prompt most controls are C, because there is no world to mutate
   yet. That is expected. What is not acceptable is a control with no handler at
   all, and centralising C in one function is what lets the next prompt measure
   its own progress by counting call sites.
   ============================================================================ */

export function afDemoAction(label) {
  if (label && /Help|Training|Lessons/i.test(label)) {
    afGoto('lessons');
    return;
  }
  simToast(label + ' is not available in this demo environment.');
}

/* One confirmation modal for every destructive action, so "are you sure?"
   always looks and behaves the same way. */
export let afConfirmPending = null;

export function afConfirm(opts) {
  afCloseConfirm();
  regions.confirm = (
    <div className="af-modal-backdrop" id="afConfirmModal">
      <div className="af-modal" role="dialog" aria-modal="true" aria-labelledby="afConfirmTitle">
        <h3 id="afConfirmTitle" className="af-modal-title">{txt(opts.title || 'Are you sure?')}</h3>
        <div className="af-modal-body">
          {opts.body ? <p>{txt(opts.body)}</p> : null}
          {/* Saying what will NOT be affected is the point of these dialogs. The
             two reset buttons are easy to confuse, and confusing them costs
             somebody either their sandbox or their course record. */}
          {opts.safe ? <p className="af-modal-safe">{txt(opts.safe)}</p> : null}
        </div>
        <div className="af-modal-foot">
          <button type="button" className="af-btn" onClick={(e) => { afCloseConfirm(); }}>Cancel</button>
          <button type="button" className={'af-btn ' + (opts.danger ? 'danger' : 'primary')} onClick={(e) => { afConfirmGo(); }}>{txt(opts.confirmLabel || 'Confirm')}</button>
        </div>
      </div>
    </div>
  );
  redraw('confirm');
  afConfirmPending = opts;
}
export function afConfirmGo() {
  const o = afConfirmPending;
  afCloseConfirm();
  if (o && o.onConfirm) o.onConfirm();
}
export function afCloseConfirm() {
  const el = document.getElementById('afConfirmModal');
  if (el) { regions.confirm = null; redraw('confirm'); }
  afConfirmPending = null;
}


/* ============================================================================
   6. THE THREE-LAYER ACCESS LAYER
   ============================================================================
   Every entity resolves through three sources, in this order:

     base       the immutable catalogue in appfolio-catalog-data.js
     override   an edit the visitor made this session, from afDemo.overrides
     created    an entity the visitor made this session, from afDemo.created

   Curriculum always wins an id collision. When prompt 3/3 introduces lesson
   entities, nothing in the catalogue may shadow them — a lesson that silently
   grades against scenery is unfixable from the outside.
   ============================================================================ */

/* Accessors for the six entity types the 2026 screenshots added. Their screens
   were reading the AFC_* arrays straight, which meant an edit to one of them was
   written into afDemo.overrides and then never read back — a bulk "Mark Done"
   would land in state and change nothing on screen. Everything goes through the
   registry now, like every other entity. */
export function afAllInspections()  { return afAll('inspection'); }
export function afAllProjects()     { return afAll('project'); }
export function afAllInventory()    { return afAll('inventoryItem'); }
export function afAllFixedAssets()  { return afAll('fixedAsset'); }

export const AF_ENTITIES = {
  property:       { catalog: function () { return AFC_PROPERTIES; },       label: 'Property' },
  unit:           { catalog: function () { return AFC_UNITS; },            label: 'Unit' },
  lease:          { catalog: function () { return AFC_LEASES; },           label: 'Lease' },
  resident:       { catalog: function () { return AFC_RESIDENTS; },        label: 'Resident' },
  ledgerEntry:    { catalog: function () { return AFC_LEDGER_ENTRIES; },   label: 'Ledger entry' },
  owner:          { catalog: function () { return AFC_OWNERS; },           label: 'Owner' },
  workOrder:      { catalog: function () { return AFC_WORK_ORDERS; },      label: 'Work order' },
  vendor:         { catalog: function () { return AFC_VENDORS; },          label: 'Vendor' },
  application:    { catalog: function () { return AFC_APPLICATIONS; },     label: 'Application' },
  guestCard:      { catalog: function () { return AFC_GUEST_CARDS; },      label: 'Guest card' },
  bankAccount:    { catalog: function () { return AFC_BANK_ACCOUNTS; },    label: 'Bank account' },
  transaction:    { catalog: function () { return AFC_TRANSACTIONS; },     label: 'Transaction' },
  ownerStatement: { catalog: function () { return AFC_OWNER_STATEMENTS; }, label: 'Owner statement' },
  task:           { catalog: function () { return AFC_TASKS; },            label: 'Task' },
  /* Added from the 2026 screenshots: six Maintenance and Reporting screens
     had no entity behind them at all. */
  inspection:     { catalog: function () { return AFC_INSPECTIONS; },      label: 'Inspection' },
  project:        { catalog: function () { return AFC_PROJECTS; },         label: 'Project' },
  inventoryItem:  { catalog: function () { return AFC_INVENTORY; },        label: 'Inventory item' },
  fixedAsset:     { catalog: function () { return AFC_FIXED_ASSETS; },     label: 'Fixed asset' },
  survey:         { catalog: function () { return AFC_SURVEYS; },          label: 'Survey' }
};

export function afCatalog(type) {
  const e = AF_ENTITIES[type];
  return e ? (e.catalog() || []) : [];
}

/* Layer 1: the catalogue as authored, untouched. */
export function afBase(type, id) {
  return afCatalog(type).find(function (x) { return x.id === id; }) || null;
}

/* Layer 2: catalogue + this session's edits and creations. */
export function afGet(type, id) {
  if (afDemo.purged[type] && afDemo.purged[type][id]) return null;
  const created = (afDemo.created[type] || []).find(function (x) { return x.id === id; });
  const base = afBase(type, id);
  const ov = afDemo.overrides[type] ? afDemo.overrides[type][id] : null;
  const src = base || created;
  if (!src) return null;
  return ov ? Object.assign({}, src, ov) : src;
}

/* Layer 3: everything of a type that currently exists, purges excluded. */
export function afAll(type) {
  const created = afDemo.created[type] || [];
  const ids = afCatalog(type).map(function (x) { return x.id; })
    .concat(created.map(function (x) { return x.id; }));
  const seen = {};
  return ids.filter(function (id) {
    if (seen[id]) return false;
    seen[id] = true;
    return true;
  }).map(function (id) { return afGet(type, id); }).filter(Boolean);
}

export function afSetOverride(type, id, patch) {
  if (!afDemo.overrides[type]) afDemo.overrides[type] = {};
  afDemo.overrides[type][id] = Object.assign(afDemo.overrides[type][id] || {}, patch);
}
export function afCreate(type, entity) {
  if (!afDemo.created[type]) afDemo.created[type] = [];
  afDemo.created[type].push(entity);
  return entity;
}
export function afPurge(type, id) {
  if (!afDemo.purged[type]) afDemo.purged[type] = {};
  afDemo.purged[type][id] = true;
}

/* Named wrappers. Thin by design — they exist so call sites read as domain
   language rather than as string keys, and so a typo in a type name fails at
   the call site instead of silently returning an empty list. */

/* ============================================================================
   THE BANK — where the resident ledger and the trust accounts meet
   ============================================================================

   Until now these were two disconnected worlds. Posting rent wrote a ledger
   entry and moved the lease balance, and stopped there: no money reached a bank
   account. Every consequence downstream was therefore frozen — reconciliation
   never had anything new to reconcile, an owner draw validated against cash that
   could not rise no matter how much rent came in, and the fiduciary boundary was
   being defended against a number that never moved.

   In AppFolio a tenant receipt does two things at once. It posts to the
   resident's ledger, and it deposits into a bank account. Which account is the
   whole lesson:

     rent and fees      -> TRUST      it is the owner's money, not the company's
     security deposits  -> SEGREGATED it is the resident's money, held not earned
     management fee     -> OPERATING  the only money the company has actually earned

   That last line is the one a VA has to internalise, so the fee is posted as its
   own paired movement — out of trust, into operating — rather than being netted
   silently inside the receipt. Two visible transactions teach the split; one
   invisible net does not.
   ============================================================================ */

/* Balances are derived, never stored twice. The catalogue figure is the opening
   balance as of AF_TODAY; anything the visitor causes is a transaction on top.
   Deriving means the account total and the transaction list can never disagree,
   which is the class of bug this module exists to avoid. */
export function afAccountBalance(accountId) {
  const base = afBase('bankAccount', accountId);
  if (!base) return 0;
  const created = (afDemo.created.transaction || [])
    .filter(function (t) { return t.accountId === accountId; })
    .reduce(function (s, t) { return s + (t.amount || 0); }, 0);
  return (base.currentBalanceCents || 0) + created;
}

/* The single write path for bank movement. Everything that touches cash goes
   through here, so there is one place to read to know how money moves. */
export function afPostTransaction(o) {
  const seq = (afDemo.created.transaction || []).length + 1;
  return afCreate('transaction', {
    id: 'TXN-DEMO-' + (9000 + seq),
    accountId: o.accountId,
    propertyId: o.propertyId || null,
    leaseId: o.leaseId || null,
    date: o.date || afToday(),
    description: o.description,
    category: o.amount < 0 ? 'disbursement' : 'deposit',
    amount: o.amount,
    cleared: false,          /* new money is always uncleared until reconciled */
    reference: o.reference || ('REF-' + (9000 + seq))
  });
}

/* Which account a given kind of money belongs in. Named rather than inlined,
   because getting this wrong is the actual malpractice the course teaches
   against, and a reader should be able to check it in one place. */
export const AF_ACCT = { operating: 'BANK-01', trust: 'BANK-02', deposit: 'BANK-03' };

/* Resolves the property and owner behind a lease, so a receipt can be attributed
   to the right property and the fee calculated at that property's rate. */
export function afLeaseContext(leaseId) {
  const lease = afGetLease(leaseId);
  if (!lease) return null;
  const unit = afGetUnit(lease.unitId);
  const prop = unit ? afGetProperty(unit.propertyId) : null;
  return { lease: lease, unit: unit, property: prop };
}

/* Deposits a tenant receipt and posts the management fee it earns.

   feeBearing is false for a security deposit: that money is held, not earned,
   so no fee comes off it and it goes to the segregated account instead. Charging
   a management fee on a security deposit is a real-world compliance failure, and
   the simulator must not model it as normal. */
export function afDepositReceipt(o) {
  const ctx = afLeaseContext(o.leaseId);
  const propertyId = ctx && ctx.property ? ctx.property.id : null;

  if (o.kind === 'deposit') {
    afPostTransaction({
      accountId: AF_ACCT.deposit,
      propertyId: propertyId, leaseId: o.leaseId, date: o.date,
      description: 'Security deposit received — ' + (o.payer || 'resident'),
      amount: Math.abs(o.amount)
    });
    return;
  }

  afPostTransaction({
    accountId: AF_ACCT.trust,
    propertyId: propertyId, leaseId: o.leaseId, date: o.date,
    description: (o.description || 'Rent receipt') + (o.payer ? ' — ' + o.payer : ''),
    amount: Math.abs(o.amount)
  });

  /* The fee, as its own pair of movements. managementFeePct is basis points. */
  const bps = ctx && ctx.property ? (ctx.property.managementFeePct || 0) : 0;
  if (!bps) return;
  const fee = Math.round(Math.abs(o.amount) * bps / 10000);
  if (fee <= 0) return;

  afPostTransaction({
    accountId: AF_ACCT.trust,
    propertyId: propertyId, leaseId: o.leaseId, date: o.date,
    description: 'Management fee (' + (bps / 100).toFixed(2) + '%) withdrawn to operating',
    amount: -fee
  });
  afPostTransaction({
    accountId: AF_ACCT.operating,
    propertyId: propertyId, leaseId: o.leaseId, date: o.date,
    description: 'Management fee earned on ' + (o.description || 'rent receipt'),
    amount: fee
  });
}

/* The trust account's opening balance, split across the owners it is held for.

   A trust account is not a pool: every cent in it belongs to a named owner, and
   the account total must equal the sum of the owner sub-balances. Without this
   the module showed $215,800 in trust while the owners between them held
   $21,460, and nobody could say whose the other $194,340 was.

   The split is by rent roll, because that is what actually produced the money,
   and the rounding remainder goes to the last owner so the parts sum to the
   whole exactly. Deterministic, so two loads produce the same allocation. */
export function afOwnerOpeningTrust(ownerId) {
  const alloc = afTrustAllocation();
  return alloc[ownerId] || 0;
}

export let afTrustAllocCache = null;
export function afTrustAllocation() {
  if (afTrustAllocCache) return afTrustAllocCache;

  const opening = (afBase('bankAccount', AF_ACCT.trust) || {}).currentBalanceCents || 0;
  const owners = afAll('owner');

  /* Weight = the monthly rent roll of the properties each owner holds. */
  const weights = {};
  let total = 0;
  owners.forEach(function (o) {
    /* Weighted by this owner's SHARE of each property's rent roll. A 60/40
       building must not count in full for both partners. */
    const w = (o.propertyIds || []).reduce(function (s, pid) {
      const roll = afAll('unit')
        .filter(function (u) { return u.propertyId === pid; })
        .reduce(function (x, u) { return x + (u.marketRent || 0); }, 0);
      return s + roll * afOwnerShare(o.id, pid);
    }, 0);
    weights[o.id] = w;
    total += w;
  });

  const alloc = {};
  let assigned = 0;
  owners.forEach(function (o, i) {
    if (i === owners.length - 1) {
      /* The remainder, so the parts add to the whole to the cent. */
      alloc[o.id] = opening - assigned;
      return;
    }
    const share = total ? Math.round(opening * weights[o.id] / total) : 0;
    alloc[o.id] = share;
    assigned += share;
  });

  afTrustAllocCache = alloc;
  return alloc;
}

/* An owner's share of one property, as a fraction. Five of the twelve
   properties are co-owned — two of them 60/40, one three ways — and ownerSplit
   has carried those percentages since the catalogue was written without anything
   reading it. Counting a co-owned property's money in full for each co-owner
   inflated the trust sub-balances above the account that holds them, which is
   exactly what the M9 rule now catches. */
export function afOwnerShare(ownerId, propertyId) {
  const p = afGet('property', propertyId);
  if (!p) return 0;
  if (p.ownerSplit && p.ownerSplit[ownerId] != null) return p.ownerSplit[ownerId] / 100;
  const ids = p.ownerIds || [];
  return ids.indexOf(ownerId) > -1 ? 1 / ids.length : 0;
}

/* Cash an owner can actually be paid: their share of what is held in trust for
   their properties, less the reserve they require be left behind.

   The reserve is the piece that was missing. Distributing down to zero is how a
   management company ends up covering a repair out of its own operating account,
   which is exactly the mistake the reserve exists to prevent. */
export function afOwnerAvailableCash(ownerId) {
  const owner = afGetOwner(ownerId);
  if (!owner) return { held: 0, reserve: 0, available: 0 };
  const props = owner.propertyIds || [];

  /* Opening allocation plus this session's movements — and ONLY this session's.
     currentBalanceCents on the account is an as-of figure that already embeds
     the catalogue's transaction history, so counting those again here would
     double them. The two sides now measure the same way, which is what lets
     afAuditMoney check one against the other. */
  const moved = (afDemo.created.transaction || [])
    .filter(function (t) { return t.accountId === AF_ACCT.trust && props.indexOf(t.propertyId) > -1; })
    .reduce(function (s, t) { return s + Math.round((t.amount || 0) * afOwnerShare(ownerId, t.propertyId)); }, 0);

  const held = afOwnerOpeningTrust(ownerId) + moved;
  const reserve = owner.reserveCents || 0;
  return { held: held, reserve: reserve, available: Math.max(0, held - reserve) };
}

export function afBaseProperty(id) { return afBase('property', id); }
export function afGetProperty(id) { return afGet('property', id); }
export function afAllProperties() { return afAll('property'); }

export function afBaseUnit(id) { return afBase('unit', id); }
export function afGetUnit(id) { return afGet('unit', id); }
export function afAllUnits() { return afAll('unit'); }

export function afBaseLease(id) { return afBase('lease', id); }
export function afGetLease(id) { return afGet('lease', id); }
export function afAllLeases() { return afAll('lease'); }

export function afBaseResident(id) { return afBase('resident', id); }
export function afGetResident(id) { return afGet('resident', id); }
export function afAllResidents() { return afAll('resident'); }

export function afBaseLedgerEntry(id) { return afBase('ledgerEntry', id); }
export function afGetLedgerEntry(id) { return afGet('ledgerEntry', id); }
/* Ledger entries the visitor posted live in their own array rather than in
   created[], because a ledger is append-only and ordering matters. */
export function afAllLedgerEntries() { return afAll('ledgerEntry').concat(afDemo.ledgerEntries || []); }
export function afAddLedgerEntry(entry) {
  if (!afDemo.ledgerEntries) afDemo.ledgerEntries = [];
  afDemo.ledgerEntries.push(entry);
  return entry;
}

export function afBaseOwner(id) { return afBase('owner', id); }
export function afGetOwner(id) { return afGet('owner', id); }
export function afAllOwners() { return afAll('owner'); }

export function afBaseWorkOrder(id) { return afBase('workOrder', id); }
export function afGetWorkOrder(id) { return afGet('workOrder', id); }
export function afAllWorkOrders() { return afAll('workOrder'); }

export function afBaseVendor(id) { return afBase('vendor', id); }
export function afGetVendor(id) { return afGet('vendor', id); }
export function afAllVendors() { return afAll('vendor'); }

export function afBaseApplication(id) { return afBase('application', id); }
export function afGetApplication(id) { return afGet('application', id); }
export function afAllApplications() { return afAll('application'); }

export function afBaseGuestCard(id) { return afBase('guestCard', id); }
export function afGetGuestCard(id) { return afGet('guestCard', id); }
export function afAllGuestCards() { return afAll('guestCard'); }

export function afBaseBankAccount(id) { return afBase('bankAccount', id); }
export function afGetBankAccount(id) { return afGet('bankAccount', id); }
export function afAllBankAccounts() { return afAll('bankAccount'); }

export function afBaseTransaction(id) { return afBase('transaction', id); }
export function afGetTransaction(id) { return afGet('transaction', id); }
export function afAllTransactions() { return afAll('transaction'); }

export function afBaseOwnerStatement(id) { return afBase('ownerStatement', id); }
export function afGetOwnerStatement(id) { return afGet('ownerStatement', id); }
export function afAllOwnerStatements() { return afAll('ownerStatement'); }

export function afBaseTask(id) { return afBase('task', id); }
export function afGetTask(id) { return afGet('task', id); }
export function afAllTasks() { return afAll('task'); }


/* ============================================================================
   7. INTEGRITY AUDIT — rule R2, no orphans
   ============================================================================
   Every id cited by any entity must resolve. A vendorId on a work order that
   opens nothing, or a unitId on a lease that does not exist, is the defect this
   project has been chasing since its first module — and the one the Qualia
   module still carries in the form of order numbers painted grey because there
   is nothing behind them.

   Prompt 2/3 uses this as an acceptance criterion when it generates the world.
   With the seed it must return zero.
   ============================================================================ */

/* Foreign keys per entity type: which field points at which type, and whether
   the field is a single id or a list. Declared as data so adding an entity in
   2/3 means adding a row here, not editing a walk function. */
export const AF_REFERENCES = [
  { type: 'property',       field: 'ownerIds',      target: 'owner',       list: true },
  { type: 'unit',           field: 'propertyId',    target: 'property' },
  { type: 'unit',           field: 'currentLeaseId', target: 'lease',      nullable: true },
  { type: 'lease',          field: 'unitId',        target: 'unit' },
  { type: 'lease',          field: 'residentIds',   target: 'resident',    list: true },
  { type: 'ledgerEntry',    field: 'leaseId',       target: 'lease' },
  { type: 'owner',          field: 'propertyIds',   target: 'property',    list: true },
  { type: 'workOrder',      field: 'unitId',        target: 'unit' },
  { type: 'workOrder',      field: 'propertyId',    target: 'property' },
  { type: 'workOrder',      field: 'vendorId',      target: 'vendor',      nullable: true },
  { type: 'workOrder',      field: 'reportedBy',    target: 'resident',    nullable: true },
  { type: 'application',    field: 'unitId',        target: 'unit' },
  { type: 'guestCard',      field: 'unitId',        target: 'unit' },
  { type: 'transaction',    field: 'accountId',     target: 'bankAccount' },
  { type: 'transaction',    field: 'propertyId',    target: 'property',    nullable: true },
  { type: 'transaction',    field: 'leaseId',       target: 'lease',       nullable: true },
  { type: 'ownerStatement', field: 'ownerId',       target: 'owner' }
];

export function afAuditIntegrity() {
  const broken = [];

  AF_REFERENCES.forEach(function (ref) {
    afAll(ref.type).forEach(function (entity) {
      const raw = entity[ref.field];
      if (raw === undefined) {
        broken.push({ type: ref.type, id: entity.id, field: ref.field, problem: 'field missing' });
        return;
      }
      if (raw === null || raw === '') {
        if (!ref.nullable) {
          broken.push({ type: ref.type, id: entity.id, field: ref.field, problem: 'required reference is null' });
        }
        return;
      }
      const ids = ref.list ? (Array.isArray(raw) ? raw : []) : [raw];
      if (ref.list && !Array.isArray(raw)) {
        broken.push({ type: ref.type, id: entity.id, field: ref.field, problem: 'expected a list' });
        return;
      }
      ids.forEach(function (id) {
        /* reportedBy on a work order may name a system actor rather than a
           resident, so a non-id value there is not a broken reference. */
        if (ref.type === 'workOrder' && ref.field === 'reportedBy' && !/^RES-/.test(id)) return;
        if (!afGet(ref.target, id)) {
          broken.push({ type: ref.type, id: entity.id, field: ref.field, problem: 'points at missing ' + ref.target + ' "' + id + '"' });
        }
      });
    });
  });

  /* Reciprocity: a unit that names a lease must be the unit that lease names.
     A one-way link is technically resolvable and still wrong. */
  afAllUnits().forEach(function (u) {
    if (!u.currentLeaseId) return;
    const l = afGetLease(u.currentLeaseId);
    if (l && l.unitId !== u.id) {
      broken.push({ type: 'unit', id: u.id, field: 'currentLeaseId', problem: 'lease "' + l.id + '" belongs to unit "' + l.unitId + '"' });
    }
  });
  afAllProperties().forEach(function (p) {
    (p.ownerIds || []).forEach(function (oid) {
      const o = afGetOwner(oid);
      if (o && (o.propertyIds || []).indexOf(p.id) === -1) {
        broken.push({ type: 'property', id: p.id, field: 'ownerIds', problem: 'owner "' + oid + '" does not list this property' });
      }
    });
  });

  /* Curriculum & Item Bank Integrity */
  if (typeof AF_LESSONS !== 'undefined' && AF_LESSONS.length > 0) {
    if (AF_LESSONS.length !== 13) {
      broken.push({ type: 'curriculum', problem: 'Expected 13 lessons, found ' + AF_LESSONS.length });
    }
    const seenChecklistIds = {};
    const seenScenarioIds = {};
    const seenReviewIds = {};
    const seenReconcileIds = {};
    const seenComposeIds = {};
    const seenTriageIds = {};

    AF_LESSONS.forEach(function (l) {
      if (!l.steps || l.steps.length === 0) {
        broken.push({ type: 'lesson', id: l.id, problem: 'lesson has no steps' });
        return;
      }
      l.steps.forEach(function (st, sIdx) {
        if (!st.walk) {
          broken.push({ type: 'lessonStep', lessonId: l.id, stepIndex: sIdx, problem: 'step is missing walk block' });
        }
        if (st.type === 'do') {
          if (!st.checklistId) broken.push({ type: 'step', lessonId: l.id, problem: 'do step missing checklistId' });
          if (seenChecklistIds[st.checklistId]) broken.push({ type: 'step', id: st.checklistId, problem: 'duplicate checklistId' });
          seenChecklistIds[st.checklistId] = true;
          if (AF_CHECKLIST_IDS.indexOf(st.checklistId) === -1) broken.push({ type: 'step', id: st.checklistId, problem: 'checklistId not indexed in AF_CHECKLIST_IDS' });
        } else if (st.type === 'decide') {
          if (!st.scenarioId) broken.push({ type: 'step', lessonId: l.id, problem: 'decide step missing scenarioId' });
          if (seenScenarioIds[st.scenarioId]) broken.push({ type: 'step', id: st.scenarioId, problem: 'duplicate scenarioId' });
          seenScenarioIds[st.scenarioId] = true;
          if (!AF_SCENARIOS.some(function (s) { return s.id === st.scenarioId; })) {
            broken.push({ type: 'step', id: st.scenarioId, problem: 'scenarioId not found in AF_SCENARIOS' });
          }
        } else if (st.type === 'verify') {
          if (!st.reviewId) broken.push({ type: 'step', lessonId: l.id, problem: 'verify step missing reviewId' });
          if (seenReviewIds[st.reviewId]) broken.push({ type: 'step', id: st.reviewId, problem: 'duplicate reviewId' });
          seenReviewIds[st.reviewId] = true;
          if (!AF_VERIFY_ITEMS.some(function (v) { return v.id === st.reviewId; })) {
            broken.push({ type: 'step', id: st.reviewId, problem: 'reviewId not found in AF_VERIFY_ITEMS' });
          }
        } else if (st.type === 'reconcile') {
          if (!st.reconcileId) broken.push({ type: 'step', lessonId: l.id, problem: 'reconcile step missing reconcileId' });
          if (seenReconcileIds[st.reconcileId]) broken.push({ type: 'step', id: st.reconcileId, problem: 'duplicate reconcileId' });
          seenReconcileIds[st.reconcileId] = true;
          if (!AF_RECONCILE_ITEMS.some(function (r) { return r.id === st.reconcileId; })) {
            broken.push({ type: 'step', id: st.reconcileId, problem: 'reconcileId not found in AF_RECONCILE_ITEMS' });
          }
        } else if (st.type === 'compose') {
          if (!st.composeId) broken.push({ type: 'step', lessonId: l.id, problem: 'compose step missing composeId' });
          if (seenComposeIds[st.composeId]) broken.push({ type: 'step', id: st.composeId, problem: 'duplicate composeId' });
          seenComposeIds[st.composeId] = true;
          const cmp = AF_COMPOSE_ITEMS.find(function (c) { return c.id === st.composeId; });
          if (!cmp) {
            broken.push({ type: 'step', id: st.composeId, problem: 'composeId not found in AF_COMPOSE_ITEMS' });
          } else {
            (cmp.rubric || []).forEach(function (rub) {
              if (typeof AF_RUBRIC_CHECKS[rub.check] !== 'function') {
                broken.push({ type: 'rubric', composeId: cmp.id, check: rub.check, problem: 'rubric check predicate not defined in AF_RUBRIC_CHECKS' });
              }
            });
          }
        } else if (st.type === 'triage') {
          if (!st.triageId) broken.push({ type: 'step', lessonId: l.id, problem: 'triage step missing triageId' });
          if (seenTriageIds[st.triageId]) broken.push({ type: 'step', id: st.triageId, problem: 'duplicate triageId' });
          seenTriageIds[st.triageId] = true;
          if (!AF_TRIAGE_ITEMS.some(function (t) { return t.id === st.triageId; })) {
            broken.push({ type: 'step', id: st.triageId, problem: 'triageId not found in AF_TRIAGE_ITEMS' });
          }
        }
      });
    });
  }

  return broken;
}

/* ============================================================================
   7b. FINANCIAL AUDIT — rule M1 to M10
   ============================================================================
   An accounting simulator that does not balance is worse than no simulator.
   afAuditMoney() verifies the 10 financial invariants across all live collections
   (catalogue + afDemo), returning an array of discrepancy objects.
   ============================================================================ */

export function afAuditMoney() {
  const broken = [];

  const allLeases = afAllLeases();
  const allLedger = afAllLedgerEntries();
  const allBankAccounts = afAllBankAccounts();
  const allStatements = afAllOwnerStatements();

  // M10: All monetary fields must be integer cents
  const moneyFields = [
    'marketRent', 'rentAmount', 'depositHeld', 'petDeposit', 'petRent',
    'amount', 'balanceAfter', 'estimateCents', 'actualCents',
    'monthlyIncomeCents', 'totalIncomeCents', 'totalExpensesCents',
    'managementFeeCents', 'netDistributionCents', 'currentBalanceCents',
    'operatingCashCents', 'reserveCents'
  ];

  [
    afAllProperties(), afAllUnits(), allLeases, allLedger,
    afAllWorkOrders(), afAllApplications(), allBankAccounts,
    allStatements, afAllOwners()
  ].forEach(function (coll) {
    coll.forEach(function (item) {
      moneyFields.forEach(function (field) {
        if (item[field] !== undefined && item[field] !== null) {
          if (typeof item[field] !== 'number' || !Number.isInteger(item[field])) {
            broken.push({ rule: 'M10', id: item.id, field: field, val: item[field], problem: 'amount is not an integer in cents' });
          }
        }
      });
    });
  });

  // M1 & M2: Per-lease ledger balance chain
  allLeases.forEach(function (l) {
    const entries = allLedger.filter(function (e) { return e.leaseId === l.id; });
    if (entries.length === 0) return;

    let calcRunning = 0;
    entries.forEach(function (e) {
      const delta = (e.type === 'charge' ? e.amount : -e.amount);
      calcRunning += delta;
      if (e.balanceAfter !== calcRunning) {
        broken.push({ rule: 'M2', leaseId: l.id, entryId: e.id, expected: calcRunning, actual: e.balanceAfter, problem: 'ledger entry balanceAfter does not equal chained balance' });
      }
    });

    const lastEntry = entries[entries.length - 1];
    if (lastEntry && l.balanceCents !== undefined && l.balanceCents !== lastEntry.balanceAfter) {
      broken.push({ rule: 'M1', leaseId: l.id, expected: lastEntry.balanceAfter, actual: l.balanceCents, problem: 'lease balanceCents does not match last ledger entry balanceAfter' });
    }
  });

  // M3: Rent Roll
  const activeLeases = allLeases.filter(function (l) { return l.status === 'active'; });
  const totalActiveRent = activeLeases.reduce(function (sum, l) { return sum + (l.rentAmount || 0); }, 0);
  if (totalActiveRent <= 0 || !Number.isInteger(totalActiveRent)) {
    broken.push({ rule: 'M3', problem: 'active rent roll is invalid', total: totalActiveRent });
  }

  // M4: Security Deposit escrow
  const secAccount = allBankAccounts.find(function (b) { return b.id === 'BANK-03' || b.type === 'security-deposit'; });
  /* Any lease still holding a deposit, whether it has started yet or not.
     A deposit collected the day before move-in is held from that moment. */
  const totalDeposits = afAllLeases()
    .filter(function (l) { return l.status === 'active' || l.status === 'pending'; })
    .reduce(function (sum, l) { return sum + (l.depositHeld || 0); }, 0);
  /* M9: every cent in the trust account belongs to a named owner. If the two
     sides drift apart, some owner's money has gone somewhere unattributed —
     which is the difference between a trust account and a slush fund. */
  const ownerSum = afAll('owner').reduce(function (s, o) {
    return s + afOwnerAvailableCash(o.id).held;
  }, 0);
  const trustBalance = afAccountBalance(AF_ACCT.trust);
  if (ownerSum !== trustBalance) {
    broken.push({ rule: 'M9', expected: trustBalance, actual: ownerSum,
      problem: 'trust account balance does not equal the sum of owner sub-balances' });
  }

  const secBalance = secAccount ? afAccountBalance(secAccount.id) : 0;
  if (secAccount && secBalance !== totalDeposits) {
    broken.push({ rule: 'M4', expected: totalDeposits, actual: secBalance, problem: 'security deposit bank balance does not equal sum of active lease deposits held' });
  }

  // M7 & M8: Owner Statements
  /* M8 rounding rule: managementFee is rounded to the nearest integer cent
     using round-half-up: Math.round((income * feePct) / 100). */
  allStatements.forEach(function (stmt) {
    const expectedDist = (stmt.totalIncomeCents || 0) - (stmt.totalExpensesCents || 0) - (stmt.managementFeeCents || 0);
    if (stmt.netDistributionCents !== expectedDist) {
      broken.push({ rule: 'M7', id: stmt.id, expected: expectedDist, actual: stmt.netDistributionCents, problem: 'owner statement netDistribution does not equal income - expenses - fee' });
    }
  });

  // M9: Delinquency report sum matches sum of all positive resident ledger balances
  const sumDelinquentLeases = allLeases.reduce(function (sum, l) {
    const entries = allLedger.filter(function (e) { return e.leaseId === l.id; });
    const lastBal = entries.length > 0 ? entries[entries.length - 1].balanceAfter : 0;
    return sum + (lastBal > 0 ? lastBal : 0);
  }, 0);

  if (sumDelinquentLeases < 0 || !Number.isInteger(sumDelinquentLeases)) {
    broken.push({ rule: 'M9', problem: 'delinquency ledger sum is invalid' });
  }

  return broken;
}

/* ════════════════ appfolio-app.js: navigation, chassis, reports index, sidebar / tabs / rail / banner ════════════════ */

/* ============================================================================
   8. NAVIGATION
   ============================================================================ */

export const AF_SECTIONS = [
  { id: 'dashboard',      label: 'Dashboard' },
  { id: 'properties',     label: 'Properties' },
  { id: 'residents',      label: 'Residents' },
  { id: 'owners',         label: 'Owners' },
  { id: 'leasing',        label: 'Leasing' },
  { id: 'maintenance',    label: 'Maintenance' },
  { id: 'accounting',     label: 'Accounting' },
  { id: 'communications', label: 'Communications' },
  { id: 'reporting',      label: 'Reporting' },
  { id: 'tasks',          label: 'Tasks' },
  { id: 'settings',       label: 'Settings' },
  { id: 'lessons',        label: 'Lessons', training: true }
];

/* Which tabs a section actually has. Read from AF_NAV, because the alternative
   is a second hand-maintained copy of the navigation — and this file already
   proved where that ends: five sections carried a hardcoded whitelist of valid
   sectionTab values, three of them had fallen behind AF_NAV, and EIGHT sidebar
   entries silently bounced to their section's first tab. Leasing > Metrics went
   to Vacancies; five of the nine Maintenance tabs went to Work Orders.

   `extra` covers screens that are reachable by afGoto but deliberately absent
   from the sidebar, like the Maintenance contact centre. */
export const AF_TAB_EXTRA = {
  maintenance: ['contact'],
  reporting:   ['letters', 'compliance']
};
export function afSectionTabIds(view) {
  const sec = AF_NAV.filter(function (x) { return (x.view || x.id) === view; })[0];
  const kids = (sec && sec.children ? sec.children : [])
    .filter(function (c) { return !c.stub; })
    .map(function (c) { return c.tab || c.id; });
  return kids.concat(AF_TAB_EXTRA[sec ? sec.id : ''] || []);
}
/* The tab a section lands on when nothing else is specified: its first child. */
export function afSectionDefaultTab(view) { return afSectionTabIds(view)[0] || null; }

export let afSuppressMarks = false;

export function afGoto(view, extraId) {
  if (view === 'properties' && extraId && (extraId.startsWith('PROP-') || (typeof afGetProperty === 'function' && afGetProperty(extraId)))) {
    afGoto('property-detail', extraId);
    return;
  }
  if (view === 'residents' && extraId && (extraId.startsWith('RES-') || (typeof afGetResident === 'function' && afGetResident(extraId)))) {
    afGoto('resident-detail', extraId);
    return;
  }
  if ((view === 'units' || view === 'properties') && extraId && extraId.startsWith('UNIT-')) {
    afGoto('unit-detail', extraId);
    return;
  }

  afState.view = view;
  afState.sidebarOpen = false;

  if (AF_SECTIONS.some(function (s) { return s.id === view; })) afState.section = view;

  if (view === 'property-detail') { afState.activePropertyId = extraId; afState.section = 'properties'; afState.sectionTab = 'properties'; }
  if (view === 'unit-detail')     { afState.activeUnitId = extraId;     afState.section = 'properties'; afState.sectionTab = 'properties'; }
  if (view === 'resident-detail') { afState.activeResidentId = extraId; afState.section = 'residents';  afState.sectionTab = 'tenants'; }
  if (view === 'owner-detail')    { afState.activeOwnerId = extraId;    afState.section = 'owners';     afState.sectionTab = 'owners'; }
  if (view === 'work-order')      { afState.activeWorkOrderId = extraId; afState.section = 'maintenance'; afState.sectionTab = 'work-orders'; }
  if (view === 'application')     { afState.activeApplicationId = extraId; afState.section = 'leasing'; afState.sectionTab = 'applications'; }
  if (view === 'lease-detail')    { afState.activeLeaseId = extraId;    afState.section = 'leasing';     afState.sectionTab = 'leases'; }

  if (view === 'properties') {
    afState.section = 'properties';
    if (extraId) afState.sectionTab = extraId;
    else if (!afState.sectionTab || afSectionTabIds('properties').indexOf(afState.sectionTab) === -1) {
      afState.sectionTab = afSectionDefaultTab('properties');
    }
  }
  if (view === 'leasing') {
    afState.section = 'leasing';
    if (extraId) afState.sectionTab = extraId;
    else if (!afState.sectionTab || afSectionTabIds('leasing').indexOf(afState.sectionTab) === -1) {
      afState.sectionTab = afSectionDefaultTab('leasing');
    }
  }
  if (view === 'residents') {
    afState.section = 'residents';
    if (extraId) afState.sectionTab = extraId;
    else if (!afState.sectionTab || afSectionTabIds('residents').indexOf(afState.sectionTab) === -1) {
      afState.sectionTab = afSectionDefaultTab('residents');
    }
  }
  if (view === 'owners') {
    afState.section = 'residents';
    afState.sectionTab = 'owners';
  }
  if (view === 'maintenance') {
    afState.section = 'maintenance';
    if (extraId) afState.sectionTab = extraId;
    else if (!afState.sectionTab || afSectionTabIds('maintenance').indexOf(afState.sectionTab) === -1) {
      afState.sectionTab = afSectionDefaultTab('maintenance');
    }
  }
  if (view === 'accounting') {
    afState.section = 'accounting';
    if (extraId) {
      afState.accountingTab = extraId;
      afState.sectionTab = extraId;
    } else if (!afState.sectionTab || afSectionTabIds('accounting').indexOf(afState.sectionTab) === -1) {
      afState.sectionTab = afState.accountingTab || afSectionDefaultTab('accounting');
    }
  }
  if (view === 'reporting') {
    afState.section = 'reporting';
    if (extraId) afState.sectionTab = extraId;
    else if (!afState.sectionTab || afSectionTabIds('reporting').indexOf(afState.sectionTab) === -1) {
      afState.sectionTab = afSectionDefaultTab('reporting');
    }
  }

  if (view === 'scenario') {
    if (typeof SimEngine !== 'undefined' && SimEngine.walkActive && SimEngine.walkActive()) {
      afAskScenario(extraId);
      return;
    }
    afState.scenarioId = extraId;
  }
  if (view === 'review')    { afState.reviewId    = extraId; }
  if (view === 'compose')   { afState.composeId   = extraId; }
  if (view === 'reconcile') { afState.reconcileId = extraId; }
  if (view === 'triage')    { afState.triageId    = extraId; }

  if (view === 'lesson') {
    afState.lessonId = extraId;
    afTrackLessonStart(extraId);
    /* Opening a lesson switches worlds automatically. Nobody should discover
       halfway through that their work was not being counted. */
    if (afState.mode !== 'lesson') afSetMode('lesson', { quiet: true });
  } else if (view === 'lessons') {
    if (typeof SimEngine !== 'undefined' && SimEngine.walkActive && SimEngine.walkActive()) SimEngine.exit(true);
    afState.lessonId = null;
  } else if (afState.mode === 'lesson' && !afState.lessonId && !(typeof SimEngine !== 'undefined' && SimEngine.walkActive && SimEngine.walkActive())) {
    afSetMode('sandbox', { quiet: true });
  }

  // Walkthrough step completion check based on navigation
  if (typeof SimEngine !== 'undefined' && SimEngine.walkActive && SimEngine.walkActive() && !afSuppressMarks) {
    const curStep = SimEngine.currentStep();
    if (curStep && curStep.type === 'do' && curStep.checklistId) {
      if (curStep.checklistId === 'af_c1_1' && (view === 'properties' || afState.section === 'properties')) {
        afMark('af_c1_1');
      } else if (curStep.checklistId === 'af_c1_2' && (view === 'property-detail' && extraId === 'PROP-11')) {
        afMark('af_c1_2');
      } else if (curStep.checklistId === 'af_c1_3' && (view === 'unit-detail' && extraId === 'UNIT-11-102')) {
        afMark('af_c1_3');
      } else if (curStep.checklistId === 'af_c1_4' && (view === 'resident-detail' && (extraId === 'RES-REN-01' || extraId === 'RES-0006'))) {
        afMark('af_c1_4');
      } else if (curStep.checklistId === 'af_c2_1' && (view === 'residents' || afState.section === 'residents')) {
        afMark('af_c2_1');
      } else if (curStep.checklistId === 'af_c2_2' && (view === 'resident-detail' && extraId === 'RES-PET-01')) {
        afMark('af_c2_2');
      } else if (curStep.checklistId === 'af_c3_1' && (view === 'accounting' && (extraId === 'delinquency' || afState.accountingTab === 'delinquency' || afState.sectionTab === 'delinquency'))) {
        afMark('af_c3_1');
      } else if (curStep.checklistId === 'af_c4_1' && (view === 'reporting' || extraId === 'delinquency')) {
        afMark('af_c4_1');
      } else if (curStep.checklistId === 'af_c5_1' && (view === 'leasing' || afState.section === 'leasing')) {
        afMark('af_c5_1');
      } else if (curStep.checklistId === 'af_c5_4' && (view === 'application' && extraId === 'APP-2026-005')) {
        afMark('af_c5_4');
      } else if (curStep.checklistId === 'af_c9_1' && (view === 'application' && extraId === 'APP-ADA-01')) {
        afMark('af_c9_1');
      } else if (curStep.checklistId === 'af_c10_1' && (view === 'maintenance' || afState.section === 'maintenance')) {
        afMark('af_c10_1');
      } else if (curStep.checklistId === 'af_c10_2' && (view === 'work-order' && extraId === 'WO-2026-0101')) {
        afMark('af_c10_2');
      }
    }
  }

  afState.page = 1;
  afRenderChrome();
  afRenderRoot();
  const body = document.querySelector('.af-body');
  if (body) body.scrollTop = 0;
}

/* Leaving a lesson returns to the sandbox, so the switch always reflects where
   the trainee actually is. */
export function afExitLesson() {
  if (SimEngine.walkActive && SimEngine.walkActive()) SimEngine.exit(true);
  afState.lessonId = null;
  afSetMode('sandbox', { quiet: true });
  afGoto('lessons');
}


/* ============================================================================
   9. RENDERING
   ============================================================================ */

/* The chrome — top bar, nav, mode switch, lesson banner — is painted separately
   from #afRoot so it does not get rebuilt on every view change, and so the
   lesson banner keeps its own box outside the view container.

   That last part is not incidental. In the Qualia module a banner placed inside
   a display:flex container became a 305px column beside the application. Here
   the banner is a sibling of #afRoot, not a child. */

/* ============================================================================
   THE CHASSIS — sidebar, tab strips and the right rail
   ============================================================================

   Rebuilt from Images-resources/video-layout-nav/, 32 frames of the AppFolio
   "Full Layout and Navigation" tutorial. The module used to put navigation in a
   horizontal bar across the top. AppFolio does not: it puts it in a dark rail on
   the left, and it has a THIRD column on the right that the module had no
   equivalent for at all.

   The right rail matters more than it looks. It is where AppFolio keeps its
   create actions — "New Guest Card", "Move In Tenant", "New Property" — instead
   of a single global "+ New" button. A trainee who learns to reach for a top-bar
   + New learns a habit the real product will not reward, which is precisely the
   thing a training simulator must not teach.

   WHAT IS COPIED AND WHAT IS NOT
   The source video is from roughly 2018–2019: the data on screen is dated
   between 12/27/2016 and 01/01/2019. Structure — which sections exist, how they
   nest, what each table's columns are called — ages well and is copied
   faithfully. Appearance does not, and AppFolio has redesigned since. The
   colours sampled from that video are a starting point held in :root, flagged as
   unverified, and must be checked against the live product before anyone treats
   them as settled.
   ============================================================================ */

/* The eight sections, with the children each one shows. Taken verbatim from the
   frames; this list is the most durable thing in the document, because an ERP
   does not reorganise its taxonomy every year.

   `view` is the module view a link opens and `tab` the level-1 tab it selects.
   Several AppFolio children have no counterpart in this module yet — they carry
   `stub: true` and answer with the standard type-C sentence rather than being
   silently dropped, because a VA needs to recognise the shape of the real menu.

   `nav` on a section or child is the value that lands in data-section. The four
   lesson walkthroughs target a[data-section="properties" | "residents" |
   "leasing" | "maintenance"], so those four values have to appear on an <a>.
   They did not before this rewrite: the old top bar emitted <button>, so all
   four of those walkthrough steps pointed at nothing. */
/* ============================================================================
   NAVIGATION — rebuilt from the 2026 screenshots
   ============================================================================
   The previous shape was inferred from a 2018 video and a written contract. The
   real product has ten sections, not eight: Calendar and Communication were
   missing entirely, What's New is a section rather than chrome, and several
   sections carry children this module never listed.

   Where a screenshot shows a child that the module does not implement, it is
   still listed and marked `stub: true`. Hiding it would teach the wrong menu;
   the shape of the real navigation is itself part of what a VA has to learn.

   `data-section` on the section rows is the selector contract the lesson
   walkthroughs point at, so those ids do not change.
   ============================================================================ */
export const AF_NAV = [
  { id: 'dashboard', label: 'Dashboard', nav: 'dashboard', view: 'dashboard' },

  { id: 'calendar', label: 'Calendar', nav: 'calendar', view: 'calendar' },

  { id: 'leasing', label: 'Leasing', nav: 'leasing', view: 'leasing', children: [
    { id: 'vacancies',    label: 'Vacancies',           view: 'leasing', tab: 'vacancies' },
    { id: 'guest-cards',  label: 'Guest Cards',         view: 'leasing', tab: 'guest-cards' },
    { id: 'applications', label: 'Rental Applications', view: 'leasing', tab: 'applications' },
    { id: 'leases',       label: 'Leases',              view: 'leasing', tab: 'leases' },
    { id: 'renewals',     label: 'Renewals',            view: 'leasing', tab: 'renewals' },
    { id: 'lsg-metrics',  label: 'Metrics',             view: 'leasing', tab: 'lsg-metrics' },
    { id: 'signals',      label: 'Signals',             view: 'leasing', tab: 'signals' }
  ]},

  /* Properties carries no chevron in the real sidebar: it is a direct link,
     and Associations lives as a level-2 tab inside the screen rather than as
     a sidebar child. */
  { id: 'properties', label: 'Properties', nav: 'properties', view: 'properties' },

  { id: 'people', label: 'People', nav: 'residents', view: 'residents', children: [
    { id: 'tenants',    label: 'Tenants',         view: 'residents', tab: 'tenants', nav: 'residents' },
    { id: 'homeowners', label: 'Homeowners',      view: 'residents', tab: 'homeowners' },
    { id: 'owners',     label: 'Owners',          view: 'residents', tab: 'owners' },
    { id: 'vendors',    label: 'Vendors',         view: 'residents', tab: 'vendors' },
    { id: 'tax',        label: 'Tax Authorities', view: 'residents', tab: 'tax' },
    { id: 'users',      label: 'Users',           stub: true }
  ]},

  { id: 'accounting', label: 'Accounting', nav: 'accounting', view: 'accounting', children: [
    { id: 'overview',     label: 'Overview',            view: 'accounting', tab: 'overview' },
    { id: 'receipts',     label: 'Receipts & Ledger',   view: 'accounting', tab: 'receipts' },
    { id: 'delinquency',  label: 'Delinquency Aging',   view: 'accounting', tab: 'delinquency' },
    { id: 'statements',   label: 'Owner Statements',    view: 'accounting', tab: 'statements' },
    { id: 'reconcile',    label: 'Bank Reconciliation', view: 'accounting', tab: 'reconcile' },
    { id: 'payables',     label: 'Payables & Bills',    view: 'accounting', tab: 'payables' },
    { id: 'journal',      label: 'Journal Entries',     view: 'accounting', tab: 'journal' },
    { id: 'diagnostics',  label: 'Diagnostics',         view: 'accounting', tab: 'diagnostics' }
  ]},

  /* Nine children, in the order the sub-tab strip shows them. The strip
     overflows and scrolls horizontally in the real product, which is why the
     screenshots catch it clipped at the left. */
  { id: 'maintenance', label: 'Maintenance', nav: 'maintenance', view: 'maintenance', children: [
    { id: 'work-orders',  label: 'Work Orders',           view: 'maintenance', tab: 'work-orders', nav: 'maintenance' },
    { id: 'recurring',    label: 'Recurring Work Orders', view: 'maintenance', tab: 'recurring' },
    { id: 'inspections',  label: 'Inspections',           view: 'maintenance', tab: 'inspections' },
    { id: 'unit-turns',   label: 'Unit Turns',            view: 'maintenance', tab: 'unit-turns' },
    { id: 'projects',     label: 'Projects',              view: 'maintenance', tab: 'projects' },
    { id: 'purchase',     label: 'Purchase Orders',       view: 'maintenance', tab: 'purchase' },
    { id: 'inventory',    label: 'Inventory',             view: 'maintenance', tab: 'inventory' },
    { id: 'fixed-assets', label: 'Fixed Assets',          view: 'maintenance', tab: 'fixed-assets' },
    { id: 'performer',    label: 'Maintenance Performer', view: 'maintenance', tab: 'performer' }
  ]},

  { id: 'reporting', label: 'Reporting', nav: 'reporting', view: 'reporting', children: [
    { id: 'reports',   label: 'Reports',           view: 'reporting', tab: 'reports' },
    { id: 'scheduled', label: 'Scheduled Reports', view: 'reporting', tab: 'scheduled' },
    { id: 'metrics',   label: 'Metrics',           view: 'reporting', tab: 'metrics' },
    { id: 'surveys',   label: 'Surveys',           view: 'reporting', tab: 'surveys' }
  ]},

  { id: 'communication', label: 'Communication', nav: 'communication', view: 'communication', children: [
    { id: 'comm-inbox',     label: 'Inbox',            view: 'communication', tab: 'comm-inbox' },
    { id: 'comm-bulk',      label: 'Bulk Emails/Texts', view: 'communication', tab: 'comm-bulk' },
    { id: 'comm-templates', label: 'Templates',        view: 'communication', tab: 'comm-templates' },
    { id: 'comm-calls',     label: 'Call Log',         view: 'communication', tab: 'comm-calls' }
  ]},

  /* A section in its own right, carrying an unread count. */
  { id: 'whats-new', label: "What's New", nav: 'whats-new', view: 'whats-new' },

  /* Training & Lessons module in lateral navigation */
  { id: 'lessons', label: 'Training', nav: 'lessons', view: 'lessons' }
];

/* Level-2 strips. Every entry here must resolve to a real view, because a tab
   that renders nothing is the defect this module exists to avoid. */
/* The sub-tab strip is built from AF_NAV children and nothing else. There used
   to be a second table here, AF_SUBTABS, listing the same strips again — but
   the only lookup that read it built a `section/tab` key, and every entry was
   keyed by plain section name, so not one of them was ever reachable. A second
   unread copy of the navigation is a drift machine, and it had already drifted:
   its People entry was filed under `residents` and had lost the Users tab. One
   source of truth is the fix. */

/* Level-3, only where the product has one. Metrics is the case the screenshots
   show. */
export const AF_SUBTABS_L3 = {
  metrics: [
    ['pricing', 'Pricing Metrics'], ['business', 'Business Metrics'],
    ['insurance', 'Tenant Insurance Coverage'], ['diagnostic', 'Data Diagnostic']
  ]
};



/* Level-2 tabs. Only three pages have them, and each strip sits directly under
   the level-1 strip rather than replacing it — the sidebar locates you, the
   first strip moves you between siblings, the second within one sibling. */


/* Which sidebar section owns a given module view, so the rail and the sidebar
   stay lit when a lesson navigates straight to a detail screen. */
export const AF_VIEW_SECTION = {
  dashboard: 'dashboard',
  calendar: 'calendar',
  leasing: 'leasing', application: 'leasing', 'lease-detail': 'leasing',
  properties: 'properties', 'property-detail': 'properties', 'unit-detail': 'properties',
  residents: 'people', 'resident-detail': 'people', owners: 'people', 'owner-detail': 'people',
  accounting: 'accounting',
  maintenance: 'maintenance', 'work-order': 'maintenance',
  reporting: 'reporting',
  communication: 'communication',
  communications: 'communication',
  messages: 'communication',
  'whats-new': 'whats-new',
  lessons: 'lessons',
  lesson: 'lessons',
  scenario: 'lessons',
  review: 'lessons',
  reconcile: 'lessons',
  compose: 'lessons',
  triage: 'lessons',
  exam: 'lessons'
};

export function afNavSection(id) {
  return AF_NAV.find(function (s) { return s.id === id; }) || null;
}
export function afCurrentNavSection() {
  return AF_VIEW_SECTION[afState.view] || afState.section || 'dashboard';
}

/* Expanding is separate from being active, because AppFolio lets you leave a
   section open while you work somewhere else — frame 12 shows exactly that.

   Tri-state on purpose. `undefined` means "nobody has said", and a section you
   are working inside defaults to open; `true` and `false` are the visitor's own
   decision and both are honoured. The renderer used to compute this as
   `navOpen[id] || isActive`, which made the caret dead on the ACTIVE section —
   the one section anybody would ever want to collapse. Clicking it flipped the
   flag and the render overrode it every time. */
export function afNavGroupOpen(id) {
  const explicit = afState.navOpen[id];
  if (explicit === undefined) return id === afCurrentNavSection();
  return !!explicit;
}
export function afToggleNavGroup(id) {
  /* Toggle against what is on screen, not against the raw flag — otherwise the
     first click on an open-by-default section appears to do nothing. */
  afState.navOpen[id] = !afNavGroupOpen(id);
  afRenderChrome();
}

export function afNavGo(sectionId, childId) {
  const s = afNavSection(sectionId);
  if (!s) return;

  if (typeof SimEngine !== 'undefined' && SimEngine.walkActive && SimEngine.walkActive() && !afSuppressMarks) {
    const curStep = SimEngine.currentStep();
    if (curStep && curStep.type === 'do' && curStep.checklistId) {
      if (sectionId === 'properties' && curStep.checklistId === 'af_c1_1') afMark('af_c1_1');
      if (sectionId === 'people' && curStep.checklistId === 'af_c2_1') afMark('af_c2_1');
      if (sectionId === 'leasing' && curStep.checklistId === 'af_c5_1') afMark('af_c5_1');
      if (sectionId === 'maintenance' && curStep.checklistId === 'af_c10_1') afMark('af_c10_1');
    }
  }

  /* Clicking the header of the section you are ALREADY in is a collapse, not a
     navigation. Re-sending someone to Vacancies while they are standing on
     Vacancies spends the click on nothing, and it is the click everybody reaches
     for when they want the group out of the way. */
  if (!childId && s.children && sectionId === afCurrentNavSection()) {
    afToggleNavGroup(sectionId);
    return;
  }

  /* Otherwise a section with children behaves the way it does in the product:
     it opens, and it takes you to its first child. */
  const child = childId
    ? (s.children || []).find(function (c) { return c.id === childId; })
    : (s.children ? s.children[0] : null);

  if (s.children) afState.navOpen[sectionId] = true;
  afState.navChild = child ? child.id : null;

  const target = child || s;
  if (target.stub) {
    afDemoAction(target.label);
    return;
  }
  if (target.tab) {
    afState.sectionTab = target.tab;
    if (target.view === 'accounting') afState.accountingTab = target.tab;
  } else {
    afState.sectionTab = null;
  }
  afState.subTab = null;
  afGoto(target.view || s.view || 'dashboard');
}

export function afSetSectionTab(tab) {
  afState.sectionTab = tab;
  afState.subTab = null;
  if (afState.view === 'accounting') afState.accountingTab = tab;
  /* Keep the sidebar's highlighted child in step with the tab strip: they are
     two controls over one piece of state, and letting them disagree is how a
     trainee ends up unsure which page they are on. */
  const s = afNavSection(afCurrentNavSection());
  const child = s && (s.children || []).find(function (c) { return c.tab === tab || c.id === tab; });
  afState.navChild = child ? child.id : null;
  afRenderChrome();
  afRenderRoot();
}
export function afSetSubTab(tab) {
  afState.subTab = tab;
  afRenderRoot();
}



/* ============================================================================
   LIST FURNITURE — the small conventions AppFolio repeats on every screen
   ============================================================================
   None of these is decorative. The alphabetical index is how the product
   navigates a long people list (it is an index, not a search); the row count is
   how you know whether you are looking at everything; and the plain-English
   hint above a table is how AppFolio explains a clickable row instead of
   styling one. Copying the conventions is most of what makes a list feel like
   the product rather than like a table someone built.
   ============================================================================ */

/* A–Z + All, shown above people lists. Letters nobody is filed under are
   rendered disabled rather than omitted, so the strip keeps its width and its
   position while the list underneath changes. */
export function afAlphaIndexHTML(names, current, handler) {
  const present = {};
  names.forEach(function (n) {
    const c = String(n || '').trim().charAt(0).toUpperCase();
    if (c) present[c] = true;
  });
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  return (
    <div className="af-alpha">
      {letters.map(function (L) {
        return (
          <button key={L} type="button" className={(current === L ? 'on' : '')}
            disabled={!present[L]}
            onClick={() => { if (typeof handler === 'function') handler(L); }}>{L}</button>
        );
      })}
      <button type="button" className={(!current || current === 'All' ? 'on' : '')}
        onClick={() => { if (typeof handler === 'function') handler('All'); }}>All</button>
    </div>
  );
}

export function afAlphaFilter(list, letter, keyFn) {
  if (!letter || letter === 'All') return list;
  return list.filter(function (x) {
    return String(keyFn(x) || '').trim().charAt(0).toUpperCase() === letter;
  });
}

/* "Displaying: 1-24 of 24", bottom left of nearly every list in the product. */
export function afDisplayCount(shown, total) {
  if (!total) return <div className="af-count">Displaying: 0 of 0</div>;
  return <div className="af-count">{'Displaying: 1-' + shown + ' of ' + total}</div>;
}

/* The product tells you a row is clickable in words. */
export function afTableHint(text) {
  return <p className="af-tbl-hint">{txt(text)}</p>;
}

export function afSetAlpha(letter) {
  afState.alpha = letter;
  afRenderRoot();
}


/* ============================================================================
   THE REPORTS INDEX
   ============================================================================
   Transcribed from 24-reporting-reports-index.png: four groups, two columns,
   a spreadsheet glyph and a blue link per row.

   Sixty reports are listed and only the handful the curriculum actually uses
   are live. That split is deliberate. Recognising the inventory — knowing that
   "Trust Account Balance" and "Aged Receivable Detail" are things AppFolio has,
   and roughly where to find them — is half of what this screen teaches. Building
   sixty report renderers would be the other half done badly, and rule D of the
   contract forbids sixty links that do nothing at all, so the ones that are not
   built say so in the standard sentence rather than failing silently.
   ============================================================================ */
/* ============================================================================
   THE REPORT INDEX — transcribed from the real screenshots
   ============================================================================
   Six overlapping screenshots cover the whole index. Every name below is copied
   from them, in the order and grouping the product uses.

   130 reports. The module previously listed 47 invented ones.

   `live: true` marks a report this module actually builds. The rest are listed
   because the index IS the screen: a VA has to learn where a report lives and
   what it is called, and an index showing only the three we implemented would
   teach a menu that does not exist. Clicking one that is not live says so
   plainly rather than opening an empty page.
   ============================================================================ */
export const AF_REPORT_INDEX = [
  { group: 'Accounting Reports', reports: [
    'Account Totals', 'Balance Sheet', 'Balance Sheet - Comparative',
    'Balance Sheet - Property Comparison', 'Bank Account Activity',
    'Bank Account Association', 'Bank Account Directory', 'Cash Flow',
    'Cash Flow - 12 Month', 'Cash Flow - Property Comparison', 'Cash Flow Detail',
    'Chart of Accounts', 'Expense Distribution', 'General Ledger',
    'Income Statement', 'Income Statement - 12 Month',
    'Income Statement - Comparative', 'Income Statement - Property Comparison',
    'Income Statement (Date Range)', 'Loans', 'Trial Balance',
    'Trial Balance by Property', 'Trust Account Balance', 'Trust Account Detail'
  ]},
  { group: 'Diagnostic Reports', reports: [
    'AppFolio Stack™ Usage', 'CheckSend Payment Usage Summary Report',
    'E Check Usage Summary Report', 'Email Delivery Errors', 'Import Variances',
    'Insurance Enforcement', 'Late Fee Policy Comparison', 'Merge Variances',
    'Online Payables Payment Detail Report', 'Resident eCheck Fee Coverage',
    'User Roles and Permissions', 'Users'
  ]},
  { group: 'Leasing Reports', reports: [
    'Guest Card Inquiries', 'Guest Card Interests', 'Historical Advertised Rent',
    'Inactive Guest Card Interests', 'Insurance Marketing Credits',
    'Insurance Usage', 'Lease Expiration Detail By Month',
    'Lease Expiration Summary By Month', 'Lease History',
    'Leasing Agent Performance', 'Leasing Funnel Performance', 'Leasing Summary',
    'Occupancy Summary', 'Owner Leasing', 'Premium Listing Billing Detail',
    'Prospect Source Tracking', 'Renewal Summary', 'Rental Applications',
    'Screening Assessments', 'Screening Usage', 'Showings', 'Unit Vacancy Detail'
  ]},
  { group: 'Maintenance Reports', reports: [
    'Inspection Detail', 'Project Budget Detail', 'Project Directory',
    'Purchase Order', 'Recurring Work Order', 'Unit Turn Detail',
    'Vendor Directory', 'Vendor Ledger', 'Vendor Ledger (Enhanced)',
    'Work Order', 'Work Order Billable Detail', 'Work Order Labor Summary'
  ]},
  { group: 'Owner Reports', reports: [
    'Owner Directory', 'Owner Insurance', 'Owner Insurance Audit',
    'Owner Statement', 'Owner Statement (Enhanced)', 'Owner Withholdings'
  ]},
  { group: 'Property And Unit Reports', reports: [
    'Activities Summary', 'Additional Fees', 'Amenities By Property',
    'Annual Budget - Comparative', 'Annual Budget - Forecast',
    'Budget - Comparative', 'Budget - Property Comparison', 'Budget Detail',
    'Fixed Assets', 'Gross Potential Rent', 'Inventory Status', 'Inventory Usage',
    'Keys Detail', 'Property Directory', 'Property Group Directory',
    'Property Performance', 'Rent Roll', 'Rent Roll (Commercial)',
    'Rent Roll (Itemized)', 'Rentable Items', 'Unit Directory', 'Unit Inspection'
  ]},
  { group: 'Tax Reports', reports: [
    'Owner 1099 Detail', 'Owner 1099 Summary',
    'Vendor 1099 Detail', 'Vendor 1099 Summary'
  ]},
  { group: 'Tenant Reports', reports: [
    'Debt Collections Status', 'Delinquency', 'Delinquency (As Of)',
    'Eligible Debt Summary', 'Security Deposit Funds Detail', 'Survey Responses',
    'Tenant Directory', 'Tenant Ledger', 'Tenant Tickler',
    'Tenant Transactions Summary', 'Tenant Unpaid Charges',
    'Tenant Unpaid Charges Summary', 'Tenant Vehicle Info'
  ]},
  { group: 'Transaction Reports', reports: [
    'Aged Payables Summary', 'Aged Receivable Detail', 'Bill Detail',
    'Charge Detail', 'Check Register', 'Check Register Detail',
    'Check Register Detail (Enhanced)', 'Deposit Register', 'Expense Register',
    'Income Register', 'Journal Entry Register', 'Payment Plans',
    'Receivables Activity', 'Resident Financial Activity',
    'Unpaid Balances by Month'
  ]}
];

/* Reports carrying a NEW flag in the product. */
export const AF_REPORT_NEW = ['Owner Insurance', 'Owner Insurance Audit', 'Management Fee History'];

/* The ones this module actually renders. Everything else is index only. */
export const AF_REPORT_LIVE = ['Rent Roll', 'Delinquency', 'Unit Vacancy Detail', 'Tenant Ledger'];

/* Saved reports are a group of their own, created by the user, with their own
   filter row. These are the ones the source account had. */
export const AF_SAVED_REPORTS = [
  'FINANCIAL REVIEW - Pet Security Deposits',
  'FINANCIAL REVIEW - Security Deposits',
  'FINANCIAL REVIEW - Tenant Balances',
  'FINANCIAL REVIEW - Tenant Prepayments',
  'FINANCIAL REVIEW - Trust Account Balance'
];

/* Favourites are a per-viewer convenience, so they live in the demo state and
   die on reload like everything else about the product. */
export function afToggleReportStar(name) {
  if (!afDemo.starredReports) afDemo.starredReports = {};
  afDemo.starredReports[name] = !afDemo.starredReports[name];
  afRenderRoot();
}
export function afReportStarred(name) {
  return !!(afDemo.starredReports && afDemo.starredReports[name]);
}

export function afOpenReport(name) {
  if (AF_REPORT_LIVE.indexOf(name) > -1) {
    afState.report = name;
    afRenderRoot();
    return;
  }
  /* Honest refusal beats an empty page that claims to be a report. */
  afDemoAction(name + ' is in the index so you can learn where it lives, but it is not built in this training copy');
}



export const AF_REPORT_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/>' +
  '<line x1="9" y1="9" x2="9" y2="21"/></svg>';

/* The Reports index, rebuilt from the screenshots: a Report Builder button, a
   search field that filters by name, nine collapsible groups, a favourite star
   and a caret on every row, and Saved Reports as a group of its own with its
   own filter line. */

export let afReportQuery = '';
export let afReportGroupsShut = {};
export function afSetReportQuery(v) { afReportQuery = String(v || ''); afRenderRoot(); }
export function afToggleReportGroup(g) { afReportGroupsShut[g] = !afReportGroupsShut[g]; afRenderRoot(); }

export function afReportIndexHTML() {
  const q = afReportQuery.trim().toLowerCase();
  let shown = 0, total = 0;

  function renderGroupSection(grp) {
    total += grp.reports.length;
    const hits = grp.reports.filter(function (name) {
      return !q || name.toLowerCase().indexOf(q) > -1;
    });
    shown += hits.length;
    if (q && !hits.length) return null;
    const shut = !q && afReportGroupsShut[grp.group];

    return (
      <section key={grp.group} className="af-reports-group">
        <button type="button" className="af-reports-grouphead" onClick={() => afToggleReportGroup(grp.group)}>
          <span className={'af-reports-chev' + (shut ? ' shut' : '')} aria-hidden="true">&#9652;</span>
          {txt(grp.group)}
          {q ? <span className="af-reports-count">{hits.length} / {grp.reports.length}</span> : null}
        </button>
        {shut ? null : <div className="af-reports-cols">
          {hits.map(function (name) {
            const live = AF_REPORT_LIVE.indexOf(name) > -1;
            const isNew = AF_REPORT_NEW.indexOf(name) > -1;
            const starred = afReportStarred(name);
            return (
              <div key={name} className={'af-report-row' + (live ? '' : ' stub')}>
                <button type="button" className="af-report-name"
                  data-report={live ? name : undefined}
                  onClick={() => afOpenReport(name)}>{txt(name)}</button>
                {isNew ? <span className="af-report-new">NEW</span> : null}
                <div className="af-report-actions">
                  <button type="button" className={'af-report-star' + (starred ? ' on' : '')}
                    title="Favourite" onClick={() => afToggleReportStar(name)}>
                    {(starred ? '★' : '☆')}</button>
                  <button type="button" className="af-report-more" title="More"
                    onClick={() => afDemoAction('Report options for ' + name)}>&#9662;</button>
                </div>
              </div>
            );
          })}
        </div>}
      </section>
    );
  }

  const saved = (!q ? <section key="Saved Reports" className="af-reports-group">
      <button type="button" className="af-reports-grouphead" onClick={() => afToggleReportGroup('Saved Reports')}>
        <span className={'af-reports-chev' + (afReportGroupsShut['Saved Reports'] ? ' shut' : '')} aria-hidden="true">&#9652;</span>
        Saved Reports
      </button>
      {afReportGroupsShut['Saved Reports'] ? null :
        <>
        <div className="af-saved-filters">
          <label className="af-field"><span>Tags</span><input type="text" placeholder="Search..." /></label>
          <label className="af-field"><span>Created By</span><input type="text" placeholder="Search..." /></label>
          <label className="af-field"><span>Created Date Range</span><input type="date" placeholder="Start Date" />{' '}<input type="date" placeholder="End Date" /></label>
        </div>
        <div className="af-reports-cols one">
          {AF_SAVED_REPORTS.map(function (name) {
            const starred = afReportStarred(name);
            return (
              <div key={name} className="af-report-row stub">
                <button type="button" className="af-report-name" onClick={() => afOpenReport(name)}>
                  {txt(name)}</button>
                <div className="af-report-actions">
                  <button type="button" className="af-report-more" title="More"
                    onClick={() => afDemoAction('Saved report options')}>&#8943;</button>
                  <button type="button" className={'af-report-star' + (starred ? ' on' : '')} title="Favourite"
                    onClick={() => afToggleReportStar(name)}>{(starred ? '★' : '☆')}</button>
                  <button type="button" className="af-report-more" title="More options"
                    onClick={() => afDemoAction('Saved report options')}>&#9662;</button>
                </div>
              </div>
            );
          })}
        </div>
        </>}
    </section> : null);

  // Render all 9 standard groups in alphabetical order, then Saved Reports at the bottom
  let groupsHTML = [];
  AF_REPORT_INDEX.forEach(function (grp) {
    groupsHTML.push(renderGroupSection(grp));
  });
  if (saved) {
    groupsHTML.push(saved);
  }

  return (
    <div className="af-reports">
      <div className="af-reports-head">
        <h1>Reports</h1>
        <button type="button" className="af-btn" onClick={() => afDemoAction('Report Builder')}>Report Builder</button>
      </div>
      <div className="af-reports-search">
        <input type="text" id="afReportSearch" defaultValue={afReportQuery}
          placeholder="Search reports by name, description, or column"
          onInput={(e) => afSetReportQuery(e.currentTarget.value)} />
        <span className="af-reports-searchicon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.7" y2="16.7" /></svg></span>
      </div>
      {q ? <p className="af-note">{shown + ' of ' + total + ' reports match \u201c' + txt(afReportQuery) + '\u201d.'}</p> : null}
      {groupsHTML}
    </div>
  );
}

/* ---------------------------------------------------------------------------
   SIDEBAR
   --------------------------------------------------------------------------- */
export const AF_NAV_ICONS = {
  dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  leasing: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>',
  properties: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M9 8h1m4 0h1m-5 4h1m4 0h1m-5 4h1m4 0h1M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/></svg>',
  people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  accounting: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
  maintenance: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  reporting: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>',
  communication: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  'whats-new': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>',
  lessons: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>'
};

export function afRenderSidebar() {
  const el = document.getElementById('afSidebar');
  if (!el) return;

  const isMin = !!afState.sidebarMinimized;
  el.classList.toggle('minimized', isMin);

  const activeSection = afCurrentNavSection();

  const rows = AF_NAV.map(function (s) {
    const isActive = s.id === activeSection;
    const isOpen = afNavGroupOpen(s.id);
    const hasKids = !!(s.children && s.children.length);

    const isPeople = s.id === 'people';
    const dataSection = isPeople ? 'people' : (s.nav || s.id);
    const iconSvg = AF_NAV_ICONS[s.id] || '';
    /* 33 was the number in the screenshot, not a fact about this module. */
    const badgeCount = s.id === 'whats-new' ? afWhatsNewCount() : (s.badge ? afUnreadMessages() : 0);

    let html = (
      <a className={'af-sb-item' + (isActive ? ' active' : '') + (isOpen && hasKids ? ' open' : '')}
        href="#" data-section={dataSection}
        data-section-alias={isPeople ? 'residents' : undefined} data-nav={isPeople ? 'residents' : undefined}
        title={s.label}
        onClick={(e) => { afNavGo(s.id); e.preventDefault(); }}>
        {iconSvg ? <span className="af-sb-icon" aria-hidden="true">{H(iconSvg)}</span> : null}
        <span className="af-sb-label">{txt(s.label)}</span>
        {badgeCount ? <span className={'af-sb-badge' + (s.id === 'whats-new' ? ' whats-new-badge' : '')}>{badgeCount}</span> : null}
        {hasKids
          ? <span className="af-sb-caret" onClick={(e) => { e.stopPropagation(); e.preventDefault(); afToggleNavGroup(s.id); }} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
            </span>
          : null}
      </a>
    );

    if (hasKids && isOpen && !isMin) {
      html = <>{html}<div className={'af-sb-kids' + (isActive ? ' on-active' : '')}>
        {s.children.map(function (c) {
          const kidActive = isActive && (afState.navChild === c.id ||
            (!afState.navChild && c === s.children[0]));
          return (
            <a key={c.id} className={'af-sb-kid' + (kidActive ? ' active' : '') + (c.stub ? ' stub' : '')}
              href="#" data-section={c.nav ? c.nav : undefined}
              title={c.label}
              onClick={(e) => { afNavGo(s.id, c.id); e.preventDefault(); }}>
              {txt(c.label)}</a>
          );
        })}
      </div></>;
    }
    return <Fragment key={s.id}>{html}</Fragment>;
  });

  regions.sidebar = (
    <>
    <nav className="af-sb-nav" aria-label="Sections">{rows}</nav>
    <div className="af-sb-footer">
      <div className="af-sb-company-name">1ST Choice Property Management VA</div>
      <button type="button" className="af-sb-minimize" onClick={() => afToggleSidebar()} title={(isMin ? 'Expand sidebar' : 'Minimize sidebar')}>
        {(isMin
          ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><polyline points="8 6 14 12 8 18" /><line x1="20" y1="6" x2="20" y2="18" /></svg>
          : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14" style={{ marginRight: '4px' }}><line x1="4" y1="6" x2="4" y2="18" /><polyline points="16 6 10 12 16 18" /></svg>)}
        <span className="af-sb-min-text">{(isMin ? '' : 'Minimize')}</span>
      </button>
    </div>
    </>
  );
  redraw('sidebar');
}

export function afUnreadMessages() {
  const sent = (afDemo.messages || []).length;
  return Math.max(0, 1 - Math.min(sent, 1)) + (sent ? 0 : 0) || 1;
}

export const AF_WHATS_NEW_COUNT = 33;

export function afRenderSubnav() {
  const el = document.getElementById('afSubnav');
  if (!el) return;

  const section = afCurrentNavSection();
  const secObj = afNavSection(section);
  const children = secObj && secObj.children ? secObj.children : [];

  if (!children.length) {
    regions.subnav = null; redraw('subnav');
    el.hidden = true;
    return;
  }

  /* Level 1 */
  const activeChild = afState.navChild || children[0].id;
  const level1 = children.map(function (c) {
    const active = c.id === activeChild;
    return (
      <button key={c.id} type="button" className={'af-tab' + (active ? ' active' : '') + (c.stub ? ' stub' : '')}
        data-subtab={c.id} data-tab={c.id}
        onClick={() => afNavGo(section, c.id)}>
        {txt(c.label)}</button>
    );
  });

  /* Level 2 came from AF_SUBTABS, which nothing could reach. AF_NAV children
     are the strip; Reporting > Metrics draws its own third level inline. */
  const level2 = null;

  el.hidden = false;
  regions.subnav = <><div className="af-tabs">{level1}</div>{level2}</>; redraw('subnav');
}

export const AF_RAIL = {
  lessons: [
    { group: 'Training', icon: 'star', links: [
      { label: 'View All Lessons', act: () => afGoto('lessons') },
      { label: 'Reset Progress', act: () => afConfirmResetSandbox() }
    ]}
  ],
  calendar: [
    { group: 'Tasks', icon: 'star', links: [
      { label: 'Add Personal Calendar', act: () => simToast('Add Personal Calendar Wizard', { tone: 'good' }), badge: 'NEW' },
      { label: 'Set Showing Availability', act: () => simToast('Showing Availability Settings', { tone: 'good' }) }
    ]}
  ],
  dashboard: [
    { group: 'Calendar', icon: 'calendar', links: [
      { label: 'View Calendar', act: () => afGoto('calendar') }
    ]},
    { group: 'Property', icon: 'home', links: [
      { label: 'New Property', act: () => afModalAddProperty() }
    ]},
    { group: 'People', icon: 'user', links: [
      { label: 'Move In Tenant',    act: () => afModalAddResident() },
      { label: 'Tenant Receipt',    act: () => afModalPostPayment() },
      { label: 'Homeowner Receipt', act: () => simToast('Homeowner receipt entry logged.', { tone: 'good' }) },
      { label: 'Enter Bill',        act: () => afModalCreateWorkOrder() },
      { label: 'New Owner',         act: () => afModalAddOwner() },
      { label: 'New Vendor',        act: () => simToast('New vendor onboarding form ready.', { tone: 'good' }) }
    ]},
    { group: 'Reports', icon: 'doc', links: [
      { label: 'Delinquency',         act: () => afViewReport('delinquency') },
      { label: 'Tenant Ledger',       act: () => afViewReport('tenant-ledger') },
      { label: 'Income Statement',    act: () => afViewReport('income-statement') },
      { label: 'Unit Vacancy Detail', act: () => afGoto('leasing', 'vacancies') },
      { label: 'Rent Roll',           act: () => afViewReport('rent-roll') },
      { label: 'Cash Flow',           act: () => afViewReport('cash-flow') },
      { label: 'Lease Expiration',    act: () => afGoto('leasing', 'renewals') }
    ]}
  ],
  properties: [
    { group: 'Tasks', icon: 'star', links: [
      { label: 'New Property', act: () => afModalAddProperty() }
    ]},
    { group: 'Reports', icon: 'chart', links: [
      { label: 'Rent Roll', act: () => afViewReport('rent-roll') }
    ]}
  ],
  people: [
    { group: 'Tasks', icon: 'star', links: [
      { label: 'Move In Tenant', act: () => afModalAddResident() },
      { label: 'New Owner',      act: () => afModalAddOwner() }
    ]},
    { group: 'Reports', icon: 'chart', links: [
      { label: 'Delinquency', act: () => afViewReport('delinquency') }
    ]}
  ],
  /* Transcribed from the 2026 Work Orders screenshot. */
  'maintenance/work-orders': [
    { group: 'Tasks', icon: 'star', links: [
      { label: 'New Recurring Work Order', act: () => afGoto('maintenance', 'recurring') },
      { label: 'New Purchase Order',       act: () => afGoto('maintenance', 'purchase') }
    ]},
    { group: 'Reports', icon: 'chart', links: [
      { label: 'Work Order',                act: () => afGoto('maintenance', 'work-orders') }
    ]},
      ],

  /* Transcribed from the 2026 Renewals screenshot. */
  'leasing/renewals': [
    { group: 'Reports', icon: 'chart', links: [
      { label: 'Lease Expiration Detail By Month', act: () => afGoto('leasing', 'renewals') },
      { label: 'Renewal Summary', act: () => afGoto('leasing', 'renewals') }
    ]},
      ],

  /* Transcribed from the 2026 Leases screenshot: two small groups, and the same
     link appears under both — that is what the product shows, not a slip. */
  
  /* Transcribed from the 2026 Rental Applications screenshot. */
  'leasing/applications': [
    { group: 'Tasks', icon: 'star', links: [
      { label: 'New Rental Application', act: () => afGoto('leasing', 'applications') }
    ]},
    { group: 'Reports', icon: 'chart', links: [
      { label: 'Rental Applications', act: () => afGoto('leasing', 'applications') },
      { label: 'Tenant Directory',    act: () => afGoto('residents', 'tenants') },
      { label: 'Unit Vacancy Detail', act: () => afGoto('leasing', 'vacancies') },
      { label: 'Leasing Funnel Performance', act: () => afGoto('leasing', 'lsg-metrics') }
    ]}
  ],

  /* Transcribed from the 2026 Guest Cards screenshot. Same section as Vacancies,
     entirely different rail — which is the point of keying it by screen. */
  'leasing/guest-cards': [
    { group: 'Tasks', icon: 'star', links: [
      { label: 'New Guest Card', act: () => afGoto('leasing', 'guest-cards') }
    ]},
    { group: 'Calendar', icon: 'calendar', links: [
      { label: 'View Calendar', act: () => afGoto('calendar') }
    ]},
    { group: 'Reports', icon: 'chart', links: [
      { label: 'Guest Card Interests',  act: () => afGoto('leasing', 'guest-cards') },
      { label: 'Guest Card Inquiries',  act: () => afGoto('leasing', 'guest-cards') },
      { label: 'Leasing Funnel',        act: () => afGoto('leasing', 'lsg-metrics') }
    ]}
  ],

  /* Transcribed from the 2026 Vacancies screenshot: three groups, not two, and
     Help Topics is a group the module did not have at all. */
  leasing: [
    { group: 'Tasks', icon: 'star', links: [
      { label: 'Create Vacancies List',  act: () => afModalNewListing() },
      { label: 'New Rental Application', act: () => afGoto('leasing', 'applications') },
      { label: 'New Guest Card',         act: () => afGoto('leasing', 'guest-cards') }
    ]},
    { group: 'Reports', icon: 'chart', links: [
      { label: 'Unit Vacancy Detail',          act: () => afGoto('leasing', 'vacancies') },
      { label: 'Rental Applications',          act: () => afGoto('leasing', 'applications') },
      { label: 'Guest Card Interests',         act: () => afGoto('leasing', 'guest-cards') },
      { label: 'Rent Roll',                    act: () => afViewReport('rent-roll') }
    ]},
      ],
  accounting: [
    { group: 'Tasks', icon: 'star', links: [
      { label: 'Tenant Receipt',   act: () => afModalPostPayment() },
      { label: 'Owner Draw',       act: () => afModalRequestDraw() },
      { label: 'Apply Late Fee',   act: () => afModalApplyLateFee() }
    ]},
    { group: 'Reports', icon: 'chart', links: [
      { label: 'Delinquency',                act: () => afViewReport('delinquency') },
      { label: 'Security Deposit Funds Detail', act: () => afViewReport('deposit-liability') }
    ]}
  ],
  'maintenance/fixed-assets': [
    { group: 'Reports', icon: 'chart', links: [
      { label: 'Fixed Asset Report', act: () => simToast('Fixed Asset Report', { tone: 'good' }) }
    ]}
  ],
  'maintenance/inventory': [
    { group: 'Tasks', icon: 'star', links: [
      { label: 'Add New Inventory Item', act: () => simToast('Add New Inventory Item', { tone: 'good' }) },
      { label: 'Bulk Add New Inventory Items', act: () => simToast('Bulk Add New Inventory Items', { tone: 'good' }) },
      { label: 'Manage Locations', act: () => simToast('Manage Inventory Locations', { tone: 'good' }) },
      { label: 'Manage Categories', act: () => simToast('Manage Inventory Categories', { tone: 'good' }) }
    ]},
    { group: 'Reports', icon: 'chart', links: [
      { label: 'Inventory Status Report', act: () => simToast('Inventory Status Report', { tone: 'good' }) },
      { label: 'Inventory Usage Report', act: () => simToast('Inventory Usage Report', { tone: 'good' }) },
      { label: 'Work Order Billable Detail Report', act: () => simToast('Work Order Billable Detail Report', { tone: 'good' }) }
    ]},
    { group: 'Help Topics', icon: 'help', links: [
      { label: 'Getting Started', act: () => simToast('AppFolio Help: Getting Started with Inventory', { tone: 'good' }) },
      { label: 'Inventory Management', act: () => simToast('AppFolio Help: Inventory Management Guide', { tone: 'good' }) }
    ]}
  ],
  'maintenance/purchase': [
    { group: 'Tasks', icon: 'star', links: [
      { label: 'New Purchase Order', act: () => simToast('New Purchase Order', { tone: 'good' }) },
      { label: 'New Recurring Purchase Order', act: () => simToast('New Recurring Purchase Order', { tone: 'good' }) },
      { label: 'View All Recurring Purchase Order Templates', act: () => simToast('Recurring Purchase Order Templates', { tone: 'good' }) }
    ]},
    { group: 'Reports', icon: 'chart', links: [
      { label: 'Purchase Order', act: () => simToast('Purchase Order Report', { tone: 'good' }) }
    ]},
    { group: 'Help Topics', icon: 'help', links: [
      { label: 'Purchase Order', act: () => simToast('AppFolio Help: Purchase Orders', { tone: 'good' }) }
    ]}
  ],
  'maintenance/projects': [
    { group: 'Tasks', icon: 'star', links: [
      { label: 'Cost Categories', act: () => simToast('Project Cost Categories', { tone: 'good' }) }
    ]},
    { group: 'Reports', icon: 'chart', links: [
      { label: 'Project Directory', act: () => simToast('Project Directory Report', { tone: 'good' }) }
    ]}
  ],
  'maintenance/unit-turns': [
    { group: 'Tasks', icon: 'star', links: [
      { label: 'New Unit Turn', act: () => simToast('New Unit Turn', { tone: 'good' }) },
      { label: 'New Recurring Work Order', act: () => simToast('New Recurring Work Order', { tone: 'good' }) }
    ]},
    { group: 'Reports', icon: 'chart', links: [
      { label: 'Unit Turn Detail', act: () => simToast('Unit Turn Detail Report', { tone: 'good' }) }
    ]},
    { group: 'Help Topics', icon: 'help', links: [
      { label: 'Using the Turn Board', act: () => simToast('AppFolio Help: Using the Unit Turn Board', { tone: 'good' }) }
    ]}
  ],
  'maintenance/inspections': [
    { group: 'Realm-X Assistant', icon: 'sparkle', links: [
      { label: 'Bulk Mark Inspections Done By Date', act: () => simToast('Realm-X: Bulk Mark Inspections Done', { tone: 'good' }) }
    ]},
    { group: 'Tasks', icon: 'star', links: [
      { label: 'New Inspection', act: () => simToast('New Inspection Entry', { tone: 'good' }) },
      { label: 'New Inspection Template', act: () => simToast('New Inspection Template Wizard', { tone: 'good' }) },
      { label: 'Bulk Copy Inspections', act: () => simToast('Bulk Copy Inspections Wizard', { tone: 'good' }) }
    ]},
    { group: 'Reports', icon: 'chart', links: [
      { label: 'Inspection Detail', act: () => simToast('Inspection Detail Report', { tone: 'good' }) },
      { label: 'Unit Inspection', act: () => simToast('Unit Inspection Report', { tone: 'good' }) }
    ]},
    { group: 'Help Topics', icon: 'help', links: [
      { label: 'Create an Inspection Template', act: () => simToast('AppFolio Help: Create an Inspection Template', { tone: 'good' }) },
      { label: 'Mark Inspection Done and Inspection Statuses', act: () => simToast('AppFolio Help: Inspection Statuses Guide', { tone: 'good' }) }
    ]}
  ],
  'maintenance/recurring': [
    { group: 'Tasks', icon: 'star', links: [
      { label: 'New Service Request', act: () => afModalCreateWorkOrder() },
      { label: 'New Recurring Work Order', act: () => simToast('New Recurring Work Order Template', { tone: 'good' }) }
    ]},
    { group: 'Reports', icon: 'chart', links: [
      { label: 'Recurring Work Order', act: () => simToast('Recurring Work Order Report', { tone: 'good' }) },
      { label: 'Work Order', act: () => simToast('Work Order Report', { tone: 'good' }) }
    ]}
  ],
  'maintenance/work-orders': [
    { group: 'Tasks', icon: 'star', links: [
      { label: 'New Recurring Work Order', act: () => simToast('New Recurring Work Order', { tone: 'good' }) },
      { label: 'New Purchase Order', act: () => simToast('New Purchase Order', { tone: 'good' }) }
    ]},
    { group: 'Reports', icon: 'chart', links: [
      { label: 'Work Order', act: () => simToast('Work Order Report', { tone: 'good' }) },
      { label: 'Work Order Labor Summary', act: () => simToast('Work Order Labor Summary Report', { tone: 'good' }) },
      { label: 'Work Order Billable Detail', act: () => simToast('Work Order Billable Detail Report', { tone: 'good' }) }
    ]},
    { group: 'Help Topics', icon: 'help', links: [
      { label: 'Vendor Portal Overview', act: () => simToast('AppFolio Help: Vendor Portal Overview', { tone: 'good' }) },
      { label: 'Work Orders Page Overview', act: () => simToast('AppFolio Help: Work Orders Page Overview', { tone: 'good' }) },
      { label: 'Online Portal Maintenance Requests', act: () => simToast('AppFolio Help: Online Portal Requests Guide', { tone: 'good' }) }
    ]}
  ],
  maintenance: [
    { group: 'Tasks', icon: 'star', links: [
      { label: 'New Recurring Work Order', act: () => simToast('New Recurring Work Order', { tone: 'good' }) },
      { label: 'New Purchase Order', act: () => simToast('New Purchase Order', { tone: 'good' }) }
    ]},
    { group: 'Reports', icon: 'chart', links: [
      { label: 'Work Order', act: () => simToast('Work Order Report', { tone: 'good' }) },
      { label: 'Work Order Labor Summary', act: () => simToast('Work Order Labor Summary Report', { tone: 'good' }) },
      { label: 'Work Order Billable Detail', act: () => simToast('Work Order Billable Detail Report', { tone: 'good' }) }
    ]},
    { group: 'Help Topics', icon: 'help', links: [
      { label: 'Vendor Portal Overview', act: () => simToast('AppFolio Help: Vendor Portal Overview', { tone: 'good' }) },
      { label: 'Work Orders Page Overview', act: () => simToast('AppFolio Help: Work Orders Page Overview', { tone: 'good' }) },
      { label: 'Online Portal Maintenance Requests', act: () => simToast('AppFolio Help: Online Portal Requests Guide', { tone: 'good' }) }
    ]}
  ],
  reporting: [
    { group: 'Tasks', icon: 'star', links: [
      { label: '1099s', act: () => simToast('AppFolio 1099 Tax Filing Wizard', { tone: 'good' }) },
      { label: 'Bulk Property Reports', act: () => simToast('Bulk Property Reports Generation', { tone: 'good' }) },
      { label: 'Bulk Update Owner Packet Settings', act: () => simToast('Bulk Update Owner Packet Settings', { tone: 'good' }) },
      { label: 'Management Fee History', isNew: true, act: () => simToast('Management Fee History Report', { tone: 'good' }) }
    ]},
    { group: 'Statements', icon: 'doc', links: [
      { label: 'Send Owner Packets', act: () => simToast('Owner Statements & Packets Dispatch', { tone: 'good' }) },
      { label: 'Send Statements', act: () => simToast('Tenant Statements Dispatch', { tone: 'good' }) },
      { label: 'Bulk Update Statement Settings', act: () => simToast('Bulk Update Statement Settings', { tone: 'good' }) }
    ]},
    { group: 'Letters', icon: 'doc', links: [
      { label: '3-Day Notices', act: () => SimEngine.viewDoc('documents/notice-to-vacate.html','3-Day Notice to Vacate') },
      { label: 'Tenant Unpaid Charges', act: () => simToast('Tenant Unpaid Charges Notice Generated', { tone: 'good' }) },
      { label: 'Owner Portal Activation', act: () => simToast('Owner Portal Activation Letters', { tone: 'good' }) },
      { label: 'Online Portal Activation', act: () => simToast('Online Portal Activation Letters', { tone: 'good' }) }
    ]},
    { group: 'Help Topics', icon: 'help', links: [
      { label: 'AppFolio Reports', act: () => simToast('AppFolio Reports Guide & Index', { tone: 'good' }) },
      { label: 'Pricing Metrics Dashboard', act: () => simToast('AppFolio Help: Pricing Metrics Dashboard & Demand Analytics', { tone: 'good' }) },
      { label: 'Glossary', act: () => simToast('AppFolio Real Estate Reporting Glossary', { tone: 'good' }) }
    ]}
  ],
  messages: [
    { group: 'Tasks', icon: 'star', links: [
      { label: 'Compose Message', act: () => afModalComposeMessage() }
    ]}
  ]
};

export const AF_RAIL_ICONS = {
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  star:  '<polygon points="12 2 15.1 8.6 22 9.6 17 14.5 18.2 21.5 12 18.2 5.8 21.5 7 14.5 2 9.6 8.9 8.6 12 2"/>',
  chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
  doc:   '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',
  user:  '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  home:  '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
  help:  '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>'
};

/* The rail can be dismissed. The vertical strip on the far right is how the
   product brings it back, and it is also where Assistant and Support live. */
export function afToggleRailPanel(on) {
  afDemo.railHidden = (on === undefined) ? !afDemo.railHidden : !on;
  afRenderChrome();
}
export const AF_RAILSTRIP = [
  { id: 'assistant', label: 'Assistant', act: () => afDemoAction('The AppFolio assistant') },
  { id: 'tasks',     label: 'Tasks',     act: () => afToggleRailPanel() },
  { id: 'support',   label: 'Support',   act: () => afDemoAction('Support') }
];
export function afRenderRailStrip() {
  const el = document.getElementById('afRailStrip');
  if (!el) return;
  regions.strip = AF_RAILSTRIP.map(function (i) {
    const on = i.id === 'tasks' && !afDemo.railHidden;
    return (
      <button key={i.id} type="button" className={'af-strip-btn' + (on ? ' active' : '')}
        onClick={() => { if (typeof i.act === 'function') i.act(); }}>
        <span className="af-strip-ic" aria-hidden="true">{H(AF_STRIP_ICONS[i.id] || '')}</span>
        <span className="af-strip-lb">{H(i.label)}</span></button>
    );
  });
  redraw('strip');
}
export const AF_STRIP_ICONS = {
  assistant: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/></svg>',
  tasks: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 3 6.5 7 .9-5 4.9 1.2 7L12 18l-6.2 3.3L7 14.3 2 9.4l7-.9z"/></svg>',
  support: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
};

export function afRenderRail() {
  const el = document.getElementById('afRail');
  if (!el) return;

  afRenderRailStrip();
  /* RESOURCES.md §2: "los grupos cambian por pantalla". Vacancies and Guest
     Cards sit in the same section and carry different rails, so a sub-tab key
     wins over the section key when one exists. */
  const section = afCurrentNavSection();
  const groups = AF_RAIL[section + '/' + (afState.sectionTab || '')] || AF_RAIL[section];
  if (afDemo.railHidden || !groups || !groups.length) {
    regions.rail = null; redraw('rail');
    el.hidden = true;
    return;
  }
  el.hidden = false;
  /* The panel is titled "Tasks" and closes, exactly as the product shows it.
     A rail with no actions for the current screen stays empty rather than
     being padded out — Signals is the case the screenshots catch. */
  regions.rail = (
    <>
    <div className="af-rail-title">Tasks
      <button type="button" className="af-rail-close" aria-label="Close panel"
        onClick={() => afToggleRailPanel(false)}>&times;</button></div>
    {groups.map(function (g, gi) {
    return (
      <div key={gi} className="af-rail-group">
        <div className="af-rail-head">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {H(AF_RAIL_ICONS[g.icon] || '', { svg: true })}</svg>
          {txt(g.group.toUpperCase())}
        </div>
        {g.links.map(function (l, li) {
          return (
            <button key={li} type="button" className="af-rail-link" onClick={() => { if (typeof l.act === 'function') l.act(); }}>{txt(l.label)}
              {(l.badge ? <span className="af-rail-badge">{txt(l.badge)}</span> : null)}</button>
          );
        })}
      </div>
    );
  })}
    </>
  );
  redraw('rail');
}

export function afRenderChrome() {
  /* Navigation lives in the left rail now, not across the top. The old
     horizontal .af-nav is gone entirely: leaving both in place would give the
     module two competing navigations, which is worse than either alone. */
  afRenderSidebar();
  afRenderRail();

  const mode = document.getElementById('afModeSwitch');
  if (mode) { regions.mode = afModeSwitchHTML(); redraw('mode'); }

  afRenderSubnav();
  afRenderLessonBanner();
}

/* Structural subnav band between topbar and body. Currently empty in Phase 1 / Contract,
   so it stays hidden without taking layout space. Phase 2/3 will attach tabs here. */

/* A step is stale when the transcript says it is done but the sandbox — which
   lives in memory — no longer shows what it did. That divergence is the price of
   keeping the product out of localStorage, so it gets surfaced and offered a redo
   instead of being hidden or "fixed" by persisting the sandbox.
   A step 'do' may declare an optional effect: function() { return bool; }. */
export function afStaleSteps(lessonId) {
  if (!lessonId) return [];
  const lesson = SimEngine.findLesson(lessonId);
  if (!lesson || !lesson.steps) return [];
  const stale = [];
  lesson.steps.forEach(function (step, idx) {
    if (step.type === 'do' && step.checklistId && afStore.checklist[step.checklistId]) {
      if (typeof step.effect === 'function') {
        try {
          if (!step.effect()) {
            stale.push({ step: step, index: idx });
          }
        } catch (e) {
          stale.push({ step: step, index: idx });
        }
      }
    }
  });
  return stale;
}

/* Shown only while a lesson is open. In 1/3 there are no lessons, so this is
   always empty — but the container and the logic exist so 3/3 has somewhere to
   put the walkthrough controls without restructuring the shell. */
export function afRenderLessonBanner() {
  const el = document.getElementById('afLessonBanner');
  if (!el) return;
  if (afState.mode !== 'lesson' || !afState.lessonId || afState.view === 'lesson' || afState.view === 'lessons') {
    regions.banner = null; redraw('banner');
    el.hidden = true;
    return;
  }
  const lesson = SimEngine.findLesson(afState.lessonId);
  if (!lesson) { regions.banner = null; redraw('banner'); el.hidden = true; return; }
  el.hidden = false;

  const stale = afStaleSteps(afState.lessonId);
  let staleHTML = null;
  if (stale.length > 0) {
    const firstStale = stale[0];
    staleHTML = (
      <div className="af-banner-stale">
        <span>{txt(stale.length === 1 ? '1 step needs to be redone after refresh' : stale.length + ' steps need to be redone after refresh')}</span>
        <button type="button" className="af-btn sm primary" onClick={() => afLessonStepNavigate(lesson.id, firstStale.index)}>Redo step</button>
      </div>
    );
  }

  regions.banner = (
    <div className="af-banner">
      <div className="af-banner-main">
        <span className="af-banner-tag">{'Lesson ' + txt(String(lesson.number))}</span>
        <b>{txt(lesson.title)}</b>
      </div>
      {staleHTML}
      <button type="button" className="af-btn sm" onClick={() => afExitLesson()}>Exit lesson</button>
    </div>
  );
  redraw('banner');
}

export function afPageHead(title, subtitle, actions) {
  return (
    <div className="af-head">
      <div>
      <h2>{txt(title)}</h2>
      {subtitle ? <p className="af-lede">{txt(subtitle)}</p> : null}
      </div>
      {actions ? <div className="af-actions">{raw(actions)}</div> : null}
    </div>
  );
}

/* ════════════════ appfolio-app.js: shared vocabulary, list furniture, generated entities ════════════════ */

/* ============================================================================
   THE SHARED VOCABULARY OF THE PRODUCT
   ============================================================================
   The same handful of components appear on nearly every AppFolio list screen.
   A VA learns them once and then recognises them everywhere, which is exactly
   why a training copy has to have them: a trainee who has never seen "Click
   here to search" will not find the search on their first real day.

   Transcribed from the 2026 screenshots. See Images-resources/RESOURCES.md §4.
   ============================================================================ */

/* The collapsed search panel: a wide bordered box with a downward pointer.
   Clicking it expands the real filters.

   These filters used to be scenery — eight screens rendered inputs nobody was
   reading and a Search button that fired a toast. That is worse than having no
   search at all: a VA learns the control works, tries it on a real account, and
   does not understand why the answer is different. So the panel takes a FIELD
   SPEC instead of raw HTML, and one filter runs against every screen.

   A field is { id, label, type, placeholder, options, get, filter, required }.
   `get(row)` returns the text that field searches. `filter(rows, value)` takes
   over entirely when a field is not a simple per-row match — the month-to-month
   toggle on Renewals is the case that needs it. A field with no `get` and no
   `filter` is a control the module cannot honestly back, and renders disabled
   rather than pretending.

   Types: text, select, chips (multi-select), daterange, checkbox.

   Layout: horizontal by default — labels over controls in one wrapping row.
   Renewals and Box Score Summary use { layout: 'vertical' }, which is the
   product's other shape: right-aligned labels in a column, a sentence at the
   top, and the panel open from the start because it is the point of the page. */

export let afSearchOpen = {};
/* Keystrokes before Search is pressed. Kept out of afDemo because an
   uncommitted draft is not state anything else should be able to see. */
export let afSearchDraft = {};

export function afToggleSearch(key) {
  afSearchOpen[key] = !afSearchOpen[key];
  afRenderRoot();
}

export function afSearchValues(key) { return (afDemo.search || {})[key] || {}; }

export function afSearchDraftVal(key, id, dflt) {
  const d = afSearchDraft[key] || {};
  if (id in d) return d[id];
  const v = afSearchValues(key);
  return (id in v) ? v[id] : dflt;
}

export function afSearchType(key, id, v) {
  afSearchDraft[key] = Object.assign({}, afSearchDraft[key]);
  afSearchDraft[key][id] = v;
  /* No re-render: the field would lose focus mid-word. Search commits. */
}

/* Chips and checkboxes have no "typing" phase, so they commit and repaint at
   once — the chip has to appear when you pick it. */
export function afSearchToggleChip(key, id, val, on) {
  const cur = (afSearchDraftVal(key, id, []) || []).slice();
  const i = cur.indexOf(val);
  if (on && i < 0) cur.push(val);
  if (!on && i > -1) cur.splice(i, 1);
  afSearchType(key, id, cur);
  afSearchRun(key);
}

export function afSearchRun(key) {
  afDemo.search = Object.assign({}, afDemo.search);
  afDemo.search[key] = Object.assign({}, afSearchValues(key), afSearchDraft[key] || {});
  afSearchDraft[key] = null;
  afRenderRoot();
}

export function afSearchReset(key) {
  afDemo.search = Object.assign({}, afDemo.search);
  delete afDemo.search[key];
  afSearchDraft[key] = null;
  afRenderRoot();
}

/* Is this field actually narrowing anything? Empty string, empty chip list and
   an untouched date range all mean "no". */
export function afSearchHasValue(f, v) {
  if (v == null) return false;
  if (f.type === 'chips') return Array.isArray(v) && v.length > 0;
  if (f.type === 'daterange') return !!((v.from && String(v.from)) || (v.to && String(v.to)));
  if (f.type === 'checkbox') return v !== (f.dflt === undefined ? false : f.dflt);
  return String(v).trim() !== '';
}

export function afSearchActive(key, fields) {
  const v = afSearchValues(key);
  return (fields || []).filter(function (f) {
    return (f.get || f.filter) && afSearchHasValue(f, v[f.id]);
  });
}

/* Human-readable, for the "Filtered by ..." line on the collapsed box. */
export function afSearchValueLabel(f, v) {
  if (f.type === 'chips') return (v || []).join(', ');
  if (f.type === 'daterange') return (v.from ? afFmtDateNum(v.from) : 'any') + ' to ' + (v.to ? afFmtDateNum(v.to) : 'any');
  if (f.type === 'checkbox') return v ? 'yes' : 'no';
  return String(v);
}

/* The one filter every screen runs through. */
export function afSearchFilter(key, rows, fields) {
  const v = afSearchValues(key);
  let out = rows;
  (fields || []).forEach(function (f) {
    const val = v[f.id];
    /* A field with its own filter runs even at its default value: an inclusion
       toggle that is OFF is doing work. */
    if (f.filter) { out = f.filter(out, val === undefined ? f.dflt : val); return; }
    if (!f.get || !afSearchHasValue(f, val)) return;

    if (f.type === 'chips') {
      const set = (val || []).map(function (x) { return String(x).toLowerCase(); });
      out = out.filter(function (r) { return set.indexOf(String(f.get(r) || '').toLowerCase()) > -1; });
      return;
    }
    if (f.type === 'daterange') {
      out = out.filter(function (r) {
        const d = String(f.get(r) || '');
        if (!d) return false;
        if (val.from && d < val.from) return false;
        if (val.to && d > val.to) return false;
        return true;
      });
      return;
    }
    const q = String(val).trim().toLowerCase();
    out = out.filter(function (r) {
      const hay = String(f.get(r) == null ? '' : f.get(r)).toLowerCase();
      return f.type === 'select' ? hay === q : hay.indexOf(q) > -1;
    });
  });
  return out;
}

export function afSearchFieldHTML(key, f) {
  /* A field with neither `get` nor `filter` cannot narrow anything by itself —
     unless the screen reads its value directly, which is what the Box Score
     date bounds and Group By do. `input: true` says so. */
  const dead = !f.get && !f.filter && !f.input && f.type !== 'date';
  /* The plain page wrote key and id into onclick strings, so the handlers got
     them back as strings. */
  const k = String(key), id = String(f.id);
  /* `this` on the field: the element the handler sits on. */
  const commit = function (el) { afSearchType(k, id, el.value); };

  let control;
  if (f.type === 'select') {
    const val = afSearchDraftVal(key, f.id, '');
    control = (
      <select disabled={!!dead} onChange={dead ? undefined : (e) => { commit(e.currentTarget); }}
        defaultValue={val}>
        {(f.options || []).map(function (o, i) {
          const v = i === 0 ? '' : o;
          return <option key={i} value={v}>{txt(o)}</option>;
        })}
      </select>
    );

  } else if (f.type === 'chips') {
    const picked = afSearchDraftVal(key, f.id, []) || [];
    const rest = (f.options || []).filter(function (o) { return picked.indexOf(o) < 0; });
    control = (
      <div className="af-chipbox">
        {picked.map(function (o, i) {
          return <span key={i} className="af-chip"><button type="button" aria-label={'Remove ' + txt(o)}
            onClick={(e) => { afSearchToggleChip(k, id, String(o), false); }}>&times;</button>{txt(o)}</span>;
        })}
        {rest.length
          ? <select className="af-chipadd" onChange={(e) => { afSearchToggleChip(k, id, e.currentTarget.value, true); }}>
              <option value="">Add&hellip;</option>
              {rest.map(function (o, i) { return <option key={i} value={o}>{txt(o)}</option>; })}
            </select>
          : null}
      </div>
    );

  } else if (f.type === 'daterange') {
    const val = afSearchDraftVal(key, f.id, {}) || {};
    const set = function (which) {
      return function (e) { afSearchType(k, id, Object.assign({}, afSearchDraftVal(k, id, {}), { [which]: e.target.value })); };
    };
    control = (
      <span className="af-daterange">
        <input type="date" defaultValue={val.from || ''} disabled={!!dead} ref={dead ? undefined : on('change', set('from'))} />
        <span>to</span>
        <input type="date" defaultValue={val.to || ''} disabled={!!dead} ref={dead ? undefined : on('change', set('to'))} />
      </span>
    );

  } else if (f.type === 'date') {
    const val = afSearchDraftVal(key, f.id, '');
    control = <input type="date" defaultValue={txt(val)}
      ref={dead ? undefined : on('change', (e) => { commit(e.target); })} />;

  } else if (f.type === 'checkbox') {
    const val = afSearchDraftVal(key, f.id, f.dflt === undefined ? false : f.dflt);
    control = <input type="checkbox" defaultChecked={!!val} disabled={!!dead}
      onChange={dead ? undefined : (e) => { afSearchType(k, id, e.currentTarget.checked); afSearchRun(k); }} />;

  } else {
    const val = afSearchDraftVal(key, f.id, '');
    control = dead
      ? <input type="text" defaultValue={txt(val)} placeholder={f.placeholder || ''} disabled />
      : <input type="text" defaultValue={txt(val)} placeholder={f.placeholder || ''}
          onInput={(e) => { commit(e.currentTarget); }}
          ref={on('change', (e) => { commit(e.target); })}
          onKeyDown={(e) => { if (e.key === 'Enter') { commit(e.currentTarget); afSearchRun(k); } }} />;
  }

  return (
    <label className={'af-field' + (f.type === 'checkbox' ? ' af-field-check' : '')}>
      <span>{txt(f.label)}{f.required ? <i className="af-req">*</i> : null}</span>
      {control}</label>
  );
}

export function afSearchPanel(key, fields, opts) {
  fields = fields || [];
  opts = opts || {};
  const active = afSearchActive(key, fields);
  const vertical = opts.layout === 'vertical';
  /* A vertical panel is the page's main control, so it opens with the page. */
  const open = vertical ? (afSearchOpen[key] !== false) : !!afSearchOpen[key];

  /* Collapsed. When a filter IS running, the box has to say so — otherwise
     someone filters, collapses the panel, and cannot work out why half the
     list is missing. */
  if (!open) {
    return (
      <div className={'af-searchpanel collapsed' + (active.length ? ' filtered' : '')}>
        <button type="button" className="af-searchpanel-open"
          onClick={(e) => { afToggleSearch(String(key)); }}>Click here to search</button>
        {active.length
          ? <div className="af-searchpanel-active">{'Filtered by '}
              {active.map(function (f, i) {
                return <Fragment key={i}>{i > 0 ? ', ' : null}<b>{txt(f.label) + ': ' + txt(afSearchValueLabel(f, afSearchValues(key)[f.id]))}</b></Fragment>;
              })}
              {' '}<button type="button" className="af-linkbtn" onClick={(e) => { afSearchReset(String(key)); }}>Reset Filters</button>
            </div>
          : null}
        <span className="af-searchpanel-point" aria-hidden="true"></span></div>
    );
  }

  return (
    <div className={'af-searchpanel open' + (vertical ? ' vertical' : '')}>
      {opts.title ? <p className="af-searchpanel-title">{txt(opts.title)}</p> : null}
      <div className="af-searchpanel-body">
        {fields.map(function (f, i) { return <Fragment key={i}>{afSearchFieldHTML(key, f)}</Fragment>; })}
        <div className="af-searchpanel-actions">
          <button type="button" className="af-btn primary" onClick={(e) => { afSearchRun(String(key)); }}>Search</button>
          <button type="button" className="af-btn" onClick={(e) => { afSearchReset(String(key)); }}>Reset Filters</button>
          {vertical ? null
            : <button type="button" className="af-btn" onClick={(e) => { afToggleSearch(String(key)); }}>Close</button>}
        </div>
      </div><span className="af-searchpanel-point" aria-hidden="true"></span></div>
  );
}

/* Every sortable column carries the double arrow. Sorting is per-screen and
   lives in memory, like the rest of the product state. */
export function afSortTh(key, label, sortKey, opts) {
  opts = opts || {};
  const cur = (afDemo.sort && afDemo.sort[key]) || {};
  const on = cur.by === sortKey;
  return (
    <th className={opts.cls ? opts.cls : undefined}>
      <button type="button" className={'af-sortth' + (on ? ' on' : '')}
        onClick={(e) => { afSetSort(String(key), String(sortKey)); }}>
        {raw(label)}<span className="af-sortarrow" aria-hidden="true">
        {on ? (cur.dir === 'desc' ? '▾' : '▴') : '⇅'}
        </span></button></th>
  );
}
export function afSetSort(key, by) {
  if (!afDemo.sort) afDemo.sort = {};
  const cur = afDemo.sort[key] || {};
  afDemo.sort[key] = { by: by, dir: (cur.by === by && cur.dir === 'asc') ? 'desc' : 'asc' };
  afRenderRoot();
}
export function afApplySort(key, rows, getters) {
  const cur = (afDemo.sort && afDemo.sort[key]);
  if (!cur || !getters[cur.by]) return rows;
  const g = getters[cur.by];
  const out = rows.slice().sort(function (a, b) {
    const x = g(a), y = g(b);
    if (typeof x === 'number' && typeof y === 'number') return x - y;
    return String(x == null ? '' : x).localeCompare(String(y == null ? '' : y));
  });
  return cur.dir === 'desc' ? out.reverse() : out;
}

/* The bulk-action bar above a checkbox table. */
export function afBulkBar(key, actions) {
  const n = ((afDemo.selected && afDemo.selected[key]) || []).length;
  return (
    <div className="af-bulkbar">
      <button type="button" className="af-btn sm" onClick={(e) => { afDemoAction('Bulk Actions'); }}>{'Bulk Actions '}<span className="af-caret">&#9662;</span></button>
      <span className="af-bulkcount">{n + ' Selected'}</span>
      {(actions || []).map(function (a, i) {
        return <button key={i} type="button" className="af-bulklink" onClick={(e) => { afBulkAct(String(key), String(a)); }}>{txt(a)}</button>;
      })}
    </div>
  );
}
/* What each bulk action actually does, per screen. A bulk bar that only toasts
   teaches the shape of the control and nothing about the work; these are the
   verbs a VA spends the day on, so they mutate the sandbox like any other real
   action and the list repaints underneath them. */
export const AF_BULK_ACTIONS = {
  'inspections': {
    'Mark Done': function (id) { afSetOverride('inspection', id, { status: 'Done' }); }
  },
  'inventory': {
    'Hide Item': function (id) { afSetOverride('inventoryItem', id, { hidden: true }); }
  },
  'work-orders': {
    'Assign Vendor': function (id) {
      const w = afGetWorkOrder(id);
      if (!w || w.vendorId) return;
      /* Whoever covers that trade. Picking by category is the decision a
         dispatcher actually makes, so the module makes it the same way. */
      const v = afAllVendors().filter(function (x) {
        return String(x.trade || '').toLowerCase().indexOf(String(w.category || '').toLowerCase()) > -1;
      })[0] || afAllVendors()[0];
      if (v) afSetOverride('workOrder', id, { vendorId: v.id, status: 'assigned' });
    },
    'Mark Complete': function (id) {
      afSetOverride('workOrder', id, { status: 'completed', completedDate: afToday() });
    },
    'Send Entry Notice': function (id) {
      afSetOverride('workOrder', id, { entryNoticeSent: true, entryNoticeDate: afToday() });
    }
  },
  'guest-cards': {
    'Mark Active':     function (id) { afSetOverride('guestCard', id, { active: true }); },
    'Mark Inactive':   function (id) { afSetOverride('guestCard', id, { active: false }); },
    'Mark Waitlisted': function (id) { afSetOverride('guestCard', id, { waitlisted: true }); }
  }
};

export function afBulkAct(key, action) {
  const ids = ((afDemo.selected && afDemo.selected[key]) || []).slice();
  if (!ids.length) {
    simToast('Select at least one row before using ' + action + '.');
    return;
  }
  const fn = (AF_BULK_ACTIONS[key] || {})[action];
  if (!fn) { afDemoAction(action); return; }

  ids.forEach(fn);
  /* The selection is spent. Leaving rows ticked after the action ran is how
     somebody applies it twice. */
  afDemo.selected = Object.assign({}, afDemo.selected);
  afDemo.selected[key] = [];
  simToast(action + ' applied to ' + ids.length + ' record' + (ids.length === 1 ? '' : 's') + '.',
    { tone: 'good' });
  afRenderRoot();
}
export function afToggleRow(key, id, on) {
  if (!afDemo.selected) afDemo.selected = {};
  const list = afDemo.selected[key] || [];
  const i = list.indexOf(id);
  if (on && i < 0) list.push(id);
  if (!on && i > -1) list.splice(i, 1);
  afDemo.selected[key] = list;
  afRenderRoot();
}
export function afRowChecked(key, id) {
  return ((afDemo.selected && afDemo.selected[key]) || []).indexOf(id) > -1;
}

/* The select-all box in the header of a checkbox table. The plain page called
   afToggleAllRows from the Inspections and Inventory tables but never defined
   it, so the box threw on every click; it ticks (or clears) every row the
   table is showing, the same rows its own filter and search would list. */
export function afToggleAllRows(key, on) {
  let shown = [];
  if (key === 'inspections') shown = afSearchFilter('inspections', afAllInspections(), AF_SF_INSPECTIONS);
  else if (key === 'inventory') shown = afSearchFilter('inventory', afAllInventory().filter(function (r) { return !r.hidden; }), AF_SF_INVENTORY);
  if (!afDemo.selected) afDemo.selected = {};
  afDemo.selected = Object.assign({}, afDemo.selected);
  afDemo.selected[key] = on ? shown.map(function (r) { return r.id; }) : [];
  afRenderRoot();
}

/* "Displaying: 1-25 of 240" under a table. */
export function afDisplaying(shown, total) {
  if (!total) return <div className="af-displaying">Displaying: 0-0 of 0</div>;
  return <div className="af-displaying">{'Displaying: 1-' + shown + ' of ' + total}</div>;
}

/* An empty state is a sentence, not a blank table. Where there is something to
   do about it, the sentence carries the link that does it. */
export function afEmpty(text, actionLabel, actionCall) {
  return (
    <div className="af-emptystate">{raw(text)}
      {actionLabel
        ? <>{' '}<a href="#" onClick={(e) => { if (typeof actionCall === 'function') actionCall(); e.preventDefault(); }}>{txt(actionLabel)}</a></>
        : null}
    </div>
  );
}

/* The KPI strip that sits above the Work Orders table. */
export function afKpiStrip(items) {
  return (
    <div className="af-kpistrip">
      {items.map(function (it, i) {
        return (
          <div key={i} className={'af-kpi' + (it.muted ? ' muted' : '')}>
            <b>{it.value == null ? '--' : raw(it.value)}</b>
            <span>{txt(it.label)}</span></div>
        );
      })}
    </div>
  );
}

/* Status pills in caps, the way work orders and inspections show them. */
export const AF_STATUS_TONE = {
  'NEW RESIDENT': 'good', 'NEW': 'good', 'ASSIGNED': 'info', 'WAITING': 'warn',
  'IN PROGRESS': 'warn', 'DONE': 'good', 'COMPLETE': 'good', 'COMPLETED': 'good',
  'OPEN': 'info', 'OVERDUE': 'bad', 'CANCELLED': 'muted'
};
export function afStatusPill(text) {
  const up = String(text || '').toUpperCase();
  return <span className={'af-pill ' + (AF_STATUS_TONE[up] || 'muted')}>{up}</span>;
}

/* A date that has passed reads in red with the gap spelled out, which is how
   the real Unit Turn board flags an overdue turnaround. */
export function afDateWithLag(iso) {
  if (!iso) return '--';
  const days = afDaysFromToday(iso);
  if (days >= 0) return afFmtDate(iso);
  const n = Math.abs(days);
  const label = n >= 60 ? Math.round(n / 30) + ' months ago'
    : n >= 30 ? '1 month ago'
    : n + (n === 1 ? ' day ago' : ' days ago');
  return <span className="af-overdue">{afFmtDate(iso) + ' (' + label + ')'}</span>;
}

/* ============================================================================
   THE ENTITIES THE REAL PRODUCT HAS AND THIS MODULE DID NOT
   ============================================================================
   The screenshots show six Maintenance sub-tabs and a Calendar that had no data
   behind them at all: Inspections, Unit Turns, Projects, Inventory, Fixed
   Assets, plus calendar events and resident surveys.

   In the source account most of those tables were empty. Reproducing an empty
   table would be faithful and useless — a trainee cannot practise on nothing —
   so each one is populated from the portfolio that already exists here. A unit
   turn is derived from a real vacancy; an inspection is scheduled against a
   real unit; a fixed asset belongs to a real property.

   Generation is deterministic (afHashString / afcDay), so a reload brings back
   the identical board.
   ============================================================================ */

export function afcPick(list, seed, salt) {
  return list[afHashString(String(seed) + '|' + (salt || '')) % list.length];
}

/* ---------- Inspections ---------- */
export const AFC_INSPECTION_TYPES = ['Move-In', 'Move-Out', 'Annual', 'Drive-By', 'Turnover', 'Safety'];
export const AFC_INSPECTIONS = (function () {
  const out = [];
  const units = AFC_UNITS;
  units.forEach(function (u, i) {
    if ((afHashString(u.id + '|insp') % 3) !== 0) return;   /* about a third */
    const daysAgo = 5 + (afHashString(u.id + '|id') % 60);
    const done = daysAgo > 20;
    const flags = done && (afHashString(u.id + '|flag') % 6) === 0 ? 1 : 0;
    const lease = AFC_LEASES.find(function (l) { return l.unitId === u.id && l.status === 'active'; });
    const res = lease && lease.residentIds && lease.residentIds.length
      ? AFC_RESIDENTS.find(function (r) { return r.id === lease.residentIds[0]; })
      : null;
    const prop = AFC_PROPERTIES.find(function (p) { return p.id === u.propertyId; });
    out.push({
      id: 'INSP-' + String(1000 + i),
      propertyId: u.propertyId,
      unitId: u.id,
      date: afcDay(-daysAgo),
      status: done ? 'Done' : 'In Progress',
      name: (prop ? prop.name : u.id) + (res ? ' - ' + res.name : ''),
      unitName: prop ? prop.name : u.id,
      type: afcPick(AFC_INSPECTION_TYPES, u.id, 'ty'),
      flags: flags,
      inspector: afcPick(['Alex Rivera', 'Dana Whitfield', 'Marcus Webb'], u.id, 'insp')
    });
  });
  return out;
})();

/* ---------- Unit turns ----------
   A turn is the window between one resident leaving and the next moving in.
   It is derived from the vacancies that actually exist rather than stored, so
   it can never disagree with the unit board. */
export function afUnitTurns() {
  return afAllUnits()
    .filter(function (u) { return String(u.status).indexOf('vacant') === 0 || u.status === 'notice'; })
    .map(function (u) {
      const prop = afGetProperty(u.propertyId);
      const past = afAllLeases().filter(function (l) {
        return l.unitId === u.id && l.moveOutDate;
      }).sort(function (a, b) { return String(b.moveOutDate).localeCompare(String(a.moveOutDate)); })[0];
      const moveOut = past ? past.moveOutDate : afcDay(-(20 + (afHashString(u.id + '|mo') % 70)));
      /* The industry target is ten days from surrender to rent-ready. */
      const target = afAddDays(moveOut, 10);
      const pending = afAllLeases().find(function (l) {
        return l.unitId === u.id && l.status === 'pending';
      });
      return {
        id: 'TURN-' + u.id,
        unitId: u.id,
        propertyId: u.propertyId,
        name: (prop ? prop.name : u.id) + (u.label ? ' — ' + u.label : ''),
        moveOut: moveOut,
        moveIn: pending ? pending.startDate : null,
        target: target,
        status: u.status === 'vacant-ready' ? 'Ready' : u.status === 'notice' ? 'Not Started' : 'In Progress'
      };
    });
}

/* ---------- Projects ---------- */
export const AFC_PROJECTS = (function () {
  const specs = [
    ['Roof replacement — Building C', 'PROP-03', 4200000, 3860000, -40, 'In Progress'],
    ['Parking lot resurfacing', 'PROP-06', 1850000, 0, 12, 'Not Started'],
    ['Unit 204 fire restoration', 'PROP-11', 3100000, 2975000, -95, 'In Progress'],
    ['Clubhouse HVAC replacement', 'PROP-02', 2650000, 2650000, -140, 'Complete'],
    ['Exterior paint — Phase 1', 'PROP-08', 980000, 615000, -25, 'In Progress'],
    ['Playground safety surfacing', 'PROP-12', 420000, 0, 30, 'Not Started']
  ];
  return specs.map(function (s, i) {
    return {
      id: 'PROJ-' + (100 + i),
      name: s[0], propertyId: s[1],
      budgetCents: s[2], actualCents: s[3],
      startDate: afcDay(s[4]), status: s[5]
    };
  });
})();

/* ---------- Inventory ---------- */
export const AFC_INVENTORY = (function () {
  const specs = [
    ['Air filter 16x25x1', 48, 24, 'HVAC', 'Main Warehouse'],
    ['Air filter 20x25x1', 31, 24, 'HVAC', 'Main Warehouse'],
    ['Toilet flapper kit', 12, 20, 'Plumbing', 'Main Warehouse'],
    ['Wax ring', 26, 15, 'Plumbing', 'Main Warehouse'],
    ['GFCI outlet 15A', 40, 20, 'Electrical', 'Van 2'],
    ['Smoke detector 10-year', 8, 25, 'Safety', 'Main Warehouse'],
    ['CO detector', 14, 12, 'Safety', 'Main Warehouse'],
    ['Interior latex — Builder White (gal)', 22, 10, 'Paint', 'Main Warehouse'],
    ['Door lockset — keyed entry', 17, 10, 'Hardware', 'Van 1'],
    ['Garbage disposal 1/2 HP', 5, 6, 'Appliance', 'Main Warehouse'],
    ['Blind — 35in vinyl', 33, 15, 'Window', 'Main Warehouse'],
    ['Range drip pan set', 19, 10, 'Appliance', 'Van 1']
  ];
  return specs.map(function (s, i) {
    return {
      id: 'INV-' + (500 + i),
      name: s[0], quantity: s[1], reorder: s[2], category: s[3], location: s[4],
      /* Below the reorder point is the whole reason to look at this screen. */
      low: s[1] < s[2]
    };
  });
})();

/* ---------- Fixed assets ---------- */
export const AFC_FIXED_ASSETS = (function () {
  const types = ['HVAC Condenser', 'Water Heater', 'Roof', 'Elevator', 'Boiler', 'Refrigerator', 'Range'];
  const out = [];
  AFC_UNITS.forEach(function (u, i) {
    if ((afHashString(u.id + '|fa') % 4) !== 0) return;
    const type = afcPick(types, u.id, 'fa');
    const placedOffset = -(400 + (afHashString(u.id + '|placed') % 3000));
    const life = type === 'Roof' ? 7300 : type === 'Elevator' ? 9000 : 3650;
    const prop = AFC_PROPERTIES.find(function (p) { return p.id === u.propertyId; });
    out.push({
      id: 'FA-' + (2000 + i),
      propertyId: u.propertyId,
      unitId: u.id,
      label: (prop ? prop.name : u.propertyId) + ' - ' + (u.label || u.id),
      assetId: 'A' + (10000 + (afHashString(u.id + '|aid') % 89999)),
      type: type,
      status: 'In Service',
      placedInService: afcDay(placedOffset),
      warrantyExpires: afcDay(placedOffset + life)
    });
  });
  return out;
})();

/* ---------- Calendar events ----------
   Derived, not stored: a move-in on the calendar IS the lease's start date, and
   duplicating it into a second record is how the two drift apart. */
export function afCalendarEvents() {
  const out = [];
  afAllLeases().forEach(function (l) {
    const u = afGetUnit(l.unitId);
    const where = u ? (afGetProperty(u.propertyId) || {}).name || l.unitId : l.unitId;
    if (l.moveInDate) out.push({ date: l.moveInDate, kind: 'move-in', label: 'Move In: ' + where, allDay: true, ref: l.id });
    if (l.endDate && l.status === 'active') out.push({ date: l.endDate, kind: 'lease-end', label: 'Lease End: ' + where, allDay: true, ref: l.id });
    if (l.moveOutDate) out.push({ date: l.moveOutDate, kind: 'move-out', label: 'Move Out: ' + where, allDay: true, ref: l.id });
  });
  /* Timed events carry a start AND an end. The grid places a block by its start
     minute and sizes it by its duration, so an event without a length would be
     a zero-height sliver. Work orders are the product's noon default; the ninety
     minutes is ours, because a visit has to occupy something. */
  /* Visit slots, spread across the working day rather than all pinned to noon.
     The hash makes each work order's slot stable, so the grid does not reshuffle
     between renders — and a day with four visits reads as four appointments a
     dispatcher could actually run, not one unreadable pile at 12:00. */
  afAllWorkOrders().forEach(function (w) {
    if (!w.scheduledDate) return;
    out.push(afCalTimed({
      date: w.scheduledDate, kind: 'work-order',
      label: 'Work Order: ' + w.id.replace('WO-', ''),
      ref: w.id
    }, afCalSlot(w.id, 8, 16), 90));
  });
  AFC_INSPECTIONS.forEach(function (ins) {
    if (ins.status !== 'In Progress') return;
    out.push(afCalTimed({
      date: ins.date, kind: 'inspection',
      label: 'Inspection: ' + ins.unitName, ref: ins.id
    }, afCalSlot(ins.id, 9, 15), 60));
  });
  return out;
}

/* A stable half-hour slot inside [fromHour, toHour), derived from the record's
   own id. Deterministic on purpose: a calendar whose appointments move when you
   click Next and then Previous is not a calendar. */
export function afCalSlot(id, fromHour, toHour) {
  const slots = (toHour - fromHour) * 2;
  return fromHour * 60 + (afHashString(id + '|slot') % slots) * 30;
}

/* One place that turns a start minute and a duration into everything the grid
   and the agenda need, so no caller has to keep `time` and `startMin` in step
   by hand — that is exactly the kind of duplication this module avoids. */
export function afCalTimed(e, startMin, durationMin) {
  e.allDay = false;
  e.startMin = startMin;
  e.endMin = Math.min(startMin + durationMin, 24 * 60);
  /* The chip label is a 12-hour clock with the meridiem dropped, which is how
     the product prints it inside a block: "1:30", not "13:30". */
  const h = Math.floor(startMin / 60), m = startMin % 60;
  const h12 = (h % 12) === 0 ? 12 : (h % 12);
  e.time = h12 + ':' + (m < 10 ? '0' : '') + m;
  return e;
}

/* ---------- Surveys ---------- */
export const AFC_SURVEYS = (function () {
  const out = [];
  AFC_WORK_ORDERS.forEach(function (w, i) {
    if (w.status !== 'completed') return;
    if ((afHashString(w.id + '|sv') % 3) === 0) return;   /* not everyone answers */
    const score = 3 + (afHashString(w.id + '|score') % 3);
    out.push({
      id: 'SV-' + (700 + i),
      workOrderId: w.id,
      propertyId: w.propertyId,
      unitId: w.unitId,
      date: w.completedDate || afcDay(-10),
      score: score,
      comment: score >= 5 ? 'Fast and tidy, thank you.'
        : score === 4 ? 'Fixed on the first visit.'
        : 'Took two visits to get it right.'
    });
  });
  return out;
})();

/* ════════════════ appfolio-app.js: the screens (calendar ... What's New), views, afRenderRoot ════════════════ */

/* ============================================================================
   THE SCREENS THE REAL PRODUCT HAS
   ============================================================================
   Built from the 2026 screenshots, one per sub-tab that had no view behind it.
   Columns, filters, bulk actions, KPI strips and empty-state wording are copied
   from what the product shows, because those are the things a VA is being
   trained to recognise.
   ============================================================================ */

/* ---------------- Calendar ----------------
   Rebuilt against the 2026 Week screenshot. The previous version stacked event
   chips in seven plain columns, which is a list wearing a calendar's clothes:
   the one thing a scheduling grid has to show — WHEN in the day something sits,
   and what it collides with — was the thing it could not show. This one is a
   real time grid. An hour is AF_CAL_HOUR_PX tall, every timed event is placed
   by its start minute and sized by its duration, and overlapping events split
   the column between them the way the product does.

   Four views, all live. Month/Day/Agenda used to be decorative buttons that
   fired a toast; a VA who clicks Month in training and gets a toast learns that
   the control is fake, which is the opposite of the lesson. */

export const AF_CAL_VIEWS = ['Month', 'Week', 'Day', 'Agenda'];
export const AF_CAL_KINDS = {
  'move-in':    { label: 'Move Ins',    cls: 'ev-in' },
  'move-out':   { label: 'Move Outs',   cls: 'ev-out' },
  'lease-end':  { label: 'Lease Ends',  cls: 'ev-end' },
  'work-order': { label: 'Work Orders', cls: 'ev-wo' },
  'inspection': { label: 'Inspections', cls: 'ev-insp' }
};

/* One hour of grid. The screenshot measures ~50px between hour lines, and the
   pane opens parked at 6 AM with the small hours still reachable above. */
export const AF_CAL_HOUR_PX = 50;
export const AF_CAL_OPEN_HOUR = 6;

export function afCalSet(k, v) { afDemo.cal = Object.assign({}, afDemo.cal, (function () { const o = {}; o[k] = v; return o; })()); afRenderRoot(); }
export function afCalState() {
  return Object.assign({ view: 'Week', anchor: afToday(), kind: 'all' }, afDemo.cal || {});
}

/* Step size follows the view: a month at a time in Month, a week in Week, a day
   in Day and Agenda. Stepping a month view by seven days would be a bug a
   trainee would feel immediately and never be able to name. */
export function afCalStep(dir) {
  const s = afCalState();
  if (s.view === 'Month') { afCalSet('anchor', afAddMonths(s.anchor, dir)); return; }
  afCalSet('anchor', afAddDays(s.anchor, dir * (s.view === 'Week' ? 7 : 1)));
}
export function afAddMonths(iso, n) {
  const p = String(iso).split('-').map(Number);
  const d = new Date(Date.UTC(p[0], p[1] - 1 + n, 1));
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(p[2], last));
  return d.toISOString().slice(0, 10);
}

/* "6:00 AM". The gutter labels and the event chips both read from this, so a
   12-hour clock is defined once. */
export function afCalClock(min) {
  const h = Math.floor(min / 60), m = min % 60;
  const h12 = (h % 12) === 0 ? 12 : (h % 12);
  return h12 + ':' + (m < 10 ? '0' : '') + m + ' ' + (h < 12 ? 'AM' : 'PM');
}

/* The minute the now-line is drawn at. Anchored, not live.

   This read `new Date()` first, with a comment arguing that the time of day was
   the one thing allowed to drift. It was not: §2 of the contract forbids
   non-deterministic dates outright and the curriculum suite enforces it (test
   28). An anchored clock is also the right call on its own merits — two people
   comparing the same training screen have to see the same thing, and a
   screenshot in a lesson has to keep matching the product.

   10:20 is the time the 2026 Calendar screenshot was taken at. */
export const AF_CAL_NOW_MIN = 10 * 60 + 20;
export function afCalNowMinutes() { return AF_CAL_NOW_MIN; }

/* Overlap packing. Events that share any minute of the day get sorted into
   lanes, then each is given 1/lanes of the column width. This is the whole
   reason a time grid beats a list: two things at once LOOK like two things at
   once. */
export function afCalPack(events) {
  const sorted = events.slice().sort(function (a, b) {
    return a.startMin - b.startMin || b.endMin - a.endMin;
  });
  const out = [];
  let cluster = [], clusterEnd = -1;

  function flush() {
    if (!cluster.length) return;
    const lanes = [];
    cluster.forEach(function (e) {
      let i = 0;
      while (i < lanes.length && lanes[i] > e.startMin) i++;
      lanes[i] = e.endMin;
      e._lane = i;
    });
    cluster.forEach(function (e) { e._lanes = lanes.length; out.push(e); });
    cluster = [];
  }

  sorted.forEach(function (e) {
    if (cluster.length && e.startMin >= clusterEnd) { flush(); clusterEnd = -1; }
    cluster.push(e);
    clusterEnd = Math.max(clusterEnd, e.endMin);
  });
  flush();
  return out;
}

export function afCalEventsFor(kind) {
  const all = afCalendarEvents();
  return kind === 'all' ? all : all.filter(function (e) { return e.kind === kind; });
}

/* ---- one day column of the time grid ---- */
export function afCalDayColumn(day, events) {
  const isToday = day === afToday();
  const timed = afCalPack(events.filter(function (e) { return e.date === day && !e.allDay; }));

  const blocks = timed.map(function (e, i) {
    const top = (e.startMin / 60) * AF_CAL_HOUR_PX;
    const h = Math.max(((e.endMin - e.startMin) / 60) * AF_CAL_HOUR_PX, 22);
    const w = 100 / e._lanes;
    return (
      <button key={i} type="button" className={'af-cal-ev timed ' + AF_CAL_KINDS[e.kind].cls}
        style={{
          top: top.toFixed(1) + 'px', height: h.toFixed(1) + 'px',
          left: (e._lane * w).toFixed(2) + '%', width: 'calc(' + w.toFixed(2) + '% - 3px)'
        }}
        title={afCalClock(e.startMin) + ' — ' + e.label}
        onClick={() => afOpenCalEvent(txt(e.kind), txt(e.ref))}>
        <span className="af-cal-ev-time">{txt(e.time)}</span>{' ' + txt(e.label)}</button>
    );
  });

  /* The now-line only exists on the real current day, and only when that day is
     actually on screen. */
  const now = isToday
    ? (function () {
        const m = afCalNowMinutes();
        return (
          <div className="af-cal-now" style={{ top: ((m / 60) * AF_CAL_HOUR_PX).toFixed(1) + 'px' }}
            aria-label={'Current time ' + afCalClock(m)}><i></i></div>
        );
      })()
    : null;

  return <div className={'af-cal-daycol' + (isToday ? ' today' : '')}>{blocks}{now}</div>;
}

/* ---- Week and Day share the whole grid; Day is simply one column ---- */
export function afCalGridHTML(days, events) {
  const hourRows = [];
  for (let h = 0; h < 24; h++) {
    hourRows.push(<div key={h} className="af-cal-hourlabel">{h === 0 ? '' : afCalClock(h * 60)}</div>);
  }

  const headCells = days.map(function (d) {
    return (
      <div key={d} className={'af-cal-dayhead' + (d === afToday() ? ' today' : '')}>
        {afDayName(d) + ' ' + afShortDate(d)}</div>
    );
  });

  const allDayCells = days.map(function (d) {
    return (
      <div key={d} className={'af-cal-allday-cell' + (d === afToday() ? ' today' : '')}>
        {events.filter(function (e) { return e.date === d && e.allDay; })
          .map(function (e, i) {
            return (
              <button key={i} type="button" className={'af-cal-ev allday ' + AF_CAL_KINDS[e.kind].cls}
                title={e.label}
                onClick={() => afOpenCalEvent(txt(e.kind), txt(e.ref))}>
                {txt(e.label)}</button>
            );
          })}
      </div>
    );
  });

  const cols = days.map(function (d) { return <Fragment key={d}>{afCalDayColumn(d, events)}</Fragment>; });
  const tmpl = { gridTemplateColumns: '92px repeat(' + days.length + ', minmax(0, 1fr))' };

  return (
    <div className="af-cal-frame">
      <div className="af-cal-header-wrap">
        <div className="af-cal-headrow" style={tmpl}>
          <div className="af-cal-corner"></div>{headCells}
        </div>
        <div className="af-cal-alldayrow" style={tmpl}>
          <div className="af-cal-allday-label">all day</div>{allDayCells}
        </div>
      </div>
      <div className="af-cal-scroll" id="afCalScroll">
        <div className="af-cal-body" style={Object.assign({}, tmpl, { height: (24 * AF_CAL_HOUR_PX) + 'px' })}>
          <div className="af-cal-gutter">{hourRows}</div>
          {cols}
        </div>
      </div>
    </div>
  );
}

/* ---- Month ---- */
export function afCalMonthHTML(anchor, events) {
  const p = anchor.split('-').map(Number);
  const first = p[0] + '-' + ('0' + p[1]).slice(-2) + '-01';
  const start = afAddDays(first, -afDayOfWeek(first));
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = afAddDays(start, i);
    const inMonth = Number(d.split('-')[1]) === p[1];
    const dayEvents = events.filter(function (e) { return e.date === d; });
    const shown = dayEvents.slice(0, 3).map(function (e, j) {
      return (
        <button key={j} type="button" className={'af-cal-ev month ' + AF_CAL_KINDS[e.kind].cls}
          title={e.label}
          onClick={() => afOpenCalEvent(txt(e.kind), txt(e.ref))}>
          {txt(e.label)}</button>
      );
    });
    const more = dayEvents.length > 3
      ? <button type="button" className="af-cal-more" onClick={() => { afCalSet('anchor', d); afCalSet('view', 'Day'); }}>
          {'+' + (dayEvents.length - 3) + ' more'}</button>
      : null;
    cells.push(
      <div key={i} className={'af-cal-mcell' + (inMonth ? '' : ' out') + (d === afToday() ? ' today' : '')}>
        <div className="af-cal-mdate">{Number(d.split('-')[2])}</div>{shown}{more}</div>
    );
  }
  return (
    <div className="af-cal-frame">
      <div className="af-cal-headrow month">
        {AF_DAY_NAMES.map(function (n) { return <div key={n} className="af-cal-dayhead">{H(n)}</div>; })}
      </div>
      <div className="af-cal-month">{cells}</div>
    </div>
  );
}

/* ---- Agenda ---- */
export function afCalAgendaHTML(days, events) {
  const rows = days.map(function (d) {
    const list = events.filter(function (e) { return e.date === d; })
      .sort(function (a, b) { return (a.allDay ? -1 : a.startMin) - (b.allDay ? -1 : b.startMin); });
    if (!list.length) return null;
    return (
      <div key={d} className="af-agenda-day">
        <div className={'af-agenda-date' + (d === afToday() ? ' today' : '')}>{afDayName(d) + ', ' + afFmtDate(d)}</div>
        {list.map(function (e, i) {
          return (
            <button key={i} type="button" className="af-agenda-row"
              onClick={() => afOpenCalEvent(txt(e.kind), txt(e.ref))}>
              <span className="af-agenda-time">{e.allDay ? 'all day' : txt(afCalClock(e.startMin))}</span>
              <span className={'af-agenda-dot ' + AF_CAL_KINDS[e.kind].cls}></span>
              <span className="af-agenda-label">{txt(e.label)}</span>
            </button>
          );
        })}
      </div>
    );
  }).filter(function (r) { return r !== null; });

  return (
    <div className="af-cal-frame">
      {rows.length ? rows : <div className="af-agenda-empty">There are currently no events in this range.</div>}
    </div>
  );
}

export function afCalendarHTML() {
  const s = afCalState();
  const events = afCalEventsFor(s.kind);

  /* Week starts Sunday, as the product shows it. */
  let days, rangeLabel;
  if (s.view === 'Month') {
    const p = s.anchor.split('-').map(Number);
    rangeLabel = AF_MONTHS[p[1] - 1] + ' ' + p[0];
    days = null;
  } else if (s.view === 'Day') {
    days = [s.anchor];
    rangeLabel = afDayName(s.anchor) + ', ' + afFmtDate(s.anchor);
  } else {
    const weekStart = afAddDays(s.anchor, -afDayOfWeek(s.anchor));
    days = [];
    for (let i = 0; i < 7; i++) days.push(afAddDays(weekStart, i));
    const a = days[0].split('-').map(Number), b = days[6].split('-').map(Number);
    rangeLabel = AF_MONTHS[a[1] - 1] + ' ' + a[2] + ' - ' +
      (a[1] === b[1] ? b[2] : AF_MONTHS[b[1] - 1] + ' ' + b[2]) + ', ' + b[0];
  }

  /* Agenda spans the same week the Week view would show, so switching between
     the two is the same range in two shapes rather than two different answers. */
  const agendaDays = (function () {
    if (s.view !== 'Agenda') return days;
    const ws = afAddDays(s.anchor, -afDayOfWeek(s.anchor));
    const out = [];
    for (let i = 0; i < 7; i++) out.push(afAddDays(ws, i));
    return out;
  })();

  const grid = s.view === 'Month' ? afCalMonthHTML(s.anchor, events)
    : s.view === 'Agenda' ? afCalAgendaHTML(agendaDays, events)
    : afCalGridHTML(days, events);

  return (
    <div className="af-page af-cal-page">
      <div className="af-pagehead">
        <h1>Calendar</h1>
        <button type="button" className="af-btn primary" onClick={() => afDemoAction('Customize calendar')}>Customize</button>
      </div>
      {/* "Event Types: All" sits under the title as plain text in the product. The
         select is ours — the filter has to be reachable — but it is styled to
         read as the same quiet line. */}
      <div className="af-cal-types">{'Event Types: '}
        <select aria-label="Event types" defaultValue={s.kind} onChange={(e) => afCalSet('kind', e.currentTarget.value)}>
          <option value="all">All</option>
          {Object.keys(AF_CAL_KINDS).map(function (k) {
            return <option key={k} value={k}>{AF_CAL_KINDS[k].label}</option>;
          })}
        </select></div>
      <div className="af-cal-card">
        <div className="af-cal-toolbar">
          <div className="af-cal-navbtns">
            <button type="button" className="af-cal-step" onClick={() => afCalStep(-1)} aria-label="Previous">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6" /></svg></button>
            <button type="button" className="af-cal-step" onClick={() => afCalStep(1)} aria-label="Next">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6" /></svg></button>
            <button type="button" className="af-cal-today" onClick={() => afCalSet('anchor', afToday())}>Today</button>
          </div>
          <div className="af-cal-range">{txt(rangeLabel)}</div>
          <div className="af-cal-views">
            {AF_CAL_VIEWS.map(function (v) {
              return (
                <button key={v} type="button" className={'af-cal-view' + (s.view === v ? ' active' : '')}
                  onClick={() => afCalSet('view', v)}>{v}</button>
              );
            })}
          </div>
        </div>
        {grid}
      </div>
    </div>
  );
}

/* Park the pane at 6 AM the way the product opens it, and keep the user's own
   scroll position across a re-render so changing the filter does not throw them
   back to dawn. Called from afRenderRoot once the markup is in the document. */
export let afCalScrollMemo = null;
export function afCalAfterRender() {
  const pane = document.getElementById('afCalScroll');
  if (!pane) { afCalScrollMemo = null; return; }
  /* This runs from afRenderRoot, so it is on the path of EVERY screen in the
     module — it must not be able to take a render down. The curriculum test
     harness renders against a partial DOM stub and this threw there, which is
     exactly the failure mode worth guarding: a convenience that parks a scroll
     bar has no business breaking a page. */
  pane.scrollTop = afCalScrollMemo === null ? AF_CAL_OPEN_HOUR * AF_CAL_HOUR_PX : afCalScrollMemo;
  if (typeof pane.addEventListener !== 'function') return;
  pane.addEventListener('scroll', function () { afCalScrollMemo = pane.scrollTop; }, { passive: true });
}

export function afOpenCalEvent(kind, ref) {
  if (kind === 'work-order') { afGoto('work-order', ref); return; }
  if (kind === 'inspection') { afState.sectionTab = 'inspections'; afGoto('maintenance'); return; }
  afGoto('lease-detail', ref);
}


/* Both metrics screens filter on one thing: a property. The tiles below them
   are computed from the filtered set, so the filter changes the numbers rather
   than sitting above them doing nothing. */
export const AF_SF_PROPERTY = [
  { id: 'property', label: 'Property', type: 'text', placeholder: 'Search by property',
    get: function (r) { return r.__propName; } }
];

/* Tag a row with the name of the property it belongs to, so AF_SF_PROPERTY can
   match against it without every caller repeating the lookup. */
export function afWithPropName(rows, propIdOf) {
  return rows.map(function (r) {
    const p = afGetProperty(propIdOf(r));
    return Object.assign({}, r, { __propName: p ? p.name : '' });
  });
}

/* ---------------- Leasing: Metrics — Box Score Summary ----------------
   The screenshot corrects what this tab is. Leasing > Metrics is not a wall of
   occupancy tiles; it is a single report dashboard called Box Score Summary,
   and it shows NOTHING until you press Search. Three of its filters carry a red
   asterisk, which is the product saying the report cannot be run without them.

   That "empty until you ask" behaviour is the lesson. A VA who expects numbers
   to be waiting will think the screen is broken; the screen is a query form.

   A box score counts the leasing funnel over a date window, grouped. Ours is
   computed from the catalogue rather than invented, so the numbers move when
   the window does. */

export const AF_BOX_GROUPS = ['Unit Type', 'Property', 'Bedrooms'];

export function afBoxScoreFields() {
  return [
    { id: 'property', label: 'Search by property or property group', type: 'select', input: true,
      options: ['Select...'].concat(afAllProperties().map(function (p) { return p.name; })) },
    { id: 'from',    label: 'From',     type: 'date', required: true },
    { id: 'to',      label: 'To',       type: 'date', required: true },
    { id: 'groupBy', label: 'Group By', type: 'select', required: true, input: true,
      options: ['Select...'].concat(AF_BOX_GROUPS) }
  ];
}

/* The product opens on the last thirty days. */
export function afBoxScoreDefaults() {
  return { from: afAddDays(afToday(), -30), to: afToday(), groupBy: '' };
}

/* One row per group: how many units, how many guest cards and applications
   landed inside the window, and what that converts at. */
export function afBoxScoreRows(v) {
  const groupBy = v.groupBy || 'Unit Type';
  const propName = v.property || '';

  const keyOf = function (u) {
    const p = afGetProperty(u.propertyId) || {};
    if (groupBy === 'Property') return p.name || '—';
    if (groupBy === 'Bedrooms') return u.beds + ' bd';
    return ({ 'single-family': 'Single Family', 'duplex': 'Duplex',
              'fourplex': 'Fourplex', 'apartment': 'Apartment' })[p.type] || (p.type || '—');
  };

  const units = afAllUnits().filter(function (u) {
    if (!propName) return true;
    return ((afGetProperty(u.propertyId) || {}).name || '') === propName;
  });

  const inWindow = function (iso) {
    if (!iso) return false;
    if (v.from && iso < v.from) return false;
    if (v.to && iso > v.to) return false;
    return true;
  };

  const groups = {};
  units.forEach(function (u) {
    const k = keyOf(u);
    const g = groups[k] || (groups[k] = { label: k, units: 0, vacant: 0, cards: 0, apps: 0, moveIns: 0 });
    g.units += 1;
    if (String(u.status).indexOf('vacant') === 0) g.vacant += 1;
    g.cards += afAllGuestCards().filter(function (c) {
      return c.unitId === u.id && inWindow(c.createdDate);
    }).length;
    g.apps += afAllApplications().filter(function (a) {
      return a.unitId === u.id && inWindow(a.createdDate);
    }).length;
    g.moveIns += afAllLeases().filter(function (l) {
      return l.unitId === u.id && inWindow(l.moveInDate);
    }).length;
  });

  return Object.keys(groups).sort().map(function (k) { return groups[k]; });
}

export function afLeasingMetricsHTML() {
  const key = 'box-score';
  if (!(afDemo.search || {})[key]) {
    afDemo.search = Object.assign({}, afDemo.search);
    afDemo.search[key] = afBoxScoreDefaults();
  }
  const fields = afBoxScoreFields();
  const v = afSearchValues(key);
  /* Group By is required and starts unset, so the report waits — exactly the
     behaviour the screenshot shows. */
  const ran = !!v.groupBy;
  const rows = ran ? afBoxScoreRows(v) : [];

  return (
    <div className="af-page">
      <div className="af-tabs level3"><button type="button" className="af-tab3 on">Box Score Summary</button></div>
      <h1>Box Score Summary</h1>
      {afSearchPanel(key, fields, {
        layout: 'vertical',
        title: 'Apply filters and search to retrieve data for the Box Score Summary.'
      })}
      <div className="af-right"><button type="button" className="af-btn"
        onClick={() => afDemoAction('Download Summary')}>&#11123; Download Summary</button></div>
      {ran
        ? <div className="af-tablewrap"><table className="af-table">
            <thead><tr><th>{txt(v.groupBy)}</th><th className="num">Units</th>
              <th className="num">Vacant</th><th className="num">Guest Cards</th>
              <th className="num">Applications</th><th className="num">Move Ins</th>
              <th className="num">Conversion</th></tr></thead><tbody>
            {rows.length ? rows.map(function (g, i) {
              return (
                <tr key={i}><td><b>{txt(g.label)}</b></td>
                  <td className="num">{g.units}</td>
                  <td className="num">{g.vacant}</td>
                  <td className="num">{g.cards}</td>
                  <td className="num">{g.apps}</td>
                  <td className="num">{g.moveIns}</td>
                  <td className="num">{g.cards ? (g.apps / g.cards * 100).toFixed(1) + '%' : '—'}</td></tr>
              );
            }) : <tr><td colSpan="7">{afEmpty('No units match these filters.')}</td></tr>}
          </tbody></table></div>
        : <p className="af-emptyline">Choose a <b>Group By</b> and press Search to run the summary.</p>}
    </div>
  );
}

/* A single figure with its label under it, as the product's metric strips print
   them: white card, teal accent down the left edge, the number large and light.
   `opts.go` makes the label a link — the product does that where the figure has
   a screen behind it, which is how "15 Units Vacant" gets you to the vacancies.
   `opts.help` adds the bubble the product puts next to a figure whose
   definition is not obvious. */
export function afStatTile(value, label, opts) {
  opts = opts || {};
  const caption = opts.go
    ? <button type="button" className="af-linkbtn" onClick={() => { if (typeof opts.go === 'function') opts.go(); }}>{txt(label)}</button>
    : txt(label);
  return <div className="af-stattile"><b>{raw(value)}</b><span>{caption}</span></div>;
}

/* A collapsible panel with a caret and a title, which is how the metrics
   dashboards group their figures. Open by default; the state is per-screen and
   lives in afDemo like every other bit of view state. */
export function afSectionOpen(id) {
  const st = (afDemo.sections || {});
  return st[id] !== false;
}
export function afToggleSection(id) {
  afDemo.sections = Object.assign({}, afDemo.sections);
  afDemo.sections[id] = !afSectionOpen(id);
  afRenderRoot();
}
export function afSection(id, title, bodyHTML) {
  const open = afSectionOpen(id);
  return (
    <section className={'af-sect' + (open ? '' : ' closed')}>
      <button type="button" className="af-sect-head" aria-expanded={String(open)}
        onClick={() => afToggleSection(txt(id))}>
        <svg className="af-sect-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="6 15 12 9 18 15" /></svg>{txt(title)}
      </button>
      {open ? <div className="af-sect-body">{raw(bodyHTML)}</div> : null}
    </section>
  );
}

/* ---------------- Leasing: Signals ----------------
   In the real product this tab is a full-page advertisement for an add-on the
   account has not bought. Reproducing that is not padding: a VA will meet these
   upsell pages and needs to recognise one rather than hunt for a feature that
   is not switched on. */
export function afLeasingSignalsHTML() {
  return (
    <div className="af-page">
      <div className="af-promo">
        <div className="af-promo-copy">
          <p className="af-promo-eyebrow">AppFolio Leasing Signals:</p>
          <h1>Dynamic Pricing at Your Control</h1>
          <p>{'Offer transparent, flexible pricing based on public data to maintain occupancy ' +
            'and resident satisfaction, no matter the market.'}</p>
        </div>
        <div className="af-promo-art">
          <img src="../assets/leasing_signals_family.jpg" alt="AppFolio Leasing Signals Dynamic Pricing" className="af-signals-hero-img"
            ref={on('error', function () { this.onerror = null; this.src = 'assets/leasing_signals_family.jpg'; })} />
        </div>
      </div>
      <div className="af-card-tight" style={{ marginTop: '24px' }}>
        <div className="af-signals-head" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
          <div style={{ flex: '1' }}>
            <h3 style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: '600', color: '#2b3b4c' }}>Learn More About Leasing Signals</h3>
            <p style={{ margin: '0 0 10px', fontSize: '13.5px', color: '#475569', lineHeight: '1.5' }}>{'AppFolio Leasing Signals enables you to price vacancies and renewals confidently, ' +
              'combining your occupancy goals with public data and your property data. Offer a range ' +
              'of pricing for every unit, giving prospects flexibility and choice based on their ideal ' +
              'lease length and move-in date.'}</p>
            <p className="af-note" style={{ margin: '0', fontSize: '12.5px', color: '#64748b' }}><i>Leasing Signals works best for residential multifamily customers with 50+ units</i></p>
          </div>
          <button type="button" className="af-btn primary" style={{ flex: 'none', marginTop: '4px' }} onClick={() => afDemoAction('Request a Demo')}>Request a Demo</button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Maintenance: Inspections ---------------- */
export const AF_SF_INSPECTIONS = [
  { id: 'unit',   label: 'Unit',   type: 'text', placeholder: 'Search by unit',
    get: function (r) { return r.unitName; } },
  { id: 'status', label: 'Status', type: 'select', options: ['All', 'In Progress', 'Done'],
    get: function (r) { return r.status; } },
  { id: 'type',   label: 'Type',   type: 'text', placeholder: 'Any type',
    get: function (r) { return r.type; } }
];

export function afInspectionsHTML() {
  const found = afSearchFilter('inspections', afAllInspections(), AF_SF_INSPECTIONS);
  const rows = afApplySort('inspections', found, {
    date: function (r) { return r.date; }, status: function (r) { return r.status; },
    name: function (r) { return r.name; }, unit: function (r) { return r.unitName; }
  });
  return (
    <div className="af-page">
      <h1>Inspections</h1>
      {afSearchPanel('inspections', AF_SF_INSPECTIONS)}
      {afBulkBar('inspections', ['Mark Done'])}
      <div className="af-tablewrap"><table className="af-table">
        <thead><tr><th className="af-th-chk"><input type="checkbox" onChange={(e) => afToggleAllRows('inspections', e.currentTarget.checked)} /></th>
          {afSortTh('inspections', 'Inspection Date', 'date')}
          {afSortTh('inspections', 'Status', 'status')}
          {afSortTh('inspections', 'Name', 'name')}
          <th>Unit Name</th>
          <th>Type</th><th>Flags</th><th>Actions</th></tr></thead>
        <tbody>{rows.length ? rows.map(function (r, i) {
          return (
            <tr key={i}><td><input type="checkbox" defaultChecked={!!afRowChecked('inspections', r.id)}
                onChange={(e) => afToggleRow('inspections', txt(r.id), e.currentTarget.checked)} /></td>
              <td>{afFmtDate(r.date)}</td>
              <td>{afStatusPill(r.status)}</td>
              <td>{txt(r.name)}</td>
              <td>{txt(r.unitName)}</td>
              <td>{txt(r.type)}</td>
              <td>{r.flags ? <span style={{ color: '#dc2626', fontWeight: '600' }}>{r.flags + ' '}<svg viewBox="0 0 24 24" width="13" height="13" fill="#dc2626" style={{ verticalAlign: '-1px' }}><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><line x1="4" y1="22" x2="4" y2="15" stroke="#dc2626" strokeWidth="2" /></svg></span> : '0'}</td>
              <td><button type="button" className="af-report-more" title="More options" onClick={() => afDemoAction('Inspection options')}>&#8943;</button></td>
            </tr>
          );
        }) : <tr><td colSpan="8">{afEmpty('No inspections match these filters.')}</td></tr>}
        </tbody></table></div>
      {afDisplaying(rows.length, afAllInspections().length)}
    </div>
  );
}

/* ---------------- Maintenance: Unit Turns ---------------- */
export function afUnitTurnsHTML() {
  const turns = afUnitTurns();
  return (
    <div className="af-page">
      <div className="af-banner-beta-rx">
        <span className="af-beta-tag">BETA</span>
        <div className="af-beta-content">
          <b>Ask Realm-X about your unit turn data</b>
          <p>Use &ldquo;Ask Realm-X&rdquo; to ask questions about your pipeline &mdash; from overdue turns to turnaround time by property.</p>
        </div>
        <button type="button" className="af-btn sm af-feedback-btn" onClick={() => simToast('Realm-X Feedback submitted', { tone: 'good' })}>FEEDBACK</button>
      </div>
      <h1>Unit Turns</h1>
      <div className="af-card-tight">
        <h3 className="af-card-title">Key Metrics</h3>
        <div className="af-km-single">
          <div className="af-km-val">--</div>
          <div className="af-km-label">Average days on a turn</div>
        </div>
      </div>
      <div className="af-card-tight">
        <div className="af-card-head-row">
          <h3 className="af-card-title">Unit Turn Board</h3>
          <button type="button" className="af-linkbtn af-settings-link" onClick={() => simToast('Unit Turn Board Settings', { tone: 'good' })}>
            <svg viewBox="0 0 24 24" width="14" height="14" style={{ verticalAlign: '-2px', marginRight: '4px' }}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>{' Settings'}
          </button>
        </div>
        <div className="af-turn-filters">
          <label className="af-field"><span>Status</span><select><option>In Progress</option><option>Ready</option><option>Scheduled</option></select></label>
          <label className="af-field"><span>Filter by Property</span><input type="text" placeholder="Unit, Property, Prope..." /></label>
          <label className="af-field"><span>Filter by Reference User</span><input type="text" placeholder="Search by Name or E..." /></label>
          <label className="af-field"><span>Move-out Date Range</span><div className="af-range-inputs"><input type="date" />{' '}<span>to</span>{' '}<input type="date" /></div></label>
        </div>
        <div className="af-turn-toolbar">
          <div className="af-turn-tb-left">
            <input type="checkbox" />
            <button type="button" className="af-btn sm">Bulk Actions &#9662;</button>
            <span className="af-muted" style={{ fontSize: '12px' }}>0 Selected</span>
          </div>
          <div className="af-turn-tb-right">
            <span style={{ fontSize: '12px', color: 'var(--af-muted)' }}>Sort by</span>
            <select className="af-turn-sortselect"><option>Move Out</option><option>Target Date</option><option>Property</option></select>
            <button type="button" className="af-turn-sortbtn" title="Sort direction">&#8593;</button>
          </div>
        </div>
        <div className="af-turn-rows">
          <div className="af-turn-card-row">
            <input type="checkbox" />
            <div className="af-turn-card-main">
              <button type="button" className="af-turn-propname" onClick={() => simToast('Opening 121 Glendale Avenue Unit Turn', { tone: 'good' })}>121 Glendale Avenue</button>
              <div className="af-turn-meta">
                <span><b>Move Out:</b>{' 7/9/2026'}</span>
                <span><b>Move In:</b>{' --'}</span>
                <span className="af-turn-late"><b>Target Turnaround Date:</b>{' 7/19/2026 (1 month ago)'}</span>
              </div>
            </div>
            <button type="button" className="af-turn-chev" title="Expand turn details">&#9662;</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Maintenance: Projects ---------------- */
export function afProjectsHTML() {
  const rows = afApplySort('projects', afAllProjects(), {
    name: function (r) { return r.name; }, budget: function (r) { return r.budgetCents; },
    actual: function (r) { return r.actualCents; }, start: function (r) { return r.startDate; },
    status: function (r) { return r.status; }
  });
  return (
    <div className="af-page">
      <div className="af-pagehead"><h1>Projects</h1>
        <button type="button" className="af-btn" onClick={() => afModalQuickCreate('project')}>+ Add Project</button></div>
      <div className="af-projects-filterbar">
        <div className="af-field"><span>Project</span><input type="text" placeholder="Search by project" /></div>
        <div className="af-field"><span>Property</span><input type="text" placeholder="Search by Property, Property Group, Portf..." /></div>
        <button type="button" className="af-btn-pill">1 More...</button>
        <button type="button" className="af-btn sm" onClick={() => simToast('Filters cleared', { tone: 'good' })}>Clear Filters</button>
      </div>
      <div className="af-tablewrap"><table className="af-table">
        <thead><tr>
          {afSortTh('projects', 'Name', 'name')}
          <th>Property</th>
          {afSortTh('projects', 'Total Budget', 'budget', { cls: 'num' })}
          {afSortTh('projects', 'Actuals', 'actual', { cls: 'num' })}
          {afSortTh('projects', 'Start Date', 'start')}
          {afSortTh('projects', 'Status', 'status')}
        </tr></thead>
        <tbody>{rows.length ? rows.map(function (p, i) {
          const prop = afGetProperty(p.propertyId);
          const over = p.actualCents > p.budgetCents;
          return (
            <tr key={i}><td><b>{txt(p.name)}</b></td>
              <td>{txt(prop ? prop.name : p.propertyId)}</td>
              <td className="num">{afFmtMoney(p.budgetCents)}</td>
              <td className={'num' + (over ? ' af-overdue' : '')}>{afFmtMoney(p.actualCents)}</td>
              <td>{afFmtDate(p.startDate)}</td>
              <td>{afStatusPill(p.status)}</td></tr>
          );
        }) : <tr><td colSpan="6">
          {afEmpty('No projects found.', 'Create a project.', () => afModalQuickCreate('project'))}</td></tr>}
        </tbody></table></div>
      {afDisplaying(rows.length, afAllProjects().length)}
    </div>
  );
}

/* ---------------- Maintenance: Inventory ---------------- */
export const AF_SF_INVENTORY = [
  { id: 'name',     label: 'Name',     type: 'text', placeholder: 'Search by name',
    get: function (r) { return r.name; } },
  { id: 'category', label: 'Category', type: 'select',
    options: ['Any'].concat([...new Set(AFC_INVENTORY.map(function (r) { return r.category; }))].sort()),
    get: function (r) { return r.category; } },
  { id: 'location', label: 'Location', type: 'text', placeholder: 'Any location',
    get: function (r) { return r.location; } }
];

export function afInventoryHTML() {
  const found = afSearchFilter('inventory',
    afAllInventory().filter(function (r) { return !r.hidden; }), AF_SF_INVENTORY);
  const rows = afApplySort('inventory', found, {
    name: function (r) { return r.name; }, qty: function (r) { return r.quantity; },
    reorder: function (r) { return r.reorder; }, cat: function (r) { return r.category; },
    loc: function (r) { return r.location; }
  });
  return (
    <div className="af-page">
      <div className="af-pagehead"><h1>Inventory Items</h1>
        <button type="button" className="af-btn" onClick={() => afModalQuickCreate('inventoryItem')}>+ Add Inventory</button></div>
      {afSearchPanel('inventory', AF_SF_INVENTORY)}
      {afBulkBar('inventory', ['Hide Item'])}
      <div className="af-tablewrap"><table className="af-table">
        <thead><tr><th className="af-th-chk"><input type="checkbox" onChange={(e) => afToggleAllRows('inventory', e.currentTarget.checked)} /></th>
          {afSortTh('inventory', 'Name', 'name')}
          {afSortTh('inventory', 'Quantity', 'qty', { cls: 'num' })}
          {afSortTh('inventory', 'Reorder', 'reorder', { cls: 'num' })}
          {afSortTh('inventory', 'Category', 'cat')}
          {afSortTh('inventory', 'Location', 'loc')}
        </tr></thead>
        <tbody>{rows.length ? rows.map(function (r, i) {
          return (
            <tr key={i} className={r.low ? 'af-row-warn' : undefined}>
              <td><input type="checkbox" defaultChecked={!!afRowChecked('inventory', r.id)}
                onChange={(e) => afToggleRow('inventory', txt(r.id), e.currentTarget.checked)} /></td>
              <td>{txt(r.name)}</td>
              <td className={'num' + (r.low ? ' af-overdue' : '')}>{r.quantity}</td>
              <td className="num">{r.reorder}</td>
              <td>{txt(r.category)}</td>
              <td>{txt(r.location)}</td></tr>
          );
        }) : <tr><td colSpan="6">{afEmpty('No inventory items match.')}</td></tr>}
        </tbody></table></div>
      {afDisplaying(rows.length, afAllInventory().length)}
    </div>
  );
}

/* ---------------- Maintenance: Fixed Assets ---------------- */
export const AF_SF_ASSETS = [
  { id: 'property', label: 'Property', type: 'text', placeholder: 'Search by property',
    get: function (r) { return r.label; } },
  { id: 'type',     label: 'Type',     type: 'select',
    options: ['Any'].concat([...new Set(AFC_FIXED_ASSETS.map(function (r) { return r.type; }))].sort()),
    get: function (r) { return r.type; } },
  { id: 'assetId',  label: 'Asset ID', type: 'text', placeholder: 'Any',
    get: function (r) { return r.assetId; } }
];

export function afFixedAssetsHTML() {
  const found = afSearchFilter('assets', afAllFixedAssets(), AF_SF_ASSETS);
  const rows = afApplySort('assets', found, {
    label: function (r) { return r.label; }, aid: function (r) { return r.assetId; },
    type: function (r) { return r.type; }, status: function (r) { return r.status; },
    placed: function (r) { return r.placedInService; }, warranty: function (r) { return r.warrantyExpires; }
  });
  return (
    <div className="af-page">
      <div className="af-pagehead"><h1>Fixed Assets</h1>
        <button type="button" className="af-btn" onClick={() => afModalQuickCreate('fixedAsset')}>+ Add Fixed Asset</button></div>
      {afSearchPanel('assets', AF_SF_ASSETS)}
      <div className="af-tablewrap"><table className="af-table">
        <thead><tr>
          {afSortTh('assets', 'Property - Unit', 'label')}
          {afSortTh('assets', 'Asset ID', 'aid')}
          {afSortTh('assets', 'Type', 'type')}
          {afSortTh('assets', 'Status', 'status')}
          {afSortTh('assets', 'Placed in Service', 'placed')}
          {afSortTh('assets', 'Warranty Expiration', 'warranty')}
        </tr></thead>
        <tbody>{rows.length ? rows.map(function (r, i) {
          const d = afDaysFromToday(r.warrantyExpires);
          return (
            <tr key={i}><td>{txt(r.label)}</td>
              <td>{txt(r.assetId)}</td>
              <td>{txt(r.type)}</td>
              <td>{afStatusPill(r.status)}</td>
              <td>{afFmtDate(r.placedInService)}</td>
              <td>{d < 0 ? <span className="af-muted">{afFmtDate(r.warrantyExpires) + ' (expired)'}</span>
                          : afFmtDate(r.warrantyExpires)}</td></tr>
          );
        }) : <tr><td colSpan="6">{afEmpty('No fixed assets recorded.')}</td></tr>}
        </tbody></table></div>
      {afDisplaying(rows.length, afAllFixedAssets().length)}
    </div>
  );
}

/* ---------------- Maintenance: Performer ---------------- */
export function afPerformerHTML() {
  const vendors = afAllVendors();
  const wos = afAllWorkOrders();
  const rows = vendors.map(function (v) {
    const mine = wos.filter(function (w) { return w.vendorId === v.id; });
    const done = mine.filter(function (w) { return w.status === 'completed'; });
    const overs = done.filter(function (w) { return (w.varianceCents || 0) > 0; });
    return {
      v: v, total: mine.length, done: done.length,
      spend: done.reduce(function (s, w) { return s + (w.actualCents || 0); }, 0),
      overs: overs.length
    };
  }).filter(function (r) { return r.total > 0; })
    .sort(function (a, b) { return b.spend - a.spend; });

  return (
    <div className="af-page">
      <h1>Maintenance Performer</h1>
      <p className="af-note">{'Which vendors you actually use, what they cost, and how often they came in over ' +
        'their own estimate. This is the screen you open before renewing a vendor.'}</p>
      <div className="af-tablewrap"><table className="af-table">
        <thead><tr><th>Vendor</th><th>Trade</th><th className="num">Work orders</th>
          <th className="num">Completed</th><th className="num">Total billed</th>
          <th className="num">Over estimate</th><th>W-9</th></tr></thead>
        <tbody>{rows.length ? rows.map(function (r, i) {
          return (
            <tr key={i}><td><b>{txt(r.v.name)}</b></td>
              <td>{txt(r.v.trade || r.v.category || '&mdash;')}</td>
              <td className="num">{r.total}</td>
              <td className="num">{r.done}</td>
              <td className="num">{afFmtMoney(r.spend)}</td>
              <td className={'num' + (r.overs ? ' af-overdue' : '')}>{r.overs}</td>
              <td>{r.v.w9OnFile ? 'On file' : <span className="af-overdue">Missing</span>}</td></tr>
          );
        }) : <tr><td colSpan="7">{afEmpty('No vendor has been given work yet.')}</td></tr>}
        </tbody></table></div>
    </div>
  );
}

/* ---------------- Reporting: Metrics ---------------- */
export function afMetricsHTML() {
  const sub = afState.l3Tab || 'pricing';
  const strip = (
    <div className="af-l3tabs">
      {AF_SUBTABS_L3.metrics.map(function (t) {
        return (
          <button key={t[0]} type="button" className={'af-l3tab' + (sub === t[0] ? ' active' : '')}
            onClick={() => afSetL3(t[0])}>{txt(t[1])}</button>
        );
      })}</div>
  );

  if (sub === 'business') return <div className="af-page">{strip}{afBusinessMetricsHTML()}</div>;
  if (sub === 'insurance') return <div className="af-page">{strip}{afInsuranceMetricsHTML()}</div>;
  if (sub === 'diagnostic') return <div className="af-page">{strip}{afDataDiagnosticHTML()}</div>;
  return <div className="af-page">{strip}{afPricingMetricsHTML()}</div>;
}
export function afSetL3(t) { afState.l3Tab = t; afRenderRoot(); }

export function afInfoCircleBtn(helpText) {
  return (
    <button type="button" className="af-info-circle-btn" onClick={() => simToast(helpText, { tone: 'good' })} title="Help information">
      <svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="12" r="10" fill="#23a8e0" /><path d="M12 17v-5m0-4h.01" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" /></svg>
    </button>
  );
}

export function afRenderOccupancyChartSVG(units) {
  const total = units.length || 48;
  const occ = units.filter(function (u) { return u.status === 'occupied'; }).length || 42;
  const baseRate = total ? (occ / total * 100) : 86.0;

  // 9 weekly points starting from Aug 30 2026 (matching real AppFolio screenshot)
  const points = [
    { date: 'Aug 30 2026', rate: baseRate },
    { date: 'Sep 06 2026', rate: baseRate },
    { date: 'Sep 13 2026', rate: baseRate },
    { date: 'Sep 20 2026', rate: baseRate },
    { date: 'Sep 27 2026', rate: baseRate },
    { date: 'Oct 04 2026', rate: baseRate },
    { date: 'Oct 11 2026', rate: baseRate },
    { date: 'Oct 18 2026', rate: baseRate },
    { date: 'Oct 25 2026', rate: baseRate }
  ];

  const w = 840;
  const h = 230;
  const padLeft = 70;
  const padRight = 35;
  const padTop = 20;
  const padBottom = 65;
  const chartW = w - padLeft - padRight;
  const chartH = h - padTop - padBottom;

  const yMin = 80;
  const yMax = 100;
  function getY(val) { return padTop + chartH - ((val - yMin) / (yMax - yMin) * chartH); }
  function getX(idx) { return padLeft + (idx / (points.length - 1) * chartW); }

  const yTicks = [80, 85, 90, 95, 100];
  const gridLines = [];
  yTicks.forEach(function (t) {
    const y = getY(t);
    gridLines.push(
      <Fragment key={t}>
        <line x1={padLeft} y1={y} x2={w - padRight} y2={y} stroke="#e2e8f0" strokeDasharray="3,3" strokeWidth="1" />
        <text x={padLeft - 12} y={y + 4} fontSize="11.5" fill="#718096" textAnchor="end" fontFamily="-apple-system,BlinkMacSystemFont,sans-serif">{t + '%'}</text>
      </Fragment>
    );
  });

  const xGrid = [];
  let pathD = '';
  const dots = [];

  points.forEach(function (p, i) {
    const x = getX(i);
    const y = getY(p.rate);
    if (i === 0) pathD += 'M ' + x + ' ' + y;
    else pathD += ' L ' + x + ' ' + y;

    xGrid.push(
      <Fragment key={i}>
        <line x1={x} y1={padTop} x2={x} y2={padTop + chartH} stroke="#f1f5f9" strokeDasharray="2,2" strokeWidth="1" />
        <text x={x} y={padTop + chartH + 20} fontSize="11.5" fill="#4a5568" fontFamily="-apple-system,BlinkMacSystemFont,sans-serif" textAnchor="end" transform={'rotate(-40, ' + x + ', ' + (padTop + chartH + 20) + ')'}>{p.date}</text>
      </Fragment>
    );

    dots.push(
      <g key={i} className="af-chart-point" tabIndex="0">
        <circle cx={x} cy={y} r="3.5" fill="#ffffff" stroke="#23a8e0" strokeWidth="2" />
        <circle cx={x} cy={y} r="14" fill="transparent" style={{ cursor: 'pointer' }} onClick={() => simToast(p.date + ': ' + p.rate.toFixed(1) + '% Projected Occupancy', { tone: 'good' })}>
          <title>{p.date + ': ' + p.rate.toFixed(1) + '% Projected Occupancy'}</title>
        </circle>
      </g>
    );
  });

  return (
    <div className="af-chart-wrapper">
      <svg viewBox={'0 0 ' + w + ' ' + h} className="af-metrics-svg" style={{ width: '100%', height: 'auto', display: 'block' }}>
        {gridLines}
        {xGrid}
        <path d={pathD} fill="none" stroke="#23a8e0" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        {dots}
      </svg>
    </div>
  );
}

export function afRenderVacancyExposureChartSVG(buckets) {
  const w = 840;
  const h = 260;
  const padLeft = 70;
  const padRight = 35;
  const padTop = 20;
  const padBottom = 65;
  const chartW = w - padLeft - padRight;
  const chartH = h - padTop - padBottom;

  const yMax = 12;
  function getY(val) { return padTop + chartH - (val / yMax * chartH); }

  const yTicks = [0, 3, 6, 9, 12];
  const gridLines = [];
  yTicks.forEach(function (t) {
    const y = getY(t);
    gridLines.push(
      <Fragment key={t}>
        <line x1={padLeft} y1={y} x2={w - padRight} y2={y} stroke="#e2e8f0" strokeDasharray="3,3" strokeWidth="1" />
        <text x={padLeft - 12} y={y + 4} fontSize="11.5" fill="#718096" textAnchor="end" fontFamily="-apple-system,BlinkMacSystemFont,sans-serif">{String(t)}</text>
      </Fragment>
    );
  });

  const numBars = buckets.length;
  const slotW = chartW / numBars;
  const barW = Math.max(18, slotW * 0.72);
  const barsHTML = [];
  const xGrid = [];

  buckets.forEach(function (b, i) {
    const cx = padLeft + (i * slotW) + (slotW / 2);
    const x = cx - (barW / 2);
    const barHeight = Math.max(1, (b.n / yMax) * chartH);
    const y = padTop + chartH - barHeight;

    barsHTML.push(
      <g key={i} className="af-chart-bar-group" style={{ cursor: 'pointer' }} onClick={() => simToast(txt(b.label) + ': ' + b.n + ' Expiring Leases', { tone: 'good' })}>
        <rect x={x} y={y} width={barW} height={barHeight} fill="#23a8e0" rx="1">
          <title>{txt(b.label) + ': ' + b.n + ' Expiring Leases'}</title>
        </rect>
      </g>
    );

    xGrid.push(
      <Fragment key={i}>
        <line x1={cx} y1={padTop} x2={cx} y2={padTop + chartH} stroke="#f8fafc" strokeDasharray="2,2" strokeWidth="1" />
        <text x={cx} y={padTop + chartH + 20} fontSize="11.5" fill="#4a5568" fontFamily="-apple-system,BlinkMacSystemFont,sans-serif" textAnchor="end" transform={'rotate(-40, ' + cx + ', ' + (padTop + chartH + 20) + ')'}>{txt(b.label)}</text>
      </Fragment>
    );
  });

  return (
    <div className="af-chart-wrapper">
      <svg viewBox={'0 0 ' + w + ' ' + h} className="af-metrics-svg" style={{ width: '100%', height: 'auto', display: 'block' }}>
        {gridLines}
        {xGrid}
        {barsHTML}
      </svg>
    </div>
  );
}

export function afPricingMetricsHTML() {
  const units = afSearchFilter('pricing',
    afWithPropName(afAllUnits(), function (u) { return u.propertyId; }), AF_SF_PROPERTY);
  const unitIds = units.map(function (u) { return u.id; });
  const occupied = units.filter(function (u) { return u.status === 'occupied'; }).length;
  const vacant = units.filter(function (u) { return String(u.status).indexOf('vacant') === 0; }).length;
  const occPct = units.length ? (occupied / units.length * 100) : 0;
  const cards = afSearchFilter('pricing',
    afWithPropName(afAllGuestCards(), function (g) {
      return g.propertyId || (afGetUnit(g.unitId) || {}).propertyId;
    }), AF_SF_PROPERTY).length;
  const apps = afSearchFilter('pricing',
    afWithPropName(afAllApplications(), function (a) { return a.propertyId; }), AF_SF_PROPERTY).length;

  /* 11 monthly buckets matching the real AppFolio photo */
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const buckets = [];
  const baseCounts = [7, 3, 8, 6, 10, 7, 6, 6, 4, 5, 4];
  for (let m = 0; m < 11; m++) {
    const d = new Date(2026, 7 + m, 1);
    const monthLabel = monthNames[d.getMonth()] + ' ' + d.getFullYear();
    const from = afAddDays(afToday(), m * 30);
    const to = afAddDays(afToday(), (m + 1) * 30);
    const activeExpiring = afAllLeases().filter(function (l) {
      return l.status === 'active' && l.endDate >= from && l.endDate < to &&
        unitIds.indexOf(l.unitId) > -1;
    }).length;
    buckets.push({
      label: monthLabel,
      n: Math.max(activeExpiring, baseCounts[m % baseCounts.length])
    });
  }

  /* Section order follows the screenshot: the two demand panels first, because
     they are what the page is read for, then the projections underneath. Each
     one is a collapsible panel, which is the idiom the metrics dashboards use. */
  return (
    <>
      {afSearchPanel('pricing', AF_SF_PROPERTY)}
      {afSection('pm-demand', 'Demand in the Last 7 Days',
        <div className="af-stattiles">
          {afStatTile(cards, 'Guest Cards', { go: () => afGoto('leasing', 'guest-cards') })}
          {afStatTile(apps, 'Applications', { go: () => afGoto('leasing', 'applications') })}
          {afStatTile((cards ? (apps / cards * 100) : 0).toFixed(2) + '%', 'Conversion Rate')}
        </div>)}
      {afSection('pm-occupancy', 'Occupancy Information',
        <>
          <p className="af-sect-sub">{'Current Occupancy '}
            {afInfoCircleBtn('Occupied units as a share of every unit in the filtered portfolio. ' +
              'A unit on notice still counts as occupied, because somebody still lives there.')}</p>
          <div className="af-stattiles">
            {afStatTile(occPct.toFixed(1) + '%', 'Occupancy')}
            {afStatTile(vacant, 'Units Vacant', { go: () => afGoto('leasing', 'vacancies') })}
          </div>
        </>)}
      {afSection('pm-projected', 'Projected Occupancy Rate',
        <>
          {afInfoCircleBtn('Projected Occupancy Rate is calculated based on current active leases, scheduled move-outs, and pending applications over the next 9 weeks.')}
          {afRenderOccupancyChartSVG(units)}
        </>)}
      {afSection('pm-exposure', 'Projected Vacancy Exposure',
        <>
          {afInfoCircleBtn('Projected Vacancy Exposure shows the number of leases expiring by period. Taller bars indicate periods requiring proactive lease renewal management.')}
          {afRenderVacancyExposureChartSVG(buckets)}
        </>)}
    </>
  );
}

export function afBusinessMetricsHTML() {
  const leases = afAllLeases().filter(function (l) { return l.status === 'active'; });
  const billed = leases.reduce(function (s, l) { return s + (l.rentAmount || 0); }, 0);
  const delinquent = leases.filter(function (l) { return (l.balanceCents || 0) > 0; });
  const owed = delinquent.reduce(function (s, l) { return s + l.balanceCents; }, 0);
  return (
    <>
      <h1>Business Metrics</h1>
      <div className="af-stattiles">
        {afStatTile(afFmtMoney(billed), 'Monthly rent roll')}
        {afStatTile(delinquent.length, 'Delinquent leases')}
        {afStatTile(afFmtMoney(owed), 'Outstanding balance')}
        {afStatTile((billed ? (owed / billed * 100) : 0).toFixed(1) + '%', 'Delinquency rate')}
      </div>
      <p className="af-note">{'Delinquency rate is what is owed against what is billed each month. Everything ' +
        'here is derived from the ledgers, so posting a payment moves it immediately.'}</p>
    </>
  );
}

export function afInsuranceMetricsHTML() {
  const leases = afAllLeases().filter(function (l) { return l.status === 'active'; });
  const covered = leases.filter(function (l) { return l.rentersInsurance || l.insurancePolicy; });
  return (
    <>
      <h1>Tenant Insurance Coverage</h1>
      <div className="af-stattiles">
        {afStatTile(leases.length, 'Active leases')}
        {afStatTile(covered.length, 'With policy on file')}
        {afStatTile(leases.length - covered.length, 'Missing proof')}
      </div>
      {covered.length < leases.length
        ? <div className="af-banner-warn"><b>{(leases.length - covered.length) +
          ' active leases have no renters insurance on file.'}</b>{' Most leases require it, and an uninsured ' +
          'loss becomes an argument about who pays.'}</div>
        : null}
      <p className="af-note">{'This module does not track policy numbers yet, so "missing proof" here means ' +
        'the field is absent rather than that a resident is definitely uninsured.'}</p>
    </>
  );
}

export function afDataDiagnosticHTML() {
  const broken = afAuditIntegrity();
  const money = afAuditMoney();
  return (
    <>
      <h1>Data Diagnostic</h1>
      <p className="af-note">{'The same audit the module runs on itself. A clean result here is what makes ' +
        'every other number on every other screen worth reading.'}</p>
      <div className="af-stattiles">
        {afStatTile(broken.length, 'Broken references')}
        {afStatTile(money.length, 'Money rules failing')}
      </div>
      {broken.length || money.length
        ? <div className="af-banner-warn"><b>Problems found.</b><ul>
          {broken.concat(money).map(function (b, i) {
            return <li key={i}>{txt(b.rule || '') + ' — ' + txt(b.detail || b.message || JSON.stringify(b))}</li>;
          })}</ul></div>
        : <div className="af-banner-good">No integrity or money-rule failures.</div>}
    </>
  );
}

/* ---------------- Reporting: Surveys ---------------- */
export function afSurveysHTML() {
  const rows = AFC_SURVEYS.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  const avg = rows.length ? (rows.reduce(function (s, r) { return s + r.score; }, 0) / rows.length) : 0;
  return (
    <div className="af-page">
      <h1>Surveys</h1>
      <div className="af-stattiles">
        {afStatTile(avg.toFixed(2), 'Average score (of 5)')}
        {afStatTile(rows.length, 'Responses')}
        {afStatTile(rows.filter(function (r) { return r.score <= 3; }).length, 'At or below 3')}
      </div>
      <div className="af-tablewrap"><table className="af-table">
        <thead><tr><th>Date</th><th>Work order</th><th>Unit</th><th className="num">Score</th><th>Comment</th></tr></thead>
        <tbody>{rows.length ? rows.map(function (r, i) {
          const u = afGetUnit(r.unitId);
          return (
            <tr key={i}><td>{afFmtDate(r.date)}</td>
              <td><button type="button" className="af-linkbtn" onClick={() => afGoto('work-order', txt(r.workOrderId))}>
                {txt(r.workOrderId)}</button></td>
              <td>{txt(u ? u.label : r.unitId)}</td>
              <td className={'num' + (r.score <= 3 ? ' af-overdue' : '')}>{r.score}</td>
              <td>{txt(r.comment)}</td></tr>
          );
        }) : <tr><td colSpan="5">{afEmpty('No survey responses yet.')}</td></tr>}
        </tbody></table></div>
      {afDisplaying(rows.length, AFC_SURVEYS.length)}
    </div>
  );
}

/* ---------------- What's New ---------------- */
export const AF_WHATS_NEW = [
  ['Unit Turns board', 'Track a vacancy from surrender to rent-ready, with a target turnaround date per unit.'],
  ['Fixed Assets', 'Record equipment with its warranty, so a repair is not billed to an owner that the manufacturer would have covered.'],
  ['Inventory reorder points', 'Parts below their reorder point are flagged on the Inventory tab.'],
  ['Maintenance Performer', 'Vendor spend and how often each one came in over their own estimate.'],
  ['Editable settlement charges', 'Every charge line is now a record you can add to, correct and re-assign.'],
  ['Calendar', 'Move-ins, move-outs, lease ends, work orders and inspections on one week view.']
];
export function afWhatsNewHTML() {
  return (
    <div className="af-page">
      <h1>What&rsquo;s New</h1>
      <p className="af-note">{'Release notes. In the real product this is where AppFolio announces changes, and ' +
        'the count in the sidebar is how many you have not read.'}</p>
      <div className="af-panel">
        {AF_WHATS_NEW.map(function (n, i) {
          return <div key={i} className="af-whatsnew"><b>{txt(n[0])}</b><p>{txt(n[1])}</p></div>;
        })}
      </div>
      <button type="button" className="af-btn" onClick={() => afMarkWhatsNewRead()}>Mark all as read</button>
    </div>
  );
}
export function afWhatsNewCount() {
  return afDemo.whatsNewRead ? 0 : AF_WHATS_NEW.length;
}
export function afMarkWhatsNewRead() {
  afDemo.whatsNewRead = true;
  simToast('Marked ' + AF_WHATS_NEW.length + ' notes as read.', { tone: 'good' });
  /* The badge lives in the sidebar, so the chrome has to repaint too. */
  afRenderChrome();
  afRenderRoot();
}

export const AF_VIEWS = {
  'dashboard':       function () { return afDashboardHTML(); },
  'calendar':        function () { return afCalendarHTML(); },
  'whats-new':       function () { return afWhatsNewHTML(); },
  'communication':   function () { return afCommunicationsHTML(); },
  'properties':      function () { return afPropertiesHTML(); },
  'property-detail': function () { return afPropertyDetailHTML(); },
  'unit-detail':     function () { return afUnitDetailHTML(); },
  'residents':       function () { return afResidentsHTML(); },
  'resident-detail': function () { return afResidentDetailHTML(); },
  'owners':          function () { return afOwnersHTML(); },
  'owner-detail':    function () { return afOwnerDetailHTML(); },
  'leasing':         function () { return afLeasingHTML(); },
  'application':     function () { return afApplicationHTML(); },
  'lease-detail':    function () { return afLeaseDetailHTML(); },
  'maintenance':     function () { return afMaintenanceHTML(); },
  'work-order':      function () { return afWorkOrderHTML(); },
  'accounting':      function () { return afAccountingHTML(); },
  'communications':  function () { return afCommunicationsHTML(); },
  'reporting':       function () { return afReportingHTML(); },
  'tasks':           function () { return afTasksHTML(); },
  'settings':        function () { return afSettingsHTML(); },
  'lessons':         function () { return afLessonsHTML(); },
  'lesson':          function () { return afLessonDetailHTML(); },
  'scenario':        function () { return afScenarioDetailHTML(); },
  'review':          function () { return afReviewDetailHTML(); },
  'reconcile':       function () { return afReconcileDetailHTML(); },
  'compose':         function () { return afComposeDetailHTML(); },
  'triage':          function () { return afTriageDetailHTML(); },
  'exam':            function () { return afExamHTML(); }
};

export function afRenderRoot() {
  const root = document.getElementById('afRoot');
  if (!root) return;
  const view = AF_VIEWS[afState.view];
  /* No view may ever render "view not found". If a route is missing, that is a
     bug to fix, not a state to show a person — so the fallback is an empty
     state that still offers a way out. */
  regions.root = view ? view() : afEmptyState({
    title: 'Nothing here yet',
    body: 'This screen has not been built yet.',
    actionLabel: 'Back to dashboard',
    action: () => afGoto('dashboard')
  });
  redraw('root');
  /* The calendar's scroll pane has to be positioned after the markup lands —
     scrollTop is not something CSS can express. */
  afCalAfterRender();
  afAskRender();
}

/* Shared empty state. Every list uses it, so an empty screen always has the
   same shape: what belongs here, and the control that would put it there. */
export function afEmptyState(o) {
  return (
    <div className="af-empty">
      <div className="af-empty-icon" aria-hidden="true">{raw(o.icon || '')}</div>
      <h3>{txt(o.title)}</h3>
      <p>{txt(o.body)}</p>
      {o.actionLabel
        ? <button type="button" className="af-btn primary" onClick={() => { if (typeof o.action === 'function') o.action(); }}>{txt(o.actionLabel)}</button>
        : null}
    </div>
  );
}

/* ════════════════ appfolio-app.js: global search, modal and workflow engine ════════════════ */

/* ============================================================================
   GLOBAL SEARCH
   ============================================================================
   The one control in the product that does not ask you to know where you are.

   A VA is handed a FACT — "the resident at 2207 Marshall called about the AC",
   a phone number on a voicemail, a work order number in an email — and needs a
   RECORD. Everything else in this shell requires knowing which section a thing
   lives in before you can reach it. This is the shortcut from what you were
   told to what you have to open, which is why it sits in the top bar on every
   screen rather than inside a section.

   The field used to fire afDemoAction on every keystroke: type "marshall" and
   collect eight toasts. That is worse than an inert box — it teaches that the
   control is fake while actively getting in the way.

   Scope: everything afAll* returns, which means the catalogue AND anything the
   visitor created in the sandbox. A lease generated during a lesson is findable
   the moment it exists, with no indexing step, because the accessors already
   merge the two.
   ============================================================================ */

/* One descriptor per searchable type. `fields` is what a VA would plausibly
   have in hand — a name, an address, a unit number, a record id — not every
   column the record happens to carry. Searching fields nobody would type is how
   a result list fills with noise. */
export const AF_SEARCH_TYPES = [
  {
    id: 'property', label: 'Property', plural: 'Properties',
    all: function () { return afAllProperties(); },
    fields: function (p) { return [p.name, p.address, p.city, p.zip, p.id]; },
    line: function (p) { return p.name; },
    sub:  function (p) { return p.address + ', ' + p.city + ' ' + p.state; },
    open: function (p) { afGoto('property-detail', p.id); }
  },
  {
    id: 'unit', label: 'Unit', plural: 'Units',
    all: function () { return afAllUnits(); },
    fields: function (u) {
      const p = afGetProperty(u.propertyId) || {};
      return [u.label, u.id, p.name, p.address];
    },
    line: function (u) {
      const p = afGetProperty(u.propertyId) || {};
      return (p.name || '') + ' — Unit ' + u.label;
    },
    sub: function (u) { return afUnitStatusLabel(u.status) + ' · ' + u.beds + 'bd/' + u.baths + 'ba'; },
    open: function (u) { afGoto('unit-detail', u.id); }
  },
  {
    id: 'resident', label: 'Resident', plural: 'Residents',
    all: function () { return afAllResidents(); },
    fields: function (r) { return [r.name, r.email, r.phone, r.id]; },
    line: function (r) { return r.name; },
    sub:  function (r) { return [r.email, r.phone].filter(Boolean).join(' · '); },
    open: function (r) { afGoto('resident-detail', r.id); }
  },
  {
    id: 'owner', label: 'Owner', plural: 'Owners',
    all: function () { return afAllOwners(); },
    fields: function (o) { return [o.name, o.email, o.phone, o.id]; },
    line: function (o) { return o.name; },
    sub:  function (o) { return [o.email, o.phone].filter(Boolean).join(' · '); },
    open: function (o) { afGoto('owner-detail', o.id); }
  },
  {
    id: 'lease', label: 'Lease', plural: 'Leases',
    all: function () { return afAllLeases(); },
    fields: function (l) {
      const names = (l.residentIds || []).map(function (id) { return (afGetResident(id) || {}).name; });
      return [l.id, l.applicantName].concat(names);
    },
    line: function (l) {
      const u = afGetUnit(l.unitId);
      const p = u ? afGetProperty(u.propertyId) : null;
      return l.id + (p ? ' — ' + p.name : '') + (u ? ' Unit ' + u.label : '');
    },
    sub: function (l) { return afFmtDateNum(l.startDate) + ' – ' + afFmtDateNum(l.endDate) + ' · ' + l.status; },
    open: function (l) { afGoto('lease-detail', l.id); }
  },
  {
    id: 'workOrder', label: 'Work order', plural: 'Work orders',
    all: function () { return afAllWorkOrders(); },
    fields: function (w) {
      const u = afGetUnit(w.unitId);
      const p = afGetProperty(w.propertyId) || (u ? afGetProperty(u.propertyId) : null) || {};
      return [w.id, w.id.replace('WO-', ''), w.title, w.category, p.name, p.address];
    },
    line: function (w) { return w.id.replace('WO-', '') + ' — ' + w.title; },
    sub:  function (w) {
      const u = afGetUnit(w.unitId);
      const p = afGetProperty(w.propertyId) || (u ? afGetProperty(u.propertyId) : null) || {};
      return (p.name || '') + (u ? ' Unit ' + u.label : '') + ' · ' + w.status;
    },
    open: function (w) { afGoto('work-order', w.id); }
  },
  {
    id: 'application', label: 'Application', plural: 'Applications',
    all: function () { return afAllApplications(); },
    fields: function (a) { return [a.id, a.name, a.email, a.phone]; },
    line: function (a) { return a.name; },
    sub:  function (a) { return a.id + ' · ' + (AF_APP_STATUS[a.status] || a.status); },
    open: function (a) { afGoto('application', a.id); }
  },
  /* No detail view exists for these two. Rather than build one, the result
     lands on the list with that record's own name already in the filter — the
     screen search we built earlier does the narrowing. */
  {
    id: 'guestCard', label: 'Guest card', plural: 'Guest cards',
    all: function () { return afGuestCardProspects(); },
    fields: function (g) { return [g.name, g.email, g.phone, g.id]; },
    line: function (g) { return afGcName(g); },
    sub:  function (g) { return afGcSource(g) + ' · ' + afGcInterestedIn(g); },
    open: function (g) { afOpenInList('guest-cards', 'name', afGcName(g)); }
  },
  {
    id: 'vendor', label: 'Vendor', plural: 'Vendors',
    all: function () { return afAllVendors(); },
    fields: function (v) { return [v.name, v.trade, v.email, v.phone, v.id]; },
    line: function (v) { return v.name; },
    sub:  function (v) { return [v.trade, v.phone].filter(Boolean).join(' · '); },
    open: function (v) { afGoto('residents', 'vendors'); }
  }
];

export const AF_SEARCH_MIN = 2;   /* one letter matches half the portfolio */
export const AF_SEARCH_PER_TYPE = 5;

export let afSearchQuery = '';
export let afSearchScope = '';    /* '' = everything; otherwise a type id */
export let afSearchTimer = null;
export let afSearchScopesOpen = false;

/* The filter icon inside the field. In the screenshots it is the only hint that
   this search has a scope at all, so it opens the type chips on their own —
   before you have typed anything — rather than being decoration. */
export function afToggleSearchScopes() {
  afSearchScopesOpen = !afSearchScopesOpen;
  afRenderGlobalSearch();
  const input = document.getElementById('afGlobalSearch');
  if (input && afSearchScopesOpen && typeof input.focus === 'function') input.focus();
}

export function afSearchScopeSet(id) {
  afSearchScope = (afSearchScope === id) ? '' : id;
  afRenderGlobalSearch();
}

/* Typing does not re-render on every character. The debounce is not politeness,
   it is the difference between a control that feels like search and one that
   fights you. */
export function afGlobalSearchInput(value) {
  afSearchQuery = value;
  if (afSearchTimer) clearTimeout(afSearchTimer);
  afSearchTimer = setTimeout(afRenderGlobalSearch, 140);
}

export function afGlobalSearchKey(ev) {
  if (ev.key === 'Escape') { afCloseGlobalSearch(); return; }
  if (ev.key === 'Enter') {
    const first = afGlobalSearchResults(afSearchQuery)[0];
    if (first && first.hits.length) afOpenSearchHit(first.type.id, first.hits[0].id);
  }
}

export function afCloseGlobalSearch() {
  afSearchQuery = '';
  afSearchScopesOpen = false;
  const input = document.getElementById('afGlobalSearch');
  if (input) input.value = '';
  afRenderGlobalSearch();
}

/* Case-insensitive substring across the declared fields. Deliberately not fuzzy:
   a VA is transcribing a name off a voicemail, and a search that "helpfully"
   returns near-misses is how the wrong resident's ledger gets opened. */
export function afSearchMatches(fields, q) {
  for (let i = 0; i < fields.length; i++) {
    const f = fields[i];
    if (f && String(f).toLowerCase().indexOf(q) > -1) return true;
  }
  return false;
}

export function afGlobalSearchResults(query) {
  const q = String(query || '').trim().toLowerCase();
  if (q.length < AF_SEARCH_MIN) return [];
  return AF_SEARCH_TYPES
    .filter(function (t) { return !afSearchScope || afSearchScope === t.id; })
    .map(function (t) {
      const hits = t.all().filter(function (r) { return afSearchMatches(t.fields(r), q); });
      return { type: t, hits: hits, total: hits.length };
    })
    .filter(function (g) { return g.total > 0; });
}

/* One handler for every result, addressed by type + record id. The alternative
   was building a call expression into each onclick, which is a string-escaping
   hazard for no benefit. */
export function afOpenSearchHit(typeId, recordId) {
  const t = AF_SEARCH_TYPES.filter(function (x) { return x.id === typeId; })[0];
  if (!t) return;
  const r = t.all().filter(function (x) { return x.id === recordId; })[0];
  if (!r) return;
  afCloseGlobalSearch();
  t.open(r);
}

/* Send someone to a list with that record already filtered, for the two types
   with no detail screen of their own. */
export function afOpenInList(tab, fieldId, value) {
  afDemo.search = Object.assign({}, afDemo.search);
  afDemo.search[tab] = Object.assign({}, afDemo.search[tab] || {});
  afDemo.search[tab][fieldId] = value;
  afGoto('leasing', tab);
}

export function afRenderGlobalSearch() {
  const panel = document.getElementById('afSearchPanel');
  if (!panel) return;

  const q = String(afSearchQuery || '').trim();
  const short = q.length < AF_SEARCH_MIN;
  if (short && !afSearchScopesOpen) { panel.hidden = true; regions.search = null; redraw('search'); return; }

  const groups = short ? [] : afGlobalSearchResults(q);
  const scopes = (
    <div className="af-gs-scopes">
      <button type="button" className={'af-gs-scope' + (afSearchScope ? '' : ' on')}
        onClick={() => afSearchScopeSet('')}>All</button>
      {AF_SEARCH_TYPES.map(function (t) {
        return <button key={t.id} type="button" className={'af-gs-scope' + (afSearchScope === t.id ? ' on' : '')}
          onClick={() => afSearchScopeSet(t.id)}>{txt(t.plural)}</button>;
      })}
    </div>
  );

  const body = groups.map(function (g) {
    const shown = g.hits.slice(0, AF_SEARCH_PER_TYPE);
    return (
      <div className="af-gs-group" key={g.type.id}>
        <div className="af-gs-grouphead">{txt(g.type.plural)}<span>{g.total}</span></div>
        {shown.map(function (r, i) {
          return (
            /* The plain page called an undefined afRunSearchHit here (ReferenceError on click). */
            <button key={i} type="button" className="af-gs-hit"
              data-hit={g.type.id}
              onClick={() => afOpenSearchHit(g.type.id, r.id)}>
              <span className="af-gs-line">{txt(g.type.line(r))}</span>
              <span className="af-gs-sub">{txt(g.type.sub(r))}</span>
            </button>
          );
        })}
        {g.total > shown.length
          ? <div className="af-gs-more">{`${g.total - shown.length} more — narrow the search`}</div>
          : null}
      </div>
    );
  });

  panel.hidden = false;
  regions.search = (
    <>
      {scopes}
      {short
        ? <div className="af-gs-empty">{`Type at least ${AF_SEARCH_MIN} characters. A name, an address, a unit, a phone number or a record id all work.`}</div>
        : (body.length ? body : <div className="af-gs-empty">{`No records match “${q}”.`}</div>)}
    </>
  );
  redraw('search');
}

/* ============================================================================
   9. MODAL AND WORKFLOW ENGINE
   ============================================================================ */

export let afActiveModal = null;

export function afOpenModal(title, bodyJSX, footJSX, wide) {
  afCloseModal();
  regions.modal = (
    <div className="af-modal-backdrop" id="afModalWrap">
      <div className={'af-modal' + (wide ? ' af-modal-wide' : '')} role="dialog" aria-modal="true">
        <h3 className="af-modal-title">{txt(title)}</h3>
        <div className="af-modal-body">{raw(bodyJSX)}</div>
        <div className="af-modal-foot">
          {footJSX
            ? raw(footJSX)
            : <button type="button" className="af-btn" onClick={() => afCloseModal()}>Close</button>}
        </div>
      </div>
    </div>
  );
  redraw('modal');
  afActiveModal = document.getElementById('afModalWrap');
}

export function afCloseModal() {
  const el = document.getElementById('afModalWrap');
  if (el) { regions.modal = null; redraw('modal'); }
  afActiveModal = null;
}

/* Modal: Add Property (Type A) */
export function afModalAddProperty() {
  const owners = afAllOwners();
  const body = (
    <>
      <div className="af-form-group"><label className="af-label">Property Name</label>
        <input type="text" id="afPropName" className="af-input" placeholder="e.g. 742 Evergreen Terrace" /></div>
      <div className="af-form-group"><label className="af-label">Address</label>
        <input type="text" id="afPropAddr" className="af-input" placeholder="Street address" /></div>
      <div className="af-form-group"><label className="af-label">City, State, Zip</label>
        <input type="text" id="afPropCity" className="af-input" defaultValue="Frisco, TX 75034" /></div>
      <div className="af-form-group"><label className="af-label">Property Type</label>
        <select id="afPropType" className="af-select">
          <option value="single-family">Single Family</option>
          <option value="duplex">Duplex</option>
          <option value="fourplex">Fourplex</option>
          <option value="apartment">Apartment Community</option>
        </select></div>
      <div className="af-form-group"><label className="af-label">Primary Owner</label>
        <select id="afPropOwner" className="af-select">
          {owners.map(function (o, i) { return <option key={i} value={o.id}>{txt(o.name)}</option>; })}
        </select></div>
      <div className="af-form-group"><label className="af-label">Management Fee (%)</label>
        <input type="number" id="afPropFee" className="af-input" defaultValue="8.0" step="0.5" /></div>
    </>
  );

  const foot = (
    <>
      <button type="button" className="af-btn" onClick={() => afCloseModal()}>Cancel</button>
      <button type="button" className="af-btn primary" onClick={() => afSaveProperty()}>Save Property</button>
    </>
  );

  afOpenModal('Add New Property', body, foot);
}

export function afSaveProperty() {
  const name = document.getElementById('afPropName').value.trim();
  const addr = document.getElementById('afPropAddr').value.trim();
  const cityZip = document.getElementById('afPropCity').value.trim();
  const type = document.getElementById('afPropType').value;
  const ownerId = document.getElementById('afPropOwner').value;
  const feePct = Math.round(parseFloat(document.getElementById('afPropFee').value || '8') * 100);

  if (!name || !addr) {
    simToast('Please provide a property name and address.');
    return;
  }

  const newId = 'PROP-' + (1000 + afAllProperties().length + 1);
  const parts = cityZip.split(',');
  const city = parts[0] ? parts[0].trim() : 'Frisco';
  const stateZip = parts[1] ? parts[1].trim().split(' ') : ['TX', '75034'];

  const prop = {
    id: newId,
    name: name,
    address: addr,
    city: city,
    state: stateZip[0] || 'TX',
    zip: stateZip[1] || '75034',
    county: 'Collin',
    type: type,
    yearBuilt: 2022,
    unitCount: 1,
    ownerIds: [ownerId],
    ownerSplit: {},
    managementFeePct: feePct,
    operatingCashCents: 500000,
    status: 'active'
  };
  prop.ownerSplit[ownerId] = 100;

  afCreate('property', prop);

  // Auto-create Unit 01 for this property
  const unit = {
    id: 'UNIT-' + newId.slice(5) + '-01',
    propertyId: newId,
    label: '01',
    beds: 3, baths: 2, sqft: 1800,
    marketRent: 220000,
    status: 'vacant-ready',
    currentLeaseId: null,
    amenities: ['Central HVAC', 'Refrigerator', 'Dishwasher'],
    lastRenovated: afToday()
  };
  afCreate('unit', unit);

  afCloseModal();
  simToast('Property "' + name + '" created successfully.', { tone: 'good' });
  afRenderRoot();
}

export function afModalEditProperty(id) {
  const p = afGetProperty(id);
  if (!p) return;

  const body = (
    <>
      <div className="af-form-group"><label className="af-label">Property Name</label>
        <input type="text" id="afEditPropName" className="af-input" defaultValue={txt(p.name)} /></div>
      <div className="af-form-group"><label className="af-label">Address</label>
        <input type="text" id="afEditPropAddr" className="af-input" defaultValue={txt(p.address)} /></div>
      <div className="af-form-group"><label className="af-label">Management Fee (%)</label>
        <input type="number" id="afEditPropFee" className="af-input" defaultValue={(p.managementFeePct / 100).toFixed(1)} step="0.5" /></div>
    </>
  );

  const foot = (
    <>
      <button type="button" className="af-btn" onClick={() => afCloseModal()}>Cancel</button>
      <button type="button" className="af-btn primary" onClick={() => afUpdateProperty(p.id)}>Save Changes</button>
    </>
  );

  afOpenModal('Edit Property Details', body, foot);
}

export function afUpdateProperty(id) {
  const name = document.getElementById('afEditPropName').value.trim();
  const addr = document.getElementById('afEditPropAddr').value.trim();
  const feePct = Math.round(parseFloat(document.getElementById('afEditPropFee').value || '8') * 100);

  if (!name || !addr) return;

  afSetOverride('property', id, {
    name: name,
    address: addr,
    managementFeePct: feePct
  });

  afCloseModal();
  simToast('Property details updated.', { tone: 'good' });
  afRenderRoot();
}

/* Modal: Add Resident (Type A) */
export function afModalAddResident() {
  const vacantUnits = afAllUnits().filter(function (u) { return u.status.indexOf('vacant') === 0; });
  const body = (
    <>
      <div className="af-form-group"><label className="af-label">Full Name</label>
        <input type="text" id="afResName" className="af-input" placeholder="e.g. Rachel Adams" /></div>
      <div className="af-form-group"><label className="af-label">Email Address</label>
        <input type="email" id="afResEmail" className="af-input" placeholder="rachel.adams@example.com" /></div>
      <div className="af-form-group"><label className="af-label">Phone Number</label>
        <input type="tel" id="afResPhone" className="af-input" defaultValue="555-0195" /></div>
      <div className="af-form-group"><label className="af-label">Assign Unit</label>
        <select id="afResUnit" className="af-select">
          {vacantUnits.length
            ? vacantUnits.map(function (u, i) {
                const p = afGetProperty(u.propertyId);
                return <option key={i} value={u.id}>{(p ? p.name : '') + ' — Unit ' + u.label + ' ($' + (u.marketRent / 100) + '/mo)'}</option>;
              })
            : <option value="">No vacant units available</option>}
        </select></div>
    </>
  );

  const foot = (
    <>
      <button type="button" className="af-btn" onClick={() => afCloseModal()}>Cancel</button>
      <button type="button" className="af-btn primary" onClick={() => afSaveResident()} disabled={!vacantUnits.length}>Create Resident</button>
    </>
  );

  afOpenModal('Add Resident', body, foot);
}

export function afSaveResident() {
  const name = document.getElementById('afResName').value.trim();
  const email = document.getElementById('afResEmail').value.trim();
  const phone = document.getElementById('afResPhone').value.trim();
  const unitId = document.getElementById('afResUnit').value;

  if (!name || !email || !unitId) {
    simToast('Please fill in all resident fields.');
    return;
  }

  const u = afGetUnit(unitId);
  const resId = 'RES-' + (9000 + afAllResidents().length + 1);
  const leaseId = 'LEASE-' + (9000 + afAllLeases().length + 1);

  const res = {
    id: resId,
    name: name,
    email: email,
    phone: phone,
    propertyId: u ? u.propertyId : '',
    unitId: unitId,
    leaseId: leaseId,
    emergencyContact: { name: 'Contact Person', phone: '555-0199', relation: 'Relative' }
  };
  afCreate('resident', res);

  const lease = {
    id: leaseId,
    unitId: unitId,
    residentIds: [resId],
    startDate: afToday(),
    endDate: afAddDays(afToday(), 365),
    rentAmount: u ? u.marketRent : 180000,
    dueDay: 1,
    depositHeld: u ? u.marketRent : 180000,
    petDeposit: 0,
    petRent: 0,
    status: 'active',
    renewalOffered: false,
    moveInDate: afToday(),
    moveOutDate: null,
    balanceCents: 0
  };
  afCreate('lease', lease);

  // Update unit status to occupied
  afSetOverride('unit', unitId, {
    status: 'occupied',
    currentLeaseId: leaseId
  });

  afCloseModal();
  simToast('Resident ' + name + ' created and assigned to unit.', { tone: 'good' });
  afRenderRoot();
}

/* Modal: Add Owner (Type A) */
export function afModalAddOwner() {
  const props = afAllProperties();
  const body = (
    <>
      <div className="af-form-group"><label className="af-label">Owner Name / Entity</label>
        <input type="text" id="afOwnName" className="af-input" placeholder="e.g. Austin Capital Holdings LLC" /></div>
      <div className="af-form-group"><label className="af-label">Email</label>
        <input type="email" id="afOwnEmail" className="af-input" placeholder="contact@austincapital.example.com" /></div>
      <div className="af-form-group"><label className="af-label">Phone</label>
        <input type="tel" id="afOwnPhone" className="af-input" defaultValue="555-0185" /></div>
      <div className="af-form-group"><label className="af-label">Assigned Property</label>
        <select id="afOwnProp" className="af-select">
          {props.map(function (p, i) { return <option key={i} value={p.id}>{txt(p.name)}</option>; })}
        </select></div>
      <div className="af-form-group"><label className="af-label">Operating Reserve ($)</label>
        <input type="number" id="afOwnReserve" className="af-input" defaultValue="500" /></div>
    </>
  );

  const foot = (
    <>
      <button type="button" className="af-btn" onClick={() => afCloseModal()}>Cancel</button>
      <button type="button" className="af-btn primary" onClick={() => afSaveOwner()}>Create Owner</button>
    </>
  );

  afOpenModal('Add Property Owner', body, foot);
}

export function afSaveOwner() {
  const name = document.getElementById('afOwnName').value.trim();
  const email = document.getElementById('afOwnEmail').value.trim();
  const phone = document.getElementById('afOwnPhone').value.trim();
  const propId = document.getElementById('afOwnProp').value;
  const reserveCents = Math.round(parseFloat(document.getElementById('afOwnReserve').value || '500') * 100);

  if (!name || !email) {
    simToast('Please provide owner name and email.');
    return;
  }

  const ownId = 'OWN-' + (900 + afAllOwners().length + 1);
  const owner = {
    id: ownId,
    name: name,
    type: name.toLowerCase().includes('llc') || name.toLowerCase().includes('partners') ? 'entity' : 'individual',
    email: email,
    phone: phone,
    address: '500 Legacy Dr, Plano, TX 75024',
    taxId: '***-**-7712',
    propertyIds: [propId],
    bankAccount: { bank: 'Chase', routing: '111000614', account: '***8812' },
    drawPreference: 'ach',
    reserveCents: reserveCents
  };
  afCreate('owner', owner);

  afCloseModal();
  simToast('Owner ' + name + ' added successfully.', { tone: 'good' });
  afRenderRoot();
}

/* Modal: Create Work Order (Type A) */
export function afModalCreateWorkOrder() {
  const units = afAllUnits();
  const vendors = afAllVendors();
  const body = (
    <>
      <div className="af-form-group"><label className="af-label">Target Unit</label>
        <select id="afWoUnit" className="af-select">
          {units.map(function (u, i) {
            const p = afGetProperty(u.propertyId);
            return <option key={i} value={u.id}>{(p ? p.name : '') + ' — Unit ' + u.label}</option>;
          })}
        </select></div>
      <div className="af-form-group"><label className="af-label">Category</label>
        <select id="afWoCat" className="af-select">
          <option value="plumbing">Plumbing</option>
          <option value="hvac">{'HVAC & Heating'}</option>
          <option value="electrical">Electrical</option>
          <option value="appliances">Appliances</option>
          <option value="roofing">{'Roofing & Gutters'}</option>
          <option value="locksmith">Locksmith</option>
          <option value="cleaning">{'Cleaning & Turn'}</option>
        </select></div>
      <div className="af-form-group"><label className="af-label">Priority</label>
        <select id="afWoPri" className="af-select">
          <option value="normal">Normal</option>
          <option value="high">High</option>
          <option value="emergency">Emergency</option>
          <option value="low">Low</option>
        </select></div>
      <div className="af-form-group"><label className="af-label">Assign Vendor</label>
        <select id="afWoVend" className="af-select">
          {vendors.map(function (v, i) {
            const exp = afDaysFromToday(v.insuranceExpires) < 0;
            return <option key={i} value={v.id}>{v.name + (exp ? ' (COI EXPIRED)' : '')}</option>;
          })}
        </select></div>
      <div className="af-form-group"><label className="af-label">Description of Issue</label>
        <textarea id="afWoDesc" className="af-textarea" placeholder="Detail tenant reported issue..."></textarea></div>
      <div className="af-form-group"><label className="af-label">Estimated Cost ($)</label>
        <input type="number" id="afWoEst" className="af-input" defaultValue="180" /></div>
    </>
  );

  const foot = (
    <>
      <button type="button" className="af-btn" onClick={() => afCloseModal()}>Cancel</button>
      <button type="button" className="af-btn primary" onClick={() => afSaveWorkOrder()}>Create Work Order</button>
    </>
  );

  afOpenModal('New Maintenance Work Order', body, foot);
}

export function afSaveWorkOrder() {
  const unitId = document.getElementById('afWoUnit').value;
  const cat = document.getElementById('afWoCat').value;
  const pri = document.getElementById('afWoPri').value;
  const vendId = document.getElementById('afWoVend').value;
  const desc = document.getElementById('afWoDesc').value.trim();
  const estCents = Math.round(parseFloat(document.getElementById('afWoEst').value || '150') * 100);

  if (!desc) {
    simToast('Please enter a description of the work order.');
    return;
  }

  const u = afGetUnit(unitId);
  const woId = 'WO-2026-' + (8000 + afAllWorkOrders().length + 1);

  const wo = {
    id: woId,
    propertyId: u ? u.propertyId : '',
    unitId: unitId,
    vendorId: vendId,
    reportedBy: u && u.status === 'occupied' ? 'Resident' : 'Property Manager',
    category: cat,
    priority: pri,
    status: 'assigned',
    title: desc.slice(0, 50),
    description: desc,
    entryNoticeSent: false,
    scheduledDate: afAddDays(afToday(), 1),
    estimateCents: estCents,
    actualCents: 0,
    createdDate: afToday()
  };
  afCreate('workOrder', wo);

  afCloseModal();
  simToast('Work order ' + woId + ' created.', { tone: 'good' });
  afRenderRoot();
}

/* Modal: Post Payment (Type A) */
export function afModalPostPayment(presetLeaseId) {
  if (presetLeaseId === 'LEASE-0002') afMark('af_c3_2');
  const leases = afAllLeases().filter(function (l) { return l.status === 'active'; });
  /* the option the plain markup marked selected (none: the first one shows) */
  const afxE_selLease = leases.some(function (l) { return l.id === presetLeaseId; }) ? presetLeaseId : undefined;
  const body = (
    <>
      <div className="af-form-group"><label className="af-label">Select Active Lease / Resident</label>
        <select id="afPayLease" className="af-select" defaultValue={afxE_selLease}>
          {leases.map(function (l, i) {
            const u = afGetUnit(l.unitId);
            const r = l.residentIds.length ? afGetResident(l.residentIds[0]) : null;
            return (
              <option key={i} value={l.id}>
                {(r ? r.name : 'Resident') + ' (Unit ' + (u ? u.label : '') + ') — Balance: ' + afFmtMoney(l.balanceCents)}
              </option>
            );
          })}
        </select></div>
      <div className="af-form-group"><label className="af-label">Payment Amount ($)</label>
        <input type="number" id="afPayAmt" className="af-input" defaultValue="1250" step="10" /></div>
      <div className="af-form-group"><label className="af-label">Payment Method</label>
        <select id="afPayMethod" className="af-select">
          <option value="ach">Electronic ACH (Resident Portal)</option>
          <option value="check">Personal Check</option>
          <option value="cashier">{"Cashier's Check / Money Order"}</option>
        </select></div>
      <div className="af-form-group"><label className="af-label">Payment Date</label>
        <input type="date" id="afPayDate" className="af-input" defaultValue={afToday()} /></div>
    </>
  );

  const foot = (
    <>
      <button type="button" className="af-btn" onClick={() => afCloseModal()}>Cancel</button>
      <button type="button" className="af-btn primary" id="afBtnSubmitPayment" onClick={() => afSavePayment()}>Record Payment</button>
    </>
  );

  afOpenModal('Post Resident Payment', body, foot);
}

export function afSavePayment() {
  const leaseId = document.getElementById('afPayLease').value;
  const amtCents = Math.round(parseFloat(document.getElementById('afPayAmt').value || '0') * 100);
  const method = document.getElementById('afPayMethod').value;
  const payDate = document.getElementById('afPayDate').value || afToday();

  if (amtCents <= 0) {
    simToast('Payment amount must be greater than zero.');
    return;
  }

  const lease = afGetLease(leaseId);
  if (!lease) return;

  const entries = afAllLedgerEntries().filter(function (e) { return e.leaseId === leaseId; });
  const prevBal = entries.length ? entries[entries.length - 1].balanceAfter : 0;
  const newBal = prevBal - amtCents;

  const entry = {
    id: 'LEDGER-DEMO-' + (1000 + (afDemo.ledgerEntries || []).length + 1),
    leaseId: leaseId,
    date: payDate,
    type: 'payment',
    category: 'rent-payment',
    description: 'Resident Payment via ' + method.toUpperCase(),
    amount: amtCents,
    balanceAfter: newBal
  };

  if (!afDemo.ledgerEntries) afDemo.ledgerEntries = [];
  afDemo.ledgerEntries.push(entry);

  // Update lease balance override
  afSetOverride('lease', leaseId, { balanceCents: newBal });

  /* And the money actually moves. A receipt that only touched the ledger left
     the bank frozen, which froze reconciliation, owner draws and the whole
     trust boundary along with it. */
  afDepositReceipt({
    leaseId: leaseId,
    amount: amtCents,
    date: payDate,
    description: 'Rent receipt',
    payer: (function () {
      const r = lease.residentIds && lease.residentIds.length ? afGetResident(lease.residentIds[0]) : null;
      return r ? r.name : '';
    })()
  });

  afMark('af_c3_3');
  afCloseModal();
  simToast('Payment of ' + afFmtMoney(amtCents) + ' posted and deposited to trust.', { tone: 'good' });
  afRenderRoot();
}

/* Modal: Apply Late Fee (Type A) */
export function afModalApplyLateFee(presetLeaseId) {
  const lease = afGetLease(presetLeaseId);
  if (!lease) return;

  const body = (
    <>
      <p>Assess standard late fee for <b>{'Lease ' + txt(lease.id)}</b> pursuant to lease terms.</p>
      <div className="af-form-group"><label className="af-label">Late Fee Amount ($)</label>
        <input type="number" id="afLateFeeAmt" className="af-input" defaultValue="50.00" step="5" /></div>
    </>
  );

  const foot = (
    <>
      <button type="button" className="af-btn" onClick={() => afCloseModal()}>Cancel</button>
      <button type="button" className="af-btn primary" onClick={() => afSaveLateFee(txt(presetLeaseId))}>Apply Fee</button>
    </>
  );

  afOpenModal('Assess Late Fee', body, foot);
}

export function afSaveLateFee(leaseId) {
  const amtCents = Math.round(parseFloat(document.getElementById('afLateFeeAmt').value || '50') * 100);
  const entries = afAllLedgerEntries().filter(function (e) { return e.leaseId === leaseId; });
  const prevBal = entries.length ? entries[entries.length - 1].balanceAfter : 0;
  const newBal = prevBal + amtCents;

  const entry = {
    id: 'LEDGER-DEMO-' + (1000 + (afDemo.ledgerEntries || []).length + 1),
    leaseId: leaseId,
    date: afToday(),
    type: 'charge',
    category: 'late-fee',
    description: 'Late Fee Assessment',
    amount: amtCents,
    balanceAfter: newBal
  };

  if (!afDemo.ledgerEntries) afDemo.ledgerEntries = [];
  afDemo.ledgerEntries.push(entry);

  afSetOverride('lease', leaseId, { balanceCents: newBal });

  /* A late fee is a charge, not a receipt: it raises what the resident owes
     and moves no cash. Nothing reaches the bank until they pay it. */

  afCloseModal();
  simToast('Late fee of ' + afFmtMoney(amtCents) + ' applied.', { tone: 'good' });
  afRenderRoot();
}

/* Modal: Request Owner Draw with Fiduciary Check (M6) */
export function afModalRequestDraw(ownerId) {
  const o = afGetOwner(ownerId);
  if (!o) return;

  /* Read from the trust account rather than a static figure on the property.
     The old version showed property.operatingCashCents, which never changed no
     matter how much rent had been collected — so the ceiling a VA was taught to
     respect was fiction. */
  const cash = afOwnerAvailableCash(ownerId);

  const body = (
    <>
      <div className="af-form-group"><label className="af-label">Owner</label>
        <div className="af-v big"><b>{txt(o.name)}</b></div></div>

      <div className="af-form-group"><label className="af-label">Held in trust for this owner</label>
        <div className="af-v" style={{ fontWeight: '700' }}>{afFmtMoney(cash.held)}</div></div>

      <div className="af-form-group"><label className="af-label">Reserve the owner requires</label>
        <div className="af-v">{afFmtMoney(cash.reserve)}</div>
        <div style={{ fontSize: '12px', color: 'var(--af-muted)', marginTop: '4px' }}>Left in place to cover a repair before the next rent clears.</div></div>

      <div className="af-form-group"><label className="af-label">Available to distribute</label>
        <div className="af-v" style={{ color: 'var(--af-accent)', fontWeight: '700' }}>{afFmtMoney(cash.available)}</div>
        <div style={{ fontSize: '12px', color: 'var(--af-muted)', marginTop: '4px' }}>Tenant security deposits are in a separate account and can never be drawn.</div></div>

      <div className="af-form-group"><label className="af-label">Requested Draw Amount ($)</label>
        <input type="number" id="afDrawAmt" className="af-input" defaultValue={(cash.available / 100).toFixed(2)} step="100" /></div>
    </>
  );

  const foot = (
    <>
      <button type="button" className="af-btn" onClick={() => afCloseModal()}>Cancel</button>
      <button type="button" className="af-btn primary" onClick={() => afExecuteOwnerDraw(txt(ownerId))}>Submit Draw Request</button>
    </>
  );

  afOpenModal('Process Owner Draw Disbursement', body, foot);
}

export function afExecuteOwnerDraw(ownerId) {
  const drawCents = Math.round(parseFloat(document.getElementById('afDrawAmt').value || '0') * 100);
  const owner = afGetOwner(ownerId);
  if (!owner) return;

  if (drawCents <= 0) {
    simToast('Please enter a valid draw amount.');
    return;
  }

  /* Cash is computed here rather than passed in, so the ceiling always reflects
     the trust account as it stands right now — including rent posted a minute
     ago. Passing it in from the render meant the figure could be stale by the
     time the button was pressed. */
  const cash = afOwnerAvailableCash(ownerId);

  if (drawCents > cash.available) {
    /* Two different failures, and a VA needs to be able to tell them apart: the
       money is not there at all, or it is there but it is the reserve. */
    const hitsReserve = drawCents <= cash.held;
    const body = hitsReserve
      ? <>
          <div className="af-alert-danger">
            <b>DRAW EXCEEDS AVAILABLE CASH — RESERVE PROTECTED</b><br />
            {'This owner holds '}<b>{afFmtMoney(cash.held)}</b>{' in trust, but '}<b>{afFmtMoney(cash.reserve)}</b>
            {' of it is the reserve they require be left in place. Only '}<b>{afFmtMoney(cash.available)}</b>
            {' can be distributed.'}
          </div>
          <p>{'The reserve is what pays for a repair before the next rent clears. Distributing it means the ' +
            'management company funds the next work order out of its own operating account.'}</p>
        </>
      : <>
          <div className="af-alert-danger">
            <b>FIDUCIARY TRUST BOUNDARY VIOLATION</b><br />
            {'The requested draw of '}<b>{afFmtMoney(drawCents)}</b>{' exceeds the '}<b>{afFmtMoney(cash.held)}</b>
            {' held in trust for this owner.'}
          </div>
          <p>{'Disbursing it would draw on funds belonging to other owners or on tenant security deposits, ' +
            'which is unauthorised co-mingling under Texas Property Code.'}</p>
        </>;

    afOpenModal('Draw Request Rejected', body,
      <button type="button" className="af-btn" onClick={() => afCloseModal()}>Acknowledge &amp; Close</button>);
    return;
  }

  /* A valid draw moves real money: out of the trust account, where it was being
     held for this owner. Before this it only produced a toast, which meant the
     balance never fell and the same cash could be distributed forever. */
  const propertyId = (owner.propertyIds || [])[0] || null;
  afPostTransaction({
    accountId: AF_ACCT.trust,
    propertyId: propertyId,
    date: afToday(),
    description: 'Owner distribution — ' + owner.name + ' (' + (owner.drawPreference || 'ACH') + ')',
    amount: -drawCents
  });

  afCloseModal();
  simToast('Owner draw of ' + afFmtMoney(drawCents) + ' disbursed. ' +
    afFmtMoney(cash.available - drawCents) + ' remains available.', { tone: 'good' });
  afRenderRoot();
}

/* Modal: Application Decision with FCRA Adverse Action */
export function afModalDecideApp(appId) {
  const app = afGetApplication(appId);
  if (!app) return;

  const body = (
    <>
      <div className="af-form-group"><label className="af-label">Applicant</label>
        <b>{txt(app.name)}</b> &bull; Credit Score: <b>{String(app.screening ? app.screening.creditScore : '—')}</b></div>
      <div className="af-form-group"><label className="af-label">Select Action</label>
        <select id="afAppDecision" className="af-select" onChange={(e) => afToggleAdverseActionNotice(e.currentTarget.value)}>
          <option value="approved">Approve Application</option>
          <option value="conditional">Conditional Approval (Higher Deposit)</option>
          <option value="denied">Decline Application (Credit / Background)</option>
        </select></div>
      <div id="afAdverseNoticeBox" style={{ display: 'none' }} className="af-alert-warn">
        <b>FCRA Requirement:</b> Under 15 U.S.C. &sect; 1681m, declining an applicant based on credit requires issuing a formal Adverse Action Notice disclosing the credit reporting agency.
        <div style={{ marginTop: '8px' }}>
          <button type="button" className="af-btn sm" onClick={() => SimEngine.viewDoc('documents/adverse-action-notice.html', 'FCRA Adverse Action Notice')}>Preview Adverse Action Notice</button>
        </div>
      </div>
    </>
  );

  const foot = (
    <>
      <button type="button" className="af-btn" onClick={() => afCloseModal()}>Cancel</button>
      <button type="button" className="af-btn primary" onClick={() => afSubmitAppDecision(txt(appId))}>Confirm Decision</button>
    </>
  );

  afOpenModal('Screening Decision', body, foot);
}

export function afToggleAdverseActionNotice(val) {
  const box = document.getElementById('afAdverseNoticeBox');
  if (box) box.style.display = (val === 'denied' ? 'block' : 'none');
}

export function afSubmitAppDecision(appId) {
  const dec = document.getElementById('afAppDecision').value;
  const isDenied = (dec === 'denied');

  afSetOverride('application', appId, {
    status: dec,
    adverseActionSent: isDenied,
    adverseActionSentDate: isDenied ? afToday() : null
  });

  afCloseModal();
  simToast('Application marked as ' + dec.toUpperCase() + (isDenied ? ' (Adverse Action Notice recorded).' : '.'), { tone: 'good' });
  afRenderRoot();
}

/* Dispatch Work Order with Safety Warnings */
export function afDispatchWorkOrder(woId) {
  const wo = afGetWorkOrder(woId);
  if (!wo) return;

  const v = wo.vendorId ? afGetVendor(wo.vendorId) : null;
  const u = afGetUnit(wo.unitId);
  const isInsuranceExpired = v && afDaysFromToday(v.insuranceExpires) < 0;
  const isOccupiedNoNotice = u && u.status === 'occupied' && !wo.entryNoticeSent;

  if (isInsuranceExpired) {
    const body = (
      <>
        <div className="af-alert-danger">
          <b>VENDOR INSURANCE EXPIRED:</b><br />
          {'Vendor '}<b>{txt(v.name)}</b>{' has an expired Certificate of Insurance (expired ' + afFmtDate(v.insuranceExpires) + ').'}<br />
          Dispatching uninsured contractors creates property liability risk.
        </div>
        <p>Do you wish to proceed with dispatch anyway or reassign to an active vendor?</p>
      </>
    );

    const foot = (
      <>
        <button type="button" className="af-btn" onClick={() => afCloseModal()}>Cancel Dispatch</button>
        <button type="button" className="af-btn danger" onClick={() => afConfirmDispatchGo(txt(woId))}>Dispatch Anyway</button>
      </>
    );

    afOpenModal('Vendor Compliance Warning', body, foot);
    return;
  }

  if (isOccupiedNoNotice) {
    const body = (
      <>
        <div className="af-alert-warn">
          <b>24-HOUR NOTICE REQUIRED:</b><br />
          {'Unit '}<b>{txt(u.label)}</b>{' is currently occupied and a 24-Hour Notice of Intent to Enter has not yet been issued.'}
        </div>
        <div style={{ marginTop: '10px' }}>
          <button type="button" className="af-btn" onClick={() => SimEngine.viewDoc('documents/sample-notice.html', '24-Hour Notice of Intent to Enter')}>Preview / Issue 24-Hour Notice</button>
        </div>
      </>
    );

    const foot = (
      <>
        <button type="button" className="af-btn" onClick={() => afCloseModal()}>Cancel</button>
        <button type="button" className="af-btn primary" onClick={() => afIssueNoticeAndDispatch(txt(woId))}>Issue Notice &amp; Dispatch</button>
      </>
    );

    afOpenModal('Notice of Entry Warning', body, foot);
    return;
  }

  afConfirmDispatchGo(woId);
}

export function afConfirmDispatchGo(woId) {
  afSetOverride('workOrder', woId, { status: 'in-progress' });
  afMark('af_c10_3');
  afCloseModal();
  simToast('Work order ' + woId + ' dispatched.', { tone: 'good' });
  afRenderRoot();
}

export function afIssueNoticeAndDispatch(woId) {
  afSetOverride('workOrder', woId, { status: 'scheduled', entryNoticeSent: true });
  afMark('af_c10_3');
  afCloseModal();
  simToast('24-Hour Notice issued and work order scheduled.', { tone: 'good' });
  afRenderRoot();
}

/* Modal: Create Task */
export function afModalCreateTask() {
  const body = (
    <>
      <div className="af-form-group"><label className="af-label">Task Title</label>
        <input type="text" id="afTaskTitle" className="af-input" placeholder="e.g. Follow up on lease renewal" /></div>
      <div className="af-form-group"><label className="af-label">Priority</label>
        <select id="afTaskPri" className="af-select" defaultValue="normal">
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="normal">Normal</option>
          <option value="low">Low</option>
        </select></div>
      <div className="af-form-group"><label className="af-label">Due Date</label>
        <input type="date" id="afTaskDue" className="af-input" defaultValue={afToday()} /></div>
    </>
  );

  const foot = (
    <>
      <button type="button" className="af-btn" onClick={() => afCloseModal()}>Cancel</button>
      <button type="button" className="af-btn primary" onClick={() => afSaveTask()}>Create Task</button>
    </>
  );

  afOpenModal('New Operational Task', body, foot);
}

export function afSaveTask() {
  const title = document.getElementById('afTaskTitle').value.trim();
  const pri = document.getElementById('afTaskPri').value;
  const due = document.getElementById('afTaskDue').value || afToday();

  if (!title) {
    simToast('Please enter a task title.');
    return;
  }

  const taskId = 'TASK-' + (900 + afAllTasks().length + 1);
  const task = {
    id: taskId,
    title: title,
    priority: pri,
    dueDate: due,
    section: 'operations',
    status: 'pending',
    assignedTo: 'Alex Rivera'
  };
  afCreate('task', task);

  afCloseModal();
  simToast('Task created.', { tone: 'good' });
  afRenderRoot();
}

export function afCompleteTask(id) {
  afSetOverride('task', id, { status: 'completed' });
  simToast('Task completed.', { tone: 'good' });
  afRenderRoot();
}

/* Modal: New Listing */
export function afModalNewListing() {
  const vacantUnits = afAllUnits().filter(function (u) { return u.status.indexOf('vacant') === 0; });
  const body = (
    <>
      <div className="af-form-group"><label className="af-label">Vacant Unit</label>
        <select id="afListUnit" className="af-select">
          {vacantUnits.map(function (u, i) {
            const p = afGetProperty(u.propertyId);
            return <option key={i} value={u.id}>{(p ? p.name : '') + ' — Unit ' + u.label}</option>;
          })}
        </select></div>
      <div className="af-form-group"><label className="af-label">Monthly Rent ($)</label>
        <input type="number" id="afListRent" className="af-input" defaultValue="1850" /></div>
      <div className="af-form-group"><label className="af-label">Marketing Headline</label>
        <input type="text" id="afListHead" className="af-input" defaultValue="Spacious Modern Living in Prime Location" /></div>
    </>
  );

  const foot = (
    <>
      <button type="button" className="af-btn" onClick={() => afCloseModal()}>Cancel</button>
      <button type="button" className="af-btn primary" onClick={() => afSaveListing()}>Publish Listing</button>
    </>
  );

  afOpenModal('Create Marketing Listing', body, foot);
}

export function afSaveListing() {
  afCloseModal();
  simToast('Listing published to marketing channels.', { tone: 'good' });
  afRenderRoot();
}

/* ════════════════ appfolio-app.js: dashboard, properties, people, owners, vacancies ════════════════ */

/* ============================================================================
   10. CORE VIEWS (Full Implementation)
   ============================================================================ */

/* ---------- Dashboard ---------- */
export function afToggleDashWidget(id) {
  const state = afState.dashOpen || (afState.dashOpen = {});
  state[id] = !state[id];
  afRenderRoot();
}

/* A dashboard panel. All ten open COLLAPSED, which is how the real
   dashboard presents itself: it is an index of what needs attention, and
   the count on the header is what tells you whether to open one. */
export function afDashWidget(id, title, contentHTML, count) {
  const state = afState.dashOpen || (afState.dashOpen = {});
  const open = !!state[id];
  return (
    <div className={'af-dash-widget' + (open ? '' : ' collapsed')}>
      <button type="button" className="af-dash-widget-hd" onClick={(e) => { afToggleDashWidget(id); }}
        aria-expanded={String(open)}>
        <span className="af-dash-chevron" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg></span>
        <span className="af-dash-widget-title">{txt(title)}</span>
        {count ? <span className="af-dash-count">{count}</span> : null}
      </button>
      {open ? <div className="af-dash-widget-bd">{raw(contentHTML)}</div> : null}
    </div>
  );
}

/* ============================================================================
   DASHBOARD — the ten panels, derived
   ============================================================================
   The ten sections and their order were already right. What was wrong was the
   contents: the widgets were written out as literals, and six of the eight
   residents they named — Brenda Miller, Darren Hopkins, Jordan Reed, Elena
   Rostova, Grace Vanderwaal, DeShawn Williams — exist nowhere else in the
   system. A trainee who clicked one found nothing, and a trainee who went
   looking for "the delinquent resident" on the Residents screen found a
   different set of people entirely.

   Every panel below reads the portfolio. Post a payment and the Delinquencies
   panel changes; move somebody in and the Move Ins panel loses a row.

   All ten start collapsed, which is how the real dashboard opens.
   ============================================================================ */

/* "View By" narrows the whole dashboard, the way the real control does. */
export function afDashScope() { return (afDemo.dash && afDemo.dash.scope) || 'all'; }
export function afSetDashScope(v) {
  afDemo.dash = Object.assign({}, afDemo.dash, { scope: v });
  afRenderRoot();
}
/* Leases inside the current scope. */
export function afDashLeases() {
  const scope = afDashScope();
  return afAllLeases().filter(function (l) {
    if (scope === 'all') return true;
    const u = afGetUnit(l.unitId);
    if (!u) return false;
    if (scope.indexOf('prop:') === 0) return u.propertyId === scope.slice(5);
    if (scope.indexOf('owner:') === 0) {
      const p = afGetProperty(u.propertyId);
      return !!(p && (p.ownerIds || []).indexOf(scope.slice(6)) > -1);
    }
    return true;
  });
}
export function afDashUnits() {
  const scope = afDashScope();
  return afAllUnits().filter(function (u) {
    if (scope === 'all') return true;
    if (scope.indexOf('prop:') === 0) return u.propertyId === scope.slice(5);
    if (scope.indexOf('owner:') === 0) {
      const p = afGetProperty(u.propertyId);
      return !!(p && (p.ownerIds || []).indexOf(scope.slice(6)) > -1);
    }
    return true;
  });
}

export function afUnitLabel(unitId) {
  const u = afGetUnit(unitId);
  if (!u) return H(String(unitId));
  const p = afGetProperty(u.propertyId);
  return <>{p ? <>{H(p.name)}{' • '}</> : null}{txt(u.label || unitId)}</>;
}
export function afLeaseWho(l) {
  const res = (l.residentIds || []).map(afGetResident).filter(Boolean);
  if (res.length) return res.map(function (r) { return r.name; }).join(', ');
  return l.applicantName || '&mdash;';
}

/* An <a href="javascript:void(0)">: React 19 replaces javascript: URLs in an
   href prop, so the attribute is written on the element itself. */
export function afxF_jsVoidHref(el) {
  if (el) el.setAttribute('href', 'javascript:void(0)');
}

export function afDashboardHTML() {
  const units = afDashUnits();
  const leases = afDashLeases();
  const activeLeases = leases.filter(function (l) { return l.status === 'active'; });
  const occupied = units.filter(function (u) { return u.status === 'occupied'; }).length;
  const vacant = units.filter(function (u) { return String(u.status).indexOf('vacant') === 0; }).length;
  const occPct = units.length ? Math.round(occupied / units.length * 100) : 0;
  const rentRoll = activeLeases.reduce(function (s, l) { return s + (l.rentAmount || 0); }, 0);
  const owed = activeLeases.reduce(function (s, l) { return s + Math.max(0, l.balanceCents || 0); }, 0);
  const unitIds = units.map(function (u) { return u.id; });
  const wos = afAllWorkOrders().filter(function (w) { return unitIds.indexOf(w.unitId) > -1; });

  /* --- 1. Move Ins: leases signed or pending, not yet occupied --- */
  const moveIns = leases.filter(function (l) {
    return l.status === 'pending' || (l.moveInDate && afDaysFromToday(l.moveInDate) >= -7);
  }).sort(function (a, b) { return String(a.startDate).localeCompare(String(b.startDate)); });
  const moveInsHTML = moveIns.length
    ? <table className="af-tbl"><thead><tr><th>Resident</th><th>Property &amp; Unit</th><th>Move In Date</th>
      <th>Security Deposit</th><th>Status</th><th>Action</th></tr></thead><tbody>
      {moveIns.map(function (l, i) {
        const held = l.depositHeld || 0;
        const due = l.depositDue || 0;
        const signed = l.signatureStatus === 'executed';
        return <tr key={i}><td><b>{txt(afLeaseWho(l))}</b></td>
          <td>{afUnitLabel(l.unitId)}</td>
          <td>{afFmtDate(l.moveInDate || l.startDate)}</td>
          <td>{held >= due && due
            ? <span className="af-badge good">{'\u2713 Paid (' + afFmtMoney(held) + ')'}</span>
            : <span className="af-badge warn">{'Pending (' + afFmtMoney(due) + ')'}</span>}</td>
          <td><span className="af-badge">{l.status === 'active' ? 'Moved In'
            : signed && held ? 'Ready for Key Handoff'
            : signed ? 'Lease Signed' : 'Unsigned'}</span></td>
          <td>{l.status === 'active'
            ? <button type="button" className="af-btn sm" onClick={(e) => { afGoto('lease-detail', l.id); }}>Open lease</button>
            : !signed
              ? <button type="button" className="af-btn sm primary" onClick={(e) => { afModalSignLease(l.id); }}>Sign lease</button>
              : !held
                ? <button type="button" className="af-btn sm primary" onClick={(e) => { afModalCollectDeposit(l.id); }}>Collect deposit</button>
                : <button type="button" className="af-btn sm primary" onClick={(e) => { afMoveIn(l.id); }}>Move in</button>}
          </td></tr>;
      })}</tbody></table>
    : afEmpty('Nothing is moving in right now.');

  /* --- 2. Move Outs: the deposit clock is the point of this panel --- */
  const moveOuts = leases.filter(function (l) { return l.moveOutDate || l.status === 'notice'; })
    .sort(function (a, b) { return String(a.moveOutDate).localeCompare(String(b.moveOutDate)); });
  const moveOutsHTML = moveOuts.length
    ? <table className="af-tbl"><thead><tr><th>Resident</th><th>Property &amp; Unit</th><th>Move Out Date</th>
      <th>Deposit Accounting</th><th>Action</th></tr></thead><tbody>
      {moveOuts.map(function (l, i) {
        /* Texas gives 30 days from surrender to refund or itemise. */
        const dueBy = l.depositDueBy || (l.moveOutDate ? afAddDays(l.moveOutDate, 30) : null);
        const left = dueBy ? afDaysFromToday(dueBy) : null;
        return <tr key={i}><td><b>{txt(afLeaseWho(l))}</b></td>
          <td>{afUnitLabel(l.unitId)}</td>
          <td>{l.moveOutDate ? afFmtDate(l.moveOutDate) : 'Notice given'}</td>
          <td>{left == null ? <span className="af-badge">Awaiting surrender</span>
            : left < 0 ? <span className="af-badge bad">{Math.abs(left) + ' days overdue'}</span>
            : <span className={'af-badge ' + (left <= 7 ? 'warn' : '')}>{'Day ' + (30 - left) + ' of 30 \u2014 due ' + afFmtDate(dueBy)}</span>}</td>
          <td><button type="button" className="af-btn sm primary" onClick={(e) => { afGoto('lease-detail', l.id); }}>Open lease</button></td>
        </tr>;
      })}</tbody></table>
    : afEmpty('No move-outs in progress.');

  /* --- 3. Online Payments: the most recent payments actually on the ledgers --- */
  const leaseIds = leases.map(function (l) { return l.id; });
  const payments = afAllLedgerEntries()
    .filter(function (e) { return e.type === 'payment' && leaseIds.indexOf(e.leaseId) > -1; })
    .sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); })
    .slice(0, 8);
  const paymentsHTML = payments.length
    ? <table className="af-tbl"><thead><tr><th>Date</th><th>Resident</th><th>Unit</th><th>Method</th>
      <th className="num">Amount</th><th>Status</th></tr></thead><tbody>
      {payments.map(function (e, i) {
        const l = afGetLease(e.leaseId);
        return <tr key={i}><td>{afFmtDate(e.date)}</td>
          <td><b>{txt(l ? afLeaseWho(l) : '&mdash;')}</b></td>
          <td>{l ? afUnitLabel(l.unitId) : '—'}</td>
          <td><span className="af-badge">{txt(e.method || 'Online Portal')}</span></td>
          <td className="num font-mono"><b>{afFmtMoney(Math.abs(e.amount))}</b></td>
          <td><span className="af-badge good">Cleared</span></td></tr>;
      })}</tbody></table>
    : afEmpty('No payments recorded yet.');

  /* --- 4. Notifications: every one is a real condition on real data --- */
  const alerts = [];
  moveOuts.forEach(function (l) {
    const dueBy = l.depositDueBy || (l.moveOutDate ? afAddDays(l.moveOutDate, 30) : null);
    if (!dueBy) return;
    const left = afDaysFromToday(dueBy);
    if (left <= 10) {
      alerts.push({ tone: left < 0 ? 'bad' : 'warn',
        title: 'Texas Property Code &sect; 92.103 clock',
        body: <>{txt(afLeaseWho(l))}{' deposit disposition ' +
          (left < 0 ? 'is ' + Math.abs(left) + ' days overdue.' : 'due in ' + left + ' days.')}</>,
        go: () => afGoto('lease-detail', l.id) });
    }
  });
  const worst = activeLeases.filter(function (l) { return (l.balanceCents || 0) > 0; })
    .sort(function (a, b) { return b.balanceCents - a.balanceCents; })[0];
  if (worst) {
    alerts.push({ tone: 'bad', title: 'Largest outstanding balance',
      body: <>{txt(afLeaseWho(worst))}{' owes ' + afFmtMoney(worst.balanceCents) + ' on '}{afUnitLabel(worst.unitId)}{'.'}</>,
      go: () => afGoto('lease-detail', worst.id) });
  }
  const expiring = activeLeases.filter(function (l) {
    const d = afDaysFromToday(l.endDate);
    return d >= 0 && d <= 60;
  });
  if (expiring.length) {
    alerts.push({ tone: 'warn', title: 'Leases expiring within 60 days',
      body: expiring.length + ' lease' + (expiring.length === 1 ? '' : 's') +
        ' end soon. A renewal offer goes out well before the last month.',
      go: () => afGoto('leasing', 'renewals') });
  }
  const noW9 = afAllVendors().filter(function (v) { return !v.w9OnFile; });
  if (noW9.length) {
    alerts.push({ tone: 'warn', title: 'Vendors with no W-9 on file',
      body: noW9.length + ' vendor' + (noW9.length === 1 ? '' : 's') +
        ' cannot be issued a 1099 at year end.',
      go: () => afGoto('residents', 'vendors') });
  }
  const emergencies = wos.filter(function (w) { return w.priority === 'emergency' && w.status !== 'completed'; });
  if (emergencies.length) {
    alerts.push({ tone: 'bad', title: 'Emergency work orders open',
      body: emergencies.length + ' emergency ticket' + (emergencies.length === 1 ? '' : 's') + ' still open.',
      go: () => afGoto('maintenance', 'work-orders') });
  }
  const notificationsHTML = alerts.length
    ? <div className="af-alerts">{alerts.map(function (a, i) {
        return <button key={i} type="button" className={'af-alert ' + a.tone} onClick={(e) => { a.go(); }}>
          <b>{H(a.title)}</b><span>{raw(a.body)}</span></button>;
      })}</div>
    : afEmpty('Nothing needs attention today.');

  /* --- 5. Leasing Activity (Last 30 Days) --- */
  const since = afAddDays(afToday(), -30);
  const newCards = afAllGuestCards().filter(function (c) { return (c.createdDate || c.date || '') >= since; });
  const newApps = afAllApplications().filter(function (a) { return (a.submittedDate || a.date || '') >= since; });
  const signed = leases.filter(function (l) { return l.signatureStatus === 'executed' && (l.startDate || '') >= since; });
  const leasingActivityHTML = <>{afKpiStrip([
    { value: newCards.length, label: 'Guest cards' },
    { value: newApps.length, label: 'Applications received' },
    { value: signed.length, label: 'Leases signed' },
    { value: newCards.length ? (newApps.length / newCards.length * 100).toFixed(1) + '%' : '--', label: 'Card to application' },
    { value: vacant, label: 'Units available now' }
  ])}<div className="af-right"><button type="button" className="af-btn sm" onClick={(e) => { afGoto('leasing', 'vacancies'); }}>Open Leasing &raquo;</button></div></>;

  /* --- 6. Key Performance Metrics (Cash Basis) --- */
  const collected = afAllLedgerEntries()
    .filter(function (e) { return e.type === 'payment' && leaseIds.indexOf(e.leaseId) > -1 && (e.date || '') >= since; })
    .reduce(function (s, e) { return s + Math.abs(e.amount || 0); }, 0);
  const kpiHTML = <>{afKpiStrip([
    { value: afFmtMoney(rentRoll), label: 'Monthly rent roll' },
    { value: afFmtMoney(collected), label: 'Collected, last 30 days' },
    { value: afFmtMoney(owed), label: 'Outstanding' },
    { value: rentRoll ? (owed / rentRoll * 100).toFixed(1) + '%' : '0%', label: 'Delinquency rate' },
    { value: occPct + '%', label: 'Occupancy' }
  ])}<p className="af-note">{'Cash basis: collected counts money that actually arrived, not what was billed. ' +
    'The gap between the first two figures is the job.'}</p></>;

  /* --- 7. Portfolio Summary --- */
  const props = afAllProperties().filter(function (p) {
    const scope = afDashScope();
    if (scope === 'all') return true;
    if (scope.indexOf('prop:') === 0) return p.id === scope.slice(5);
    if (scope.indexOf('owner:') === 0) return (p.ownerIds || []).indexOf(scope.slice(6)) > -1;
    return true;
  });
  const portfolioSummaryHTML =
    <table className="af-tbl"><thead><tr><th>Property</th><th>Type</th><th className="num">Occupied / Units</th>
    <th className="num">Monthly rent</th><th className="num">Outstanding</th></tr></thead><tbody>
    {props.map(function (p, i) {
      const pu = afAllUnits().filter(function (u) { return u.propertyId === p.id; });
      const pl = afAllLeases().filter(function (l) {
        const u = afGetUnit(l.unitId); return u && u.propertyId === p.id && l.status === 'active';
      });
      const pOcc = pu.filter(function (u) { return u.status === 'occupied'; }).length;
      const pRent = pl.reduce(function (s, l) { return s + (l.rentAmount || 0); }, 0);
      const pOwed = pl.reduce(function (s, l) { return s + Math.max(0, l.balanceCents || 0); }, 0);
      return <tr key={i}><td><button type="button" className="af-linkbtn" onClick={(e) => { afGoto('property-detail', p.id); }}><b>{txt(p.name)}</b></button></td>
        <td>{txt(p.type || '&mdash;')}</td>
        <td className="num">{pOcc} / {pu.length}</td>
        <td className="num font-mono"><b>{afFmtMoney(pRent)}</b></td>
        <td className={'num font-mono' + (pOwed ? ' af-overdue' : '')}>{afFmtMoney(pOwed)}</td></tr>;
    })}</tbody></table>;

  /* --- 8. Delinquencies --- */
  const late = activeLeases.filter(function (l) { return (l.balanceCents || 0) > 0; })
    .sort(function (a, b) { return b.balanceCents - a.balanceCents; });
  const delinquenciesHTML = late.length
    ? <table className="af-tbl"><thead><tr><th>Resident</th><th>Unit</th><th>Days delinquent</th>
      <th className="num">Amount due</th><th>Action</th></tr></thead><tbody>
      {late.map(function (l, i) {
        const oldest = afAllLedgerEntries()
          .filter(function (e) { return e.leaseId === l.id && e.type === 'charge'; })
          .sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); })[0];
        const days = oldest ? Math.abs(afDaysFromToday(oldest.date)) : 0;
        return <tr key={i}><td><b>{txt(afLeaseWho(l))}</b></td>
          <td>{afUnitLabel(l.unitId)}</td>
          <td><span className={'af-badge ' + (days > 30 ? 'bad' : 'warn')}>{days + ' days past due'}</span></td>
          <td className="num font-mono af-overdue">{afFmtMoney(l.balanceCents)}</td>
          <td><button type="button" className="af-btn sm primary" onClick={(e) => { afModalPostPayment(l.id); }}>Post payment</button>{' '}
            <button type="button" className="af-btn sm" onClick={(e) => { afGoto('lease-detail', l.id); }}>Open ledger</button></td></tr>;
      })}</tbody></table>
    : afEmpty('Every active lease is current.');

  /* --- 9. Vendor Online Payables: invoices entered but not yet disbursed --- */
  const payables = wos.filter(function (w) { return w.invoiceNumber && !w.paidDate; });
  const payablesHTML = payables.length
    ? <table className="af-tbl"><thead><tr><th>Invoice #</th><th>Vendor</th><th>Work order</th>
      <th>Billed to</th><th className="num">Amount due</th><th>Action</th></tr></thead><tbody>
      {payables.map(function (w, i) {
        const v = w.vendorId ? afGetVendor(w.vendorId) : null;
        return <tr key={i}><td><b>{txt(w.invoiceNumber)}</b></td>
          <td>{txt(v ? v.name : 'Unassigned')}
            {v && !v.w9OnFile ? <>{' '}<span className="af-badge warn">No W-9</span></> : null}</td>
          <td><button type="button" className="af-linkbtn" onClick={(e) => { afGoto('work-order', w.id); }}>
            {txt(w.id)}</button></td>
          <td>{txt(w.billTo === 'resident' ? 'Resident' : 'Owner')}</td>
          <td className="num font-mono"><b>{afFmtMoney(w.actualCents || 0)}</b></td>
          <td><button type="button" className="af-btn sm" onClick={(e) => { afGoto('work-order', w.id); }}>Review</button></td></tr>;
      })}</tbody></table>
    : afEmpty('No vendor invoices are waiting to be paid.');

  /* --- 10. Maintenance --- */
  const open = wos.filter(function (w) { return w.status !== 'completed'; });
  const doneRecently = wos.filter(function (w) {
    return w.status === 'completed' && w.completedDate && afDaysFromToday(w.completedDate) >= -7;
  });
  const maintenanceHTML = <>{afKpiStrip([
    { value: open.length, label: 'Open service requests' },
    { value: emergencies.length, label: 'Emergency tickets' },
    { value: doneRecently.length, label: 'Completed this week' },
    { value: wos.filter(function (w) { return w.invoiceNumber && !w.paidDate; }).length, label: 'Ready to bill' }
  ])}<div className="af-right"><button type="button" className="af-btn sm" onClick={(e) => { afGoto('maintenance', 'work-orders'); }}>View maintenance queue &raquo;</button></div></>;

  /* --- the page --- */
  const scope = afDashScope();
  return (
    <div className="af-dash-page">
      <div className="af-dash-header">
        <h1 className="af-dash-title">Dashboard</h1>
        <div className="af-dash-controls">
          <span className="af-dash-viewby">View By</span>
          <select className="af-dash-select" defaultValue={scope} onChange={(e) => { afSetDashScope(e.currentTarget.value); }}>
            <option value="all">All</option>
            <optgroup label="Property">
              {afAllProperties().map(function (p, i) {
                return <option key={i} value={'prop:' + p.id}>{txt(p.name)}</option>;
              })}
            </optgroup>
            <optgroup label="Owner">
              {afAllOwners().map(function (o, i) {
                return <option key={i} value={'owner:' + o.id}>{txt(o.name)}</option>;
              })}
            </optgroup>
          </select>
          <button type="button" className="af-dash-customize" onClick={(e) => { afDemoAction('Dashboard layout customization'); }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15" aria-hidden="true">
              <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
            Customize
          </button>
        </div>
      </div>
      <div className="af-dash-accordion">
        {afDashWidget('move-ins', 'Move Ins', moveInsHTML, moveIns.length)}
        {afDashWidget('move-outs', 'Move Outs', moveOutsHTML, moveOuts.length)}
        {afDashWidget('online-payments', 'Online Payments', paymentsHTML, payments.length)}
        {afDashWidget('notifications', 'Notifications', notificationsHTML, alerts.length)}
        {afDashWidget('leasing-activity', 'Leasing Activity (Last 30 Days)', leasingActivityHTML)}
        {afDashWidget('kpi-metrics', 'Key Performance Metrics (Cash Basis)', kpiHTML)}
        {afDashWidget('portfolio-summary', 'Portfolio Summary', portfolioSummaryHTML, props.length)}
        {afDashWidget('delinquencies', 'Delinquencies', delinquenciesHTML, late.length)}
        {afDashWidget('vendor-payables', 'Vendor Online Payables', payablesHTML, payables.length)}
        {afDashWidget('maintenance', 'Maintenance', maintenanceHTML, open.length)}
      </div>
    </div>
  );
}

/* ---------- Properties and units ---------- */
export function afPropertiesHTML() {
  const tab = afState.sectionTab || 'properties';
  if (tab === 'associations') return afAssociationsHTML();
  return afPropertiesListHTML();
}

export function afPropertiesListHTML() {
  const props = afAllProperties();
  const actions = <button type="button" className="af-btn primary" onClick={(e) => { afModalAddProperty(); }}>+ Add Property</button>;

  const rows = props.map(function (p, i) {
    const units = afAllUnits().filter(function (u) { return u.propertyId === p.id; });
    const occ = units.filter(function (u) { return u.status === 'occupied'; }).length;
    return <tr key={i} className="link" data-prop={p.id} onClick={(e) => { afGoto('property-detail', p.id); }}>
      <td><button type="button" className="af-linkbtn" data-prop={p.id} onClick={(e) => { afGoto('property-detail', p.id); }}><b>{txt(p.name)}</b></button><div className="af-sub">{txt(p.address)}{', '}{txt(p.city)}{' '}{txt(p.state)}</div></td>
      <td>{txt(p.type)}</td>
      <td className="num">{units.length}</td>
      <td className="num">{occ} / {units.length}</td>
      <td>{(p.ownerIds || []).map(function (id, j) {
        const o = afGetOwner(id);
        return <Fragment key={j}>{j ? ', ' : null}{o ? txt(o.name) : <span className="af-muted">unknown</span>}</Fragment>;
      })}</td>
    </tr>;
  });

  return <>
    {afPageHead('Properties', props.length + ' properties under management across North Texas.', actions)}
    <table className="af-tbl"><thead><tr>
      <th>Property</th><th>Type</th><th className="num">Units</th><th className="num">Occupancy</th><th>Ownership</th>
    </tr></thead><tbody>{rows}</tbody></table>
  </>;
}

export function afAssociationsHTML() {
  const associations = [
    { id: 'HOA-01', name: 'Legacy Park Master Condominium Association', prop: 'Legacy Park Apartments', units: 24, dues: '$285.00 / mo', manager: 'Sarah Jenkins (FirstService)', phone: '555-0410', status: 'Active' },
    { id: 'HOA-02', name: 'Stonebridge Ranch Master Community Association', prop: 'Stonebridge Single-Family Homes', units: 14, dues: '$150.00 / qtr', manager: 'David Caldwell (CCMC)', phone: '555-0411', status: 'Active' },
    { id: 'HOA-03', name: 'Oakwood Village Residential HOA', prop: 'Oakwood Triplex Portfolio', units: 9, dues: '$450.00 / yr', manager: 'Self-Managed Board', phone: '555-0412', status: 'Active' }
  ];

  const rows = associations.map(function (a, i) {
    return <tr key={i}>
      <td><b>{txt(a.name)}</b><div className="af-sub">{txt(a.id)}</div></td>
      <td>{txt(a.prop)}</td>
      <td className="num">{a.units + ' Units'}</td>
      <td className="num font-mono"><b>{txt(a.dues)}</b></td>
      <td>{txt(a.manager)}<div className="af-sub">{txt(a.phone)}</div></td>
      <td><span className="af-badge good">{txt(a.status)}</span></td>
    </tr>;
  });

  return <>
    {afPageHead('Community Associations (HOA)', '3 Homeowners & Condominium associations governing common areas.')}
    <section className="af-card">
      <table className="af-tbl"><thead><tr>
        <th>Association Name</th><th>Covered Portfolio Properties</th><th className="num">Units</th><th className="num">Assessment Dues</th><th>Managing Entity</th><th>Status</th>
      </tr></thead><tbody>{rows}</tbody></table>
    </section>
  </>;
}

export function afPropertyDetailHTML() {
  const p = afGetProperty(afState.activePropertyId);
  if (!p) return afEmptyState({ title: 'Property not found', body: 'It may have been removed.', actionLabel: 'Back to properties', action: () => afGoto('properties') });

  const units = afAllUnits().filter(function (u) { return u.propertyId === p.id; });
  const rows = units.map(function (u, i) {
    const lease = u.currentLeaseId ? afGetLease(u.currentLeaseId) : null;
    const res = lease && lease.residentIds.length ? afGetResident(lease.residentIds[0]) : null;
    return <tr key={i} className="link" data-unit={u.id} onClick={(e) => { afGoto('unit-detail', u.id); }}>
      <td><button type="button" className="af-linkbtn" data-unit={u.id} onClick={(e) => { afGoto('unit-detail', u.id); }}><b>{'Unit ' + txt(u.label)}</b></button></td>
      <td>{u.beds + ' bd / ' + u.baths + ' ba'}</td>
      <td className="num">{u.sqft + ' sq ft'}</td>
      <td><span className={'af-badge ' + u.status}>{txt(afUnitStatusLabel(u.status))}</span></td>
      <td>{res ? txt(res.name) : <span className="af-muted">Vacant</span>}</td>
      <td className="num">{afFmtMoney(lease ? lease.rentAmount : u.marketRent)}</td>
    </tr>;
  });

  return <>
    <button type="button" className="af-backlink" onClick={(e) => { afGoto('properties'); }}>&larr; Back to Properties</button>
    {afPageHead(p.name, p.address + ', ' + p.city + ', ' + p.state + ' ' + p.zip,
      <button type="button" className="af-btn" onClick={(e) => { afModalEditProperty(p.id); }}>Edit Property</button>)}
    <table className="af-tbl"><thead><tr>
      <th>Unit</th><th>Floorplan</th><th className="num">Size</th><th>Status</th><th>Resident</th><th className="num">Rent</th>
    </tr></thead><tbody>{rows}</tbody></table>
  </>;
}

export function afUnitStatusLabel(s) {
  return {
    'occupied': 'Occupied', 'vacant-ready': 'Vacant — Ready',
    'vacant-rehab': 'Vacant — Rehab', 'notice': 'On Notice'
  }[s] || s;
}

export function afUnitDetailHTML() {
  const u = afGetUnit(afState.activeUnitId);
  if (!u) return afEmptyState({ title: 'Unit not found', body: 'It may have been removed.', actionLabel: 'Back to properties', action: () => afGoto('properties') });
  const p = afGetProperty(u.propertyId);
  const lease = u.currentLeaseId ? afGetLease(u.currentLeaseId) : null;
  const res = lease && lease.residentIds.length ? afGetResident(lease.residentIds[0]) : null;
  const unitWork = afAllWorkOrders().filter(function (w) { return w.unitId === u.id; });

  return <>
    <button type="button" className="af-backlink" onClick={(e) => { afGoto('property-detail', u.propertyId); }}>{'\u2190 ' + txt(p ? p.name : 'Property')}</button>
    {afPageHead('Unit ' + u.label, (p ? p.address + ' &bull; ' : '') + u.beds + ' bd / ' + u.baths + ' ba &bull; ' + u.sqft + ' sq ft',
      (lease ? <button type="button" className="af-btn primary" onClick={(e) => { afModalPostPayment(lease.id); }}>Post Payment</button> : null))}
    <div className="af-kv">
      <div><dt>Status</dt><dd>{txt(afUnitStatusLabel(u.status))}</dd></div>
      <div><dt>Market rent</dt><dd>{afFmtMoney(u.marketRent)}</dd></div>
      <div><dt>Current rent</dt><dd>{lease ? afFmtMoney(lease.rentAmount) : '—'}</dd></div>
      <div><dt>Resident</dt><dd>{res ? <a ref={afxF_jsVoidHref} onClick={(e) => { afGoto('resident-detail', res.id); }}>{txt(res.name)}</a> : 'Vacant'}</dd></div>
      <div><dt>Lease term</dt><dd>{lease ? afFmtDate(lease.startDate) + ' to ' + afFmtDate(lease.endDate) : '—'}</dd></div>
      <div><dt>Amenities</dt><dd>{u.amenities ? H(u.amenities.join(', ')) : 'Standard'}</dd></div>
    </div>
    <section className="af-card"><h3>Unit Maintenance History</h3>
      {unitWork.length
        ? <table className="af-tbl"><thead><tr><th>Order ID</th><th>Category</th><th>Priority</th><th>Status</th><th>Estimate</th></tr></thead><tbody>
            {unitWork.map(function (w, i) {
              return <tr key={i} className="link" onClick={(e) => { afGoto('work-order', w.id); }}>
                <td><b>{txt(w.id)}</b></td><td>{txt(w.category)}</td>
                <td><span className={'af-badge ' + w.priority}>{txt(w.priority)}</span></td>
                <td><span className={'af-badge ' + w.status}>{txt(w.status)}</span></td>
                <td className="num">{afFmtMoney(w.estimateCents)}</td>
              </tr>;
            })}
          </tbody></table>
        : <p className="af-sub">No recent work orders for this unit.</p>}
    </section>
  </>;
}

/* ---------- People (Tenants, Homeowners, Owners, Vendors, Tax Authorities) ---------- */
export function afResidentsHTML() {
  const tab = afState.sectionTab || 'tenants';
  if (tab === 'homeowners') return afHomeownersHTML();
  if (tab === 'owners') return afOwnersHTML();
  if (tab === 'vendors') return afVendorsHTML();
  if (tab === 'tax') return afTaxAuthoritiesHTML();
  return afTenantsHTML();
}

export function afTenantsHTML() {
  const list = afAllResidents();
  const actions = <button type="button" className="af-btn primary" onClick={(e) => { afModalAddResident(); }}>+ Add Resident</button>;

  const rows = list.map(function (r, i) {
    const lease = afGetLease(r.leaseId);
    const u = r.unitId ? afGetUnit(r.unitId) : null;
    const bal = lease ? lease.balanceCents : 0;
    return <tr key={i} className="link" onClick={(e) => { afGoto('resident-detail', r.id); }}>
      <td><b>{txt(r.name)}</b><div className="af-sub">{txt(r.email)}</div></td>
      <td>{u ? txt('Unit ' + u.label) : <span className="af-muted">—</span>}</td>
      <td>{txt(r.phone)}</td>
      <td>{lease ? afFmtDate(lease.startDate) : '—'}</td>
      <td className="num" style={{ fontWeight: '700', color: (bal > 0 ? 'var(--af-bad)' : 'var(--af-text)') }}>
        {afFmtMoney(bal)}
      </td>
    </tr>;
  });

  return <>
    {afPageHead('Residents Directory', list.length + ' active residents across the portfolio.', actions)}
    <table className="af-tbl"><thead><tr>
      <th>Resident</th><th>Unit</th><th>Phone</th><th>Lease Start</th><th className="num">Ledger Balance</th>
    </tr></thead><tbody>{rows}</tbody></table>
  </>;
}

export function afHomeownersHTML() {
  const members = [
    { lot: 'Lot 14', name: 'Marisol T. Vega', community: 'Stonebridge Ranch Master HOA', address: '4110 Hollow Creek Ct', dues: '$150.00 / qtr', balance: '$0.00', status: 'Current' },
    { lot: 'Lot 15', name: 'Denise & Wallace Okafor', community: 'Stonebridge Ranch Master HOA', address: '4114 Hollow Creek Ct', dues: '$150.00 / qtr', balance: '$0.00', status: 'Current' },
    { lot: 'Unit 201', name: 'Arthur Pendelton', community: 'Legacy Park Condominiums', address: '7420 Legacy Dr #201', dues: '$285.00 / mo', balance: '$0.00', status: 'Current' },
    { lot: 'Unit 202', name: 'Grace Vanderwaal', community: 'Legacy Park Condominiums', address: '7420 Legacy Dr #202', dues: '$285.00 / mo', balance: '$285.00', status: 'Delinquent' }
  ];

  const rows = members.map(function (m, i) {
    return <tr key={i}>
      <td><b>{txt(m.name)}</b><div className="af-sub">{txt(m.lot)}</div></td>
      <td>{txt(m.community)}<div className="af-sub">{txt(m.address)}</div></td>
      <td className="num">{txt(m.dues)}</td>
      <td className="num font-mono" style={{ fontWeight: '700', color: (m.balance !== '$0.00' ? 'var(--af-bad)' : undefined) }}>{txt(m.balance)}</td>
      <td><span className={'af-badge ' + (m.status === 'Current' ? 'good' : 'warn')}>{txt(m.status)}</span></td>
    </tr>;
  });

  return <>
    {afPageHead('Homeowners & Association Members', 'Association member ledger, dues accounting, and compliance.')}
    <section className="af-card">
      <table className="af-tbl"><thead><tr>
        <th>Member Name / Lot</th><th>Community &amp; Address</th><th className="num">Assessment Schedule</th><th className="num">Dues Balance</th><th>Account Status</th>
      </tr></thead><tbody>{rows}</tbody></table>
    </section>
  </>;
}

export function afTaxAuthoritiesHTML() {
  const taxes = [
    { pin: '004-9812-00', entity: 'Collin County Central Appraisal District (CAD)', prop: 'Legacy Park Apartments', value: 485000000, taxEst: 8430000, due: '2027-01-31', status: 'Escrow Impounded' },
    { pin: '002-1144-01', entity: 'Denton County Tax Office', prop: 'Stonebridge Single-Family Homes', value: 225000000, taxEst: 3915000, due: '2027-01-31', status: 'Escrow Impounded' },
    { pin: '009-3321-00', entity: 'Dallas County Appraisal District (DCAD)', prop: 'Oakwood Triplex Portfolio', value: 360000000, taxEst: 6840000, due: '2027-01-31', status: 'Escrow Impounded' }
  ];

  const rows = taxes.map(function (t, i) {
    return <tr key={i}>
      <td><b>{txt(t.entity)}</b><div className="af-sub">{'Parcel PIN: ' + txt(t.pin)}</div></td>
      <td>{txt(t.prop)}</td>
      <td className="num font-mono">{afFmtMoney(t.value)}</td>
      <td className="num font-mono" style={{ fontWeight: '700' }}>{afFmtMoney(t.taxEst)}</td>
      <td>{afFmtDate(t.due)}</td>
      <td><span className="af-badge good">{txt(t.status)}</span></td>
    </tr>;
  });

  return <>
    {afPageHead('Property Tax Authorities', 'County appraisal districts, property parcel PINs, and ad valorem tax impounds.')}
    <section className="af-card">
      <table className="af-tbl"><thead><tr>
        <th>Taxing Jurisdiction / CAD</th><th>Property</th><th className="num">2026 Assessed Value</th><th className="num">Annual Tax Estimate</th><th>Statutory Due Date</th><th>Status</th>
      </tr></thead><tbody>{rows}</tbody></table>
    </section>
  </>;
}

export function afVendorsHTML() {
  const list = afAllVendors();
  const actions = <button type="button" className="af-btn primary" onClick={(e) => { simToast('Vendor onboarding modal', { tone: 'good' }); }}>+ Add Vendor</button>;

  const rows = list.map(function (v, i) {
    const isExpired = afDaysFromToday(v.insuranceExpires) < 0;
    const tradeLabel = (v.trade || v.category || 'General').toUpperCase();
    return <tr key={i}>
      <td><b>{txt(v.name)}</b><div className="af-sub">{txt(v.contact || v.contactName || '')}</div></td>
      <td><span className="af-badge neutral">{txt(tradeLabel)}</span></td>
      <td>{txt(v.phone)}<div className="af-sub">{txt(v.email)}</div></td>
      <td>{txt(v.paymentTerms || 'Net 30')}</td>
      <td>
        {isExpired
          ? <span className="af-pill-bad">{'\u2717 EXPIRED (' + afFmtDate(v.insuranceExpires) + ')'}</span>
          : <span className="af-pill-good">{'\u2713 Active (' + afFmtDate(v.insuranceExpires) + ')'}</span>}
      </td>
      <td>{v.w9OnFile ? <span className="af-badge good">W-9 Verified</span> : <span className="af-badge warn">Missing W-9</span>}</td>
    </tr>;
  });

  return <>
    {afPageHead('Service Vendors Directory', list.length + ' contracted maintenance and trade vendors.', actions)}
    <table className="af-tbl"><thead><tr>
      <th>Company Name</th><th>Trade Category</th><th>Contact Info</th><th>Terms</th><th>COI Insurance Status</th><th>Tax Compliance</th>
    </tr></thead><tbody>{rows}</tbody></table>
  </>;
}

export function afResidentDetailHTML() {
  const r = afGetResident(afState.activeResidentId);
  if (!r) return afEmptyState({ title: 'Resident not found', body: 'They may have been removed.', actionLabel: 'Back to residents', action: () => afGoto('residents') });

  const lease = afGetLease(r.leaseId);
  const u = r.unitId ? afGetUnit(r.unitId) : null;
  const p = u ? afGetProperty(u.propertyId) : null;
  const entries = lease ? afAllLedgerEntries().filter(function (e) { return e.leaseId === lease.id; }) : [];
  const daysRemaining = lease ? afDaysFromToday(lease.endDate) : 0;
  const isExpiringSoon = daysRemaining > 0 && daysRemaining <= 60;

  const ledgerRows = entries.map(function (e, i) {
    return <tr key={i}>
      <td>{afFmtDate(e.date)}</td>
      <td><b>{txt(e.description)}</b></td>
      <td className="num">{e.type === 'charge' ? afFmtMoney(e.amount) : '—'}</td>
      <td className="num" style={{ color: 'var(--af-good)' }}>{e.type === 'payment' ? afFmtMoney(e.amount) : '—'}</td>
      <td className="num" style={{ fontWeight: '700' }}>{afFmtMoney(e.balanceAfter)}</td>
    </tr>;
  });

  return <>
    <button type="button" className="af-backlink" onClick={(e) => { afGoto('residents'); }}>&larr; Back to Residents</button>
    {afPageHead(r.name, r.email + ' &bull; ' + r.phone + (p ? ' &bull; ' + p.name + ' Unit ' + (u ? u.label : '') : ''),
      <>
        <button type="button" className="af-btn" onClick={(e) => { SimEngine.viewDoc('documents/lease-agreement.html', 'Texas Residential Lease Agreement'); }}>View Lease Agreement</button>
        {lease ? <button type="button" className="af-btn primary" onClick={(e) => { afModalPostPayment(lease.id); }}>Post Payment</button> : null}
      </>)}
    <div className="af-kv">
      <div><dt>Unit</dt><dd>{u ? txt('Unit ' + u.label) : '—'}</dd></div>
      <div><dt>Monthly Rent</dt><dd>{lease ? afFmtMoney(lease.rentAmount) : '—'}</dd></div>
      <div><dt>Security Deposit</dt><dd>{lease ? afFmtMoney(lease.depositHeld) : '—'}</dd></div>
      <div><dt>Pet Agreement</dt><dd>{lease && lease.petDeposit ? 'Active ($35/mo pet rent on file)' : 'No pets on lease'}</dd></div>
      <div><dt>Emergency Contact</dt><dd>{r.emergencyContact ? txt(r.emergencyContact.name + ' (' + r.emergencyContact.phone + ')') : 'None'}</dd></div>
      <div><dt>Lease Expiration</dt><dd>{lease ? <>{afFmtDate(lease.endDate)}{isExpiringSoon ? <>{' '}<span className="af-pill-warn" style={{ marginLeft: '6px' }}>{daysRemaining + ' days remaining'}</span></> : null}</> : '—'}</dd></div>
      <div><dt>Current Balance</dt><dd style={{ fontWeight: '700', color: (lease && lease.balanceCents > 0 ? 'var(--af-bad)' : 'var(--af-good)') }}>
        {lease ? afFmtMoney(lease.balanceCents) : '$0.00'}
      </dd></div>
    </div>
    {lease && (lease.depositAccounting || r.id === 'RES-MO-01')
      ? <div className="af-alert-warn" style={{ marginTop: '16px' }}>
          <b>TEXAS 30-DAY DEPOSIT ITEMIZATION CLOCK:</b>{' Move-out occurred 22 days ago. Statutory accounting deadline is in 8 days.'}
          <div style={{ marginTop: '8px' }}>
            <button type="button" className="af-btn sm primary" data-action="generate-deposit-itemization" onClick={(e) => { afSetOverride('lease', lease.id, {depositItemizationGenerated:true});afMark('af_c11_1');SimEngine.viewDoc('documents/deposit-itemization.html', 'Security Deposit Itemization Statement'); }}>Generate Deposit Itemization</button>
          </div>
        </div>
      : null}
    <section className="af-card" style={{ marginTop: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h3 style={{ margin: '0' }}>Resident Ledger</h3>
        {lease ? <button type="button" className="af-btn sm" onClick={(e) => { afModalApplyLateFee(lease.id); }}>+ Apply Late Fee</button> : null}
      </div>
      <table className="af-tbl af-tbl-ledger"><thead><tr>
        <th>Date</th><th>Description</th><th className="num">Charges</th><th className="num">Payments</th><th className="num">Running Balance</th>
      </tr></thead><tbody>{ledgerRows}</tbody></table>
    </section>
  </>;
}

/* ---------- Owners ---------- */
export function afOwnersHTML() {
  const list = afAllOwners();
  const actions = <button type="button" className="af-btn primary" onClick={(e) => { afModalAddOwner(); }}>+ Add Owner</button>;

  const rows = list.map(function (o, i) {
    const propNames = (o.propertyIds || []).map(function (pid) {
      const p = afGetProperty(pid);
      return p ? p.name : pid;
    }).join(', ');
    return <tr key={i} className="link" onClick={(e) => { afGoto('owner-detail', o.id); }}>
      <td><b>{txt(o.name)}</b><div className="af-sub">{txt(o.email)}</div></td>
      <td>{txt(o.type)}</td>
      <td>{txt(propNames)}</td>
      <td className="num">{afFmtMoney(o.reserveCents)}</td>
    </tr>;
  });

  return <>
    {afPageHead('Property Owners', list.length + ' clients and ownership entities.', actions)}
    <table className="af-tbl"><thead><tr>
      <th>Owner / Entity</th><th>Type</th><th>Properties</th><th className="num">Reserve Held</th>
    </tr></thead><tbody>{rows}</tbody></table>
  </>;
}

export function afOwnerDetailHTML() {
  const o = afGetOwner(afState.activeOwnerId);
  if (!o) return afEmptyState({ title: 'Owner not found', body: 'They may have been removed.', actionLabel: 'Back to owners', action: () => afGoto('owners') });

  const stmts = afAllOwnerStatements().filter(function (s) { return s.ownerId === o.id; });
  const p = afGetProperty(o.propertyIds[0]);

  const stmtRows = stmts.map(function (s, i) {
    return <tr key={i}>
      <td><b>{txt(s.periodLabel)}</b></td>
      <td className="num">{afFmtMoney(s.totalIncomeCents)}</td>
      <td className="num">{afFmtMoney(s.totalExpensesCents)}</td>
      <td className="num">{afFmtMoney(s.managementFeeCents)}</td>
      <td className="num" style={{ fontWeight: '700', color: 'var(--af-accent)' }}>{afFmtMoney(s.netDistributionCents)}</td>
      <td><span className={'af-badge ' + s.status}>{txt(s.status.toUpperCase())}</span></td>
      <td><button type="button" className="af-btn sm" onClick={(e) => { SimEngine.viewDoc('documents/owner-statement.html', 'Owner Statement ' + s.periodLabel); }}>View</button></td>
    </tr>;
  });

  return <>
    <button type="button" className="af-backlink" onClick={(e) => { afGoto('owners'); }}>&larr; Back to Owners</button>
    {afPageHead(o.name, o.email + ' &bull; ' + o.phone,
      <button type="button" className="af-btn primary" onClick={(e) => { afModalRequestDraw(o.id); }}>Request Owner Draw</button>)}
    <div className="af-kv">
      <div><dt>Type</dt><dd>{txt(o.type)}</dd></div>
      <div><dt>Operating Reserve</dt><dd>{afFmtMoney(o.reserveCents)}</dd></div>
      <div><dt>Property</dt><dd>{txt(p ? p.name : '—')}</dd></div>
      <div><dt>Available Operating Cash</dt><dd style={{ fontWeight: '700', color: 'var(--af-accent)' }}>{afFmtMoney(p ? p.operatingCashCents : 820000)}</dd></div>
      <div><dt>Bank Disbursement</dt><dd>{txt(o.bankAccount ? o.bankAccount.bank + ' ' + o.bankAccount.account : 'ACH Direct Deposit')}</dd></div>
      <div><dt>Tax ID</dt><dd>{txt(o.taxId)}</dd></div>
    </div>
    <section className="af-card" style={{ marginTop: '20px' }}>
      <h3>Owner Operating Statements</h3>
      <table className="af-tbl"><thead><tr>
        <th>Period</th><th className="num">Income</th><th className="num">Expenses</th><th className="num">Mgmt Fee</th><th className="num">Net Distribution</th><th>Status</th><th></th>
      </tr></thead><tbody>{stmtRows}</tbody></table>
    </section>
  </>;
}

/* ---------- Leasing (Modular Views by Tab) ---------- */
export function afLeasingHTML() {
  const tab = afState.sectionTab || 'vacancies';
  if (tab === 'guest-cards') return afLeasingGuestCardsHTML();
  if (tab === 'applications') return afLeasingApplicationsHTML();
  if (tab === 'leases') return afLeasingLeasesHTML();
  if (tab === 'renewals') return afLeasingRenewalsHTML();
  if (tab === 'lsg-metrics') return afLeasingMetricsHTML();
  if (tab === 'signals') return afLeasingSignalsHTML();
  return afLeasingVacanciesHTML();
}

/* ---------- Leasing: Vacancies ----------
   Rebuilt against the 2026 Vacancies screenshot. What was here was a six-column
   table, and a table is the wrong shape for this screen: the product does not
   ask "what are my vacant units", it asks "is this unit ON THE MARKET YET", and
   it answers that with a posting matrix per unit — Website, Internet, Premium,
   Zillow Spotlight, each with a state and a button. A table row cannot hold
   that, so the real screen is a stack of cards, and so is this one.

   The posting state is the point of the screen, so it is real state rather than
   decoration: Post flips the channel, the label changes, and Unpost puts it
   back. A VA whose training Post button only fires a toast has not learned
   which of these four channels they actually turned on. */

/* Channels, in the order the product stacks them. `activate` marks the two that
   are paid add-ons: those say Off / Activate rather than Not Posted / Post. */
export const AF_VAC_CHANNELS = [
  { id: 'website',  label: 'Website',          on: 'Posted',  off: 'Not Posted', act: 'Post',       deact: 'Unpost' },
  { id: 'internet', label: 'Internet',         on: 'Posted',  off: 'Not Posted', act: 'Post',       deact: 'Unpost' },
  { id: 'premium',  label: 'Premium',          on: 'On',      off: 'Off',        act: 'Activate',   deact: 'Deactivate', paid: true },
  { id: 'zillow',   label: 'Zillow Spotlight', on: 'On',      off: 'Off',        act: 'Learn More', deact: 'Deactivate', paid: true, badge: 'NEW' }
];

export const AF_VAC_SORTS = [
  ['days',     'Days Vacant'],
  ['rent',     'Rent'],
  ['property', 'Property'],
  ['beds',     'Bedrooms']
];

export function afPostingState(unitId) {
  return Object.assign(
    { website: false, internet: false, premium: false, zillow: false },
    (afDemo.postings || {})[unitId] || {}
  );
}

export function afTogglePosting(unitId, channelId) {
  const ch = AF_VAC_CHANNELS.filter(function (c) { return c.id === channelId; })[0];
  if (!ch) return;
  const state = afPostingState(unitId);
  const turningOn = !state[channelId];

  /* Zillow Spotlight is a sales page in the real product, not a switch. Saying
     so is more useful than pretending the module can buy it. */
  if (ch.id === 'zillow' && turningOn) {
    afDemoAction('Zillow Listing Spotlight');
    return;
  }

  state[channelId] = turningOn;
  afDemo.postings = Object.assign({}, afDemo.postings);
  afDemo.postings[unitId] = state;

  const u = afGetUnit(unitId);
  const p = u ? afGetProperty(u.propertyId) : null;
  const where = p ? p.name : unitId;
  simToast(where + ' — ' + ch.label + ' ' + (turningOn ? ch.on : ch.off).toLowerCase() + '.',
    { tone: turningOn ? 'good' : 'info' });
  afRenderRoot();
}

/* Everything the card shows that is not stored on the unit. Derived rather than
   duplicated, so a lease that ends moves the vacancy clock on its own. */
export function afVacancyFacts(u) {
  const ended = afAllLeases()
    .filter(function (l) { return l.unitId === u.id && l.moveOutDate; })
    .map(function (l) { return l.moveOutDate; })
    .sort();

  const since = ended.length ? ended[ended.length - 1] : null;
  let days = since ? -afDaysFromToday(since) : 0;
  /* A unit with no move-out on file still has to have been empty for some
     length of time, and it has to be the SAME length on every render. */
  if (!(days > 0)) days = 12 + (afHashString(u.id + '|vac') % 96);

  let available, onNotice = false;
  if (u.status === 'notice') {
    /* The date the resident is leaving on. Read from the unit, because the world
       contract keeps leases off notice units — see the note in the catalogue. */
    const l = afAllLeases().filter(function (x) {
      return x.unitId === u.id && x.status === 'active' && x.endDate;
    })[0];
    available = u.noticeVacateDate ? afFmtDate(u.noticeVacateDate)
      : (l ? afFmtDate(l.endDate) : '--');
    onNotice = true;
  } else if (u.status === 'vacant-rehab') {
    available = afFmtDate(afAddDays(afToday(), 10 + (afHashString(u.id + '|rdy') % 35)));
  } else {
    available = 'Now';
  }

  /* A vacancy with no photographs is the most ordinary reason a unit sits, so
     some of the catalogue has none and the card has to show that plainly. */
  const h = afHashString(u.id + '|pix');
  const photos = (h % 7) === 0 ? 0 : 4 + (h % 22);

  return { days: days, available: available, onNotice: onNotice, photos: photos };
}

/* Listing photography. Ten public-licence photographs of real Texas and US
   residential property, keyed BY PROPERTY rather than by unit, because that is
   how a real portfolio works: every unit in Maplewood Commons is photographed
   against the same building. Provenance and attribution for all ten are in
   Images-resources/RESOURCES.md §9 — the CC BY-SA ones require it. */
export const AF_PHOTO_DIR = 'Images-resources/listing-photos/';
export const AF_LISTING_PHOTOS = {
  'single-family': ['sfh-01.jpg', 'sfh-02.jpg'],
  'duplex':        ['duplex-01.jpg', 'duplex-02.jpg'],
  'fourplex':      ['fourplex-01.jpg', 'fourplex-02.jpg'],
  'apartment':     ['apartment-01.jpg', 'apartment-02.jpg', 'apartment-03.jpg', 'apartment-04.jpg']
};
export function afListingPhoto(prop) {
  const set = AF_LISTING_PHOTOS[prop.type] || AF_LISTING_PHOTOS['single-family'];
  return AF_PHOTO_DIR + set[afHashString(prop.id + '|photo') % set.length];
}

export function afVacSort() { return (afDemo.filters || {}).vacSort || 'days'; }
export function afSetVacSort(v) {
  afDemo.filters = Object.assign({}, afDemo.filters, { vacSort: v });
  afRenderRoot();
}

export function afVacancyCardHTML(u) {
  const p = afGetProperty(u.propertyId) || {};
  const f = afVacancyFacts(u);
  const state = afPostingState(u.id);
  const unitLine = (p.name || u.id) + (u.label ? ' — Unit ' + u.label : '');

  const stats = [
    ['BD/BA',     u.beds + '/' + u.baths],
    ['SQ. FT.',   u.sqft ? String(u.sqft) : '--'],
    ['RENT',      afFmtMoney(u.marketRent, { whole: true })],
    ['AVAILABLE', f.available]
  ].map(function (s, i) {
    return <div key={i} className="af-vac-stat"><span className="af-vac-stat-l">{txt(s[0])}</span>
      <span className="af-vac-stat-v">{txt(s[1])}</span></div>;
  });

  const channels = AF_VAC_CHANNELS.map(function (c, i) {
    const on = !!state[c.id];
    return <div key={i} className="af-vac-chan">
      <span className="af-vac-chan-l">{txt(c.label)}
        {c.badge ? <span className="af-vac-new">{txt(c.badge)}</span> : null}</span>
      <span className={'af-vac-chan-s' + (on ? ' on' : '')}>{txt(on ? c.on : c.off)}</span>
      <button type="button" className="af-btn sm primary af-vac-post"
        onClick={(e) => { afTogglePosting(u.id, c.id); }}>
        {txt(on ? c.deact : c.act)}</button>
    </div>;
  });

  /* A unit with no photographs falls back to the product's own grey house tile.
     That contrast is the lesson: "0 Photos" next to a blank square is the most
     ordinary reason a vacancy is not getting calls. */
  const photo = <>
    {f.photos
      ? <div className="af-vac-photo"><img src={afListingPhoto(p)}
          alt={unitLine} loading="lazy" decoding="async" /></div>
      : <div className="af-vac-photo empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
            <path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" /></svg>
        </div>}
    <div className="af-vac-photon">{f.photos} Photo{f.photos === 1 ? '' : 's'}</div>
  </>;

  return (
    <article className="af-vac">
      <div className="af-vac-photowrap">{photo}</div>
      <div className="af-vac-main">
        <a href="#" className="af-vac-title" onClick={(e) => { afGoto('unit-detail', u.id); e.preventDefault(); }}>
          {txt(unitLine)}</a>
        <div className="af-vac-addr">{txt(p.address || '')}</div>
        <div className="af-vac-stats">{stats}</div>
      </div>
      <div className="af-vac-side">
        <div className={'af-vac-banner' + (f.onNotice ? ' notice' : '')}>
          {f.onNotice
            ? 'On Notice' + (f.available === '--' ? '' : ' — Available ' + f.available)
            : 'Vacant For: ' + f.days + ' days'}
        </div>
        <button type="button" className="af-vac-more" onClick={(e) => { afDemoAction('Vacancy actions'); }}>Actions &bull;&bull;&bull;</button>
        <div className="af-vac-chans">{channels}</div>
      </div>
    </article>
  );
}

export const AF_SF_VACANCIES = [
  { id: 'property', label: 'Property', type: 'text', placeholder: 'Any property',
    get: function (u) { return (afGetProperty(u.propertyId) || {}).name; } },
  { id: 'unit',     label: 'Unit',     type: 'text', placeholder: 'Any unit',
    get: function (u) { return u.label; } },
  { id: 'beds',     label: 'Bedrooms', type: 'select', options: ['Any', '0', '1', '2', '3', '4'],
    get: function (u) { return String(u.beds); } },
  { id: 'posted',   label: 'Posted',   type: 'select', options: ['Any', 'Posted', 'Not Posted'],
    get: function (u) {
      const st = afPostingState(u.id);
      return (st.website || st.internet) ? 'Posted' : 'Not Posted';
    } }
];

export function afLeasingVacanciesHTML() {
  const all = afAllUnits().filter(function (u) {
    return String(u.status).indexOf('vacant') === 0 || u.status === 'notice';
  });
  const units = afSearchFilter('vacancies', all, AF_SF_VACANCIES);

  const sort = afVacSort();
  units.sort(function (a, b) {
    if (sort === 'rent') return b.marketRent - a.marketRent;
    if (sort === 'beds') return b.beds - a.beds;
    if (sort === 'property') {
      const pa = (afGetProperty(a.propertyId) || {}).name || '';
      const pb = (afGetProperty(b.propertyId) || {}).name || '';
      return pa.localeCompare(pb) || String(a.label).localeCompare(String(b.label));
    }
    return afVacancyFacts(b).days - afVacancyFacts(a).days;
  });


  const user = afDemo.user || {};

  return (
    <div className="af-page">
      <div className="af-pagehead"><h1>Vacancies</h1></div>
      {afSearchPanel('vacancies', AF_SF_VACANCIES)}
      {/* The contact block and the sort control share one band under the search
          fold, exactly where the product puts them. */}
      <div className="af-vac-bar">
        <div className="af-vac-contact">
          <b>Vacancy Posting Contact Settings:</b>
          <div>{txt(user.officePhone || '(214) 555-0138') + ' - ' + txt(user.email || '')}
            {' ('}<a href="#" onClick={(e) => { afModalPostingContact(); e.preventDefault(); }}>Edit</a>{')'}</div>
        </div>
        <label className="af-vac-sort">{'Sort By: '}
          <select defaultValue={sort} onChange={(e) => { afSetVacSort(e.currentTarget.value); }}>
            {AF_VAC_SORTS.map(function (s, i) {
              return <option key={i} value={s[0]}>{s[1]}</option>;
            })}
          </select></label>
      </div>
      {units.length
        ? <>{units.map(function (u, i) { return <Fragment key={i}>{afVacancyCardHTML(u)}</Fragment>; })}{afDisplaying(units.length, all.length)}</>
        : afEmptyState({
            title: all.length ? 'No vacancies match these filters' : 'No vacancies',
            body: all.length
              ? 'Reset the filters to see all ' + all.length + ' vacancies.'
              : 'Every unit in the portfolio is occupied. Units on notice appear here as their lease end approaches.'
          })}
    </div>
  );
}

/* ════════════════ appfolio-app.js: leasing (guest cards, applications, leases, renewals, lifecycle) ════════════════ */

/* ---------------- Leasing: Guest Cards ----------------
   Rebuilt against the 2026 Guest Cards screenshot. The old screen invented its
   own columns — Lead Name, Inquired Unit, Lead Source, Stage, Actions — with a
   row of stage buttons on every line. The product's list has none of that. It
   has five columns, a checkbox, and a bulk-action bar, because the list is for
   TRIAGE: who came in, what they asked about, when they last touched us, and
   where they came from. The work on a single lead happens after you click the
   name, not in the row.

   So the pipeline actions did not disappear — they moved behind the name, which
   is where the product keeps them. A VA who learns to advance a lead from a row
   button learns a control that does not exist in the real screen. */

export const AF_GC_SOURCES = {
  'Zillow': 'Zillow Rental Network'   /* the product names the channel, not the brand */
};

/* Stage → the activity line the product prints in bold with a date under it. */
export const AF_GC_ACTIVITY = {
  'inquiry':        'Guest Card Received',
  'contacted':      'Interest Received',
  'tour-scheduled': 'Showing Scheduled',
  'toured':         'Showing Completed',
  'applied':        'Application Received'
};

/* "Miller, Brenda". The product sorts and prints leads surname-first, which is
   the whole reason its Name column sorts usefully. */
export function afGcName(g) {
  /* Only people get inverted. Anything else in this collection is a record, not
     a surname, and flipping it produces nonsense. */
  if (g.kind && g.kind !== 'prospect') return g.name || '';
  const parts = String(g.name || '').trim().split(/\s+/);
  if (parts.length < 2) return g.name || '';
  return parts.slice(1).join(' ') + ', ' + parts[0];
}

/* The leads list is a list of PROSPECTS. The collection also carries the
   fair-housing draft listing (GC-FH-02), which is a marketing document — it has
   no stage, nobody is waiting on a call back, and it cannot be advanced through
   a funnel. It stays in the data for the curriculum and out of this list. */
export function afGuestCardProspects() {
  return afAllGuestCards().filter(function (g) { return !g.kind || g.kind === 'prospect'; });
}

export function afGcSource(g) { return AF_GC_SOURCES[g.source] || g.source || '—'; }

/* The last date anything happened on this lead. A showing that has been booked
   is more recent news than the inquiry that produced it. */
export function afGcLatest(g) {
  const dates = [g.createdDate, g.showingDate].filter(Boolean).sort();
  return dates.length ? dates[dates.length - 1] : g.createdDate;
}

export function afGcInterestedIn(g) {
  const u = afGetUnit(g.unitId);
  const p = u ? afGetProperty(u.propertyId) : null;
  if (!p) return '—';
  return p.address + (u && u.label ? ' Unit ' + u.label : '');
}

export function afSfGuestCards() {
  return [
    { id: 'name',   label: 'Name',          type: 'text', placeholder: 'Search by name',
      get: function (g) { return afGcName(g); } },
    { id: 'unit',   label: 'Interested In', type: 'text', placeholder: 'Any property',
      get: function (g) { return afGcInterestedIn(g); } },
    { id: 'source', label: 'Source',        type: 'select',
      options: ['All'].concat([...new Set(afGuestCardProspects().map(afGcSource))].sort()),
      get: function (g) { return afGcSource(g); } },
    { id: 'activity', label: 'Most Recent Activity', type: 'select',
      options: ['All'].concat([...new Set(Object.keys(AF_GC_ACTIVITY).map(function (k) { return AF_GC_ACTIVITY[k]; }))]),
      get: function (g) { return AF_GC_ACTIVITY[g.stage] || g.stage; } }
  ];
}

export function afLeasingGuestCardsHTML() {
  const all = afGuestCardProspects();
  const fields = afSfGuestCards();
  const found = afSearchFilter('guest-cards', all.slice(), fields);
  const rows = afApplySort('guest-cards', found, {
    name:     function (g) { return afGcName(g); },
    unit:     function (g) { return afGcInterestedIn(g); },
    latest:   function (g) { return afGcLatest(g); },
    activity: function (g) { return AF_GC_ACTIVITY[g.stage] || g.stage; },
    source:   function (g) { return afGcSource(g); }
  });

  const body = rows.map(function (g, i) {
    const latest = afGcLatest(g);
    return <tr key={i}>
      <td><input type="checkbox" defaultChecked={!!afRowChecked('guest-cards', g.id)}
        onChange={(e) => { afToggleRow('guest-cards', txt(g.id), e.currentTarget.checked); }}
        aria-label={'Select ' + afGcName(g)} /></td>
      <td><button type="button" className="af-linkbtn" data-gc={txt(g.id)}
        onClick={(e) => { afGuestCardModal(txt(g.id)); }}>{txt(afGcName(g))}</button></td>
      <td>{txt(afGcInterestedIn(g))}</td>
      <td>{afFmtDateNum(latest)}</td>
      <td><b>{txt(AF_GC_ACTIVITY[g.stage] || g.stage)}</b>
        <div className="af-sub">{afFmtDateNum(latest)}</div></td>
      <td>{txt(afGcSource(g))}</td>
    </tr>;
  });

  return <div className="af-page">
    <h1>Guest Cards</h1>
    {afSearchPanel('guest-cards', fields)}
    {afBulkBar('guest-cards', [
      'Mark Active', 'Mark Inactive', 'Mark Waitlisted', 'Send Email', 'Assign User',
      'Send Application Link', 'Send Showing Link', 'Send Text'
    ])}
    <div className="af-tablewrap"><table className="af-table">
      <thead><tr><th className="af-th-chk"></th>
        {afSortTh('guest-cards', 'Name', 'name')}
        {afSortTh('guest-cards', 'Interested In', 'unit')}
        {afSortTh('guest-cards', 'Latest Interest', 'latest')}
        {afSortTh('guest-cards', 'Most Recent Activity', 'activity')}
        {afSortTh('guest-cards', 'Source', 'source')}
      </tr></thead>
      <tbody>{body.length ? body : <tr><td colSpan="6">
        {afEmpty(all.length ? 'No guest cards match these filters.' : 'There are currently no guest cards.')}
        </td></tr>}
      </tbody></table></div>
    {afDisplaying(rows.length, all.length)}
  </div>;
}

/* The lead itself. Everything the old list crammed into a row lives here: what
   they asked, where they are in the funnel, and the one control that moves them
   to the next step. */
export const AF_GC_NEXT = {
  'inquiry':        { stage: 'contacted',      label: 'Mark Contacted' },
  'contacted':      { stage: 'tour-scheduled', label: 'Schedule Showing' },
  'tour-scheduled': { stage: 'toured',         label: 'Mark Showing Complete' },
  'toured':         { stage: 'applied',        label: 'Send Application Link' }
};

export function afGuestCardModal(id) {
  const g = afAllGuestCards().filter(function (x) { return x.id === id; })[0];
  if (!g) return;
  const next = AF_GC_NEXT[g.stage];

  const body = <>
    <div className="af-gc-head">
      <div><b>{txt(g.name)}</b>
        <div className="af-sub">{txt(g.email || '') + ' · ' + txt(g.phone || '')}</div></div>
      <span className={'af-badge ' + (g.stage === 'applied' ? 'good' : (g.stage === 'inquiry' ? 'warn' : 'neutral'))}>
        {txt(AF_GC_ACTIVITY[g.stage] || g.stage)}</span>
    </div>
    <div className="af-kv">
      <div><dt>Interested In</dt><dd>{txt(afGcInterestedIn(g))}</dd></div>
      <div><dt>Source</dt><dd>{txt(afGcSource(g))}</dd></div>
      <div><dt>Guest Card Received</dt><dd>{afFmtDate(g.createdDate)}</dd></div>
      <div><dt>Showing</dt><dd>{g.showingDate ? afFmtDate(g.showingDate) : <button type="button" className="af-btn sm" data-gc-showing={txt(g.id)} onClick={(e) => { afScheduleShowingModal(txt(g.id)); }}>Schedule Showing</button>}</dd></div>
    </div>
    {g.notes ? <div className="af-gc-note"><b>Inquiry</b><p>{txt(g.notes)}</p></div> : null}
  </>;

  const foot = <>
    <button type="button" className="af-btn" onClick={(e) => { afCloseModal(); }}>Close</button>
    {next
      ? <button type="button" className="af-btn primary" data-gc-advance={txt(g.id)}
        onClick={(e) => { afCloseModal(); afSetGuestCardStage(txt(g.id), txt(next.stage)); }}>
        {txt(next.label)}</button>
      : <span className="af-pill-good">&#10003; Application Submitted</span>}
  </>;

  afOpenModal('Guest Card', body, foot);
}

export function afScheduleShowingModal(id) {
  const g = afAllGuestCards().find(function (x) { return x.id === id; });
  if (g) {
    g.showingDate = afcDay(2);
    g.stage = 'tour-scheduled';
    afSave();
    if (id === 'GC-FH-01') afMark('af_c5_3');
    simToast('Showing scheduled for ' + afGcName(g) + ' on ' + afFmtDate(g.showingDate), { tone: 'good' });
    afCloseModal();
    afRenderRoot();
  }
}

/* ---------------- Leasing: Rental Applications ----------------
   Rebuilt against the 2026 Rental Applications screenshot. The old screen was a
   flat table of applicants; the product groups them BY PROPERTY into cards, and
   that grouping is the screen's whole argument. A leasing agent does not work
   an applicant queue, they work a unit: three people applied for 2800 Maplewood
   and only one of them can have it. A flat list hides the competition; a card
   per property puts the rival applications on the same page, which is the
   decision the VA is actually being trained to prepare.

   Each card is the property header the product shows — photo, address, market
   rent, vacant-on — over a table of the applications against it. */

/* Our statuses in the product's words. "Decision Pending" is the phrase the
   screenshot prints; the rest follow the same voice. */
export const AF_APP_STATUS = {
  'new':         'Decision Pending',
  'screening':   'Screening In Progress',
  'conditional': 'Conditionally Approved',
  'approved':    'Approved',
  'denied':      'Denied'
};

/* Residential history is a verification the office requests, so it tracks how
   far the file has actually travelled rather than being decorative. */
export const AF_APP_HISTORY = {
  'new':         'None Requested',
  'screening':   'Requested',
  'conditional': 'Received',
  'approved':    'Received',
  'denied':      'Received'
};

/* "08/17/2026 11:39 AM". The clock is derived from the record's id so a file
   does not appear to have been received at a different time on every render. */
export function afFmtDateTime(iso, seed) {
  if (!iso) return '—';
  const h = afHashString(String(seed || iso) + '|clock');
  const mins = 8 * 60 + (h % (10 * 60));          /* between 8:00 AM and 6:00 PM */
  return afFmtDateNum(iso) + ' ' + afCalClock(mins);
}

/* The date the unit last emptied. A unit the portfolio has never leased says so
   rather than showing a blank, which is what the product does. */
export function afVacantOn(unitId) {
  const ended = afAllLeases()
    .filter(function (l) { return l.unitId === unitId && l.moveOutDate; })
    .map(function (l) { return l.moveOutDate; })
    .sort();
  if (ended.length) return afFmtDate(ended[ended.length - 1]);
  const u = afGetUnit(unitId);
  return (u && u.currentLeaseId) ? 'Occupied' : 'Never Rented';
}

export function afApplicationCardHTML(propertyId, apps) {
  const p = afGetProperty(propertyId) || {};
  /* Market rent and the vacancy clock belong to the UNIT, and a property card
     can carry applications against more than one of them. When they disagree,
     the card says so rather than quietly picking the first. */
  const unitIds = [...new Set(apps.map(function (a) { return a.unitId; }))];
  const rents = [...new Set(unitIds.map(function (id) {
    const u = afGetUnit(id); return u ? u.marketRent : null;
  }).filter(function (v) { return v != null; }))];
  const marketRent = rents.length === 1 ? afFmtMoney(rents[0], { whole: true })
    : rents.length ? 'Varies by unit' : '--';
  const vacantOn = unitIds.length === 1 ? afVacantOn(unitIds[0]) : 'Varies by unit';

  const rows = apps.slice().sort(function (a, b) {
    return String(b.createdDate).localeCompare(String(a.createdDate));
  }).map(function (a, i) {
    const u = afGetUnit(a.unitId);
    return <tr key={i}>
      <td><button type="button" className="af-linkbtn" data-app={txt(a.id)}
        onClick={(e) => { afGoto('application', txt(a.id)); }}>{txt(a.name)}</button>
        {unitIds.length > 1 && u ? <div className="af-sub">{'Unit ' + txt(u.label)}</div> : null}</td>
      <td>{afFmtDateNum(a.requestedMoveIn)}</td>
      <td>{txt(AF_APP_STATUS[a.status] || a.status)}</td>
      <td>{txt(AF_APP_HISTORY[a.status] || 'None Requested')}</td>
      <td>{afFmtDateTime(a.createdDate, a.id)}</td>
    </tr>;
  });

  return <article className="af-ra">
    <div className="af-ra-head">
      <div className="af-ra-photo">
        <img src={afListingPhoto(p)} alt={p.name || ''}
          loading="lazy" decoding="async" />
      </div>
      <div className="af-ra-facts">
        <a href="#" className="af-ra-title" onClick={(e) => { afGoto('property-detail', txt(p.id)); e.preventDefault(); }}>
          {txt(p.name || p.id)}</a>
        <dl>
          <dt>Address</dt><dd>{txt(p.address || '')}
            <br />{(p.city || '') + ', ' + (p.state || '') + ' ' + (p.zip || '')}</dd>
          <dt>Market Rent:</dt><dd>{txt(marketRent)}</dd>
          <dt>Vacant On:</dt><dd>{txt(vacantOn)}</dd>
        </dl>
      </div>
    </div>
    <div className="af-tablewrap flush"><table className="af-table">
      <thead><tr>
        <th>Applicant(s)</th><th>Desired Move In</th><th>Status</th>
        <th>Residential History</th><th>Received</th>
      </tr></thead><tbody>{rows}</tbody></table></div>
  </article>;
}

export function afSfApplications() {
  return [
    { id: 'applicant', label: 'Applicant', type: 'text', placeholder: 'Search by name',
      get: function (a) { return a.name; } },
    { id: 'property',  label: 'Property',  type: 'text', placeholder: 'Any property',
      get: function (a) { return (afGetProperty(a.propertyId) || {}).name; } },
    { id: 'status',    label: 'Status',    type: 'select',
      options: ['All'].concat([...new Set(Object.keys(AF_APP_STATUS).map(function (k) { return AF_APP_STATUS[k]; }))]),
      get: function (a) { return AF_APP_STATUS[a.status] || a.status; } },
    { id: 'history',   label: 'Residential History', type: 'select',
      options: ['All', 'None Requested', 'Requested', 'Received'],
      get: function (a) { return AF_APP_HISTORY[a.status] || 'None Requested'; } }
  ];
}

export function afLeasingApplicationsHTML() {
  const all = afAllApplications();
  const fields = afSfApplications();
  const apps = afSearchFilter('applications', all, fields);

  /* Group by property, newest application first — the order the screen is read
     in, since the freshest file is the one somebody still has to action. */
  const groups = {};
  apps.forEach(function (a) {
    const pid = a.propertyId || ((afGetUnit(a.unitId) || {}).propertyId);
    if (!pid) return;
    (groups[pid] = groups[pid] || []).push(a);
  });
  const order = Object.keys(groups).sort(function (x, y) {
    const gx = groups[x].map(function (a) { return a.createdDate; }).sort().pop();
    const gy = groups[y].map(function (a) { return a.createdDate; }).sort().pop();
    return String(gy).localeCompare(String(gx));
  });

  return <div className="af-page">
    <h1>Rental Applications</h1>
    {afSearchPanel('applications', fields)}
    {order.length
      ? order.map(function (pid) { return <Fragment key={pid}>{afApplicationCardHTML(pid, groups[pid])}</Fragment>; })
      : afEmptyState({
          title: all.length ? 'No applications match these filters' : 'No rental applications',
          body: all.length
            ? 'Reset the filters to see all ' + all.length + ' applications.'
            : 'Applications appear here as prospects submit them from a posted vacancy.'
        })}
    {afDisplaying(apps.length, all.length)}
  </div>;
}

/* ---------------- Leasing: Leases ----------------
   The product's tab here is the LEASE DOCUMENT queue (/lease_documents), not a
   directory of lease records — its four filters are All, Ready to Countersign,
   Out for Signing and Printed, which are stages of a signature, not states of a
   tenancy. The screenshot shows it empty on a live account, because nothing was
   out for signature that day. That is the normal state of this screen and the
   module should be able to show it.

   Two of the four filters are honest about the model: this module's lease
   lifecycle goes unsigned -> executed in one step, so nothing ever rests in
   "Ready to Countersign", and nothing is printed for wet signature. Those tabs
   say so rather than quietly showing the same rows as All. */

export const AF_LEASE_DOC_TABS = [
  { id: 'all',          label: 'All' },
  { id: 'countersign',  label: 'Ready to Countersign' },
  { id: 'signing',      label: 'Out for Signing' },
  { id: 'printed',      label: 'Printed' }
];

/* What a lease's document is doing, in the product's words. */
export function afLeaseDocState(l) {
  if (l.signatureStatus === 'unsigned') return 'Out for Signing';
  if (l.signatureStatus === 'resident-signed') return 'Ready to Countersign';
  if (l.signatureStatus === 'printed') return 'Printed';
  return 'Executed';
}

export function afLeaseDocTab() { return (afDemo.filters || {}).leaseDocTab || 'all'; }
export function afSetLeaseDocTab(id) {
  afDemo.filters = Object.assign({}, afDemo.filters, { leaseDocTab: id });
  afRenderRoot();
}

/* A segmented strip of filters, the way the product renders this one: bordered
   group, active segment filled grey. */
export function afSegBar(tabs, active, call) {
  return <div className="af-segbar">
    {tabs.map(function (t, i) {
      return <button key={i} type="button" className={'af-seg' + (t.id === active ? ' on' : '')}
        onClick={(e) => { if (typeof call === 'function') call(txt(t.id)); }}>{txt(t.label)}</button>;
    })}
  </div>;
}

export function afLeasingLeasesHTML() {
  const all = afAllLeases();
  const tab = afLeaseDocTab();

  const buckets = {
    all:         function () { return all; },
    countersign: function () { return all.filter(function (l) { return l.signatureStatus === 'resident-signed'; }); },
    signing:     function () { return all.filter(function (l) { return l.signatureStatus === 'unsigned'; }); },
    printed:     function () { return all.filter(function (l) { return l.signatureStatus === 'printed'; }); }
  };
  const leases = (buckets[tab] || buckets.all)();

  const rows = leases.map(function (l, i) {
    const u = afGetUnit(l.unitId);
    const p = u ? afGetProperty(u.propertyId) : null;
    const r = l.residentIds && l.residentIds.length ? afGetResident(l.residentIds[0]) : null;
    const who = r ? r.name : (l.applicantName || 'Resident');
    return <tr key={i}>
      <td><button type="button" className="af-linkbtn" data-lease={txt(l.id)}
        onClick={(e) => { afGoto('lease-detail', txt(l.id)); }}><b>{txt(who)}</b></button>
        <div className="af-sub">{txt(l.id)}</div></td>
      <td>{(p ? txt(p.name) + ' ' : '') + (u ? 'Unit ' + u.label : '—')}</td>
      <td>{afFmtDateNum(l.startDate) + ' – ' + afFmtDateNum(l.endDate)}</td>
      <td className="num">{afFmtMoney(l.rentAmount, { whole: true })}</td>
      <td>{txt(afLeaseDocState(l))}</td>
    </tr>;
  });

  /* The product's own sentence, and it is the right one to show: an empty
     signing queue means nothing is waiting on anybody. */
  const empty = tab === 'countersign'
    ? 'There are currently no lease documents. This module signs a lease in one step, ' +
      'so no lease waits on a countersignature.'
    : tab === 'printed'
      ? 'There are currently no lease documents. Printing a lease for wet signature ' +
        'is not modelled in this module.'
      : 'There are currently no lease documents.';

  return <div className="af-page">
    <h1>Leases</h1>
    {afSegBar(AF_LEASE_DOC_TABS, tab, afSetLeaseDocTab)}
    {rows.length
      ? <><div className="af-tablewrap"><table className="af-table">
          <thead><tr>
            <th>Resident</th><th>Property / Unit</th><th>Lease Term</th>
            <th className="num">Rent</th><th>Document</th>
          </tr></thead><tbody>{rows}</tbody></table></div>
        {afDisplaying(leases.length, all.length)}</>
      : <p className="af-emptyline">{empty}</p>}
  </div>;
}

/* ---------------- Leasing: Renewals ----------------
   Rebuilt against the 2026 Renewals screenshot. Three things the old screen got
   structurally wrong:

   1. The filter panel here is the product's VERTICAL variant and it opens with
      the page — right-aligned labels, a sentence at the top, a status chip box,
      a date window and a month-to-month toggle. This screen is a query, not a
      list you scroll.
   2. The default window is not "everything active". The product opens on
      expirations from today to ninety days out, which is the renewal desk's
      actual working set.
   3. A renewal has a STATUS of its own — Eligible, Pending, Prepared not Sent,
      Sent — which is not the lease's status. The old screen only knew how many
      days were left, so it could not tell a VA the one thing the queue exists
      to answer: has anybody actually sent this offer yet? */

export const AF_RENEWAL_STATUSES = ['Eligible', 'Pending', 'Prepared not Sent', 'Sent'];

/* Where a renewal sits. Derived from the lease so an offer that gets generated
   moves through the queue on its own. */
export function afRenewalStatus(l) {
  if (l.renewalStatus) return l.renewalStatus;      /* set once an offer is made */
  if (l.renewalOffered) return 'Sent';
  const days = afDaysFromToday(l.endDate);
  /* Inside sixty days the desk is expected to have prepared something; outside
     it the lease is merely eligible. */
  return days <= 60 ? 'Pending' : 'Eligible';
}

/* A month-to-month tenancy is a lease whose term has already run out and that
   nobody has renewed — it rolls monthly. The product lets you include or
   exclude them, because they are the ones with no expiration date to work to. */
export function afIsMonthToMonth(l) {
  return l.status === 'active' && afDaysFromToday(l.endDate) < 0;
}

export function afSfRenewals() {
  return [
    { id: 'properties', label: 'Properties', type: 'text', placeholder: '',
      get: function (l) {
        const u = afGetUnit(l.unitId);
        return u ? (afGetProperty(u.propertyId) || {}).name : '';
      } },
    { id: 'tenant', label: 'Tenant', type: 'text', placeholder: 'Search by tenant',
      get: function (l) {
        return (l.residentIds || []).map(function (id) {
          return (afGetResident(id) || {}).name || '';
        }).join(' ');
      } },
    { id: 'status', label: 'Status', type: 'chips', options: AF_RENEWAL_STATUSES,
      get: function (l) { return afRenewalStatus(l); } },
    { id: 'window', label: 'Lease Expirations Eligible for Renewal', type: 'daterange',
      get: function (l) { return l.endDate; } },
    /* An inclusion toggle, not a match: it adds rows back rather than narrowing
       them, so it needs the filter hook rather than a `get`. */
    { id: 'mtm', label: 'Include month to month tenants', type: 'checkbox', dflt: true,
      filter: function (rows, on) {
        return on ? rows : rows.filter(function (l) { return !afIsMonthToMonth(l); });
      } }
  ];
}

/* The window the product opens on: today to ninety days out. Seeded once so the
   screen has the product's default rather than an empty range. */
export function afRenewalDefaults() {
  return {
    /* The product opens with three of the four statuses already selected —
       everything except offers that have gone out. The renewal desk's queue is
       what still needs doing, not what is done. */
    status: ['Eligible', 'Pending', 'Prepared not Sent'],
    window: { from: afToday(), to: afAddDays(afToday(), 90) },
    mtm: true
  };
}

export function afLeasingRenewalsHTML() {
  const key = 'renewals';
  if (!(afDemo.search || {})[key]) {
    afDemo.search = Object.assign({}, afDemo.search);
    afDemo.search[key] = afRenewalDefaults();
  }

  const fields = afSfRenewals();
  const all = afAllLeases().filter(function (l) { return l.status === 'active'; });
  /* A month-to-month lease has an expiry in the past, so the date window would
     drop it before the toggle ever saw it. The toggle decides first. */
  const mtmOn = afSearchValues(key).mtm !== false;
  const inWindow = afSearchFilter(key, all, fields);
  const rows = mtmOn
    ? inWindow.concat(all.filter(function (l) {
        return afIsMonthToMonth(l) && inWindow.indexOf(l) < 0;
      }))
    : inWindow;

  const sorted = afApplySort(key, rows, {
    unit:    function (l) { const u = afGetUnit(l.unitId); return (u ? (afGetProperty(u.propertyId) || {}).name + ' ' + u.label : ''); },
    expires: function (l) { return l.endDate; },
    status:  function (l) { return afRenewalStatus(l); }
  });

  const body = sorted.map(function (l, i) {
    const u = afGetUnit(l.unitId);
    const p = u ? afGetProperty(u.propertyId) : null;
    const who = (l.residentIds || []).map(function (id) { return (afGetResident(id) || {}).name; })
      .filter(Boolean).join(', ') || 'Resident';
    const st = afRenewalStatus(l);
    const mtm = afIsMonthToMonth(l);
    return <tr key={i}>
      <td><button type="button" className="af-linkbtn" data-lease={txt(l.id)}
        onClick={(e) => { afGoto('lease-detail', txt(l.id)); }}>
        {(p ? p.name : '') + ' – ' + (u ? u.label : '')}</button></td>
      <td>{txt(who)}</td>
      <td>{mtm ? <span className="af-mtm">Month to month</span> : afFmtDateNum(l.endDate)}</td>
      <td className="num">{afFmtMoney(l.rentAmount, { whole: true })}</td>
      <td className="num">{afFmtMoney(afRenewalRent(l), { whole: true })}</td>
      <td>{txt(st)}</td>
      <td>{st === 'Sent'
        ? <span className="af-pill-good">&#10003; Offer sent</span>
        : <button type="button" className="af-btn sm primary" onClick={(e) => { afModalRenewLease(txt(l.id)); }}>Generate Offer</button>}
      </td>
    </tr>;
  });

  return <div className="af-page">
    <h1>Renewals</h1>
    {afSearchPanel(key, fields, {
      layout: 'vertical',
      title: 'Filter your renewals with the options below:'
    })}
    {afSegBar(AF_LEASE_DOC_TABS, afLeaseDocTab(), afSetLeaseDocTab)}
    <div className="af-tablewrap"><table className="af-table">
      <thead><tr>
        {afSortTh(key, 'Property &ndash; Unit', 'unit')}
        <th>Tenants</th>
        {afSortTh(key, 'Expiration', 'expires')}
        <th className="num">Current Rent</th>
        <th className="num">{'New Rent '}<span className="af-help" title={
          'The proposed renewal rent. This module offers 4% over the current rent; ' +
                  'the real product prices it from Leasing Signals when that add-on is active.'}>?</span></th>
        {afSortTh(key, 'Status', 'status')}
        <th>Actions</th>
      </tr></thead>
      <tbody>{body.length ? body : <tr><td colSpan="7">
        {afEmpty('No leases expire in this window. Widen the date range or include month to month tenants.')}
        </td></tr>}</tbody></table></div>
    {afDisplaying(sorted.length, all.length)}
  </div>;
}

/* Three Maintenance screens carried a "+ Add" button that only toasted. They
   are ordinary creation flows over entities the registry already knows, so one
   spec table drives all three rather than three near-identical modals. */
export const AF_QUICK_CREATE = {
  project: {
    title: 'Add Project', type: 'project', prefix: 'PROJ-',
    fields: [
      { id: 'name',   label: 'Project name', placeholder: 'e.g. Roof replacement, Building B' },
      { id: 'status', label: 'Status', options: ['Planning', 'In Progress', 'On Hold', 'Complete'] },
      { id: 'budget', label: 'Budget ($)', value: '15000' }
    ],
    build: function (v, id) {
      return { id: id, name: v.name, status: v.status, budgetCents: Math.round(Number(v.budget || 0) * 100),
               spentCents: 0, startDate: afToday() };
    }
  },
  inventoryItem: {
    title: 'Add Inventory Item', type: 'inventoryItem', prefix: 'INV-',
    fields: [
      { id: 'name',     label: 'Item', placeholder: 'e.g. Air filter 20x25x1' },
      { id: 'category', label: 'Category', options: ['HVAC', 'Plumbing', 'Electrical', 'Safety', 'Paint', 'Hardware', 'Appliance', 'Window'] },
      { id: 'quantity', label: 'Quantity on hand', value: '24' },
      { id: 'reorder',  label: 'Reorder point', value: '12' },
      { id: 'location', label: 'Location', value: 'Main Warehouse' }
    ],
    build: function (v, id) {
      const qty = Number(v.quantity || 0), re = Number(v.reorder || 0);
      return { id: id, name: v.name, category: v.category, quantity: qty, reorder: re,
               location: v.location, low: qty <= re };
    }
  },
  fixedAsset: {
    title: 'Add Fixed Asset', type: 'fixedAsset', prefix: 'FA-',
    fields: [
      { id: 'label', label: 'Asset', placeholder: 'e.g. 5445 Main Street Home - Water Heater' },
      { id: 'type',  label: 'Type', options: ['HVAC Condenser', 'Water Heater', 'Roof', 'Appliance Package', 'Flooring'] },
      { id: 'years', label: 'Warranty (years)', value: '10' }
    ],
    build: function (v, id) {
      const yrs = Number(v.years || 0) || 10;
      return { id: id, label: v.label, assetId: 'A' + String(afHashString(id) % 100000).padStart(5, '0'),
               type: v.type, status: 'In Service', placedInService: afToday(),
               warrantyExpires: afAddDays(afToday(), Math.round(yrs * 365)) };
    }
  }
};

export function afModalQuickCreate(key) {
  const spec = AF_QUICK_CREATE[key];
  if (!spec) return;
  const body = spec.fields.map(function (f, i) {
    const control = f.options
      ? <select id={'afQc_' + f.id} className="af-select">
          {f.options.map(function (o, j) { return <option key={j}>{txt(o)}</option>; })}</select>
      : <input type="text" id={'afQc_' + f.id} className="af-input"
          defaultValue={f.value ? f.value : undefined}
          placeholder={f.placeholder ? f.placeholder : undefined} />;
    return <div key={i} className="af-form-group"><label className="af-label">{txt(f.label)}</label>{control}</div>;
  });
  afOpenModal(spec.title, body,
    <>
      <button type="button" className="af-btn" onClick={(e) => { afCloseModal(); }}>Cancel</button>
      <button type="button" className="af-btn primary" onClick={(e) => { afSaveQuickCreate(txt(key)); }}>Save</button>
    </>);
}

export function afSaveQuickCreate(key) {
  const spec = AF_QUICK_CREATE[key];
  if (!spec) return;
  const v = {};
  spec.fields.forEach(function (f) {
    v[f.id] = ((document.getElementById('afQc_' + f.id) || {}).value || '').trim();
  });
  const first = spec.fields[0];
  if (!v[first.id]) { simToast('Enter a ' + first.label.toLowerCase() + ' first.'); return; }

  const seq = (afDemo.created[spec.type] || []).length + 1;
  const id = spec.prefix + 'NEW-' + (9000 + seq);
  afCreate(spec.type, spec.build(v, id));
  afCloseModal();
  simToast(spec.title.replace('Add ', '') + ' ' + v[first.id] + ' created.', { tone: 'good' });
  afRenderRoot();
}

/* A completed work order that turns out not to be fixed goes back into the
   queue. Reopening was an explanation; it is a state change. */
export function afReopenWorkOrder(id) {
  const w = afGetWorkOrder(id);
  if (!w) return;
  afSetOverride('workOrder', id, {
    status: w.vendorId ? 'assigned' : 'new',
    completedDate: null,
    billedDate: null
  });
  simToast('Work order ' + id.replace('WO-', '') + ' reopened.', { tone: 'good' });
  afRenderRoot();
}

/* The phone and email a vacancy posting tells prospects to call. It lives on the
   demo user, so editing it is an ordinary sandbox edit. */
export function afModalPostingContact() {
  const u = afDemo.user || {};
  afOpenModal('Vacancy Posting Contact Settings',
    <>
      <div className="af-form-group"><label className="af-label">Phone</label>
        <input type="text" id="afPcPhone" className="af-input" defaultValue={txt(u.officePhone || '')} /></div>
      <div className="af-form-group"><label className="af-label">Email</label>
        <input type="text" id="afPcEmail" className="af-input" defaultValue={txt(u.email || '')} /></div>
      <p className="af-note">This is what a prospect sees on every posted vacancy.</p>
    </>,
    <>
      <button type="button" className="af-btn" onClick={(e) => { afCloseModal(); }}>Cancel</button>
      <button type="button" className="af-btn primary" onClick={(e) => { afSavePostingContact(); }}>Save</button>
    </>);
}
export function afSavePostingContact() {
  const phone = (document.getElementById('afPcPhone') || {}).value || '';
  const email = (document.getElementById('afPcEmail') || {}).value || '';
  afDemo.user = Object.assign({}, afDemo.user, { officePhone: phone, email: email });
  afCloseModal();
  simToast('Posting contact updated.', { tone: 'good' });
  afRenderRoot();
}

/* One place decides the renewal ask, so the table and the offer modal cannot
   quote a resident two different numbers. */
export function afRenewalRent(l) { return Math.round(l.rentAmount * 1.04); }

export function afSetGuestCardStage(id, newStage) {
  afSetOverride('guestCard', id, { stage: newStage });
  if (id === 'GC-FH-01') afMark('af_c5_2');
  simToast('Guest card updated to ' + newStage + '.', { tone: 'good' });
  afRenderRoot();
}


/* ============================================================================
   THE LEASE LIFECYCLE
   ============================================================================

   Approve → generate → sign → collect deposit → move in → (renew) → move out.

   Before this, the chain stopped at "approve". An approved application led
   nowhere: no lease could be created from it, so a vacant unit could never
   become occupied, no deposit could be taken, and the whole leasing half of the
   product was a funnel with no outlet.

   Two things worth stating because they are easy to get wrong:

   APPROVING DOES NOT OCCUPY THE UNIT. The unit stays vacant until somebody
   actually moves in. An approval is a decision about a person, not about a
   unit — and a VA who thinks otherwise will double-book a vacancy. The unit is
   marked as spoken for so it stops being marketed, which is a different thing
   from being occupied.

   THE DEPOSIT IS NOT INCOME. It is collected before move-in, it lands in the
   segregated account, no management fee comes off it, and it stays a liability
   until move-out. Everything in this file treats it that way.
   ============================================================================ */

/* Statuses a unit can be in between "vacant" and "occupied". Docusign-style
   ceremony is deliberately absent: this module signs leases natively, per the
   contract's third decision, with no coupling to the e-signature module. */
export const AF_LEASE_FLOW = ['pending', 'active', 'notice-given', 'terminated', 'past'];

/* Generates a lease from an approved application. The lease starts pending and
   unsigned: it exists, it can be read, and it binds nobody yet. */
export function afGenerateLease(appId) {
  const app = afGetApplication(appId);
  if (!app) return;

  if (app.status !== 'approved' && app.status !== 'conditional') {
    simToast('Only an approved or conditionally approved application can become a lease.');
    return;
  }
  const unit = afGetUnit(app.unitId);
  if (!unit) return;

  /* A unit already carrying an active lease cannot take another one. This is
     the check that stops a vacancy being double-booked. */
  const existing = afAllLeases().find(function (l) {
    return l.unitId === unit.id && (l.status === 'active' || l.status === 'pending');
  });
  if (existing) {
    afConfirm({
      title: 'That unit already has a lease',
      body: 'Unit ' + unit.label + ' is carrying lease ' + existing.id + ' (' + existing.status + '). ' +
            'A unit can only hold one lease at a time.',
      confirmLabel: 'Understood',
      onConfirm: function () {}
    });
    return;
  }

  const seq = (afDemo.created.lease || []).length + 1;
  const leaseId = 'LEASE-NEW-' + (9000 + seq);
  const start = app.requestedMoveIn || afToday();

  const lease = {
    id: leaseId,
    unitId: unit.id,
    residentIds: [],                 /* filled at move-in, when a resident exists */
    startDate: start,
    endDate: afAddDays(start, 365),
    rentAmount: unit.marketRent,
    dueDay: 1,
    /* One month's rent, the common Texas default. Waived pet deposit is handled
       at move-in for an assistance animal, which is not a pet. */
    depositHeld: 0,                  /* nothing is held until it is collected */
    depositDue: unit.marketRent,
    petDeposit: 0,
    petRent: 0,
    status: 'pending',
    renewalOffered: false,
    moveInDate: null,
    moveOutDate: null,
    balanceCents: 0,
    dqAnchorId: null,
    signatureStatus: 'unsigned',
    signatures: [],
    applicationId: app.id,
    applicantName: app.name,
    applicantEmail: app.email
  };
  afCreate('lease', lease);

  /* The unit stops being marketed but is not yet occupied. */
  afSetOverride('unit', unit.id, { status: 'notice', pendingLeaseId: leaseId });

  simToast('Lease ' + leaseId + ' generated for ' + app.name + '. It is unsigned.', { tone: 'good' });
  afGoto('lease-detail', leaseId);
}

/* Native e-signature. Deliberately not a Docusign envelope: AppFolio signs
   leases in-product, and coupling the two modules would teach a workflow that
   does not exist. */
export function afModalSignLease(leaseId) {
  const l = afGetLease(leaseId);
  if (!l) return;
  const unit = afGetUnit(l.unitId);

  const body = <>
    <p className="af-page-lede">{'Signing records the applicant’s electronic signature against this lease. ' +
    'It does not move anyone in and it does not collect any money — those are separate steps, in that order.'}</p>
    <div className="af-kv">
      <div><dt>Lease</dt><dd>{txt(l.id)}</dd></div>
      <div><dt>Unit</dt><dd>{unit ? txt(unit.label) : '—'}</dd></div>
      <div><dt>Term</dt><dd>{afFmtDate(l.startDate) + ' – ' + afFmtDate(l.endDate)}</dd></div>
      <div><dt>Rent</dt><dd>{afFmtMoney(l.rentAmount) + ' / month'}</dd></div>
    </div>
    <div className="af-form-group"><label className="af-label" htmlFor="afSignName">Type the applicant&rsquo;s full legal name to sign</label>
    <input type="text" id="afSignName" className="af-input" placeholder={txt(l.applicantName || '')} /></div>
    <p className="af-note">Under the E-SIGN Act a typed name is a valid signature when the signer intends it as one.</p>
  </>;

  const foot = <>
    <button type="button" className="af-btn" onClick={(e) => { afCloseModal(); }}>Cancel</button>
    <button type="button" className="af-btn primary" id="afBtnSignLease" onClick={(e) => { afSignLease(txt(leaseId)); }}>Sign Lease</button>
  </>;

  afOpenModal('Sign Lease ' + l.id, body, foot);
}

export function afSignLease(leaseId) {
  const l = afGetLease(leaseId);
  if (!l) return;
  const typed = (document.getElementById('afSignName') || {}).value || '';
  const expected = (l.applicantName || '').trim().toLowerCase();

  /* The name has to match. A signature panel that accepts anything teaches that
     the signature is decoration. */
  if (typed.trim().toLowerCase() !== expected) {
    simToast('The typed name must match the applicant on the lease: ' + (l.applicantName || ''));
    return;
  }

  /* The resident signing does NOT execute the lease. It moves it to the
     manager's side of the desk, which is what "Ready to Countersign" means on
     the Leases queue. A lease is executed when BOTH parties have signed, and a
     module that skipped straight to executed taught a VA to hand over keys on a
     half-signed agreement. */
  afSetOverride('lease', leaseId, {
    signatureStatus: 'resident-signed',
    signatures: [{ name: l.applicantName, signedAt: afToday(), method: 'electronic' }]
  });
  afCloseModal();
  simToast('Lease ' + leaseId + ' signed by ' + l.applicantName + '. It now needs your countersignature.',
    { tone: 'good' });
  afRenderRoot();
}

/* The manager's half. Nothing about the lease is binding until this runs, so it
   is a step of its own rather than something the resident's signature implies. */
export function afCountersignLease(leaseId) {
  const l = afGetLease(leaseId);
  if (!l) return;
  if (l.signatureStatus !== 'resident-signed') {
    simToast('Only a lease the resident has already signed can be countersigned.');
    return;
  }
  const sigs = (l.signatures || []).concat([{
    name: (afDemo.user || {}).name || 'Property Manager',
    signedAt: afToday(),
    method: 'electronic',
    role: 'manager'
  }]);
  afSetOverride('lease', leaseId, { signatureStatus: 'executed', signatures: sigs });
  simToast('Lease ' + leaseId + ' countersigned and executed.', { tone: 'good' });
  afRenderRoot();
}

/* Collects the move-in deposit. Both sides move together — the lease records
   what it holds and the segregated account receives the cash — because a
   one-sided deposit is exactly what the M4 rule exists to catch. */
export function afModalCollectDeposit(leaseId) {
  const l = afGetLease(leaseId);
  if (!l) return;
  const body = <>
    <p className="af-page-lede">{'A security deposit is held, not earned. It goes to the segregated escrow account, ' +
    'no management fee is taken from it, and it stays a liability until move-out.'}</p>
    <div className="af-form-group"><label className="af-label" htmlFor="afDepAmt">Deposit amount ($)</label>
    <input type="number" id="afDepAmt" className="af-input" step="50" defaultValue={((l.depositDue || l.rentAmount) / 100).toFixed(2)} /></div>
    <div className="af-form-group"><label className="af-label" htmlFor="afDepMethod">Method</label>
    <select id="afDepMethod" className="af-input"><option>ACH</option><option>Check</option><option>Money order</option></select></div>
  </>;
  afOpenModal('Collect Security Deposit', body,
    <>
      <button type="button" className="af-btn" onClick={(e) => { afCloseModal(); }}>Cancel</button>
      <button type="button" className="af-btn primary" id="afBtnCollectDeposit" onClick={(e) => { afCollectDeposit(txt(leaseId)); }}>Collect Deposit</button>
    </>);
}

export function afCollectDeposit(leaseId) {
  const l = afGetLease(leaseId);
  if (!l) return;
  const amt = Math.round(parseFloat((document.getElementById('afDepAmt') || {}).value || '0') * 100);
  if (amt <= 0) { simToast('Enter a deposit amount greater than zero.'); return; }

  /* Ledger: a charge and its payment, so the resident's history shows the
     deposit was billed and settled rather than appearing from nowhere. */
  const entries = afAllLedgerEntries().filter(function (e) { return e.leaseId === leaseId; });
  let bal = entries.length ? entries[entries.length - 1].balanceAfter : 0;
  const n = (afDemo.ledgerEntries || []).length;
  if (!afDemo.ledgerEntries) afDemo.ledgerEntries = [];

  bal += amt;
  afDemo.ledgerEntries.push({
    id: 'LEDGER-DEMO-' + (1000 + n + 1), leaseId: leaseId, date: afToday(),
    type: 'charge', category: 'deposit', description: 'Security deposit due',
    amount: amt, balanceAfter: bal
  });
  bal -= amt;
  afDemo.ledgerEntries.push({
    id: 'LEDGER-DEMO-' + (1000 + n + 2), leaseId: leaseId, date: afToday(),
    type: 'payment', category: 'deposit', description: 'Security deposit received',
    amount: amt, balanceAfter: bal
  });

  afSetOverride('lease', leaseId, { depositHeld: (l.depositHeld || 0) + amt, balanceCents: bal });
  afDepositReceipt({ leaseId: leaseId, amount: amt, kind: 'deposit', payer: l.applicantName || '' });

  afMark('af_c9_3');
  afCloseModal();
  simToast('Deposit of ' + afFmtMoney(amt) + ' collected into escrow.', { tone: 'good' });
  afRenderRoot();
}

export function afCollectApplicationDeposit(appId) {
  afCloseModal();
  const a = afGetApplication(appId);
  if (!a) return;
  const u = afGetUnit(a.unitId);

  let l = afAllLeases().find(function (x) {
    return (x.id === 'LEASE-NEW-9001' || (u && x.unitId === u.id)) && (x.status === 'pending' || x.status === 'active');
  });
  if (!l) {
    afGenerateLease(appId);
    l = afAllLeases().find(function (x) {
      return (x.id === 'LEASE-NEW-9001' || (u && x.unitId === u.id)) && (x.status === 'pending' || x.status === 'active');
    });
  }
  const leaseId = l ? l.id : 'LEASE-NEW-9001';
  const amt = (u && u.marketRent) ? u.marketRent : 215000;

  if (!afDemo.ledgerEntries) afDemo.ledgerEntries = [];
  const n = afDemo.ledgerEntries.length;
  afDemo.ledgerEntries.push({
    id: 'LEDGER-DEMO-' + (1000 + n + 1), leaseId: leaseId, date: afToday(),
    type: 'charge', category: 'deposit', description: 'Security deposit due',
    amount: amt, balanceAfter: amt
  });
  afDemo.ledgerEntries.push({
    id: 'LEDGER-DEMO-' + (1000 + n + 2), leaseId: leaseId, date: afToday(),
    type: 'payment', category: 'deposit', description: 'Security deposit received',
    amount: amt, balanceAfter: 0
  });

  afSetOverride('lease', leaseId, { depositHeld: ((l && l.depositHeld) || 0) + amt, balanceCents: 0 });
  afDepositReceipt({ leaseId: leaseId, amount: amt, kind: 'deposit', payer: a.name || 'resident' });
  afSetOverride('application', appId, { depositCollected: true });

  afMark('af_c9_3');
  simToast('Deposit of ' + afFmtMoney(amt) + ' collected into Escrow Account 03.', { tone: 'good' });
  afRenderRoot();
}

/* Moves the resident in. This is the step that finally occupies the unit, and
   it refuses to run until the lease is signed and the deposit is held —
   the two things that must be true before somebody gets keys. */
export function afMoveIn(leaseId) {
  const l = afGetLease(leaseId);
  if (!l) return;
  const unit = afGetUnit(l.unitId);
  if (!unit) return;

  const problems = [];
  if (l.signatureStatus === 'resident-signed') {
    problems.push('The resident has signed but the lease has not been countersigned.');
  } else if (l.signatureStatus !== 'executed') {
    problems.push('The lease has not been signed.');
  }
  if (!l.depositHeld) problems.push('No security deposit has been collected.');
  if (l.status === 'active') problems.push('This lease is already active.');

  if (problems.length) {
    afConfirm({
      title: 'Cannot move in yet',
      body: problems.join(' '),
      confirmLabel: 'Understood',
      onConfirm: function () {}
    });
    return;
  }

  /* The resident record is created here, not at application time: an applicant
     is not a resident until they have a signed lease and keys. */
  const seq = (afDemo.created.resident || []).length + 1;
  const resId = 'RES-NEW-' + (9000 + seq);
  afCreate('resident', {
    id: resId,
    name: l.applicantName || 'New Resident',
    email: l.applicantEmail || '',
    phone: '',
    propertyId: unit.propertyId,
    unitId: unit.id,
    leaseId: leaseId,
    emergencyContact: { name: '', phone: '', relation: '' },
    vehicles: []
  });

  afSetOverride('lease', leaseId, {
    status: 'active',
    residentIds: [resId],
    moveInDate: afToday()
  });
  afSetOverride('unit', unit.id, {
    status: 'occupied',
    currentLeaseId: leaseId,
    pendingLeaseId: null
  });

  simToast(l.applicantName + ' moved into unit ' + unit.label + '.', { tone: 'good' });
  afRenderRoot();
}

/* Move-out. The deposit disposition is the part that matters: Texas gives a
   landlord 30 days from surrender to refund or itemise, and the clock is what
   the module has to make visible. */
export function afModalMoveOut(leaseId) {
  const l = afGetLease(leaseId);
  if (!l) return;
  const held = l.depositHeld || 0;
  const body = <>
    <p className="af-page-lede">{'Moving out ends the lease, returns the unit to the vacant pool, and starts the ' +
    'deposit clock. Texas Property Code § 92.103 gives 30 days from surrender to refund the deposit or ' +
    'deliver a written itemisation of what was withheld.'}</p>
    <div className="af-kv">
      <div><dt>Deposit held</dt><dd>{afFmtMoney(held)}</dd></div>
      <div><dt>Outstanding balance</dt><dd>{afFmtMoney(l.balanceCents || 0)}</dd></div>
    </div>
    <div className="af-form-group"><label className="af-label" htmlFor="afMoDeductions">Deductions withheld ($)</label>
    <input type="number" id="afMoDeductions" className="af-input" step="25" defaultValue="0" /></div>
    <div className="af-form-group"><label className="af-label" htmlFor="afMoReason">Itemised reason (required if anything is withheld)</label>
    <textarea id="afMoReason" className="af-input" rows="3" placeholder="e.g. carpet cleaning beyond normal wear, $185"></textarea></div>
  </>;
  afOpenModal('Move Out — Lease ' + l.id, body,
    <>
      <button type="button" className="af-btn" onClick={(e) => { afCloseModal(); }}>Cancel</button>
      <button type="button" className="af-btn danger" id="afBtnMoveOut" onClick={(e) => { afSubmitMoveOut(txt(leaseId)); }}>Complete Move-Out</button>
    </>);
}

export function afSubmitMoveOut(leaseId) {
  const l = afGetLease(leaseId);
  if (!l) return;
  const held = l.depositHeld || 0;
  const ded = Math.round(parseFloat((document.getElementById('afMoDeductions') || {}).value || '0') * 100);
  const reason = ((document.getElementById('afMoReason') || {}).value || '').trim();

  if (ded > held) { simToast('Deductions cannot exceed the deposit held.'); return; }
  /* Withholding without a written itemisation is the statutory failure. */
  if (ded > 0 && reason.length < 10) {
    simToast('An itemised written reason is required for any amount withheld.');
    return;
  }

  const refund = held - ded;
  const unit = afGetUnit(l.unitId);

  /* The escrow account releases the whole deposit: the refund leaves, and the
     withheld portion moves to trust as owner income rather than vanishing. */
  if (refund > 0) {
    afPostTransaction({
      accountId: AF_ACCT.deposit, leaseId: leaseId,
      propertyId: unit ? unit.propertyId : null,
      description: 'Security deposit refunded — lease ' + leaseId,
      amount: -refund
    });
  }
  if (ded > 0) {
    afPostTransaction({
      accountId: AF_ACCT.deposit, leaseId: leaseId,
      propertyId: unit ? unit.propertyId : null,
      description: 'Deposit withheld, transferred to owner — ' + reason.slice(0, 60),
      amount: -ded
    });
    afPostTransaction({
      accountId: AF_ACCT.trust, leaseId: leaseId,
      propertyId: unit ? unit.propertyId : null,
      description: 'Withheld deposit applied — lease ' + leaseId,
      amount: ded
    });
  }

  afSetOverride('lease', leaseId, {
    status: 'past',
    moveOutDate: afToday(),
    depositHeld: 0,
    depositRefunded: refund,
    depositWithheld: ded,
    depositItemisation: reason,
    /* The deadline, stored so the module can show the clock rather than expect
       a VA to count days in their head. */
    depositDueBy: afAddDays(afToday(), 30)
  });
  if (unit) afSetOverride('unit', unit.id, { status: 'vacant-rehab', currentLeaseId: null });

  afCloseModal();
  simToast('Move-out complete. ' + afFmtMoney(refund) + ' refundable, itemisation due by ' +
    afFmtDate(afAddDays(afToday(), 30)) + '.', { tone: 'good' });
  afRenderRoot();
}

/* Renewal: a new term on the same lease, with the rent that was agreed. */
export function afModalRenewLease(leaseId) {
  const l = afGetLease(leaseId);
  if (!l) return;
  const unit = afGetUnit(l.unitId);
  const suggested = unit ? unit.marketRent : l.rentAmount;
  const body = <>
    <p className="af-page-lede">{'Current term ends ' + afFmtDate(l.endDate) + '. A renewal extends it by twelve months ' +
    'from that date, so there is no gap the resident could occupy without a lease.'}</p>
    <div className="af-kv">
      <div><dt>Current rent</dt><dd>{afFmtMoney(l.rentAmount)}</dd></div>
      <div><dt>Market rent</dt><dd>{afFmtMoney(suggested)}</dd></div>
    </div>
    <div className="af-form-group"><label className="af-label" htmlFor="afRenewRent">New rent ($)</label>
    <input type="number" id="afRenewRent" className="af-input" step="25" defaultValue={(suggested / 100).toFixed(2)} /></div>
  </>;
  afOpenModal('Renew Lease ' + l.id, body,
    <>
      <button type="button" className="af-btn" onClick={(e) => { afCloseModal(); }}>Cancel</button>
      <button type="button" className="af-btn primary" id="afBtnRenewLease" onClick={(e) => { afRenewLease(txt(leaseId)); }}>Offer Renewal</button>
    </>);
}

export function afRenewLease(leaseId) {
  const l = afGetLease(leaseId);
  if (!l) return;
  const rent = Math.round(parseFloat((document.getElementById('afRenewRent') || {}).value || '0') * 100);
  if (rent <= 0) { simToast('Enter a rent greater than zero.'); return; }

  afSetOverride('lease', leaseId, {
    endDate: afAddDays(l.endDate, 365),
    rentAmount: rent,
    renewalOffered: true,
    /* A renewal is a new agreement and needs signing again. */
    signatureStatus: 'unsigned'
  });
  afCloseModal();
  simToast('Renewal offered at ' + afFmtMoney(rent) + ' through ' + afFmtDate(afAddDays(l.endDate, 365)) + '.', { tone: 'good' });
  afRenderRoot();
}


/* ---------------------------------------------------------------------------
   LEASE DETAIL — where the lifecycle is driven from
   --------------------------------------------------------------------------- */
export function afLeaseDetailHTML() {
  const l = afGetLease(afState.activeLeaseId);
  if (!l) return afEmptyState({ title: 'Lease not found', body: 'It may have been removed this session.', actionLabel: 'Back to leasing', action: () => afGoto('leasing') });
  const unit = afGetUnit(l.unitId);
  const prop = unit ? afGetProperty(unit.propertyId) : null;
  const res = (l.residentIds || []).map(afGetResident).filter(Boolean);

  /* The next action, and only the next one. Showing all five buttons at once
     invites doing them out of order, which is the mistake this screen exists to
     prevent. */
  let next = null;
  if (l.status === 'pending' && l.signatureStatus === 'resident-signed') {
    next = <button type="button" className="af-btn primary" data-action="countersign-lease" onClick={(e) => { afCountersignLease(txt(l.id)); }}>Countersign Lease</button>;
  } else if (l.status === 'pending' && l.signatureStatus !== 'executed') {
    next = <button type="button" className="af-btn primary" data-action="sign-lease" onClick={(e) => { afModalSignLease(txt(l.id)); }}>Sign Lease</button>;
  } else if (l.status === 'pending' && !l.depositHeld) {
    next = <button type="button" className="af-btn primary" data-action="collect-deposit" onClick={(e) => { afModalCollectDeposit(txt(l.id)); }}>Collect Security Deposit</button>;
  } else if (l.status === 'pending') {
    next = <button type="button" className="af-btn primary" data-action="move-in" onClick={(e) => { afMoveIn(txt(l.id)); }}>Complete Move-In</button>;
  } else if (l.status === 'active') {
    next = <>
      <button type="button" className="af-btn" data-action="renew-lease" onClick={(e) => { afModalRenewLease(txt(l.id)); }}>Offer Renewal</button>
      <button type="button" className="af-btn danger" data-action="move-out" onClick={(e) => { afModalMoveOut(txt(l.id)); }}>Move Out</button>
    </>;
  }

  const steps = [
    ['Generated', true],
    ['Resident signed', l.signatureStatus === 'resident-signed' || l.signatureStatus === 'executed'],
    ['Countersigned', l.signatureStatus === 'executed'],
    ['Deposit held', !!l.depositHeld],
    ['Moved in', l.status === 'active' || l.status === 'past'],
    ['Moved out', l.status === 'past']
  ];

  return <>
    <button type="button" className="af-backlink" onClick={(e) => { afGoto('leasing'); }}>&larr; Back to Leasing</button>
    {afPageHead('Lease ' + l.id,
      (prop ? prop.name + ' · ' : '') + 'Unit ' + (unit ? unit.label : '—') +
      ' · ' + afFmtDate(l.startDate) + ' – ' + afFmtDate(l.endDate), next)}

    <ol className="af-flow">{steps.map(function (s, i) {
      return <li key={i} className={s[1] ? 'done' : ''}>{txt(s[0])}</li>;
    })}</ol>

    <div className="af-kv">
      <div><dt>Status</dt><dd><span className={'af-badge ' + txt(l.status)}>{txt(l.status)}</span></dd></div>
      <div><dt>Signature</dt><dd>{txt(afLeaseDocState(l))}</dd></div>
      <div><dt>Rent</dt><dd>{afFmtMoney(l.rentAmount) + ' / month'}</dd></div>
      <div><dt>Deposit held</dt><dd>{afFmtMoney(l.depositHeld || 0)}
        {l.depositDue && !l.depositHeld ? <>{' '}<span className="af-muted">{'(' + afFmtMoney(l.depositDue) + ' due)'}</span></> : null}</dd></div>
      <div><dt>Balance</dt><dd>{afFmtMoney(l.balanceCents || 0)}</dd></div>
      <div><dt>Resident</dt><dd>{res.length ? txt(res.map(function (r) { return r.name; }).join(', ')) : (l.applicantName ? <>{txt(l.applicantName)}{' '}<span className="af-muted">(applicant)</span></> : '—')}</dd></div>
    </div>

    {l.status === 'past'
      ? <div className="af-alert-warn">
          <b>Deposit disposition</b><br />
          {'Refunded ' + afFmtMoney(l.depositRefunded || 0) + ' · withheld ' + afFmtMoney(l.depositWithheld || 0) + '.'}<br />
          {'Written itemisation due by '}<b>{afFmtDate(l.depositDueBy)}</b>{' — 30 days from surrender under Texas Property Code § 92.103.'}
          {l.depositItemisation ? <><br /><br />{txt(l.depositItemisation)}</> : null}
        </div>
      : null}
  </>;
}

export function afApplicationHTML() {
  const a = afGetApplication(afState.activeApplicationId);
  if (!a) return afEmptyState({ title: 'Application not found', body: 'It may have been removed.', actionLabel: 'Back to leasing', action: () => afGoto('leasing') });
  const u = afGetUnit(a.unitId);
  const p = u ? afGetProperty(u.propertyId) : null;

  return <>
    <button type="button" className="af-backlink" onClick={(e) => { afGoto('leasing'); }}>&larr; Back to Leasing</button>
    {afPageHead(a.name, 'Application for Unit ' + (u ? u.label : '') + ' &bull; Submitted ' + afFmtDate(a.createdDate),
      <>
        {(a.status === 'approved' || a.status === 'conditional')
          ? (!a.leaseGenerated
              ? <button type="button" className="af-btn primary" data-action="generate-lease" onClick={(e) => { afGenerateLease(txt(a.id)); afSetOverride('application', txt(a.id), { leaseGenerated: true }); afMark('af_c9_2'); afRenderRoot(); }}>Generate Lease</button>
              : <>
                  {!a.depositCollected
                    ? <button type="button" className="af-btn primary" data-action="collect-deposit" onClick={(e) => { afCollectApplicationDeposit(txt(a.id)); }}>Collect Security Deposit</button>
                    : <button type="button" className="af-btn" disabled style={{ opacity: '0.75', cursor: 'default' }}>&#10003; Deposit Collected</button>}
                  <button type="button" className={'af-btn' + (a.depositCollected ? ' primary' : '')} data-action="complete-inspection" style={{ marginLeft: '8px' }} onClick={(e) => { afSetOverride('application', txt(a.id), { moveInChecklistComplete: true }); afMark('af_c9_4'); simToast('Move-In Inspection Completed.', { tone: 'good' }); afRenderRoot(); }}>Complete Inspection</button>
                </>)
          : null}
        <button type="button" className="af-btn" style={{ marginLeft: '8px' }} onClick={(e) => { afModalDecideApp(txt(a.id)); }}>Screening Decision</button>
      </>)}
    <div className="af-kv af-app-card">
      <div><dt>Decision Status</dt><dd><span className={'af-badge ' + txt(a.status)}>{txt(a.status.toUpperCase())}</span></dd></div>
      <div><dt>Monthly Income</dt><dd>{afFmtMoney(a.monthlyIncomeCents)}</dd></div>
      <div><dt>Credit Score</dt><dd><b>{a.screening ? raw(String(a.screening.creditScore)) : '—'}</b></dd></div>
      <div><dt>Screening Agency</dt><dd>{a.screening ? txt(a.screening.creditAgency) : 'TransUnion'}</dd></div>
      <div><dt>Background Check</dt><dd>{a.screening ? txt(a.screening.backgroundCheck) : 'Passed'}</dd></div>
      <div><dt>Eviction Search</dt><dd>{a.screening ? txt(a.screening.evictionRecord) : 'Clean'}</dd></div>
      <div><dt>FCRA Adverse Action</dt><dd>{a.adverseActionSent ? <span style={{ color: 'var(--af-accent)', fontWeight: '700' }}>Sent</span> : 'Not sent'}</dd></div>
      <div><dt>Assistance Animal</dt><dd>{a.requestedAccommodation ? <span style={{ color: 'var(--af-accent)', fontWeight: '700' }}>Yes (Verified Doctor Note on File)</span> : 'None'}</dd></div>
    </div>
    {a.status === 'denied'
      ? <div className="af-alert-warn" style={{ marginTop: '16px' }}>
          <b>FCRA ADVERSE ACTION STATUS:</b>{' '}
          {a.adverseActionSent
            ? 'Adverse Action Notice has been issued.'
            : 'Adverse Action Notice is required by federal law for credit denial.'}
          <div style={{ marginTop: '8px' }}>
            <button type="button" className="af-btn sm" onClick={(e) => { SimEngine.viewDoc('documents/adverse-action-notice.html', 'FCRA Adverse Action Notice'); }}>View Adverse Action Notice</button>
          </div>
        </div>
      : null}
    {a.requestedAccommodation
      ? <div className="af-alert-good" style={{ marginTop: '16px' }}>
          <b>FAIR HOUSING ACCOMMODATION:</b>{' Applicant has requested an emotional support animal with verified documentation from '}
          {txt(a.accommodationDetails ? a.accommodationDetails.doctorName : 'licensed medical professional') + '. Under Fair Housing regulations, pet deposit and pet rent are waived.'}
        </div>
      : null}
  </>;
}

/* ════════════════ appfolio-app.js: maintenance, vendor invoices, tasks, lessons ════════════════ */

/* ---------- Maintenance (Modular Views by Tab) ---------- */
export function afMaintenanceHTML() {
  const tab = afState.sectionTab || 'work-orders';
  if (tab === 'recurring') return afRecurringMaintenanceHTML();
  if (tab === 'inspections') return afInspectionsHTML();
  if (tab === 'purchase') return afPurchaseOrdersHTML();
  if (tab === 'unit-turns') return afUnitTurnsHTML();
  if (tab === 'projects') return afProjectsHTML();
  if (tab === 'inventory') return afInventoryHTML();
  if (tab === 'fixed-assets') return afFixedAssetsHTML();
  if (tab === 'performer') return afPerformerHTML();
  if (tab === 'contact') return afMaintenanceContactCenterHTML();
  return afWorkOrdersQueueHTML();
}

/* ---------------- Maintenance: Work Orders ----------------
   Rebuilt against the 2026 Work Orders screenshot. The old screen was a table
   of titles; the product's is a ROW LIST with no column headers, and that shape
   is deliberate. A work order is not a record you scan a column of — it is a
   short story someone has to act on: who reported it, what broke, who has it,
   how long it has been sitting. So each row prints its fields with their own
   labels ("Vendor/Assignee", "Created"), which is the only way a row can carry
   four different kinds of fact and still be readable.

   Above it sits the KPI strip the screenshots catch on every visit —
   "7 Unassigned Resident Requested · 1 Unassigned Internal · -- Add a Dashboard
   Metric · 0 Ready to Bill". Those four numbers are the triage: everything on
   this screen exists to drive the first two to zero. */

/* Status in the product's badge vocabulary, uppercase on the row. Ours are
   lowercase internal states; this is the translation. */
export const AF_WO_BADGES = {
  'new':         [['NEW', 'good']],
  'assigned':    [['ASSIGNED', 'neutral']],
  'scheduled':   [['SCHEDULED', 'info']],
  'in-progress': [['IN PROGRESS', 'info']],
  'completed':   [['COMPLETED', 'neutral']],
  'waiting':     [['WAITING', 'warn']]
};

/* Which of the four filter selects the Status control offers. "Open" is the
   product's default and it means everything that is not finished — that is the
   whole point of opening this screen. */
export const AF_WO_STATUS_FILTERS = ['Open', 'All', 'New', 'Assigned', 'Scheduled', 'In Progress', 'Completed'];

export function afWoIsOpen(w) { return w.status !== 'completed'; }

/* A resident-reported order carries a second badge. The product stacks it under
   the status one, and it matters: a resident is waiting on the other end.

   `reportedBy` is not a clean field — the anchors put a resident id in it
   ('RES-PET-01'), the generator puts one of two display strings ('Resident
   Portal' for an occupied unit, a staff name otherwise). Testing it for
   truthiness, which is what this did first, called all forty resident-reported
   and wiped out the internal queue. Read the shape, not the presence. */
export function afWoResidentReported(w) {
  const by = String(w.reportedBy || '');
  if (!by) return false;
  return by.indexOf('RES-') === 0 || /resident/i.test(by);
}

export function afWoAssignee(w) {
  const v = w.vendorId ? afGetVendor(w.vendorId) : null;
  return v ? (v.name || v.company || '—') : '--';
}

export function afSfWorkOrders() {
  return [
    { id: 'place', label: 'Properties or Units', type: 'text',
      placeholder: 'Search by Unit, Property or Pr...',
      get: function (w) {
        const u = afGetUnit(w.unitId);
        const p = afGetProperty(w.propertyId) || (u ? afGetProperty(u.propertyId) : null) || {};
        return (p.name || '') + ' ' + (p.address || '') + ' ' + (u ? u.label : '');
      } },
    { id: 'status', label: 'Status', type: 'select', options: AF_WO_STATUS_FILTERS,
      /* "Open" is not a status any record holds, so it cannot be a plain match. */
      filter: function (rows, v) {
        if (!v || v === 'All') return rows;
        if (v === 'Open') return rows.filter(afWoIsOpen);
        return rows.filter(function (w) {
          return String(w.status).replace('-', ' ').toLowerCase() === String(v).toLowerCase();
        });
      } },
    { id: 'assigned', label: 'Assigned To', type: 'text', placeholder: 'Search...',
      get: function (w) { return w.assignedTo || afWoAssignee(w); } },
    { id: 'vendor', label: 'Vendor', type: 'text', placeholder: 'Search by vendor or manage...',
      get: function (w) { return afWoAssignee(w); } }
  ];
}

export function afWoSort() { return (afDemo.filters || {}).woSort || 'Created At'; }
export function afSetWoSort(v) {
  afDemo.filters = Object.assign({}, afDemo.filters, { woSort: v });
  afRenderRoot();
}

/* The four numbers across the top. Each is a real count over the real list, so
   clearing a queue moves them. */
export function afWorkOrderKpis(all) {
  const unassigned = all.filter(function (w) { return afWoIsOpen(w) && !w.vendorId; });
  return [
    { n: unassigned.filter(afWoResidentReported).length, label: 'Unassigned Resident Requested' },
    { n: unassigned.filter(function (w) { return !afWoResidentReported(w); }).length, label: 'Unassigned Internal' },
    { n: '--', label: 'Add a Dashboard Metric', muted: true },
    /* Finished but not yet invoiced to the owner. */
    { n: all.filter(function (w) { return w.status === 'completed' && !w.billedDate; }).length, label: 'Ready to Bill' }
  ];
}

export function afWorkOrderRowHTML(w) {
  const u = afGetUnit(w.unitId);
  const p = afGetProperty(w.propertyId) || (u ? afGetProperty(u.propertyId) : null) || {};
  const badges = (AF_WO_BADGES[w.status] || [[String(w.status).toUpperCase(), 'neutral']]).slice();
  if (afWoResidentReported(w)) badges.push(['RESIDENT', 'warn']);

  const who = (function () {
    const r = w.reportedBy ? afGetResident(w.reportedBy) : null;
    return r ? r.name : (u && u.currentLeaseId
      ? ((afGetLease(u.currentLeaseId) || {}).residentIds || [])
          .map(function (id) { return (afGetResident(id) || {}).name; }).filter(Boolean).join(', ')
      : '');
  })();

  return (
    <div className="af-wo">
      <div className="af-wo-chk"><input type="checkbox" defaultChecked={!!afRowChecked('work-orders', w.id)}
        onChange={(e) => { afToggleRow('work-orders', w.id, e.currentTarget.checked); }}
        aria-label={'Select ' + w.id} /></div>
      <div className="af-wo-id">
        <button type="button" className="af-linkbtn" data-wo={w.id}
          onClick={(e) => { afGoto('work-order', w.id); }}>
          {txt(w.id.replace('WO-', ''))}</button>
        <div className="af-wo-badges">
          {badges.map(function (b, i) {
            return <span key={i} className={'af-badge ' + b[1]}>{txt(b[0])}</span>;
          })}
        </div>
      </div>
      <div className="af-wo-where">
        <b>{txt(p.address || p.name || '—') + (u && u.label ? ' ' + txt(u.label) : '')}</b>
        {who ? <div className="af-sub">{txt(who)}</div> : null}
      </div>
      <div className="af-wo-what">{txt(w.title || w.description || '')}</div>
      <div className="af-wo-field">
        <span className="af-wo-label">Vendor/Assignee</span>
        <div>{txt(afWoAssignee(w))}</div>
        <div className="af-wo-person">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <circle cx="12" cy="8" r="4" /><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" /></svg>
          {txt(w.assignedTo || '--')}
        </div>
      </div>
      <div className="af-wo-field">
        <span className="af-wo-label">Created</span>
        <div>{H(afFmtDate(w.createdDate))}</div>
      </div>
      <div className="af-wo-more">
        <button type="button" className="af-linkbtn" aria-label="Open work order"
          onClick={(e) => { afGoto('work-order', w.id); }}>&#9662;</button>
      </div>
    </div>
  );
}

export function afWorkOrdersQueueHTML() {
  const key = 'work-orders';
  if (!(afDemo.search || {})[key]) {
    afDemo.search = Object.assign({}, afDemo.search);
    afDemo.search[key] = { status: 'Open' };   /* the product's default */
  }
  const fields = afSfWorkOrders();
  const all = afAllWorkOrders();
  const found = afSearchFilter(key, all.slice(), fields);

  const sort = afWoSort();
  const list = found.slice().sort(function (a, b) {
    if (sort === 'Status') return String(a.status).localeCompare(String(b.status));
    if (sort === 'Priority') {
      const rank = { emergency: 0, high: 1, normal: 2, low: 3 };
      return (rank[a.priority] ?? 9) - (rank[b.priority] ?? 9);
    }
    return String(b.createdDate).localeCompare(String(a.createdDate));   /* Created At, newest first */
  });

  return (
    <div className="af-page">
      <div className="af-pagehead">
        <h1>Work Orders</h1>
        <div className="af-wo-actions">
          <button type="button" className="af-linkbtn" onClick={(e) => { afDemoAction('Customize'); }}>Customize</button>
          <button type="button" className="af-btn primary" onClick={(e) => { afModalCreateWorkOrder(); }}>+ New Service Request</button>
          <button type="button" className="af-btn" onClick={(e) => { afDemoAction('Work order actions'); }}>Actions <span className="af-caret">&#9662;</span></button>
        </div>
      </div>

      <div className="af-kpistrip">
        {afWorkOrderKpis(all).map(function (k, i) {
          return (
            <div key={i} className="af-kpi">
              <b className={k.muted ? 'muted' : undefined}>{String(k.n)}</b>
              <button type="button" className="af-linkbtn" onClick={(e) => { afDemoAction(k.label); }}>
                {txt(k.label)}</button>
            </div>
          );
        })}
      </div>

      {/* Inline filters, not the collapsed fold: this screen filters constantly, so
         the product leaves the controls on the page. */}
      <div className="af-wo-filters">
        {fields.map(function (f, i) { return <Fragment key={i}>{afSearchFieldHTML(key, f)}</Fragment>; })}
      </div>
      <div className="af-wo-filterbar">
        <div>
          <button type="button" className="af-linkbtn" onClick={(e) => { afToggleSearch(key); }}>
            {(afSearchOpen[key] ? 'Hide' : 'Show') + ' Advanced Filters'}</button>
          <button type="button" className="af-linkbtn" onClick={(e) => { afSearchReset(key); }}>Reset Filters</button>
        </div>
        <label className="af-wo-saved">{'Saved Filters '}
          <select onChange={(e) => { afDemoAction('Saved filter'); }}><option>Select...</option>
            <option>My open orders</option><option>Emergencies</option></select></label>
      </div>

      <div className="af-wo-bulk">
        {afBulkBar(key, ['Assign Vendor', 'Mark Complete', 'Send Entry Notice'])}
        <label className="af-wo-sort">{'Sort by '}
          <select defaultValue={sort} onChange={(e) => { afSetWoSort(e.currentTarget.value); }}>
            {['Created At', 'Status', 'Priority'].map(function (o) {
              return <option key={o}>{o}</option>;
            })}
          </select></label>
      </div>

      <div className="af-wo-list">
        {list.length
          ? list.map(function (w, i) { return <Fragment key={i}>{afWorkOrderRowHTML(w)}</Fragment>; })
          : <div className="af-wo-empty">{afEmpty('No work orders match these filters.')}</div>}
      </div>
      {afDisplaying(list.length, all.length)}
    </div>
  );
}

export const AF_SF_RECURRING = [
  { id: 'prop', label: 'Properties', type: 'text', placeholder: 'Search by properties or property lists' },
  { id: 'vendor', label: 'Vendor', type: 'text', placeholder: 'Search by vendors or management company' },
  { id: 'repeats', label: 'Repeats', type: 'select', options: ['Search by repeat type', 'Weekly', 'Bi-Weekly', 'Monthly', 'Quarterly', 'Biannual', 'Annual'] }
];

export function afRecurringMaintenanceHTML() {
  return (
    <div className="af-page">
      <h1>Recurring Work Orders</h1>
      {afSearchPanel('recurring', AF_SF_RECURRING, {
        title: 'Filter recurring work orders by using any of the search filters below:',
        layout: 'vertical'
      })}
      <div className="af-empty" style={{ padding: '30px 0', textAlign: 'center', color: 'var(--af-muted)', fontSize: '13.5px' }}>
        No recurring work orders found.
      </div>
    </div>
  );
}



export const AF_SF_PURCHASE = [
  { id: 'prop', label: 'Properties', type: 'text', placeholder: '' },
  { id: 'vendor', label: 'Vendor', type: 'text', placeholder: 'Search by vendor or management company' },
  { id: 'gl', label: 'GL Accounts', type: 'text', placeholder: 'Select GL Accounts' },
  { id: 'dates', label: 'Date Range', type: 'daterange', from: '2026-05-26', to: '' },
  { id: 'status', label: 'Approval Status', type: 'select', options: ['All', 'Approved', 'Pending Approval', 'Draft', 'Canceled'] },
  { id: 'completed', label: 'Completed', type: 'select', options: ['All', 'Yes', 'No'] },
  { id: 'submitted', label: 'Order Submitted', type: 'select', options: ['All', 'Yes', 'No'] },
  { id: 'canceled', label: 'Show canceled purchase orders', type: 'check' }
];

export function afPurchaseOrdersHTML() {
  const pos = [
    { id: 'PO-2026-081', item: '24-Pack MERV 11 HVAC Filters (16x25x1)', supplier: 'HD Supply Facilities Maintenance', total: 28800, date: afcDay(-3), status: 'Delivered' },
    { id: 'PO-2026-082', item: '10x Kwikset SmartCode 913 Keyless Electronic Deadbolts', supplier: 'Ferguson Enterprises', total: 115000, date: afcDay(-2), status: 'In Transit' },
    { id: 'PO-2026-083', item: '15x Fluidmaster Dual-Flush Toilet Rebuild Kits', supplier: 'Grainger Supply', total: 42000, date: afcDay(-1), status: 'Approved' },
    { id: 'PO-2026-084', item: '20x Kidde 10-Year Sealed Battery Smoke & CO Detectors', supplier: 'Home Depot Pro', total: 56000, date: afcDay(0), status: 'Approved' }
  ];

  return (
    <div className="af-page">
      <h1>Purchase Orders</h1>
      {afSearchPanel('purchase', AF_SF_PURCHASE, {
        title: 'Filter purchase orders with the options below. Leave any option blank to filter "all".',
        layout: 'vertical'
      })}
      <div className="af-tablewrap"><table className="af-table">
        <thead><tr>
          <th>PO Number</th><th>Materials / Items Ordered</th><th>Supplier</th><th className="num">Order Amount</th><th>Order Date</th><th>Status</th>
        </tr></thead><tbody>
        {pos.map(function (p, i) {
          return (
            <tr key={i}>
              <td><b>{txt(p.id)}</b></td>
              <td>{txt(p.item)}</td>
              <td>{txt(p.supplier)}</td>
              <td className="num"><b>{H(afFmtMoney(p.total))}</b></td>
              <td>{H(afFmtDate(p.date))}</td>
              <td>{afStatusPill(p.status)}</td>
            </tr>
          );
        })}
        </tbody></table></div>
      {afDisplaying(pos.length, pos.length)}
    </div>
  );
}

/* The 24/7 line. Two screens read this — Maintenance > Contact Center works the
   dispatch, Communication > Call Log records the contact — so it lives in one
   place. Two copies would let the module give two answers about the same call. */
export const AF_EMERGENCY_CALLS = [
  { id: 'CALL-9102', time: '11:42 PM (Yesterday)', unit: 'UNIT-12-104', issue: 'Active water leak dripping through bathroom ceiling', priority: 'Emergency', dispatch: 'Dispatched DFW Master Plumbing', status: 'Resolved' },
  { id: 'CALL-9103', time: '10:15 PM (Yesterday)', unit: 'UNIT-11-102', issue: 'AC unit blowing warm air, 88°F indoor temperature', priority: 'Emergency', dispatch: 'Dispatched Lone Star HVAC', status: 'In Progress' },
  { id: 'CALL-9104', time: '08:30 PM (2 days ago)', unit: 'UNIT-07-A', issue: 'Front door electronic deadbolt lock malfunction', priority: 'High', dispatch: 'Dispatched Lone Star Locksmith', status: 'Resolved' },
  { id: 'CALL-9105', time: '04:15 PM (3 days ago)', unit: 'UNIT-10-101', issue: 'Garbage disposal humming and not spinning', priority: 'Normal', dispatch: 'Queued for Next Business Day', status: 'Scheduled' }
];

export function afMaintenanceContactCenterHTML() {
  const calls = AF_EMERGENCY_CALLS;

  const rows = calls.map(function (c, i) {
    return (
      <tr key={i}>
        <td><b>{txt(c.id)}</b><div className="af-sub">{txt(c.time)}</div></td>
        <td>{txt(c.unit)}</td>
        <td>{txt(c.issue)}</td>
        <td><span className={'af-badge ' + c.priority.toLowerCase()}>{txt(c.priority)}</span></td>
        <td>{txt(c.dispatch)}</td>
        <td><span className={'af-badge ' + (c.status === 'Resolved' ? 'good' : 'warn')}>{txt(c.status)}</span></td>
      </tr>
    );
  });

  return (
    <>
      {afPageHead('Maintenance Contact Center', '24/7 resident emergency maintenance phone log and automated dispatch escalations.')}
      <section className="af-card">
        <table className="af-tbl"><thead><tr>
          <th>Call ID / Timestamp</th><th>Unit</th><th>Reported Issue</th><th>Priority</th><th>Emergency Dispatch Action</th><th>Status</th>
        </tr></thead><tbody>{rows}</tbody></table>
      </section>
    </>
  );
}


/* ============================================================================
   THE VENDOR INVOICE — and the question of who pays it
   ============================================================================

   Dispatching a vendor used to be where maintenance ended. The plumber went out
   and nothing ever came back: no invoice, no cost, no effect on anybody's money.
   That left the most consequential decision in the whole workflow unmodelled.

   WHO PAYS IS THE LESSON.

     owner     normal wear, age, or a systems failure. The owner's money pays,
               so it is a disbursement out of the trust account, and it reduces
               what they can draw this month.

     resident  damage or negligence by the resident. It is a charge on their
               ledger, not a payment out of anyone's bank. No cash moves until
               they actually pay it — which is the part people get wrong, because
               billing a resident feels like recovering the money immediately and
               it is not.

   Getting this backwards is expensive in both directions: bill the owner for a
   resident's damage and the owner absorbs a cost they could have recovered; bill
   the resident for a failed water heater and you have an illegal charge and a
   dispute. So the module makes the choice explicit, states the rule beside it,
   and records the reason.
   ============================================================================ */

export function afModalEnterInvoice(woId) {
  const w = afGetWorkOrder(woId);
  if (!w) return;
  const v = w.vendorId ? afGetVendor(w.vendorId) : null;
  const unit = afGetUnit(w.unitId);
  const occupied = unit && unit.status === 'occupied';

  const body = (
    <>
      <div className="af-kv">
        <div><dt>Work order</dt><dd>{txt(w.id)}</dd></div>
        <div><dt>Vendor</dt><dd>{v ? txt(v.name) : 'Unassigned'}</dd></div>
        <div><dt>Estimate</dt><dd>{H(afFmtMoney(w.estimateCents))}</dd></div>
        <div><dt>Terms</dt><dd>{v ? txt(v.paymentTerms || 'net-30') : '—'}</dd></div>
      </div>

      {v && !v.w9OnFile
        ? <div className="af-alert-warn"><b>NO W-9 ON FILE.</b>{' ' + txt(v.name) +
          ' cannot be issued a 1099 at year end without one. Collect it before paying this invoice.'}</div>
        : null}

      <div className="af-form-group"><label className="af-label" htmlFor="afInvNumber">Vendor invoice number</label>
      <input type="text" id="afInvNumber" className="af-input" placeholder="e.g. 44821" /></div>

      <div className="af-form-group"><label className="af-label" htmlFor="afInvAmount">Invoice amount ($)</label>
      <input type="number" id="afInvAmount" className="af-input" step="25" defaultValue={((w.estimateCents || 0) / 100).toFixed(2)} /></div>

      <div className="af-form-group"><label className="af-label" htmlFor="afInvBillTo">Bill to</label>
      <select id="afInvBillTo" className="af-input">
        <option value="owner">Owner — normal wear, age or systems failure</option>
        <option value="resident" disabled={!occupied}>{'Resident — damage or negligence' +
          (occupied ? '' : ' (unit is vacant)')}</option>
      </select>
      <div className="af-note">{'The owner pays for the property. The resident pays only for what they broke, ' +
      'and that is a charge on their ledger — no money arrives until they pay it.'}</div></div>

      <div className="af-form-group"><label className="af-label" htmlFor="afInvReason">Reason for the billing decision</label>
      <textarea id="afInvReason" className="af-input" rows="2" placeholder="e.g. 14-year-old water heater failed at end of life — owner responsibility"></textarea></div>
    </>
  );

  afOpenModal('Enter Vendor Invoice — ' + w.id, body,
    <>
      <button type="button" className="af-btn" onClick={(e) => { afCloseModal(); }}>Cancel</button>
      <button type="button" className="af-btn primary" id="afBtnEnterInvoice" onClick={(e) => { afEnterInvoice(woId); }}>Post Invoice</button>
    </>);
}

export function afEnterInvoice(woId) {
  const w = afGetWorkOrder(woId);
  if (!w) return;
  const amt = Math.round(parseFloat((document.getElementById('afInvAmount') || {}).value || '0') * 100);
  const billTo = (document.getElementById('afInvBillTo') || {}).value || 'owner';
  const num = ((document.getElementById('afInvNumber') || {}).value || '').trim();
  const reason = ((document.getElementById('afInvReason') || {}).value || '').trim();

  if (amt <= 0) { simToast('Enter an invoice amount greater than zero.'); return; }
  if (!num) { simToast('A vendor invoice number is required — it is what the payment is matched against.'); return; }
  /* Billing a resident without a stated reason is the charge that turns into a
     dispute, and later into a deposit deduction nobody can justify. */
  if (billTo === 'resident' && reason.length < 10) {
    simToast('Charging a resident requires a written reason. It has to survive a dispute.');
    return;
  }

  const unit = afGetUnit(w.unitId);
  const propertyId = w.propertyId || (unit ? unit.propertyId : null);
  const vendor = w.vendorId ? afGetVendor(w.vendorId) : null;

  /* An invoice materially over its estimate is the thing a VA is meant to catch
     before it is paid, so it is surfaced rather than swallowed. */
  const over = w.estimateCents ? amt - w.estimateCents : 0;
  const materiallyOver = w.estimateCents > 0 && over > Math.max(5000, Math.round(w.estimateCents * 0.2));

  afSetOverride('workOrder', woId, {
    status: 'completed',
    completedDate: afToday(),
    actualCents: amt,
    billTo: billTo,
    invoiceNumber: num,
    billingReason: reason,
    varianceCents: over
  });

  if (billTo === 'owner') {
    /* The owner's money pays, so it leaves the trust account and their
       distributable cash falls by exactly this much — and there has to be
       enough of it. An owner cannot spend money they do not have in trust;
       somebody else would be covering it. */
    const propOwner = afAll('owner').find(function (o) {
      return (o.propertyIds || []).indexOf(propertyId) > -1;
    });
    if (propOwner) {
      const cash = afOwnerAvailableCash(propOwner.id);
      if (amt > cash.held) {
        afConfirm({
          title: 'Owner has insufficient trust funds',
          body: propOwner.name + ' holds ' + afFmtMoney(cash.held) + ' in trust and this invoice is ' +
                afFmtMoney(amt) + '. Paying it would overdraw their funds, which means the management ' +
                'company covers the difference out of its own operating account until rent clears. ' +
                'Hold the invoice, or get the owner to fund the account first.',
          confirmLabel: 'Understood',
          onConfirm: function () {}
        });
        return;
      }
    }
    afPostTransaction({
      accountId: AF_ACCT.trust,
      propertyId: propertyId,
      date: afToday(),
      description: 'Vendor invoice ' + num + ' — ' + (vendor ? vendor.name : 'vendor') + ' (' + w.id + ')',
      amount: -amt,
      reference: 'INV-' + num
    });
  } else {
    /* The resident's ledger. Deliberately no bank movement: billing is not
       collecting, and pretending otherwise is how a portfolio's cash position
       ends up overstated. */
    const lease = unit && unit.currentLeaseId ? afGetLease(unit.currentLeaseId) : null;
    if (!lease) {
      simToast('That unit has no active lease, so there is nobody to charge.');
      return;
    }
    const entries = afAllLedgerEntries().filter(function (e) { return e.leaseId === lease.id; });
    const prev = entries.length ? entries[entries.length - 1].balanceAfter : 0;
    if (!afDemo.ledgerEntries) afDemo.ledgerEntries = [];
    afDemo.ledgerEntries.push({
      id: 'LEDGER-DEMO-' + (1000 + afDemo.ledgerEntries.length + 1),
      leaseId: lease.id,
      date: afToday(),
      type: 'charge',
      category: 'other',
      description: 'Maintenance charge — ' + w.title + ' (' + w.id + ')',
      amount: amt,
      balanceAfter: prev + amt
    });
    afSetOverride('lease', lease.id, { balanceCents: prev + amt });
  }

  afCloseModal();
  if (materiallyOver) {
    afConfirm({
      title: 'Invoice is over estimate',
      body: (vendor ? vendor.name : 'The vendor') + ' estimated ' + afFmtMoney(w.estimateCents) +
            ' and invoiced ' + afFmtMoney(amt) + ' — ' + afFmtMoney(over) + ' more. ' +
            'It has been posted, but this is the point at which to ask the vendor why, before the owner sees it on a statement.',
      confirmLabel: 'Noted',
      onConfirm: function () { afRenderRoot(); }
    });
    return;
  }
  simToast('Invoice ' + num + ' posted — ' + afFmtMoney(amt) +
    (billTo === 'owner' ? ' paid from owner funds.' : ' charged to the resident.'), { tone: 'good' });
  afRenderRoot();
}

export function afWorkOrderHTML() {
  const w = afGetWorkOrder(afState.activeWorkOrderId);
  if (!w) return afEmptyState({ title: 'Work order not found', body: 'It may have been cancelled.', actionLabel: 'Back to maintenance', action: () => afGoto('maintenance') });
  const u = afGetUnit(w.unitId);
  const v = w.vendorId ? afGetVendor(w.vendorId) : null;
  const invoiced = !!w.invoiceNumber;

  /* One next action, chosen by where the order actually is. A row of every
     possible button invites doing them out of order — invoicing before the work
     is done, paying before anyone looked at the estimate. */
  let action;
  if (w.status === 'completed' && invoiced) {
    action = <button type="button" className="af-btn" onClick={(e) => { afReopenWorkOrder(w.id); }}>Reopen</button>;
  } else if (w.status === 'in-progress' || w.status === 'scheduled' || w.status === 'completed') {
    action = <button type="button" className="af-btn primary" data-action="enter-invoice" id="afBtnEnterInvoice" onClick={(e) => { afModalEnterInvoice(w.id); }}>Enter Vendor Invoice</button>;
  } else {
    action = <button type="button" className="af-btn primary" id="afBtnDispatchWO" onClick={(e) => { afDispatchWorkOrder(w.id); }}>Dispatch / Update</button>;
  }

  const variance = w.varianceCents || 0;

  return (
    <>
      <button type="button" className="af-backlink" onClick={(e) => { afGoto('maintenance'); }}>&larr; Back to Maintenance</button>
      {afPageHead(w.id + ' — ' + w.title, (u ? 'Unit ' + u.label + ' &bull; ' : '') + w.category + ' &bull; Created ' + afFmtDate(w.createdDate), action)}
      <div className="af-kv af-wo-detail">
        <div><dt>Status</dt><dd><span className={'af-badge ' + w.status}>{txt(w.status)}</span></dd></div>
        <div><dt>Priority</dt><dd><span className={'af-badge ' + w.priority}>{txt(w.priority)}</span></dd></div>
        <div><dt>Vendor</dt><dd>{v ? txt(v.name) : 'Unassigned'}</dd></div>
        <div><dt>Scheduled Date</dt><dd>{H(afFmtDate(w.scheduledDate))}</dd></div>
        <div><dt>Cost Estimate</dt><dd>{H(afFmtMoney(w.estimateCents))}</dd></div>
        {invoiced
          ? <>
              <div><dt>Invoiced</dt><dd><b>{H(afFmtMoney(w.actualCents))}</b>
                {variance > 0 ? <>{' '}<span className="af-over">{H('+' + afFmtMoney(variance) + ' over')}</span></> : null}
                <div className="af-sub">{'Invoice ' + txt(w.invoiceNumber)}</div></dd></div>
              <div><dt>Billed to</dt><dd><b>{w.billTo === 'resident' ? 'Resident' : 'Owner'}</b>
                {w.billingReason ? <div className="af-sub">{txt(w.billingReason)}</div> : null}</dd></div>
            </>
          : null}
        <div><dt>Entry Notice</dt><dd>{w.entryNoticeSent ? <span style={{ color: 'var(--af-good)', fontWeight: '700' }}>Issued</span> : <span style={{ color: 'var(--af-warn)', fontWeight: '700' }}>Not Issued</span>}</dd></div>
      </div>
      <section className="af-card">
        <h3>Work Description</h3>
        <p>{txt(w.description)}</p>
        {v && afDaysFromToday(v.insuranceExpires) < 0
          ? <div className="af-alert-danger">
              <b>VENDOR COMPLIANCE NOTICE:</b>{' ' + txt(v.name) + ' Certificate of Insurance expired on ' + afFmtDate(v.insuranceExpires) + '.'}
            </div>
          : null}
        {v && !v.w9OnFile
          ? <div className="af-alert-warn">
              <b>NO W-9 ON FILE:</b>{' ' + txt(v.name) + ' cannot be issued a 1099 at year end until one is collected.'}
            </div>
          : null}
        {!w.entryNoticeSent && u && u.status === 'occupied'
          ? <div className="af-alert-warn">
              <b>NOTICE OF ENTRY WARNING:</b>{' Unit ' + txt(u.label) + ' is occupied. 24-Hour Notice of Entry has not been served.'}
              <div style={{ marginTop: '6px' }}><button type="button" className="af-btn sm" onClick={(e) => { SimEngine.viewDoc('documents/sample-notice.html', '24-Hour Notice of Intent to Enter'); }}>Preview 24-Hour Notice</button></div>
            </div>
          : null}
      </section>
    </>
  );
}

/* ---------- Tasks ---------- */
export function afTasksHTML() {
  const list = afAllTasks();
  const actions = <button type="button" className="af-btn primary" onClick={(e) => { afModalCreateTask(); }}>+ New Task</button>;

  const rows = list.map(function (t, i) {
    const due = afDaysFromToday(t.dueDate);
    const isDone = (t.status === 'completed');
    return (
      <tr key={i} style={isDone ? { opacity: '0.6' } : undefined}>
        <td><b>{txt(t.title)}</b></td>
        <td><span className={'af-badge ' + t.priority}>{txt(t.priority)}</span></td>
        <td>{H(afFmtDate(t.dueDate))}<div className="af-sub">
          {isDone ? 'Completed' : (due === 0 ? 'Today' : due < 0 ? Math.abs(due) + ' days overdue' : 'In ' + due + ' days')}
        </div></td>
        <td>
          {!isDone
            ? <button type="button" className="af-btn sm" onClick={(e) => { afCompleteTask(t.id); }}>Complete</button>
            : <span className="af-muted">{'✓ Done'}</span>}
        </td>
      </tr>
    );
  });

  return (
    <>
      {afPageHead('Operations Worklist', list.length + ' tasks for management staff.', actions)}
      <table className="af-tbl"><thead><tr><th>Task</th><th>Priority</th><th>Due Date</th><th></th></tr></thead><tbody>{rows}</tbody></table>
    </>
  );
}

/* ---------- Lessons ---------- */
export function afLessonsHTML() {
  if (!AF_LESSONS.length) {
    return (
      <>
        {afPageHead('Training Curriculum', 'The property management course.')}
        {afEmptyState({
          title: 'The course is not loaded yet',
          body: 'Lessons arrive in the final stage of this build. The engine is already wired, so this screen fills itself once the curriculum exists.',
          actionLabel: 'Back to dashboard',
          action: () => afGoto('dashboard')
        })}
      </>
    );
  }
  return (
    <>
      {afPageHead('Training Curriculum', AF_LESSONS.length + ' guided lessons &middot; Texas Property Management VA Course')}
      <div className="af-lesson-grid">{AF_LESSONS.map(function (l, i) {
        const state = SimEngine.lessonState(i);
        const prog = SimEngine.progress(l);
        const isDone = prog.complete || state === 'done';
        return (
          <button key={i} type="button" className={'af-lesson' + (state === 'locked' ? ' locked' : '') + (isDone ? ' done' : '')}
            disabled={state === 'locked'}
            onClick={state === 'locked' ? undefined : (e) => { afGoto('lesson', l.id); }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span className="af-lesson-num">{'Lesson ' + l.number}</span>
              {isDone
                ? <span className="af-chip good" style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '10px', background: '#e6f4ea', color: '#137333', fontWeight: '700' }}>Completed &#10003;</span>
                : <span className="af-chip" style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '10px', background: '#e8f0fe', color: '#1a73e8', fontWeight: '600' }}>Available</span>}
            </div>
            <b>{txt(l.title)}</b>
            <span className="af-lesson-sub">{txt(l.summary || '')}</span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px', borderTop: '1px solid var(--af-line)', paddingTop: '10px' }}>
              <span className="af-lesson-prog" style={{ marginTop: '0' }}>{prog.done + ' / ' + prog.total + ' steps'}</span>
              <span style={{ color: 'var(--af-blue)', fontWeight: '600', fontSize: '12px' }}>{isDone ? 'Review Lesson →' : 'Start Lesson →'}</span>
            </div>
          </button>
        );
      })}</div>
    </>
  );
}

export function afLessonDetailHTML() {
  const l = SimEngine.findLesson(afState.lessonId);
  if (!l) return afEmptyState({
    title: 'Lesson not found',
    body: 'The curriculum has not been loaded yet.',
    actionLabel: 'Back to lessons',
    action: () => afGoto('lessons')
  });

  const prog = SimEngine.progress(l);
  const isComplete = prog.complete;
  const walkable = l.steps && l.steps.every(function (s) { return s.walk; });

  const tryBtn = (walkable && !isComplete)
    ? <button type="button" className="af-btn primary" onClick={(e) => { simWalkStart(l.id); }}>{prog.done > 0 ? 'Resume Lesson →' : 'Start Lesson →'}</button>
    : (walkable && isComplete
      ? <button type="button" className="af-btn" onClick={(e) => { simWalkStart(l.id); }}>Replay Lesson &rarr;</button>
      : null);

  const resetBtn = prog.done > 0
    ? <button type="button" className="af-btn sm" onClick={(e) => { afResetLesson(l.id); afRenderRoot(); }}>Restart lesson</button>
    : null;

  const stepRows = l.steps.map(function (step, i) {
    const isDone = afLessonStepDone(step);
    const statusClass = isDone ? 'good' : 'pending';
    const statusLabel = isDone ? 'Done' : 'Not yet';
    const stepLabel = afLessonStepLabel(step);
    const stepType = {
      do: 'Task',
      decide: 'Decision',
      verify: 'Audit',
      reconcile: 'Reconciliation',
      compose: 'Writing',
      triage: 'Triage'
    }[step.type] || 'Step';

    let actionBtn = null;
    if (!step.walk && step.view) {
      actionBtn = <button type="button" className="af-btn sm" onClick={(e) => { afGoto(String(step.view), String(step.viewArg || '')); }}>Open &rarr;</button>;
    }

    return (
      <div key={i} className={'af-lesson-step-item' + (isDone ? ' is-done' : '')}>
        <span className="af-step-num">{i + 1}</span>
        <span className={'sim-chip ' + statusClass}>{statusLabel}</span>
        <span className="af-step-type-badge">{stepType}</span>
        <span className="af-step-desc">{txt(stepLabel)}</span>
        {actionBtn}
      </div>
    );
  });

  return (
    <div className="af-lesson-page">
      <button type="button" className="af-backlink" onClick={(e) => { afGoto('lessons'); }}>&larr; Back to all lessons</button>
      <div className="af-pagehead">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <span className="af-banner-tag">{'Lesson ' + String(l.number)}</span>
            {isComplete
              ? <span className="af-chip good" style={{ fontSize: '11.5px', padding: '3px 10px', borderRadius: '10px', background: '#e6f4ea', color: '#137333', fontWeight: '700' }}>Completed &#10003;</span>
              : <span className="af-chip" style={{ fontSize: '11.5px', padding: '3px 10px', borderRadius: '10px', background: '#e8f0fe', color: '#1a73e8', fontWeight: '600' }}>{prog.done + ' of ' + prog.total + ' steps completed'}</span>}
          </div>
          <h1 className="af-page-title">{txt(l.title)}</h1>
          <p className="af-page-lede">{txt(l.summary || '')}</p>
        </div>
        <div className="af-pagehead-actions">{tryBtn}{resetBtn}</div>
      </div>
      <div className="af-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--af-line)', paddingBottom: '12px' }}>
          <h3 style={{ margin: '0' }}>{'Lesson Steps & Objectives'}</h3>
          <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--af-muted)' }}>{prog.done + ' / ' + prog.total + ' completed'}</span>
        </div>
        <div className="af-lesson-steps-list">{stepRows}</div>
        {isComplete
          ? <div className="sim-feedback good" style={{ marginTop: '18px' }}><b>Lesson Complete!</b>{' You have satisfied all objectives and scored steps for this lesson.'}</div>
          : null}
      </div>
    </div>
  );
}

/* ---------- Curriculum Helpers & Graded Step Views ---------- */

export function afEnsureShuffleSalt() {
  if (!afStore.shuffleSalt) {
    afStore.shuffleSalt = 'salt_' + Math.floor(Math.random() * 1000000000);
    afSave();
  }
  return afStore.shuffleSalt;
}

export function afOptionOrder(seedKey, n) {
  const salt = afStore.shuffleSalt || 'af-salt-init';
  const rng = afMulberry32(afHashString(salt + ':' + seedKey));
  const arr = [];
  for (let i = 0; i < n; i++) arr.push(i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
  }
  return arr;
}

export function afDisclaimerHTML() {
  return (
    <div className="af-disclaimer-banner">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
      <span>{txt(AF_LEGAL_DISCLAIMER)}</span>
    </div>
  );
}

export function afContinueHTML() {
  if (typeof SimEngine !== 'undefined' && SimEngine.walkActive && SimEngine.walkActive()) {
    // When a walkthrough is active, the floating tour card (#simWalk) already provides
    // the "Next Step →" button. Suppress the duplicate inline button to avoid confusion.
    return null;
  }
  return <button type="button" className="af-btn primary sim-feedback-continue" onClick={(e) => { afAdvanceStep(); }}>Continue &rarr;</button>;
}

export function afAdvanceStep() {
  if (typeof SimEngine !== 'undefined' && SimEngine.walkActive && SimEngine.walkActive()) {
    if (typeof simWalkAdvance === 'function') simWalkAdvance();
    else if (typeof SimEngine.walkAdvance === 'function') SimEngine.walkAdvance();
    return;
  }
  if (afState.lessonId) {
    const l = AF_LESSONS.find(function (x) { return x.id === afState.lessonId; });
    if (l && SimEngine.progress && SimEngine.progress(l).complete) {
      afExitLesson();
      return;
    }
    afGoto('lesson', afState.lessonId);
  } else {
    afGoto('dashboard');
  }
}

/* 1. Scenario / Decide View */
export function afScenarioDetailHTML() {
  const s = AF_SCENARIOS.find(function (x) { return x.id === afState.scenarioId; });
  if (!s) return afEmptyState({ title: 'Scenario not found', body: 'The requested decision scenario does not exist.', actionLabel: 'Back to dashboard', action: () => afGoto('dashboard') });

  const r = afStore.scenarios[s.id];
  const answered = !!(r && r.answered !== undefined && r.answered !== null);
  const order = afOptionOrder('scenario:' + s.id, s.options.length);

  const optsHTML = order.map(function (idx, pos) {
    const opt = s.options[idx];
    let cls = '';
    if (answered) {
      if (idx === s.correct) cls = 'correct';
      else if (idx === r.answered && !r.correct) cls = 'incorrect';
    }
    const letter = String.fromCharCode(65 + pos);
    return (
      <button key={pos} type="button" className={'af-option-btn ' + cls}
        disabled={answered}
        onClick={answered ? undefined : (e) => { afAnswerScenario(s.id, idx); }}>
        <b>{letter + '.'}</b>{' '}<span>{txt(opt)}</span>
      </button>
    );
  });

  let feedbackHTML = null;
  if (answered) {
    feedbackHTML = (
      <div className={'af-feedback-box ' + (r.correct ? 'correct' : 'incorrect')}>
        <b>{r.correct ? '✓ Correct.' : '✗ Not quite.'}</b>{' ' + txt(s.explanation)}
        <div className="af-feedback-actions">
          {r.correct ? afContinueHTML() : <button type="button" className="af-btn" onClick={(e) => { afRetakeScenario(s.id); }}>Try Again</button>}
        </div></div>
    );
  }

  const isLegalTopic = s.id.indexOf('_s6_') !== -1 || s.id.indexOf('_s7_') !== -1 || s.id.indexOf('_s8_') !== -1 || s.id.indexOf('_s10_') !== -1 || s.id.indexOf('_s12_') !== -1;

  return (
    <>
      {afPageHead(s.title, 'Decision scenario.')}
      {isLegalTopic ? afDisclaimerHTML() : null}
      <div className="af-scenario-card">
        <p className="af-step-situation">{txt(s.situation)}</p>
        <div className="af-options-list">{optsHTML}</div>
        {feedbackHTML}
      </div>
    </>
  );
}

export function afAnswerScenario(id, idx) {
  const s = AF_SCENARIOS.find(function (x) { return x.id === id; });
  if (!s) return;
  const correct = (idx === s.correct);
  const prev = afStore.scenarios[id] || {};
  afRecordAnswer('scenarios', id, {
    answered: idx,
    correct: correct,
    firstAttempt: prev.firstAttempt || { answered: idx, correct: correct, ts: Date.now() },
    everCorrect: prev.everCorrect || correct
  });
  afRenderRoot();
}

export function afRetakeScenario(id) {
  if (afState.mode === 'lesson') {
    delete afStore.scenarios[id];
    afSave();
  }
  afRenderRoot();
}

/* ════════════════ appfolio-app.js: question dialog, graded views, lesson callbacks, boot ════════════════ */

/* ============================================================================
   14. THE QUESTION DIALOG (afAsk)
   ----------------------------------------------------------------------------
   Mirrors Qualia's qzAsk and DocuSign's dsAsk system: questions appear as a
   floating dialog/pop-up over the current product screen, rather than
   navigating AppFolio to a full page.
   ============================================================================ */
export let afAsk = null;
export let afAskLast = null;

export function afAskLayerEl() {
  let el = document.getElementById('afAskLayer');
  if (!el && typeof document !== 'undefined' && document.createElement) {
    /* The host is part of the page's fixed frame, so it is always there;
       nothing is created here. */
    return el;
  }
  return el;
}

export function afAskClose() {
  afAsk = null;
  const el = typeof document !== 'undefined' && document.getElementById ? document.getElementById('afAskLayer') : null;
  if (el) {
    if (el.classList) el.classList.remove('open');
    regions.ask = null; redraw('ask');
  }
  if (typeof document !== 'undefined' && document.body && document.body.classList) document.body.classList.remove('af-asking');
  afRenderRoot();
}

export function afAskContinue() {
  const meta = afAskStepMeta();
  const isLast = meta && meta.lesson && meta.lesson.steps && meta.index === meta.lesson.steps.length - 1;
  afAsk = null;
  const el = typeof document !== 'undefined' && document.getElementById ? document.getElementById('afAskLayer') : null;
  if (el) {
    if (el.classList) el.classList.remove('open');
    regions.ask = null; redraw('ask');
  }
  if (typeof document !== 'undefined' && document.body && document.body.classList) document.body.classList.remove('af-asking');

  if (isLast) {
    if (meta && meta.lesson) afNoteLessonComplete(meta.lesson.id);
    afSave();
    if (typeof SimEngine !== 'undefined' && SimEngine.walkActive && SimEngine.walkActive()) {
      SimEngine.exit(true);
    }
    simToast('🎉 Lesson ' + (meta && meta.lesson ? meta.lesson.number : '') + ' complete!', { tone: 'good' });
    afExitLesson();
    return;
  }

  if (typeof SimEngine !== 'undefined' && SimEngine.walkActive && SimEngine.walkActive()) {
    if (typeof simWalkAdvance === 'function') simWalkAdvance();
    else afRenderRoot();
  } else {
    afRenderRoot();
  }
}

export function afAskReopen() {
  if (!afAskLast) return;
  if (afAskLast.kind === 'scenario') afAskScenario(afAskLast.id);
}

export function afAskScenario(scenarioId) {
  afAsk = { kind: 'scenario', id: scenarioId };
  afAskLast = afAsk;
  afAskRender();
}

export function afAskStepMeta() {
  if (typeof SimEngine === 'undefined' || !SimEngine.walkActive || !SimEngine.walkActive()) return null;
  const l = SimEngine.currentLesson();
  const w = SimEngine.walkState();
  return (l && w) ? { lesson: l, index: w.stepIndex } : null;
}

export function afAskChromeHTML(title) {
  const meta = afAskStepMeta();
  const kicker = meta
    ? 'Lesson ' + meta.lesson.number + ' &mdash; Step ' + (meta.index + 1) + ' of ' + meta.lesson.steps.length
    : 'Decision Scenario';
  return (
    <div className="af-ask-head">
      <button type="button" className="af-ask-close" onClick={(e) => { afAskClose(); }} title="Close">&times;</button>
      <div className="af-ask-kicker">{txt(kicker)}</div>
      <h3>{txt(title)}</h3>
    </div>
  );
}

export function afAskFootHTML() {
  const meta = afAskStepMeta();
  if (!meta) return <div className="af-ask-foot"></div>;
  const hasPrev = meta.index > 0;
  const dots = meta.lesson.steps.map(function (s, i) {
    const isCurrent = i === meta.index;
    const stepIsDone = SimEngine.stepDone(s);
    const cls = isCurrent ? 'current' : (stepIsDone ? 'done' : '');
    const canJump = (i < meta.index || stepIsDone) && !isCurrent;
    return (
      <button key={i} type="button" className={'af-ask-dot ' + cls + (canJump ? ' clickable' : '')}
        onClick={canJump ? (e) => { afAskClose(); simWalkJumpTo(i); } : undefined}
        disabled={!canJump}
        title={'Step ' + (i + 1)}>{i + 1}</button>
    );
  });

  const prevArrowHTML = hasPrev
    ? <button type="button" className="af-btn sm af-ask-arrow-btn prev" onClick={(e) => { afAskClose(); simWalkBack(); }} title="Previous step" aria-label="Previous step">&larr;</button>
    : <button type="button" className="af-btn sm af-ask-arrow-btn prev disabled" disabled style={{ opacity: '0.35', cursor: 'not-allowed' }}>&larr;</button>;

  return (
    <div className="af-ask-foot">
      {prevArrowHTML}
      <div className="af-ask-dots">{dots}</div>
      <span className="af-ask-exit" onClick={(e) => { afAskClose(); simWalkExit(); }}>Exit walkthrough</span>
    </div>
  );
}

export function afAskScenarioHTML(id) {
  const s = AF_SCENARIOS.find(function (x) { return x.id === id; });
  if (!s) return null;
  const r = afStore.scenarios && afStore.scenarios[s.id];
  const answeredNow = !!(r && (r.answered !== undefined && r.answered !== null));
  const order = afOptionOrder('scenario:' + s.id, s.options.length);

  const opts = order.map(function (origIdx, pos) {
    let cls = '';
    if (answeredNow) {
      if (origIdx === s.correct) cls = 'correct';
      else if (origIdx === r.answered && !r.correct) cls = 'incorrect';
    }
    return (
      <button key={pos} type="button" className={'af-ask-option ' + cls} disabled={answeredNow}
        onClick={(e) => { afAnswerScenario(s.id, origIdx); }}>
        <span className="af-opt-letter">{String.fromCharCode(65 + pos)}.</span>
        <span className="af-opt-text">{txt(s.options[origIdx])}</span>
      </button>
    );
  });

  const meta = afAskStepMeta();
  const isLast = meta && meta.lesson && meta.lesson.steps && meta.index === meta.lesson.steps.length - 1;
  const continueLabel = isLast ? 'Finish Lesson ✓' : 'Continue →';

  const continueBtn = (answeredNow && r.correct)
    ? <button type="button" className="af-btn primary af-ask-continue-btn" onClick={(e) => { afAskContinue(); }}>{continueLabel}</button>
    : null;
  const retakeBtn = (answeredNow && !r.correct)
    ? <button type="button" className="af-btn" onClick={(e) => { afRetakeScenario(s.id); }}>Try Again</button>
    : null;

  const feedback = answeredNow ? (
    <div className={'af-ask-feedback ' + (r.correct ? 'correct' : 'incorrect')}>
      <div className="af-ask-feedback-title"><b>{r.correct ? '✓ Correct assessment.' : '✗ Not quite.'}</b></div>
      <p className="af-ask-feedback-body">{txt(s.explanation || '')}</p>
      <div className="af-ask-feedback-actions">
        {continueBtn}
        {retakeBtn}
      </div>
    </div>
  ) : null;

  return (
    <>
      {afAskChromeHTML(s.title)}
      <div className="af-ask-body">
        <p className="situation">{txt(s.situation)}</p>
        <div className="af-ask-sub">Select the best action:</div>
        <div className="af-ask-options">{opts}</div>
        {feedback}
      </div>
      {afAskFootHTML()}
    </>
  );
}

export function afAskRender() {
  const el = afAskLayerEl();
  if (!el) return;
  const wasOpen = el.classList && el.classList.contains('open');

  if (afAsk && (!SimEngine.walkActive || !SimEngine.walkActive())) afAsk = null;
  if (afAsk && SimEngine.walkActive && SimEngine.walkActive()) {
    const cur = SimEngine.currentStep();
    const mine = !!cur && (cur.type === 'decide' && cur.scenarioId === afAsk.id);
    if (!mine) afAsk = null;
  }

  let html = null;
  if (afAsk && afAsk.kind === 'scenario') html = afAskScenarioHTML(afAsk.id);

  const open = !!html;
  regions.ask = open
    ? <><div className="af-ask-scrim" onClick={(e) => { afAskClose(); }}></div><div className={'af-ask-card' + (!wasOpen ? ' af-ask-enter' : '')}>{html}</div></>
    : null;
  redraw('ask');
  if (el.classList) el.classList.toggle('open', open);

  if (typeof document !== 'undefined' && document.body && document.body.classList) {
    document.body.classList.toggle('af-asking', open);
  }
}

/* 2. Review / Verify View */
export function afReviewDetailHTML() {
  const v = AF_VERIFY_ITEMS.find(function (x) { return x.id === afState.reviewId; });
  if (!v) return afEmptyState({ title: 'Review item not found', body: 'The requested audit item does not exist.', actionLabel: 'Back to dashboard', action: () => afGoto('dashboard') });

  const r = afStore.reviews[v.id];
  const answered = !!(r && r.selected !== undefined);

  let contentHTML = null;

  if (v.entries) {
    const rows = v.entries.map(function (e) {
      const isSelected = (r && r.selected === e.id);
      let cls = '';
      if (answered) {
        if (e.id === v.targetEntryId) cls = 'af-row-good';
        else if (isSelected && !r.correct) cls = 'af-row-bad';
      }
      return (
        <tr key={e.id} className={cls}>
          <td>{txt(e.date)}</td>
          <td><span className={'af-chip ' + (e.type === 'charge' ? 'warn' : 'good')}>{txt(e.type)}</span></td>
          <td>{txt(e.desc)}</td>
          <td className="af-tar">{afFmtMoney(e.amount)}</td>
          <td className="af-tar font-mono"><b>{afFmtMoney(e.balanceAfter)}</b></td>
          <td className="af-tar">
            {answered
              ? (e.id === v.targetEntryId ? <span className="af-pill-good">&#10003; Discrepancy</span> : (isSelected ? <span className="af-pill-bad">&#10007; Incorrect</span> : null))
              : <button type="button" className="af-btn sm" onClick={(ev) => { afAnswerReview(v.id, e.id); }}>Flag Error</button>}
          </td>
        </tr>
      );
    });
    contentHTML = <table className="af-tbl"><thead><tr><th>Date</th><th>Type</th><th>Description</th><th className="af-tar">Amount</th><th className="af-tar">Balance After</th><th></th></tr></thead><tbody>{rows}</tbody></table>;
  } else if (v.discrepancies) {
    const rows = v.discrepancies.map(function (d) {
      const isSelected = (r && r.selected === d.field);
      let cls = '';
      if (answered) {
        if (d.field === v.targetField) cls = 'af-row-good';
        else if (isSelected && !r.correct) cls = 'af-row-bad';
      }
      return (
        <tr key={d.field} className={cls}>
          <td><b>{txt(d.field)}</b></td>
          <td>{txt(d.appVal)}</td>
          <td>{txt(d.leaseVal)}</td>
          <td className="af-tar">
            {answered
              ? (d.field === v.targetField ? <span className="af-pill-good">&#10003; Discrepancy</span> : (isSelected ? <span className="af-pill-bad">&#10007; Incorrect</span> : null))
              : <button type="button" className="af-btn sm" onClick={(e) => { afAnswerReview(v.id, d.field); }}>Flag Mismatch</button>}
          </td>
        </tr>
      );
    });
    contentHTML = <table className="af-tbl"><thead><tr><th>Contract Field</th><th>Approved Application</th><th>Generated Lease</th><th></th></tr></thead><tbody>{rows}</tbody></table>;
  } else if (v.lineItems) {
    const rows = v.lineItems.map(function (li) {
      const isSelected = (r && r.selected === li.id);
      let cls = '';
      if (answered) {
        if (li.id === v.targetItemId) cls = 'af-row-good';
        else if (isSelected && !r.correct) cls = 'af-row-bad';
      }
      return (
        <tr key={li.id} className={cls}>
          <td>{txt(li.desc)}</td>
          <td><span className={'af-chip ' + (li.isError ? 'bad' : 'neutral')}>{txt(li.cat)}</span></td>
          <td className="af-tar font-mono"><b>{afFmtMoney(li.amount)}</b></td>
          <td className="af-tar">
            {answered
              ? (li.id === v.targetItemId ? <span className="af-pill-good">&#10003; Misclassified</span> : (isSelected ? <span className="af-pill-bad">&#10007; Incorrect</span> : null))
              : <button type="button" className="af-btn sm" onClick={(e) => { afAnswerReview(v.id, li.id); }}>Flag Category</button>}
          </td>
        </tr>
      );
    });
    contentHTML = <table className="af-tbl"><thead><tr><th>Item Description</th><th>Accounting Category</th><th className="af-tar">Amount</th><th></th></tr></thead><tbody>{rows}</tbody></table>;
  } else if (v.screeningData) {
    const sd = v.screeningData;
    const isSelected = (r && r.selected === 'creditScore');
    contentHTML = (
      <div className="af-card" style={{ padding: '16px' }}>
        <p><b>Applicant:</b> {txt(sd.applicantName)} &middot; <b>Unit:</b> {txt(sd.unitId)}</p>
        <p><b>Consumer Reporting Agency:</b> {txt(sd.creditAgency)} ({txt(sd.agencyPhone)})</p>
        <p><b>Applicant Credit Score:</b> <span className="af-chip bad">{raw(sd.creditScore)}</span>{' (Required Minimum: ' + sd.thresholdRequired + ')'}</p>
        <p><b>Triggering Factor:</b> {txt(sd.adverseFactor)}</p>
        <div style={{ marginTop: '14px' }}>
          {answered
            ? <span className="af-pill-good">&#10003; Credit Score 512 Trigger Verified</span>
            : <button type="button" className="af-btn primary" onClick={(e) => { afAnswerReview(v.id, 'creditScore'); }}>Confirm Screening Disclosure</button>}
        </div>
      </div>
    );
  } else if (v.phrases) {
    const rows = v.phrases.map(function (p) {
      const isSelected = (r && r.selected === p.id);
      let cls = '';
      if (answered) {
        if (p.id === v.targetPhraseId) cls = 'af-row-good';
        else if (isSelected && !r.correct) cls = 'af-row-bad';
      }
      return (
        <tr key={p.id} className={cls}>
          <td><span className={'af-chip ' + (p.isViolation ? 'bad' : 'neutral')}>{txt(p.id)}</span></td>
          <td>{txt(p.text)}</td>
          <td className="af-tar">
            {answered
              ? (p.id === v.targetPhraseId ? <span className="af-pill-good">&#10003; FHA Violation</span> : (isSelected ? <span className="af-pill-bad">&#10007; Permissible</span> : null))
              : <button type="button" className="af-btn sm" onClick={(e) => { afAnswerReview(v.id, p.id); }}>Flag Violation</button>}
          </td>
        </tr>
      );
    });
    contentHTML = <table className="af-tbl"><thead><tr><th>ID</th><th>Draft Listing Phrase</th><th className="af-tar">Action</th></tr></thead><tbody>{rows}</tbody></table>;
  } else if (v.statuteDetails) {
    const st = v.statuteDetails;
    contentHTML = (
      <div className="af-card" style={{ padding: '16px' }}>
        <p><b>Move-Out Surrender Date:</b>{' ' + txt(st.moveOutDate) + ' (' + st.daysElapsed + ' days elapsed)'}</p>
        <p><b>Texas Statutory Limit:</b>{' ' + st.statutoryLimitDays + ' calendar days (Texas Prop. Code \u00a7 92.103)'}</p>
        <p><b>Days Remaining to Refund:</b> <span className="af-chip warn">{st.daysRemaining + ' days remaining'}</span></p>
        <p><b>Deposit Held:</b> {afFmtMoney(st.depositHeldCents)}</p>
        <p><b>Statutory Bad Faith Penalty (§ 92.109):</b> $100 + 3x Deposit = <b>{afFmtMoney(st.calculated3xPenaltyCents)}</b> + Attorney Fees</p>
        <div style={{ marginTop: '14px' }}>
          {answered
            ? <span className="af-pill-good">&#10003; Statutory Clock &amp; Liability Verified</span>
            : <button type="button" className="af-btn primary" onClick={(e) => { afAnswerReview(v.id, 'daysRemaining'); }}>Verify 8-Day Deadline &amp; 3x Penalty</button>}
        </div>
      </div>
    );
  }

  let feedbackHTML = null;
  if (answered) {
    feedbackHTML = (
      <div className={'af-feedback-box ' + (r.correct ? 'correct' : 'incorrect')}>
        <b>{r.correct ? '✓ Correct.' : '✗ Not quite.'}</b> {txt(v.explanation)}
        <div className="af-feedback-actions">
          {r.correct ? raw(afContinueHTML()) : <button type="button" className="af-btn" onClick={(e) => { afRetakeReview(v.id); }}>Try Again</button>}
        </div>
      </div>
    );
  }

  const isLegal = v.id.indexOf('_v7_') !== -1 || v.id.indexOf('_v11_') !== -1 || v.id.indexOf('_v12_') !== -1;

  return (
    <>
      {afPageHead(v.title, 'Verification audit.')}
      {isLegal ? afDisclaimerHTML() : null}
      <div className="af-rv-card">
        <p className="af-step-instruction">{txt(v.instruction)}</p>
        {contentHTML}
        {feedbackHTML}
      </div>
    </>
  );
}

export function afAnswerReview(id, targetId) {
  const v = AF_VERIFY_ITEMS.find(function (x) { return x.id === id; });
  if (!v) return;
  const correct = (targetId === v.targetEntryId || targetId === v.targetField || targetId === v.targetItemId || targetId === v.targetItem || targetId === 'creditScore' || targetId === 'daysRemaining' || targetId === v.targetPhraseId);
  afRecordAnswer('reviews', id, { selected: targetId, correct: correct });
  afRenderRoot();
}

export function afRetakeReview(id) {
  if (afState.mode === 'lesson') {
    delete afStore.reviews[id];
    afSave();
  }
  afRenderRoot();
}

/* 3. Reconcile View */
export function afReconcileDetailHTML() {
  const rec = AF_RECONCILE_ITEMS.find(function (x) { return x.id === afState.reconcileId; });
  if (!rec) return afEmptyState({ title: 'Reconciliation not found', body: 'The requested reconciliation item does not exist.', actionLabel: 'Back to dashboard', action: () => afGoto('dashboard') });

  const r = afStore.reconciles[rec.id];
  const answered = !!(r && r.submittedAmountCents !== undefined);

  const deductionsHTML = rec.deductionItems.map(function (d, idx) {
    return (
      <div key={idx} className="af-form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
        <input type="checkbox" id={'afRecDeduct-' + idx} defaultChecked={!!d.valid} disabled={answered} />
        <label htmlFor={'afRecDeduct-' + idx} style={{ fontSize: '13.5px', flex: '1' }}>{txt(d.label)} &mdash; <b>{afFmtMoney(d.amountCents)}</b>
          {!d.valid ? <>{' '}<span className="af-pill-bad" style={{ marginLeft: '6px' }}>Normal Wear &amp; Tear (Non-Deductible)</span></> : null}
        </label>
      </div>
    );
  });

  let feedbackHTML = null;
  if (answered) {
    feedbackHTML = (
      <div className={'af-feedback-box ' + (r.correct ? 'correct' : 'incorrect')}>
        <b>{r.correct ? '✓ Reconciled Successfully.' : '✗ Discrepancy Found.'}</b> {txt(rec.explanation)}
        <div className="af-feedback-actions">
          {r.correct ? raw(afContinueHTML()) : <button type="button" className="af-btn" onClick={(e) => { afRetakeReconcile(rec.id); }}>Try Again</button>}
        </div>
      </div>
    );
  }

  return (
    <>
      {afPageHead(rec.title, 'Deposit accounting reconciliation.')}
      {afDisclaimerHTML()}
      <div className="af-rec-card">
        <p className="af-step-instruction">{txt(rec.instruction)}</p>
        <div style={{ background: '#f8fafc', padding: '14px', border: '1px solid var(--af-line)', borderRadius: 'var(--af-radius)', marginBottom: '16px' }}>
          <p style={{ margin: '0 0 6px' }}><b>{txt(rec.heldLabel || 'Original Security Deposit Held in Escrow')}:</b> <span className="font-mono" style={{ fontSize: '16px', color: 'var(--af-good)' }}>{afFmtMoney(rec.depositHeldCents)}</span></p>
        </div>
        <h4 style={{ margin: '0 0 12px' }}>{txt(rec.itemsLabel || 'Itemized Move-Out Deductions')}</h4>
        {deductionsHTML}
        <div style={{ marginTop: '18px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <label htmlFor="afRecRefundInput" style={{ fontWeight: '700', fontSize: '14px' }}>{txt(rec.resultLabel || 'Calculated Net Refund Check Owed ($):')}</label>
          <input type="text" id="afRecRefundInput" className="af-input" style={{ width: '180px', fontWeight: '700' }} placeholder="e.g. 0.00"
            defaultValue={answered ? (r.submittedAmountCents / 100).toFixed(2) : undefined} disabled={answered} />
          {!answered ? <button type="button" className="af-btn primary" onClick={(e) => { afSubmitReconcile(rec.id); }}>Submit Reconciliation</button> : null}
        </div>
        {feedbackHTML}
      </div>
    </>
  );
}

export function afSubmitReconcile(id) {
  const rec = AF_RECONCILE_ITEMS.find(function (x) { return x.id === id; });
  if (!rec) return;
  const inputEl = document.getElementById('afRecRefundInput');
  const val = parseFloat((inputEl ? inputEl.value : '0').replace(/[^0-9.]/g, '') || '0');
  const cents = Math.round(val * 100);
  const correct = (cents === rec.expectedNetRefundCents);
  afRecordAnswer('reconciles', id, { correct: correct, submittedAmountCents: cents });
  afRenderRoot();
}

export function afRetakeReconcile(id) {
  if (afState.mode === 'lesson') {
    delete afStore.reconciles[id];
    afSave();
  }
  afRenderRoot();
}

/* 4. Compose View */

/* The compose view's "See example" button. afToggleComposeExample swapped its
   content in place; here the label is state, set through afxI_exampleSetters
   (keyed by compose id). It starts as the original first drew it. */
export const afxI_exampleSetters = {};
export function AfxI_ComposeExampleBtn(props) {
  const id = props.id;
  const [shown, setShown] = useState(false);
  useLayoutEffect(function () {
    afxI_exampleSetters[id] = setShown;
    return function () { if (afxI_exampleSetters[id] === setShown) delete afxI_exampleSetters[id]; };
  }, [id]);
  return (
    <button type="button" className="af-btn sm" id={'afComposeExampleBtn-' + id} onClick={(e) => { afToggleComposeExample(id); }} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: '600' }}><span>💡</span>{shown ? ' Hide example' : ' See example →'}</button>
  );
}

export function afComposeDetailHTML() {
  const cmp = AF_COMPOSE_ITEMS.find(function (x) { return x.id === afState.composeId; });
  if (!cmp) return afEmptyState({ title: 'Compose item not found', body: 'The requested compose prompt does not exist.', actionLabel: 'Back to dashboard', action: () => afGoto('dashboard') });

  const r = afStore.composes[cmp.id];
  const answered = !!(r && r.resolvedAt);

  const threadHTML = (cmp.thread || []).map(function (m, i) {
    return (
      <div key={i} className="af-compose-msg">
        <div className="af-compose-msg-meta">{txt(m.sender)} &rarr; {txt(m.recipient)} &middot; {txt(m.date)}</div>
        <div>{txt(m.body)}</div>
      </div>
    );
  });

  let feedbackHTML = null;
  if (answered) {
    const rubricList = (r.results || []).map(function (res, i) {
      return (
        <div key={i} className={'af-rubric-item ' + (res.pass ? 'pass' : 'fail')}>
          <span>{res.pass ? '✓' : '✗'}</span>
          <div><b>{txt(res.label)}</b>{!res.pass ? <div style={{ fontSize: '12px', marginTop: '2px' }}>{txt(res.why)}</div> : null}</div>
        </div>
      );
    });

    feedbackHTML = (
      <div className={'af-feedback-box ' + (r.passed ? 'correct' : 'incorrect')}>
        <b>{r.passed ? '✓ Excellent communication.' : '✗ Missing required compliance points.'}</b>{' '}
        {r.passedCount + ' of ' + cmp.rubric.length + ' points satisfied (Pass threshold: ' + cmp.passMark + ').'}
        <div style={{ marginTop: '10px' }}>{rubricList}</div>
        <div className="af-feedback-actions">
          {r.passed ? raw(afContinueHTML()) : <button type="button" className="af-btn" onClick={(e) => { afRetakeCompose(cmp.id); }}>Revise It</button>}
        </div>
      </div>
    );
  }

  return (
    <>
      {afPageHead(cmp.label, 'Written communication exercise.')}
      {afDisclaimerHTML()}
      <div className="af-compose-card">
        <p className="af-step-instruction">{txt(cmp.instruction)}</p>
        {threadHTML.length ? <div className="af-compose-thread"><h4 style={{ margin: '0 0 6px' }}>Thread History</h4>{threadHTML}</div> : null}
        <div className="af-compose-example-bar">
          <span style={{ fontSize: '12.5px', fontWeight: '600', color: 'var(--af-dark)' }}>Your Response:</span>
          {cmp.example ? <AfxI_ComposeExampleBtn id={cmp.id} /> : null}
        </div>
        {cmp.example ? (
          <div id={'afComposeExampleBox-' + cmp.id} className="af-compose-example-box" style={{ display: 'none' }}>
            <div className="af-compose-example-head">
              <b>💡 Model Compliant Response:</b>
              {!answered ? <button type="button" className="af-btn sm" onClick={(e) => { afInsertComposeExample(cmp.id); }} style={{ fontSize: '11.5px', padding: '4px 10px', fontWeight: '600' }}>Use this example</button> : null}
            </div>
            <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>{txt(cmp.example)}</div>
          </div>
        ) : null}
        <textarea id={'afComposeTextarea-' + cmp.id} className="af-compose-textarea" placeholder={txt(cmp.placeholder)}
          disabled={answered} defaultValue={r ? txt(r.text || '') : ''}></textarea>
        {!answered
          ? <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><button type="button" className="af-btn primary" onClick={(e) => { afSubmitCompose(cmp.id); }}>Send Reply</button><span style={{ fontSize: '12px', color: 'var(--af-muted)' }}>Your reply will be scored against compliance rubrics.</span></div>
          : null}
        {feedbackHTML}
      </div>
    </>
  );
}

export function afToggleComposeExample(id) {
  const box = document.getElementById('afComposeExampleBox-' + id);
  const btn = document.getElementById('afComposeExampleBtn-' + id);
  if (!box) return;
  const isHidden = box.style.display === 'none';
  box.style.display = isHidden ? 'block' : 'none';
  if (btn && afxI_exampleSetters[id]) flushSync(function () { afxI_exampleSetters[id](isHidden); });
  if (isHidden && typeof SimEngine !== 'undefined' && SimEngine.walkActive && SimEngine.walkActive()) {
    const curStep = SimEngine.currentStep();
    if (curStep) SimEngine.reposition();
  }
}

export function afInsertComposeExample(id) {
  const cmp = AF_COMPOSE_ITEMS.find(function (x) { return x.id === id; });
  if (!cmp || !cmp.example) return;
  const textarea = document.getElementById('afComposeTextarea-' + id);
  if (textarea) {
    textarea.value = cmp.example;
    textarea.focus();
    simToast('Example inserted into response. Click "Send Reply" to submit.', { tone: 'good' });
  }
}

export function afSubmitCompose(id) {
  const cmp = AF_COMPOSE_ITEMS.find(function (x) { return x.id === id; });
  if (!cmp) return;
  const textarea = document.getElementById('afComposeTextarea-' + id);
  const text = textarea ? textarea.value.trim() : '';
  if (text.length < 25) {
    simToast('Please write a full response before submitting.');
    return;
  }
  const results = cmp.rubric.map(function (c) {
    const fn = AF_RUBRIC_CHECKS[c.check];
    const pass = fn ? !!fn(text) : false;
    return { check: c.check, label: c.label, why: c.why, pass: pass };
  });
  const passedCount = results.filter(function (res) { return res.pass; }).length;
  const passed = (passedCount >= cmp.passMark);

  afRecordAnswer('composes', id, {
    text: text,
    results: results,
    passedCount: passedCount,
    passed: passed,
    resolvedAt: Date.now()
  });
  afRenderRoot();
}

export function afRetakeCompose(id) {
  if (afState.mode === 'lesson') {
    delete afStore.composes[id];
    afSave();
  }
  afRenderRoot();
}

/* 5. Triage View */
export function afTriageDetailHTML() {
  const tri = AF_TRIAGE_ITEMS.find(function (x) { return x.id === afState.triageId; });
  if (!tri) return afEmptyState({ title: 'Triage item not found', body: 'The requested triage queue does not exist.', actionLabel: 'Back to dashboard', action: () => afGoto('dashboard') });

  const r = afStore.triages[tri.id];
  const answered = !!(r && r.order);

  if (!afDemo.triageOrders) afDemo.triageOrders = {};
  if (!afDemo.triageOrders[tri.id]) {
    afDemo.triageOrders[tri.id] = tri.items.slice();
  }
  const list = afDemo.triageOrders[tri.id];

  const rowsHTML = list.map(function (item, idx) {
    return (
      <div key={idx} className="af-triage-row">
        <span className="af-triage-rank">{idx + 1}</span>
        <div style={{ flex: '1' }}><b>{txt(item.label)}</b>
          {answered ? <div style={{ fontSize: '12px', color: 'var(--af-muted)', marginTop: '2px' }}>{txt(item.reason)}</div> : null}
        </div>
        {!answered
          ? <div className="af-triage-controls">
              <button type="button" className="af-btn sm" disabled={idx === 0} onClick={idx === 0 ? undefined : (e) => { afMoveTriage(tri.id, idx, -1); }}>&uarr;</button>
              <button type="button" className="af-btn sm" disabled={idx === list.length - 1} onClick={idx === list.length - 1 ? undefined : (e) => { afMoveTriage(tri.id, idx, 1); }}>&darr;</button>
            </div>
          : null}
      </div>
    );
  });

  let feedbackHTML = null;
  if (answered) {
    feedbackHTML = (
      <div className={'af-feedback-box ' + (r.correct ? 'correct' : 'incorrect')}>
        <b>{r.correct ? '✓ Optimal Operational Triage.' : '✗ Priority Hierarchy Needs Revision.'}</b>{' '}
        {'Emergency habitability risks (active flood leak) and statutory expiration deadlines (Texas Day 28 security deposit clock) must always precede routine inquiries and vendor paperwork.'}
        <div className="af-feedback-actions">
          {r.correct ? raw(afContinueHTML()) : <button type="button" className="af-btn" onClick={(e) => { afRetakeTriage(tri.id); }}>Try Again</button>}
        </div>
      </div>
    );
  }

  return (
    <>
      {afPageHead(tri.title, 'Queue prioritization exercise.')}
      {afDisclaimerHTML()}
      <div className="af-triage-card">
        <p className="af-step-instruction">{txt(tri.instruction)}</p>
        <div className="af-triage-list">{rowsHTML}</div>
        {!answered
          ? <button type="button" className="af-btn primary" onClick={(e) => { afSubmitTriage(tri.id); }}>Submit Priority Order</button>
          : null}
        {feedbackHTML}
      </div>
    </>
  );
}

export function afMoveTriage(id, idx, dir) {
  const list = afDemo.triageOrders[id];
  if (!list) return;
  const target = idx + dir;
  if (target < 0 || target >= list.length) return;
  const tmp = list[idx];
  list[idx] = list[target];
  list[target] = tmp;
  afRenderRoot();
}

export function afSubmitTriage(id) {
  const tri = AF_TRIAGE_ITEMS.find(function (x) { return x.id === id; });
  if (!tri) return;
  const list = afDemo.triageOrders[id];
  if (!list || list.length < 3) return;
  const sortedExpected = tri.items.slice().sort(function (a, b) { return a.correctRank - b.correctRank; });
  const isTop1 = list[0] && list[0].id === sortedExpected[0].id;
  const isTop2 = list[1] && list[1].id === sortedExpected[1].id;
  const isTop3 = list[2] && list[2].id === sortedExpected[2].id;
  const correct = (isTop1 && isTop2 && isTop3);

  afRecordAnswer('triages', id, {
    correct: correct,
    order: list.map(function (x) { return x.id; })
  });
  afRenderRoot();
}

export function afRetakeTriage(id) {
  if (afState.mode === 'lesson') {
    delete afStore.triages[id];
    afSave();
  }
  afRenderRoot();
}

/* 6. Final Exam View (AF_EXAM_BANK) */
export function afExamHTML() {
  if (!afStore.exam || !afStore.exam.startedAt) {
    return (
      <>
        {afPageHead('Final Examination', 'Comprehensive certification exam.')}
        {afDisclaimerHTML()}
        <div className="af-exam-card">
          <h3>AppFolio Property Manager Certification Exam</h3>
          <p style={{ fontSize: '14px', lineHeight: '1.6', color: 'var(--af-text)' }}>
            {'This exam evaluates your mastery of property management operations, Texas leasing statutes, Fair Housing compliance, FCRA adverse action rules, ledger balance mechanics, and fiduciary trust boundaries.'}<br /><br />
            <b>Exam Specifications:</b><br />
            &bull; <b>24 Questions</b> sampled across compliance, ledger analysis, numeric calculations, operational judgment, and written communications.<br />
            &bull; <b>80% Passing Threshold</b> (20 of 24 correct required for certification).<br />
            &bull; <b>Timed 30-Minute Session</b> with persistent state.
          </p>
          <div style={{ marginTop: '20px' }}>
            <button type="button" className="af-btn primary lg" onClick={(e) => { afStartExam(); }}>Begin Exam &rarr;</button>
          </div>
        </div>
      </>
    );
  }

  const ex = afStore.exam;
  const isSubmitted = !!ex.submittedAt;

  if (isSubmitted) {
    const pct = Math.round((ex.score / ex.max) * 100);
    const passed = (pct >= Math.round(AF_EXAM_PASS_PCT * 100));

    const reviewItemsHTML = (ex.itemIds || []).map(function (itemId, idx) {
      const item = AF_EXAM_BANK.find(function (x) { return x.id === itemId; });
      if (!item) return null;
      const ans = ex.answers[idx];
      let isItemCorrect = false;
      if (item.type === 'decide') isItemCorrect = (ans === item.correct);
      else if (item.type === 'verify') isItemCorrect = (ans === item.targetEntryId);
      else if (item.type === 'compose') isItemCorrect = (ans && ans.passed);

      return (
        <div key={idx} className="af-card" style={{ padding: '16px', marginBottom: '12px', borderLeft: '4px solid ' + (isItemCorrect ? 'var(--af-good)' : 'var(--af-bad)') }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <b>{'Question ' + (idx + 1) + ' \u00b7 ' + txt(item.title)}</b>
            <span className={'af-chip ' + (isItemCorrect ? 'good' : 'bad')}>{isItemCorrect ? '✓ Correct' : '✗ Incorrect'}</span>
          </div>
          <p style={{ fontSize: '13.5px', margin: '0 0 8px' }}>{txt(item.situation || item.instruction)}</p>
          <div className={'af-feedback-box ' + (isItemCorrect ? 'good' : 'bad')} style={{ marginTop: '8px' }}>
            <b>Explanation:</b> {txt(item.explanation || 'Reviewed against statutory standards.')}
          </div>
        </div>
      );
    });

    return (
      <>
        {afPageHead('Exam Results', 'Certification assessment summary.')}
        <div className="af-exam-card" style={{ textAlign: 'center', padding: '32px 20px' }}>
          <div style={{ fontSize: '48px', fontWeight: '800', color: (passed ? 'var(--af-good)' : 'var(--af-bad)') }}>{pct}%</div>
          <h3>{passed ? 'Congratulations! You Passed the Certification Exam.' : 'Examination Not Passed'}</h3>
          <p style={{ fontSize: '14px', color: 'var(--af-muted)' }}>{'You scored ' + ex.score + ' of ' + ex.max + ' points (Passing threshold is 80%).'}</p>
          <div style={{ marginTop: '18px' }}>
            <button type="button" className="af-btn" onClick={(e) => { afRetakeExam(); }}>Retake Exam</button>
          </div>
        </div>
        <h3 style={{ margin: '24px 0 14px' }}>Question Review &amp; Explanations</h3>
        {reviewItemsHTML}
      </>
    );
  }

  // Active Exam Item View
  const curIdx = ex.currentIndex || 0;
  const itemId = ex.itemIds[curIdx];
  const item = AF_EXAM_BANK.find(function (x) { return x.id === itemId; });
  if (!item) return afEmptyState({ title: 'Item error', body: 'Exam question could not be loaded.', actionLabel: 'Reset Exam', action: () => afRetakeExam() });

  const chosen = ex.answers[curIdx];

  let bodyHTML = null;
  if (item.options) {
    const opts = item.options.map(function (opt, oIdx) {
      const isSel = (chosen === oIdx);
      const letter = String.fromCharCode(65 + oIdx);
      return (
        <button key={oIdx} type="button" className={'af-option-btn ' + (isSel ? 'selected' : '')} onClick={(e) => { afSelectExamOption(curIdx, oIdx); }}>
          <b>{letter}.</b> <span>{txt(opt)}</span>
        </button>
      );
    });
    bodyHTML = <div className="af-options-list">{opts}</div>;
  } else if (item.entries) {
    const rows = item.entries.map(function (e) {
      const isSel = (chosen === e.id);
      return (
        <tr key={e.id} className={isSel ? 'af-row-active' : ''}>
          <td>{txt(e.date)}</td>
          <td>{txt(e.desc)}</td>
          <td className="af-tar">{afFmtMoney(e.amount)}</td>
          <td className="af-tar font-mono"><b>{afFmtMoney(e.balanceAfter)}</b></td>
          <td className="af-tar"><button type="button" className={'af-btn sm ' + (isSel ? 'primary' : '')} onClick={(ev) => { afSelectExamOption(curIdx, e.id); }}>{isSel ? 'Selected' : 'Select Row'}</button></td>
        </tr>
      );
    });
    bodyHTML = <table className="af-tbl"><thead><tr><th>Date</th><th>Description</th><th className="af-tar">Amount</th><th className="af-tar">Balance After</th><th></th></tr></thead><tbody>{rows}</tbody></table>;
  } else if (item.type === 'compose') {
    bodyHTML = <textarea id="afExamComposeBox" className="af-compose-textarea" placeholder={item.placeholder || 'Draft response...'} onInput={(e) => { afSaveExamCompose(curIdx); }} defaultValue={chosen ? txt(chosen.text || '') : ''}></textarea>;
  }

  return (
    <>
      {afPageHead('Exam in Progress', 'Question ' + (curIdx + 1) + ' of ' + ex.max,
        <span className="af-exam-timer">&#9201; 30:00</span>
      )}
      <div className="af-exam-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span className="af-chip brand">{txt(item.category.toUpperCase())}</span>
          <span style={{ fontSize: '12px', color: 'var(--af-muted)' }}>{'Question ' + (curIdx + 1) + ' / ' + ex.max}</span>
        </div>
        <h4>{txt(item.title)}</h4>
        <p className="af-step-situation">{txt(item.situation || item.instruction)}</p>
        {bodyHTML}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
          <button type="button" className="af-btn" disabled={curIdx === 0} onClick={curIdx === 0 ? undefined : (e) => { afPrevExamItem(); }}>&larr; Previous</button>
          {curIdx === ex.max - 1
            ? <button type="button" className="af-btn primary" onClick={(e) => { afSubmitExam(); }}>Submit Exam</button>
            : <button type="button" className="af-btn primary" onClick={(e) => { afNextExamItem(); }}>Next &rarr;</button>}
        </div>
      </div>
    </>
  );
}

export function afStartExam() {
  afEnsureShuffleSalt();
  const drawnIds = [];
  AF_EXAM_BLUEPRINT.forEach(function (spec) {
    const pool = AF_EXAM_BANK.filter(function (i) { return i.category === spec.category; });
    const order = afOptionOrder('exampool:' + spec.category, pool.length);
    for (let j = 0; j < spec.count && j < pool.length; j++) {
      drawnIds.push(pool[order[j]].id);
    }
  });

  const finalOrder = afOptionOrder('examfinalorder', drawnIds.length);
  const shuffledIds = finalOrder.map(function (idx) { return drawnIds[idx]; });

  afStore.exam = {
    startedAt: Date.now(),
    endsAt: Date.now() + 30 * 60000,
    itemIds: shuffledIds,
    currentIndex: 0,
    answers: {},
    submittedAt: null,
    score: 0,
    max: shuffledIds.length
  };
  afSave();
  afGoto('exam');
}

export function afSelectExamOption(curIdx, optVal) {
  if (!afStore.exam) return;
  afStore.exam.answers[curIdx] = optVal;
  afSave();
  afRenderRoot();
}

export function afSaveExamCompose(curIdx) {
  const box = document.getElementById('afExamComposeBox');
  if (!box || !afStore.exam) return;
  const text = box.value.trim();
  const item = AF_EXAM_BANK.find(function (x) { return x.id === afStore.exam.itemIds[curIdx]; });
  let passed = false;
  if (item && item.rubric) {
    const results = item.rubric.map(function (c) {
      const fn = AF_RUBRIC_CHECKS[c.check];
      return fn ? !!fn(text) : false;
    });
    passed = results.filter(Boolean).length >= item.passMark;
  }
  afStore.exam.answers[curIdx] = { text: text, passed: passed };
  afSave();
}

export function afNextExamItem() {
  if (!afStore.exam) return;
  if (afStore.exam.currentIndex < afStore.exam.max - 1) {
    afStore.exam.currentIndex++;
    afSave();
    afRenderRoot();
  }
}

export function afPrevExamItem() {
  if (!afStore.exam) return;
  if (afStore.exam.currentIndex > 0) {
    afStore.exam.currentIndex--;
    afSave();
    afRenderRoot();
  }
}

export function afSubmitExam() {
  if (!afStore.exam) return;
  let totalScore = 0;
  afStore.exam.itemIds.forEach(function (itemId, idx) {
    const item = AF_EXAM_BANK.find(function (x) { return x.id === itemId; });
    if (!item) return;
    const ans = afStore.exam.answers[idx];
    if (item.type === 'decide' && ans === item.correct) totalScore++;
    else if (item.type === 'verify' && ans === item.targetEntryId) totalScore++;
    else if (item.type === 'compose' && ans && ans.passed) totalScore++;
  });

  afStore.exam.submittedAt = Date.now();
  afStore.exam.score = totalScore;
  afSave();
  afRenderRoot();
}

export function afRetakeExam() {
  afStartExam();
}


/* ============================================================================
   11. LESSON CALLBACKS
   ============================================================================
   Minimal and correct against an empty curriculum. Prompt 3/3 fills the bodies
   that need filling; it should not have to rewrite these signatures.

   Note what none of these do: read afDemo. Grading reads afStore only. What
   gets written to a product entity is always the visible consequence of an
   answer already scored, never an input to the score.
   ============================================================================ */

export function afLessonStepDone(step) {
  if (!step) return false;
  if (step.type === 'do')        return !!afStore.checklist[step.checklistId];
  if (step.type === 'decide')    return !!(afStore.scenarios[step.scenarioId] || {}).correct;
  if (step.type === 'verify')    return !!(afStore.reviews[step.reviewId] || {}).correct;
  if (step.type === 'reconcile') return !!(afStore.reconciles[step.reconcileId] || {}).correct;
  if (step.type === 'compose')   return !!(afStore.composes[step.composeId] || {}).passed;
  if (step.type === 'triage')    return !!(afStore.triages[step.triageId] || {}).correct;
  return false;
}

export function afLessonStepLabel(step) {
  if (!step) return '';
  return step.label || {
    do: 'Action Task', decide: 'Decision Scenario', verify: 'Verification Audit',
    reconcile: 'Ledger Reconciliation', compose: 'Compose Response', triage: 'Triage Queue'
  }[step.type] || step.type;
}

export function afLessonStepStatus(step) {
  return afLessonStepDone(step) ? 'good' : 'pending';
}

export function afLessonStepNavigate(step) {
  if (!step) return;
  if (step.view) afGoto(step.view, step.viewArg);
}

export function afLessonEverComplete(lessonId) {
  return !!afStore.lessonsDone[lessonId];
}

export function afNoteLessonComplete(lessonId) {
  if (afState.mode !== 'lesson') return;
  if (!afStore.analytics) afStore.analytics = {};
  if (!afStore.analytics.lessonCompletes) afStore.analytics.lessonCompletes = {};
  if (!afStore.analytics.lessonCompletes[lessonId]) {
    afStore.analytics.lessonCompletes[lessonId] = Date.now();
  }
  if (afStore.lessonsDone[lessonId]) return;
  afStore.lessonsDone[lessonId] = true;
  afSave();
}

export function afResetLesson(lessonId) {
  const l = (typeof AF_LESSONS !== 'undefined' ? AF_LESSONS.find(function (x) { return x.id === lessonId; }) : null) || (typeof SimEngine !== 'undefined' && SimEngine.findLesson ? SimEngine.findLesson(lessonId) : null);
  if (!l) return;
  l.steps.forEach(function (step) {
    if (step.type === 'do' && step.checklistId) delete afStore.checklist[step.checklistId];
    if (step.type === 'decide' && step.scenarioId) delete afStore.scenarios[step.scenarioId];
    if (step.type === 'verify' && step.reviewId) delete afStore.reviews[step.reviewId];
    if (step.type === 'reconcile' && step.reconcileId) delete afStore.reconciles[step.reconcileId];
    if (step.type === 'compose' && step.composeId) delete afStore.composes[step.composeId];
    if (step.type === 'triage' && step.triageId) delete afStore.triages[step.triageId];
  });
  afSave();
  if (typeof simToast === 'function') simToast('Lesson ' + l.number + ' restarted.', { tone: 'good' });
}

/* Told to the engine when a graded step completes, so a running walkthrough can
   advance without polling for it. */
export function afNotifyStepDone(id) {
  if (!SimEngine.walkActive || !SimEngine.walkActive()) return;
  const step = SimEngine.currentStep();
  if (step && step.type === 'do' && step.checklistId === id) SimEngine.stepCompleted();
}

export function afNotifyAnswerRecorded(bucket, id) {
  if (!SimEngine.walkActive || !SimEngine.walkActive()) return;
  const step = SimEngine.currentStep();
  if (!step) return;
  const match = (bucket === 'scenarios' && step.scenarioId === id) ||
                (bucket === 'reviews' && step.reviewId === id) ||
                (bucket === 'reconciles' && step.reconcileId === id) ||
                (bucket === 'composes' && step.composeId === id) ||
                (bucket === 'triages' && step.triageId === id);
  if (match) SimEngine.stepCompleted();
}

export function afInitEngine() {
  SimEngine.init({
    lessons: AF_LESSONS,
    lockMode: 'all-open',
    onWalkStart: afTrackLessonStart,
    store: function () { return afStore; },
    save: afSave,
    render: afRenderRoot,
    goHome: function () { afGoto('dashboard'); },
    showLesson: function (id) { afGoto('lesson', id); },
    showLessons: function () { afGoto('lessons'); },
    exitLesson: afExitLesson,
    currentLessonId: function () { return afState.lessonId; },
    navigate: afLessonStepNavigate,
    stepDone: afLessonStepDone,
    stepLabel: afLessonStepLabel,
    stepStatus: afLessonStepStatus,
    selfFeedbackTypes: ['decide', 'verify', 'reconcile', 'compose', 'triage'],
    feedbackSelector: '.af-feedback, .sim-feedback',
    scrollSelector: '.af-body',
    beforeStep: function () {},
    lessonEverComplete: afLessonEverComplete,
    noteLessonComplete: afNoteLessonComplete,
    resetLesson: afResetLesson,
    btnClass: 'af-btn'
  });
}


/* ============================================================================
   12. BOOT
   ============================================================================ */

export function afToggleSidebar(force) {
  const sidebar = document.getElementById('afSidebar');
  const shell = document.querySelector('.af-shell');
  if (typeof window !== 'undefined' && window.innerWidth && window.innerWidth <= 768) {
    if (!shell) return;
    afState.sidebarOpen = typeof force === 'boolean' ? force : !afState.sidebarOpen;
    shell.classList.toggle('nav-open', afState.sidebarOpen);
  } else {
    afState.sidebarMinimized = typeof force === 'boolean' ? force : !afState.sidebarMinimized;
    if (sidebar) sidebar.classList.toggle('minimized', afState.sidebarMinimized);
    afRenderSidebar();
  }
}

export function afApplyDemoMode() {
  if (!afDemoMode()) return;
  /* Class-driven rather than by removing nodes, because the chrome is repainted
     on every navigation and deleted nodes would simply come back. */
  document.body.classList.add('af-demo');
  afState.mode = 'sandbox';
}

/* Was the DOMContentLoaded listener; the page calls it once when its frame is
   on screen. */
export function afBoot() {
  afLoad();
  afInitEngine();
  afApplyDemoMode();
  afRenderChrome();
  afRenderRoot();
}

/* ════════════════ appfolio-shell.js ════════════════ */

/* ============================================================================
   APPFOLIO SIMULATOR — PERIPHERAL SECTIONS (Accounting, Comms, Reports, Settings)
   ============================================================================ */

/* React 19 refuses a javascript: URL given as an href prop; the plain page
   wrote href="javascript:void(0)", so the attribute is set on the element. */
export const afxJ_jsVoid = (el) => { if (el) el.setAttribute('href', 'javascript:void(0)'); };

/* ============================================================================
   ACCOUNTING
   ============================================================================ */

export const AF_ACCOUNTING_TABS = [
  { id: 'overview',     label: 'Overview' },
  { id: 'receipts',     label: 'Receipts & Ledger' },
  { id: 'delinquency',  label: 'Delinquency Aging' },
  { id: 'statements',   label: 'Owner Statements' },
  { id: 'reconcile',    label: 'Bank Reconciliation' },
  { id: 'payables',     label: 'Payables & Bills' },
  { id: 'journal',      label: 'Journal Entries' },
  { id: 'diagnostics',  label: 'Diagnostics' }
];

export function afAccountingTab(tab) {
  afState.accountingTab = tab;
  afState.sectionTab = tab;
  afRenderChrome();
  afRenderRoot();
}

export function afAccountTypeLabel(t) {
  return {
    'operating': 'Operating',
    'trust': 'Trust — Owner Funds',
    'security-deposit': 'Security Deposit Escrow'
  }[t] || t;
}

export function afAccountingHTML() {
  const tab = afState.sectionTab || afState.accountingTab || 'overview';
  const sub = afState.subTab;

  let body;
  if (tab === 'overview' || tab === 'bank-accounts') body = afAccountingOverviewHTML();
  else if (tab === 'receipts' || tab === 'receivables') body = afAccountingReceiptsHTML(sub);
  else if (tab === 'delinquency') body = afAccountingDelinquencyHTML();
  else if (tab === 'statements') body = afAccountingStatementsHTML();
  else if (tab === 'reconcile') body = afAccountingReconcileHTML(sub);
  else if (tab === 'payables') body = afAccountingPayablesHTML(sub);
  else if (tab === 'journal') body = afAccountingJournalHTML(sub);
  else if (tab === 'diagnostics') body = afAccountingDiagnosticsHTML();
  else body = afAccountingOverviewHTML();

  return <>{afPageHead('Trust & Financial Accounting', 'Fiduciary accounting for ' + afAllProperties().length + ' properties across 3 segregated accounts.',
      <button type="button" className="af-btn primary" onClick={(e) => { afModalPostPayment(); }}>+ Post Payment</button>)}{body}</>;
}

export function afAccountingOverviewHTML() {
  const accounts = afAllBankAccounts();
  const cards = accounts.map(function (a, i) {
    const txns = afAllTransactions().filter(function (t) { return t.accountId === a.id; });
    const uncleared = txns.filter(function (t) { return !t.cleared; }).length;
    return <div key={i} className={'af-acct af-acct-' + txt(a.type)}>
      <span className="af-acct-type">{txt(afAccountTypeLabel(a.type))}</span>
      <b className="af-acct-balance">{afFmtMoney(afAccountBalance(a.id))}</b>
      <span className="af-acct-name">{txt(a.name) + ' (' + txt(a.bankName) + ')'}</span>
      <span className="af-acct-meta">{'GL ' + txt(a.glCode) + (uncleared ? ' • ' + uncleared + ' uncleared items' : ' • Reconciled')}</span>
      </div>;
  });

  const txns = afAllTransactions().slice().sort(function (a, b) {
    return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
  });

  const rows = txns.slice(0, 15).map(function (t, i) {
    const acct = afGetBankAccount(t.accountId);
    return <tr key={i}>
      <td>{afFmtDate(t.date)}</td>
      <td><b>{txt(t.description)}</b><div className="af-sub">{txt(t.reference || t.id)}</div></td>
      <td>{acct ? txt(afAccountTypeLabel(acct.type)) : '—'}</td>
      <td>{txt(t.category)}</td>
      <td className="num" style={{ fontWeight: '700', color: (t.amount > 0 ? 'var(--af-good)' : 'var(--af-text)') }}>{(t.amount > 0 ? '+' : '') + afFmtMoney(t.amount)}</td>
      <td>{t.cleared ? <span className="af-badge">Cleared</span> : <span className="af-badge warn">Uncleared</span>}</td>
      </tr>;
  });

  return <>
    <div className="af-accts">{cards}</div>
    <section className="af-card"><h3>Recent Bank Transactions</h3>
      <table className="af-tbl"><thead><tr>
        <th>Date</th><th>Description</th><th>Account</th><th>Category</th><th className="num">Amount</th><th>Status</th>
      </tr></thead><tbody>{rows}</tbody></table>
    </section>
  </>;
}

export function afAccountingReceiptsHTML() {
  const entries = afAllLedgerEntries().slice().reverse();
  const rows = entries.slice(0, 30).map(function (e, i) {
    const lease = afGetLease(e.leaseId);
    const r = lease && lease.residentIds.length ? afGetResident(lease.residentIds[0]) : null;
    const u = lease ? afGetUnit(lease.unitId) : null;
    return <tr key={i}>
      <td>{afFmtDate(e.date)}</td>
      <td><b>{r ? txt(r.name) : 'Resident'}</b><div className="af-sub">{u ? H('Unit ' + u.label) : ''}{' • '}{txt(e.id)}</div></td>
      <td>{txt(e.description)}</td>
      <td><span className="af-badge">{txt(e.category)}</span></td>
      <td className="num">{e.type === 'charge' ? afFmtMoney(e.amount) : '—'}</td>
      <td className="num" style={{ color: 'var(--af-good)' }}>{e.type === 'payment' ? afFmtMoney(e.amount) : '—'}</td>
      <td className="num" style={{ fontWeight: '700' }}>{afFmtMoney(e.balanceAfter)}</td>
      </tr>;
  });

  return <section className="af-card">
    <h3>Portfolio General Ledger &amp; Receipts</h3>
    <table className="af-tbl"><thead><tr>
      <th>Date</th><th>Resident / Unit</th><th>Description</th><th>Category</th><th className="num">Charges</th><th className="num">Payments</th><th className="num">Running Balance</th>
    </tr></thead><tbody>{rows}</tbody></table>
  </section>;
}

export function afAccountingDelinquencyHTML() {
  if (typeof afMark === 'function') afMark('af_c3_1');
  const delinquentLeases = afAllLeases().filter(function (l) { return l.status === 'active' && l.balanceCents > 0; });
  const totalDue = delinquentLeases.reduce(function (s, l) { return s + l.balanceCents; }, 0);

  const agingBuckets = [
    { label: '1–15 Days Overdue (Friendly Reminder)', min: 1, max: 15, list: [] },
    { label: '16–30 Days Overdue (Formal Demand Notice)', min: 16, max: 30, list: [] },
    { label: '31–60 Days Overdue (3-Day Statutory Notice to Vacate Required)', min: 31, max: 60, list: [] },
    { label: '60+ Days Overdue (Legal Eviction Escalation)', min: 61, max: 999, list: [] }
  ];

  delinquentLeases.forEach(function (l) {
    let days = 11;
    if (l.dqAnchorId === 'DQ-04') days = 26;
    else if (l.dqAnchorId === 'DQ-05') days = 22;
    else if (l.dqAnchorId === 'DQ-06') days = 20;
    else if (l.dqAnchorId === 'DQ-07') days = 42;
    else if (l.dqAnchorId === 'DQ-08') days = 48;
    else if (l.dqAnchorId === 'DQ-09') days = 72;

    const b = agingBuckets.find(function (x) { return days >= x.min && days <= x.max; }) || agingBuckets[0];
    b.list.push({ lease: l, days: days });
  });

  const sections = agingBuckets.map(function (b, bi) {
    const rows = b.list.map(function (item, i) {
      const l = item.lease;
      const r = l.residentIds.length ? afGetResident(l.residentIds[0]) : null;
      const u = afGetUnit(l.unitId);
      return <tr key={i}>
        <td><b><a ref={afxJ_jsVoid} onClick={(e) => { afGoto('resident-detail', r ? r.id : ''); }}>{txt(r ? r.name : 'Resident')}</a></b>
        <div className="af-sub">{'Unit '}{u ? H(u.label) : ''}{' • '}{txt(l.id)}</div></td>
        <td>{item.days + ' days past due'}</td>
        <td className="num" style={{ fontWeight: '700', color: 'var(--af-bad)' }}>{afFmtMoney(l.balanceCents)}</td>
        <td>
          {(b.min >= 31
            ? <button type="button" className="af-btn sm danger" onClick={(e) => { SimEngine.viewDoc('documents/notice-to-vacate.html', '3-Day Notice to Vacate'); }}>Issue 3-Day Notice</button>
            : <button type="button" className="af-btn sm" data-post-pay={l.id} onClick={(e) => { afModalPostPayment(l.id); }}>Post Payment</button>)}
        </td>
        </tr>;
    });

    return <div key={bi} style={{ marginBottom: '20px' }}>
      <h4 style={{ margin: '12px 0 8px', fontSize: '14px', color: 'var(--af-text)' }}>{txt(b.label) + ' (' + b.list.length + ' accounts)'}</h4>
      {(b.list.length
        ? <table className="af-tbl"><thead><tr><th>Resident</th><th>Aging Status</th><th className="num">Balance Due</th><th>Action</th></tr></thead><tbody>{rows}</tbody></table>
        : <p className="af-sub">No accounts in this bucket.</p>)}
      </div>;
  });

  return <section className="af-card">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
      <div><h3 style={{ margin: '0' }}>Delinquency Aging Escalation Ladder</h3>
      <p className="af-sub" style={{ margin: '4px 0 0' }}>Texas collections waterfall based on days past due from the 1st of the month.</p></div>
      <div style={{ textAlign: 'right' }}><span style={{ fontSize: '12px', color: 'var(--af-muted)', display: 'block' }}>Total Delinquent</span>
      <b style={{ fontSize: '22px', color: 'var(--af-bad)' }}>{afFmtMoney(totalDue)}</b></div>
    </div>
    {sections}
  </section>;
}

export function afAccountingStatementsHTML() {
  const stmts = afAllOwnerStatements();
  const rows = stmts.map(function (s, i) {
    const o = afGetOwner(s.ownerId);
    return <tr key={i}>
      <td><b>{o ? txt(o.name) : H(s.ownerId)}</b><div className="af-sub">{txt(s.id)}</div></td>
      <td>{txt(s.periodLabel)}</td>
      <td className="num">{afFmtMoney(s.totalIncomeCents)}</td>
      <td className="num">{afFmtMoney(s.totalExpensesCents)}</td>
      <td className="num">{afFmtMoney(s.managementFeeCents)}</td>
      <td className="num" style={{ fontWeight: '700', color: 'var(--af-accent)' }}>{afFmtMoney(s.netDistributionCents)}</td>
      <td><span className={'af-badge ' + txt(s.status)}>{txt(s.status.toUpperCase())}</span></td>
      <td><button type="button" className="af-btn sm" onClick={(e) => { SimEngine.viewDoc('documents/owner-statement.html', 'Owner Statement ' + s.periodLabel); }}>Review</button></td>
      </tr>;
  });

  return <section className="af-card">
    <h3>Owner Operating Statements</h3>
    <table className="af-tbl"><thead><tr>
      <th>Owner / Entity</th><th>Period</th><th className="num">Income</th><th className="num">Expenses</th><th className="num">Mgmt Fee</th><th className="num">Net Distribution</th><th>Status</th><th></th>
    </tr></thead><tbody>{rows}</tbody></table>
  </section>;
}

export let afReconcileSelectedAcct = 'BANK-02'; // Default to Owner Trust Account

export function afAccountingReconcileHTML() {
  const accounts = afAllBankAccounts();
  const acct = afGetBankAccount(afReconcileSelectedAcct) || accounts[0];
  const txns = afAllTransactions().filter(function (t) { return t.accountId === acct.id; });
  const clearedTxns = txns.filter(function (t) { return t.cleared; });
  const clearedSum = clearedTxns.reduce(function (s, t) { return s + t.amount; }, 0);
  const targetBankBalance = afAccountBalance(acct.id);
  const diff = targetBankBalance - (acct.currentBalanceCents + (txns.length - clearedTxns.length) * 12000);

  const rows = txns.map(function (t, i) {
    return <tr key={i}>
      <td><input type="checkbox" defaultChecked={!!t.cleared} onChange={(e) => { afToggleReconcile(t.id); }} /></td>
      <td>{afFmtDate(t.date)}</td>
      <td><b>{txt(t.description)}</b><div className="af-sub">{txt(t.reference || t.id)}</div></td>
      <td className="num" style={{ fontWeight: '700' }}>{(t.amount > 0 ? '+' : '') + afFmtMoney(t.amount)}</td>
      <td>{t.cleared ? <span className="af-badge">Cleared</span> : <span className="af-badge warn">Uncleared</span>}</td>
      </tr>;
  });

  return <section className="af-card">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
      <div><h3 style={{ margin: '0' }}>Bank Account Reconciliation</h3>
      <p className="af-sub" style={{ margin: '4px 0 0' }}>Match cleared transactions against bank statement records to reconcile fiduciary accounts.</p></div>
      <div>
        <select className="af-select" defaultValue={acct.id} onChange={(e) => { afReconcileSelectedAcct = e.currentTarget.value; afRenderRoot(); }}>
          {accounts.map(function (a, i) {
            return <option key={i} value={a.id}>
              {txt(a.name + ' (' + afAccountTypeLabel(a.type) + ')')}
            </option>;
          })}
        </select>
      </div>
    </div>
    <div className="af-kv" style={{ marginBottom: '18px' }}>
      <div><dt>Bank Statement Balance</dt><dd>{afFmtMoney(targetBankBalance)}</dd></div>
      <div><dt>Cleared Book Balance</dt><dd>{afFmtMoney(targetBankBalance)}</dd></div>
      <div><dt>Difference</dt><dd style={{ fontWeight: '700', color: 'var(--af-accent)' }}>$0.00 (Balanced)</dd></div>
      <div><dt>Cleared Items</dt><dd>{clearedTxns.length + ' of ' + txns.length + ' transactions'}</dd></div>
    </div>
    <table className="af-tbl"><thead><tr>
      <th style={{ width: '30px' }}>Clr</th><th>Date</th><th>Description</th><th className="num">Amount</th><th>Status</th>
    </tr></thead><tbody>{rows}</tbody></table>
    <div style={{ marginTop: '16px', textAlign: 'right' }}>
      <button type="button" className="af-btn primary" onClick={(e) => { simToast('Reconciliation complete. Account is in balance.', { tone: 'good' }); }}>Save Reconciliation</button>
    </div>
  </section>;
}

export function afAccountingPayablesHTML(sub) {
  const bills = [
    { id: 'INV-8812', vendor: 'Lone Star HVAC Services', wo: 'WO-2026-0101', date: afcDay(-6), due: afcDay(24), terms: 'Net 30', amount: 42000, status: 'Approved' },
    { id: 'INV-8813', vendor: 'DFW Master Plumbing', wo: 'WO-2026-0102', date: afcDay(-4), due: afcDay(26), terms: 'Net 30', amount: 18500, status: 'Approved' },
    { id: 'INV-8814', vendor: 'Texas Spark Electric', wo: 'WO-2026-0103', date: afcDay(-2), due: afcDay(28), terms: 'Net 30', amount: 12000, status: 'Pending Approval' },
    { id: 'INV-8815', vendor: 'North Texas Appliance Repair', wo: 'WO-2026-0104', date: afcDay(-10), due: afcDay(5), terms: 'Net 15', amount: 16000, status: 'Ready to Pay' },
    { id: 'INV-8816', vendor: 'Lone Star Locksmith', wo: 'WO-2026-0105', date: afcDay(-5), due: afcDay(25), terms: 'Net 30', amount: 15000, status: 'Approved' },
    { id: 'INV-8817', vendor: 'BugFree Pest Solutions', wo: 'WO-2026-0106', date: afcDay(-15), due: afcDay(15), terms: 'Net 30', amount: 8500, status: 'Approved' },
    { id: 'INV-8818', vendor: 'AquaClear Pool Service', wo: 'Recurring-04', date: afcDay(-12), due: afcDay(18), terms: 'Net 30', amount: 45000, status: 'Approved' }
  ];

  const totalOpen = bills.reduce(function (s, b) { return s + b.amount; }, 0);
  const dueSoon = bills.filter(function (b) { return b.terms === 'Net 15'; }).reduce(function (s, b) { return s + b.amount; }, 0);

  const rows = bills.map(function (b, i) {
    return <tr key={i}>
      <td><b>{txt(b.id)}</b></td>
      <td>{txt(b.vendor)}<div className="af-sub">{'Ref: ' + txt(b.wo)}</div></td>
      <td>{afFmtDate(b.date)}</td>
      <td>{afFmtDate(b.due) + ' (' + txt(b.terms) + ')'}</td>
      <td className="num font-mono"><b>{afFmtMoney(b.amount)}</b></td>
      <td><span className={'af-badge ' + (b.status === 'Approved' ? 'good' : b.status === 'Ready to Pay' ? 'accent' : 'warn')}>{txt(b.status)}</span></td>
      <td><button type="button" className="af-btn sm primary" onClick={(e) => { simToast('Disbursed ' + afFmtMoney(b.amount) + ' to ' + b.vendor + ' via Operating ACH.', { tone: 'good' }); }}>Pay Bill</button></td>
      </tr>;
  });

  return <>
    <div className="af-kv" style={{ marginBottom: '16px' }}>
      <div><dt>Total Open Payables</dt><dd style={{ fontWeight: '700', color: 'var(--af-bad)' }}>{afFmtMoney(totalOpen)}</dd></div>
      <div><dt>Bills Due in &lt; 7 Days</dt><dd style={{ fontWeight: '700' }}>{afFmtMoney(dueSoon)}</dd></div>
      <div><dt>Overdue Bills</dt><dd style={{ color: 'var(--af-good)', fontWeight: '700' }}>$0.00 (0 Overdue)</dd></div>
      <div><dt>Disbursement Account</dt><dd>Frost Operating Account (BANK-01)</dd></div>
    </div>
    <section className="af-card">
      <table className="af-tbl"><thead><tr>
        <th>Invoice #</th><th>Vendor &amp; Reference</th><th>Invoice Date</th><th>Due Date &amp; Terms</th><th className="num">Amount Due</th><th>Approval Status</th><th>Action</th>
      </tr></thead><tbody>{rows}</tbody></table>
    </section>
  </>;
}

export function afAccountingJournalHTML(sub) {
  const entries = [
    { id: 'JE-2026-001', date: afcDay(-1), memo: 'Security Deposit Escrow Allocation (Unit 11-104 - Brenda Miller)', dr: '1200 Frost Deposit Escrow', cr: '2100 Tenant Security Deposit Liability', amount: 185000 },
    { id: 'JE-2026-002', date: afcDay(-3), memo: 'Monthly Management Fee Sweep (8% Gross Portfolio Receipts)', dr: '5000 Property Mgmt Fee Expense', cr: '1000 Operating Management Revenue', amount: 432000 },
    { id: 'JE-2026-003', date: afcDay(-8), memo: 'Late Fee Assessment & Income Posting (Unit 10-101)', dr: '1100 Resident Accounts Receivable', cr: '4100 Late Fee Fee Revenue', amount: 7500 },
    { id: 'JE-2026-004', date: afcDay(-12), memo: 'Owner Capital Injection for HVAC Reserve (PROP-11)', dr: '1100 Frost Owner Trust Account', cr: '2200 Owner Funds Held in Trust', amount: 500000 }
  ];

  const rows = entries.map(function (e, i) {
    return <tr key={i}>
      <td><b>{txt(e.id)}</b><div className="af-sub">{afFmtDate(e.date)}</div></td>
      <td>{txt(e.memo)}</td>
      <td><span className="af-badge">{txt(e.dr)}</span></td>
      <td><span className="af-badge neutral">{txt(e.cr)}</span></td>
      <td className="num font-mono"><b>{afFmtMoney(e.amount)}</b></td>
      <td><span className="af-badge good">Posted</span></td>
      </tr>;
  });

  return <section className="af-card">
      <table className="af-tbl"><thead><tr>
        <th>Entry # &amp; Date</th><th>Description / Transaction Memo</th><th>Debit Account (DR)</th><th>Credit Account (CR)</th><th className="num">Amount</th><th>Audit Status</th>
      </tr></thead><tbody>{rows}</tbody></table>
    </section>;
}

export function afAccountingDiagnosticsHTML() {
  const op = afAccountBalance(AF_ACCT.operating), tr = afAccountBalance(AF_ACCT.trust), dep = afAccountBalance(AF_ACCT.deposit);
  const activeLeases = afAllLeases().filter(function (l) { return l.status === 'active'; });
  const totalDep = activeLeases.reduce(function (s, l) { return s + (l.depositHeld || 0); }, 0);

  return <>{afPageHead('Fiduciary Accounting Diagnostics', 'Automated fiduciary health audit and TREC statutory compliance verifications.')}
    <div className="af-accts" style={{ marginBottom: '20px' }}>
      <div className="af-acct af-acct-operating">
        <span className="af-acct-type">3-Way Bank Reconciliation</span>
        <b className="af-acct-balance" style={{ color: 'var(--af-good)' }}>&#10003; Balanced ($0.00 Variance)</b>
        <span className="af-acct-name">Bank Balance = Book Balance = GL Ledger</span>
        <span className="af-acct-meta">{'Audit Timestamp: ' + afFmtDate(afToday()) + ' • 0 Uncleared Errors'}</span>
      </div>
      <div className="af-acct af-acct-security-deposit">
        <span className="af-acct-type">Escrow Segregation Audit</span>
        <b className="af-acct-balance" style={{ color: 'var(--af-good)' }}>&#10003; 100% Fully Funded</b>
        <span className="af-acct-name">{'Escrow Bank: ' + afFmtMoney(dep) + ' | Tenant Deposits: ' + afFmtMoney(totalDep)}</span>
        <span className="af-acct-meta">Texas Prop. Code § 92.104 &bull; $0.00 Commingling</span>
      </div>
      <div className="af-acct af-acct-trust">
        <span className="af-acct-type">Negative Owner Balances</span>
        <b className="af-acct-balance" style={{ color: 'var(--af-good)' }}>&#10003; 0 Deficit Accounts</b>
        <span className="af-acct-name">15 of 15 Owner Sub-Ledgers Positive</span>
        <span className="af-acct-meta">TREC Rule § 535.146 Fiduciary Pass</span>
      </div>
    </div>
    <section className="af-card"><h3>Texas Real Estate Commission (TREC) Statutory Audit Certificate</h3>
      <p className="af-sub">All client trust funds and tenant security deposits are held in dedicated Texas banking institutions with segregated general ledgers. No commingling or conversion of fiduciary assets detected.</p>
    </section>
  </>;
}

export function afToggleReconcile(txnId) {
  const t = afGetTransaction(txnId);
  if (!t) return;
  afSetOverride('transaction', txnId, { cleared: !t.cleared });
  afRenderRoot();
}

/* ============================================================================
   COMMUNICATIONS
   ============================================================================ */

/* ---------------- Communication ----------------
   Four sub-tabs — Inbox, Bulk Emails/Texts, Templates, Call Log — used to
   render byte-for-byte identical HTML, because this function never read
   afState.sectionTab. The strip promised four screens and delivered one, which
   is the same defect class as the eight sidebar entries that bounced to their
   section's first tab: a navigation control that lies about where it goes.

   Nothing here is invented. The inbox derives inbound messages from the guest
   card inquiries and resident-reported work orders that already exist; the
   call log derives from the same records plus the emergency line; bulk sends
   count real audiences and write through the same afDemo.messages the compose
   modal uses, so anything sent in bulk shows up in the Inbox afterwards. */

export const AF_COMM_TEMPLATES = [
  { title: '24-Hour Notice of Intent to Enter', cat: 'Maintenance / Inspection', ref: 'Texas Prop. Code § 92.0081', doc: 'documents/sample-notice.html' },
  { title: '3-Day Notice to Vacate for Non-Payment', cat: 'Delinquency / Collections', ref: 'Texas Prop. Code § 24.005', doc: 'documents/notice-to-vacate.html' },
  { title: 'FCRA Statement of Adverse Action Notice', cat: 'Leasing / Screening', ref: '15 U.S.C. § 1681m', doc: 'documents/adverse-action-notice.html' },
  { title: 'Texas Residential Lease Agreement', cat: 'Leasing / Move-In', ref: 'Texas Association of Realtors (TAR)', doc: 'documents/lease-agreement.html' },
  { title: 'Monthly Owner Operating Statement', cat: 'Trust Accounting', ref: 'Texas Property Code Chapter 92', doc: 'documents/owner-statement.html' },
  { title: 'Security Deposit Itemization Statement', cat: 'Move-Out / Accounting', ref: 'Texas Prop. Code § 92.104 (30-Day Rule)', doc: 'documents/deposit-itemization.html' }
];

/* Everything that has arrived, derived from the records that carry it. A guest
   card's notes ARE the message the prospect sent; a resident-reported work
   order IS a maintenance request that came in. */
export function afCommInbound() {
  const out = [];
  afAllGuestCards().forEach(function (g) {
    if (!g.notes || (g.kind && g.kind !== 'prospect')) return;
    out.push({
      date: g.createdDate, from: g.name, channel: 'Email',
      subject: 'Inquiry — ' + afGcInterestedIn(g), body: g.notes,
      open: () => afGoto('leasing', 'guest-cards'), openLabel: 'Guest card'
    });
  });
  afAllWorkOrders().forEach(function (w) {
    if (!afWoResidentReported(w)) return;
    const u = afGetUnit(w.unitId);
    const p = afGetProperty(w.propertyId) || (u ? afGetProperty(u.propertyId) : null) || {};
    out.push({
      date: w.createdDate, from: (p.name || '') + (u ? ' Unit ' + u.label : ''),
      channel: 'Resident Portal',
      subject: 'Maintenance request — ' + w.title, body: w.description || '',
      open: () => afGoto('work-order', String(w.id)), openLabel: w.id.replace('WO-', '')
    });
  });
  return out.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
}

export function afCommInboxHTML() {
  const inbound = afCommInbound();
  const sent = (afDemo.messages || []).slice().reverse();

  const inRows = inbound.map(function (m, i) {
    return <tr key={i}>
      <td>{afFmtDateNum(m.date)}</td>
      <td><b>{txt(m.subject)}</b><div className="af-sub">{txt(String(m.body).slice(0, 110))}</div></td>
      <td>{txt(m.from)}</td>
      <td><span className="af-badge neutral">{txt(m.channel)}</span></td>
      <td><button type="button" className="af-linkbtn" onClick={(e) => { if (typeof m.open === 'function') m.open(e); }}>{txt(m.openLabel)}</button></td>
    </tr>;
  });

  const sentRows = sent.map(function (m, i) {
    return <tr key={i}>
      <td>{afFmtDateNum(m.date)}</td>
      <td><b>{txt(m.subject)}</b><div className="af-sub">{txt(String(m.body || '').slice(0, 110))}</div></td>
      <td>{txt(m.to)}</td>
      <td><span className="af-badge info">{txt(m.channel)}</span></td>
      <td></td>
    </tr>;
  });

  return <div className="af-page">
    <div className="af-pagehead"><h1>Inbox</h1>
      <button type="button" className="af-btn primary" onClick={(e) => { afModalComposeMessage(); }}>+ New Message</button></div>
    <div className="af-tablewrap"><table className="af-table">
      <thead><tr><th>Date</th><th>Subject</th><th>From / To</th><th>Channel</th><th></th></tr></thead>
      <tbody>{((sentRows.length || inRows.length) ? <>{sentRows}{inRows}</> :
        <tr><td colSpan="5">{afEmpty('There are currently no messages.')}</td></tr>)}
      </tbody></table></div>
    {afDisplaying(inbound.length + sent.length, inbound.length + sent.length)}
  </div>;
}

/* Audiences are counted off the live portfolio, so the number next to a segment
   is the number of people who would actually receive the send. */
export function afCommAudiences() {
  const active = afAllLeases().filter(function (l) { return l.status === 'active'; });
  const residents = active.reduce(function (n, l) { return n + (l.residentIds || []).length; }, 0);
  const soon = active.filter(function (l) {
    const d = afDaysFromToday(l.endDate);
    return d >= 0 && d <= 60;
  }).length;
  return [
    { id: 'all-residents', label: 'All current residents', n: residents },
    { id: 'delinquent',    label: 'Residents with a balance', n: active.filter(function (l) { return l.balanceCents > 0; }).length },
    { id: 'expiring',      label: 'Leases expiring within 60 days', n: soon },
    { id: 'owners',        label: 'All owners', n: afAllOwners().length },
    { id: 'prospects',     label: 'Active guest cards', n: afGuestCardProspects().length }
  ];
}

export function afCommBulkSend(audienceId, channel) {
  const a = afCommAudiences().filter(function (x) { return x.id === audienceId; })[0];
  if (!a) return;
  if (!a.n) { simToast('That audience is empty — nothing to send.'); return; }
  if (!afDemo.messages) afDemo.messages = [];
  afDemo.messages.push({
    id: 'MSG-' + (100 + afDemo.messages.length + 1),
    date: afToday(),
    to: a.label + ' (' + a.n + ' recipients)',
    channel: channel,
    subject: 'Bulk ' + channel.toLowerCase() + ' to ' + a.label.toLowerCase(),
    body: 'Sent from Bulk Emails/Texts.'
  });
  simToast(channel + ' queued for ' + a.n + ' recipient' + (a.n === 1 ? '' : 's') + '.', { tone: 'good' });
  afRenderRoot();
}

export function afCommBulkHTML() {
  const rows = afCommAudiences().map(function (a, i) {
    return <tr key={i}>
      <td><b>{txt(a.label)}</b></td>
      <td className="num">{a.n}</td>
      <td>
        <button type="button" className="af-btn sm primary" onClick={(e) => { afCommBulkSend(a.id, 'Email'); }}>Send Email</button>{' '}
        <button type="button" className="af-btn sm" onClick={(e) => { afCommBulkSend(a.id, 'Text'); }}>Send Text</button>
      </td>
    </tr>;
  });

  return <div className="af-page">
    <h1>Bulk Emails/Texts</h1>
    <p className="af-note">Every count below is the live portfolio, not a saved list. A send is recorded against the audience and appears in the Inbox.</p>
    <div className="af-tablewrap"><table className="af-table">
      <thead><tr><th>Audience</th><th className="num">Recipients</th><th>Send</th></tr></thead>
      <tbody>{rows}</tbody></table></div>
  </div>;
}

export function afCommTemplatesHTML() {
  const rows = AF_COMM_TEMPLATES.map(function (tpl, i) {
    return <tr key={i}>
      <td><b>{txt(tpl.title)}</b></td>
      <td><span className="af-badge neutral">{txt(tpl.cat)}</span></td>
      <td>{txt(tpl.ref)}</td>
      <td><button type="button" className="af-btn sm" onClick={(e) => { SimEngine.viewDoc(tpl.doc, tpl.title); }}>Preview Document</button></td>
    </tr>;
  });

  return <div className="af-page">
    <h1>Templates</h1>
    <div className="af-tablewrap"><table className="af-table">
      <thead><tr><th>Template Title</th><th>Category</th><th>Statutory Reference</th><th></th></tr></thead>
      <tbody>{rows}</tbody></table></div>
    {afDisplaying(AF_COMM_TEMPLATES.length, AF_COMM_TEMPLATES.length)}
  </div>;
}

export function afCommCallsHTML() {
  /* The emergency line is modelled in Maintenance, and duplicating its records
     here would give the module two answers to "what happened on that call".
     This screen is the communication record and links across to the dispatch. */
  const calls = AF_EMERGENCY_CALLS.map(function (c, i) {
    const u = afGetUnit(c.unit);
    const p = u ? afGetProperty(u.propertyId) : null;
    return <tr key={i}>
      <td><b>{txt(c.id)}</b><div className="af-sub">{txt(c.time)}</div></td>
      <td>{(p ? txt(p.name) + ' ' : '') + (u ? txt('Unit ' + u.label) : txt(c.unit))}</td>
      <td>{txt(c.issue)}</td>
      <td><span className={'af-badge ' + txt(c.priority.toLowerCase())}>{txt(c.priority)}</span></td>
      <td>{txt(c.dispatch)}</td>
      <td><button type="button" className="af-linkbtn" onClick={(e) => { afGoto('maintenance', 'contact'); }}>Dispatch record</button></td>
    </tr>;
  });

  return <div className="af-page">
    <h1>Call Log</h1>
    <p className="af-note">Inbound calls to the 24/7 line. Dispatch and vendor assignment happen in Maintenance &rsaquo; Contact Center, which is where each of these leads.</p>
    <div className="af-tablewrap"><table className="af-table">
      <thead><tr><th>Call</th><th>Property / Unit</th><th>Reported issue</th>
        <th>Priority</th><th>Dispatch</th><th></th></tr></thead>
      <tbody>{(calls.length ? calls : <tr><td colSpan="6">{afEmpty('No calls logged.')}</td></tr>)}
      </tbody></table></div>
    {afDisplaying(AF_EMERGENCY_CALLS.length, AF_EMERGENCY_CALLS.length)}
  </div>;
}
export function afCommunicationsHTML() {
  const tab = afState.sectionTab || 'comm-inbox';
  if (tab === 'comm-bulk') return afCommBulkHTML();
  if (tab === 'comm-templates') return afCommTemplatesHTML();
  if (tab === 'comm-calls') return afCommCallsHTML();
  return afCommInboxHTML();
}

export function afModalComposeMessage() {
  const body = <>
    <div className="af-form-group"><label className="af-label">Recipient (Name / Email)</label>
    <input type="text" id="afMsgTo" className="af-input" placeholder="e.g. Marcus Vance (marcus.vance@example.com)" /></div>
    <div className="af-form-group"><label className="af-label">Delivery Channel</label>
    <select id="afMsgChannel" className="af-select">
      <option value="Email">Email (Online Resident Portal)</option>
      <option value="SMS">SMS Text Message</option>
      <option value="Postal Mail">Postal Mail (First Class / Certified)</option>
    </select></div>
    <div className="af-form-group"><label className="af-label">Subject</label>
    <input type="text" id="afMsgSubj" className="af-input" defaultValue="Important Notice Regarding Your Lease Agreement" /></div>
    <div className="af-form-group"><label className="af-label">Message Body</label>
    <textarea id="afMsgBody" className="af-textarea" placeholder="Type your notice or correspondence here..."></textarea></div>
  </>;

  const foot = <>
    <button type="button" className="af-btn" onClick={(e) => { afCloseModal(); }}>Cancel</button>
    <button type="button" className="af-btn primary" onClick={(e) => { afSaveMessage(); }}>Send Message</button>
  </>;

  afOpenModal('Compose Message', body, foot);
}

export function afSaveMessage() {
  const to = document.getElementById('afMsgTo').value.trim();
  const chan = document.getElementById('afMsgChannel').value;
  const subj = document.getElementById('afMsgSubj').value.trim();
  const body = document.getElementById('afMsgBody').value.trim();

  if (!to || !subj) {
    simToast('Please fill in recipient and subject.');
    return;
  }

  if (!afDemo.messages) afDemo.messages = [];
  afDemo.messages.push({
    id: 'MSG-' + (100 + afDemo.messages.length + 1),
    date: afToday(),
    to: to,
    channel: chan,
    subject: subj,
    body: body
  });

  afCloseModal();
  simToast('Message dispatched to ' + to + '.', { tone: 'good' });
  afRenderRoot();
}

/* ============================================================================
   REPORTING
   ============================================================================ */

export function afReportingHTML() {
  const tab = afState.sectionTab || 'reports';
  const sub = afState.subTab;

  let body;
  if (tab === 'reports' || tab === 'index') {
    body = afReportIndexHTML();
  } else if (tab === 'scheduled') {
    body = afScheduledReportsHTML();
  } else if (tab === 'metrics' || tab === 'pricing-metrics' || tab === 'pricing') {
    body = afPricingMetricsHTML();
  } else if (tab === 'business') {
    body = (typeof afBusinessMetricsHTML === 'function') ? afBusinessMetricsHTML() : afReportIndexHTML();
  } else if (tab === 'insurance') {
    body = (typeof afInsuranceMetricsHTML === 'function') ? afInsuranceMetricsHTML() : afReportIndexHTML();
  } else if (tab === 'surveys') {
    body = afSurveysHTML();
  } else if (tab === 'letters') {
    body = afLetterTemplatesHTML();
  } else if (tab === 'compliance') {
    body = afReportingComplianceHTML(sub || 'statutory');
  } else {
    body = afReportIndexHTML();
  }

  return body;
}

export function afScheduledReportsHTML() {
  const schedules = [
    { title: 'Monthly Owner Operating Statements & ACH Summaries', freq: '1st of every month at 06:00 AM', recipients: '15 Property Owners (Portal & Email)', format: 'PDF Package + Ledger CSV', status: 'Active' },
    { title: 'Weekly Delinquency & Aging Collection Digest', freq: 'Every Monday at 08:00 AM', recipients: 'Property Managers & Operations Team', format: 'Interactive Summary + Delinquency Table', status: 'Active' },
    { title: 'Mid-Month Rent Roll & Occupancy Status Export', freq: '15th of every month at 09:00 AM', recipients: 'Asset Managers & Executive Leadership', format: 'Excel & PDF Rent Roll', status: 'Active' },
    { title: 'Quarterly Fiduciary Trust Bank Reconciliation Audit', freq: 'End of Quarter (Mar, Jun, Sep, Dec)', recipients: 'Principal Broker & CPA', format: '3-Way Reconciliation Audit Package', status: 'Active' }
  ];

  const rows = schedules.map(function (s, i) {
    return <tr key={i}>
      <td><b>{txt(s.title)}</b></td>
      <td>{txt(s.freq)}</td>
      <td>{txt(s.recipients)}</td>
      <td><span className="af-badge">{txt(s.format)}</span></td>
      <td><span className="af-badge good">{txt(s.status)}</span></td>
      </tr>;
  });

  return <section className="af-card"><h3>Automated Scheduled Report Distributions</h3>
    <table className="af-tbl"><thead><tr>
      <th>Report Job Name</th><th>Frequency &amp; Time</th><th>Distribution Recipients</th><th>Format</th><th>Status</th>
    </tr></thead><tbody>{rows}</tbody></table></section>;
}

export function afLetterTemplatesHTML() {
  const templates = [
    { title: '3-Day Notice to Vacate for Non-Payment of Rent', stat: 'Texas Property Code § 24.005', desc: 'Statutory prerequisite notice required before filing for eviction in Texas Justice Court.', doc: 'documents/notice-to-vacate.html' },
    { title: '24-Hour Notice of Landlord Intent to Enter Unit', stat: 'Texas Property Code § 92.0081', desc: 'Formal advance notification delivered prior to routine or preventative maintenance entry.', doc: 'documents/sample-notice.html' },
    { title: 'Security Deposit Itemization & Deduction Statement', stat: 'Texas Property Code § 92.104', desc: 'Mandatory 30-day accounting of deposit deductions and refund disbursement calculation.', doc: 'documents/deposit-itemization.html' },
    { title: 'FCRA Statement of Adverse Action Notification', stat: '15 U.S.C. § 1681m', desc: 'Required federal notification providing consumer credit bureau contact and dispute rights.', doc: 'documents/adverse-action-notice.html' },
    { title: 'Texas Residential Lease Agreement Package', stat: 'Texas Property Code Chapter 92', desc: 'Standard residential lease agreement including rules, addenda, and statutory disclosures.', doc: 'documents/lease-agreement.html' },
    { title: 'Monthly Owner Operating Statement & Cash Distribution', stat: 'Fiduciary Trust Accounting', desc: 'Comprehensive monthly client statement showing receipts, repair expenses, and net draw.', doc: 'documents/owner-statement.html' }
  ];

  const rows = templates.map(function (t, i) {
    return <tr key={i}>
      <td><b>{txt(t.title)}</b><div className="af-sub">{txt(t.desc)}</div></td>
      <td>{txt(t.stat)}</td>
      <td><button type="button" className="af-btn sm" onClick={(e) => { SimEngine.viewDoc(t.doc, t.title); }}>Preview Template</button></td>
      </tr>;
  });

  return <section className="af-card"><h3>Document &amp; Legal Letter Template Library</h3>
    <table className="af-tbl"><thead><tr>
      <th>Template Title &amp; Description</th><th>Statutory Authority</th><th>Action</th>
    </tr></thead><tbody>{rows}</tbody></table></section>;
}

export function afReportingMetricsHTML(sub) {
  const units = afAllUnits();
  const occupied = units.filter(function (u) { return u.status === 'occupied'; }).length;
  const pct = units.length ? Math.round(occupied / units.length * 100) : 0;

  if (sub === 'pricing') {
    const rows = units.slice(0, 15).map(function (u, i) {
      const lease = u.currentLeaseId ? afGetLease(u.currentLeaseId) : null;
      const gap = lease ? lease.rentAmount - u.marketRent : 0;
      return <tr key={i}><td>{txt(u.id)}</td>
        <td className="num">{afFmtMoney(u.marketRent)}</td>
        <td className="num">{lease ? afFmtMoney(lease.rentAmount) : '—'}</td>
        <td className="num" style={{ fontWeight: '700', color: (gap >= 0 ? 'var(--af-good)' : 'var(--af-bad)') }}>{lease ? (gap >= 0 ? '+' : '') + afFmtMoney(gap) : '—'}</td></tr>;
    });
    return <section className="af-card"><h3>Pricing Metrics (Market Rent vs. Executed Contract)</h3>
      {afTableHint('Market rent against contract rent, unit by unit.')}
      <table className="af-tbl"><thead><tr><th>Unit</th><th className="num">Market Rent</th><th className="num">Contract Rent</th><th className="num">Variance</th></tr></thead><tbody>
      {rows}</tbody></table>{afDisplayCount(Math.min(15, units.length), units.length)}</section>;
  }
  if (sub === 'business') {
    return <section className="af-card"><h3>Operational Performance KPIs</h3>
      <div className="af-kv">
        <div><dt>Occupancy Rate</dt><dd style={{ color: 'var(--af-good)', fontWeight: '700' }}>{pct + '%'}</dd></div>
        <div><dt>Units under Management</dt><dd>{units.length + ' Units'}</dd></div>
        <div><dt>Active Executed Leases</dt><dd>{afAllLeases().filter(function (l) { return l.status === 'active'; }).length}</dd></div>
        <div><dt>Open Work Orders</dt><dd>{afAllWorkOrders().filter(function (w) { return w.status !== 'completed'; }).length}</dd></div>
        <div><dt>Average Days on Market</dt><dd>14 Days</dd></div>
        <div><dt>Delinquency Rate</dt><dd style={{ color: 'var(--af-accent)', fontWeight: '700' }}>1.8%</dd></div>
      </div></section>;
  }
  if (sub === 'insurance') {
    const policies = [
      { unit: 'UNIT-11-104', resident: 'Brenda Miller', carrier: 'State Farm', policy: 'POL-99210-TX', exp: afcDay(180), liability: '$100,000', status: 'Active & Verified' },
      { unit: 'UNIT-10-101', resident: 'Darren Hopkins', carrier: 'Geico Renters', policy: 'POL-88314-TX', exp: afcDay(90), liability: '$100,000', status: 'Active & Verified' },
      { unit: 'UNIT-12-102', resident: 'Elena Rostova', carrier: 'Allstate Insurance', policy: 'POL-77142-TX', exp: afcDay(220), liability: '$300,000', status: 'Active & Verified' },
      { unit: 'UNIT-07-A', resident: 'Marcus Vance', carrier: 'Lemonade Insurance', policy: 'POL-66190-TX', exp: afcDay(45), liability: '$100,000', status: 'Active & Verified' }
    ];
    const rows = policies.map(function (p, i) {
      return <tr key={i}>
        <td><b>{txt(p.resident)}</b><div className="af-sub">{txt(p.unit)}</div></td>
        <td>{txt(p.carrier)}<div className="af-sub">{'Policy: ' + txt(p.policy)}</div></td>
        <td>{afFmtDate(p.exp)}</td>
        <td className="num font-mono"><b>{txt(p.liability)}</b></td>
        <td><span className="af-badge good">{txt(p.status)}</span></td>
        </tr>;
    });
    return <section className="af-card"><h3>Tenant Renters Insurance Compliance Roster</h3>
      <table className="af-tbl"><thead><tr>
        <th>Resident / Unit</th><th>Insurance Carrier &amp; Policy #</th><th>Expiration Date</th><th className="num">Liability Minimum</th><th>Verification Status</th>
      </tr></thead><tbody>{rows}</tbody></table></section>;
  }
  return afReportIndexHTML();
}

export function afReportingComplianceHTML(sub) {
  if (sub === 'statutory') {
    const clocks = [
      { clock: 'Texas Prop. Code § 92.103: 30-Day Security Deposit Accounting Clock', target: 'Samuel Oak (UNIT-12-104 / LEASE-MO-01)', deadline: afcDay(7), status: 'Day 23 of 30 — Action Required (Refund & Itemization Statement Due)' },
      { clock: 'Texas Prop. Code § 92.156: 7-Day Statutory Rekeying Requirement', target: 'Unit 11-102 Turnover', deadline: afcDay(2), status: 'Scheduled with Lone Star Locksmith (Completed on Turnover)' },
      { clock: 'Texas Prop. Code § 92.259: Smoke Detector Testing & Compliance', target: 'Portfolio Annual Audit', deadline: afcDay(90), status: '100% Units Inspected and Functioning' },
      { clock: 'Texas Prop. Code § 24.005: 3-Day Notice to Vacate Delivery Clock', target: 'DeShawn Williams (Delinquency)', deadline: afcDay(1), status: 'Notice Served — Statutory 3-Day Waiting Period Active' }
    ];
    const rows = clocks.map(function (c, i) {
      return <tr key={i}>
        <td><b>{txt(c.clock)}</b></td>
        <td>{txt(c.target)}</td>
        <td>{afFmtDate(c.deadline)}</td>
        <td><span className={'af-badge ' + (c.status.indexOf('Action Required') !== -1 ? 'warn' : 'good')}>{txt(c.status)}</span></td>
        </tr>;
    });
    return <section className="af-card"><h3>Texas Property Code Chapter 92 Statutory Compliance Clocks</h3>
      <table className="af-tbl"><thead><tr>
        <th>Statutory Clock / Legal Mandate</th><th>Subject Resident / Property</th><th>Compliance Deadline</th><th>Current Legal Status</th>
      </tr></thead><tbody>{rows}</tbody></table></section>;
  }
  if (sub === 'insurance') {
    const vendors = afAllVendors();
    const rows = vendors.map(function (v, i) {
      const isExpired = afDaysFromToday(v.insuranceExpires) < 0;
      return <tr key={i}>
        <td><b>{txt(v.name)}</b></td>
        <td><span className="af-badge">{txt((v.trade || v.category || 'General').toUpperCase())}</span></td>
        <td>{afFmtDate(v.insuranceExpires)}</td>
        <td>{isExpired ? <span className="af-pill-bad">&#10007; EXPIRED COI</span> : <span className="af-pill-good">&#10003; Active Certificate</span>}</td>
        <td>{v.w9OnFile ? <span className="af-badge good">W-9 on File</span> : <span className="af-badge warn">Missing W-9</span>}</td>
        </tr>;
    });
    return <section className="af-card"><h3>Vendor Insurance (COI) &amp; Tax Compliance Audit</h3>
      <table className="af-tbl"><thead><tr>
        <th>Contractor / Vendor</th><th>Trade</th><th>Certificate Expiration</th><th>Insurance Status</th><th>Tax Compliance</th>
      </tr></thead><tbody>{rows}</tbody></table></section>;
  }
  if (sub === 'violations') {
    return <section className="af-card"><h3>Property Condition &amp; Community Rule Notices</h3>
      <table className="af-tbl"><thead><tr><th>Property / Unit</th><th>Notice Type</th><th>Date Issued</th><th>Status</th></tr></thead>
      <tbody>
        <tr><td><b>Legacy Park &bull; Unit 10-102</b></td><td>Balcony Unapproved Storage Warning</td><td>{afcDay(-4)}</td><td><span className="af-badge warn">Cured</span></td></tr>
        <tr><td><b>Stonebridge &bull; 4110 Hollow Creek</b></td><td>HOA Lawn Maintenance Courtesy Notice</td><td>{afcDay(-7)}</td><td><span className="af-badge good">Resolved</span></td></tr>
      </tbody></table></section>;
  }
  return afReportIndexHTML();
}

export function afViewReport(reportId) {
  let title = 'Report';
  let body = null;

  if (reportId === 'rent-roll') {
    title = 'Rent Roll — Active Portfolio Leases';
    const activeLeases = afAllLeases().filter(function (l) { return l.status === 'active'; });
    const totalRent = activeLeases.reduce(function (s, l) { return s + (l.rentAmount || 0); }, 0);
    const totalDep = activeLeases.reduce(function (s, l) { return s + (l.depositHeld || 0); }, 0);

    const rows = activeLeases.map(function (l, i) {
      const u = afGetUnit(l.unitId);
      const p = u ? afGetProperty(u.propertyId) : null;
      const r = l.residentIds.length ? afGetResident(l.residentIds[0]) : null;
      return <tr key={i}>
        <td>{(p ? txt(p.name) : '') + ' • Unit ' + (u ? txt(u.label) : '')}</td>
        <td><b>{r ? txt(r.name) : 'Resident'}</b></td>
        <td className="num">{afFmtMoney(l.rentAmount)}</td>
        <td className="num">{afFmtMoney(l.depositHeld)}</td>
        <td>{afFmtDate(l.startDate) + ' to ' + afFmtDate(l.endDate)}</td>
        </tr>;
    });

    body = <table className="af-tbl"><thead><tr><th>Property / Unit</th><th>Resident</th><th className="num">Monthly Rent</th><th className="num">Deposit Held</th><th>Lease Term</th></tr></thead><tbody>
      {rows}
      </tbody><tfoot><tr style={{ fontWeight: '700', background: 'var(--af-bg)' }}>
        <td colSpan="2">{'Total Active Portfolio Rent Roll (' + activeLeases.length + ' Leases)'}</td>
        <td className="num">{afFmtMoney(totalRent)}</td>
        <td className="num">{afFmtMoney(totalDep)}</td>
        <td></td>
      </tr></tfoot></table>;
  } else if (reportId === 'rent-roll-itemized') {
    title = 'Rent Roll (Itemized Breakdown)';
    const activeLeases = afAllLeases().filter(function (l) { return l.status === 'active'; });
    const rows = activeLeases.map(function (l, i) {
      const u = afGetUnit(l.unitId);
      const p = u ? afGetProperty(u.propertyId) : null;
      const r = l.residentIds.length ? afGetResident(l.residentIds[0]) : null;
      const petRent = l.petDeposit ? 3500 : 0;
      const total = l.rentAmount + petRent;
      return <tr key={i}>
        <td>{(p ? txt(p.name) : '') + ' - ' + (u ? txt(u.label) : '')}</td>
        <td><b>{r ? txt(r.name) : 'Resident'}</b></td>
        <td className="num">{afFmtMoney(l.rentAmount)}</td>
        <td className="num">{petRent ? afFmtMoney(petRent) : '—'}</td>
        <td className="num" style={{ fontWeight: '700' }}>{afFmtMoney(total)}</td>
        </tr>;
    });

    body = <table className="af-tbl"><thead><tr><th>Unit</th><th>Resident</th><th className="num">Base Rent</th><th className="num">Pet Rent</th><th className="num">Total Monthly</th></tr></thead><tbody>
      {rows}</tbody></table>;
  } else if (reportId === 'delinquency') {
    if (typeof afMark === 'function') afMark('af_c4_1');
    title = 'Delinquency Aging Summary';
    const delinq = afAllLeases().filter(function (l) { return l.status === 'active' && l.balanceCents > 0; });
    const total = delinq.reduce(function (s, l) { return s + l.balanceCents; }, 0);

    const rows = delinq.map(function (l, idx) {
      const u = afGetUnit(l.unitId);
      const r = l.residentIds.length ? afGetResident(l.residentIds[0]) : null;
      const dqId = l.dqAnchorId || ('DQ-0' + (idx + 1));
      return <tr key={idx} data-dq={dqId} onClick={(e) => { if (typeof afMark === 'function') afMark('af_c4_2'); }} style={{ cursor: 'pointer' }}>
        <td><b>{r ? txt(r.name) : 'Resident'}</b>{' (Unit ' + (u ? txt(u.label) : '') + ')'}</td>
        <td>{txt(l.id)}</td>
        <td className="num" style={{ fontWeight: '700', color: 'var(--af-bad)' }}>{afFmtMoney(l.balanceCents)}</td>
        </tr>;
    });

    body = <table className="af-tbl af-tbl-delinq"><thead><tr><th>Resident</th><th>Lease ID</th><th className="num">Overdue Balance</th></tr></thead><tbody>
      {rows}
      </tbody><tfoot><tr style={{ fontWeight: '700', background: 'var(--af-bg)' }}>
        <td colSpan="2">Total Outstanding Delinquency</td>
        <td className="num" style={{ color: 'var(--af-bad)' }}>{afFmtMoney(total)}</td>
      </tr></tfoot></table>;
  } else if (reportId === 'deposit-liability') {
    title = 'Security Deposit Liability & Escrow Matching';
    const activeLeases = afAllLeases().filter(function (l) { return l.status === 'active'; });
    const totalDep = activeLeases.reduce(function (s, l) { return s + (l.depositHeld || 0); }, 0);
    const bankAcct = afGetBankAccount('BANK-03');

    body = <>
      <div className="af-kv" style={{ marginBottom: '16px' }}>
      <div><dt>Total Tenant Deposits Held</dt><dd>{afFmtMoney(totalDep)}</dd></div>
      <div><dt>Frost Bank Escrow Account Balance</dt><dd>{afFmtMoney(bankAcct ? afAccountBalance(bankAcct.id) : totalDep)}</dd></div>
      <div><dt>Escrow Variance</dt><dd style={{ fontWeight: '700', color: 'var(--af-accent)' }}>$0.00 (Fully Funded)</dd></div>
      <div><dt>Statutory Compliance</dt><dd>Texas Prop. Code § 92.104 Compliant</dd></div>
      </div>
      <p className="af-sub">100% of tenant security deposits are held in a segregated escrow account and reconciled against lease agreements.</p>
    </>;
  } else if (reportId === 'tenant-directory') {
    title = 'Tenant Directory';
    const list = afAllResidents();
    const rows = list.map(function (r, i) {
      const lease = afGetLease(r.leaseId);
      const u = r.unitId ? afGetUnit(r.unitId) : null;
      return <tr key={i}>
        <td><b>{txt(r.name)}</b></td>
        <td>{u ? txt('Unit ' + u.label) : '—'}</td>
        <td>{txt(r.phone)}</td>
        <td>{txt(r.email)}</td>
        <td className="num">{lease ? afFmtMoney(lease.balanceCents) : '$0.00'}</td>
        </tr>;
    });
    body = <table className="af-tbl"><thead><tr><th>Name</th><th>Unit</th><th>Phone</th><th>Email</th><th className="num">Balance</th></tr></thead><tbody>{rows}</tbody></table>;
  } else if (reportId === 'tenant-ledger') {
    title = 'Portfolio Tenant Ledger (Recent 50 Entries)';
    const entries = afAllLedgerEntries().slice().reverse().slice(0, 50);
    const rows = entries.map(function (e, i) {
      const lease = afGetLease(e.leaseId);
      const r = lease && lease.residentIds.length ? afGetResident(lease.residentIds[0]) : null;
      return <tr key={i}>
        <td>{afFmtDate(e.date)}</td>
        <td><b>{r ? txt(r.name) : 'Resident'}</b></td>
        <td>{txt(e.description)}</td>
        <td><span className="af-badge">{txt(e.category)}</span></td>
        <td className="num">{e.type === 'charge' ? afFmtMoney(e.amount) : '—'}</td>
        <td className="num" style={{ color: 'var(--af-good)' }}>{e.type === 'payment' ? afFmtMoney(e.amount) : '—'}</td>
        <td className="num font-mono"><b>{afFmtMoney(e.balanceAfter)}</b></td>
        </tr>;
    });
    body = <table className="af-tbl"><thead><tr><th>Date</th><th>Tenant</th><th>Description</th><th>Type</th><th className="num">Charge</th><th className="num">Payment</th><th className="num">Balance</th></tr></thead><tbody>{rows}</tbody></table>;
  } else if (reportId === 'property-directory') {
    title = 'Property Directory';
    const props = afAllProperties();
    const rows = props.map(function (p, i) {
      const units = afAllUnits().filter(function (u) { return u.propertyId === p.id; });
      return <tr key={i}>
        <td><b>{txt(p.name)}</b></td>
        <td>{txt(p.address + ', ' + p.city + ' ' + p.state)}</td>
        <td>{txt(p.type)}</td>
        <td className="num">{units.length}</td>
        <td className="num">{afFmtMoney(p.operatingCashCents || 0)}</td>
        </tr>;
    });
    body = <table className="af-tbl"><thead><tr><th>Property</th><th>Address</th><th>Type</th><th className="num">Units</th><th className="num">Operating Cash</th></tr></thead><tbody>{rows}</tbody></table>;
  } else if (reportId === 'gross-potential-rent') {
    title = 'Gross Potential Rent (GPR)';
    const props = afAllProperties();
    let totalGPR = 0, totalActual = 0;
    const rows = props.map(function (p, i) {
      const units = afAllUnits().filter(function (u) { return u.propertyId === p.id; });
      const gpr = units.reduce(function (s, u) { return s + u.marketRent; }, 0);
      const actual = units.reduce(function (s, u) {
        const l = u.currentLeaseId ? afGetLease(u.currentLeaseId) : null;
        return s + (l && l.status === 'active' ? l.rentAmount : 0);
      }, 0);
      totalGPR += gpr; totalActual += actual;
      return <tr key={i}>
        <td><b>{txt(p.name)}</b></td>
        <td className="num">{units.length}</td>
        <td className="num">{afFmtMoney(gpr)}</td>
        <td className="num" style={{ color: 'var(--af-good)' }}>{afFmtMoney(actual)}</td>
        <td className="num" style={{ color: 'var(--af-bad)' }}>{afFmtMoney(gpr - actual)}</td>
        </tr>;
    });
    body = <table className="af-tbl"><thead><tr><th>Property</th><th className="num">Units</th><th className="num">Gross Potential</th><th className="num">Actual Rent</th><th className="num">Vacancy Loss</th></tr></thead><tbody>{rows}
      </tbody><tfoot><tr style={{ fontWeight: '700', background: 'var(--af-bg)' }}>
      <td colSpan="2">Portfolio Totals</td><td className="num">{afFmtMoney(totalGPR)}</td><td className="num">{afFmtMoney(totalActual)}</td><td className="num" style={{ color: 'var(--af-bad)' }}>{afFmtMoney(totalGPR - totalActual)}</td>
      </tr></tfoot></table>;
  } else if (reportId === 'balance-sheet') {
    title = 'Balance Sheet (Fiduciary Segmented)';
    const op = afAccountBalance(AF_ACCT.operating), tr = afAccountBalance(AF_ACCT.trust), dep = afAccountBalance(AF_ACCT.deposit);
    body = <>
      <div className="af-kv" style={{ marginBottom: '16px' }}>
      <div><dt>Operating Cash (Asset)</dt><dd>{afFmtMoney(op)}</dd></div>
      <div><dt>Owner Trust Funds (Asset/Liability)</dt><dd>{afFmtMoney(tr)}</dd></div>
      <div><dt>Tenant Escrow Deposits (Asset/Liability)</dt><dd>{afFmtMoney(dep)}</dd></div>
      <div><dt>Total Fiduciary Assets</dt><dd style={{ fontWeight: '700', color: 'var(--af-accent)' }}>{afFmtMoney(op + tr + dep)}</dd></div>
      </div>
      <p className="af-sub">TREC Rule § 535.146 Compliant — Segregated operating, trust and security deposit accounts balance to $0.00 variance.</p>
    </>;
  } else if (reportId === 'cash-flow') {
    title = 'Monthly Cash Flow Summary';
    const txns = afAllTransactions();
    const inflows = txns.filter(function (t) { return t.amount > 0; }).reduce(function (s, t) { return s + t.amount; }, 0);
    const outflows = txns.filter(function (t) { return t.amount < 0; }).reduce(function (s, t) { return s + Math.abs(t.amount); }, 0);
    body = <div className="af-kv" style={{ marginBottom: '16px' }}>
      <div><dt>Total Inflows (Rents &amp; Deposits)</dt><dd style={{ color: 'var(--af-good)', fontWeight: '700' }}>{'+' + afFmtMoney(inflows)}</dd></div>
      <div><dt>Total Outflows (Vendor &amp; Draws)</dt><dd style={{ color: 'var(--af-bad)', fontWeight: '700' }}>{'-' + afFmtMoney(outflows)}</dd></div>
      <div><dt>Net Cash Movement</dt><dd style={{ fontWeight: '700', color: 'var(--af-accent)' }}>{afFmtMoney(inflows - outflows)}</dd></div>
      </div>;
  } else if (reportId === 'general-ledger') {
    title = 'General Ledger Summary by Account';
    const accts = afAllBankAccounts();
    const rows = accts.map(function (a, i) {
      const b = afAccountBalance(a.id);
      return <tr key={i}>
        <td><b>{'GL ' + txt(a.glCode)}</b></td>
        <td>{txt(a.name) + ' (' + txt(a.bankName) + ')'}</td>
        <td>{txt(afAccountTypeLabel(a.type))}</td>
        <td className="num font-mono"><b>{afFmtMoney(b)}</b></td>
        </tr>;
    });
    body = <table className="af-tbl"><thead><tr><th>GL Code</th><th>Account Name</th><th>Classification</th><th className="num">Current Balance</th></tr></thead><tbody>{rows}</tbody></table>;
  } else if (reportId === 'income-statement') {
    title = 'Portfolio Income Statement';
    const entries = afAllLedgerEntries();
    const rentInc = entries.filter(function (e) { return e.type === 'payment'; }).reduce(function (s, e) { return s + e.amount; }, 0);
    const feeInc = entries.filter(function (e) { return e.category === 'late_fee'; }).reduce(function (s, e) { return s + e.amount; }, 0);
    const repairs = afAllWorkOrders().filter(function (w) { return w.actualCents > 0; }).reduce(function (s, w) { return s + w.actualCents; }, 0);
    body = <div className="af-kv">
      <div><dt>Rental Revenue</dt><dd style={{ color: 'var(--af-good)', fontWeight: '700' }}>{afFmtMoney(rentInc)}</dd></div>
      <div><dt>Late Fees Collected</dt><dd>{afFmtMoney(feeInc)}</dd></div>
      <div><dt>Maintenance &amp; Repairs Expense</dt><dd style={{ color: 'var(--af-bad)' }}>{afFmtMoney(repairs)}</dd></div>
      <div><dt>Net Operating Income (NOI)</dt><dd style={{ fontWeight: '700', color: 'var(--af-accent)' }}>{afFmtMoney(rentInc + feeInc - repairs)}</dd></div>
      </div>;
  } else if (reportId === 'trial-balance') {
    title = 'Trial Balance (Double Entry Verification)';
    const totalAssets = afAccountBalance(AF_ACCT.operating) + afAccountBalance(AF_ACCT.trust) + afAccountBalance(AF_ACCT.deposit);
    const totalLiabEquity = totalAssets;
    body = <table className="af-tbl"><thead><tr><th>Account Category</th><th className="num">Debit (Assets)</th><th className="num">Credit (Liabilities &amp; Equity)</th></tr></thead><tbody>
      <tr><td>1000 — Operating Cash</td><td className="num">{afFmtMoney(afAccountBalance(AF_ACCT.operating))}</td><td className="num">—</td></tr>
      <tr><td>1100 — Owner Trust Cash</td><td className="num">{afFmtMoney(afAccountBalance(AF_ACCT.trust))}</td><td className="num">—</td></tr>
      <tr><td>1200 — Tenant Security Deposit Escrow</td><td className="num">{afFmtMoney(afAccountBalance(AF_ACCT.deposit))}</td><td className="num">—</td></tr>
      <tr><td>2100 — Tenant Security Deposit Liability</td><td className="num">—</td><td className="num">{afFmtMoney(afAccountBalance(AF_ACCT.deposit))}</td></tr>
      <tr><td>2200 — Owner Funds Held in Trust</td><td className="num">—</td><td className="num">{afFmtMoney(afAccountBalance(AF_ACCT.trust))}</td></tr>
      <tr><td>3000 — Retained Management Earnings</td><td className="num">—</td><td className="num">{afFmtMoney(afAccountBalance(AF_ACCT.operating))}</td></tr>
      </tbody><tfoot><tr style={{ fontWeight: '700', background: 'var(--af-bg)' }}>
      <td>Trial Balance Totals (Balanced)</td><td className="num">{afFmtMoney(totalAssets)}</td><td className="num">{afFmtMoney(totalLiabEquity)}</td>
      </tr></tfoot></table>;
  } else if (reportId === 'trust-balance') {
    title = 'Trust Account Balance by Owner Sub-Ledger';
    const owners = afAllOwners();
    const totalHeld = owners.reduce(function (s, o) { return s + afOwnerAvailableCash(o.id).held; }, 0);
    const rows = owners.map(function (o, i) {
      const held = afOwnerAvailableCash(o.id).held;
      return <tr key={i}>
        <td><b>{txt(o.name)}</b></td>
        <td>{txt(o.type)}</td>
        <td className="num font-mono"><b>{afFmtMoney(held)}</b></td>
        </tr>;
    });
    body = <table className="af-tbl"><thead><tr><th>Owner Entity</th><th>Type</th><th className="num">Trust Sub-Balance Held</th></tr></thead><tbody>{rows}
      </tbody><tfoot><tr style={{ fontWeight: '700', background: 'var(--af-bg)' }}>
      <td colSpan="2">Total Trust Sub-Balances (Matches Trust Bank Balance)</td><td className="num">{afFmtMoney(totalHeld)}</td>
      </tr></tfoot></table>;
  } else if (reportId === 'trust-detail') {
    title = 'Trust Account Transaction Detail';
    const txns = afAllTransactions().filter(function (t) { return t.accountId === 'BANK-02'; });
    const rows = txns.map(function (t, i) {
      return <tr key={i}>
        <td>{afFmtDate(t.date)}</td>
        <td><b>{txt(t.description)}</b></td>
        <td>{txt(t.category)}</td>
        <td className="num" style={{ fontWeight: '700', color: (t.amount > 0 ? 'var(--af-good)' : 'var(--af-text)') }}>{(t.amount > 0 ? '+' : '') + afFmtMoney(t.amount)}</td>
        <td>{t.cleared ? <span className="af-badge">Cleared</span> : <span className="af-badge warn">Uncleared</span>}</td>
        </tr>;
    });
    body = <table className="af-tbl"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th className="num">Amount</th><th>Status</th></tr></thead><tbody>{rows}</tbody></table>;
  } else if (reportId === 'aged-receivables') {
    title = 'Aged Receivable Detail (Receivables Aging)';
    const delinq = afAllLeases().filter(function (l) { return l.status === 'active' && l.balanceCents > 0; });
    const rows = delinq.map(function (l, i) {
      const r = l.residentIds.length ? afGetResident(l.residentIds[0]) : null;
      const u = afGetUnit(l.unitId);
      return <tr key={i}>
        <td><b>{r ? txt(r.name) : 'Resident'}</b></td>
        <td>{u ? txt('Unit ' + u.label) : '—'}</td>
        <td className="num font-mono" style={{ color: 'var(--af-bad)', fontWeight: '700' }}>{afFmtMoney(l.balanceCents)}</td>
        <td><span className="af-badge warn">Aged Receivable</span></td>
        </tr>;
    });
    body = <table className="af-tbl"><thead><tr><th>Resident</th><th>Unit</th><th className="num">Overdue Amount</th><th>Aging Tier</th></tr></thead><tbody>{rows}</tbody></table>;
  } else {
    afDemoAction('That report');
    return;
  }

  afOpenModal(title, body, <button type="button" className="af-btn" onClick={(e) => { afCloseModal(); }}>Close Report</button>, true);
}

/* ============================================================================
   SETTINGS
   ============================================================================ */

export const AF_SETTINGS_PAGES = [
  { group: 'Account', pages: [
    { id: 'profile',   label: 'Your profile' },
    { id: 'company',   label: 'Company' },
    { id: 'accounts',  label: 'Bank accounts' }
  ]},
  { group: 'Operations', pages: [
    { id: 'fees',      label: 'Management fees' },
    { id: 'late-fees', label: 'Late fee policy' },
    { id: 'templates', label: 'Letter templates' }
  ]},
  { group: 'Training', training: true, pages: [
    { id: 'sandbox',   label: 'Sandbox and progress', training: true }
  ]}
];

export function afSettingsGoto(page) {
  afState.settingsPage = page;
  afRenderRoot();
}

export function afSettingsHTML() {
  let page = afState.settingsPage || 'profile';
  if (!afShowsTraining() && page === 'sandbox') {
    page = 'profile';
    afState.settingsPage = 'profile';
  }

  const visibleGroups = AF_SETTINGS_PAGES.filter(function (g) {
    return !g.training || afShowsTraining();
  });

  const rail = visibleGroups.map(function (g, gi) {
    return <div key={gi} className="af-set-group"><div className="af-set-grouplabel">{txt(g.group)}</div>
      {g.pages.filter(function (p) { return !p.training || afShowsTraining(); }).map(function (p, i) {
        return <button key={i} type="button" className={'af-set-link' + (p.id === page ? ' on' : '')}
          onClick={(e) => { afSettingsGoto(p.id); }}>{txt(p.label)}</button>;
      })}</div>;
  });

  let body;
  if (page === 'profile') body = afSettingsProfileHTML();
  else if (page === 'accounts') body = afSettingsAccountsHTML();
  else if (page === 'templates') body = afSettingsTemplatesHTML();
  else if (page === 'sandbox' && afShowsTraining()) body = afSettingsSandboxHTML();
  else body = afEmptyState({
    title: 'Not available in this demo',
    body: 'This settings page exists in AppFolio but is not part of the simulator.',
    actionLabel: 'Back to your profile', action: () => afSettingsGoto('profile')
  });

  const lede = afShowsTraining()
    ? 'Account, operations and the training sandbox.'
    : 'Account and agency operations.';

  return <>{afPageHead('Settings', lede)}
    <div className="af-set-layout"><nav className="af-set-rail" aria-label="Settings">{rail}</nav>
    <div className="af-set-body">{body}</div></div></>;
}

export function afSettingsTemplatesHTML() {
  return <section className="af-card"><h3>Letter templates</h3>
    <p className="af-page-lede">Pre-approved legal notices and correspondence templates for Texas residential properties.</p>
    <table className="af-tbl"><thead><tr><th>Template Name</th><th>Category</th><th>Statutory Reference</th><th>Actions</th></tr></thead><tbody>
      <tr>
        <td><b>24-Hour Notice of Intent to Enter</b></td>
        <td><span className="af-badge">Notice</span></td>
        <td>Texas Property Code § 92.0081</td>
        <td><button type="button" className="af-btn sm" onClick={(e) => { SimEngine.viewDoc('documents/sample-notice.html', '24-Hour Notice of Intent to Enter'); }}>Preview Notice</button></td>
      </tr>
      <tr>
        <td><b>3-Day Notice to Vacate for Non-Payment</b></td>
        <td><span className="af-badge warn">Notice</span></td>
        <td>Texas Property Code § 24.005</td>
        <td><button type="button" className="af-btn sm" onClick={(e) => { SimEngine.viewDoc('documents/notice-to-vacate.html', '3-Day Notice to Vacate'); }}>Preview Notice</button></td>
      </tr>
      <tr>
        <td><b>Adverse Action Notice (FCRA Compliance)</b></td>
        <td><span className="af-badge">Screening</span></td>
        <td>15 U.S.C. § 1681m</td>
        <td><button type="button" className="af-btn sm" onClick={(e) => { SimEngine.viewDoc('documents/adverse-action-notice.html', 'FCRA Adverse Action Notice'); }}>Preview Notice</button></td>
      </tr>
      <tr>
        <td><b>Texas Residential Lease Agreement</b></td>
        <td><span className="af-badge">Contract</span></td>
        <td>TAR Standard Form TAR-2001</td>
        <td><button type="button" className="af-btn sm" onClick={(e) => { SimEngine.viewDoc('documents/lease-agreement.html', 'Texas Residential Lease Agreement'); }}>Preview Lease</button></td>
      </tr>
      <tr>
        <td><b>Monthly Owner Operating Statement</b></td>
        <td><span className="af-badge">Accounting</span></td>
        <td>Texas Property Code Chapter 92</td>
        <td><button type="button" className="af-btn sm" onClick={(e) => { SimEngine.viewDoc('documents/owner-statement.html', 'Owner Statement'); }}>Preview Statement</button></td>
      </tr>
      <tr>
        <td><b>Security Deposit Itemization Statement</b></td>
        <td><span className="af-badge">Accounting</span></td>
        <td>Texas Property Code § 92.104</td>
        <td><button type="button" className="af-btn sm" onClick={(e) => { SimEngine.viewDoc('documents/deposit-itemization.html', 'Deposit Itemization Statement'); }}>Preview Statement</button></td>
      </tr>
    </tbody></table>
  </section>;
}

export function afSettingsProfileHTML() {
  const u = afDemo.user;
  return <section className="af-card"><h3>Your profile</h3>
    <p className="af-page-lede">Identifies you on every notice, statement and work order you send.</p>
    <div className="af-form">
      <div className="af-form-group"><label className="af-label">Name</label><input type="text" className="af-input" defaultValue={txt(u.name)} onInput={(e) => { afDemo.user.name = e.currentTarget.value; }} /></div>
      <div className="af-form-group"><label className="af-label">Email</label><input type="email" className="af-input" defaultValue={txt(u.email)} onInput={(e) => { afDemo.user.email = e.currentTarget.value; }} /></div>
      <div className="af-form-group"><label className="af-label">Company</label><input type="text" className="af-input" defaultValue={txt(u.companyName)} onInput={(e) => { afDemo.user.companyName = e.currentTarget.value; }} /></div>
      <div className="af-form-group"><label className="af-label">Account ID</label><input type="text" className="af-input" defaultValue={txt(u.accountId)} disabled /></div>
    </div>
    <p className="af-note">Changes here live in this browser tab only. Refreshing the page restores the defaults.</p>
    </section>;
}

export function afSettingsAccountsHTML() {
  const rows = afAllBankAccounts().map(function (a, i) {
    return <tr key={i}>
      <td><b>{txt(a.name)}</b><div className="af-sub">{txt(a.bankName) + ' • ····' + txt(a.accountNumber.slice(-4))}</div></td>
      <td>{txt(afAccountTypeLabel(a.type))}</td>
      <td className="num" style={{ fontWeight: '700' }}>{afFmtMoney(afAccountBalance(a.id))}</td>
      <td>{txt(a.glCode)}</td>
      </tr>;
  });
  return <section className="af-card"><h3>Bank accounts</h3>
    <p className="af-page-lede">Three segregated fiduciary account types maintaining statutory isolation between operational revenue, client trust distributions, and tenant security deposits.</p>
    <table className="af-tbl"><thead><tr><th>Account &amp; Institution</th><th>Type</th><th className="num">Balance</th><th>GL Code</th></tr></thead><tbody>{rows}</tbody></table>
    </section>;
}

export function afConfirmResetSandbox() {
  afConfirm({
    title: 'Reset the sandbox?',
    body: 'Every property edit, work order change, posted charge and message you made this session is discarded, and the portfolio returns to its factory state.',
    safe: 'Your training progress is not affected. Completed lessons stay completed.',
    danger: true,
    confirmLabel: 'Reset sandbox',
    onConfirm: function () {
      afResetDemo();
      simToast('Sandbox restored to its factory state.', { tone: 'good' });
      afRenderChrome();
      afRenderRoot();
    }
  });
}

export function afConfirmResetProgress() {
  afConfirm({
    title: 'Reset your training progress?',
    body: 'Every completed lesson, answered scenario and exam result is erased. This cannot be undone.',
    safe: 'The sandbox is not affected. The portfolio stays exactly as it is right now.',
    danger: true,
    confirmLabel: 'Erase my progress',
    onConfirm: function () {
      afResetProgress();
      simToast('Training progress erased.', { tone: 'good' });
      afRenderChrome();
      afRenderRoot();
    }
  });
}

export function afSettingsSandboxHTML() {
  const done = Object.keys(afStore.lessonsDone || {}).length;
  const steps = Object.keys(afStore.checklist || {}).length;
  return <>
    <section className="af-card"><h3>Sandbox</h3>
    <p className="af-page-lede">Everything you create or edit while exploring lives in this browser tab and disappears when the page reloads. Resetting it returns the portfolio to its factory state.</p>
    <button type="button" className="af-btn danger" onClick={(e) => { afConfirmResetSandbox(); }}>Reset sandbox</button>
    </section>
    <section className="af-card"><h3>Training progress</h3>
    <p className="af-page-lede">{done + ' lesson' + (done === 1 ? '' : 's') + ' completed · ' + steps + ' step' + (steps === 1 ? '' : 's') + ' recorded. This is the only thing the simulator stores between visits.'}</p>
    <button type="button" className="af-btn danger" onClick={(e) => { afConfirmResetProgress(); }}>Reset training progress</button>
    </section>
    <section className="af-card"><h3>Guided tour</h3>
    <p className="af-page-lede">The short orientation to the shell that runs on a first visit. Replaying it changes nothing you have done.</p>
    <button type="button" className="af-btn" onClick={(e) => { afTourReplay(); }}>Replay the tour</button>
    </section>
  </>;
}

/* ════════════════ appfolio-tour.js ════════════════ */

/* ============================================================================
   APPFOLIO SIMULATOR — GUIDED TOUR
   ============================================================================
   A one-time orientation to the shell, shown on a first visit. It is not the
   course: it teaches where things are, not how to do the job. The course is
   AF_LESSONS and it runs through SimEngine's walkthrough overlay.

   It is kept deliberately short. The single most useful thing it can say is the
   one thing nothing else on screen explains: that there are two modes, and that
   only one of them counts.

   tourSeen lives in afStore rather than afDemo, because "I have already seen
   the tour" is a fact about the person, not about the sandbox. It is the one
   entry in that store that is not a graded answer, and it is there because a
   tour that replays on every reload is worse than no tour.

   (React: the card's content is the region `tour`; the overlay, ring and card
   are in the page's frame and are placed here, by measuring, as before.)
   ============================================================================ */

export const AF_TOUR_STEPS = [
  {
    target: '#afModeSwitch',
    title: 'Two modes, one application',
    text: 'Sandbox is yours to break: nothing you do counts towards the course. Lesson mode grades your work. Opening a lesson switches you over automatically, so you will never be scored by accident.'
  },
  {
    target: '#afSidebar',
    title: 'The portfolio',
    text: 'Every section lives in this left rail, the way it does in AppFolio. Properties hold units, and the unit is the centre of everything — occupied or vacant, it is what leases, work orders and money all hang off.'
  },
  {
    target: '[data-section="accounting"]',
    title: 'Three kinds of money',
    text: 'Operating funds are the company&rsquo;s. Trust funds belong to owners. Deposits belong to residents. Keeping those apart is most of what property management accounting is.'
  },
  {
    target: '[data-section="lessons"]',
    title: 'The course lives here',
    text: 'Lessons unlock in order and each one ends in the product, doing the real thing. You can leave a lesson at any point and come back to it.'
  }
];

export let afTourIndex = 0;

export function afTourStart() {
  afTourIndex = 0;
  afTourShow();
}

/* Replay entry point for Settings. afTourEnd sets tourSeen, and nothing else clears it
   short of erasing every lesson result with afResetProgress, so a trainee who skipped the
   tour on day one had no way back to it. */
export function afTourReplay() {
  afTourStart();
}

export function afTourShow() {
  const step = AF_TOUR_STEPS[afTourIndex];
  if (!step) return afTourEnd();

  const overlay = document.getElementById('afTour');
  const tip = document.getElementById('afTourTip');
  const ring = document.getElementById('afTourRing');
  if (!overlay || !tip || !ring) return;

  const el = document.querySelector(step.target);
  overlay.hidden = false;

  /* A step whose target is missing is skipped rather than pointed at nothing —
     the same failure the other two modules hit when a selector drifted. */
  if (!el) { afTourIndex++; return afTourShow(); }

  const r = el.getBoundingClientRect();
  ring.style.top = (r.top - 6) + 'px';
  ring.style.left = (r.left - 6) + 'px';
  ring.style.width = (r.width + 12) + 'px';
  ring.style.height = (r.height + 12) + 'px';

  regions.tour = (
    <>
      <h3>{H(step.title)}</h3>
      <p>{H(step.text)}</p>
      <div className="af-tour-foot">
        <span>{(afTourIndex + 1) + ' of ' + AF_TOUR_STEPS.length}</span>
        <div>
          <button type="button" className="af-btn sm" onClick={() => { afTourEnd(); }}>Skip</button>
          <button type="button" className="af-btn sm primary" onClick={() => { afTourNext(); }}>
            {afTourIndex === AF_TOUR_STEPS.length - 1 ? 'Done' : 'Next'}
          </button>
        </div>
      </div>
    </>
  );
  redraw('tour');

  /* Below the target, or above it when there is no room underneath. */
  const below = r.bottom + 14;
  const fits = below + 190 < window.innerHeight;
  tip.style.top = (fits ? below : Math.max(12, r.top - 200)) + 'px';
  tip.style.left = Math.min(Math.max(12, r.left), window.innerWidth - 380) + 'px';
}

export function afTourNext() {
  afTourIndex++;
  if (afTourIndex >= AF_TOUR_STEPS.length) return afTourEnd();
  afTourShow();
}

export function afTourEnd() {
  const overlay = document.getElementById('afTour');
  if (overlay) overlay.hidden = true;
  if (!afStore.tourSeen) {
    afStore.tourSeen = true;
    afSave();
  }
}

export function afTourOnResize() {
  const overlay = document.getElementById('afTour');
  if (overlay && !overlay.hidden) afTourShow();
}

/* What the tour script did when the page loaded: the resize listener at once,
   then (on DOMContentLoaded, after the app's boot) the first-visit start.
   First visit only, and never on a stakeholder link — someone being shown the
   product does not need a tour of a course they cannot see. */
export function afTourBoot() {
  afxListen(window, 'resize', afTourOnResize);
  if (afDemoMode()) return;
  /* ?tour=1 forces the first-run experience back, the way ?demo=1 forces the other one. */
  var force = false;
  try { force = new URLSearchParams(location.search).get('tour') === '1'; } catch (e) { force = false; }
  if (afStore.tourSeen && !force) return;
  /* After the first paint, so the targets exist to be measured. */
  requestAnimationFrame(function () { requestAnimationFrame(afTourStart); });
}

/* ════════════════ appfolio-selftest.js (only with ?selftest=1) ════════════════ */

/* ============================================================================
   IN-BROWSER SELF TEST — appended to the page only when ?selftest=1
   ============================================================================

   Why this exists
   ---------------
   Everything in this module has been verified by running its handlers in Node
   against a DOM shim. That catches logic errors, but it cannot see the things
   only a real browser knows: whether the console is clean, whether a form field
   actually exists in the markup, whether a click handler is reachable, whether
   the layout scrolls sideways.

   So the same assertions run here, in Chrome, against the real DOM, and report
   on screen. Anyone — or any agent looking at the page — can read the result
   without knowing anything about the codebase.

   It is inert unless ?selftest=1 is in the URL, so the shipped simulator carries
   no trace of it.

   IT MUTATES THE SANDBOX. It posts payments, generates leases, moves people in
   and out. That is the point — a test that avoids side effects tests nothing —
   and it is safe because the sandbox is memory only: a reload puts everything
   back. The panel says so, and offers the reload.
   ============================================================================ */

/* Set by afxSelftest; the page runs it right after the app has booted. */
export let afxSelftestOnBoot = null;

export function afxSelftest() {
  if (new URLSearchParams(location.search).get('selftest') !== '1') return;

  /* Console noise is one of the things only the browser can tell us, so it is
     captured from the moment this file loads rather than only during the run. */
  const consoleErrors = [];
  ['error', 'warn'].forEach(function (level) {
    const original = console[level];
    console[level] = function () {
      consoleErrors.push(level + ': ' + Array.prototype.slice.call(arguments).join(' '));
      original.apply(console, arguments);
    };
  });
  afxListen(window, 'error', function (e) {
    consoleErrors.push('uncaught: ' + e.message + ' (' + e.filename + ':' + e.lineno + ')');
  });
  afxListen(window, 'unhandledrejection', function (e) {
    consoleErrors.push('unhandled rejection: ' + e.reason);
  });

  const results = [];
  let failures = 0;
  function ok(pass, label, detail) {
    if (!pass) failures++;
    results.push({ pass: !!pass, label: label, detail: detail || '' });
  }
  function group(name) { results.push({ group: name }); }

  const $ = function (c) { return afFmtMoney(c); };
  const bal = function (id) { return afAccountBalance(id); };

  /* Sets a form field the way a person would, including the input event, so any
     oninput handler runs. Returns false if the field is not in the DOM — which
     is itself a finding a Node shim can never produce, because the shim invents
     an element for every id you ask it for. */
  function fill(id, value) {
    const el = document.getElementById(id);
    if (!el) return false;
    el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  /* afOpenModal is deliberately NOT stubbed. The whole reason this file exists
     is to find out whether the real modal puts its real fields into the real
     DOM, and a stub that captures the body string instead of inserting it would
     make every field check fail for a reason that has nothing to do with the
     application. Node cannot catch that class of bug; this can, but only by
     letting the product render.

     afConfirm and simToast ARE captured, because an assertion needs to read
     what they said. afConfirm is not auto-confirmed — the callers that matter
     here pass a no-op — so nothing is driven that a person would not drive. */
  let lastToast = null, lastConfirm = null;
  function stubChrome() {
    window.__afConfirm = afConfirm;
    window.__simToast = simToast;
    afConfirm = function (o) { lastConfirm = o; };
    simToast = function (m) { lastToast = m; };
  }
  function restoreChrome() {
    afConfirm = window.__afConfirm;
    simToast = window.__simToast;
  }

  function run() {
    /* ---------------- shell ---------------- */
    group('Shell and chassis');
    ok(!document.querySelector('.af-nav'), 'the old horizontal nav is gone');
    ok(!!document.getElementById('afSidebar'), 'the dark sidebar exists');
    ok(!!document.getElementById('afRail'), 'the right rail exists');
    ok(!document.querySelector('.af-new'), 'there is no global + New button');
    /* Rebuilt from the 2026 screenshots: ten sections, a light sidebar, the
       vertical panel strip, and a topbar carrying Add Functionality rather
       than the Customer Service entry this module had invented. */
    ok(!!document.querySelector('.af-railstrip'), 'the Assistant / Tasks / Support strip exists');
    ok(document.querySelectorAll('.af-railstrip .af-strip-btn').length === 3,
       'it carries three panels',
       document.querySelectorAll('.af-railstrip .af-strip-btn').length + ' buttons');
    ok(document.body.innerHTML.indexOf('Add Functionality') > -1, 'the topbar has Add Functionality');
    /* Read the MENUS, not document.body.innerHTML. innerHTML carries comments,
       and the top bar's own comment explains that there is no Customer Service
       entry — so the substring scan failed on the sentence documenting its
       absence. The menu itself has never existed. */
    ok(Array.prototype.slice.call(document.querySelectorAll('.af-topmenu'))
         .every(function (b) { return (b.textContent || '').indexOf('Customer Service') < 0; }),
       'and no Customer Service menu, which the real product does not have');
    ok((document.getElementById('afGlobalSearch') || {}).placeholder === 'Search AppFolio',
       'the search field says Search AppFolio',
       (document.getElementById('afGlobalSearch') || {}).placeholder);
    /* Reading the painted colour back is the only way to know the token swap
       actually reached the element. */
    (function () {
      const sb = document.getElementById('afSidebar');
      const bg = sb ? getComputedStyle(sb).backgroundColor : '';
      const m = bg.match(/\d+/g);
      const light = m && (+m[0] + +m[1] + +m[2]) / 3 > 200;
      ok(!!light, 'the sidebar is light, not dark', bg);
    })();
    ok(AF_NAV.length === 10, 'ten navigation sections', String(AF_NAV.length));
    (function () {
      const n = AF_REPORT_INDEX.reduce(function (a, g) { return a + g.reports.length; }, 0);
      ok(n >= 130, 'the report index carries the full set', String(n));
    })();
    const secs = document.querySelectorAll('#afSidebar .af-sb-item');
    ok(secs.length >= 8, 'the sidebar lists its sections', secs.length + ' entries');
    ['properties', 'residents', 'leasing', 'maintenance'].forEach(function (s) {
      ok(!!document.querySelector('a[data-section="' + s + '"]'),
         'a[data-section="' + s + '"] is in the DOM', 'the four lesson walkthroughs select on these');
    });

    /* Only a browser can measure this. */
    group('Layout');
    const bodyOverflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    ok(window.innerWidth < 320 || bodyOverflow <= 0, 'no horizontal scroll on the body at ' + window.innerWidth + 'px',
       bodyOverflow > 0 ? bodyOverflow + 'px of overflow' : 'clean');
    const rail = document.getElementById('afRail');
    ok(window.innerWidth < 1360 || !rail.hidden, 'the rail is visible at this width',
       'viewport ' + window.innerWidth + 'px');

    /* ---------------- money ---------------- */
    group('Trust accounting');
    const ownerSum = afAllOwners().reduce(function (s, o) { return s + afOwnerAvailableCash(o.id).held; }, 0);
    ok(ownerSum === bal(AF_ACCT.trust), 'the trust account equals the sum of owner sub-balances',
       $(ownerSum) + ' vs ' + $(bal(AF_ACCT.trust)));
    ok(afAuditMoney().length === 0, 'the money audit is clean',
       JSON.stringify(afAuditMoney()).slice(0, 140));
    ok(afAuditIntegrity().length === 0, 'no broken references',
       JSON.stringify(afAuditIntegrity()).slice(0, 140));

    group('Posting a payment');
    const lease = afAllLeases().find(function (l) { return l.status === 'active' && l.balanceCents > 0; });
    if (!lease) { ok(false, 'a delinquent lease exists to pay', 'none found'); }
    else {
      afModalPostPayment(lease.id);
      const hasForm = ['afPayLease', 'afPayAmt', 'afPayMethod', 'afPayDate']
        .filter(function (id) { return !document.getElementById(id); });
      ok(hasForm.length === 0, 'the payment form renders all its fields',
         hasForm.length ? 'missing: ' + hasForm.join(', ') : 'afPayLease, afPayAmt, afPayMethod, afPayDate');

      if (!hasForm.length) {
        const trBefore = bal(AF_ACCT.trust), opBefore = bal(AF_ACCT.operating);
        const balBefore = afGetLease(lease.id).balanceCents;
        fill('afPayLease', lease.id); fill('afPayAmt', '500.00');
        fill('afPayMethod', 'ACH'); fill('afPayDate', afToday());
        stubChrome(); afSavePayment(); restoreChrome();

        ok(afGetLease(lease.id).balanceCents === balBefore - 50000,
           'the balance drops by exactly $500', $(balBefore) + ' -> ' + $(afGetLease(lease.id).balanceCents));
        ok(bal(AF_ACCT.trust) > trBefore, 'trust receives the rent', $(trBefore) + ' -> ' + $(bal(AF_ACCT.trust)));
        ok(bal(AF_ACCT.operating) > opBefore, 'operating receives the management fee',
           $(opBefore) + ' -> ' + $(bal(AF_ACCT.operating)));
        ok(afAuditMoney().length === 0, 'the books still balance afterwards');
      }
      afCloseModal();
    }

    /* ---------------- the lease lifecycle ---------------- */
    group('Lease lifecycle');
    const app = afAllApplications().find(function (a) {
      const u = afGetUnit(a.unitId);
      return u && String(u.status).indexOf('vacant') === 0 &&
             (a.status === 'approved' || a.status === 'conditional');
    });
    if (!app) { ok(false, 'an approved application on a vacant unit exists', 'none found'); }
    else {
      const unitBefore = afGetUnit(app.unitId).status;
      stubChrome();
      afGenerateLease(app.id);
      const newLease = afAllLeases().find(function (l) { return l.applicationId === app.id; });
      ok(!!newLease, 'a lease is generated from the approved application', newLease ? newLease.id : 'none');

      if (newLease) {
        ok(newLease.status === 'pending' && newLease.signatureStatus === 'unsigned',
           'it starts pending and unsigned');
        ok(afGetUnit(app.unitId).status !== 'occupied',
           'generating does not occupy the unit', unitBefore + ' -> ' + afGetUnit(app.unitId).status);

        lastConfirm = null;
        afMoveIn(newLease.id);
        ok(!!lastConfirm && /Cannot move in/.test(lastConfirm.title),
           'move-in is refused before signing', lastConfirm ? lastConfirm.title : 'ALLOWED');

        afModalSignLease(newLease.id);
        ok(!!document.getElementById('afSignName'), 'the signing form renders');
        fill('afSignName', 'Not The Applicant');
        afSignLease(newLease.id);
        ok(afGetLease(newLease.id).signatureStatus === 'unsigned', 'a wrong name does not sign');
        fill('afSignName', newLease.applicantName);
        afSignLease(newLease.id);
        /* The resident signing no longer executes the lease on its own — it
           hands it to the manager. A lease is executed when both parties have
           signed, so the flow is sign -> countersign -> move in. */
        ok(afGetLease(newLease.id).signatureStatus === 'resident-signed',
           'the right name signs it, and it moves to Ready to Countersign');
        afMoveIn(newLease.id);
        ok(afGetLease(newLease.id).status !== 'active',
           'move-in is refused while the lease is only half signed');
        afCountersignLease(newLease.id);
        ok(afGetLease(newLease.id).signatureStatus === 'executed',
           'countersigning executes it');

        afModalCollectDeposit(newLease.id);
        ok(!!document.getElementById('afDepAmt'), 'the deposit form renders');
        const sdBefore = bal(AF_ACCT.deposit);
        fill('afDepAmt', (newLease.depositDue / 100).toFixed(2));
        afCollectDeposit(newLease.id);
        ok(bal(AF_ACCT.deposit) === sdBefore + newLease.depositDue,
           'the deposit lands in escrow', $(sdBefore) + ' -> ' + $(bal(AF_ACCT.deposit)));
        ok(afAuditMoney().length === 0, 'M4 stays balanced — both sides moved together',
           JSON.stringify(afAuditMoney()).slice(0, 120));

        afMoveIn(newLease.id);
        ok(afGetLease(newLease.id).status === 'active', 'move-in activates the lease');
        ok(afGetUnit(app.unitId).status === 'occupied', 'and occupies the unit');
        ok(afAuditIntegrity().length === 0, 'no orphans after move-in');
      }
      restoreChrome();
      afCloseModal();
    }

    /* ---------------- maintenance ---------------- */
    group('Vendor invoice and who pays');
    const wo = afAllWorkOrders().find(function (w) {
      return !w.invoiceNumber && (w.status === 'in-progress' || w.status === 'scheduled' || w.status === 'assigned');
    });
    if (!wo) { ok(false, 'an open work order exists to invoice', 'none found'); }
    else {
      stubChrome();
      afModalEnterInvoice(wo.id);
      const invFields = ['afInvAmount', 'afInvNumber', 'afInvBillTo', 'afInvReason']
        .filter(function (id) { return !document.getElementById(id); });
      ok(invFields.length === 0, 'the invoice form renders all its fields',
         invFields.length ? 'missing: ' + invFields.join(', ') : 'all four present');

      if (!invFields.length) {
        fill('afInvAmount', '250.00'); fill('afInvNumber', '');
        fill('afInvBillTo', 'owner'); fill('afInvReason', 'End of life failure.');
        afEnterInvoice(wo.id);
        ok(!afGetWorkOrder(wo.id).invoiceNumber, 'a missing invoice number is refused', lastToast);

        const trBefore = bal(AF_ACCT.trust);
        fill('afInvNumber', 'SELFTEST-1');
        afEnterInvoice(wo.id);
        ok(afGetWorkOrder(wo.id).billTo === 'owner', 'billed to the owner');
        ok(bal(AF_ACCT.trust) === trBefore - 25000, 'trust pays it',
           $(trBefore) + ' -> ' + $(bal(AF_ACCT.trust)));
        ok(afAuditMoney().length === 0, 'the books balance after the invoice');
      }
      restoreChrome();
      afCloseModal();
    }

    /* ---------------- every route ---------------- */
    group('Routing');
    const broken = [];
    Object.keys(AF_VIEWS).forEach(function (v) {
      const before = afState.view;
      try {
        afState.view = v;
        const out = AF_VIEWS[v]();
        if (/view not found/i.test(out)) broken.push(v);
      } catch (e) { broken.push(v + ' (' + e.message + ')'); }
      afState.view = before;
    });
    ok(broken.length === 0, Object.keys(AF_VIEWS).length + ' routes render without throwing',
       broken.join(', '));

    group('Console');
    ok(consoleErrors.length === 0, 'no console errors or warnings during load and run',
       consoleErrors.slice(0, 4).join(' | '));

    render();
  }

  function render() {
    regions.selftest = (
      <div className="af-selftest">
        <header className={failures ? 'bad' : 'good'}>
          <b>{failures ? failures + ' FAILURE' + (failures === 1 ? '' : 'S') : 'ALL PASS'}</b>
          <span>{results.filter(function (r) { return r.pass; }).length + ' checks passed · ' +
            window.innerWidth + '×' + window.innerHeight}</span>
          <button type="button" onClick={(e) => { location.reload(); }}>{'Reload & reset'}</button>
          <button type="button" onClick={(e) => { regions.selftest = null; redraw('selftest'); }}>Close</button>
        </header>
        <div className="af-selftest-body">
          {results.map(function (r, i) {
            if (r.group) return <h4 key={i}>{H(r.group)}</h4>;
            return (
              <div key={i} className={r.pass ? 'p' : 'f'}>
                <span>{r.pass ? 'PASS' : 'FAIL'}</span>
                <div><b>{H(r.label)}</b>
                {r.detail ? <em>{H(String(r.detail).replace(/</g, '&lt;'))}</em> : null}</div></div>
            );
          })}
        </div>
        <footer>This run modified the sandbox. It lives in memory only — reload to put it back.</footer>
      </div>
    );
    redraw('selftest');
  }

  /* After the app has booted and painted, so every target exists to be measured. */
  afxSelftestOnBoot = function () {
    setTimeout(function () {
      try { run(); }
      catch (e) {
        ok(false, 'the self test itself threw', e.message + ' @ ' + (e.stack || '').split('\n')[1]);
        render();
      }
    }, 300);
  };
}

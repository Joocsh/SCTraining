/** @jsxImportSource ./jsx */
/* Docusign VA Training Simulator — view engine and scenario logic.

   Chrome matched to the Docusign 2024 rebrand: lowercase wordmark, blue Start
   button, grouped sidebar, and the Agreements list from
   Images-resources/Screenshot-2024-05-16-at-9.08.45-AM.webp. Only that one
   capture of the rebrand exists, so Home, Templates, Reports, Settings, the
   wizard and the signer experience are extensions of its visual language rather
   than copies of a reference — if better captures arrive, they win.

   State is split in two (see below): lesson progress persists, everything a
   visitor touches lives in memory and dies on reload.

   v3: v1/v2 credited items that auto-completed on navigation and had a fake exam
   (a checklist mirror with no questions). Bumping the key discards that progress
   rather than carrying false completions forward.

   (Was Docusign/docusign-app.js. The functions are the plain page's, in the same
   order; what they put in with innerHTML is JSX now — see ui.jsx for how a part of
   the screen is drawn when, and the end of this file for what the page's own
   markup reads from here.) */
import { Fragment, isValidElement, cloneElement } from 'react';
import { setFrameDecos, FrameDecos, resetFrameDecos, listen, voidHref } from './ui.jsx';
import { draw, patchRegion, clearRegion, setRegion, regionState, Region, Live, openLayer, fillLayer, closeLayer, styleAttr, hasLayer, layerState, cx, H, css, nativeChange } from './ui.jsx';
import { SimEngine, simToast, simWalkExit, simCloseDoc, simWalkAdvance, simWalkBack, simWalkJumpTo, simWalkShowComplete, simWalkStart, simDocFrame, simOnDocClose, esc, escAttr } from './sim.jsx';
import { DS_TODAY, DS_BRAND_NAVY, DS_BRAND_YELLOW, DS_BRAND_BLUE, DS_ENVELOPES, DS_TEMPLATES, DS_CHECKLISTS, DS_SCENARIOS, DS_TRIAGE_ITEMS, DS_VERIFY_ITEMS, DS_COMPOSE_ITEMS, DS_LESSONS, DS_EXAM_PASS_PCT, DS_EXAM_MINUTES, DS_EXAM_BLUEPRINT, DS_EXAM_BANK } from './data.js';
import { dsSHash, dsSRand, DS_S_EPOCH, dsSDay, dsSStamp, DS_S_SENDERS, DS_S_USERS, DS_S_CONTACTS, DS_S_MAX_OFFSET, DS_S_STREETS, DS_S_CITIES, DS_S_TYPES, DS_S_STATUS_PLAN, DS_S_RECIP_STATUS, dsSBuildFields, dsSBuildEnvelopes, DS_S_MAIL_ENVELOPES, DS_S_ENVELOPES, DS_S_GROUPS, DS_S_CAPABILITIES, DS_S_PERMISSION_PROFILES, DS_S_SIGNING_GROUPS, DS_S_BRANDS, DS_S_EMAIL_TEMPLATES, DS_S_CONNECTED_APPS, DS_S_API_KEYS, DS_S_CONNECT, DS_S_PLAN, DS_S_REGIONAL, dsSOfficeIp, DS_S_SECURITY_EVENTS, DS_S_TEMPLATES, DS_S_BULK_BATCHES, DS_S_POWERFORMS, DS_S_SHARED_ACCESS, DS_S_REPORT_CATALOG, dsSBuildNotifications, DS_S_NOTIFICATIONS, DS_S_FOLDER_MAP } from './shell-data.js';
import { DS_EXAM_BANK_EXT } from './data-ext.js';
import { dsTourStart } from './tour.jsx';
import { currentUser, setModeScore } from '../../../../lib/core.js';

/* the plain page's SCApp, for the few places that read the signed-in user or record a score */
const SCApp = { currentUser, setModeScore };

const DS_LS_KEY = 'ds_va_training_v3';

/* ---------- Dual state model ----------
   Two stores, because two kinds of state want opposite lifetimes.

   dsStore is course progress. It survives a reload, because a trainee who refreshes
   mid-lesson must not lose what they earned. It is the ONLY thing written to
   localStorage, and nothing a casual visitor touches may end up in here.

   dsDemo is everything a visitor creates or edits while exploring the product:
   envelopes they send, folders they make, settings they type into. It is a plain
   in-memory object, so F5 wipes it and the next visitor gets a clean simulator.
   Note that sessionStorage would NOT work here — it also survives a reload; only
   memory gives the "nothing I did persists" behaviour the demo needs. */

const DS_STORE_DEFAULTS = {
  checklist: {}, scenarios: {},
  reviews: {}, triages: {}, composes: {},
  tourSeen: false, exam: null,
  lessonsDone: {},
  shuffleSalt: null
};
function dsDefaultStore() { return JSON.parse(JSON.stringify(DS_STORE_DEFAULTS)); }
let dsStore = dsDefaultStore();

const DS_DEMO_DEFAULTS = {
  overrides: {},
  folders: ['Buyer Packages', 'Closed 2026', 'Escrow Docs'],
  folderMap: {},
  auditLogs: {},
  drafts: {},
  activeFolder: 'all',
  searchQuery: '',
  dateFilter: '6m',
  selected: [],
  user: {
    name: 'Alex Rivera',
    email: 'alex.rivera@agency.com',
    role: 'Real Estate Transaction Coordinator (VA)',
    accountName: 'Keller Williams Realty — Lone Star',
    accountId: 'KW-TX-98421'
  },
  /* Both seeded from the catalogue rather than written here, so a folder count
     is never zero on first load and every notification cites a real envelope.
     They still live in dsDemo: marking one read, or moving an envelope, is the
     visitor's change and must die with the tab. */
  notifications: [],
  settings: {},
  /* Tombstones for permanently-deleted envelopes, and names whose shared access
     was revoked. Both are demo state: the catalogue itself is immutable, so a
     removal is recorded as an exclusion rather than an edit. */
  purged: {},
  revokedShares: [],
  templates: [],
  advanced: {}
};
function dsDefaultDemo() {
  const d = JSON.parse(JSON.stringify(DS_DEMO_DEFAULTS));
  if (typeof DS_S_FOLDER_MAP !== 'undefined') d.folderMap = JSON.parse(JSON.stringify(DS_S_FOLDER_MAP));
  if (typeof DS_S_NOTIFICATIONS !== 'undefined') d.notifications = JSON.parse(JSON.stringify(DS_S_NOTIFICATIONS));
  return d;
}
let dsDemo = dsDefaultDemo();
function dsDefaultState() {
  return {
  view: 'dashboard',
  envelopeFilter: 'all',
  activeFolder: 'all',
  searchQuery: '',
  /* Docusign opens on a 6-month window, which is why that pill is the lit one. */
  dateFilter: '6m',
  senderFilter: 'all',
  /* Paging lives in dsState, not dsDemo: which page you are on is view state, not
     something the visitor created. Every filter change resets it to 1 — see
     dsResetPage(), which each filter handler calls. */
  page: 1,
  pageSize: 20,
  activeEnvId: null,
  activeScenarioId: null,
  activeTriageId: null,
  activeVerifyId: null,
  activeComposeId: null,
  activeTemplateId: null,
  bulkOpen: null,
  advancedOpen: false,
  lessonId: null,
  settingsPage: 'profile',
  reportTab: 'overview',
  tmplQuery: '',
  tmplCat: 'all',
  examIndex: 0,
  wizardStep: 1,
  wizardData: null,   /* populated by dsResetWizard() */
  activeCanvasRecipId: 'wr1',
  selectedCanvasFieldId: null,
  /* Which page of the attached document the canvas is showing. View state, not
     learner data, by the same reasoning as `page` above — so it lives here and
     never reaches dsDemo. Resets to 1 whenever the wizard resets. */
  canvasPage: 1,
  canvasDocIndex: 0,
  signerEnvId: null,
  signerRecipId: null,
  signerStep: 'consent', // 'consent', 'signing', 'finished'
  signerStyleIdx: 0,
  popoverOpen: null // 'account', 'notif', null
};
}
export let dsState = dsDefaultState();

/* Default wizard state — starts clean like real DocuSign. Sample presets auto-fill on click. */
function dsResetWizard() {
  dsState.wizardStep = 1;
  /* A fresh envelope always opens on the first page of the first document, and
     nothing is selected yet. */
  dsState.canvasPage = 1;
  dsState.canvasDocIndex = 0;
  dsState.selectedCanvasFieldId = null;
  dsState.wizardData = {
    subject: '',
    message: '',
    documents: [],
    recipients: [
      { id: 'wr1', name: '', email: '', role: 'Buyer', action: 'Needs to Sign', order: 1 }
    ],
    fields: [],
    useSequentialOrder: true
  };
  dsState.wizardBaseline = JSON.stringify(dsState.wizardData);
}


/* ---------- Persistence ----------
   Dual-layer persistence:
   1. Lesson Progress (`dsStore` -> `ds_va_training_v3`): graded curriculum tracking.
   2. Interactive Session (`dsDemo` & `dsState` -> `ds_va_demo_v4` & `ds_va_state_v4`):
      Survives standard page reloads, tab navigation, and back/forward buttons so
      work is never lost during normal exploration.
   3. Hard Refresh (`Ctrl + F5` / `Ctrl + Shift + R`) or Reset buttons:
      Cleans the session data back to initial factory state. */

const DS_LS_DEMO_KEY = 'ds_va_demo_v4';
const DS_LS_STATE_KEY = 'ds_va_state_v4';

function dsSaveDemo() {
  try {
    localStorage.setItem(DS_LS_DEMO_KEY, JSON.stringify(dsDemo));
    if (dsState && dsState.wizardData) {
      localStorage.setItem(DS_LS_STATE_KEY, JSON.stringify({
        view: dsState.view,
        wizardData: dsState.wizardData,
        wizardStep: dsState.wizardStep,
        envelopeFilter: dsState.envelopeFilter,
        activeFolder: dsState.activeFolder
      }));
    }
  } catch (e) {}
}

function dsLoad() {
  try {
    const raw = localStorage.getItem(DS_LS_KEY);
    dsStore = raw ? Object.assign(dsDefaultStore(), JSON.parse(raw)) : dsDefaultStore();
  } catch (e) { dsStore = dsDefaultStore(); }

  try {
    const rawDemo = localStorage.getItem(DS_LS_DEMO_KEY);
    dsDemo = rawDemo ? Object.assign(dsDefaultDemo(), JSON.parse(rawDemo)) : dsDefaultDemo();
  } catch (e) { dsDemo = dsDefaultDemo(); }

  try {
    const rawState = localStorage.getItem(DS_LS_STATE_KEY);
    if (rawState) {
      const st = JSON.parse(rawState);
      if (st.wizardData) dsState.wizardData = st.wizardData;
      if (st.wizardStep) dsState.wizardStep = st.wizardStep;
      if (st.view && st.view !== 'signer') dsState.view = st.view;
      if (st.envelopeFilter) dsState.envelopeFilter = st.envelopeFilter;
      if (st.activeFolder) dsState.activeFolder = st.activeFolder;
    }
  } catch (e) {}

  if (!dsState.wizardData) dsResetWizard();
}

function dsSave() { localStorage.setItem(DS_LS_KEY, JSON.stringify(dsStore)); }
function dsResetProgress() {
  dsConfirm({
    title: 'Reset Sandbox',
    body: 'Reset all envelopes, documents, and lesson progress to the initial state?',
    confirmLabel: 'Reset Sandbox',
    danger: true,
    onConfirm: () => {
      if (SimEngine && SimEngine.walkActive && SimEngine.walkActive()) {
        simWalkExit(true);
      }
      try {
        localStorage.removeItem(DS_LS_KEY);
        localStorage.removeItem(DS_LS_DEMO_KEY);
        localStorage.removeItem(DS_LS_STATE_KEY);
      } catch (e) {}
      dsStore = dsDefaultStore();
      dsDemo = dsDefaultDemo();
      dsAsk = null;
      dsAskLast = null;
      dsState.view = 'dashboard';
      dsState.lessonId = null;
      dsState.activeEnvId = null;
      dsState.activeScenarioId = null;
      dsState.activeTriageId = null;
      dsState.activeVerifyId = null;
      dsState.activeComposeId = null;
      dsResetWizard();
      dsSave();
      simToast('Sandbox and lesson progress restored to initial state.', { tone: 'good' });
      dsSyncNav();
      dsRenderRoot();
    }
  });
}

/* Drops visitor session data back to clean factory state */
function dsResetDemo() {
  try {
    localStorage.removeItem(DS_LS_DEMO_KEY);
    localStorage.removeItem(DS_LS_STATE_KEY);
  } catch (e) {}
  dsDemo = dsDefaultDemo();
  dsResetWizard();
  dsRenderRoot();
}

// Intercept Ctrl+F5 or Ctrl+Shift+R to clear transient session state
/* (a window keydown listener while the page is open, see dsBoot) */
function dsHardRefreshKey(e) {
  if ((e.ctrlKey || e.metaKey) && (e.key === 'F5' || (e.shiftKey && (e.key === 'R' || e.key === 'r')))) {
    try {
      localStorage.removeItem(DS_LS_DEMO_KEY);
      localStorage.removeItem(DS_LS_STATE_KEY);
    } catch (err) {}
  }
}

/* ---------- Envelope access (respects overrides) ---------- */
/* The account is three layers: the five curriculum envelopes (frozen, graded),
   the background catalogue in docusign-shell-data.js, and whatever the visitor
   created or edited this session. Curriculum wins on id collision — a lesson
   must never be shadowed by scenery. */
function dsBaseEnvelopes() {
  return DS_ENVELOPES.concat(typeof DS_S_ENVELOPES !== 'undefined' ? DS_S_ENVELOPES : []);
}
function dsGetEnvelope(envId) {
  const base = dsBaseEnvelopes().find(e => e.id === envId);
  const ov = dsDemo.overrides[envId];
  if (!base && !ov) return null;
  if (!base && ov) return JSON.parse(JSON.stringify(ov));   /* trainee-created envelope (from wizard) */
  const cleanBase = JSON.parse(JSON.stringify(base));
  if (!ov) return cleanBase;
  /* Merge: shallow scalars + deep recipients */
  const merged = Object.assign({}, cleanBase, ov);
  merged.recipients = (ov.recipients || cleanBase.recipients).map(r => Object.assign({}, r));
  merged.documents  = ov.documents || cleanBase.documents;
  merged.fields     = ov.fields || cleanBase.fields;
  return merged;
}
/* Everything the account holds: curriculum + background + anything created this
   session, with overrides applied and newest first. */
function dsAllEnvelopes() {
  const base = dsBaseEnvelopes();
  const baseIds = base.map(e => e.id);
  const createdIds = Object.keys(dsDemo.overrides).filter(id => baseIds.indexOf(id) === -1);
  return baseIds.concat(createdIds)
    .filter(id => !dsDemo.purged[id])
    .map(dsGetEnvelope)
    .filter(Boolean)
    .sort((a, b) => (a.createdDate < b.createdDate ? 1 : a.createdDate > b.createdDate ? -1 : 0));
}

/* Curriculum templates plus the catalogue plus any templates created this session. */
function dsAllTemplates() {
  const base = DS_TEMPLATES.concat(typeof DS_S_TEMPLATES !== 'undefined' ? DS_S_TEMPLATES : []);
  const extra = (dsDemo && dsDemo.templates) ? dsDemo.templates : [];
  return base.concat(extra);
}
function dsSetEnvelopeOverride(envId, patch) {
  dsDemo.overrides[envId] = Object.assign(dsDemo.overrides[envId] || {}, patch);
  dsSaveDemo();
}

/* ---------- Checklist marking (walkthrough-aware) ----------
   dsMark() is the ONLY write path for checklist items. Every call site must be an
   event handler, NEVER a render function — that was the v2 bug where 7 items auto-
   completed on navigation.

   The training gate: product mode and demo mode never grade. The 17 checklist
   triggers stay wired to exactly the same controls they always were — this gate
   decides whether the gesture counts, not where it lives. That is what makes
   this change safe: no call site moves. */
function dsScopedItemKey(id, lessonId) {
  if (!id) return id;
  const walkLid = (typeof SimEngine !== 'undefined' && SimEngine.currentLesson && SimEngine.currentLesson()) ? SimEngine.currentLesson().id : null;
  const lid = lessonId || dsState.lessonId || walkLid;
  return lid ? id + '#' + lid : id;
}

function dsMark(id) {
  /* Product mode and demo mode never grade. */
  if (!dsTrainingActive()) return;
  /* Suppress marks during engine-driven navigation (lesson step setup). */
  if (dsSuppressMarks) return;

  const scopedId = dsScopedItemKey(id);
  const alreadyDone = !!dsStore.checklist[scopedId];
  if (!alreadyDone) {
    dsStore.checklist[scopedId] = true;
    dsSave();
  }
  /* If the walkthrough is actively showing this step, it needs to hear about it
     even if the item was already done from a previous session. */
  const step = (SimEngine.walkActive()) ? SimEngine.currentStep() : null;
  const walkActiveOnThis = step && step.type === 'do' && step.checklistId === id;
  if (!alreadyDone || walkActiveOnThis) dsNotifyStepDone(id);
}

/* esc/escAttr are bound from the shared engine — the project keeps exactly one
   definition of each (assets/js/sim-engine.js). */

/* ---------- Icon set ----------
   Docusign's own UI uses no emoji anywhere, and emoji are the fastest tell that a
   screen is not the real product: every OS paints them differently, they carry
   their own colour, and they sit on a different baseline than the text beside them.
   These are stroke glyphs on a 24-unit grid, rendered at 16px in currentColor so
   they inherit whatever the surrounding text is doing. Same approach as QZ_ICONS in
   the Qualia module. */
const DS_ICONS = {
  check:       <polyline points="20 6 9 17 4 12"></polyline>,
  x:           <><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></>,
  code:        <><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></>,
  caret:       <polyline points="6 9 12 15 18 9"></polyline>,
  caretRight:  <polyline points="9 18 15 12 9 6"></polyline>,
  arrowLeft:   <><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></>,
  arrowRight:  <><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></>,
  folder:      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>,
  alert:       <>
    <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
    <line x1="12" y1="9" x2="12" y2="13"></line>
    <line x1="12" y1="17" x2="12.01" y2="17"></line>
  </>,
  mail:        <><rect x="2" y="4" width="20" height="16" rx="2"></rect><polyline points="22 6 12 13 2 6"></polyline></>,
  edit:        <>
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
    <path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z"></path>
  </>,
  ban:         <><circle cx="12" cy="12" r="10"></circle><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line></>,
  pen:         <>
    <path d="M12 19l7-7 3 3-7 7-3-3z"></path>
    <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18z"></path>
    <path d="M2 2l7.586 7.586"></path>
    <circle cx="11" cy="11" r="2"></circle>
  </>,
  history:     <><path d="M3 3v5h5"></path><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"></path><path d="M12 7v5l4 2"></path></>,
  download:    <>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
    <polyline points="7 10 12 15 17 10"></polyline>
    <line x1="12" y1="15" x2="12" y2="3"></line>
  </>,
  award:       <><circle cx="12" cy="8" r="6"></circle><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"></path></>,
  chart:       <>
    <line x1="18" y1="20" x2="18" y2="10"></line>
    <line x1="12" y1="20" x2="12" y2="4"></line>
    <line x1="6" y1="20" x2="6" y2="14"></line>
  </>,
  file:        <>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
    <polyline points="14 2 14 8 20 8"></polyline>
  </>,
  fileText:    <>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
    <polyline points="14 2 14 8 20 8"></polyline>
    <line x1="16" y1="13" x2="8" y2="13"></line>
    <line x1="16" y1="17" x2="8" y2="17"></line>
  </>,
  inbox:       <>
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12"></polyline>
    <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path>
  </>,
  send:        <><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></>,
  trash:       <>
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
  </>,
  clock:       <><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></>,
  checkCircle: <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></>,
  xCircle:     <>
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="15" y1="9" x2="9" y2="15"></line>
    <line x1="9" y1="9" x2="15" y2="15"></line>
  </>,
  bulb:        <>
    <path d="M9 18h6"></path>
    <path d="M10 22h4"></path>
    <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.6 4.6 0 0 1 8.91 14"></path>
  </>,
  calendar:    <>
    <rect x="3" y="4" width="18" height="18" rx="2"></rect>
    <line x1="16" y1="2" x2="16" y2="6"></line>
    <line x1="8" y1="2" x2="8" y2="6"></line>
    <line x1="3" y1="10" x2="21" y2="10"></line>
  </>,
  type:        <>
    <polyline points="4 7 4 4 20 4 20 7"></polyline>
    <line x1="9" y1="20" x2="15" y2="20"></line>
    <line x1="12" y1="4" x2="12" y2="20"></line>
  </>,
  checkSquare: <>
    <polyline points="9 11 12 14 22 4"></polyline>
    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
  </>,
  pin:         <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></>,
  search:      <><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></>,
  play:        <polygon points="5 3 19 12 5 21 5 3"></polygon>,
  zap:         <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>,
  users:       <>
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
    <circle cx="9" cy="7" r="4"></circle>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
  </>,
  user:        <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></>,
  grid:        <>
    <rect x="3" y="3" width="7" height="7" rx="1"></rect>
    <rect x="14" y="3" width="7" height="7" rx="1"></rect>
    <rect x="3" y="14" width="7" height="7" rx="1"></rect>
    <rect x="14" y="14" width="7" height="7" rx="1"></rect>
  </>,
  settings:    <>
    <circle cx="12" cy="12" r="3"></circle>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
  </>,
  shield:      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>,
  key:         <path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3"></path>,
  layers:      <>
    <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
    <polyline points="2 17 12 22 22 17"></polyline>
    <polyline points="2 12 12 17 22 12"></polyline>
  </>,
  bell:        <><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></>,
  plus:        <><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></>,
  filter:      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>,
  more:        <>
    <circle cx="12" cy="5" r="1.6"></circle>
    <circle cx="12" cy="12" r="1.6"></circle>
    <circle cx="12" cy="19" r="1.6"></circle>
  </>,
  link:        <>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
  </>,
  refresh:     <>
    <polyline points="23 4 23 10 17 10"></polyline>
    <polyline points="1 20 1 14 7 14"></polyline>
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
  </>,
  building:    <>
    <rect x="4" y="2" width="16" height="20" rx="1"></rect>
    <path d="M9 22v-4h6v4"></path>
    <path d="M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01M12 6h.01M12 10h.01M12 14h.01"></path>
  </>,
  copy:        <>
    <rect x="9" y="9" width="13" height="13" rx="2"></rect>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
  </>,
  eye:         <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></>,
  printer:     <>
    <polyline points="6 9 6 2 18 2 18 9"></polyline>
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
    <rect x="6" y="14" width="12" height="8"></rect>
  </>,
  help:        <>
    <circle cx="12" cy="12" r="10"></circle>
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
    <line x1="12" y1="17" x2="12.01" y2="17"></line>
  </>,
  restore:     <><path d="M3 7v6h6"></path><path d="M3.51 13a9 9 0 1 0 2.13-5.36L3 10"></path></>,
  archive:     <>
    <rect x="2" y="4" width="20" height="5" rx="1"></rect>
    <path d="M4 9v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9"></path>
    <line x1="10" y1="13" x2="14" y2="13"></line>
  </>,
  briefcase:   <><rect x="2" y="7" width="20" height="14" rx="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></>,
  home:        <><path d="M3 10.5 12 3l9 7.5"></path><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"></path></>,
  /* Used by the lesson banner to signal "you are in a course". */
  book:        <>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
  </>
};

/* Inline SVG at text size. `cls` lets a caller colour or nudge one instance
   without duplicating the path data. */
function dsIcon(name, size, cls) {
  const d = DS_ICONS[name];
  if (!d) return '';
  const s = size || 16;
  return <svg className={`ds-ico${cls ? ` ${cls}` : ''}`} width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{d}</svg>;
}

/* Status glyph for the agreements list. Unlike dsIcon these are filled discs with a
   knocked-out mark, which is how the 2024 list renders status — a stroke outline at
   this size reads as noise next to the label. */
const DS_STATUS_ICONS = {
  completed: <>
    <circle cx="12" cy="12" r="10" fill="currentColor"></circle>
    <polyline points="8 12.5 11 15.5 16.5 9" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"></polyline>
  </>,
  waiting:   <>
    <circle cx="12" cy="12" r="10" fill="currentColor"></circle>
    <polyline points="12 7 12 12 15.5 14" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"></polyline>
  </>,
  draft:     <circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeDasharray="3 3"></circle>,
  voided:    <>
    <circle cx="12" cy="12" r="10" fill="currentColor"></circle>
    <line x1="7.5" y1="7.5" x2="16.5" y2="16.5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"></line>
    <line x1="16.5" y1="7.5" x2="7.5" y2="16.5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"></line>
  </>,
  declined:  <>
    <circle cx="12" cy="12" r="10" fill="currentColor"></circle>
    <line x1="7.5" y1="7.5" x2="16.5" y2="16.5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"></line>
    <line x1="16.5" y1="7.5" x2="7.5" y2="16.5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"></line>
  </>,
  expired:   <>
    <circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" strokeWidth="1.8"></circle>
    <line x1="12" y1="7.5" x2="12" y2="12.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"></line>
    <line x1="12" y1="16" x2="12" y2="16.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"></line>
  </>,
  deleted:   <>
    <circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" strokeWidth="1.8"></circle>
    <line x1="8" y1="12" x2="16" y2="12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"></line>
  </>,
  /* A shield, not a cross: an authentication failure is a security event, and it
     must not read as the same thing as a decline. */
  authfail:  <>
    <path d="M12 2.6 4.2 5.4v6c0 5.2 7.8 9.9 7.8 9.9s7.8-4.7 7.8-9.9v-6z" fill="currentColor"></path>
    <line x1="12" y1="8" x2="12" y2="12.6" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"></line>
    <line x1="12" y1="15.8" x2="12" y2="15.81" stroke="#fff" strokeWidth="2.4" strokeLinecap="round"></line>
  </>
};
function dsStatusIcon(status, size) {
  const d = DS_STATUS_ICONS[status] || DS_STATUS_ICONS.draft;
  const s = size || 18;
  return <svg className={`ds-status-ico st-${status}`} width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" focusable="false">{d}</svg>;
}

/* Monotonic counters, replacing three Math.random() id generators. A simulator
   whose ids change on every click cannot be screenshotted, and an audit trail
   keyed on a random id rewrites itself between repaints. */
let dsFieldSeq = 0;
let dsRecipSeq = 0;
let dsSentSeq = 0;

/* Certificate signature id, derived from the envelope and the signer so one
   certificate always shows one number. */
/* Signature id as DocuSign prints it under an adopted signature: 16 uppercase
   hex characters. dsSigId() returns a five-digit number used elsewhere in the
   UI and is deliberately left alone; this is the document-facing form. */
function dsSignatureHex(envId, email) {
  const rnd = dsMulberry32(dsHashString('sig|' + String(envId) + '|' + String(email)));
  let hex = '';
  while (hex.length < 16) hex += Math.floor(rnd() * 0x100000000).toString(16).padStart(8, '0');
  return hex.slice(0, 16).toUpperCase();
}

function dsSigId(envId, email) {
  const h = dsHashString(String(envId) + '|' + String(email));
  return 10000 + (h % 90000);
}

/* ---------- Deterministic option shuffling ----------
   Copied from the Qualia module's pattern: position is decided by a PRNG seeded on
   the item's id plus a per-session salt, so the same question keeps the same order
   while you look at it, but a different attempt shuffles differently. */
function dsHashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function dsMulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function dsShuffleSalt() {
  if (!dsStore.shuffleSalt) {
    /* Time-based only. The salt must differ between attempts so options get
       reshuffled, but it must not be Math.random(): the account has to be
       reproducible, and a stored timestamp already gives per-attempt variation. */
    dsStore.shuffleSalt = Date.now().toString(36);
    dsSave();
  }
  return dsStore.shuffleSalt;
}
function dsOptionOrder(itemId, n) {
  const rand = dsMulberry32(dsHashString(String(itemId) + '|' + dsShuffleSalt()));
  const order = [];
  for (let i = 0; i < n; i++) order.push(i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = order[i]; order[i] = order[j]; order[j] = tmp;
  }
  return order;
}

/* ---------- Scenario Score ---------- */
/* Scored on FIRST attempts, not on the latest one. Retaking exists so a trainee can work out
   why they were wrong, which is worth encouraging — but with unlimited retries and 4 options,
   scoring the latest answer would make everyone a 100%. The number reported outward is
   therefore what they got right without help, and the retry UI says so explicitly. */
function dsScenarioScore() {
  let correct = 0, answered = 0;
  DS_SCENARIOS.forEach(s => {
    const r = dsStore.scenarios[s.id];
    if (r && r.firstAttempt) { answered++; if (r.firstAttempt.correct) correct++; }
  });
  return { correct, answered, total: DS_SCENARIOS.length };
}
function dsScenarioFirstAttemptCorrect(scenarioId) {
  const s = dsStore.scenarios[scenarioId];
  return !!(s && s.firstAttempt && s.firstAttempt.correct);
}

/* ---------- User sync ---------- */
function dsSyncUser() {
  const su = SCApp && SCApp.currentUser && SCApp.currentUser();
  if (su) { dsShell.avatar = (su.avatar || su.name.charAt(0)).toUpperCase(); draw(); }
}


/* ---------- "Not in this demo" ----------
   One helper for every control the simulator shows but does not implement, so a
   click always answers with the same sentence instead of doing nothing. A dead
   button is the thing that most reliably breaks the illusion. */
function dsDemoAction(label) {
  simToast(label + ' is not available in this demo environment.');
}


/* ---------- Demo mode (?demo=1) ----------
   The link handed to a stakeholder. It hides the course scaffolding so the page
   reads purely as Docusign: no Lessons tab, no Final Exam, no lesson cards on
   Home. The "practice copy" strip stays — someone must never mistake this for a
   live account.

   Driven by a class on <body> rather than by deleting nodes, because the top bar
   and sidebar are re-rendered on navigation and removed nodes would come back. */
function dsDemoMode() {
  try { return new URLSearchParams(location.search).get('demo') === '1'; }
  catch (e) { return false; }
}

function dsApplyDemoMode() {
  if (!dsDemoMode()) return;
  dsBodyClass('ds-demo', true);

  /* If a bookmarked URL lands on a training view, send it somewhere that exists
     in demo mode instead of showing a screen the visitor cannot navigate back to. */
  const TRAINING = ['lessons', 'scenarios', 'lesson', 'scenario-detail', 'triage',
                    'verify', 'compose', 'exam', 'complete-transaction'];
  if (TRAINING.indexOf(dsState.view) > -1) dsGoto('dashboard');
}


/* ---------- Training-active gate ----------
   True only while the visitor is actually taking a lesson. Derived rather than
   stored: a second source of truth for "am I in a lesson" is a second thing that
   can go stale. The walkthrough answers for itself; dsState.lessonId covers the
   case where the trainee exits the walkthrough but keeps practising inside the
   lesson they opened. */
function dsTrainingActive() {
  if (dsDemoMode()) return false;
  return SimEngine.walkActive() || dsState.lessonId != null;
}

/* Set while the engine is repositioning the app for a lesson step. Navigation
   performed BY the course is not an achievement OF the trainee. With the M1 fix
   (no dsMark in dsGotoNow) this is belt-and-suspenders, but it costs nothing
   and closes the door for any future call site that might bypass the handlers. */
let dsSuppressMarks = false;

/* ---------- Type B: confirm before doing something irreversible ----------
   One modal for every destructive action, so "are you sure?" always looks and
   behaves the same. Options:
     title, body        what is about to happen and what it costs
     danger             red confirm button
     confirmLabel       verb, not "OK"
     reason             { label, min, placeholder } — when set, the confirm
                        button stays disabled until the text is long enough,
                        and the text is passed to onConfirm
     onConfirm(reason)  the actual effect

   The reason option is not decoration: DocuSign genuinely refuses to void an
   envelope without one, and a VA who learns to type a real reason here writes a
   better audit trail for the next person who opens the file. */
function dsConfirm(opts) {
  dsCloseConfirm();
  const needsReason = !!opts.reason;
  const min = (opts.reason && opts.reason.min) || 10;

  openLayer('dsConfirmModal', <div className="ds-modal-backdrop" id="dsConfirmModal"><div className="ds-modal ds-confirm" role="dialog" aria-modal="true" aria-labelledby="dsConfirmTitle">
      <div className="ds-confirm-head">
        <span className={`ds-confirm-ico ${opts.danger ? 'danger' : ''}`}>{dsIcon(opts.danger ? 'alert' : 'help', 20)}</span>
        {' '}
        <h3 id="dsConfirmTitle">{opts.title || 'Are you sure?'}</h3>
      </div>
      <div className="ds-confirm-body">
        {opts.body ? <p>{opts.body}</p> : ''}
        {' '}
        {opts.list && opts.list.length ? <ul className="ds-confirm-list">{opts.list.map(x => <li>{x}</li>)}</ul> : ''}
        {' '}
        {needsReason ? <>
          {' '}
          <label className="ds-confirm-reason">
            <span>{opts.reason.label || 'Reason'}</span>
            {' '}
            <textarea id="dsConfirmReason" rows="3" placeholder={opts.reason.placeholder || ''} onInput={() => dsConfirmReasonInput(min)} />
            {' '}
            <Live>{() => { const st = layerState('dsConfirmModal'); return st.hint == null
              ? <small id="dsConfirmHint">{min} characters minimum. This is recorded in the audit trail and shown to recipients.</small>
              : <small id="dsConfirmHint" className={st.ok ? 'ok' : undefined}>{st.hint}</small>; }}</Live>
          </label>
        </> : ''}
      </div>
      <div className="ds-confirm-foot">
        <button type="button" className="ds-btn" onClick={() => dsCloseConfirm()}>Cancel</button>
        {' '}
        <Live>{() => { const st = layerState('dsConfirmModal'); return <button type="button" id="dsConfirmGo" className={`ds-btn ${opts.danger ? 'danger-solid' : 'primary'}`} disabled={st.disabled != null ? st.disabled : needsReason} onClick={() => dsConfirmGo()}>{opts.confirmLabel || 'Confirm'}</button>; }}</Live>
      </div>
    </div></div>);
  dsConfirmPending = opts;

  const ta = document.getElementById('dsConfirmReason');
  if (ta) ta.focus();
}

let dsConfirmPending = null;

/* Live length check. Disabling the button rather than rejecting on submit means
   the requirement is visible before you have typed anything. */
function dsConfirmReasonInput(min) {
  const ta = document.getElementById('dsConfirmReason');
  const go = document.getElementById('dsConfirmGo');
  const hint = document.getElementById('dsConfirmHint');
  if (!ta || !go) return;
  const n = ta.value.trim().length;
  const st = layerState('dsConfirmModal');
  st.disabled = n < min;
  if (hint) {
    st.hint = n < min
      ? (min - n) + ' more character' + (min - n === 1 ? '' : 's') + ' needed. This is recorded in the audit trail.'
      : 'Recorded in the audit trail and shown to recipients.';
    st.ok = n >= min;
  }
  draw();
}

function dsConfirmGo() {
  const opts = dsConfirmPending;
  if (!opts) return;
  const ta = document.getElementById('dsConfirmReason');
  const reason = ta ? ta.value.trim() : '';
  dsCloseConfirm();
  if (opts.onConfirm) opts.onConfirm(reason);
}

function dsCloseConfirm() {
  closeLayer('dsConfirmModal');
  dsConfirmPending = null;
}


/* ============================================================================
   TYPE A ACTIONS — things that really happen
   ============================================================================
   Every one of these mutates dsDemo and repaints, so the effect is visible
   immediately and gone after F5. They used to be toasts, which is the wrong
   answer for anything the simulator can actually do: a toast saying "restore is
   not available" next to a Restore button teaches a VA nothing.
   ============================================================================ */

/* ---------- Deleted: restore and purge ---------- */

/* Restoring puts the envelope back in the state it was in before deletion. The
   catalogue is immutable, so "before" is reconstructed: a deleted envelope whose
   recipients all signed was completed; anything else was still out. */
function dsRestoreEnvelope(envId) {
  const env = dsGetEnvelope(envId);
  if (!env) return;
  const signers = (env.recipients || []).filter(r => r.action !== 'Receives a Copy');
  const allSigned = signers.length > 0 && signers.every(r => r.status === 'completed' || r.status === 'signed');
  const restored = allSigned ? 'completed' : 'waiting';
  dsSetEnvelopeOverride(envId, { status: restored, statusNote: null });
  dsAddAuditLog(envId, 'Envelope Restored', { text: 'Restored from Deleted to ' + dsStatusLabel(restored) });
  const folder = dsDemo.folderMap[envId];
  simToast('"' + env.subject + '" restored' + (folder ? ' to ' + folder : '') + '.', { tone: 'good' });
  dsRenderRoot();
}

/* Purging is the one action with no undo, so it asks first. It is recorded as a
   tombstone rather than a status, because the catalogue cannot be edited — and
   because a purged envelope has to disappear from every list, not just Deleted. */
function dsConfirmPurge(envId) {
  const env = dsGetEnvelope(envId);
  if (!env) return;
  dsConfirm({
    title: 'Delete permanently?',
    body: '"' + env.subject + '" and its certificate of completion will be removed from this account. This cannot be undone, and it is the one action Docusign will not reverse for you either.',
    danger: true,
    confirmLabel: 'Delete permanently',
    onConfirm: () => {
      dsDemo.purged[envId] = true;
      simToast('Envelope permanently deleted.', { tone: 'good' });
      dsRenderRoot();
    }
  });
}

/* ---------- Clipboard ----------
   navigator.clipboard is local; no network is involved. The fallback matters
   because the API is unavailable on insecure origins, and a Copy button that
   silently does nothing is worse than one that admits it. */
function dsCopyLink(text) {
  const done = () => simToast('Link copied to clipboard.', { tone: 'good' });
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => dsCopyFallback(text, done));
      return;
    }
  } catch (e) { /* falls through */ }
  dsCopyFallback(text, done);
}
function dsCopyFallback(text, done) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.className = 'ds-offscreen';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  document.body.removeChild(ta);
  if (ok) done(); else simToast('Copy blocked by the browser. The link is ' + text);
}

/* ---------- Shared access ---------- */
function dsConfirmRevokeShare(name) {
  dsConfirm({
    title: 'Remove ' + name + "'s access?",
    body: name + ' will no longer be able to open or act on envelopes in this account. Anything they have already sent stays where it is, under their name.',
    danger: true,
    confirmLabel: 'Remove access',
    onConfirm: () => {
      dsDemo.revokedShares.push(name);
      simToast('Removed shared access for ' + name + '.', { tone: 'good' });
      dsRenderRoot();
    }
  });
}

/* ---------- Advanced search ----------
   Was a toast. It is now the panel it looks like: five fields that narrow the
   same list every other filter narrows, so nothing about the result is special-
   cased. */
function dsAdvActive() {
  const a = dsDemo.advanced || {};
  return !!(a.subject || a.sender || a.recipient || a.from || a.to || (a.status && a.status !== 'all'));
}
function dsToggleAdvanced() {
  dsState.advancedOpen = !dsState.advancedOpen;
  dsRenderRoot();
}
function dsAdvancedSet(key, value) {
  if (!dsDemo.advanced) dsDemo.advanced = {};
  dsDemo.advanced[key] = value;
  dsResetPage();
  dsRenderRoot();
}
function dsAdvancedClear() {
  dsDemo.advanced = {};
  dsResetPage();
  dsRenderRoot();
}
function dsAdvancedPanelHTML() {
  if (!dsState.advancedOpen) return '';
  const a = dsDemo.advanced || {};
  const statuses = ['all', 'completed', 'waiting', 'draft', 'voided', 'expired', 'declined', 'authfail', 'deleted'];
  return <div className="ds-adv" role="region" aria-label="Advanced search">
      <div className="ds-adv-grid">
        <label>
          Subject contains
          {' '}
          <input type="text" defaultValue={a.subject || ''} onInput={(event) => dsAdvancedSet('subject', event.currentTarget.value)} />
        </label>
        {' '}
        <label>
          Sender
          {' '}
          <select className="ds-select" onChange={(event) => dsAdvancedSet('sender', event.currentTarget.value)}>
            <option value="">Anyone</option>
            {' '}
            {dsAccountSenders().map(s => <option value={s} {...(a.sender === s ? { selected: true } : {})}>{s}</option>)}
          </select>
        </label>
        {' '}
        <label>
          Recipient name or email
          {' '}
          <input type="text" defaultValue={a.recipient || ''} onInput={(event) => dsAdvancedSet('recipient', event.currentTarget.value)} />
        </label>
        {' '}
        <label>
          Status
          {' '}
          <select className="ds-select" onChange={(event) => dsAdvancedSet('status', event.currentTarget.value)}>
            {statuses.map(s => <option value={s} {...((a.status || 'all') === s ? { selected: true } : {})}>{s === 'all' ? 'Any status' : dsStatusLabel(s)}</option>)}
          </select>
        </label>
        {' '}
        <label>
          Created from
          {' '}
          <input type="date" defaultValue={a.from || ''} max={DS_TODAY} onChange={(event) => dsAdvancedSet('from', event.currentTarget.value)} />
        </label>
        {' '}
        <label>
          Created to
          {' '}
          <input type="date" defaultValue={a.to || ''} max={DS_TODAY} onChange={(event) => dsAdvancedSet('to', event.currentTarget.value)} />
        </label>
      </div>
      <div className="ds-adv-foot">
        <button type="button" className="ds-btn sm" onClick={() => dsAdvancedClear()}>Reset fields</button>
        {' '}
        <button type="button" className="ds-btn sm" onClick={() => dsToggleAdvanced()}>Close</button>
      </div>
    </div>;
}

/* Distinct senders in the account, for the Sender pill and the advanced panel. */
function dsAccountSenders() {
  const seen = [];
  dsAllEnvelopes().forEach(e => { if (e.sender && seen.indexOf(e.sender) === -1) seen.push(e.sender); });
  return seen.sort();
}

/* ---------- Notifications ---------- */
function dsMarkNotifRead(id) {
  const n = (dsDemo.notifications || []).find(x => x.id === id);
  if (n) n.read = true;
}
function dsMarkAllNotifsRead() {
  (dsDemo.notifications || []).forEach(n => { n.read = true; });
  simToast('All notifications marked as read.', { tone: 'good' });
  dsRefreshNotifDot();
  closeLayer('dsFloatingPopover');
}
/* Clicking a notification does what clicking a notification should: it takes you
   to the thing it is about, and stops being unread. */
function dsOpenNotif(id) {
  const n = (dsDemo.notifications || []).find(x => x.id === id);
  closeLayer('dsFloatingPopover');
  if (!n) return;
  n.read = true;
  dsRefreshNotifDot();
  if (n.envId && dsGetEnvelope(n.envId)) dsOpenEnvelope(n.envId);
  else dsRenderRoot();
}
/* The red dot is a claim about unread state, so it has to be re-checked whenever
   that state changes rather than painted once at boot. */
function dsRefreshNotifDot() {
  /* (the page has no #dsNotifDot: there is nothing to show or hide) */
}

/* ---------- Sidebar behaviour ---------- */
function dsToggleSidebarGroup(groupId) {
  const g = document.getElementById(groupId);
  if (!g) return;
  const st = regionState('sidebar');
  st.collapsed = { ...(st.collapsed || {}), [groupId]: !g.classList.contains('collapsed') };
  draw();
}
/* a group of the sidebar: its collapsed / expanded classes are changed in place */
function SbGroup({ id, children }) {
  return <Live>{() => {
    const st = regionState('sidebar');
    return <div className={cx('ds-sb-group', st.collapsed && st.collapsed[id] && 'collapsed', st.grpExpanded != null && id === 'dsGrpEnvelopes' && st.grpExpanded && 'expanded')} id={id}>{children}</div>;
  }}</Live>;
}
/* the Show More list and button: drawn from dsState.sidebarMoreExpanded, which only the
   button changes (and then changes them in place) */
function SbExtra({ children }) {
  return <Live>{() => <ul className={`ds-sidebar-nav ds-sb-extra${dsState.sidebarMoreExpanded ? ' expanded' : ''}`} id="dsSbExtra">{children}</ul>}</Live>;
}
function SbMoreBtn() {
  return <Live>{() => (
    <button type="button" className="ds-sb-more" id="dsSbMore" onClick={() => dsToggleSidebarMore()}>
      <span>{dsState.sidebarMoreExpanded ? 'Show Less' : 'Show More'}</span>
      {' '}
      <svg className="ds-sb-more-caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points={dsState.sidebarMoreExpanded ? '18 15 12 9 6 15' : '6 9 12 15 18 9'}></polyline></svg>
    </button>
  )}</Live>;
}

/* "Show More" reveals the secondary quick views (Drafts, Deleted, Waiting, Expiring, AuthFail, Bulk Send) */
function dsToggleSidebarMore() {
  dsState.sidebarMoreExpanded = !dsState.sidebarMoreExpanded;
  const open = !!dsState.sidebarMoreExpanded;
  /* (the list and the button follow dsState; the group takes the class too) */
  if (document.getElementById('dsGrpEnvelopes')) regionState('sidebar').grpExpanded = open;
  draw();
}

/* Sidebar quick views all land on the same list with a different filter, which is
   how the real product works — they are saved searches, not separate screens. */
/* Lesson steps that highlight one specific row send the trainee here rather than to
   dsGoto('envelopes') directly. Without clearing the quick view first, a trainee who
   had left the list on "Completed" (or, now that Inbox means what it says, on Inbox)
   arrives at a list that does not contain the row the walkthrough is about to point
   at, and the highlight lands on empty space. */
function dsGotoAllEnvelopes() {
  dsState.envelopeFilter = 'all';
  dsState.activeFolder = 'all';
  dsState.searchQuery = '';
  dsState.statusFilter = '';
  dsState.senderFilter = 'all';
  dsState.dateFilter = 'all';
  dsResetPage();
  dsGoto('envelopes');
}

function dsQuickView(filter) {
  if (filter === 'action' || filter === 'deleted') {
    dsMark('ds_action_open');
  }
  dsState.envelopeFilter = filter;
  dsState.activeFolder = 'all';
  dsResetPage();
  dsGoto('envelopes');
}

function dsOpenDeleted() {
  dsMark('ds_action_open');
  dsQuickView('deleted');
}

/* Folders are demo state, so the list is painted rather than written into the
   shell — creating one has to show up without editing the HTML. */
function dsRenderSidebarFolders() {
  const ul = document.getElementById('dsSbFolders');
  if (!ul) return;
  const all = dsAllEnvelopes();
  const rows = (dsDemo.folders || []).map(f => {
    const n = all.filter(e => dsDemo.folderMap[e.id] === f).length;
    return <li><a {...(dsState.activeFolder === f ? { className: 'ds-active' } : {})} onClick={() => dsOpenFolder(f)}>{dsIcon('folder', 17)}<span className="ds-sb-label">{f}</span>{n ? <span className="ds-sb-count">{n}</span> : ''}</a></li>;
  });
  setRegion('folders', <>
    {rows}
    <li><a onClick={() => dsCreateNewFolder()}>{dsIcon('plus', 17)}<span>New Folder</span></a></li>
  </>);
}

function dsOpenFolder(f) {
  dsState.activeFolder = f;
  dsState.envelopeFilter = 'all';
  dsState.dateFilter = 'all';
  dsState.statusFilter = '';
  dsState.senderFilter = 'all';
  dsState.searchQuery = '';
  dsResetPage();
  if (dsState.view !== 'envelopes') {
    dsGoto('envelopes');
  } else {
    dsSyncNav();
    dsRenderRoot();
  }
}

/* ---------- Mobile Sidebar Drawer ---------- */
function dsToggleSidebar(forced) {
  const shouldOpen = typeof forced === 'boolean' ? forced : !dsShell.sbOpen;
  dsShell.sbOpen = shouldOpen;
  draw();
}

/* ---------- Navigation ---------- */
function dsOpenSent() {
  dsQuickView('sent');
  dsMark('ds_c5_1');
  dsMark('ds_sent_return');
}

function dsOpenNewEnvelope() {
  dsSkipWizardGuard = true;
  dsResetWizard();
  dsGoto('new-envelope');
  dsSkipWizardGuard = false;
  dsMark('ds_c1_1');
  dsRenderRoot();
}

function dsOpenEnvelope(envId) {
  dsGoto('envelope-detail', envId);
  dsMark('ds_env_open');
  if (envId === 'ENV-2026-9041') dsMark('ds_l02_open_9041');
  if (envId === 'ENV-2026-8812') dsMark('ds_l02_open_8812');
  if (envId === 'ENV-2026-6620') dsMark('ds_l02_open_6620');
}

/* ds_c4_1 previously only fired from dsGotoNow, meaning ANY navigation to
   Templates — including lesson setup() calls — counted as having visited them.
   Now it fires only from this explicit handler, wired to the sidebar, top nav
   and the Home action card. */
function dsOpenTemplates() {
  dsGoto('templates');
  dsMark('ds_c4_1');
}

/* True once the wizard holds something the trainee typed rather than the
   defaults it opened with. Compared against a fresh default rather than a dirty
   flag, so undoing an edit correctly makes the wizard clean again. */
function dsWizardDirty() {
  if (dsState.view !== 'new-envelope') return false;
  const d = dsState.wizardData;
  if (!d) return false;
  const before = dsState.wizardBaseline;
  if (!before) return false;
  return JSON.stringify(d) !== before;
}

function dsGoto(view, extraId) {
  if (dsWizardDirty() && view !== 'new-envelope' && !dsSkipWizardGuard) {
    if (typeof SimEngine !== 'undefined' && (SimEngine.walkActive() || dsSuppressMarks)) {
      dsResetWizard();
      dsGotoNow(view, extraId);
      return;
    }
    dsConfirm({
      title: 'Discard this envelope?',
      body: 'You have changes in the sending wizard that have not been sent. Leaving now discards the documents, recipients and fields you set up.',
      danger: true,
      confirmLabel: 'Discard and leave',
      onConfirm: () => {
        dsResetWizard();
        dsSkipWizardGuard = true;
        dsGoto(view, extraId);
        dsSkipWizardGuard = false;
      }
    });
    return;
  }
  dsGotoNow(view, extraId);
}
let dsSkipWizardGuard = false;

function dsGotoNow(view, extraId) {
  dsToggleSidebar(false);
  if (dsDemoMode()) {
    const BLOCKED_IN_DEMO = ['lessons', 'scenarios', 'lesson', 'scenario-detail', 'triage',
                             'verify', 'compose', 'exam', 'complete-transaction'];
    if (BLOCKED_IN_DEMO.indexOf(view) > -1) view = 'dashboard';
  }
  dsState.view = view;
  if (view === 'envelope-detail') { dsState.activeEnvId = extraId; }
  if (view === 'scenario-detail') dsState.activeScenarioId = extraId;
  if (view === 'triage')          dsState.activeTriageId = extraId;
  if (view === 'verify')          dsState.activeVerifyId = extraId;
  if (view === 'compose')         dsState.activeComposeId = extraId;
  if (view === 'lesson')          dsState.lessonId = extraId;
  dsSyncNav();
  dsRenderRoot();
  // Scroll main to top
  const main = document.querySelector('.ds-main');
  if (main) main.scrollTop = 0;
}

function dsSetFilter(f) {
  dsState.envelopeFilter = f;
  dsState.activeFolder = 'all';
  dsResetPage();
  // Don't navigate away if already in envelopes view
  if (dsState.view !== 'envelopes' && dsState.view !== 'envelope-detail') {
    dsGoto('envelopes');
  } else {
    dsRenderRoot();
  }
}

function dsRenderSidebar() {
  // Views with NO product sidebar (clean full-width experience):
  // dashboard (Home), lessons (Curriculum), complete-transaction (Final exam), exam, review
  const NO_SIDEBAR_VIEWS = ['dashboard', 'lessons', 'scenarios', 'complete-transaction', 'exam', 'review'];
  if (NO_SIDEBAR_VIEWS.includes(dsState.view)) {
    dsShell.noSidebar = true;
    dsShell.sbHidden = true;
    draw();
    return;
  }

  dsShell.noSidebar = false;
  dsShell.sbHidden = false;
  /* (the folder list inside is drawn again by dsRenderSidebarFolders, right after) */
  clearRegion('folders');

  // View: Templates & template-detail (Screenshot 3)
  if (dsState.view === 'templates' || dsState.view === 'template-detail') {
    const subView = dsState.tmplSubView || 'my';
    setRegion('sidebar', <>
      {' '}
      <button className="ds-new-btn" onClick={() => dsOpenTemplateBuilder()}><span className="ds-new-btn-label">Create Template</span></button>
      {' '}
      <div className="ds-sb-group">
        <button type="button" className="ds-sb-grouphead">
          <svg className="ds-sb-caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><polyline points="6 9 12 15 18 9"></polyline></svg>
          {' '}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <rect x="3" y="3" width="18" height="18" rx="2"></rect>
            <line x1="3" y1="9" x2="21" y2="9"></line>
            <line x1="9" y1="21" x2="9" y2="9"></line>
          </svg>
          {' '}
          <span>Envelope Templates</span>
        </button>
        {' '}
        <ul className="ds-sidebar-nav">
          <li>
            <a className={subView === 'my' ? 'ds-active' : ''} onClick={() => dsSetTmplSubView('my')}>{dsIcon('user', 15)} My Templates</a>
          </li>
          <li>
            <a className={subView === 'shared' ? 'ds-active' : ''} onClick={() => dsSetTmplSubView('shared')}>{dsIcon('users', 15)} Shared with Me</a>
          </li>
          <li>
            <a className={subView === 'favs' ? 'ds-active' : ''} onClick={() => dsSetTmplSubView('favs')}>{dsIcon('star', 15)} Favorites</a>
          </li>
          <li>
            <a style={{ color: 'var(--ds24-muted)', fontSize: '13px' }} onClick={() => simToast('Displaying all available template folders.')}>Show More</a>
          </li>
        </ul>
      </div>
      <div style={{ height: '1px', background: 'var(--ds26-hairline)', margin: '10px 16px' }}></div>
      <ul className="ds-sidebar-nav">
        <li>
          <a onClick={() => simToast('Workflow Templates: Multi-stage orchestrations.')} style={{ display: 'flex', alignItems: 'center' }}>
            {dsIcon('layers', 15)}
            {' '}
            Workflow Templates
            {' '}
            <span className="ds-tmpl-badge-new" style={{ marginLeft: 'auto' }}>NEW</span>
          </a>
        </li>
        <li>
          <a onClick={() => simToast('Template Gallery: Browse industry-standard packages.')} style={{ display: 'flex', alignItems: 'center' }}>
            {dsIcon('grid', 15)}
            {' '}
            Template Gallery
            {' '}
            <span className="ds-tmpl-badge-new" style={{ marginLeft: 'auto' }}>NEW</span>
          </a>
        </li>
      </ul>
      {' '}
      {' '}
      <div className="ds-sb-training" id="dsSbTraining">
        <div className="ds-sidebar-label">Training</div>
        <ul className="ds-sidebar-nav flush">
          <li><a onClick={() => dsGoto('lessons')} id="sb-scenarios">{dsIcon('book', 15)} Lessons</a></li>
          <li><a onClick={() => dsGoto('complete-transaction')} id="sb-exam">{dsIcon('award', 15)} Final Exam</a></li>
        </ul>
      </div>
    </>);
    return;
  }

  // View: Reports (Screenshot 4)
  if (dsState.view === 'reports') {
    const selectedDash = dsState.reportDash || 'admin';
    setRegion('sidebar', <>
      <div className="ds-sb-group">
        <div className="ds-sb-grouphead" style={{ cursor: 'default' }}><span>DASHBOARDS</span></div>
        <ul className="ds-sidebar-nav">
          <li>
            <a className={selectedDash === 'my' ? 'ds-active' : ''} onClick={() => dsSetReportDash('my')}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="12" width="4" height="9"></rect>
                <rect x="10" y="7" width="4" height="14"></rect>
                <rect x="17" y="3" width="4" height="18"></rect>
              </svg>
              {' '}
              My dashboard
            </a>
          </li>
          <li>
            <a className={selectedDash === 'admin' ? 'ds-active' : ''} onClick={() => dsSetReportDash('admin')}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="12" width="4" height="9"></rect>
                <rect x="10" y="7" width="4" height="14"></rect>
                <rect x="17" y="3" width="4" height="18"></rect>
              </svg>
              {' '}
              Administrator dashboard
            </a>
          </li>
        </ul>
      </div>
      <div style={{ height: '1px', background: 'var(--ds26-hairline)', margin: '10px 16px' }}></div>
      <div className="ds-sb-group">
        <div className="ds-sb-grouphead" style={{ cursor: 'default' }}><span>REPORT TYPE</span></div>
        <ul className="ds-sidebar-nav">
          <li><a onClick={() => simToast('All Reports (17 total)')}>{dsIcon('caretRight', 12)} All (17)</a></li>
          <li><a onClick={() => simToast('Envelope Reports (8 total)')}>{dsIcon('caretRight', 12)} Envelope (8)</a></li>
          <li><a onClick={() => simToast('Recipient Reports (2 total)')}>{dsIcon('caretRight', 12)} Recipient (2)</a></li>
          <li><a onClick={() => simToast('Usage Reports (7 total)')}>{dsIcon('caretRight', 12)} Usage (7)</a></li>
          <li><a style={{ paddingLeft: '32px' }} onClick={() => simToast('Custom Reports (0 created)')}>Custom (0)</a></li>
          <li><a style={{ paddingLeft: '32px' }} onClick={() => simToast('Report Downloads Queue')}>Downloads</a></li>
        </ul>
      </div>
      {' '}
      {' '}
      <div className="ds-sb-training" id="dsSbTraining">
        <div className="ds-sidebar-label">Training</div>
        <ul className="ds-sidebar-nav flush">
          <li><a onClick={() => dsGoto('lessons')} id="sb-scenarios">{dsIcon('book', 15)} Lessons</a></li>
          <li><a onClick={() => dsGoto('complete-transaction')} id="sb-exam">{dsIcon('award', 15)} Final Exam</a></li>
        </ul>
      </div>
    </>);
    return;
  }

  // View: Agreements & other views (Screenshots 2 & 5)
  const allEnvs = dsAllEnvelopes() || [];
  const folders = (dsDemo.folders || []).map(f => {
    const active = dsState.activeFolder === f;
    const count = allEnvs.filter(e => dsDemo.folderMap[e.id] === f).length;
    return <li>
        <a className={active ? 'ds-active' : ''} onClick={() => dsOpenFolder(f)}>{dsIcon('folder', 17)} <span className="ds-sb-label">{f}</span> <span className="ds-sb-count">{count}</span></a>
      </li>;
  });

  setRegion('sidebar', <>
    {' '}
    <button className="ds-new-btn" onClick={() => dsOpenNewEnvelope()}><span className="ds-new-btn-label">Start Now</span> <span className="ds-new-btn-caret" id="dsStartCaret"></span></button>
    {' '}
    <SbGroup id="dsGrpEnvelopes">
      <button type="button" className="ds-sb-grouphead" onClick={() => dsToggleSidebarGroup('dsGrpEnvelopes')}>
        <svg className="ds-sb-caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><polyline points="6 9 12 15 18 9"></polyline></svg>
        {' '}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="2" y="4" width="20" height="16" rx="2"></rect><polyline points="22 6 12 13 2 6"></polyline></svg>
        {' '}
        <span>Envelopes</span>
      </button>
      {' '}
      <ul className="ds-sidebar-nav">
        <li>
          <a onClick={() => dsQuickView('inbox')} id="sb-inbox">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <polyline points="22 12 16 12 14 15 10 15 8 12 2 12"></polyline>
              <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path>
            </svg>
            {' '}
            Inbox
          </a>
        </li>
        <li>
          <a onClick={() => dsOpenSent()} id="sb-sent">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
            {' '}
            Sent
          </a>
        </li>
        <li>
          <a onClick={() => dsQuickView('completed')} id="sb-completed">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            {' '}
            Completed
          </a>
        </li>
        <li>
          <a onClick={() => dsQuickView('action')} id="sb-action">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
            {' '}
            Action Required
          </a>
        </li>
      </ul>
      <SbExtra>
        <li>
          <a onClick={() => dsQuickView('draft')} id="sb-drafts">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
            </svg>
            {' '}
            Drafts
          </a>
        </li>
        <li>
          <a onClick={() => dsQuickView('deleted')} id="sb-deleted">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
            {' '}
            Deleted
          </a>
        </li>
        <li>
          <a onClick={() => dsQuickView('waiting')} id="sb-waiting">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            {' '}
            Waiting for Others
          </a>
        </li>
        <li>
          <a onClick={() => dsQuickView('expired')} id="sb-expiring">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            {' '}
            Expiring Soon
          </a>
        </li>
        <li>
          <a onClick={() => dsQuickView('authfail')} id="sb-authfail">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="15" y1="9" x2="9" y2="15"></line>
              <line x1="9" y1="9" x2="15" y2="15"></line>
            </svg>
            {' '}
            Authentication Failed
          </a>
        </li>
        <li>
          <a onClick={() => dsQuickView('bulk')} id="sb-bulk">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="11" width="18" height="11" rx="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
            {' '}
            Bulk Send
          </a>
        </li>
      </SbExtra>
      {' '}
      <SbMoreBtn />
    </SbGroup>
    <SbGroup id="dsGrpFolders">
      <button type="button" className="ds-sb-grouphead" onClick={() => dsToggleSidebarGroup('dsGrpFolders')}>
        <svg className="ds-sb-caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><polyline points="6 9 12 15 18 9"></polyline></svg>
        {' '}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
        {' '}
        <span>Folders</span>
      </button>
      {' '}
      <ul className="ds-sidebar-nav" id="dsSbFolders">
        <Region id="folders" host="dsSbFolders" initial={<>
          {folders}
          {' '}
          <li><a onClick={() => dsCreateNewFolder()}>{dsIcon('plus', 17)} <span>New Folder</span></a></li>
        </>} />
      </ul>
    </SbGroup>
    <ul className="ds-sidebar-nav">
      <li>
        <a onClick={() => dsGoto('powerforms')} id="sb-powerforms">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="11" width="18" height="11" rx="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
          {' '}
          PowerForms
        </a>
      </li>
    </ul>
    <div className="ds-sb-training" id="dsSbTraining">
      <div className="ds-sidebar-label">Training</div>
      <ul className="ds-sidebar-nav flush">
        <li>
          <a onClick={() => dsGoto('lessons')} id="sb-scenarios">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
            </svg>
            {' '}
            Lessons
          </a>
        </li>
        <li>
          <a onClick={() => dsGoto('complete-transaction')} id="sb-exam">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="8" r="6"></circle><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"></path></svg>
            {' '}
            Final Exam
          </a>
        </li>
      </ul>
    </div>
  </>);
}

/* The page's own markup around the screens (see DocuSign.jsx) reads what the plain
   functions changed in it from here: the avatar's letters, the lit top-nav tab, the
   Training button, and whether the sidebar shows (and, on a phone, is open). */
export let dsShell = dsDefaultShell();
function dsDefaultShell() {
  return { avatar: 'GA', topnav: { dashboard: true }, trainingActive: false, inLesson: false, badge: '0/10',
    noSidebar: false, sbHidden: false, sbOpen: false };
}
/* "remove ds-active from every sidebar link, then put it on one": done to the sidebar
   as drawn (the folder list is drawn again right after, so it is left alone) */
function dsNavActive(el, id, inNav) {
  if (Array.isArray(el)) return el.map(c => dsNavActive(c, id, inNav));
  if (!isValidElement(el) || el.type === Live || el.type === Region) return el;
  const p = el.props;
  const nav = inNav || el.type === SbExtra || (el.type === 'ul' && /(^|\s)ds-sidebar-nav(\s|$)/.test(p.className || ''));
  const extra = {};
  if (nav && el.type === 'a') {
    const cls = String(p.className || '').split(/\s+/).filter(c => c && c !== 'ds-active');
    if (id && p.id === id) cls.push('ds-active');
    if (p.className != null || cls.length) extra.className = cls.join(' ');
  }
  if (p.children !== undefined) extra.children = dsNavActive(p.children, id, nav);
  return cloneElement(el, extra);
}

function dsSyncNav() {
  // 1. Render appropriate sidebar for active view
  dsRenderSidebar();

  // 2. Top nav tabs
  ['dashboard', 'envelopes', 'templates', 'reports', 'settings'].forEach(v => {
    /* The Lessons tab stays lit for every view a lesson step can navigate to, so the trainee
       always knows they are inside the course rather than loose in the product. */
    const LESSON_VIEWS = ['lessons', 'scenarios', 'lesson', 'scenario-detail', 'triage', 'verify', 'compose'];
    /* Product views that are reached from the sidebar rather than the top nav still
       belong under Agreements — otherwise every one of them unlights the whole bar. */
    const AGREEMENT_VIEWS = ['envelope-detail', 'new-envelope', 'deleted', 'bulk-send',
                             'powerforms', 'shared-access', 'signer-experience'];
    if (v === 'templates' && dsState.view === 'template-detail') { dsShell.topnav[v] = true; return; }
    const active = v === dsState.view
      || (v === 'envelopes' && AGREEMENT_VIEWS.indexOf(dsState.view) > -1)
      || (v === 'lessons' && LESSON_VIEWS.indexOf(dsState.view) > -1);
    dsShell.topnav[v] = !!active;
  });

  draw();
  // 3. Sidebar links — remove all active, then set exactly one

  /* Views that map to a fixed entry. The agreements list is deliberately absent:
     which sidebar row it lights depends on the active filter, handled below. */
  const map = {
    'new-envelope':   'sb-sent',
    'envelope-detail':'sb-sent',
    'templates':      'sb-templates',
    'template-detail':'sb-templates',
    'powerforms':     'sb-powerforms',
    'deleted':        'sb-deleted',
    'bulk-send':      'sb-bulk',
    'lessons':        'sb-scenarios',
    'scenarios':      'sb-scenarios',
    'scenario-detail':'sb-scenarios',
    'triage':         'sb-scenarios',
    'verify':         'sb-scenarios',
    'compose':        'sb-scenarios',
    'lesson':         'sb-scenarios',
    'exam':           'sb-exam',
    'complete-transaction': 'sb-exam'
  };
  const FILTER_ROW = {
    inbox: 'sb-inbox', completed: 'sb-completed', action: 'sb-action',
    draft: 'sb-drafts', waiting: 'sb-waiting', expired: 'sb-expiring',
    authfail: 'sb-authfail', sent: 'sb-sent'
    /* `all` is deliberately absent. It used to map to 'sb-sent', which lit the
       Sent row while the heading read "All Agreements" — two claims about where
       you are, disagreeing. There is no All Agreements row in the sidebar (the
       real product starts at Inbox), so the honest answer is to light nothing.
       The `if (id)` below already handles a missing key. */
  };
  let id = map[dsState.view];
  if (dsState.view === 'envelopes') {
    id = (dsState.activeFolder && dsState.activeFolder !== 'all') ? null : FILTER_ROW[dsState.envelopeFilter];
  }
  patchRegion('sidebar', el => dsNavActive(el, id, false));

  dsRenderSidebarFolders();
  dsUpdateTrainingButton();
}

/* Updates the topbar right Training button state and completion fraction */
function dsUpdateTrainingButton() {
  const LESSON_VIEWS = ['lessons', 'scenarios', 'lesson', 'scenario-detail', 'triage', 'verify', 'compose', 'exam', 'complete-transaction'];
  const inTraining = LESSON_VIEWS.indexOf(dsState.view) > -1 || !!dsState.lessonId;
  dsShell.trainingActive = inTraining;
  dsShell.inLesson = !!dsState.lessonId;
  const total = (typeof DS_LESSONS !== 'undefined' && DS_LESSONS.length) ? DS_LESSONS.length : 10;
  const done = (typeof SimEngine !== 'undefined' && typeof SimEngine.lessonState === 'function')
    ? DS_LESSONS.filter((l, i) => SimEngine.lessonState(i) === 'done').length
    : 0;
  dsShell.badge = `${done}/${total}`;
  draw();
}

/* ---------- Lesson banner ----------
   Visible across ALL views while a lesson is active. Tells the trainee which
   lesson they are in, how far they are, and gives them a one-click exit.
   Progress is persisted as you go, so clicking Exit never loses work. */
function dsRenderLessonBanner() {
  dsUpdateTrainingButton();
  /* (the page has no #dsLessonBanner any more) */
}

/* Leaves lesson mode: clears lessonId, silently exits any active walkthrough,
   and returns to the product dashboard. Progress is already persisted. */
function dsExitLesson() {
  dsState.lessonId = null;
  if (SimEngine.walkActive()) SimEngine.exit(true);
  dsGoto('dashboard');
  simToast('Lesson exited. Your progress is saved.', { tone: 'good' });
}

function dsRenderRoot() {
  const views = {
    'dashboard':           dsDashboardHTML,
    'envelopes':           dsEnvelopesHTML,
    'envelope-detail':     dsEnvelopeDetailHTML,
    'new-envelope':        dsNewEnvelopeWizardHTML,
    'templates':           dsTemplatesHTML,
    'reports':             dsReportsHTML,
    'settings':            dsSettingsHTML,
    'signer-experience':   dsSignerExperienceHTML,
    'deleted':             dsDeletedHTML,
    'bulk-send':           dsBulkSendHTML,
    'powerforms':          dsPowerFormsHTML,
    'shared-access':       dsSharedAccessHTML,
    'template-detail':     dsTemplateDetailHTML,
    'lessons':             dsLessonsHTML,
    /* 'scenarios' is kept as an alias rather than deleted: the intro tour and any bookmarked
       state still reference it, and silently landing on "View not found" would be worse than
       redirecting to the view that superseded it. */
    'mailbox':             dsEnvelopesHTML,
    'scenarios':           dsLessonsHTML,
    'scenario-detail':     dsScenarioDetailHTML,
    'triage':              dsTriageHTML,
    'verify':              dsVerifyHTML,
    'compose':             dsComposeHTML,
    'lesson':              dsLessonDetailHTML,
    'exam':                dsExamHTML,
    'complete-transaction':dsExamHTML
  };
  setRegion('root', (views[dsState.view] || (() => <p>View not found.</p>))());

  /* Keep the lesson banner in sync after every render. */
  dsRenderLessonBanner();
  dsAskRender();
  if (typeof SimEngine !== 'undefined' && SimEngine.walkActive && SimEngine.walkActive()) {
    SimEngine.sync();
  }
}


/* One lesson card grid, shared by Home and the Lessons view — previously Home was the only
   place the 10 lessons could be opened from, which is why the lesson-level controls (Try It,
   Replay walkthrough, Restart this lesson) were so hard to find. Markup uses classes rather
   than inline styles so the card can be restyled from docusign.css. */
function dsLessonCardsHTML() {
  return DS_LESSONS.map((l, i) => {
    const state = SimEngine.lessonState(i);
    const prog = SimEngine.progress(l);
    const pct = prog.total ? Math.round(prog.done / prog.total * 100) : 0;
    const locked = state === 'locked';
    const badge = state === 'done' ? 'Done' : (locked ? 'Locked' : 'Unlocked');
    const badgeClass = state === 'done' ? 'completed' : (locked ? 'expired' : 'waiting');
    /* A locked card carries no click handler at all, rather than one that silently does
       nothing: SimEngine.openLesson already refuses locked lessons, but a card that reacts
       to the cursor and then does not open reads as a broken button. */
    const click = locked ? {} : { onClick: () => SimEngine.openLesson(l.id) };
    return <div className={`ds-lesson-card ${state}`} {...click}>
        <div className="lc-head">
          <div>
            <span className="lc-eyebrow">LESSON {l.number}</span>
            {' '}
            <h4>{l.title}</h4>
          </div>
          {' '}
          <span className={`ds-badge ${badgeClass}`}>{badge}</span>
        </div>
        <p className="lc-summary">{l.summary}</p>
        <div className="lc-foot">
          <div className="ds-bar"><i style={css(`width:${pct}%`)}></i></div>
          {' '}
          <span className="lc-frac">{prog.done}/{prog.total}</span>
        </div>
      </div>;
  });
}

/* The Lessons view: the curriculum's actual home.
   Replaces the old "Scenario Challenges" tab, which listed 5 loose scenarios that were ALL
   already steps inside lessons — a second, ungraded path to the same content. Answering one
   there advanced no lesson (it opened scenario-detail with no lesson context, so the
   Continue button could never appear), and its cards reported status from the LAST attempt
   while the score beside them counted FIRST attempts, so the two contradicted each other. */
function dsLessonsHTML() {
  const total = DS_LESSONS.length;
  const done = DS_LESSONS.filter((l, i) => SimEngine.lessonState(i) === 'done').length;
  return <>
    <div className="ds-listhead">
      <div>
        <h2 className="ds-page-title">Lessons</h2>
        <div className="sub">Work them in order — each one unlocks the next. Open a lesson to run its walkthrough or restart it.</div>
      </div>
      <div className="ds-lessons-score">{done} of {total} complete</div>
    </div>
    <div className="ds-lesson-grid">{dsLessonCardsHTML()}</div>
  </>;
}

/* ==================== DASHBOARD ==================== */
/* ---------- Home ----------
   No 2024 reference exists for this screen, so it is an extension of the capture's
   language rather than a copy of anything: the same 34px title, the same rounded
   pills and hairline cards, the same restraint about colour.

   M5 fix: the old training block (10 lesson cards + checklists + scenario score)
   is replaced by a slim entry strip with a single CTA. Home is product, not course.
   In ?demo=1 even the strip is hidden so a stakeholder link reads purely as Docusign. */
function dsDashboardHTML() {
  const su   = SCApp && SCApp.currentUser && SCApp.currentUser();
  const name = su ? su.name : (dsDemo.user.name || 'Gerald Aburto');
  const demo = dsDemoMode();

  /* ---- training entry (hidden in demo mode and during a lesson) ---- */
  let training = '';
  if (!demo && !dsTrainingActive()) {
    training = <div className="ds-training-entry">
        <span>{dsIcon('book', 16)} SkillCloud training — 10 lessons and a final exam</span>
        {' '}
        <button type="button" className="ds-btn sm" onClick={() => dsGoto('lessons')}>Open training</button>
      </div>;
  }

  return <>
    {' '}
    {' '}
    {' '}
    <div className="ds-home-hero">
      <h1 className="ds-hero-title">Welcome, {name}</h1>
      <div className="ds-hero-actions">
        <button type="button" className="ds-hero-start-btn" onClick={() => dsOpenNewEnvelope()}>
          Start
          {' '}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
        </button>
        {' '}
        <button type="button" className="ds-hero-pill-btn" onClick={() => dsOpenNewEnvelope()}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
          {' '}
          Get Signatures
        </button>
        {' '}
        <button type="button" className="ds-hero-pill-btn" onClick={() => simToast('Sign Document: Upload and apply personal signature.')}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          {' '}
          Sign Document
        </button>
        {' '}
        <button type="button" className="ds-hero-pill-btn" onClick={() => dsOpenTemplates()}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2"></rect>
            <line x1="3" y1="9" x2="21" y2="9"></line>
            <line x1="9" y1="21" x2="9" y2="9"></line>
          </svg>
          {' '}
          Use Envelope Template
        </button>
      </div>
    </div>
    {' '}
    {' '}
    <div className="ds-home-first-doc">
      <div className="ds-first-doc-art">
        <svg width="150" height="130" viewBox="0 0 150 130" fill="none">
          <rect x="25" y="35" width="80" height="85" rx="8" fill="#e0e7ff"></rect>
          {' '}
          <rect x="35" y="20" width="60" height="80" rx="6" fill="#4338ca"></rect>
          {' '}
          <rect x="15" y="45" width="80" height="75" rx="8" fill="#ffffff" stroke="#c7d2fe" strokeWidth="2"></rect>
          {' '}
          <line x1="28" y1="65" x2="68" y2="65" stroke="#a5b4fc" strokeWidth="3" strokeLinecap="round"></line>
          {' '}
          <line x1="28" y1="75" x2="58" y2="75" stroke="#c7d2fe" strokeWidth="3" strokeLinecap="round"></line>
          {' '}
          <line x1="28" y1="85" x2="72" y2="85" stroke="#c7d2fe" strokeWidth="3" strokeLinecap="round"></line>
          {' '}
          <g transform="translate(65, 40) rotate(45)">
            <rect x="0" y="0" width="14" height="75" rx="4" fill="#6366f1"></rect>
            {' '}
            <polygon points="0,75 14,75 7,88" fill="#312e81"></polygon>
          </g>
        </svg>
      </div>
      <div className="ds-first-doc-text">
        <h2>Send your first document for signature</h2>
        <p>
          Ready to streamline your agreement process? Sending an envelope helps you collect secure signatures and move your documents forward with confidence.
        </p>
        {' '}
        <a className="ds-first-doc-link" onClick={() => dsOpenNewEnvelope()}>Get Signatures</a>
      </div>
    </div>
    {' '}
    {' '}
    <div className="ds-home-promo-grid">
      <div className="ds-promo-card">
        <div className="ds-promo-ico" style={{ background: '#ede9fe' }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#4338ca" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4M12 8h.01"></path></svg>
        </div>
        <div className="ds-promo-info">
          <b>Need help getting started?</b>
          {' '}
          <span>Get help with basic questions. <a onClick={() => simToast('View Our Guide')}>View Our Guide</a></span>
        </div>
      </div>
    </div>
    {' '}
    {training}
  </>;
}


/* ==================== MANAGE / AGREEMENTS VIEW (DOCUSIGN 2-COLUMN) ==================== */
/* ---------- Quick views ----------
   Docusign's sidebar entries are saved filters over one list, not separate screens,
   so they are defined as predicates here and the list renders exactly once. The
   titles double as the big page heading, which is what the 2024 layout shows. */
/* Whether an envelope was sent BY this account. One predicate, used by both Inbox
   and Sent, so the two views can never disagree about who sent what. */
function dsSentByMe(e) { return /alex\s*rivera|\(va\)/i.test(e.sender || ''); }

const DS_QUICK_VIEWS = {
  all:       { title: 'All Agreements',        match: e => e.status !== 'deleted' },
  /* Inbox is mail that arrived: envelopes somebody else sent to this account. It used
     to match everything that was not a draft, so all 15 envelopes Alex had sent
     appeared in his own Inbox and Sent was a strict subset of it — two sidebar
     destinations showing the same rows under different names. */
  inbox:     { title: 'Inbox',                 match: e => e.status !== 'deleted' && e.status !== 'draft' && !dsSentByMe(e) },
  /* Sent excludes drafts for the same reason the product does: a draft was never sent. */
  sent:      { title: 'Sent',                  match: e => e.status !== 'deleted' && e.status !== 'draft' && dsSentByMe(e) },
  completed: { title: 'Completed',             match: e => e.status === 'completed' },
  /* "Action Required" means the envelope is stuck on something the VA has to fix —
     a bounce, an expiry — not merely that it is open. That is also exactly the set
     Lesson 5 asks them to triage. */
  action:    { title: 'Action Required',       match: e => !!e.statusNote || e.status === 'expired' || e.status === 'declined' || e.status === 'authfail' },
  draft:     { title: 'Drafts',                match: e => e.status === 'draft' },
  waiting:   { title: 'Waiting for Others',    match: e => e.status === 'waiting' },
  /* "Expiring Soon" used to match every waiting OR already-expired envelope,
     which made it a synonym for two other views and named neither of them
     correctly. It means what it says: still out for signature, and the clock
     runs out within a week. Already-expired envelopes belong to Action Required. */
  expired:   { title: 'Expiring Soon',         match: e => e.status === 'waiting' && dsDaysUntil(e.closingDate) >= 0 && dsDaysUntil(e.closingDate) <= 7 },
  authfail:  { title: 'Authentication Failed', match: e => e.status === 'authfail' },
  deleted:   { title: 'Deleted',               match: e => e.status === 'deleted' },
  voided:    { title: 'Voided',                match: e => e.status === 'voided' }
};

/* Whole days from DS_TODAY to an ISO date. Negative means already past. */
function dsDaysUntil(iso) {
  if (!iso) return Infinity;
  const [y, m, d] = String(iso).split('-').map(Number);
  const [ty, tm, td] = DS_TODAY.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(ty, tm - 1, td)) / 86400000);
}

/* Months back from DS_TODAY, as a plain YYYY-MM-DD comparison. String compare is
   safe here because every date in the data is zero-padded ISO. */
function dsDateFloor(months) {
  const [y, m, d] = DS_TODAY.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCMonth(dt.getUTCMonth() - months);
  return dt.toISOString().slice(0, 10);
}
const DS_DATE_FILTERS = {
  '30d': { label: 'Last 30 days',  floor: () => dsDateFloor(1) },
  '6m':  { label: 'Last 6 months', floor: () => dsDateFloor(6) },
  '12m': { label: 'Last 12 months',floor: () => dsDateFloor(12) },
  'all': { label: 'All time',      floor: () => '0000-00-00' }
};

/* The set of envelopes the current filters resolve to. Split out from the markup so
   the row menu, the select-all box and the empty state all agree on one list. */
function dsFilteredEnvelopes() {
  const all = dsAllEnvelopes();
  const folder = dsState.activeFolder || 'all';
  const query = (dsState.searchQuery || '').trim().toLowerCase();
  const view = DS_QUICK_VIEWS[dsState.envelopeFilter] || DS_QUICK_VIEWS.all;
  const floor = (DS_DATE_FILTERS[dsState.dateFilter] || DS_DATE_FILTERS['6m']).floor();
  const sender = dsState.senderFilter || 'all';
  const statusF = dsState.statusFilter || '';

  return all.filter(e => {
    /* A custom folder overrides the quick view: you picked a folder, you want its
       contents, not the intersection with whatever filter was left selected. */
    if (folder !== 'all') { if (dsDemo.folderMap[e.id] !== folder) return false; }
    else if (!view.match(e)) return false;

    if ((e.createdDate || '') < floor) return false;
    if (sender !== 'all' && e.sender !== sender) return false;

    /* F7: Status popover filter */
    if (statusF) {
      if (statusF === 'completed' && e.status !== 'completed') return false;
      if (statusF === 'declined' && e.status !== 'declined') return false;
      if (statusF === 'voided' && e.status !== 'voided') return false;
      if (statusF === 'in_progress' && !['waiting', 'sent', 'action', 'expired', 'authfail'].includes(e.status)) return false;
    }

    if (query) {
      const hay = [e.subject, e.id, e.sender, e.type]
        .concat((e.recipients || []).map(r => r.name + ' ' + r.email))
        .join(' ').toLowerCase();
      if (hay.indexOf(query) === -1) return false;
    }

    /* Advanced search stacks on top of everything above rather than replacing
       it — that is what "advanced" means in the real product, and it is why the
       Clear link has to reset both. */
    const a = dsDemo.advanced || {};
    if (a.subject && (e.subject || '').toLowerCase().indexOf(a.subject.toLowerCase()) === -1) return false;
    if (a.sender && e.sender !== a.sender) return false;
    if (a.status && a.status !== 'all' && e.status !== a.status) return false;
    if (a.recipient) {
      const needle = a.recipient.toLowerCase();
      const hit = (e.recipients || []).some(r =>
        (r.name || '').toLowerCase().indexOf(needle) > -1 || (r.email || '').toLowerCase().indexOf(needle) > -1);
      if (!hit) return false;
    }
    if (a.from && (e.createdDate || '') < a.from) return false;
    if (a.to && (e.createdDate || '') > a.to) return false;

    return true;
  });
}

function dsEnvelopesHTML() {
  const folder = dsState.activeFolder || 'all';
  const filtered = dsFilteredEnvelopes();
  const view = DS_QUICK_VIEWS[dsState.envelopeFilter] || DS_QUICK_VIEWS.all;
  const title = folder !== 'all' ? folder : view.title;

  const dateKey = dsState.dateFilter || '6m';
  const senders = dsAccountSenders();
  const senderKey = dsState.senderFilter || 'all';
  const statusKey = dsState.statusFilter || '';
  const selected = dsDemo.selected || [];
  const dirty = !!(dsState.searchQuery || senderKey !== 'all' || dateKey !== '6m' || statusKey ||
                   dsState.envelopeFilter !== 'all' || folder !== 'all' || dsAdvActive());

  /* Page slice. `filtered` stays whole above this line because select-all and the
     result count both need the full set, not the visible window. */
  const pageSize = dsState.pageSize || 20;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(Math.max(1, dsState.page || 1), pageCount);
  const firstRow = (page - 1) * pageSize;
  const visible = filtered.slice(firstRow, firstRow + pageSize);

  const rows = visible.map(e => {
    const note = dsDemo.folderMap[e.id];
    const isSel = selected.indexOf(e.id) > -1;
    return <tr className="link" data-env-id={e.id} onClick={() => dsOpenEnvelope(e.id)}>
        <td className="col-check" onClick={(event) => event.stopPropagation()}>
          <input type="checkbox" className="ds-agr-check" {...(isSel ? { defaultChecked: true } : {})} aria-label={`Select ${e.subject}`} onChange={() => dsToggleSelect(e.id)} />
        </td>
        <td>
          <div className="ds-agr-subject">{e.subject}{note ? <span className="ds-agr-folder">{dsIcon('folder', 12)}{note}</span> : ''}</div>
          <div className="ds-agr-from">From: {e.sender}</div>
          {' '}
          {e.statusNote ? <div className="ds-agr-note">{dsIcon('alert', 13)}{e.statusNote}</div> : ''}
        </td>
        <td><span className="ds-agr-status">{dsStatusIcon(e.status)}{dsStatusLabel(e.status)}</span></td>
        <td className="ds-agr-menu" onClick={(event) => event.stopPropagation()}>
          <div className="ds-row-actions-wrap" id={`dsActionWrap_${e.id}`}>
            <button type="button" aria-label="More actions" title="More actions" onClick={(event) => dsToggleRowActionMenu(e.id, event)}>{dsIcon('more', 18)}</button>
            {' '}
            <OnDiv cls="show" className="ds-row-actions-menu" id={`dsActionMenu_${e.id}`}>
              <div className="ds-row-action-item" onClick={() => dsViewEnvelopeDoc(e.id, 0)}>{dsIcon('eye')} View Documents</div>
              {' '}
              {e.status === 'draft' ? <div className="ds-row-action-item" onClick={() => dsResumeDraft(e.id)}>{dsIcon('edit')} Continue Editing</div> : ''}
              {' '}
              {e.status === 'waiting' ? <div className="ds-row-action-item" onClick={() => dsActionResend(e.id)}>{dsIcon('mail')} Send Reminder</div> : ''}
              {' '}
              {e.status === 'waiting' ? <div className="ds-row-action-item" onClick={() => dsActionCorrect(e.id)}>{dsIcon('edit')} Correct</div> : ''}
              {' '}
              {e.status === 'waiting' ? <div className="ds-row-action-item danger" onClick={() => dsActionVoid(e.id)}>{dsIcon('ban')} Void</div> : ''}
              {' '}
              {e.status === 'waiting' && !dsDemoMode() ? <div className="ds-row-action-item" onClick={() => dsPromptSimulateSigner(e.id)}>
                  {dsIcon('pen')}
                  {' '}
                  Sign as Recipient
                  {' '}
                  <span style={{ background: '#ede9fe', color: '#4338ca', fontSize: '10px', fontWeight: '700', padding: '1px 5px', borderRadius: '3px', marginLeft: 'auto' }}>TRAINING</span>
                </div> : ''}
              {' '}
              {e.status === 'completed' ? <div className="ds-row-action-item" onClick={() => dsOpenCertificateModal(e.id)}>{dsIcon('award')} Certificate of Completion</div> : ''}
              {' '}
              {e.status === 'expired' ? <div className="ds-row-action-item" onClick={() => dsResendExpired(e.id)}>{dsIcon('refresh')} Resend as New</div> : ''}
              {' '}
              {e.status === 'declined' ? <div className="ds-row-action-item" onClick={() => dsViewDeclineReason(e.id)}>{dsIcon('alert')} View Decline Reason</div> : ''}
              {' '}
              {e.status === 'authfail' ? <div className="ds-row-action-item" onClick={() => dsActionCorrect(e.id)}>{dsIcon('edit')} Correct Recipient</div> : ''}
              {' '}
              <div className="ds-row-action-item" onClick={() => dsDuplicateEnvelope(e.id)}>{dsIcon('copy')} Duplicate</div>
              <div className="ds-row-action-item" onClick={() => dsSaveAsTemplate(e.id)}>{dsIcon('grid')} Save as Template</div>
              <div className="ds-row-action-item" onClick={() => dsPromptMoveFolder(e.id)}>{dsIcon('folder')} Move to Folder</div>
              <div className="ds-row-action-item" onClick={() => dsOpenAuditModal(e.id)}>{dsIcon('history')} History</div>
              <div className="ds-row-action-item" onClick={() => dsActionDownload(e.id)}>{dsIcon('download')} Download PDF</div>
              {' '}
              {e.status !== 'deleted' ? <div className="ds-row-action-item danger" onClick={() => dsActionDelete(e.id)}>{dsIcon('trash')} Delete</div> : ''}
              {' '}
              {e.status === 'deleted' ? <div className="ds-row-action-item" onClick={() => dsRestoreEnvelope(e.id)}>{dsIcon('restore')} Restore</div> : ''}
              {' '}
              {e.status === 'deleted' ? <div className="ds-row-action-item danger" onClick={() => dsConfirmPurge(e.id)}>{dsIcon('trash')} Purge Permanently</div> : ''}
            </OnDiv>
          </div>
        </td>
      </tr>;
  });

  const dateMenu = Object.keys(DS_DATE_FILTERS).map(k =>
    <button type="button" className={k === dateKey ? 'on' : ''} onClick={() => dsSetDateFilter(String(k))}>{DS_DATE_FILTERS[k].label}</button>);
  const senderMenu = <>
    <button type="button" className={senderKey === 'all' ? 'on' : ''} onClick={() => dsSetSenderFilter('all')}>All senders</button>
    {senders.map(s => <button type="button" className={s === senderKey ? 'on' : ''} onClick={() => dsSetSenderFilter(s)}>{s}</button>)}
  </>;

  const activeTempStatus = dsState.tempStatusFilter !== undefined ? dsState.tempStatusFilter : statusKey;
  const statusOptions = [
    { id: 'completed', label: 'Completed' },
    { id: 'declined', label: 'Declined' },
    { id: 'in_progress', label: 'In progress' },
    { id: 'voided', label: 'Voided' }
  ];
  const statusRadios = statusOptions.map(opt => <>
    {' '}
    <label className="ds-status-radio-label">
      <input type="radio" name="dsStatusRadio" value={opt.id} {...(activeTempStatus === opt.id ? { defaultChecked: true } : {})} onChange={() => dsSelectTempStatus(opt.id)} />
      {' '}
      <span>{opt.label}</span>
    </label>
  </>);

  const statusLabel = statusKey ? (statusOptions.find(o => o.id === statusKey)?.label || 'Status') : 'Status';

  return <>
    {' '}
    {' '}
    <div className="ds-agr-header">
      <h1 className="ds-page-title">{title}</h1>
      {' '}
      <button type="button" className="ds-shared-header-btn" onClick={() => dsGoto('shared-access')}>Shared Access {dsIcon('caret', 12)}</button>
    </div>
    {' '}
    {' '}
    <div className="ds-filterbar">
      <div className="ds-searchpill">
        {dsIcon('search', 16)}
        {' '}
        <input type="text" defaultValue={dsState.searchQuery || ''} placeholder="Search Inbox and Folders" aria-label="Search agreements" onInput={(event) => dsSetSearchQuery(event.currentTarget.value)} />
        {' '}
        {dsState.searchQuery ? <button type="button" aria-label="Clear search" onClick={() => dsSetSearchQuery('')}>{dsIcon('x', 14)}</button> : ''}
      </div>
      <OnDiv cls="open" className="ds-pillmenu" id="dsPillDate">
        <button type="button" className="ds-filter-chip applied" onClick={(event) => dsTogglePillMenu('dsPillDate', event)}>
          <span>{'Date: ' + (DS_DATE_FILTERS[dateKey] ? DS_DATE_FILTERS[dateKey].label : 'Last 6 Months')}</span>
          {' '}
          {dateKey !== 'all' ? <span className="ds-filter-chip-close" aria-label="Clear date filter" onClick={(event) => { event.stopPropagation(); dsSetDateFilter('all'); }}>{dsIcon('x', 12)}</span> : dsIcon('caret', 12)}
        </button>
        {' '}
        <div className="ds-pillmenu-list">{dateMenu}</div>
      </OnDiv>
      <div className="ds-filter-divider"></div>
      <OnDiv cls="open" className="ds-popover-anchor" id="dsPopStatus">
        <button type="button" className={`ds-pill${statusKey ? ' on' : ''}`} onClick={(event) => dsToggleStatusPopover(event)}>{statusLabel} {dsIcon('caret', 14)}</button>
        {' '}
        <div className="ds-status-popover" onClick={(event) => event.stopPropagation()}>
          <div className="ds-status-pop-title">Status</div>
          <div className="ds-status-pop-sub">Envelopes Status Filter</div>
          <div className="ds-status-radios">{statusRadios}</div>
          <div className="ds-status-pop-actions">
            <button type="button" className="ds-status-btn-cancel" onClick={() => dsCloseStatusPopover()}>Cancel</button>
            {' '}
            <button type="button" className="ds-status-btn-apply" onClick={() => dsApplyStatusFilter()}>Apply</button>
          </div>
        </div>
      </OnDiv>
      <OnDiv cls="open" className="ds-pillmenu" id="dsPillSender">
        <button type="button" className={`ds-pill${senderKey !== 'all' ? ' on' : ''}`} onClick={(event) => dsTogglePillMenu('dsPillSender', event)}>{senderKey === 'all' ? 'Sender' : senderKey} {dsIcon('caret', 14)}</button>
        {' '}
        <div className="ds-pillmenu-list">{senderMenu}</div>
      </OnDiv>
      {' '}

      <button type="button" className={`ds-pill${dsAdvActive() ? ' on' : ''}`} onClick={() => dsToggleAdvanced()}>Advanced search {dsIcon('caret', 14)}</button>
      {' '}
      {dirty ? <button type="button" className="ds-clearlink" onClick={() => dsClearFilters()}>Clear All</button> : ''}
    </div>
    {' '}
    {dsAdvancedPanelHTML()}
    {' '}
    {selected.length ? <div className="ds-bulkbar">
        <b>{selected.length} selected</b>
        {' '}
        <button type="button" className="ds-btn sm" onClick={() => dsBulkMove()}>{dsIcon('folder', 14)} Move to Folder</button>
        {' '}
        <button type="button" className="ds-btn sm" onClick={() => dsDemoAction('Bulk download')}>{dsIcon('download', 14)} Download</button>
        {' '}
        <button type="button" className="ds-btn sm" onClick={() => dsClearSelection()}>Clear</button>
      </div> : ''}
    {' '}
    {rows.length ? <>
      <table className="ds-agr-tbl">
        <thead>
          <tr>
            <th className="col-check">
              <input type="checkbox" className="ds-agr-check" aria-label="Select all" {...(filtered.length && selected.length === filtered.length ? { defaultChecked: true } : {})} onChange={() => dsToggleSelectAll()} />
            </th>
            <th>Name</th>
            <th className="col-status">Status</th>
            <th className="col-menu"><span className="ds-sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>{rows}</tbody>
      </table>
      {' '}
      {dsPagerHTML(filtered.length, page, pageCount, firstRow, visible.length)}
      {' '}
    </> : title === 'Sent' ? <>
      {' '}
      {' '}
      <div className="ds-empty-hero-layout">
        <div className="ds-empty-hero-art">
          <svg width="180" height="150" viewBox="0 0 180 150" fill="none">
            <rect x="40" y="25" width="80" height="100" rx="6" fill="#f0f4ff" stroke="#cbd5e1" strokeWidth="2"></rect>
            {' '}
            <line x1="55" y1="45" x2="95" y2="45" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round"></line>
            {' '}
            <line x1="55" y1="58" x2="105" y2="58" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round"></line>
            {' '}
            <line x1="55" y1="71" x2="85" y2="71" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round"></line>
            {' '}
            <path d="M25 65 L65 65 L80 80 L160 80 L150 135 L15 135 Z" fill="#4f86f7"></path>
            {' '}
            <g transform="translate(60, 15)">
              <path d="M18 0 L36 8 V20 C36 32 18 42 18 42 C18 42 0 32 0 20 V8 Z" fill="#00c2cb"></path>
              {' '}
              <path d="M10 20 L15 25 L26 14" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"></path>
            </g>
          </svg>
        </div>
        <div className="ds-empty-hero-content">
          <h2>Agree with confidence</h2>
          <p>Make your business faster, simpler and more cost-efficient with electronic agreements.</p>
          {' '}
          <button type="button" className="ds-btn-primary" onClick={() => dsOpenNewEnvelope()}>Send an Envelope</button>
        </div>
      </div>
    </> : <>
      {' '}
      {' '}
      <div className="ds-empty-hero-layout">
        <div className="ds-empty-hero-art">
          <svg width="180" height="150" viewBox="0 0 180 150" fill="none">
            <rect x="30" y="15" width="90" height="120" rx="8" fill="#f0f4ff" stroke="#cbd5e1" strokeWidth="2"></rect>
            {' '}
            <line x1="42" y1="35" x2="102" y2="35" stroke="#a5b4fc" strokeWidth="2.5" strokeLinecap="round"></line>
            {' '}
            <line x1="42" y1="48" x2="110" y2="48" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round"></line>
            {' '}
            <line x1="42" y1="61" x2="95" y2="61" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round"></line>
            {' '}
            <line x1="42" y1="74" x2="105" y2="74" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round"></line>
            {' '}
            <line x1="42" y1="87" x2="80" y2="87" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round"></line>
            {' '}
            <path d="M42 120 Q 50 105, 62 120 T 80 110 T 100 115" stroke="#1e1b4b" strokeWidth="2" fill="none" strokeLinecap="round"></path>
            {' '}
            <g transform="translate(120, 25) rotate(42)">
              <rect x="0" y="0" width="14" height="100" rx="4" fill="#818cf8"></rect>
              {' '}
              <polygon points="0,100 14,100 7,115" fill="#312e81"></polygon>
            </g>
          </svg>
        </div>
        <div className="ds-empty-hero-content">
          <h2>Your inbox is empty</h2>
          <p>When someone sends you an envelope, it will show up here. Edit the date range to view older envelopes.</p>
        </div>
      </div>
    </>}
  </>;
}

/* Footer of the agreements list: "1–20 of 84", page buttons, rows-per-page.
   Hidden entirely when everything fits on one page — a pager over six rows is
   noise, and the real product hides it too. */
function dsPagerHTML(total, page, pageCount, firstRow, shown) {
  if (!total) return '';
  const sizes = [10, 20, 50, 100];
  const btn = (label, target, disabled, aria) =>
    <button type="button" className="ds-pagebtn" {...(disabled ? { disabled: true } : {})} aria-label={aria} onClick={() => dsSetPage(target)}>{label}</button>;

  /* A window of at most five numbers around the current page, so 84 envelopes
     do not produce a row of five hundred buttons. */
  let from = Math.max(1, page - 2);
  const to = Math.min(pageCount, from + 4);
  from = Math.max(1, to - 4);
  let nums = [];
  for (let i = from; i <= to; i++) {
    nums.push(<button type="button" className={`ds-pagenum${i === page ? ' on' : ''}`} aria-current={i === page ? 'page' : 'false'} onClick={() => dsSetPage(i)}>{i}</button>);
  }

  return <div className="ds-pager">
      <span className="ds-pager-count">{firstRow + 1}–{firstRow + shown} of {total}</span>
      {' '}
      {pageCount > 1 ? <div className="ds-pager-nav">
          {btn(dsIcon('caretRight', 15, 'flip'), page - 1, page === 1, 'Previous page')}
          {' '}
          {nums}
          {' '}
          {btn(dsIcon('caretRight', 15), page + 1, page === pageCount, 'Next page')}
        </div> : ''}
      {' '}
      <label className="ds-pager-size">
        Rows per page
        {' '}
        <select className="ds-select" onChange={(event) => dsSetPageSize(event.currentTarget.value)}>
          {sizes.map(s => <option value={s} {...(s === (dsState.pageSize || 20) ? { selected: true } : {})}>{s}</option>)}
        </select>
      </label>
    </div>;
}

/* ---------- filter-row handlers ---------- */
/* The open menus of the screen (a pill menu, the status popover, a row's action menu)
   were a class put on them in place; here the screen's state, which starts over when
   the screen is drawn again. */
function dsOn(id) { return !!(regionState('root').on || {})[id]; }
function dsSetOn(fn) { const st = regionState('root'); const on = { ...(st.on || {}) }; fn(on); st.on = on; draw(); }
function OnDiv({ id, className, cls, flag, children, ...rest }) {
  return <Live>{() => <div className={cx(className, (flag ? regionState('root')[flag] : dsOn(id)) && cls)} id={id} {...rest}>{children}</div>}</Live>;
}
const dsIsPill = (k) => k === 'dsPillDate' || k === 'dsPillSender';
function dsTogglePillMenu(id, ev) {
  if (ev) ev.stopPropagation();
  const el = document.getElementById(id);
  dsSetOn(on => {
    Object.keys(on).forEach(k => { if ((dsIsPill(k) || k === 'dsPopStatus') && k !== id) delete on[k]; });
    if (el) on[id] = !on[id];
  });
}

function dsToggleStatusPopover(ev) {
  if (ev) ev.stopPropagation();
  const el = document.getElementById('dsPopStatus');
  dsSetOn(on => {
    Object.keys(on).forEach(k => { if (dsIsPill(k)) delete on[k]; });
    if (el) {
      const opening = !on.dsPopStatus;
      if (opening) {
        dsState.tempStatusFilter = dsState.statusFilter || '';
      }
      on.dsPopStatus = opening;
    }
  });
}

function dsCloseStatusPopover() {
  dsSetOn(on => { delete on.dsPopStatus; });
  dsState.tempStatusFilter = dsState.statusFilter || '';
  dsRenderRoot();
}

function dsSelectTempStatus(val) {
  dsState.tempStatusFilter = val;
}

function dsApplyStatusFilter() {
  dsState.statusFilter = dsState.tempStatusFilter || '';
  dsResetPage();
  dsSetOn(on => { delete on.dsPopStatus; });
  dsRenderRoot();
}

/* Any change to what the list contains sends you back to page 1. Staying on
   page 4 of a result set that now has six rows shows an empty table. */
function dsResetPage() { dsState.page = 1; }
function dsSetDateFilter(k) { dsState.dateFilter = k; dsResetPage(); dsRenderRoot(); }
function dsSetSenderFilter(s) { dsState.senderFilter = s; dsResetPage(); dsRenderRoot(); }
function dsSetPage(n) {
  dsState.page = n;
  dsRenderRoot();
  const main = document.querySelector('.ds-main');
  if (main) main.scrollTop = 0;
}
function dsSetPageSize(n) { dsState.pageSize = parseInt(n, 10) || 20; dsResetPage(); dsRenderRoot(); }
function dsClearFilters() {
  dsResetPage();
  dsDemo.advanced = {};
  dsState.searchQuery = '';
  dsState.senderFilter = 'all';
  dsState.dateFilter = '6m';
  dsState.statusFilter = '';
  dsState.tempStatusFilter = '';
  dsState.envelopeFilter = 'all';
  dsState.activeFolder = 'all';
  dsSyncNav();
  dsRenderRoot();
}

/* ---------- row selection (demo state, so it dies with the tab) ---------- */
function dsToggleSelect(envId) {
  if (!dsDemo.selected) dsDemo.selected = [];
  const i = dsDemo.selected.indexOf(envId);
  if (i > -1) dsDemo.selected.splice(i, 1); else dsDemo.selected.push(envId);
  dsRenderRoot();
}
/* Selects the whole filtered set, not just the visible page — that is what the
   header checkbox means next to a "1\u201320 of 84" footer. */
function dsToggleSelectAll() {
  const list = dsFilteredEnvelopes().map(e => e.id);
  const all = dsDemo.selected && dsDemo.selected.length === list.length;
  dsDemo.selected = all ? [] : list;
  dsRenderRoot();
}
function dsClearSelection() { dsDemo.selected = []; dsRenderRoot(); }
function dsBulkMove() {
  const ids = (dsDemo.selected || []).slice();
  if (!ids.length) return;
  const folders = dsDemo.folders || [];
  const choice = prompt('Move ' + ids.length + ' agreement(s) to which folder?\nAvailable folders:\n- ' + folders.join('\n- '));
  if (!choice) return;
  const target = folders.find(f => f.toLowerCase() === choice.trim().toLowerCase());
  if (!target) { simToast('Folder "' + choice + '" not found. Create it first with New Folder.'); return; }
  ids.forEach(id => { dsDemo.folderMap[id] = target; });
  dsDemo.selected = [];
  dsSaveDemo();
  simToast(ids.length + ' agreement(s) moved to "' + target + '".', { tone: 'good' });
  dsRenderSidebarFolders();
  dsRenderRoot();
}

function dsStatusLabel(s) {
  return {
    waiting: 'Waiting for Others', completed: 'Completed', draft: 'Draft',
    voided: 'Voided', expired: 'Expired', declined: 'Declined',
    deleted: 'Deleted', authfail: 'Authentication Failed'
  }[s] || s.toUpperCase();
}

/* ---------- Manage Folder & Search Handlers ---------- */
function dsSelectFolder(f) {
  dsOpenFolder(f);
}
function dsSetSearchQuery(q) {
  dsState.searchQuery = q;
  dsResetPage();
  /* Re-render replaces the input, so the caret would jump to the start on every
     keystroke. Rendering and then restoring focus + caret keeps typing usable. */
  const el = document.activeElement;
  const pos = el && el.selectionStart;
  dsRenderRoot();
  const next = document.querySelector('.ds-searchpill input');
  if (next) { next.focus(); if (pos != null && next.setSelectionRange) next.setSelectionRange(pos, pos); }
}
function dsOnGlobalSearch(q) {
  dsState.searchQuery = q;
  if (dsState.view !== 'envelopes') dsGoto('envelopes');
  else dsRenderRoot();
}
function dsCreateNewFolder() {
  const name = prompt('Enter a name for the new folder (e.g. "Commercial Escrow 2026"):');
  if (!name || !name.trim()) return;
  const clean = name.trim();
  if (dsDemo.folders.indexOf(clean) === -1) {
    dsDemo.folders.push(clean);
    dsSaveDemo();
    simToast(`Folder "${clean}" created!`, { tone: 'good' });
    dsRenderSidebarFolders();
    dsRenderRoot();
  }
}
function dsPromptMoveFolder(envId) {
  const folders = dsDemo.folders || ['Buyer Packages', 'Closed 2026', 'Escrow Docs'];
  const choice = prompt(`Move envelope ${envId} to which folder?\nAvailable folders:\n- ` + folders.join('\n- '));
  if (!choice) return;
  const target = folders.find(f => f.toLowerCase() === choice.trim().toLowerCase());
  if (target) {
    dsDemo.folderMap[envId] = target;
    dsSaveDemo();
    simToast(`Envelope ${envId} moved to folder "${target}".`, { tone: 'good' });
    dsRenderSidebarFolders();
    dsRenderRoot();
  } else {
    simToast(`Folder "${choice}" not found. Create it first with "+ New Folder".`);
  }
}
function dsToggleRowActionMenu(envId, ev) {
  ev.stopPropagation();
  // Close any open menus
  const menu = document.getElementById('dsActionMenu_' + envId);
  dsSetOn(on => {
    Object.keys(on).forEach(k => { if (k.indexOf('dsActionMenu_') === 0 && k !== 'dsActionMenu_' + envId) delete on[k]; });
    if (menu) on['dsActionMenu_' + envId] = !on['dsActionMenu_' + envId];
  });
}
// Close menus when clicking outside (a window click listener while the page is open, see dsBoot)
function dsCloseMenusOnClick() {
  const on = regionState('root').on;
  if (on && Object.keys(on).some(k => on[k] && (k.indexOf('dsActionMenu_') === 0 || dsIsPill(k)))) {
    dsSetOn(o => { Object.keys(o).forEach(k => { if (k.indexOf('dsActionMenu_') === 0 || dsIsPill(k)) delete o[k]; }); });
  }
  closeLayer('dsFloatingPopover');
}

function dsExportEnvelopesCSV() {
  const list = dsAllEnvelopes();
  let csv = 'Envelope ID,Subject,Sender,Status,Created Date,Recipients\n';
  list.forEach(e => {
    const recs = (e.recipients || []).map(r => `${r.name} (${r.email})`).join('; ');
    csv += `"${e.id}","${e.subject.replace(/"/g, '""')}","${e.sender}","${e.status}","${e.createdDate}","${recs}"\n`;
  });
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `DocuSign_Agreements_Export_${DS_TODAY}.csv`;
  a.click();
  simToast('Agreements CSV spreadsheet generated and downloaded!', { tone: 'good' });
}


/* ============================================================================
   2024 SIDEBAR DESTINATIONS — Deleted, Bulk Send, PowerForms, Shared Access.
   These four exist in the real product and were the most obvious gaps: every
   other sidebar entry led somewhere and these led nowhere.

   Their supporting rows live here rather than in docusign-data.js, which is
   frozen (it carries the graded curriculum). Where a row can be derived from an
   envelope or a template it is derived, so the screens cannot drift out of step
   with the data the lessons are graded against.
   ============================================================================ */

/* ---------- Deleted ---------- */
function dsDeletedHTML() {
  /* Voided envelopes are what actually lands in this bin in the simulator —
     including any the trainee voids during Lesson 5, since dsGetEnvelope applies
     the override. Nothing here is fabricated. */
  const list = dsAllEnvelopes().filter(e => e.status === 'deleted');

  const rows = list.map(e => <tr data-env-id={e.id}>
      <td>
        <div className="ds-agr-subject">{e.subject}</div>
        <div className="ds-agr-from">From: {e.sender} · {e.id}</div>
      </td>
      <td><span className="ds-agr-status">{dsStatusIcon(e.status)}{dsStatusLabel(e.status)}</span></td>
      <td>{e.createdDate}</td>
      <td className="ds-nowrap">
        <button type="button" className="ds-btn sm" onClick={() => dsRestoreEnvelope(e.id)}>{dsIcon('restore', 14)} Restore</button>
        {' '}
        <button type="button" className="ds-btn sm danger" onClick={() => dsConfirmPurge(e.id)}>{dsIcon('trash', 14)} Delete Permanently</button>
      </td>
    </tr>);

  return <>
    <h1 className="ds-page-title">Deleted</h1>
    <div className="ds-notice">
      {dsIcon('alert')}
      {' '}
      <span>
        Items in Deleted are permanently removed after 24 months. Restoring an envelope returns it to the folder it came from.
      </span>
    </div>
    <table className="ds-agr-tbl ds-agr-tbl-compact">
      <thead>
        <tr>
          <th>Name</th>
          <th className="col-status">Status</th>
          <th className="col-when">Deleted</th>
          <th className="col-actions"></th>
        </tr>
      </thead>
      <tbody>
        {(rows.length ? rows : null) || <tr>
            <td colSpan="4">
              <div className="ds-agr-empty">
                {dsIcon('trash', 40)}
                <div>Nothing has been deleted.</div>
              </div>
            </td>
          </tr>}
      </tbody>
    </table>
  </>;
}

/* ---------- Bulk Send ----------
   Batches are keyed to the real templates so the Template column can never name
   something that does not exist in DS_TEMPLATES. */
/* Resolves each batch's template id to its name at read time, so a renamed
   template renames itself here too and can never go stale. */
function dsBulkBatches() {
  const byId = {};
  dsAllTemplates().forEach(t => { byId[t.id] = t; });
  return DS_S_BULK_BATCHES.map((b, i) =>
    Object.assign({ index: i, tmpl: (byId[b.tmplId] || {}).name || '—' }, b));
}

/* Per-recipient breakdown for the detail panel. Derived from the batch's own
   counts and the address book rather than stored, so the rows can never add up
   to a different total than the row that opened them. */
function dsBulkRecipients(batch) {
  const rand = dsSRand('bulk|' + batch.name);
  const out = [];
  const n = Math.min(batch.recips, 12);
  for (let i = 0; i < n; i++) {
    const c = DS_S_CONTACTS[Math.floor(rand() * DS_S_CONTACTS.length)];
    /* The first `done` slots completed; the rest reflect the batch's own status. */
    const doneShare = Math.round(batch.done / batch.recips * n);
    const status = i < doneShare ? 'completed'
                 : (batch.status === 'expired' ? 'expired' : 'waiting');
    out.push({ name: c.name, email: c.email, status: status });
  }
  return { rows: out, hidden: Math.max(0, batch.recips - n) };
}

function dsOpenBulkBatch(i) {
  dsState.bulkOpen = (dsState.bulkOpen === i) ? null : i;
  dsRenderRoot();
}

/* ==================== BULK SEND (PHASE D.1) ==================== */

function dsOpenBulkSendWizard() {
  const tmpls = dsAllTemplates();
  dsState.bulkWizardData = {
    batchName: 'Buyer Disclosure Batch — ' + DS_TODAY,
    templateId: tmpls[0] ? tmpls[0].id : '',
    csvText: '',
    parsedRows: [],
    errors: []
  };
  dsRenderBulkSendWizardModal();
}

function dsLoadSampleBulkCSV() {
  const sample = [
    'Name,Email,Role',
    'Jonathan Miller,jonathan.miller@example.com,Buyer',
    'Ashley Davis,ashley.davis@example.com,Buyer',
    'Christopher Lee,chris.lee@example.com,Buyer',
    'Stephanie Taylor,steph.taylor@example.com,Buyer',
    'Marcus Vance,marcus.vance@example.com,Buyer'
  ].join('\n');
  const ta = document.getElementById('dsBulkCsvInput');
  if (ta) {
    ta.value = sample;
    dsOnBulkCsvInput(sample);
  }
}

function dsOnBulkCsvInput(text) {
  if (!dsState.bulkWizardData) return;
  dsState.bulkWizardData.csvText = text;
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const rows = [];
  const errors = [];

  if (lines.length > 1) {
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const nameIdx = headers.findIndex(h => /name/i.test(h));
    const emailIdx = headers.findIndex(h => /email/i.test(h));
    const roleIdx = headers.findIndex(h => /role/i.test(h));

    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map(p => p.trim());
      const name = nameIdx > -1 ? parts[nameIdx] : parts[0] || '';
      const email = emailIdx > -1 ? parts[emailIdx] : parts[1] || '';
      const role = roleIdx > -1 ? parts[roleIdx] : parts[2] || 'Buyer';

      let rowErr = null;
      if (!name) rowErr = 'Missing name';
      else if (!email) rowErr = 'Missing email';
      else if (!dsEmailSyntaxOk(email)) rowErr = `Invalid email syntax ("${email}")`;

      if (rowErr) errors.push(`Row ${i + 1}: ${rowErr}`);
      rows.push({ line: i + 1, name, email, role, error: rowErr });
    }
  }

  dsState.bulkWizardData.parsedRows = rows;
  dsState.bulkWizardData.errors = errors;
  dsRenderBulkSendWizardModal();
}

function dsRenderBulkSendWizardModal() {
  /* (the box is added once and filled again on every change) */

  const d = dsState.bulkWizardData;
  const tmpls = dsAllTemplates();
  const validCount = d.parsedRows.filter(r => !r.error).length;

  fillLayer('dsBulkWizardModalWrap', <div id="dsBulkWizardModalWrap" className="ds-modal-backdrop"><div className="ds-modal-card ds-tpl-builder-card">
      <div className="ds-modal-head">
        <div>
          <h3 className="ds-adopt-head-wrap">{dsIcon('users')} Create New Bulk Send</h3>
          <div className="ds-audit-actor">Import recipient lists via CSV to dispatch standardized envelope packages at scale</div>
        </div>
        {' '}
        <button type="button" className="ds-btn ds-cert-close-btn" onClick={() => dsCloseBulkWizard()}>{dsIcon('x', 13)}</button>
      </div>
      <div className="ds-modal-body">
        <div className="ds-tpl-builder-grid">
          <div className="ds-tpl-builder-field">
            <label>Batch Name *</label>
            {' '}
            <input type="text" id="dsBulkBatchName" defaultValue={d.batchName} placeholder="e.g. Q3 Texas Buyer Packages" onInput={(event) => dsState.bulkWizardData.batchName = event.currentTarget.value} />
          </div>
          <div className="ds-tpl-builder-field">
            <label>Select Template *</label>
            {' '}
            <select id="dsBulkTmplSelect" onChange={(event) => dsState.bulkWizardData.templateId = event.currentTarget.value}>
              {tmpls.map(t => <option value={t.id} {...(d.templateId === t.id ? { selected: true } : {})}>{t.name} ({t.category})</option>)}
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '14px 0 6px' }}>
          <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--ds24-muted)', textTransform: 'uppercase' }}>Recipient CSV List (Name, Email, Role)</label>
          {' '}
          <button type="button" className="ds-btn sm" onClick={() => dsLoadSampleBulkCSV()}>{dsIcon('download', 12)} Load Sample CSV</button>
        </div>
        {' '}
        <textarea id="dsBulkCsvInput" rows="4" className="ds-csv-box" placeholder={'Name,Email,Role\nJane Doe,jane@example.com,Buyer\nMark Smith,mark@example.com,Buyer'} onInput={(event) => dsOnBulkCsvInput(event.currentTarget.value)} defaultValue={d.csvText} />
        {' '}
        {d.parsedRows.length ? <>
          <div className="ds-csv-tbl-wrap">
            <table className="ds-agr-tbl ds-agr-tbl-compact">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Validation Status</th>
                </tr>
              </thead>
              <tbody>
                {d.parsedRows.map(r => <tr className={`ds-csv-row ${r.error ? 'bad' : ''}`}>
                    <td>{r.line}</td>
                    <td><b>{r.name || '—'}</b></td>
                    <td>{r.email || '—'}</td>
                    <td>{r.role || '—'}</td>
                    <td>
                      {r.error ? <span className="ds-badge danger ds-badge-xs">{r.error}</span> : <span className="ds-badge completed ds-badge-xs">Valid</span>}
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
          <div className="ds-box-tip">
            {dsIcon('checkCircle', 14)}
            {' '}
            <b>Ready:</b>
            {' '}
            {validCount}
            {' '}
            valid recipient
            {validCount === 1 ? '' : 's'}
            {' '}
            identified.
            {' '}
            {d.errors.length ? <span style={{ color: 'var(--ds24-red)' }}>{d.errors.length} error(s) must be resolved.</span> : ''}
          </div>
        </> : ''}
      </div>
      <div className="ds-modal-foot">
        <button type="button" className="ds-btn" onClick={() => dsCloseBulkWizard()}>Cancel</button>
        {' '}
        <button type="button" className="ds-btn primary" id="dsBtnSubmitBulk" {...(!validCount || d.errors.length ? { disabled: true } : {})} onClick={() => dsSubmitBulkSend()}>{dsIcon('send', 14)} Send {validCount} Envelopes Now</button>
      </div>
    </div></div>);
}

function dsCloseBulkWizard() {
  closeLayer('dsBulkWizardModalWrap');
  dsState.bulkWizardData = null;
}

function dsSubmitBulkSend() {
  const d = dsState.bulkWizardData;
  if (!d) return;
  const valid = d.parsedRows.filter(r => !r.error);
  if (!valid.length) {
    simToast('Add at least one valid recipient before sending.');
    return;
  }

  const tmpl = dsAllTemplates().find(t => t.id === d.templateId) || DS_TEMPLATES[0];
  const batchName = d.batchName.trim() || 'Bulk Send Batch';
  const newBatch = {
    index: dsBulkBatches().length + 1,
    name: batchName,
    tmpl: tmpl.name,
    recips: valid.length,
    done: 0,
    sent: DS_TODAY,
    status: 'waiting'
  };

  if (!dsDemo.bulkBatches) dsDemo.bulkBatches = [];
  dsDemo.bulkBatches.push(newBatch);

  // Generate individual envelope records for each recipient
  valid.forEach((r, idx) => {
    const envId = 'ENV-' + DS_TODAY.slice(0, 4) + '-' + (9200 + dsSentSeq++);
    const newEnv = {
      id: envId,
      subject: `${tmpl.name} — ${r.name}`,
      type: tmpl.category || 'Real Estate',
      sender: (dsDemo.user ? dsDemo.user.name : 'Alex Rivera') + ' (VA)',
      status: 'waiting',
      createdDate: DS_TODAY,
      closingDate: '2026-09-15',
      documents: tmpl.documents ? JSON.parse(JSON.stringify(tmpl.documents)) : [{ name: `${tmpl.name}.pdf`, pages: 2 }],
      recipients: [
        { id: 'wr1', name: r.name, email: r.email, role: r.role || 'Buyer', action: 'Needs to Sign', order: 1, status: 'sent' }
      ],
      fields: [
        { id: 'f1', type: 'Signature', recipientId: 'wr1', page: 1, label: 'Signature', required: true }
      ]
    };
    dsSetEnvelopeOverride(envId, newEnv);
  });

  dsCloseBulkWizard();
  simToast(`Bulk Send dispatched! ${valid.length} envelopes created and queued.`, { tone: 'good', duration: 4500 });
  dsGoto('bulk-send');
}

function dsBulkSendHTML() {
  const rows = dsBulkBatches().map(b => {
    const pct = Math.round(b.done / b.recips * 100);
    const open = dsState.bulkOpen === b.index;
    return <>
      <tr className={`link${open ? ' on' : ''}`} onClick={() => dsOpenBulkBatch(b.index)}>
        <td><b>{b.name}</b></td>
        <td>{b.tmpl}</td>
        <td className="num">{b.recips}</td>
        <td>{b.sent}</td>
        <td><span className="ds-agr-status">{dsStatusIcon(b.status)}{dsStatusLabel(b.status)}</span></td>
        <td>
          <div className="ds-bulk-prog">
            <div className="ds-bulk-bar"><i style={css(`width:${pct}%;`)}></i></div>
            {' '}
            <span>{b.done}/{b.recips}</span>
          </div>
        </td>
      </tr>
      {' '}
      {open ? dsBulkDetailHTML(b) : ''}
    </>;
  });

  return <>
    <div className="ds-pagehead">
      <h1 className="ds-page-title">Bulk Send</h1>
      {' '}
      <button type="button" className="ds-btn primary" onClick={() => dsOpenBulkSendWizard()}>{dsIcon('plus', 15)} New Bulk Send</button>
    </div>
    <p className="ds-pagelede">Send one template to a list of recipients at once. Each recipient receives their own private envelope.</p>
    <table className="ds-agr-tbl ds-agr-tbl-compact">
      <thead>
        <tr>
          <th>Batch Name</th>
          <th>Template</th>
          <th className="num">Recipients</th>
          <th>Sent</th>
          <th className="col-status">Status</th>
          <th className="col-completion">Completion</th>
        </tr>
      </thead>
      <tbody>{rows}</tbody>
    </table>
  </>;
}

/* ---------- PowerForms (Phase D.2 & Enterprise High-Fidelity) ---------- */

function dsPowerForms() {
  const byId = {};
  dsAllTemplates().forEach(t => { byId[t.id] = t; });
  const overrides = (dsDemo.pfOverrides || {});
  const base = DS_S_POWERFORMS.map(p => {
    const ov = overrides[p.slug] || {};
    return Object.assign({ tmpl: (byId[p.tmplId] || {}).name || '—' }, p, ov);
  });
  const custom = (dsDemo.powerforms || []).map(p => {
    const ov = overrides[p.slug] || {};
    return Object.assign({ tmpl: (byId[p.tmplId] || {}).name || '—' }, p, ov);
  });
  return custom.concat(base);
}

function dsSetPowerFormsQuery(q) {
  dsState.pfQuery = q;
  const pos = document.activeElement && document.activeElement.selectionStart;
  dsRenderRoot();
  const next = document.getElementById('dsPfSearchInput');
  if (next) {
    next.focus();
    if (pos != null && next.setSelectionRange) next.setSelectionRange(pos, pos);
  }
}

function dsSetPowerFormsStatusFilter(status) {
  dsState.pfStatusFilter = status;
  dsRenderRoot();
}

function dsClearPowerFormsFilters() {
  dsState.pfQuery = '';
  dsState.pfStatusFilter = 'all';
  dsRenderRoot();
}

function dsTogglePowerFormStatus(slug) {
  if (!dsDemo.pfOverrides) dsDemo.pfOverrides = {};
  const currentPf = dsPowerForms().find(p => p.slug === slug);
  if (!currentPf) return;
  const newStatus = !currentPf.on;
  dsDemo.pfOverrides[slug] = Object.assign({}, dsDemo.pfOverrides[slug], { on: newStatus });
  simToast(`PowerForm "${currentPf.name}" is now ${newStatus ? 'Active' : 'Disabled'}.`, { tone: newStatus ? 'good' : 'warn' });
  dsRenderRoot();
}

function dsOpenPowerFormEmbed(slug) {
  const pf = dsPowerForms().find(p => p.slug === slug) || dsPowerForms()[0];
  const url = `https://powerforms.docusign.net/${esc(pf.slug)}`;
  /* (text for the trainee to copy, shown in the textarea) */
  const iframeSnippet = `<iframe src="${url}" width="100%" height="800" frameborder="0" style="border:0;width:100%;height:800px;"></iframe>`;

  openLayer('dsPfEmbedModalWrap', <div className="ds-modal-backdrop" id="dsPfEmbedModalWrap"><div className="ds-modal-card ds-pf-embed-card" style={{ maxWidth: '620px' }}>
      <div className="ds-modal-head">
        <div>
          <h3 className="ds-adopt-head-wrap">{dsIcon('code', 16)} PowerForm Embed Code</h3>
          <div className="ds-audit-actor">Embed "{pf.name}" directly into your website, client intranet, or portal.</div>
        </div>
        {' '}
        <button type="button" className="ds-btn ds-cert-close-btn" onClick={() => closeLayer('dsPfEmbedModalWrap')}>{dsIcon('x', 13)}</button>
      </div>
      <div className="ds-modal-body">
        <p className="ds-wiz-sub" style={{ marginBottom: '12px' }}>Copy and paste the HTML embed snippet below into your web page or CMS (WordPress, Webflow, Squarespace, etc.):</p>
        <div className="ds-pf-code-container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '11.5px', color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>HTML iFrame Snippet</span>
            {' '}
            <span style={{ fontSize: '11px', color: '#64748b' }}>Responsive 100% Width</span>
          </div>
          {' '}
          <textarea id="dsPfEmbedCodeTa" readOnly className="ds-pf-code-textarea" rows="3" defaultValue={iframeSnippet} />
        </div>
        <div className="ds-pf-embed-preview-box">
          <div className="ds-pf-preview-bar">
            <span className="ds-pf-preview-dots"><i></i><i></i><i></i></span>
            {' '}
            <span className="ds-pf-preview-title">https://yourcompany.com/client-intake</span>
          </div>
          <div className="ds-pf-preview-content">
            <div className="ds-pf-preview-doc">
              <div className="ds-pf-preview-badge">{dsIcon('zap', 12)} DocuSign PowerForm Embed</div>
              <h4 style={{ margin: '4px 0', fontSize: '14px', color: 'var(--ds24-ink)' }}>{pf.name}</h4>
              <p style={{ fontSize: '12px', color: 'var(--ds24-muted)', margin: '0 0 10px' }}>Self-service client agreement · Template: <b>{pf.tmpl}</b></p>
              <div style={{ display: 'inline-block', padding: '6px 14px', background: 'var(--ds24-blue)', color: '#fff', borderRadius: '4px', fontSize: '12px', fontWeight: '600' }}>Begin Signing →</div>
            </div>
          </div>
        </div>
      </div>
      <div className="ds-modal-foot" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button type="button" className="ds-btn" onClick={() => dsCopyLink(String(url))}>{dsIcon('link', 14)} Copy Direct URL</button>
        {' '}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" className="ds-btn" onClick={() => closeLayer('dsPfEmbedModalWrap')}>Close</button>
          {' '}
          <button type="button" className="ds-btn primary" onClick={() => dsCopyEmbedCode()}>{dsIcon('copy', 14)} Copy HTML Code</button>
        </div>
      </div>
    </div></div>);
}

function dsCopyEmbedCode() {
  const ta = document.getElementById('dsPfEmbedCodeTa');
  if (ta) {
    dsCopyLink(ta.value);
    simToast('iFrame embed code copied to clipboard!', { tone: 'good' });
  }
}

function dsOpenPowerFormResponses(slug) {
  const pf = dsPowerForms().find(p => p.slug === slug) || dsPowerForms()[0];
  const hash = dsHashString(pf.slug);
  const sampleSigners = [
    { name: 'Elena Vance', email: 'elena.vance@example.com', date: '2026-09-09 14:22', daysAgo: '1 day ago' },
    { name: 'David Cho', email: 'dcho@investorcorp.org', date: '2026-09-08 11:05', daysAgo: '2 days ago' },
    { name: 'Samantha Wright', email: 'samantha.w@client.example.com', date: '2026-09-06 09:41', daysAgo: '4 days ago' },
    { name: 'Marcus Sterling', email: 'msterling@summit.net', date: '2026-09-04 16:18', daysAgo: '6 days ago' },
    { name: 'Rachel Greene', email: 'rgreene@urbandwell.com', date: '2026-08-31 10:50', daysAgo: '10 days ago' },
    { name: 'Carlos Mendez', email: 'cmendez@contractor.co', date: '2026-08-28 17:02', daysAgo: '13 days ago' }
  ];

  const subRows = sampleSigners.map((s, idx) => {
    const envId = 'ENV-2026-' + (9240 - idx * 7 - (hash % 50));
    return <tr>
        <td>
          <div style={{ fontWeight: '600', color: 'var(--ds24-ink)' }}>{s.name}</div>
          <div style={{ fontSize: '12px', color: 'var(--ds24-muted)' }}>{s.email}</div>
        </td>
        <td style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--ds24-blue)' }}>{envId}</td>
        <td style={{ fontSize: '13px', color: 'var(--ds24-text)' }}>{s.date} <span style={{ fontSize: '11px', color: 'var(--ds24-muted)' }}>({s.daysAgo})</span></td>
        <td><span className="ds-badge completed"><span className="ds-status-dot green"></span> Completed</span></td>
        <td style={{ textAlign: 'right' }}>
          <button type="button" className="ds-btn sm" onClick={() => { closeLayer('dsPfRespModalWrap'); dsGoto('envelope-detail', envId); }}>{dsIcon('eye', 13)} View Envelope</button>
        </td>
      </tr>;
  });

  openLayer('dsPfRespModalWrap', <div className="ds-modal-backdrop" id="dsPfRespModalWrap"><div className="ds-modal-card" style={{ maxWidth: '820px' }}>
      <div className="ds-modal-head">
        <div>
          <h3 className="ds-adopt-head-wrap">{dsIcon('history', 16)} Submissions · {pf.name}</h3>
          <div className="ds-audit-actor">Envelopes generated and completed via this self-service PowerForm.</div>
        </div>
        {' '}
        <button type="button" className="ds-btn ds-cert-close-btn" onClick={() => closeLayer('dsPfRespModalWrap')}>{dsIcon('x', 13)}</button>
      </div>
      <div className="ds-modal-body">
        <div className="ds-pf-stats-summary">
          <div className="ds-pf-stat-box">
            <div className="ds-pf-stat-num">{pf.responses}</div>
            <div className="ds-pf-stat-lbl">Total Submissions</div>
          </div>
          <div className="ds-pf-stat-box">
            <div className="ds-pf-stat-num">98.4%</div>
            <div className="ds-pf-stat-lbl">Completion Rate</div>
          </div>
          <div className="ds-pf-stat-box">
            <div className="ds-pf-stat-num">3m 12s</div>
            <div className="ds-pf-stat-lbl">Avg. Time to Sign</div>
          </div>
          <div className="ds-pf-stat-box">
            <div className="ds-pf-stat-num">{pf.on ? 'Active' : 'Disabled'}</div>
            <div className="ds-pf-stat-lbl">Form Status</div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <b style={{ fontSize: '14px', color: 'var(--ds24-ink)' }}>Recent Submissions ({pf.responses} Total)</b>
          {' '}
          <button type="button" className="ds-btn sm" onClick={() => dsDownloadPowerFormCSV(pf.slug)}>{dsIcon('download', 13)} Export All to CSV</button>
        </div>
        <div style={{ maxHeight: '320px', overflowY: 'auto', border: '1px solid var(--ds24-line)', borderRadius: '6px' }}>
          <table className="ds-agr-tbl ds-agr-tbl-compact" style={{ margin: '0', width: '100%' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                <th>{'Signer Name & Email'}</th>
                <th>Envelope ID</th>
                <th>Completed Date</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}><span className="ds-sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>{subRows}</tbody>
          </table>
        </div>
      </div>
      <div className="ds-modal-foot">
        <button type="button" className="ds-btn" onClick={() => closeLayer('dsPfRespModalWrap')}>Close</button>
      </div>
    </div></div>);
}

function dsDownloadPowerFormCSV(slug) {
  const pf = dsPowerForms().find(p => p.slug === slug) || dsPowerForms()[0];
  let csv = 'Submission ID,PowerForm Name,Signer Name,Signer Email,Completed Date,Envelope ID,Status\n';
  const sampleSigners = [
    { name: 'Elena Vance', email: 'elena.vance@example.com', date: '2026-09-09 14:22' },
    { name: 'David Cho', email: 'dcho@investorcorp.org', date: '2026-09-08 11:05' },
    { name: 'Samantha Wright', email: 'samantha.w@client.example.com', date: '2026-09-06 09:41' },
    { name: 'Marcus Sterling', email: 'msterling@summit.net', date: '2026-09-04 16:18' },
    { name: 'Rachel Greene', email: 'rgreene@urbandwell.com', date: '2026-08-31 10:50' },
    { name: 'Carlos Mendez', email: 'cmendez@contractor.co', date: '2026-08-28 17:02' }
  ];
  sampleSigners.forEach((s, i) => {
    csv += `"SUB-${1000 + i}","${pf.name.replace(/"/g, '""')}","${s.name}","${s.email}","${s.date}","ENV-2026-${9240 - i * 7}","Completed"\n`;
  });
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `powerform_${pf.slug}_responses.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  simToast(`Exported ${sampleSigners.length} responses for "${pf.name}" to CSV.`, { tone: 'good' });
}

function dsOpenNewPowerFormModal() {
  const tmpls = dsAllTemplates();
  openLayer('dsPfModalWrap', <div className="ds-modal-backdrop" id="dsPfModalWrap"><div className="ds-modal-card ds-tpl-builder-card" style={{ maxWidth: '620px' }}>
      <div className="ds-modal-head">
        <div>
          <h3 className="ds-adopt-head-wrap">{dsIcon('zap')} Create New PowerForm</h3>
          <div className="ds-audit-actor">Generate a public self-service URL allowing clients to initiate and sign on-demand</div>
        </div>
        {' '}
        <button type="button" className="ds-btn ds-cert-close-btn" onClick={() => closeLayer('dsPfModalWrap')}>{dsIcon('x', 13)}</button>
      </div>
      <div className="ds-modal-body">
        <div className="ds-tpl-builder-grid">
          <div className="ds-tpl-builder-field">
            <label>PowerForm Title *</label>
            {' '}
            <input type="text" id="dsPfTitle" placeholder="e.g. Client Intake & Disclosure Form" defaultValue="Client Intake Form" />
          </div>
          <div className="ds-tpl-builder-field">
            <label>Source Template *</label>
            {' '}
            <select id="dsPfTmpl">{tmpls.map(t => <option value={t.id}>{t.name} ({t.category})</option>)}</select>
          </div>
        </div>
        <div className="ds-tpl-builder-field" style={{ marginTop: '14px' }}>
          <label>Signer Instructions (Displayed to visitor)</label>
          {' '}
          <textarea rows="3" id="dsPfInstructions" placeholder="Enter instructions shown to signers before they access the agreement..." defaultValue={'Please complete all required fields. Your information will be processed immediately by Keller Williams Realty.'} />
        </div>
      </div>
      <div className="ds-modal-foot">
        <button type="button" className="ds-btn" onClick={() => closeLayer('dsPfModalWrap')}>Cancel</button>
        {' '}
        <button type="button" className="ds-btn primary" onClick={() => dsSubmitNewPowerForm()}>Create PowerForm</button>
      </div>
    </div></div>);
}

function dsSubmitNewPowerForm() {
  const title = (document.getElementById('dsPfTitle') || {}).value || '';
  const tmplId = (document.getElementById('dsPfTmpl') || {}).value || '';
  if (!title.trim()) {
    simToast('PowerForm title is required.');
    return;
  }
  const slug = 'pf_' + title.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '_' + (100 + (dsDemo.powerforms || []).length);
  if (!dsDemo.powerforms) dsDemo.powerforms = [];
  dsDemo.powerforms.unshift({
    name: title.trim(),
    tmplId: tmplId,
    slug: slug,
    on: true,
    responses: 0,
    created: DS_TODAY,
    owner: (dsDemo.user ? dsDemo.user.name : 'Alex Rivera'),
    lastResponse: 'Just now'
  });

  closeLayer('dsPfModalWrap');
  simToast(`PowerForm "${title.trim()}" created! Ready for self-service signing.`, { tone: 'good', duration: 4000 });
  dsGoto('powerforms');
}

function dsOpenPowerFormSimulator(slug) {
  const pf = dsPowerForms().find(p => p.slug === slug) || dsPowerForms()[0];
  openLayer('dsPfSimModalWrap', <div className="ds-modal-backdrop" id="dsPfSimModalWrap"><div className="ds-modal-card ds-role-match-card">
      <div className="ds-modal-head">
        <div>
          <h3 className="ds-adopt-head-wrap">{dsIcon('zap')} PowerForm Signer Portal</h3>
          <div className="ds-audit-actor">Public URL: <code>https://powerforms.docusign.net/{pf.slug}</code></div>
        </div>
        {' '}
        <button type="button" className="ds-btn ds-cert-close-btn" onClick={() => closeLayer('dsPfSimModalWrap')}>{dsIcon('x', 13)}</button>
      </div>
      <div className="ds-modal-body">
        <p className="ds-wiz-sub">This simulator demonstrates what an external client experiences when opening your PowerForm link.</p>
        <div className="ds-role-match-row">
          <div className="ds-role-match-head"><b>Signer Information</b></div>
          <div className="ds-role-match-inputs">
            <div>
              <label>Full Name</label>
              {' '}
              <input type="text" id="dsPfSimName" defaultValue="Samantha Wright" placeholder="Full name" />
            </div>
            <div>
              <label>Email Address</label>
              {' '}
              <input type="email" id="dsPfSimEmail" defaultValue="samantha.w@client.example.com" placeholder="Email address" />
            </div>
          </div>
        </div>
      </div>
      <div className="ds-modal-foot">
        <button type="button" className="ds-btn" onClick={() => closeLayer('dsPfSimModalWrap')}>Cancel</button>
        {' '}
        <button type="button" className="ds-btn yellow" onClick={() => dsLaunchPowerFormSigner(pf.slug)}>Begin Signing →</button>
      </div>
    </div></div>);
}

function dsLaunchPowerFormSigner(slug) {
  const pf = dsPowerForms().find(p => p.slug === slug) || dsPowerForms()[0];
  const name = (document.getElementById('dsPfSimName') || {}).value || 'Signer';
  const email = (document.getElementById('dsPfSimEmail') || {}).value || 'signer@example.com';
  
  if (!dsDemo.pfOverrides) dsDemo.pfOverrides = {};
  const prevResp = pf.responses || 0;
  dsDemo.pfOverrides[slug] = Object.assign({}, dsDemo.pfOverrides[slug], {
    responses: prevResp + 1,
    lastResponse: 'Just now'
  });

  const envId = 'ENV-' + DS_TODAY.slice(0, 4) + '-' + (9300 + dsSentSeq++);
  const newEnv = {
    id: envId,
    subject: `PowerForm: ${pf.name} — ${name}`,
    type: 'Self-Service PowerForm',
    sender: 'PowerForm Self-Service',
    status: 'waiting',
    createdDate: DS_TODAY,
    closingDate: '2026-09-15',
    documents: [{ name: `${pf.name}.pdf`, pages: 2 }],
    recipients: [
      { id: 'wr1', name: name, email: email, role: 'Signer', action: 'Needs to Sign', order: 1, status: 'sent' }
    ],
    fields: [
      { id: 'f1', type: 'Signature', recipientId: 'wr1', page: 1, label: 'Signature', required: true }
    ]
  };
  dsSetEnvelopeOverride(envId, newEnv);

  closeLayer('dsPfSimModalWrap');
  simToast(`Initiated signing session for ${name}!`, { tone: 'good' });
  dsSimulateSigner(envId);
}

function dsPowerFormsHTML() {
  const q = (dsState.pfQuery || '').trim().toLowerCase();
  const statusFilter = dsState.pfStatusFilter || 'all';
  const all = dsPowerForms();

  const filtered = all.filter(p => {
    if (statusFilter === 'active' && !p.on) return false;
    if (statusFilter === 'disabled' && p.on) return false;
    if (!q) return true;
    const match = (p.name + ' ' + (p.tmpl || '') + ' ' + (p.owner || '') + ' ' + (p.slug || '')).toLowerCase();
    return match.indexOf(q) > -1;
  });

  const activeCount = all.filter(p => p.on).length;
  const disabledCount = all.filter(p => !p.on).length;

  const rows = filtered.map(p => {
    const directUrl = `https://powerforms.docusign.net/${p.slug}`;
    return <tr className={`ds-pf-row${p.on ? '' : ' off'}`}>
        <td className="ds-pf-name-col">
          <div className="ds-pf-title-row">
            <a ref={voidHref} className="ds-pf-link-name" onClick={() => dsOpenPowerFormSimulator(p.slug)}>{p.name}</a>
          </div>
          <div className="ds-pf-tbl-tmpl">Template: <span>{p.tmpl}</span></div>
          <div className="ds-pf-tbl-url-row">
            <span className="ds-pf-tbl-url-chip" title="Click to copy link" onClick={() => dsCopyLink(String(directUrl))}>{dsIcon('link', 11)} {directUrl} <span className="ds-pf-url-copy-badge">Copy</span></span>
          </div>
        </td>
        <td className="col-status">
          {p.on ? <span className="ds-badge completed"><span className="ds-status-dot green"></span> Active</span> : <span className="ds-badge draft"><span className="ds-status-dot gray"></span> Disabled</span>}
        </td>
        <td className="col-responses">
          <button type="button" className="ds-pf-resps-pill" onClick={() => dsOpenPowerFormResponses(p.slug)} title="View submissions"><b>{p.responses}</b> responses <span className="ds-pf-view-arrow">→</span></button>
        </td>
        <td className="col-date">{p.lastResponse || '—'}</td>
        <td className="col-date">{p.created || '—'}</td>
        <td className="col-owner">{p.owner || 'Alex Rivera'}</td>
        <td className="col-menu" onClick={(event) => event.stopPropagation()}>
          <div className="ds-pf-actions-cell">
            <button type="button" className="ds-btn sm" onClick={() => dsCopyLink(String(directUrl))}>{dsIcon('copy', 13)} Copy URL</button>
            {' '}
            <div className="ds-row-actions-wrap" id={`dsActionWrap_pf_${p.slug}`}>
              <button type="button" className="ds-btn sm icon-only" aria-label={`More actions for ${p.name}`} onClick={(event) => dsToggleRowActionMenu(`pf_${p.slug}`, event)}>{dsIcon('more', 16)}</button>
              {' '}
              <OnDiv cls="show" className="ds-row-actions-menu" id={`dsActionMenu_pf_${p.slug}`}>
                <div className="ds-row-action-item" onClick={() => dsOpenPowerFormEmbed(p.slug)}>{dsIcon('code', 14)} Get Embed Code (iFrame)</div>
                <div className="ds-row-action-item" onClick={() => dsOpenPowerFormSimulator(p.slug)}>{dsIcon('eye', 14)} Test / Sign Form</div>
                <div className="ds-row-action-item" onClick={() => dsOpenPowerFormResponses(p.slug)}>{dsIcon('history', 14)} View Submissions ({p.responses})</div>
                <div className="ds-row-action-item" onClick={() => dsDownloadPowerFormCSV(p.slug)}>{dsIcon('download', 14)} Export Submissions (CSV)</div>
                <div className="ds-divider" style={{ margin: '4px 0', borderTop: '1px solid var(--ds24-line)' }}></div>
                <div className={`ds-row-action-item ${p.on ? 'danger' : ''}`} onClick={() => dsTogglePowerFormStatus(p.slug)}>{dsIcon(p.on ? 'ban' : 'check', 14)} {p.on ? 'Disable PowerForm' : 'Activate PowerForm'}</div>
              </OnDiv>
            </div>
          </div>
        </td>
      </tr>;
  });

  const emptyState = <div className="ds-empty-hero-layout" style={{ padding: '40px 20px' }}>
      <div className="ds-empty-hero-content">
        <h2>No PowerForms found</h2>
        <p>No PowerForms matched your search or status filter.</p>
        {' '}
        <button type="button" className="ds-btn sm" onClick={() => dsClearPowerFormsFilters()}>Clear Filters</button>
      </div>
    </div>;

  return <>
    <div className="ds-agr-header" style={{ marginBottom: '6px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
        <h1 className="ds-page-title">PowerForms</h1>
        {' '}
        <span className="ds-pf-total-count" style={{ fontSize: '16px', color: 'var(--ds24-muted)', fontWeight: '600' }}>({all.length})</span>
      </div>
      {' '}
      <button type="button" className="ds-btn-primary" onClick={() => dsOpenNewPowerFormModal()}>{dsIcon('plus', 15)} Create PowerForm</button>
    </div>
    <p className="ds-pagelede" style={{ marginBottom: '18px', maxWidth: '820px', color: 'var(--ds24-muted)', fontSize: '13.5px', lineHeight: '1.5' }}>
      PowerForms generate a self-service URL or embed snippet from any template. External clients can initiate, complete, and electronically sign on demand without an invitation envelope.
    </p>
    {' '}
    {' '}
    <div className="ds-filterbar" style={{ marginBottom: '16px' }}>
      <div className="ds-searchpill" style={{ flex: '1', maxWidth: '440px' }}>
        {dsIcon('search', 16)}
        {' '}
        <input type="text" id="dsPfSearchInput" defaultValue={dsState.pfQuery || ''} placeholder="Search PowerForms by name, template, or owner..." aria-label="Search PowerForms" onInput={(event) => dsSetPowerFormsQuery(event.currentTarget.value)} />
        {' '}
        {dsState.pfQuery ? <button type="button" aria-label="Clear search" onClick={() => dsSetPowerFormsQuery('')}>{dsIcon('x', 14)}</button> : ''}
      </div>
      <div className="ds-pf-filter-group" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <label className="ds-pf-filter-label" style={{ fontSize: '12.5px', fontWeight: '600', color: 'var(--ds24-muted)', marginRight: '2px' }}>Status:</label>
        {' '}
        <button type="button" className={`ds-pill${statusFilter === 'all' ? ' on' : ''}`} onClick={() => dsSetPowerFormsStatusFilter('all')}>All ({all.length})</button>
        {' '}
        <button type="button" className={`ds-pill${statusFilter === 'active' ? ' on' : ''}`} onClick={() => dsSetPowerFormsStatusFilter('active')}>Active ({activeCount})</button>
        {' '}
        <button type="button" className={`ds-pill${statusFilter === 'disabled' ? ' on' : ''}`} onClick={() => dsSetPowerFormsStatusFilter('disabled')}>Disabled ({disabledCount})</button>
      </div>
      {' '}
      {q || statusFilter !== 'all' ? <button type="button" className="ds-clearlink" onClick={() => dsClearPowerFormsFilters()}>Clear Filters</button> : ''}
    </div>
    {' '}
    {' '}
    {filtered.length ? <div className="ds-pf-table-wrap">
        <table className="ds-agr-tbl ds-agr-tbl-compact ds-pf-table">
          <thead>
            <tr>
              <th style={{ minWidth: '280px' }}>{'Name & Template'}</th>
              <th className="col-status">Status</th>
              <th style={{ minWidth: '130px' }}>Responses</th>
              <th style={{ minWidth: '110px' }}>Last Response</th>
              <th style={{ minWidth: '105px' }}>Created</th>
              <th style={{ minWidth: '120px' }}>Owner</th>
              <th style={{ minWidth: '160px', textAlign: 'right' }}><span className="ds-sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>{rows}</tbody>
        </table>
      </div> : emptyState}
  </>;
}

/* ---------- Shared Access (D4 Type A) ---------- */
function dsOpenRequestAccessModal() {
  const users = (typeof DS_S_USERS !== 'undefined' ? DS_S_USERS : []).filter(u => u.name !== (dsDemo.user ? dsDemo.user.name : 'Alex Rivera'));
  const userOpts = users.map(u => <option value={u.name}>{u.name} ({u.group || u.permissionProfile || 'Agent'}{') <'}{u.email || ''}{'>'}</option>);

  openLayer('dsReqAccessModalWrap', <div className="ds-modal-backdrop" id="dsReqAccessModalWrap"><div className="ds-modal-card">
      <div className="ds-modal-head">
        <h3 className="ds-adopt-head-wrap">{dsIcon('users')} Request Shared Access</h3>
        {' '}
        <button type="button" className="ds-btn ds-cert-close-btn" onClick={() => closeLayer('dsReqAccessModalWrap')}>{dsIcon('x', 13)}</button>
      </div>
      <div className="ds-modal-body">
        <p className="ds-audit-actor">Request delegation permissions to manage agreements and take actions on behalf of another team member.</p>
        <div className="ds-form-group">
          <label className="ds-label">Select Colleague / Agent</label>
          {' '}
          <select id="dsReqAccessUser" className="ds-select">{userOpts}</select>
        </div>
        <div className="ds-form-group">
          <label className="ds-label">Access Level Requested</label>
          {' '}
          <select id="dsReqAccessScope" className="ds-select">
            <option value="Manage and send">Manage and Send (Full Access)</option>
            <option value="Send on behalf">Send on Behalf Only</option>
            <option value="View only">View and Track Only</option>
          </select>
        </div>
        <div className="ds-form-group">
          <label className="ds-label">Reason / Reference</label>
          {' '}
          <input type="text" id="dsReqAccessReason" className="ds-input" placeholder="e.g. Transaction coordination coverage for active pipeline" />
        </div>
      </div>
      <div className="ds-modal-foot">
        <button type="button" className="ds-btn" onClick={() => closeLayer('dsReqAccessModalWrap')}>Cancel</button>
        {' '}
        <button type="button" className="ds-btn primary" onClick={() => dsSubmitRequestAccess()}>Submit Request</button>
      </div>
    </div></div>);
}

function dsSubmitRequestAccess() {
  const userName = document.getElementById('dsReqAccessUser')?.value;
  const scope = document.getElementById('dsReqAccessScope')?.value || 'Manage and send';
  if (!userName) return;
  const u = (typeof DS_S_USERS !== 'undefined' ? DS_S_USERS : []).find(x => x.name === userName) || {};

  if (!dsDemo.pendingSharedAccess) dsDemo.pendingSharedAccess = [];
  dsDemo.pendingSharedAccess.push({
    name: userName,
    email: u.email || '—',
    role: u.group || u.permissionProfile || 'Agent',
    scope: scope,
    since: DS_TODAY,
    pending: true
  });

  closeLayer('dsReqAccessModalWrap');
  simToast(`Shared access request sent to ${userName}.`, { tone: 'good' });
  dsRenderRoot();
}

function dsCancelPendingShare(name) {
  if (dsDemo.pendingSharedAccess) {
    dsDemo.pendingSharedAccess = dsDemo.pendingSharedAccess.filter(x => x.name !== name);
  }
  simToast('Access request cancelled.', { tone: 'good' });
  dsRenderRoot();
}

function dsSharedAccessHTML() {
  /* Names come from the catalogue and their email, role and group are looked up
     in Settings > Users, so this screen physically cannot invent a colleague. */
  const hydrate = p => {
    const u = DS_S_USERS.find(x => x.name === p.name) || {};
    return { name: p.name, email: u.email || '—', role: u.group || '—', scope: p.scope, since: p.since, pending: false };
  };
  const live = p => dsDemo.revokedShares.indexOf(p.name) === -1;
  const pending = (dsDemo.pendingSharedAccess || []);
  const sharedWithMe = DS_S_SHARED_ACCESS.sharedWithMe.filter(live).map(hydrate).concat(pending);
  const iShareWith = DS_S_SHARED_ACCESS.iShareWith.filter(live).map(hydrate);

  const table = (rows, empty) => rows.length ? <table className="ds-agr-tbl ds-agr-tbl-compact">
      <thead>
        <tr>
          <th>Person</th>
          <th>Role</th>
          <th>Access</th>
          <th>Since</th>
          <th className="col-manage"></th>
        </tr>
      </thead>
      <tbody>
        {rows.map(r => <tr>
            <td>
              <b>{r.name}</b>
              <div className="ds-agr-from">{r.email}</div>
            </td>
            <td>{r.role}</td>
            <td>{r.pending ? <span className="ds-badge waiting">{r.scope} (Pending)</span> : r.scope}</td>
            <td>{r.since}</td>
            <td>
              {r.pending ? <button type="button" className="ds-btn sm" onClick={() => dsCancelPendingShare(r.name)}>Cancel</button> : <button type="button" className="ds-btn sm danger" onClick={() => dsConfirmRevokeShare(r.name)}>Remove</button>}
            </td>
          </tr>)}
      </tbody>
    </table> : <div className="ds-agr-empty">
        {dsIcon('users', 36)}
        <div>{empty}</div>
      </div>;

  return <>
    <div className="ds-pagehead">
      <h1 className="ds-page-title">Shared Access</h1>
      {' '}
      <button type="button" className="ds-btn primary" onClick={() => dsOpenRequestAccessModal()}>{dsIcon('plus', 15)} Request Access</button>
    </div>
    <div className="ds-banner-blue">
      {dsIcon('users')}
      {' '}
      <span>
        You're managing envelopes on behalf of
        {' '}
        <b>Dana Whitfield</b>
        . Actions you take are recorded under your own name in the certificate of completion.
      </span>
    </div>
    <h3 className="ds-sec-h">Shared with me</h3>
    <p className="ds-pagelede">Inboxes you can open and act on. This is how a VA works an agent's envelopes without ever holding their password.</p>
    {' '}
    {table(sharedWithMe, 'Nobody has shared their inbox with you.')}
    {' '}
    <h3 className="ds-sec-h">I share with</h3>
    <p className="ds-pagelede">People who can see and act on your envelopes.</p>
    {' '}
    {table(iShareWith, 'You have not shared your inbox with anyone.')}
  </>;
}

/* ==================== ENVELOPE WIZARD ==================== */
function dsNewEnvelopeWizardHTML() {
  if (!dsState.wizardData) dsResetWizard();
  const step = dsState.wizardStep || 1;

  const stepDefs = [
    { label: 'Add Documents' },
    { label: 'Add Recipients & Order' },
    { label: 'Place Fields' },
    { label: 'Review & Send' }
  ];

  const stepsHTML = stepDefs.map((s, i) => {
    const n = i + 1;
    const cls = step === n ? 'active' : (step > n ? 'done' : '');
    return <div className={`ds-step ${cls}`}><span className="num">{step > n ? dsIcon('check', 13) : n}</span><span>{s.label}</span></div>;
  });

  return <>
    <div className="ds-listhead">
      <div>
        <h2 className="ds-page-title">Send an Envelope</h2>
        <div className="sub">Prepare documents, add recipients, configure signing order, and place fields</div>
      </div>
      {' '}
      <button className="ds-btn" onClick={() => dsGoto('envelopes')}>{dsIcon('x', 13)} Cancel</button>
    </div>
    <div className="ds-wizard-steps">{stepsHTML}</div>
    {' '}
    {step === 1 ? dsWizardStep1HTML() : ''}
    {' '}
    {step === 2 ? dsWizardStep2HTML() : ''}
    {' '}
    {step === 3 ? dsWizardStep3HTML() : ''}
    {' '}
    {step === 4 ? dsWizardStep4HTML() : ''}
  </>;
}

function dsWizardStep1HTML() {
  const d = dsState.wizardData;
  const docs = d.documents;
  return <div className="ds-panel">
      <h4>{'Step 1 — Add Documents & Envelope Details'}</h4>
      <p className="ds-wiz-sub">Upload the PDF or Word files that recipients will review and sign, and configure the email subject and message.</p>
      <DsLiveDiv className="ds-upload-zone" flag="dragover" onDragOver={(event) => { event.preventDefault(); dsRootFlag('dragover', true); }} onDragLeave={() => dsRootFlag('dragover', false)} onDrop={(event) => { event.preventDefault(); dsRootFlag('dragover', false); dsHandleFileDrop(event); }}>
        <input type="file" id="dsFileInput" multiple accept=".pdf,.doc,.docx,.txt" style={{ display: 'none' }} onChange={(event) => dsHandleFileUpload(event)} />
        {' '}
        <div className="ds-drop-ico">{dsIcon('file', 30)}</div>
        {' '}
        <b className="ds-drop-title">Drag a file here, or browse your computer</b>
        {' '}
        <span className="ds-drop-sub">
          PDF, Word or plain text. Your file is never uploaded anywhere — the name is held in this tab only, and a page refresh clears it.
        </span>
        {' '}
        <div className="ds-drop-btn-row">
          <button type="button" className="ds-btn primary" onClick={() => document.getElementById('dsFileInput').click()}>{dsIcon('download', 15)} Browse device files</button>
          {' '}
          <button type="button" className="ds-btn" id="dsBtnSampleDocs" onClick={() => dsOpenSampleDocsModal()}>{dsIcon('file', 15)} Sample documents</button>
        </div>
      </DsLiveDiv>
      <div className="ds-attached-wrap">
        <b className="ds-attached-title">Attached Documents ({docs.length})</b>
        {' '}
        {docs.length === 0 ? <p className="ds-drop-sub">No documents attached yet. Click a document above to attach it.</p> : <ul className="ds-attached-list">
            {docs.map(doc => <li>
                {dsIcon('file', 17)}
                {' '}
                <b>{doc.name}</b>
                {' '}
                {doc.uploaded ? <span className="ds-attached-tag">From your device</span> : ''}
                {' '}
                <span className="ds-attached-meta">{dsDocMeta(doc)}</span>
                {' '}
                <button type="button" className="ds-btn sm danger ds-attached-del" onClick={() => dsRemoveDoc(doc.name)}>{dsIcon('x', 12)} Remove</button>
              </li>)}
          </ul>}
      </div>
      <div className="ds-wiz-section">
        <div className="ds-wiz-field">
          <label className="ds-wiz-label">Email Subject</label>
          {' '}
          <input type="text" id="dsWizSubject" className="ds-wiz-input" defaultValue={d.subject} maxLength={DS_SUBJECT_MAX} placeholder="e.g. Please Docusign: Purchase Agreement — 123 Main St" onInput={(event) => dsWizardField('subject', event.currentTarget.value)} />
          {' '}
          <DsCount id="dsSubjectCount">{(d.subject || '').length} / {DS_SUBJECT_MAX}</DsCount>
        </div>
        <div>
          <label className="ds-wiz-label">Email Message</label>
          {' '}
          <textarea id="dsWizMessage" className="ds-wiz-input" rows="3" maxLength={DS_MESSAGE_MAX} placeholder="Optional message shown to every signer…" onInput={(event) => dsWizardField('message', event.currentTarget.value)} defaultValue={d.message} />
          {' '}
          <DsCount id="dsMessageCount">{(d.message || '').length} / {DS_MESSAGE_MAX}</DsCount>
        </div>
      </div>
      <div className="ds-wiz-foot">
        <span className="ds-wiz-tip-text">{dsIcon('bulb', 13)} Tip: You can add multiple documents per envelope</span>
        {' '}
        <DsLiveBtn type="button" className="ds-btn primary" id="dsBtnNextRecipients" disabled={!!dsStep1Problem()} onClick={() => dsNextWizardStep(2)}>Next: Add Recipients →</DsLiveBtn>
        {' '}
        {dsStep1Problem() ? <span className="ds-wiz-block">{dsIcon('alert', 14)}{dsStep1Problem()}</span> : ''}
      </div>
    </div>;
}


/* ---------- Wizard validation ----------
   The wizard is where the simulator teaches, so it has to behave like the real
   product including the parts that say no. Two rules are deliberate and worth
   stating: a syntactically invalid address BLOCKS the Next button, but a
   suspicious domain only warns. Lesson 5 is built on an envelope that bounced
   off gmial.com — if the wizard refused to send it, the trainee could never make
   the mistake the course is about. */
const DS_SUBJECT_MAX = 100;
const DS_MESSAGE_MAX = 10000;
/* Near-misses for the big consumer domains. These warn, never block. */
const DS_TYPO_DOMAINS = ['gmial.com', 'gmai.com', 'gmial.co', 'hotmial.com', 'hotmai.com',
                         'yaho.com', 'yahooo.com', 'outlok.com', 'outllook.com', 'iclould.com'];

function dsEmailSyntaxOk(email) {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(String(email || '').trim());
}
function dsSuspiciousDomain(email) {
  const at = String(email || '').lastIndexOf('@');
  if (at < 0) return null;
  const domain = email.slice(at + 1).toLowerCase();
  return DS_TYPO_DOMAINS.indexOf(domain) > -1 ? domain : null;
}

/* Every reason the wizard will not let you leave step 2. Returned as a list so
   the UI can show all of them at once rather than one at a time. */
function dsRecipientProblems() {
  const recips = (dsState.wizardData.recipients || []);
  const out = { blocking: {}, warnings: {}, count: 0 };
  const seen = {};
  recips.forEach(r => {
    const email = (r.email || '').trim();
    const name = (r.name || '').trim();
    if (!email && !name) { out.blocking[r.id] = 'Enter a name and an email address.'; out.count++; return; }
    if (email && !dsEmailSyntaxOk(email)) { out.blocking[r.id] = 'That is not a valid email address.'; out.count++; return; }
    if (!email) { out.blocking[r.id] = 'An email address is required.'; out.count++; return; }
    if (!name) { out.blocking[r.id] = 'A name is required when an email is set.'; out.count++; return; }
    const key = email.toLowerCase();
    if (seen[key]) { out.blocking[r.id] = 'This address is already on the envelope.'; out.count++; return; }
    seen[key] = true;
    const bad = dsSuspiciousDomain(email);
    if (bad) out.warnings[r.id] = 'Did you mean a different domain? "' + bad + '" is a common typo — check before sending.';
    if (r.action === 'Witness' && !r.witnessFor) {
      out.blocking[r.id] = 'Select which signer this witness is assigned to.';
      out.count++;
      return;
    }
    if (r.accessCode && r.accessCode.trim().length > 0 && r.accessCode.trim().length < 6) {
      out.warnings[r.id] = 'Access code should be at least 6 characters.';
    }
  });
  return out;
}

/* True when step 1 has everything it needs. */
function dsStep1Problem() {
  const d = dsState.wizardData;
  if (!d.documents || !d.documents.length) return 'Attach at least one document.';
  if (!(d.subject || '').trim()) return 'An email subject is required.';
  if ((d.subject || '').length > DS_SUBJECT_MAX) return 'The subject is over ' + DS_SUBJECT_MAX + ' characters.';
  return null;
}

function dsWizardField(key, value) {
  dsState.wizardData[key] = value;
  const id = key === 'subject' ? 'dsSubjectCount' : 'dsMessageCount';
  const el = document.getElementById(id);
  const max = key === 'subject' ? DS_SUBJECT_MAX : DS_MESSAGE_MAX;
  const st = regionState('root');
  if (el) st[id] = { text: value.length + ' / ' + max, over: value.length > max };
  const next = document.getElementById('dsBtnNextRecipients');
  if (next && key === 'subject') st.dsBtnNextRecipients = !!dsStep1Problem();
  draw();
}
/* Pieces of a screen the page changed in place after drawing it (a counter, a
   button's disabled flag, a drop zone's highlight): what was drawn, unless the
   screen's state says otherwise. */
function dsRootFlag(k, v) { regionState('root')[k] = v; draw(); }
function DsLiveDiv({ className, flag, children, ...rest }) {
  return <Live>{() => <div className={cx(className, regionState('root')[flag] && flag)} {...rest}>{children}</div>}</Live>;
}
function DsCount({ id, children }) {
  return <Live>{() => { const c = regionState('root')[id]; return c
    ? <span className={cx('ds-wiz-count', c.over && 'over')} id={id}>{c.text}</span>
    : <span className="ds-wiz-count" id={id}>{children}</span>; }}</Live>;
}
function DsLiveBtn({ id, disabled, children, ...rest }) {
  return <Live>{() => { const v = regionState('root')[id]; return <button id={id} disabled={v != null ? v : disabled} {...rest}>{children}</button>; }}</Live>;
}


/* ---------- Sample documents: shown only during a walkthrough ----------
   The three sample buttons are training scaffolding, not product. Docusign's own
   upload zone offers a file picker and nothing else, so that is all this shows
   unless a lesson is actively running.

   They cannot simply be deleted: #dsAttachPurchaseAgreement is one of the
   thirteen frozen walkthrough selectors, and Lesson 2 points at that exact
   button to teach attaching a document (marking ds_c1_2). A hidden element is
   also useless to a walkthrough, which measures its target to draw a highlight.
   So the buttons live in the DOM permanently and are revealed by CSS.

   The condition is only walkActive(), and the ordering is safe: simWalkStart()
   sets the walk state before it calls a step's setup(), and setup() is what
   navigates here — so the flag is already true by the time this renders.

   Deliberate consequence: a trainee who dismisses the walkthrough mid-lesson
   sees only the file picker. That is fine. Attaching their own file marks
   ds_c1_2 exactly the same way, and the walkthrough can be replayed from the
   lesson card. Showing the scaffolding to everyone who had not yet finished
   Lesson 2 was the wrong trade — it meant a first-time visitor exploring the
   product saw course furniture. */
function dsShowSampleDocs() {
  try {
    return !!(SimEngine.walkActive && SimEngine.walkActive());
  } catch (e) {
    /* Engine not ready yet — treat as "not in a lesson". */
    return false;
  }
}

/* Attaching a document attaches a document.

   It used to do considerably more: it rewrote the subject with a hard-coded
   "— 123 Main Street", and injected John Smith, Sarah Johnson and four fields
   into an envelope the visitor had built themselves. Attach a PDF, and two
   strangers appeared on your envelope.

   That cast is lesson scaffolding, and lessons and the product are separate
   things. The prefill now happens only while the course is running — the same
   dsTrainingActive() seam that decides whether an action grades — so a visitor
   exploring the wizard gets exactly what they asked for, and a trainee still
   lands on a workable envelope without typing two recipients by hand first. */
/* ============================================================================
   DOCUMENT LIBRARY
   The wizard used to attach a name and a page count with nothing behind them —
   dsAttachDoc('Purchase_Agreement_123_Main.pdf', 6) invented both, and the
   canvas then drew a placeholder paragraph that said as much. These entries
   resolve that name to a real fictitious document in documents/, so "page 3"
   means a page that exists and can be shown.

   Keyed by the exact file name the three sample buttons already pass, because
   #dsAttachPurchaseAgreement is a frozen walkthrough target (docusign-data.js)
   and those buttons must not change. The library is the source of truth for
   the page count; the argument is kept only for uploads, which have no entry.
   ============================================================================ */
const DS_DOC_LIBRARY = [
  { id: 'purchase-agreement',   name: 'Purchase_Agreement_123_Main.pdf',
    pages: 6, path: 'documents/doc-purchase-agreement.html',
    title: 'Residential Real Estate Purchase Agreement' },
  { id: 'property-disclosure',  name: 'Seller_Property_Disclosure.pdf',
    pages: 3, path: 'documents/doc-property-disclosure.html',
    title: "Seller's Property Disclosure Notice" },
  { id: 'contractor-agreement', name: 'Independent_Contractor_Agreement.pdf',
    pages: 4, path: 'documents/doc-contractor-agreement.html',
    title: 'Independent Contractor Agreement' },
  { id: 'mutual-nda',           name: 'Mutual_Non_Disclosure_Agreement.pdf',
    pages: 2, path: 'documents/doc-nda.html',
    title: 'Mutual Non-Disclosure Agreement (NDA)' }
];

function dsDocFromLibrary(name) {
  return DS_DOC_LIBRARY.find(d => d.name === name) || null;
}

/* How many blank sheets an uploaded file gets. Three is enough to practise
   placing fields across pages. It is deliberately NOT derived from the file
   size: guessing a page count and presenting it as fact would be a small lie,
   and the sheets already say plainly that they are stand-ins. */
const DS_UPLOAD_BLANK_PAGES = 3;

/* Realistic document generator with the same [data-page] structure the library files use,
   so dsPaintCanvasFields() places markers on it seamlessly without knowing the difference.
   Delivered through srcdoc, so still no network call. */
function dsBlankDocHTML(name, pages) {
  const n = Math.max(1, pages || DS_UPLOAD_BLANK_PAGES);
  const cleanName = (name || 'Practice Document')
    .replace(/\.(pdf|docx?|txt|png|jpe?g)$/i, '')
    .replace(/[_-]+/g, ' ')
    .trim() || 'Practice Agreement';

  const isNDA = /nda|non[\s_-]*disclosure|confidential/i.test(cleanName);
  const isContractor = /contractor|consulting|freelance|onboarding|services agreement|service agreement/i.test(cleanName);
  const isRealEstate = /purchase|property|disclosure|lease|rental|listing|mortgage|earnest/i.test(cleanName);

  const sheets = [];
  for (let i = 1; i <= n; i++) {
    const isFirst = i === 1;
    const isLast = i === n;

    let bodyContent = '';
    if (isNDA) {
      if (isFirst && isLast) {
        bodyContent = `
          <h2 class="sec">1. Parties &amp; Transaction Purpose</h2>
          <div class="row">
            <div class="f"><label>Disclosing Party</label><div class="v big">Lone Star Realty LLC</div></div>
            <div class="f"><label>Receiving Party</label><div class="v big">Recipient Signer</div></div>
          </div>
          <p class="clause">The parties wish to explore a confidential business collaboration and transaction. In connection therewith, each party may disclose to the other certain proprietary and confidential information (&ldquo;Permitted Purpose&rdquo;).</p>
          <h2 class="sec">2. Definition of Confidential Information</h2>
          <p class="clause">&ldquo;Confidential Information&rdquo; means all non-public information, technical data, trade secrets, customer lists, financial models, pricing schedules, transaction terms, and Non-Public Personal Information (NPI) disclosed by either party.</p>
          <h2 class="sec">3. Non-Disclosure Obligations &amp; Standard of Care</h2>
          <p class="clause">The Receiving Party covenants: (a) to hold all Confidential Information in strict confidence; (b) to protect it with the same standard of care used to protect its own confidential assets, but not less than reasonable care; and (c) not to use or disclose such information except solely for evaluating the prospective transaction.</p>
          <h2 class="sec">4. Term &amp; Survival</h2>
          <p class="clause">The confidentiality obligations under this Agreement shall survive and remain binding for a period of two (2) years from the Effective Date. This Agreement is governed by the laws of the State of Texas, Travis County venue.</p>
          <h2 class="sec">5. Execution &amp; Authorized Signatures</h2>
          <div class="sigrow">
            <div class="sig">
              <div class="line"></div>
              <label>Authorized Signature &mdash; Recipient</label>
            </div>
            <div class="sig">
              <div class="line"></div>
              <label>Date Signed</label>
            </div>
          </div>
          <div class="sigrow" style="margin-top:12px;">
            <div class="sig">
              <div class="line">/s/ Lone Star Legal Operations</div>
              <label>Disclosing Party &mdash; Lone Star Realty LLC</label>
            </div>
            <div class="sig">
              <div class="line">2026-09-10</div>
              <label>Date Signed</label>
            </div>
          </div>`;
      } else if (isFirst) {
        bodyContent = `
          <h2 class="sec">1. Parties &amp; Purpose</h2>
          <div class="row">
            <div class="f"><label>Disclosing Party</label><div class="v big">Lone Star Realty LLC</div></div>
            <div class="f"><label>Receiving Party</label><div class="v big">Recipient Signer</div></div>
          </div>
          <p class="clause">The parties wish to evaluate a potential business relationship or transaction (&ldquo;Permitted Purpose&rdquo;). In connection therewith, Disclosing Party may share proprietary and confidential business assets with Receiving Party.</p>
          <h2 class="sec">2. Definition of Confidential Information</h2>
          <p class="clause">&ldquo;Confidential Information&rdquo; means all non-public operational data, customer lists, marketing materials, financial data, and Non-Public Personal Information (NPI) disclosed directly or indirectly by Disclosing Party.</p>
          <h2 class="sec">3. Non-Disclosure &amp; Non-Use Covenants</h2>
          <p class="clause">Receiving Party shall: (a) maintain all Confidential Information in strict confidence; (b) not disclose it to any third party without prior written consent; and (c) use it solely for the Permitted Purpose.</p>
          <div class="initials">
            <div class="ibox"><div class="slot"></div><label>Disclosing Party Initials</label></div>
            <div class="ibox"><div class="slot"></div><label>Receiving Party Initials</label></div>
          </div>`;
      } else if (isLast) {
        bodyContent = `
          <h2 class="sec">4. Exclusions &amp; Compelled Disclosure</h2>
          <p class="clause">Confidential Information excludes information that is publicly known, previously known without breach, or independently developed without reliance on Disclosing Party assets.</p>
          <h2 class="sec">5. Term, Governing Law &amp; Injunction</h2>
          <p class="clause">This Agreement shall remain in force for two (2) years from the Effective Date. Governed by the laws of the State of Texas with venue in Travis County. Breach may cause irreparable harm entitling Disclosing Party to seek injunctive relief.</p>
          <h2 class="sec">6. Execution &amp; Signatures</h2>
          <div class="sigrow">
            <div class="sig">
              <div class="line"></div>
              <label>Authorized Signature &mdash; Recipient</label>
            </div>
            <div class="sig">
              <div class="line"></div>
              <label>Date Signed</label>
            </div>
          </div>
          <div class="sigrow" style="margin-top:12px;">
            <div class="sig">
              <div class="line">/s/ Lone Star Legal Operations</div>
              <label>Authorized Representative &mdash; Disclosing Party</label>
            </div>
            <div class="sig">
              <div class="line">2026-09-10</div>
              <label>Date Signed</label>
            </div>
          </div>`;
      } else {
        bodyContent = `
          <h2 class="sec">3. Standard of Care &amp; Security Controls</h2>
          <p class="clause">Receiving Party shall protect Disclosing Party&rsquo;s Confidential Information with the same degree of care it accords its own sensitive materials, but in no event less than reasonable care. Access is restricted strictly to authorized personnel.</p>
          <h2 class="sec">4. Return or Destruction of Materials</h2>
          <p class="clause">Upon written demand, Receiving Party shall immediately return or destroy all physical, electronic, and derivative copies of Confidential Information and furnish written certification of destruction.</p>
          <div class="initials">
            <div class="ibox"><div class="slot"></div><label>Disclosing Party Initials</label></div>
            <div class="ibox"><div class="slot"></div><label>Receiving Party Initials</label></div>
          </div>`;
      }
    } else if (isContractor) {
      if (isFirst && isLast) {
        bodyContent = `
          <h2 class="sec">1. Parties &amp; Engagement Scope</h2>
          <div class="row">
            <div class="f"><label>Client / Brokerage</label><div class="v big">Lone Star Realty LLC</div></div>
            <div class="f"><label>Contractor</label><div class="v big">Independent Contractor</div></div>
          </div>
          <p class="clause">Client hereby engages Contractor, and Contractor agrees to perform virtual transaction coordination, document compliance review, and transaction management services as directed by Client.</p>
          <h2 class="sec">2. Compensation &amp; Term</h2>
          <div class="row">
            <div class="f"><label>Hourly Rate</label><div class="v big">$32.00 / hr</div></div>
            <div class="f"><label>Payment Cycle</label><div class="v">Semi-monthly (1st &amp; 16th)</div></div>
            <div class="f"><label>Notice Period</label><div class="v">14 days written notice</div></div>
          </div>
          <p class="clause">Client shall remit payment within ten (10) days of verified invoice receipt. Contractor is solely responsible for all federal, state, and local self-employment taxes (Form 1099-NEC).</p>
          <h2 class="sec">3. Confidentiality &amp; Non-Public Information (NPI)</h2>
          <p class="clause">Contractor will receive access to client records containing Non-Public Personal Information (NPI). Contractor covenants to safeguard all records, access systems only through issued credentials, and maintain strict confidentiality.</p>
          <h2 class="sec">4. Independent Contractor Status &amp; Execution</h2>
          <p class="clause">Nothing in this Agreement creates an employment, agency, or partnership relationship. Contractor supplies own equipment and determines means of performance.</p>
          <div class="sigrow">
            <div class="sig">
              <div class="line"></div>
              <label>Contractor Signature</label>
            </div>
            <div class="sig">
              <div class="line"></div>
              <label>Date Signed</label>
            </div>
          </div>
          <div class="sigrow" style="margin-top:12px;">
            <div class="sig">
              <div class="line">/s/ Alex Rivera</div>
              <label>Client Representative &mdash; Lone Star Realty</label>
            </div>
            <div class="sig">
              <div class="line">2026-09-10</div>
              <label>Date Signed</label>
            </div>
          </div>`;
      } else if (isFirst) {
        bodyContent = `
          <h2 class="sec">1. Parties &amp; Engagement Scope</h2>
          <div class="row">
            <div class="f"><label>Client / Brokerage</label><div class="v big">Lone Star Realty LLC</div></div>
            <div class="f"><label>Contractor</label><div class="v big">Independent Contractor</div></div>
          </div>
          <p class="clause">Client engages Contractor to provide specialized transaction coordination, document compliance review, and administrative support services.</p>
          <h2 class="sec">2. Term &amp; Compensation</h2>
          <div class="row">
            <div class="f"><label>Hourly Rate</label><div class="v big">$32.00 / hr</div></div>
            <div class="f"><label>Estimated Hours</label><div class="v">20 &ndash; 30 hrs / week</div></div>
            <div class="f"><label>Invoicing</label><div class="v">Semi-monthly</div></div>
          </div>
          <p class="clause">Client shall remit compensation within ten (10) days of verified invoice delivery. Contractor is responsible for all self-employment tax liabilities.</p>
          <div class="initials">
            <div class="ibox"><div class="slot"></div><label>Client Initials</label></div>
            <div class="ibox"><div class="slot"></div><label>Contractor Initials</label></div>
          </div>`;
      } else if (isLast) {
        bodyContent = `
          <h2 class="sec">6. Independent Contractor Status</h2>
          <p class="clause">Contractor operates strictly as an independent contractor. Neither party has authority to bind the other in any contract or representation beyond the express terms herein.</p>
          <h2 class="sec">7. Governing Law &amp; Entire Agreement</h2>
          <p class="clause">This Agreement constitutes the entire agreement between the parties and is governed by the laws of the State of Texas, Travis County venue.</p>
          <h2 class="sec">8. Execution &amp; Signatures</h2>
          <div class="sigrow">
            <div class="sig">
              <div class="line"></div>
              <label>Contractor Signature</label>
            </div>
            <div class="sig">
              <div class="line"></div>
              <label>Date Signed</label>
            </div>
          </div>
          <div class="sigrow" style="margin-top:12px;">
            <div class="sig">
              <div class="line">/s/ Alex Rivera</div>
              <label>Client Representative &mdash; Lone Star Realty</label>
            </div>
            <div class="sig">
              <div class="line">2026-09-10</div>
              <label>Date Signed</label>
            </div>
          </div>`;
      } else {
        bodyContent = `
          <h2 class="sec">3. Scope of Services &amp; Standards</h2>
          <p class="clause">Contractor shall prepare and transmit DocuSign envelopes, track signing progress, send timely reminders, and maintain file compliance in accordance with industry best practices.</p>
          <h2 class="sec">4. Confidentiality &amp; NPI Safeguards</h2>
          <p class="clause">Contractor agrees to hold all client records, financial figures, and non-public personal information in strict confidence and prevent any unauthorized third-party disclosure.</p>
          <div class="initials">
            <div class="ibox"><div class="slot"></div><label>Client Initials</label></div>
            <div class="ibox"><div class="slot"></div><label>Contractor Initials</label></div>
          </div>`;
      }
    } else if (isRealEstate) {
      if (isFirst && isLast) {
        bodyContent = `
          <h2 class="sec">1. Parties &amp; Property Identification</h2>
          <div class="row">
            <div class="f"><label>Buyer</label><div class="v big">Buyer Signer</div></div>
            <div class="f"><label>Seller</label><div class="v big">Seller Signer</div></div>
          </div>
          <p class="clause">Buyer agrees to purchase and Seller agrees to convey the real property referenced in this transaction, together with all improvements, fixtures, and appurtenances.</p>
          <h2 class="sec">2. Financial Consideration &amp; Escrow Deposit</h2>
          <p class="clause">Earnest money deposit shall be deposited with the designated Title and Escrow Agent within three (3) business days of mutual execution. Closing shall occur on or before the specified closing date.</p>
          <h2 class="sec">3. Title, Survey &amp; Property Condition</h2>
          <p class="clause">Seller shall furnish to Buyer an owner policy of title insurance. Buyer reserves standard inspection and feasibility review rights as specified in contractual addenda.</p>
          <h2 class="sec">4. Execution &amp; Signatures</h2>
          <div class="sigrow">
            <div class="sig">
              <div class="line"></div>
              <label>Buyer Signature</label>
            </div>
            <div class="sig">
              <div class="line"></div>
              <label>Date Signed</label>
            </div>
          </div>
          <div class="sigrow" style="margin-top:12px;">
            <div class="sig">
              <div class="line"></div>
              <label>Seller Signature</label>
            </div>
            <div class="sig">
              <div class="line"></div>
              <label>Date Signed</label>
            </div>
          </div>`;
      } else if (isFirst) {
        bodyContent = `
          <h2 class="sec">1. Parties &amp; Property Identification</h2>
          <div class="row">
            <div class="f"><label>Buyer</label><div class="v big">Buyer Signer</div></div>
            <div class="f"><label>Seller</label><div class="v big">Seller Signer</div></div>
          </div>
          <p class="clause">Buyer agrees to purchase and Seller agrees to convey the real property described herein, together with all rights, privileges, and appurtenances belonging thereto.</p>
          <h2 class="sec">2. Purchase Price &amp; Earnest Money</h2>
          <p class="clause">The agreed purchase consideration shall be paid at closing through escrow. Earnest money deposit shall be tendered to the Title Company within three (3) business days.</p>
          <div class="initials">
            <div class="ibox"><div class="slot"></div><label>Buyer Initials</label></div>
            <div class="ibox"><div class="slot"></div><label>Seller Initials</label></div>
          </div>`;
      } else if (isLast) {
        bodyContent = `
          <h2 class="sec">5. Prorations, Closing &amp; Possession</h2>
          <p class="clause">Taxes, HOA assessments, and rents shall be prorated as of the Closing Date. Possession shall be delivered to Buyer upon closing and funding.</p>
          <h2 class="sec">6. Execution &amp; Signatures</h2>
          <div class="sigrow">
            <div class="sig">
              <div class="line"></div>
              <label>Buyer Signature</label>
            </div>
            <div class="sig">
              <div class="line"></div>
              <label>Date Signed</label>
            </div>
          </div>
          <div class="sigrow" style="margin-top:12px;">
            <div class="sig">
              <div class="line"></div>
              <label>Seller Signature</label>
            </div>
            <div class="sig">
              <div class="line"></div>
              <label>Date Signed</label>
            </div>
          </div>`;
      } else {
        bodyContent = `
          <h2 class="sec">3. Inspection, Title &amp; Survey</h2>
          <p class="clause">Buyer shall have the agreed inspection period to conduct non-destructive inspections. Seller shall cure title objections within the statutory cure period.</p>
          <h2 class="sec">4. Representations &amp; Disclosures</h2>
          <p class="clause">Seller covenants that all statutory property disclosures, environmental notices, and HOA documentation have been accurately provided to Buyer.</p>
          <div class="initials">
            <div class="ibox"><div class="slot"></div><label>Buyer Initials</label></div>
            <div class="ibox"><div class="slot"></div><label>Seller Initials</label></div>
          </div>`;
      }
    } else {
      if (isFirst && isLast) {
        bodyContent = `
          <h2 class="sec">1. Parties &amp; Purpose</h2>
          <div class="row">
            <div class="f"><label>Primary Party</label><div class="v big">Designated Signer</div></div>
            <div class="f"><label>Company / Organization</label><div class="v big">Lone Star Realty Operations</div></div>
          </div>
          <p class="clause">This Agreement sets forth the mutual terms, covenants, and understandings regarding <b>${esc(cleanName)}</b>.</p>
          <h2 class="sec">2. Terms, Conditions &amp; Covenants</h2>
          <p class="clause">Each party covenants to perform its contractual obligations in good faith, in accordance with applicable professional standards and legal requirements.</p>
          <h2 class="sec">3. Confidentiality &amp; Governing Law</h2>
          <p class="clause">All non-public transaction data shall remain confidential. This Agreement is governed by the laws of the State of Texas with venue in Travis County.</p>
          <h2 class="sec">4. Execution &amp; Signatures</h2>
          <div class="sigrow">
            <div class="sig">
              <div class="line"></div>
              <label>Authorized Signature</label>
            </div>
            <div class="sig">
              <div class="line"></div>
              <label>Date Signed</label>
            </div>
          </div>
          <div class="sigrow" style="margin-top:12px;">
            <div class="sig">
              <div class="line">/s/ Operations Director</div>
              <label>Company Representative</label>
            </div>
            <div class="sig">
              <div class="line">2026-09-10</div>
              <label>Date Signed</label>
            </div>
          </div>`;
      } else if (isFirst) {
        bodyContent = `
          <h2 class="sec">1. Parties &amp; Subject Matter</h2>
          <p class="clause">This document establishes the binding terms and conditions between the parties regarding <b>${esc(cleanName)}</b>.</p>
          <h2 class="sec">2. Primary Obligations</h2>
          <p class="clause">Both parties covenant to perform their respective responsibilities in strict accordance with the terms, exhibits, and schedules specified herein.</p>
          <div class="initials">
            <div class="ibox"><div class="slot"></div><label>Initial</label></div>
            <div class="ibox"><div class="slot"></div><label>Initial</label></div>
          </div>`;
      } else if (isLast) {
        bodyContent = `
          <h2 class="sec">General Provisions &amp; Governing Law</h2>
          <p class="clause">This Agreement is governed by the laws of the State of Texas. Electronic signatures transmitted via DocuSign shall be deemed original and legally binding.</p>
          <h2 class="sec">Execution &amp; Signatures</h2>
          <div class="sigrow">
            <div class="sig">
              <div class="line"></div>
              <label>Authorized Signature</label>
            </div>
            <div class="sig">
              <div class="line"></div>
              <label>Date Signed</label>
            </div>
          </div>`;
      } else {
        bodyContent = `
          <h2 class="sec">Additional Terms &amp; Provisions</h2>
          <p class="clause">The parties further covenant to adhere to all operating conditions, warranties, and compliance requirements set forth in <b>${esc(cleanName)}</b>.</p>
          <div class="initials">
            <div class="ibox"><div class="slot"></div><label>Initial</label></div>
            <div class="ibox"><div class="slot"></div><label>Initial</label></div>
          </div>`;
      }
    }

    const sheetHTML = `
      <div class="paper" data-page="${i}">
        <div class="ds-envstamp" aria-hidden="true"><span>Docusign Envelope ID: ${dsEnvelopeGuid('ENV-TMPL-' + i)}</span></div>
        ${isFirst ? `
          <div class="letterhead">
            <div>
              <h1>${esc(cleanName)}</h1>
              <div class="sub">Standard Training Template &middot; DocuSign eSignature Package</div>
            </div>
            <div class="ref"><b>Ref: #${esc(cleanName.substring(0, 3).toUpperCase())}-2026-09</b>Date: September 10, 2026</div>
          </div>` : `
          <div class="contd">${esc(cleanName)} &middot; continued</div>`}
        ${bodyContent}
        <div class="foot">Generated for SkillCloud Academy DocuSign Training &middot; Practice Document</div>
        <div class="pagenum">Page ${i} of ${n}</div>
      </div>`;
    sheets.push(sheetHTML);
  }

  return '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + esc(cleanName) + '</title>' +
    '<link rel="stylesheet" href="documents/doc.css">' +
    '<style>' +
      'body{padding:24px 20px;background:#f3f4f6;}' +
      '.paper{position:relative;margin-bottom:26px;box-shadow:0 8px 24px rgba(0,0,0,0.12);}' +
      '.sigrow{display:flex;gap:30px;margin-top:20px;}' +
      '.sig{flex:1;}' +
      '.sig .line{border-bottom:1px solid #24262b;height:32px;font-style:italic;font-family:\'Brush Script MT\',cursive,serif;font-size:18px;color:#1e3a8a;padding-top:4px;}' +
      '.sig label{display:block;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,sans-serif;font-size:10px;text-transform:uppercase;letter-spacing:.4px;color:#6e727c;margin-top:6px;}' +
    '</style></head><body>' +
    sheets.join('') +
    '</body></html>';
}

/* ---------- Sample document picker ----------
   The inline sample buttons above stay exactly where they are, shown only while
   a walkthrough runs: #dsAttachPurchaseAgreement is a frozen walkthrough target
   and moving it into a dialog that starts closed would hide it mid-lesson. This
   picker is an addition beside them, always reachable, so someone exploring
   outside a lesson can still get a real document into an envelope.

   Preview matters more than it looks: a coordinator reads the contract before
   deciding where a signature belongs, and until now the only way to attach one
   was blind. */
function dsOpenSampleDocsModal() {
  closeLayer('dsSampleDocsWrap');

  openLayer('dsSampleDocsWrap', <DsSampleDocsWrap><div className="ds-modal-card">
      <div className="ds-modal-head">
        <div>
          <h3 className="ds-adopt-head-wrap">{dsIcon('file')} Sample documents</h3>
          <div className="ds-audit-actor">Practice contracts you can attach without a file of your own. Open one to read it first.</div>
        </div>
        {' '}
        <button type="button" className="ds-btn ds-cert-close-btn" onClick={() => closeLayer('dsSampleDocsWrap')}>{dsIcon('x', 13)}</button>
      </div>
      <div className="ds-modal-body">
        <ul className="ds-sampledoc-list">
          {DS_DOC_LIBRARY.map((d, idx) => <li className="ds-sampledoc">
              <div className="ds-sampledoc-info"><b>{d.title}</b> <span>{d.name} · {d.pages} page{d.pages === 1 ? '' : 's'}</span></div>
              <div className="ds-sampledoc-actions">
                <button type="button" className="ds-btn" onClick={() => dsPreviewSampleDoc(d.id)}>{dsIcon('eye', 14)} Preview</button>
                {' '}
                <button type="button" className="ds-btn primary" {...(idx === 0 ? { id: "dsAttachSampleDocBtn" } : {})} onClick={() => dsAttachSampleDoc(d.id)}>{dsIcon('plus', 14)} Attach</button>
              </div>
            </li>)}
        </ul>
      </div>
    </div></DsSampleDocsWrap>);
}
/* (hidden in place while a preview is open, see dsPreviewSampleDoc) */
/* the page added this one with addEventListener */
const dsSampleBackdrop = listen('click', (e) => { if (e.target === e.currentTarget) closeLayer('dsSampleDocsWrap'); });
function DsSampleDocsWrap({ children }) {
  return <Live>{() => <div id="dsSampleDocsWrap" className="ds-modal-backdrop" style={layerState('dsSampleDocsWrap').hidden ? { display: 'none' } : undefined} ref={dsSampleBackdrop}>{children}</div>}</Live>;
}

function dsPreviewSampleDoc(id) {
  const d = DS_DOC_LIBRARY.find(x => x.id === id);
  if (!d) return;
  /* The viewer frame may still hold an envelope document; clear the marker so
     dsViewLibraryDoc does not mistake this for the same file already loaded. */
  simDocFrame({ dsDoc: null });

  /* This picker sits at z-index 20000 and the shared viewer tops out at 400, so
     leaving the picker up would cover the very document Preview just opened.
     Hiding it is better than closing it: you keep your place in the list, and
     it comes back by itself when the viewer closes. Watching the class rather
     than wrapping simCloseDoc keeps the shared engine untouched. */
  if (hasLayer('dsSampleDocsWrap')) {
    const st = layerState('dsSampleDocsWrap');
    st.hidden = true;
    draw();
    simOnDocClose(() => { st.hidden = false; draw(); });
  }

  SimEngine.viewDoc(d.path, d.title);
}

function dsAttachSampleDoc(id) {
  const d = DS_DOC_LIBRARY.find(x => x.id === id);
  if (!d) return;
  closeLayer('dsSampleDocsWrap');
  dsAttachDoc(d.name, d.pages);
  simToast(d.title + ' attached to this envelope.', { tone: 'good' });
}

function dsAttachDoc(name, pages) {
  dsMark('ds_c1_2');

  if (!dsState.wizardData.documents.some(d => d.name === name)) {
    const lib = dsDocFromLibrary(name);
    /* A library document carries its id, path and real page count. An uploaded
       file has none of that, so it keeps the old shape and the caller's count. */
    dsState.wizardData.documents.push(lib
      ? { name: lib.name, pages: lib.pages, docId: lib.id, path: lib.path, title: lib.title }
      : { name: name, pages: pages });
  }

  /* Defaulting the subject to the document name is real Docusign behaviour, so
     it stays — but it is the document's name, not an address from a lesson. */
  if (!(dsState.wizardData.subject || '').trim()) {
    dsState.wizardData.subject =
      ('Please Docusign: ' + name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ')).slice(0, DS_SUBJECT_MAX);
  }

  if (dsTrainingActive()) dsSeedLessonEnvelope();
  dsRenderRoot();
}

/* The worked example the course builds on: a buyer, a seller, and the four
   fields a purchase agreement needs. Only ever called from inside a lesson, and
   only when the envelope is still empty — it must never overwrite work in
   progress. */
function dsSeedLessonEnvelope() {
  const recs = dsState.wizardData.recipients || [];
  const untouched = !recs.length || (recs.length === 1 && !(recs[0].name || '').trim() && !(recs[0].email || '').trim());
  if (!untouched) return;

  dsState.wizardData.recipients = [
    { id: 'wr1', name: 'John Smith', email: 'john.smith@gmail.com', role: 'Buyer', action: 'Needs to Sign', order: 1 },
    { id: 'wr2', name: 'Sarah Johnson', email: 'sarah.j@realty.com', role: 'Seller', action: 'Needs to Sign', order: 2 }
  ];
  /* Signatures belong on the execution page, which is the last one — derived
     from the document actually attached rather than hard-coded, because this
     runs for whichever sample the lesson picked.

     page/x/y/value are not decoration. This was the one field-creation path
     that still emitted the old shape, and since fields are drawn on the
     document rather than listed, four fields without coordinates would have
     stacked on the same spot on page 1. */
  const docs = dsState.wizardData.documents || [];
  const lastPage = (docs[0] && docs[0].pages) || 1;
  const seedField = (id, type, recipId, label, col, row) => ({
    id: id, type: type, recipientId: recipId, page: lastPage,
    x: col, y: Math.min(88, 62 + row * 9),
    label: label, required: true, value: null,
    validation: 'None (standard text)'
  });

  dsState.wizardData.fields = [
    seedField('wf1', 'Signature',   'wr1', 'John Smith Signature',      16, 0),
    seedField('wf2', 'Date Signed', 'wr1', 'John Smith Date Signed',    47, 0),
    seedField('wf3', 'Signature',   'wr2', 'Sarah Johnson Signature',   16, 1),
    seedField('wf4', 'Date Signed', 'wr2', 'Sarah Johnson Date Signed', 47, 1)
  ];
}

/* ---------- File attachment ----------
   Two kinds of document can end up on an envelope, and they are deliberately
   different.

   A sample document is one of the three from the file cabinet. It has a real
   page count because the simulator knows what is in it, and opening it renders
   actual contract text.

   An uploaded document is whatever the visitor picked from their own machine.
   The picker is real — the browser genuinely reads the file — but nothing is
   stored, nothing is parsed and nothing leaves the tab: all the simulator keeps
   is the name and the size the operating system reported. There is deliberately
   NO page count, because counting pages would mean parsing the PDF, and the old
   code guessed it from the byte size (a 2 MB file claimed forty pages). An
   invented number is worse than no number.

   Everything here lives in dsState.wizardData, which is memory. Reload and the
   attachment is gone, which is exactly the intended behaviour. */

/* Bytes -> the same short form a file manager shows. */
function dsFileSize(bytes) {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

/* One line of metadata per attached document: pages when we genuinely know
   them, the real file size when we do not. Never a guess. */
function dsDocMeta(doc) {
  if (doc.uploaded) return dsFileSize(doc.size);
  return doc.pages + ' page' + (doc.pages === 1 ? '' : 's');
}

/* Shared by the file picker and the drop zone — these were two near-identical
   copies, which is how they drifted apart in the first place. */
function dsHandleFiles(files, how) {
  if (!files || !files.length) return;
  let added = 0;
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    if (dsState.wizardData.documents.some(d => d.name === f.name)) continue;
    dsState.wizardData.documents.push({
      name: f.name,
      size: f.size,
      uploaded: true,
      /* Blank stand-in sheets. The file is never read — nothing here claims to
         be its contents — but giving it pages means the placement gesture works
         on your own document instead of dead-ending at step 3. */
      pages: DS_UPLOAD_BLANK_PAGES
    });
    added++;
    if (!dsState.wizardData.subject || !dsState.wizardData.subject.trim()) {
      dsState.wizardData.subject =
        ('Please Docusign: ' + f.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ')).slice(0, DS_SUBJECT_MAX);
    }
  }
  if (!added) { simToast('That document is already attached.'); return; }
  dsMark('ds_c1_2');
  simToast(added + ' file' + (added === 1 ? '' : 's') + ' attached' + (how ? ' by ' + how : '') + '.', { tone: 'good' });
  dsRenderRoot();
}

function dsHandleFileUpload(e) {
  dsHandleFiles(e.target.files, null);
  /* Clearing the input matters: without it, picking the same file twice in a
     row fires no change event and the second attempt looks broken. */
  e.target.value = '';
}
function dsHandleFileDrop(e) {
  dsHandleFiles(e.dataTransfer ? e.dataTransfer.files : null, 'drag and drop');
}

/* Removing the last document leaves an envelope with nothing to sign, which is
   a state the wizard should not let anyone reach by accident. */
function dsRemoveDoc(name) {
  const docs = dsState.wizardData.documents || [];
  if (docs.length === 1) {
    dsConfirm({
      title: 'Remove the only document?',
      body: 'This envelope has nothing else attached. You will not be able to continue past step 1 until you add another document.',
      danger: true,
      confirmLabel: 'Remove it',
      onConfirm: () => dsRemoveDocNow(name)
    });
    return;
  }
  dsRemoveDocNow(name);
}

function dsRemoveDocNow(name) {
  dsState.wizardData.documents = (dsState.wizardData.documents || []).filter(d => d.name !== name);
  dsRenderRoot();
}

function dsToggleRecipAdv(id) {
  const r = (dsState.wizardData.recipients || []).find(x => x.id === id);
  if (!r) return;
  r.advOpen = !r.advOpen;
  dsRenderRoot();
}

function dsWizardStep2HTML() {
  const recs = dsState.wizardData.recipients;

  /* Validation is computed once for the whole step, so a duplicate address can
     flag both rows involved rather than only the second one. */
  const probs = dsRecipientProblems();

  const ACTIONS = [
    'Needs to Sign',
    'Needs to Sign in Person',
    'Receives a Copy',
    'Needs to View',
    'Specify Recipients',
    'Allow to Edit',
    'Witness'
  ];

  const idvEnabled = !!(dsDemo.settings && dsDemo.settings.idvEnabled);

  const rows = recs.map((r, i) => {
    const err = probs.blocking[r.id];
    const warn = probs.warnings[r.id];
    const isCC = r.action === 'Receives a Copy';
    const isWitness = r.action === 'Witness';
    const otherSigners = recs.filter(x => x.id !== r.id && dsRecipientSigns(x));
    const hasAdvConfig = !!(r.accessCode || r.smsAuth || r.idv || r.privateMessage || (isWitness && r.witnessFor));

    /* Any role already on the recipient is kept as an option even if it is not
       in the canonical list — switching this control from a free-text box to a
       dropdown must not silently drop a value somebody already typed. */
    const roles = DS_RECIPIENT_ROLES.indexOf(r.role) > -1 || !r.role
      ? DS_RECIPIENT_ROLES : [r.role].concat(DS_RECIPIENT_ROLES);

    return <DsWr id={r.id} err={err} warn={warn}>
        <div className="ds-wr-order">
          <label>Order</label>
          {' '}
          <input type="number" min="1" max="10" defaultValue={r.order} title="Recipients with the same number sign in parallel" ref={nativeChange((event) => dsUpdateRecipient(r.id,'order',parseInt(event.currentTarget.value,10)||1))} />
        </div>
        <div className="ds-wr-name">
          <label>Name</label>
          {' '}
          <input type="text" defaultValue={r.name} placeholder="Full name" onInput={(event) => dsUpdateRecipient(r.id,'name',event.currentTarget.value)} />
        </div>
        <div className="ds-wr-email">
          <label>Email</label>
          {' '}
          <input type="email" defaultValue={r.email} placeholder="name@example.com" list="dsContactList" autoComplete="off" onInput={(event) => dsUpdateRecipient(r.id,'email',event.currentTarget.value)} />
        </div>
        <div className="ds-wr-role">
          <label>Role</label>
          {' '}
          <select onChange={(event) => dsUpdateRecipient(r.id,'role',event.currentTarget.value)}>
            <option value="">Select a role…</option>
            {' '}
            {roles.map(role => <option value={role} {...(r.role === role ? { selected: true } : {})}>{role}</option>)}
          </select>
        </div>
        <div className="ds-wr-action">
          <label>Action</label>
          {' '}
          <select onChange={(event) => dsUpdateRecipient(r.id,'action',event.currentTarget.value)}>{ACTIONS.map(a => <option value={a} {...(r.action === a ? { selected: true } : {})}>{a}</option>)}</select>
        </div>
        {' '}
        <button type="button" className="ds-btn sm ds-wr-adv-btn" onClick={() => dsToggleRecipAdv(r.id)} title="Advanced recipient settings">Advanced {r.advOpen ? '▴' : '▾'}{hasAdvConfig ? <span className="ds-adv-dot"></span> : ''}</button>
        {' '}
        <button type="button" className="ds-btn sm danger ds-wr-del" onClick={() => dsRemoveRecipient(r.id)} title="Remove recipient">{dsIcon('x', 12)}</button>
        {' '}
        {r.advOpen ? <div className="ds-wr-adv" id={`dsWrAdv-${r.id}`}>
            <div className="ds-wr-adv-head">
              <b>{dsIcon('lock', 12)} Advanced Recipient Settings</b>
              {' '}
              {isCC ? <span className="ds-recip-subnote">Receives a Copy (CC) recipients do not authenticate or receive private messages.</span> : ''}
            </div>
            {' '}
            {isWitness ? <div className="ds-wr-adv-row">
                <label>Witness For (Signer)</label>
                {' '}
                <select onChange={(event) => dsUpdateRecipient(r.id,'witnessFor',event.currentTarget.value)}>
                  <option value="">Select signer to witness…</option>
                  {' '}
                  {otherSigners.map(os => <option value={os.id} {...(r.witnessFor === os.id ? { selected: true } : {})}>{os.name || os.role || os.id} ({os.email})</option>)}
                </select>
              </div> : ''}
            {' '}
            <div className="ds-wr-adv-grid">
              <div className="ds-wr-adv-col">
                <label>Access Code</label>
                {' '}
                <input type="text" placeholder="Min. 6 characters" defaultValue={r.accessCode || ''} {...(isCC || r.smsAuth ? { disabled: true } : {})} title={r.smsAuth ? 'Access Code and SMS Auth are mutually exclusive' : isCC ? 'Not applicable to CC' : 'Signer must enter this code before viewing document'} onInput={(event) => dsUpdateRecipient(r.id,'accessCode',event.currentTarget.value)} />
                {' '}
                <span className="ds-recip-subnote">Signer enters code before viewing</span>
              </div>
              <div className="ds-wr-adv-col">
                <label>SMS Authentication</label>
                {' '}
                <input type="tel" placeholder="(555) 000-0000" defaultValue={r.smsAuth || ''} {...(isCC || r.accessCode ? { disabled: true } : {})} title={r.accessCode ? 'Access Code and SMS Auth are mutually exclusive' : isCC ? 'Not applicable to CC' : 'One-time passcode sent via SMS'} onInput={(event) => dsUpdateRecipient(r.id,'smsAuth',event.currentTarget.value)} />
                {' '}
                <span className="ds-recip-subnote">One-time passcode sent via SMS</span>
              </div>
              <div className="ds-wr-adv-col">
                <label>ID Verification</label>
                {' '}
                <label className="ds-switch-label">
                  <input type="checkbox" {...(isCC || !idvEnabled ? { disabled: true } : {})} {...(r.idv ? { defaultChecked: true } : {})} onChange={(event) => dsUpdateRecipient(r.id,'idv',event.currentTarget.checked)} />
                  {' '}
                  <span>Require Gov ID / Passport</span>
                </label>
                {' '}
                <span className="ds-recip-subnote">{!idvEnabled ? 'Disabled: Enable in Settings → Identity Verification' : 'Verified by DocuSign IDV'}</span>
              </div>
            </div>
            <div className="ds-wr-adv-row">
              <label>Private Message (Visible only to this recipient)</label>
              {' '}
              <textarea rows="2" maxLength="1000" placeholder="Add a private note for this recipient only..." {...(isCC ? { disabled: true } : {})} onInput={(event) => dsUpdateRecipient(r.id,'privateMessage',event.currentTarget.value)} defaultValue={r.privateMessage || ''} />
            </div>
          </div> : ''}
        {' '}
        <DsWrMsg id={r.id} err={err} warn={warn} />
      </DsWr>;
  });

  /* Address book, offered as a native datalist: no custom dropdown to keep in
     sync with the keyboard, and it works in every browser this ships to. */
  const contactList = <datalist id="dsContactList">{DS_S_CONTACTS.map(c => <option value={c.email}>{c.name + ' — ' + c.company}</option>)}</datalist>;

  return <div className="ds-panel">
      <h4>{'Step 2 — Add Recipients & Signing Order'}</h4>
      <p className="ds-wiz-sub">Specify who needs to sign, who gets a copy (CC), and whether they sign sequentially or all at once.</p>
      <div className="ds-wiz-seq-box">
        {contactList}
        {' '}
        <input type="checkbox" id="chkSeq" {...(dsState.wizardData.useSequentialOrder ? { defaultChecked: true } : {})} onChange={(event) => dsToggleSequential(event.currentTarget.checked)} className="ds-wiz-check" />
        {' '}
        <label htmlFor="chkSeq" className="ds-wiz-checklabel">Set signing order — recipients sign in sequence. Give two recipients the same number and they sign in parallel.</label>
      </div>
      <div className="ds-wiz-recip-wrap">{rows}</div>
      <div className="ds-wiz-add-recip-wrap"><button type="button" className="ds-btn" onClick={() => dsAddRecipient()}>+ Add Recipient</button></div>
      <div className="ds-box-tip">
        {dsIcon('bulb', 14)}
        {' '}
        <b>Tip:</b>
        {' '}
        Setting Buyer to Order 1 and Seller to Order 2 ensures Sarah cannot sign until John signs first — critical for real estate transactions.
      </div>
      <div className="ds-wiz-foot">
        <button type="button" className="ds-btn" onClick={() => dsNextWizardStep(1)}>← Back</button>
        {' '}
        <DsLiveBtn type="button" className="ds-btn primary" id="dsBtnNextFields" disabled={!!probs.count} onClick={() => dsNextWizardStep(3)}>Next: Place Fields →</DsLiveBtn>
        {' '}
        <Live>{() => { const n = regionState('root').recipCount != null ? regionState('root').recipCount : probs.count; return <span className="ds-wiz-block" id="dsRecipBlock">
          {n ? <>{dsIcon('alert', 14)}{n} recipient problem{n === 1 ? '' : 's'} to fix</> : ''}
        </span>; }}</Live>
      </div>
    </div>;
}


/* The roles the account actually uses. Taken from the roles that appear across
   the envelopes and templates rather than invented, so the dropdown offers what
   a real file in this office would need. */
const DS_RECIPIENT_ROLES = [
  'Buyer', 'Seller', 'Agent', 'Listing Agent', 'Broker',
  'Tenant', 'Landlord', 'Lender', 'Escrow Officer', 'Title Officer',
  'Attorney', 'Contractor', 'Vendor', 'Manager', 'Employee',
  'Candidate', 'Counterparty', 'Compliance', 'Witness'
];

function dsUpdateRecipient(id, key, val) {
  const r = dsState.wizardData.recipients.find(x => x.id === id);
  if (!r) return;
  r[key] = val;
  if (key === 'action') dsMark('ds_c2_1');
  /* Re-check without re-rendering. A full re-render on every keystroke would
     destroy the input and throw away the caret, which is why the validation
     messages used to go stale: they were painted once at render time and never
     updated, so a row you had just filled in still showed "Enter a name and an
     email address". */
  dsRevalidateRecipients();
}

/* Repaints only the validation state: each row's colour, its message, and the
   Next button. Touches nothing a person might be typing into. */
function dsRevalidateRecipients() {
  if (dsState.view !== 'new-envelope' || dsState.wizardStep !== 2) return;
  const probs = dsRecipientProblems();

  (dsState.wizardData.recipients || []).forEach(r => {
    const row = document.getElementById('dsWr-' + r.id);
    const msg = document.getElementById('dsWrMsg-' + r.id);
    if (!row || !msg) return;
    const st = regionState('root');
    st.wr = { ...(st.wr || {}), [r.id]: { err: probs.blocking[r.id], warn: probs.warnings[r.id] } };
  });

  const st = regionState('root');
  if (document.getElementById('dsBtnNextFields')) st.dsBtnNextFields = probs.count > 0;
  if (document.getElementById('dsRecipBlock')) st.recipCount = probs.count;
  draw();
}
/* a recipient row and its message, as drawn and then re-checked in place */
function dsWrNow(id, err, warn) {
  const w = (regionState('root').wr || {})[id];
  return w ? w : { err, warn };
}
function DsWr({ id, err, warn, children }) {
  return <Live>{() => { const w = dsWrNow(id, err, warn); return <div className={`ds-wr${w.err ? ' bad' : w.warn ? ' warn' : ''}`} id={`dsWr-${id}`}>{children}</div>; }}</Live>;
}
function DsWrMsg({ id, err, warn }) {
  return <Live>{() => { const w = dsWrNow(id, err, warn); return <p className={`ds-wr-msg${w.err ? ' bad' : w.warn ? ' warn' : ''}`} id={`dsWrMsg-${id}`}>{w.err || w.warn ? <>{dsIcon('alert', 13)}{w.err || w.warn}</> : ''}</p>; }}</Live>;
}

function dsAddRecipient() {
  const recs = dsState.wizardData.recipients;
  const nextOrder = dsState.wizardData.useSequentialOrder ? recs.length + 1 : 1;
  /* Sequential rather than time-based: ids that change between runs make the
     simulator impossible to screenshot and break element lookups mid-session. */
  const newId = 'wr' + (100 + dsRecipSeq++);
  recs.push({
    id: newId,
    name: '',
    email: '',
    role: '',
    action: 'Needs to Sign',
    order: nextOrder
  });
  dsRenderRoot();
}

function dsRemoveRecipient(id) {
  const recs = dsState.wizardData.recipients;
  if (recs.length <= 1) {
    simToast('An envelope must have at least one recipient.');
    return;
  }
  dsState.wizardData.recipients = recs.filter(r => r.id !== id);
  // Re-index orders if sequential
  if (dsState.wizardData.useSequentialOrder) {
    dsState.wizardData.recipients.forEach((r, i) => r.order = i + 1);
  }
  dsRenderRoot();
}

function dsToggleSequential(val) {
  if (!dsState.wizardData) dsResetWizard();
  dsState.wizardData.useSequentialOrder = !!val;
  const recs = dsState.wizardData.recipients || [];
  if (!val) {
    recs.forEach(r => r.order = 1); // parallel
  } else {
    recs.forEach((r, i) => r.order = i + 1);
  }
  /* B-2 fix: marks only the one matching the action taken */
  if (val) dsMark('ds_c2_2');   /* enabled sequential */
  else     dsMark('ds_c2_3');   /* configured parallel (all same order) */
  dsRenderRoot();
}

/* ============================================================================
   STEP 3 — PLACE AND ASSIGN FIELDS
   ============================================================================ */

const DS_FIELD_TYPES = [
  { type: 'Signature',     icon: 'pen',         signing: true },
  { type: 'Initial',       icon: 'edit',        signing: true },
  { type: 'Date Signed',   icon: 'calendar' },
  { type: 'Name',          icon: 'user' },
  { type: 'Email Address', icon: 'mail' },
  { type: 'Company',       icon: 'building' },
  { type: 'Title',         icon: 'briefcase' },
  { type: 'Text',          icon: 'type' },
  { type: 'Checkbox',      icon: 'checkSquare' },
  { type: 'Dropdown',      icon: 'caret' },
  { type: 'Radio',         icon: 'checkCircle' },
  { type: 'Note',          icon: 'fileText' },
  { type: 'Attachment',    icon: 'download' }
];
const DS_SIGNING_TYPES = DS_FIELD_TYPES.filter(f => f.signing).map(f => f.type);

/* Recipients who are expected to fill something in. A CC cannot complete a
   field, so assigning one to them is an error the audit reports. */
function dsRecipientSigns(r) {
  return r.action === 'Needs to Sign' || r.action === 'Needs to Sign in Person' || r.action === 'Witness';
}

/* Colour index per recipient, by position. Docusign colour-codes fields by
   signer; deriving it from the index means it works for any number of
   recipients instead of assuming exactly a buyer and a seller. */
function dsRecipColor(recipId) {
  const recs = dsState.wizardData.recipients || [];
  const i = recs.findIndex(r => r.id === recipId);
  return 'c' + ((i < 0 ? 0 : i) % 6);
}

/* ============================================================================
   STEP 3 CANVAS — the document itself, not a description of it

   This page used to be a letterhead, a generated sentence about the recipients,
   and a clause that literally read "the document a recipient will see here".
   Fields were listed underneath, so nothing was ever placed anywhere: a field
   had a recipient and a label but no position, and the trainee never learned
   the gesture the real product is built around.

   A document with a DS_DOC_LIBRARY entry is now loaded into an iframe by src —
   the same zero-network mechanism the viewer uses — and markers are injected
   onto its pages at each field's stored percentage coordinates. Documents with
   no library entry (an upload, or nothing attached) keep a placeholder, because
   there is no body to place anything on and pretending otherwise would lie.
   ============================================================================ */
/* Recipient colours, indexed by the order recipients were added — the same idea
   as the coloured bar Docusign puts beside each recipient in its own wizard.
   Shared by the step 3 canvas and the read-only document viewer so a field is
   the same colour wherever you meet it. */
const DS_RECIP_COLORS = ['#4C00FB', '#00857D', '#C43E1C', '#7A5AF8', '#B26A00'];

function dsCanvasDoc() {
  const docs = dsState.wizardData.documents || [];
  const idx = Math.min(dsState.canvasDocIndex || 0, Math.max(0, docs.length - 1));
  const doc = docs[idx] || null;
  return { doc: doc, idx: idx, lib: doc ? dsDocFromLibrary(doc.name) : null };
}

function dsCanvasDocHTML(docs, recs, docName) {
  const ctx = dsCanvasDoc();

  /* Nothing attached yet is the only case with no pages to show. An uploaded
     file gets blank stand-in sheets rather than a dead end, so the placement
     gesture works on it exactly as it does on a library document. */
  if (!ctx.doc) {
    return <div className="ds-doc-page">
        <div className="ds-doc-letterhead">
          <h2 className="ds-doc-title">{docName}</h2>
          <div className="ds-doc-sub">{dsState.wizardData.subject || 'No subject set'}</div>
        </div>
        <p className="ds-doc-clause">No document attached. Go back to step 1 and attach one.</p>
      </div>;
  }

  const total = (ctx.lib ? ctx.lib.pages : ctx.doc.pages) || 1;
  const cur = Math.max(1, Math.min(dsState.canvasPage || 1, total));
  const frameSrc = ctx.lib
    ? { src: ctx.lib.path }
    : { srcDoc: dsBlankDocHTML(ctx.doc.name, total) };
  const frameTitle = ctx.lib ? (ctx.lib.title || ctx.lib.name) : ctx.doc.name;

  const tabs = docs.length > 1 ? <div className="ds-canvas-doctabs">
      {docs.map((d, i) => <>
        {' '}
        <button type="button" className={`ds-canvas-doctab${i === ctx.idx ? ' on' : ''}`} onClick={() => dsSetCanvasDoc(i)}>{d.name}</button>
      </>)}
    </div> : '';

  return <>
    <div className="ds-canvas-docbar">
      {tabs}
      {' '}
      <Live>{() => { const pg = regionState('root').canvasPager; return <div className="ds-canvas-pager">
        <button type="button" className="ds-canvas-pagebtn" disabled={pg ? pg.n <= 1 : cur <= 1} onClick={() => dsStepCanvasPage(-1)}>←</button>
        {' '}
        {pg ? <span className="ds-canvas-pagecount">{'Page ' + pg.n + ' of ' + pg.total}</span> : <span className="ds-canvas-pagecount">Page {cur} of {total}</span>}
        {' '}
        <button type="button" className="ds-canvas-pagebtn" disabled={pg ? pg.n >= pg.total : cur >= total} onClick={() => dsStepCanvasPage(1)}>→</button>
      </div>; }}</Live>
    </div>
    {' '}
    <Live>{() => <iframe className="ds-doc-frame" {...frameSrc} title={frameTitle} {...(regionState('root').dsScrollWired ? { 'data-ds-scroll-wired': '1' } : {})} onLoad={(event) => dsPaintCanvasFields(event.currentTarget)}></iframe>}</Live>
  </>;
}

function dsSetCanvasPage(n) {
  dsState.canvasPage = Math.max(1, n);
  dsRenderRoot();
}

/* Steps from wherever the reader currently is, which the scroll listener keeps
   up to date, and clamps to the attached document's real page count. */
function dsStepCanvasPage(delta) {
  const ctx = dsCanvasDoc();
  if (!ctx.doc) return;
  const total = (ctx.lib ? ctx.lib.pages : ctx.doc.pages) || 1;
  dsSetCanvasPage(Math.max(1, Math.min(total, (dsState.canvasPage || 1) + delta)));
}

function dsSetCanvasDoc(i) {
  dsState.canvasDocIndex = i;
  dsState.canvasPage = 1;
  dsRenderRoot();
}

/* Called from the iframe's onload. Every dsRenderRoot() rebuilds the frame, so
   this runs again with current state — which is why markers never go stale. */
function dsPaintCanvasFields(frame) {
  let d;
  try { d = frame.contentDocument; } catch (e) { return; }
  if (!d || !d.body) return;

  const ctx = dsCanvasDoc();
  if (!ctx.doc) return;

  /* Only this document's fields. Without the filter, switching document tabs
     redrew every field of the envelope onto whichever document was showing. */
  const fields = (dsState.wizardData.fields || []).filter(f => (f.docIndex || 0) === ctx.idx);
  const recs = dsState.wizardData.recipients || [];
  const total = (ctx.lib ? ctx.lib.pages : ctx.doc.pages) || 1;
  const cur = Math.max(1, Math.min(dsState.canvasPage || 1, total));

  /* (the old tags go and the new ones are added: one group of pieces in the frame) */
  const markers = [];

  const palette = DS_RECIP_COLORS;

  fields.forEach(f => {
    const page = d.querySelector('[data-page="' + (f.page || 1) + '"]');
    if (!page) return;
    if (d.defaultView.getComputedStyle(page).position === 'static') page.style.position = 'relative';

    const ri = recs.findIndex(r => r.id === f.recipientId);
    const color = palette[(ri < 0 ? 0 : ri) % palette.length];
    const sel = f.id === dsState.selectedCanvasFieldId;
    const isInit = /init/i.test(f.type || f.label || '');
    const isDate = /date/i.test(f.type || f.label || '');
    const isSig = !isDate && /sign/i.test(f.type || f.label || '');

 
    // Crisp, compact DocuSign tag label so adjacent fields never collide
    const rFirstName = (recs[ri] && recs[ri].name) ? recs[ri].name.split(' ')[0] : '';
    let dispLabel = f.label || f.type;
    if (isInit) {
      dispLabel = rFirstName ? `${rFirstName} Init` : 'Initial';
    } else if (isDate) {
      dispLabel = rFirstName ? `${rFirstName} Date` : 'Date Signed';
    } else if (isSig) {
      dispLabel = rFirstName ? `${rFirstName} Sign` : 'Signature';
    }

    const widthStyle = isInit ? 'width:76px;min-width:70px;max-width:82px;height:28px;padding:3px 4px;font-size:11px;' :
                       (isDate ? 'width:80px;min-width:74px;max-width:86px;height:28px;padding:3px 4px;font-size:10.5px;' :
                       'width:88px;min-width:82px;max-width:94px;height:28px;padding:3px 6px;font-size:11px;');

    let posX = f.x;
    let posY = f.y;
    if (isInit && (posX == null || posX < 35)) {
      const slots = Array.from(page.querySelectorAll('.initials .ibox .slot, .ibox .slot, .slot'));
      if (slots.length) {
        const slot = (ri === 1 && slots.length > 1) ? slots[1] : slots[0];
        const pr = page.getBoundingClientRect();
        const sr = slot.getBoundingClientRect();
        if (pr.width && pr.height) {
          const sMidX = ((sr.left + sr.width / 2 - pr.left) / pr.width) * 100;
          const tagWidthPct = (76 / pr.width) * 100;
          posX = Math.round(Math.max(1, Math.min(88, sMidX - (tagWidthPct / 2))) * 10) / 10;
          posY = Math.round(Math.max(0, ((sr.top - pr.top) / pr.height) * 100) * 10) / 10;
        } else {
          posX = (ri === 1 ? 80.1 : 62.4);
          posY = 86.2;
        }
      } else {
        posX = (ri === 1 ? 80.1 : 62.4);
        posY = 86.2;
      }
      f.x = posX;
      f.y = posY;
    }

    const mStyle = (
      'position:absolute;left:' + (posX == null ? 16 : posX) + '%;top:' + (posY == null ? 22 : posY) + '%;' +
      widthStyle +
      'border-radius:4px;cursor:move;z-index:5;box-sizing:border-box;' +
      'display:flex;align-items:center;justify-content:center;text-align:center;' +
      'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' +
      'font:600 11px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;' +
      'color:#fff;background:' + color + ';' +
      'border:1.5px solid #ffffff;' +
      'outline:' + (sel ? '2px solid #130032' : 'none') + ';outline-offset:1px;' +
      'box-shadow:0 2px 8px rgba(19,0,50,.32);user-select:none;');
    markers.push({ key: f.id, container: page,
      el: <div className={'dsfld-marker' + (isInit ? ' is-initial' : '')} style={css(mStyle)} onMouseDown={(event) => dsDragCanvasField(event.nativeEvent, d, page, event.currentTarget, f.id)}>{dispLabel}</div> });
  });
  setFrameDecos('cf:', markers);

  const target = d.querySelector('[data-page="' + cur + '"]');
  if (target && target.scrollIntoView) target.scrollIntoView({ block: 'start' });

  /* Keep dsState.canvasPage tied to what is actually on screen. Without this the
     page a field lands on came from the pager alone, so scrolling to page 6 and
     clicking Signature still dropped it on page 1 — and nothing on screen said
     the pager was what decided it.

     Deliberately does NOT call dsRenderRoot(): that would rebuild the iframe on
     every scroll tick. It updates the counter in the parent by hand instead. */
  const win = d.defaultView;
  const rst = regionState('root');
  if (win && !rst.dsScrollWired) {
    rst.dsScrollWired = true;
    draw();
    win.addEventListener('scroll', () => {
      const n = dsVisibleCanvasPage(d, total);
      if (n === dsState.canvasPage) return;
      dsState.canvasPage = n;
      /* the counter and the two buttons, changed in place */
      if (document.querySelector('.ds-canvas-pagecount')) rst.canvasPager = { n, total };
      draw();
    }, { passive: true });
  }
}

/* Which page fills most of the frame right now. Ties break to the lower number,
   so a field dropped near a boundary lands on the page you were reading rather
   than the one creeping in from below. */
function dsVisibleCanvasPage(d, total) {
  const h = (d.defaultView && d.defaultView.innerHeight) || 1;
  let best = 1, bestSeen = -1;
  for (let i = 1; i <= total; i++) {
    const el = d.querySelector('[data-page="' + i + '"]');
    if (!el) continue;
    const r = el.getBoundingClientRect();
    const seen = Math.min(r.bottom, h) - Math.max(r.top, 0);
    if (seen > bestSeen + 1) { bestSeen = seen; best = i; }
  }
  return best;
}

/* ---------- Smart Magnetic Snapping & Auto-Alignment ----------
   Docusign anchors fields directly onto signature lines and initials boxes with
   pixel-perfect symmetry. Snapping assists automatically when dragging near
   an anchor, and displays a magnetic guide halo. Hold Alt to place freely. */
const DS_FIELD_ANCHORS = {
  'Signature':   '.sig .line',
  'Date Signed': '.sig .line',
  'Initial':     '.initials .ibox .slot, .ibox .slot, .slot',
  'Name':        '.row .f, .sig',
  'Email Address': '.row .f',
  'Company':     '.row .f',
  'Title':       '.row .f'
};
const DS_SNAP_RADIUS = 16;  /* per cent of page box — generous magnetic capture */
const DS_SNAP_GRID   = 1.5; /* per cent fallback grid */

function dsSnapField(page, type, x, y) {
  if (!page) return { x: Math.round(x / 1.5) * 1.5, y: Math.round(y / 1.5) * 1.5, el: null };
  const sel = DS_FIELD_ANCHORS[type] || '.sig .line, .slot, .ibox, .line, .sig';
  const pr = page.getBoundingClientRect();
  if (!pr.width || !pr.height) return { x, y, el: null };

  let best = null, bestD = Infinity, bestEl = null;
  const anchors = Array.from(page.querySelectorAll(sel));
  const searchList = anchors.length ? anchors : Array.from(page.querySelectorAll('.sig .line, .slot'));
  const recs = (dsState.wizardData && dsState.wizardData.recipients) ? dsState.wizardData.recipients : [];

  searchList.forEach(a => {
    const ar = a.getBoundingClientRect();
    const ax = ((ar.left - pr.left) / pr.width) * 100;
    const ay = ((ar.top - pr.top) / pr.height) * 100;
    const aMidX = ((ar.left + ar.width / 2 - pr.left) / pr.width) * 100;
    const aMidY = ((ar.top + ar.height / 2 - pr.top) / pr.height) * 100;

    const dist = Math.hypot(aMidX - x, aMidY - y);
    if (dist < bestD) {
      bestD = dist;
      bestEl = a;
      const isInitialAnchor = a.classList.contains('slot') || !!a.closest('.ibox');

      // Anchor context label to auto-match recipient & type strictly to the leaf slot
      const container = a.closest('.ibox') || a.closest('.sig') || a.parentElement || a;
      const aLabel = ((container.querySelector('label')?.textContent || '') + ' ' + (container.textContent || '')).toLowerCase();

      let targetRole = null;
      let matchedRecip = null;
      if (aLabel.includes('buyer')) {
        targetRole = 'Buyer';
        matchedRecip = recs.find(r => /buyer|smith/i.test((r.role || '') + ' ' + (r.name || ''))) || recs[0];
      } else if (aLabel.includes('seller')) {
        targetRole = 'Seller';
        matchedRecip = recs.find(r => /seller|johnson/i.test((r.role || '') + ' ' + (r.name || ''))) || (recs.length > 1 ? recs[1] : recs[0]);
      } else if (aLabel.includes('contractor')) {
        targetRole = 'Contractor';
        matchedRecip = recs.find(r => /contractor|rivera/i.test((r.role || '') + ' ' + (r.name || ''))) || recs[0];
      } else if (aLabel.includes('client')) {
        targetRole = 'Client';
        matchedRecip = recs.find(r => /client|broker/i.test((r.role || '') + ' ' + (r.name || ''))) || (recs.length > 1 ? recs[1] : recs[0]);
      } else if (aLabel.includes('tenant')) {
        targetRole = 'Tenant';
        matchedRecip = recs.find(r => /tenant/i.test((r.role || '') + ' ' + (r.name || ''))) || recs[0];
      } else if (aLabel.includes('landlord')) {
        targetRole = 'Landlord';
        matchedRecip = recs.find(r => /landlord/i.test((r.role || '') + ' ' + (r.name || ''))) || (recs.length > 1 ? recs[1] : recs[0]);
      }

      if (isInitialAnchor) {
        // Initial tag (76px) centered directly over the 90px slot with smart role match
        const tagWidthPct = (76 / pr.width) * 100;
        const tx = Math.max(1, Math.min(88, aMidX - (tagWidthPct / 2)));
        const ty = Math.max(0, ay);
        best = {
          x: Math.round(tx * 10) / 10,
          y: Math.round(ty * 10) / 10,
          el: a,
          snapped: true,
          targetType: 'Initial',
          matchedRecip: matchedRecip || recs[0] || null
        };
      } else {
        // Signature / Date line: Sit cleanly ABOVE the black line with generous breathing space
        const isDateLine = aLabel.includes('date') || /date/i.test(type);
        const tagHeight = 28;
        const tagHeightPct = (tagHeight / pr.height) * 100;
        const lineBottomPct = ((ar.bottom - pr.top) / pr.height) * 100;
        const tx = Math.max(1, Math.min(84, ax));
        // Sit 10px above the black bottom border line:
        const ty = Math.max(0, Math.min(94, lineBottomPct - tagHeightPct - (10 / pr.height * 100)));
        best = {
          x: Math.round(tx * 10) / 10,
          y: Math.round(ty * 10) / 10,
          el: a,
          snapped: true,
          targetType: isDateLine ? 'Date Signed' : 'Signature',
          matchedRecip: matchedRecip || recs[0] || null
        };
      }
    }
  });

  if (best && bestD <= DS_SNAP_RADIUS) return best;
  const g = DS_SNAP_GRID;
  return { x: Math.round(x / g) * g, y: Math.round(y / g) * g, el: null, snapped: false };
}

/* Live drag updates with magnetic feedback halo */
function dsDragCanvasField(ev, d, page, marker, fieldId) {
  ev.preventDefault();
  dsState.selectedCanvasFieldId = fieldId;

  const mr = marker.getBoundingClientRect();
  const grabX = ev.clientX - mr.left;
  const grabY = ev.clientY - mr.top;
  const startX = ev.clientX;
  const startY = ev.clientY;

  let moved = false;
  let lastSnap = null;
  const THRESHOLD = 3;

  const field = (dsState.wizardData.fields || []).find(x => x.id === fieldId);
  const type = field ? field.type : '';
  let lit = null;

  const light = el => {
    if (lit === el) return;
    if (lit) {
      lit.style.outline = '';
      lit.style.outlineOffset = '';
      lit.style.backgroundColor = '';
      lit.style.boxShadow = '';
    }
    lit = el;
    if (lit) {
      lit.style.outline = '2px dashed #4C00FB';
      lit.style.outlineOffset = '2px';
      lit.style.borderRadius = '4px';
      lit.style.backgroundColor = 'rgba(76, 0, 251, 0.08)';
      lit.style.boxShadow = '0 0 10px rgba(76, 0, 251, 0.25)';
      lit.style.transition = 'all 0.12s ease';
    }
  };

  const move = e => {
    if (!moved) {
      if (Math.abs(e.clientX - startX) < THRESHOLD && Math.abs(e.clientY - startY) < THRESHOLD) return;
      moved = true;
    }
    const r = page.getBoundingClientRect();
    let x = Math.max(0, Math.min(92, ((e.clientX - grabX - r.left) / r.width) * 100));
    let y = Math.max(0, Math.min(96, ((e.clientY - grabY - r.top) / r.height) * 100));

    /* Alt places freely — snapping is help, not a rule. */
    if (!e.altKey) {
      const s = dsSnapField(page, type, x, y);
      lastSnap = s;
      x = s.x; y = s.y;
      light(s.el);
      if (s.snapped) {
        marker.style.boxShadow = '0 0 12px rgba(76, 0, 251, 0.55)';
      } else {
        marker.style.boxShadow = '0 2px 6px rgba(19,0,50,.28)';
      }
    } else {
      lastSnap = null;
      light(null);
      marker.style.boxShadow = '0 2px 6px rgba(19,0,50,.28)';
    }

    marker.style.left = x + '%';
    marker.style.top = y + '%';
  };

  const up = () => {
    d.removeEventListener('mousemove', move);
    d.removeEventListener('mouseup', up);
    light(null);
    marker.style.boxShadow = '0 2px 6px rgba(19,0,50,.28)';
    const f = (dsState.wizardData.fields || []).find(x => x.id === fieldId);
    if (f && moved) {
      f.x = Math.round(parseFloat(marker.style.left) * 10) / 10;
      f.y = Math.round(parseFloat(marker.style.top) * 10) / 10;

      // Smart auto-conversion & role auto-matching upon magnetic drop
      if (lastSnap && lastSnap.snapped) {
        let changed = false;
        if (lastSnap.targetType && f.type !== lastSnap.targetType) {
          f.type = lastSnap.targetType;
          f.label = lastSnap.targetType;
          changed = true;
        }
        if (lastSnap.matchedRecip && f.recipientId !== lastSnap.matchedRecip.id) {
          f.recipientId = lastSnap.matchedRecip.id;
          dsState.activeCanvasRecipId = lastSnap.matchedRecip.id;
          changed = true;
        }
        if (changed) {
          simToast(`💡 Auto-matched to ${f.type} for ${lastSnap.matchedRecip ? lastSnap.matchedRecip.name : 'Signer'}.`, { tone: 'good', duration: 2500 });
        }
      }
    }
    dsRenderRoot();
  };
  d.addEventListener('mousemove', move);
  d.addEventListener('mouseup', up);
}

/* ---------- Smart 1-Click Auto-Place Standard Fields ---------- */
function dsAutoPlaceAllStandardFields() {
  const d = dsState.wizardData;
  if (!d) return;
  const recs = (d.recipients || []).filter(dsRecipientSigns);
  if (!recs.length) {
    simToast('Add at least one signer in Step 2 first.');
    return;
  }
  const docs = d.documents || [];
  if (!docs.length) {
    simToast('Attach at least one document in Step 1 first.');
    return;
  }

  const libDoc = docs[0] ? dsDocFromLibrary(docs[0].name) : null;
  const totalPages = (libDoc ? libDoc.pages : docs[0].pages) || 1;

  let added = 0;
  const newFields = [];

  const recipByRole = roleKey => {
    return recs.find(r => (r.role || '').toLowerCase().includes(roleKey) || (r.name || '').toLowerCase().includes(roleKey));
  };

  const frame = document.querySelector('.ds-doc-frame');
  const frameDoc = (frame && frame.contentDocument) ? frame.contentDocument : null;

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const isFinalPage = pageNum === totalPages;
    const pageEl = frameDoc ? frameDoc.querySelector('[data-page="' + pageNum + '"]') : null;

    if (pageEl) {
      const pr = pageEl.getBoundingClientRect();
      if (!isFinalPage) {
        // Find all real .slot elements on this page
        const slots = Array.from(pageEl.querySelectorAll('.initials .ibox .slot, .ibox .slot, .slot'));
        if (slots.length) {
          slots.forEach((slot, sIdx) => {
            const sr = slot.getBoundingClientRect();
            const sMidX = ((sr.left + sr.width / 2 - pr.left) / pr.width) * 100;
            const tagWidthPct = (76 / pr.width) * 100;
            const finalX = Math.round(Math.max(1, Math.min(88, sMidX - (tagWidthPct / 2))) * 10) / 10;
            const finalY = Math.round(Math.max(0, ((sr.top - pr.top) / pr.height) * 100) * 10) / 10;

            const slotLabel = ((slot.closest('.ibox')?.querySelector('label')?.textContent || '')).toLowerCase();
            let matchedRecip = null;
            if (slotLabel.includes('buyer')) matchedRecip = recipByRole('buyer') || recs[0];
            else if (slotLabel.includes('seller')) matchedRecip = recipByRole('seller') || (recs.length > 1 ? recs[1] : recs[0]);
            else if (slotLabel.includes('client')) matchedRecip = recipByRole('client') || recs[0];
            else if (slotLabel.includes('contractor')) matchedRecip = recipByRole('contractor') || (recs.length > 1 ? recs[1] : recs[0]);
            else matchedRecip = recs[sIdx % recs.length];

            if (matchedRecip) {
              newFields.push({
                id: 'wf_' + (100 + dsFieldSeq++),
                type: 'Initial',
                label: 'Initial',
                page: pageNum,
                docIndex: 0,
                recipientId: matchedRecip.id,
                x: finalX,
                y: finalY,
                required: true
              });
              added++;
            }
          });
        }
      } else {
        // Final Page: Execution Signatures & Dates
        const sigRows = Array.from(pageEl.querySelectorAll('.sigrow'));
        if (sigRows.length) {
          sigRows.forEach((row, rIdx) => {
            const sigs = Array.from(row.querySelectorAll('.sig'));
            const rowRecip = recs[rIdx % recs.length];
            if (!rowRecip) return;

            sigs.forEach(sig => {
              const label = (sig.querySelector('label')?.textContent || '').toLowerCase();
              const line = sig.querySelector('.line') || sig;
              const lr = line.getBoundingClientRect();
              const tagHeightPct = (28 / pr.height) * 100;
              const lineBottomPct = ((lr.bottom - pr.top) / pr.height) * 100;
              const finalX = Math.round(Math.max(1, Math.min(84, ((lr.left - pr.left) / pr.width) * 100)) * 10) / 10;
              const finalY = Math.round(Math.max(0, Math.min(94, lineBottomPct - tagHeightPct - (10 / pr.height * 100))) * 10) / 10;

              const isDate = label.includes('date');
              newFields.push({
                id: 'wf_' + (100 + dsFieldSeq++),
                type: isDate ? 'Date Signed' : 'Signature',
                label: isDate ? 'Date Signed' : 'Signature',
                page: pageNum,
                docIndex: 0,
                recipientId: rowRecip.id,
                x: finalX,
                y: finalY,
                required: true
              });
              added++;
            });
          });
        }
      }
    } else {
      // Robust Fallback if frame DOM not available (headless/unit test)
      const buyerRecip = recipByRole('buyer') || recipByRole('client') || recs[0];
      const sellerRecip = recipByRole('seller') || recipByRole('contractor') || (recs.length > 1 ? recs[1] : recs[0]);

      if (!isFinalPage) {
        if (buyerRecip) {
          newFields.push({
            id: 'wf_' + (100 + dsFieldSeq++),
            type: 'Initial',
            label: 'Initial',
            page: pageNum,
            docIndex: 0,
            recipientId: buyerRecip.id,
            x: 64.5,
            y: 86.0,
            required: true
          });
          added++;
        }
        if (sellerRecip && sellerRecip.id !== buyerRecip.id) {
          newFields.push({
            id: 'wf_' + (100 + dsFieldSeq++),
            type: 'Initial',
            label: 'Initial',
            page: pageNum,
            docIndex: 0,
            recipientId: sellerRecip.id,
            x: 82.2,
            y: 86.0,
            required: true
          });
          added++;
        }
      } else {
        if (buyerRecip) {
          newFields.push({
            id: 'wf_' + (100 + dsFieldSeq++),
            type: 'Signature',
            label: 'Signature',
            page: pageNum,
            docIndex: 0,
            recipientId: buyerRecip.id,
            x: 6.8,
            y: 60.5,
            required: true
          });
          newFields.push({
            id: 'wf_' + (100 + dsFieldSeq++),
            type: 'Date Signed',
            label: 'Date Signed',
            page: pageNum,
            docIndex: 0,
            recipientId: buyerRecip.id,
            x: 54.5,
            y: 60.5,
            required: true
          });
          added += 2;
        }
        if (sellerRecip && sellerRecip.id !== buyerRecip.id) {
          newFields.push({
            id: 'wf_' + (100 + dsFieldSeq++),
            type: 'Signature',
            label: 'Signature',
            page: pageNum,
            docIndex: 0,
            recipientId: sellerRecip.id,
            x: 6.8,
            y: 70.8,
            required: true
          });
          newFields.push({
            id: 'wf_' + (100 + dsFieldSeq++),
            type: 'Date Signed',
            label: 'Date Signed',
            page: pageNum,
            docIndex: 0,
            recipientId: sellerRecip.id,
            x: 54.5,
            y: 70.8,
            required: true
          });
          added += 2;
        }
      }
    }
  }

  d.fields = newFields;
  dsRenderRoot();
  simToast(`✨ Auto-placed ${added} standard signature & initial fields across all ${totalPages} pages!`, { tone: 'good', duration: 4000 });
}

function dsWizardStep3HTML() {
  const recs = dsState.wizardData.recipients || [];
  const fields = dsState.wizardData.fields || [];
  const docs = dsState.wizardData.documents || [];
  const activeRecipId = dsState.activeCanvasRecipId && recs.some(r => r.id === dsState.activeCanvasRecipId)
    ? dsState.activeCanvasRecipId
    : (recs[0] ? recs[0].id : null);
  const activeRecip = recs.find(r => r.id === activeRecipId) || recs[0] || null;
  const selectedField = fields.find(f => f.id === dsState.selectedCanvasFieldId) || null;

  const recipLabel = r => (r.name || r.role || 'Unnamed recipient');
  const recipOptions = current => recs.map(r =>
    <option value={r.id} {...(r.id === current ? { selected: true } : {})}>{recipLabel(r)} ({r.role || 'No role'}, order {r.order})</option>
  );

  /* The page header reflects the document that is actually attached. */
  const docName = docs.length ? docs[0].name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ') : 'Untitled document';

  const fieldRows = fields.map(f => {
    const r = recs.find(x => x.id === f.recipientId);
    const orphan = !r;
    const cc = r && !dsRecipientSigns(r);
    return <div className={`ds-fld ${dsRecipColor(f.recipientId)}${f.id === dsState.selectedCanvasFieldId ? ' on' : ''}${orphan || cc ? ' bad' : ''}`} onClick={() => dsSelectCanvasField(f.id)}>
        <span className="ds-fld-type">{dsIcon(dsFieldIcon(f.type), 14)}{f.label || f.type}</span>
        {' '}
        <select className="ds-fld-who" onClick={(event) => event.stopPropagation()} onChange={(event) => dsUpdateFieldRecipient(f.id, event.currentTarget.value)}>{recipOptions(f.recipientId)}</select>
        {' '}
        <span className="ds-fld-req">{f.required ? 'Required' : 'Optional'}</span>
        {' '}
        <button type="button" className="ds-fld-del" title="Remove field" onClick={(event) => { event.stopPropagation();dsDeleteCanvasField(f.id) }}>{dsIcon('x', 12)}</button>
      </div>;
  });

  // Real-Time Heads-Up Audit
  const signingRecips = recs.filter(dsRecipientSigns);
  const unassignedRecips = signingRecips.filter(r => !fields.some(f => f.recipientId === r.id));
  const missingSigRecips = signingRecips.filter(r => !fields.some(f => f.recipientId === r.id && /signature/i.test(f.type)));

  let headsupHTML = '';
  if (unassignedRecips.length > 0) {
    headsupHTML = <div className="ds-headsup-banner warning">
        <div className="ds-headsup-left">
          {dsIcon('alert', 16)}
          {' '}
          <div>
            <b>Heads-Up Audit:</b>
            {' '}
            <b>{unassignedRecips.map(r => r.name || r.role).join(', ')}</b>
            {' '}
            {unassignedRecips.length === 1 ? 'is' : 'are'}
            {' '}
            set to sign but
            {' '}
            {unassignedRecips.length === 1 ? 'has' : 'have'}
            {' '}
            no fields placed yet.
          </div>
        </div>
        {' '}
        <button type="button" className="ds-btn primary sm" onClick={() => dsAutoPlaceAllStandardFields()}>✨ Auto-Place Standard Fields</button>
      </div>;
  } else if (missingSigRecips.length > 0 && docs.length > 0) {
    headsupHTML = <div className="ds-headsup-banner warning">
        <div className="ds-headsup-left">
          {dsIcon('bulb', 16)}
          {' '}
          <div>
            <b>Heads-Up:</b>
            {' '}
            <b>{missingSigRecips.map(r => r.name || r.role).join(', ')}</b>
            {' '}
            {missingSigRecips.length === 1 ? 'has initials but no final execution signature' : 'are missing execution signatures'}
            .
          </div>
        </div>
        {' '}
        <button type="button" className="ds-btn primary sm" onClick={() => dsAutoPlaceAllStandardFields()}>✨ Auto-Place Standard Fields</button>
      </div>;
  } else if (signingRecips.length > 0 && fields.length > 0) {
    headsupHTML = <div className="ds-headsup-banner success">
        <div className="ds-headsup-left">
          {dsIcon('checkCircle', 16)}
          {' '}
          <div>
            <b>All Signers Configured:</b>
            {' '}
            All
            {' '}
            {signingRecips.length}
            {' '}
            signers have signature fields assigned across the envelope.
          </div>
        </div>
        {' '}
        <button type="button" className="ds-btn sm" onClick={() => dsAutoPlaceAllStandardFields()} title="Re-place all fields automatically">✨ Re-Apply Auto-Placement</button>
      </div>;
  }

  return <div className="ds-panel">
      <div className="ds-step3-head">
        <div>
          <h4 className="ds-step3-title">{'Step 3 — Place & Assign Fields'}</h4>
          <p className="ds-step3-sub">
            Choose a signer, then click a field type or use Auto-Place. Dragging near lines or slots auto-matches type and recipient.
          </p>
        </div>
        <div className="ds-step3-signer-ctrl">
          <label className="ds-step3-label" htmlFor="dsActiveSigner">Placing fields for</label>
          {' '}
          <select className="ds-select ds-step3-select" id="dsActiveSigner" onChange={(event) => dsSetActiveCanvasRecip(event.currentTarget.value)}>
            {recs.map(r => <option value={r.id} {...(r.id === activeRecipId ? { selected: true } : {})}>{recipLabel(r)}{dsRecipientSigns(r) ? '' : ' — cannot sign'}</option>)}
          </select>
          {' '}
          <button type="button" className="ds-btn danger" id="dsBtnAuditFields" onClick={() => dsAuditFields()} title="Check every field is assigned to someone who can complete it">{dsIcon('alert', 14)} Audit Assignments</button>
        </div>
      </div>
      {' '}
      {headsupHTML}
      {' '}
      <div className="ds-canvas-workspace">
        <div className="ds-tag-palette">
          <button type="button" className="ds-palette-btn ds-palette-magic-btn" onClick={() => dsAutoPlaceAllStandardFields()}>✨ Auto-Place All Fields</button>
          {' '}
          <div className="ds-palette-head">Standard Fields</div>
          {' '}
          {DS_FIELD_TYPES.map((ft, i) => <>
            {' '}
            <button type="button" className={`ds-palette-btn${ft.signing ? ' sig' : ''}`} {...(i === 0 ? { id: "dsBtnAddField" } : {})} {...(activeRecip ? {} : { disabled: true })} onClick={() => dsAddCustomCanvasField(ft.type)}><span>{dsIcon(ft.icon)}</span> {ft.type}</button>
          </>)}
          {' '}
          <div className="ds-palette-tip">
            {activeRecip ? <>
              {dsIcon('bulb', 13)}
              {' '}
              Fields are placed for
              {' '}
              <b>{recipLabel(activeRecip)}</b>
              {' '}
              on
              {' '}
              <b>the page you are viewing</b>
              . Drag near any signature line or initial slot to auto-snap and auto-assign.
            </> : <>{dsIcon('alert', 13)} Add a recipient in step 2 before placing fields.</>}
          </div>
        </div>
        <div className="ds-doc-canvas">
          {dsCanvasDocHTML(docs, recs, docName)}
          {' '}
          <div className="ds-fld-area">
            <div className="ds-fld-area-head">Placed fields <span>{fields.length}</span></div>
            {' '}
            {fields.length ? fieldRows : <div className="ds-fld-empty">
                {dsIcon('pen', 30)}
                {' '}
                <b>No fields placed yet</b>
                {' '}
                <span>
                  Pick a field type on the left or click "Auto-Place All Fields" to generate standard placement in 1 click.
                </span>
              </div>}
          </div>
        </div>
        <div className="ds-props-pane">
          <div className="ds-props-head">Field Properties</div>
          {' '}
          {selectedField ? <>
            <div className="ds-prop-row">
              <label className="ds-prop-label" htmlFor="dsPropLabel">Field label</label>
              {' '}
              <input type="text" className="ds-input ds-prop-input" id="dsPropLabel" defaultValue={selectedField.label || selectedField.type} onInput={(event) => dsUpdateSelectedFieldLabel(event.currentTarget.value)} />
            </div>
            <div className="ds-prop-row">
              <label className="ds-prop-label" htmlFor="dsPropRecip">Assigned recipient</label>
              {' '}
              <select className="ds-select ds-prop-select" id="dsPropRecip" onChange={(event) => dsUpdateFieldRecipient(selectedField.id, event.currentTarget.value)}>{recipOptions(selectedField.recipientId)}</select>
            </div>
            <div className="ds-prop-row-chk">
              <input type="checkbox" id="chkPropReq" {...(selectedField.required ? { defaultChecked: true } : {})} onChange={(event) => dsToggleSelectedFieldRequired(event.currentTarget.checked)} />
              {' '}
              <label htmlFor="chkPropReq" className="ds-prop-chk-label">Required field</label>
            </div>
            <div className="ds-prop-row">
              <label className="ds-prop-label" htmlFor="dsPropValidation">Validation format</label>
              {' '}
              <select className="ds-select ds-prop-select" id="dsPropValidation" onChange={(event) => dsUpdateSelectedFieldValidation(event.currentTarget.value)}>
                {['None (standard text)', 'Numbers only (0-9)', 'Currency ($ USD)', 'Date (MM/DD/YYYY)', 'SSN mask (***-**-****)', 'Email address', 'ZIP code']
                  .map(v => <option {...(selectedField.validation === v ? { selected: true } : {})}>{v}</option>)}
              </select>
            </div>
            {' '}
            <button type="button" className="ds-btn danger sm ds-prop-del" onClick={() => dsDeleteCanvasField(selectedField.id)}>{dsIcon('trash', 13)} Delete Field</button>
            {' '}
          </> : <div className="ds-props-empty">
              {dsIcon('cursor', 22)}
              {' '}
              <span>Select a placed field on the document to edit its recipient, label, or required status.</span>
            </div>}
        </div>
      </div>
      <div className="ds-wiz-foot">
        <button className="ds-btn" onClick={() => dsNextWizardStep(2)}>← Back to Recipients</button>
        {' '}
        <button className="ds-btn primary" id="dsBtnReviewAndSend" onClick={() => dsNextWizardStep(4)}>{'Review & Send →'}</button>
      </div>
    </div>;
}

function dsFieldIcon(type) {
  const f = DS_FIELD_TYPES.find(x => x.type === type);
  return f ? f.icon : 'pin';
}

function dsUpdateSelectedFieldValidation(v) {
  const f = (dsState.wizardData.fields || []).find(x => x.id === dsState.selectedCanvasFieldId);
  if (f) f.validation = v;
}

function dsSetActiveCanvasRecip(recipId) {
  dsState.activeCanvasRecipId = recipId;
  dsRenderRoot();
}
function dsSelectCanvasField(fieldId) {
  dsState.selectedCanvasFieldId = fieldId;
  dsRenderRoot();
}
function dsAddCustomCanvasField(type) {
  dsMark('ds_c3_1');
  const recipId = dsState.activeCanvasRecipId || (dsState.wizardData.recipients[0] ? dsState.wizardData.recipients[0].id : 'wr1');
  const newId = 'wf_' + (100 + dsFieldSeq++);
  const curPageNum = dsState.canvasPage || 1;
  const onThisPage = (dsState.wizardData.fields || [])
    .filter(f => (f.page || 1) === curPageNum).length;

  let initX = type === 'Initial' ? 62.4 : (type === 'Date Signed' ? 54.5 : 6.8);
  let initY = type === 'Initial' ? 86.2 : 60.5;
  let autoAligned = false;
  let matchedRecipId = recipId;

  // Smart auto-detection on the visible page in the active frame
  try {
    const frame = document.querySelector('.ds-doc-frame');
    if (frame && frame.contentDocument) {
      const pEl = frame.contentDocument.querySelector('[data-page="' + curPageNum + '"]');
      if (pEl) {
        const pr = pEl.getBoundingClientRect();
        if (pr.width && pr.height) {
          const sel = DS_FIELD_ANCHORS[type] || '.sig .line, .slot';
          const anchors = Array.from(pEl.querySelectorAll(sel));
          const existingOnPage = (dsState.wizardData.fields || []).filter(f => (f.page || 1) === curPageNum);

          for (let a of anchors) {
            const ar = a.getBoundingClientRect();
            const aMidX = ((ar.left + ar.width / 2 - pr.left) / pr.width) * 100;
            const aMidY = ((ar.top + ar.height / 2 - pr.top) / pr.height) * 100;
            const isOccupied = existingOnPage.some(f => Math.hypot((f.x || 0) - aMidX, (f.y || 0) - aMidY) < 6);
            if (!isOccupied) {
              const s = dsSnapField(pEl, type, aMidX, aMidY);
              if (s && s.snapped) {
                initX = s.x;
                initY = s.y;
                if (s.matchedRecip) matchedRecipId = s.matchedRecip.id;
                autoAligned = true;
                break;
              }
            }
          }
        }
      }
    }
  } catch (e) {}

  const newField = {
    id: newId,
    type: type,
    recipientId: matchedRecipId,
    docIndex: dsState.canvasDocIndex || 0,
    page: curPageNum,
    x: initX,
    y: initY,
    label: dsFieldLabel(type, matchedRecipId),
    required: true,
    value: null,
    validation: 'None (standard text)'
  };
  dsState.wizardData.fields.push(newField);
  dsState.selectedCanvasFieldId = newId;
  simToast(autoAligned ? `Added ${type} field & auto-aligned to page ${curPageNum}.` : `Added ${type} field for active signer.`, { tone: 'good' });
  dsRenderRoot();
}
function dsDeleteCanvasField(fieldId) {
  dsState.wizardData.fields = dsState.wizardData.fields.filter(f => f.id !== fieldId);
  if (dsState.selectedCanvasFieldId === fieldId) dsState.selectedCanvasFieldId = null;
  simToast('Field removed from canvas.');
  dsRenderRoot();
}
function dsUpdateSelectedFieldLabel(lbl) {
  const f = dsState.wizardData.fields.find(x => x.id === dsState.selectedCanvasFieldId);
  if (!f) return;
  f.label = lbl;
  /* Once it has been named by hand, reassigning the field must not silently
     rewrite that name. */
  f.customLabel = true;
}
/* Reassigns a placed field to a different recipient. Five selects in step 3 have
   been calling this since the wizard was written and it was never defined, so
   changing the owner of a signature field threw a ReferenceError and did
   nothing. It matters more than it looks: reassigning a field is exactly the
   mistake dsAuditFields() is meant to catch in Lesson 3. */
/* "<owner> <type>", e.g. "Sarah Johnson Signature". Naming the owner in the
   label is what makes a mis-assigned field obvious on the canvas itself. */
function dsFieldLabel(type, recipId) {
  const r = (dsState.wizardData.recipients || []).find(x => x.id === recipId);
  const who = r ? (r.name || r.role || '') : '';
  return (who ? who + ' ' : '') + type;
}

function dsUpdateFieldRecipient(fieldId, recipientId) {
  const f = (dsState.wizardData.fields || []).find(x => x.id === fieldId);
  if (!f) return;
  f.recipientId = recipientId;
  /* Rebuild the label from type + new owner rather than doing string surgery on
     the old one. The previous version replaced the first word, so "Signature
     Field" became "Buyer Field" and the field type was lost. A label somebody
     typed themselves is never touched. */
  if (!f.customLabel) f.label = dsFieldLabel(f.type, recipientId);
  dsRenderRoot();
}

function dsToggleSelectedFieldRequired(val) {
  const f = dsState.wizardData.fields.find(x => x.id === dsState.selectedCanvasFieldId);
  if (f) f.required = !!val;
}

function dsAddField() {
  dsAddCustomCanvasField('Signature');
}
function dsAuditFields() {
  dsMark('ds_c3_2');
  /* Checks four things that would each stop a real envelope from working. The
     previous version only compared two hard-coded field ids against a hard-coded
     buyer and seller — and once those ids stopped existing it found nothing to
     check and passed every time, including with zero fields placed.

     Nothing here is hard-coded. Every rule is derived from the recipients and
     the fields that are actually on the envelope. */
  const fields = dsState.wizardData.fields || [];
  const recs = dsState.wizardData.recipients || [];
  const problems = [];
  const label = r => (r.name || r.role || 'a recipient');

  /* 1. An envelope with no fields cannot be signed by anyone. */
  if (!fields.length) {
    problems.push('No fields have been placed. Nobody can sign this envelope.');
  }

  /* 2. A field pointing at a recipient who is no longer on the envelope —
        usually the result of deleting a recipient in step 2 after tagging. */
  fields.forEach(f => {
    if (!recs.some(r => r.id === f.recipientId)) {
      problems.push('"' + (f.label || f.type) + '" is not assigned to anyone on this envelope.');
    }
  });

  /* 3. A field assigned to someone who only receives a copy. This is the classic
        mis-assignment: the envelope goes out, and the field sits there forever
        because its owner was never asked to do anything. */
  fields.forEach(f => {
    const r = recs.find(x => x.id === f.recipientId);
    if (r && !dsRecipientSigns(r)) {
      problems.push('"' + (f.label || f.type) + '" is assigned to ' + label(r) +
                    ', who is set to "' + r.action + '" and cannot complete it.');
    }
  });

  /* 4. A signer with nothing to sign. Docusign refuses to send these, and it is
        the mistake a VA makes most often after adding a recipient late. */
  recs.filter(dsRecipientSigns).forEach(r => {
    const own = fields.filter(f => f.recipientId === r.id);
    if (!own.length) {
      problems.push(label(r) + ' is set to sign but has no fields at all.');
    } else if (!own.some(f => DS_SIGNING_TYPES.indexOf(f.type) > -1)) {
      problems.push(label(r) + ' has fields but no signature or initial, so there is nothing to sign.');
    }
  });

  if (!problems.length) {
    dsMark('ds_c3_2');
    dsMark('ds_c3_3');
    simToast('Audit passed. Every field belongs to someone who can complete it, and every signer has something to sign.', { tone: 'good' });
    return;
  }

  /* All of them, not just the first: fixing one at a time and re-running is how
     a five-second check becomes a five-minute one. */
  dsConfirm({
    title: problems.length + ' problem' + (problems.length === 1 ? '' : 's') + ' found',
    body: 'Fix these before sending. Docusign refuses an envelope that nobody can complete.',
    list: problems,
    confirmLabel: 'Got it',
    onConfirm: () => {}
  });
}

function dsToggleWizardReminders() {
  dsState.wizardRemindersOpen = !dsState.wizardRemindersOpen;
  dsRenderRoot();
}

function dsUpdateWizardReminder(key, val) {
  if (!dsState.wizardData) dsResetWizard();
  if (!dsState.wizardData.reminders) {
    dsState.wizardData.reminders = { enabled: true, firstDays: 2, repeatDays: 3, expireDays: 120, warnDays: 3 };
  }
  dsState.wizardData.reminders[key] = val;
  dsRenderRoot();
}

function dsComputeExpiryDate(startDate, days) {
  if (!startDate) return '—';
  try {
    const d = new Date(startDate + 'T00:00:00');
    d.setDate(d.getDate() + (days || 120));
    return d.toISOString().slice(0, 10);
  } catch (e) {
    return '—';
  }
}

function dsWizardStep4HTML() {
  const d = dsState.wizardData;
  if (!d.reminders) {
    d.reminders = { enabled: true, firstDays: 2, repeatDays: 3, expireDays: 120, warnDays: 3 };
  }
  const rem = d.reminders;
  const unassignedInStep4 = (d.recipients || []).filter(dsRecipientSigns).filter(r => !(d.fields || []).some(f => f.recipientId === r.id));

  return <div className="ds-panel">
      <h4>{'Step 4 — Review & Send'}</h4>
      <p className="ds-wiz-sub">Review the envelope summary before sending. Recipients will receive email notifications in signing order.</p>
      {' '}
      {unassignedInStep4.length > 0 ? <div className="ds-headsup-banner warning" style={{ marginBottom: '18px' }}>
          <div className="ds-headsup-left">
            {dsIcon('alert', 16)}
            {' '}
            <div>
              <b>Heads-Up Audit:</b>
              {' '}
              <b>{unassignedInStep4.map(r => r.name || r.role).join(', ')}</b>
              {' '}
              {unassignedInStep4.length === 1 ? 'is' : 'are'}
              {' '}
              set to "Needs to Sign" but
              {' '}
              {unassignedInStep4.length === 1 ? 'has' : 'have'}
              {' '}
              no signature fields assigned.
            </div>
          </div>
          {' '}
          <button type="button" className="ds-btn primary sm" onClick={() => dsAutoPlaceAllStandardFields()}>✨ Auto-Place Standard Fields</button>
        </div> : <div className="ds-wiz-ready-box">
          {dsIcon('checkCircle')}
          {' '}
          Envelope is ready to send. All
          {' '}
          {d.recipients.filter(dsRecipientSigns).length}
          {' '}
          signers have assigned fields.
        </div>}
      {' '}
      <div className="ds-wiz-summary-card">
        <div className="ds-wiz-summary-row">
          <span className="ds-wiz-summary-label">EMAIL SUBJECT</span>
          <br />
          {d.subject}
        </div>
        <div className="ds-wiz-summary-row">
          <span className="ds-wiz-summary-label">MESSAGE</span>
          <br />
          {d.message || '(No standard message)'}
        </div>
        <div className="ds-wiz-summary-row">
          <span className="ds-wiz-summary-label">DOCUMENTS ({d.documents.length})</span>
          <br />
          {' '}
          {d.documents.map(doc => `${doc.name} (${dsDocMeta(doc)})`).join(', ')}
        </div>
        <div><span className="ds-wiz-summary-label">RECIPIENTS IN SIGNING ORDER</span></div>
        <ol className="ds-wiz-summary-list">
          {d.recipients.map(r => {
            const authStr = r.accessCode ? <span className="ds-badge primary ds-badge-xs">{dsIcon('lock', 10)} Access Code</span>
              : r.smsAuth ? <span className="ds-badge primary ds-badge-xs">{dsIcon('smartphone', 10)} SMS: {r.smsAuth}</span>
              : r.idv ? <span className="ds-badge green ds-badge-xs">{dsIcon('shield', 10)} ID Verification</span>
              : <span className="ds-recip-subnote">Email (Standard)</span>;
            const privStr = r.privateMessage ? <span className="ds-badge yellow ds-badge-xs">{dsIcon('mail', 10)} Private Note</span> : '';
            const witStr = r.action === 'Witness' ? <span className="ds-recip-subnote">(Witness)</span> : '';
            return <li><b>{r.name}</b> ({r.role}) — Order {r.order} — <em>{r.action}</em> · {authStr} {privStr} {witStr}</li>;
          })}
        </ol>
      </div>
      <div className="ds-wiz-adv-block">
        <div className="ds-wiz-adv-head" onClick={() => dsToggleWizardReminders()}>
          <b>{dsIcon('bell', 13)} Reminders and Expiration</b>
          {' '}
          <span className="ds-recip-subnote">
            {rem.enabled ? `Remind every ${rem.repeatDays || 3} days · Expires in ${rem.expireDays || 120} days` : 'Automatic reminders disabled'}
          </span>
          {' '}
          <span className="ds-wiz-adv-chevron">{dsState.wizardRemindersOpen ? '▴' : '▾'}</span>
        </div>
        {' '}
        {dsState.wizardRemindersOpen ? <div className="ds-wiz-adv-body">
            <div className="ds-wiz-rem-grid">
              <div>
                <label className="ds-switch-label">
                  <input type="checkbox" {...(rem.enabled ? { defaultChecked: true } : {})} onChange={(event) => dsUpdateWizardReminder('enabled', event.currentTarget.checked)} />
                  {' '}
                  <b>Send automatic reminders</b>
                </label>
              </div>
              <div className="ds-wiz-rem-inputs">
                <div className="ds-wiz-rem-field">
                  <label>First reminder in</label>
                  {' '}
                  <select {...(!rem.enabled ? { disabled: true } : {})} onChange={(event) => dsUpdateWizardReminder('firstDays', parseInt(event.currentTarget.value,10))}>
                    {[1, 2, 3, 5, 7].map(n => <option value={n} {...(rem.firstDays === n ? { selected: true } : {})}>{n} day{n === 1 ? '' : 's'}</option>)}
                  </select>
                </div>
                <div className="ds-wiz-rem-field">
                  <label>Repeat every</label>
                  {' '}
                  <select {...(!rem.enabled ? { disabled: true } : {})} onChange={(event) => dsUpdateWizardReminder('repeatDays', parseInt(event.currentTarget.value,10))}>
                    {[1, 2, 3, 7].map(n => <option value={n} {...(rem.repeatDays === n ? { selected: true } : {})}>{n} day{n === 1 ? '' : 's'}</option>)}
                  </select>
                </div>
                <div className="ds-wiz-rem-field">
                  <label>Envelope expires in</label>
                  {' '}
                  <select onChange={(event) => dsUpdateWizardReminder('expireDays', parseInt(event.currentTarget.value,10))}>
                    {[30, 60, 90, 120, 180].map(n => <option value={n} {...(rem.expireDays === n ? { selected: true } : {})}>{n} days</option>)}
                  </select>
                </div>
                <div className="ds-wiz-rem-field">
                  <label>Warn before expiry</label>
                  {' '}
                  <select onChange={(event) => dsUpdateWizardReminder('warnDays', parseInt(event.currentTarget.value,10))}>
                    {[1, 2, 3, 7].map(n => <option value={n} {...(rem.warnDays === n ? { selected: true } : {})}>{n} day{n === 1 ? '' : 's'}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </div> : ''}
      </div>
      <div className="ds-wiz-foot">
        <button className="ds-btn" onClick={() => dsNextWizardStep(3)}>← Back to Fields</button>
        {' '}
        <button className="ds-btn yellow ds-wiz-send-btn" id="dsBtnSendFinal" {...(dsStep4Problem() ? { disabled: true } : {})} onClick={() => dsSendEnvelopeFinal()}>{dsIcon('send', 15)} Send Envelope</button>
        {' '}
        {dsStep4Problem() ? <span className="ds-wiz-block">{dsIcon('alert', 14)}{dsStep4Problem()}</span> : ''}
      </div>
    </div>;
}

/* Send used to fill in whatever was missing — an empty subject became "Purchase
   Agreement — 123 Main Street", no documents became the 6-page purchase
   agreement, and no valid recipients became John Smith and Sarah Johnson. So a
   half-finished envelope went out looking like somebody else's, and a trainee
   learned that the system covers for you. It does not: real Docusign refuses.

   Lessons are unaffected — dsSeedLessonEnvelope() fills the wizard at attach
   time, so a lesson never arrives here empty. */
function dsStep4Problem() {
  const d = dsState.wizardData;
  if (!d) return 'Start an envelope first.';
  if (!d.documents || !d.documents.length) return 'Attach at least one document before sending.';
  if (!(d.subject || '').trim()) return 'An email subject is required before sending.';
  const valid = (d.recipients || []).filter(r => (r.name || '').trim() && (r.email || '').trim());
  if (!valid.length) return 'Add at least one recipient with a name and an email address.';
  const bad = valid.find(r => !dsEmailSyntaxOk(r.email));
  if (bad) return 'Fix the email address for ' + (bad.name || 'a recipient') + ' before sending.';
  return null;
}


/* The Next buttons are also disabled in the markup, but the guard lives here as
   well: a walkthrough or a stale DOM node could still call this directly, and
   letting an invalid envelope through would be worse than a blocked click. */
function dsNextWizardStep(s) {
  if (s === 2) {
    const p = dsStep1Problem();
    if (p) { simToast(p); return; }
  }
  if (s === 3) {
    const probs = dsRecipientProblems();
    if (probs.count) { simToast('Fix ' + probs.count + ' recipient problem' + (probs.count === 1 ? '' : 's') + ' before continuing.'); dsRenderRoot(); return; }
  }
  return dsNextWizardStepNow(s);
}
function dsNextWizardStepNow(s) {
  if (s === 2) dsMark('ds_c1_3');
  if (s === 3) dsMark('ds_c2_1');
  dsState.wizardStep = s;
  dsRenderRoot();
}

function dsSendEnvelopeFinal() {
  if (!dsState.wizardData) dsResetWizard();

  /* Same reasoning as dsNextWizardStep: the button is disabled in the markup,
     but a walkthrough or a stale DOM node could still reach this directly, and
     an envelope going out with invented contents is worse than a refused click.
     Nothing is substituted here any more — what you built is what gets sent. */
  const problem = dsStep4Problem();
  if (problem) { simToast(problem); return; }

  const d = dsState.wizardData;
  const validRecips = (d.recipients || []).filter(r => (r.name || '').trim() && (r.email || '').trim());

  // Heads-Up validation before launching envelope
  const unassigned = validRecips.filter(dsRecipientSigns).filter(r => !(d.fields || []).some(f => f.recipientId === r.id));
  if (unassigned.length > 0) {
    dsConfirm({
      title: 'Heads-Up: Signer Missing Fields',
      /* dsConfirm shows the body as plain text */
      body: unassigned.map(r => r.name || r.role).join(', ') + ' is set to "Needs to Sign" but has 0 signature/initial fields on this envelope. Would you like to auto-place standard fields before sending?',
      confirmLabel: '✨ Auto-Place Fields & Send',
      cancelLabel: 'Review in Step 3',
      onConfirm: () => {
        dsAutoPlaceAllStandardFields();
        setTimeout(dsSendEnvelopeFinal, 100);
      },
      onCancel: () => {
        dsNextWizardStep(3);
      }
    });
    return;
  }

  const rem = Object.assign({ enabled: true, firstDays: 2, repeatDays: 3, expireDays: 120, warnDays: 3 }, d.reminders || {});

  /* If resuming an existing draft, update it in-place to 'waiting' status so it
     leaves Drafts and appears in Sent. Otherwise assign a new ID from sequence. */
  const targetId = d.resumeDraftId || ('ENV-' + DS_TODAY.slice(0, 4) + '-' + (9100 + dsSentSeq++));
  const newEnv = {
    id: targetId,
    subject: d.subject,
    type: 'Real Estate Purchase',
    sender: (SCApp && SCApp.currentUser && SCApp.currentUser()
      ? SCApp.currentUser().name : 'Alex Rivera') + ' (VA)',
    status: 'waiting',
    createdDate: DS_TODAY,
    closingDate: '2026-09-01',
    documents: [...d.documents],
    /* validRecips, not d.recipients: an untouched blank row in step 2 used to
       ship with the envelope as a nameless recipient with no address. */
    recipients: validRecips.map(r => Object.assign({}, r, { status: r.order === 1 ? 'sent' : 'pending' })),
    fields: [...(d.fields || [])],
    reminders: rem
  };
  /* B-6 fix: persist via override layer, not volatile array. */
  dsSetEnvelopeOverride(targetId, newEnv);

  /* B-2 fix: marks moved here from dsWizardStep4HTML (the render function). */
  dsMark('ds_c1_3');
  dsMark('ds_c1_4');
  /* The envelope is sent, so there is nothing left to discard. */
  dsState.wizardBaseline = JSON.stringify(dsState.wizardData);

  dsResetWizard();
  simToast(`Envelope ${targetId} sent! Notification emails triggered.`, { tone: 'good', duration: 4000 });
  dsGoto('envelopes');
}

/* ==================== ENVELOPE DETAIL ==================== */
function dsEnvelopeDetailHTML() {
  /* B-6 fix: reads through override layer, not volatile array. */
  const env = dsGetEnvelope(dsState.activeEnvId);
  if (!env) return <p className="ds-empty-p">Envelope not found.</p>;

  const rem = env.reminders;
  const remText = rem && rem.enabled
    ? `Expires ${dsComputeExpiryDate(env.createdDate, rem.expireDays)} \u00b7 Reminder every ${rem.repeatDays}d`
    : (env.status === 'expired' ? 'Expired' : '—');

  const signers = (env.recipients || []).filter(r => r.action !== 'Receives a Copy');
  const recipRows = (env.recipients || []).map(r => {
    const statusClass = r.status === 'completed' || r.status === 'signed' ? 'completed'
      : r.status === 'voided' ? 'voided'
      : r.status === 'expired' ? 'expired'
      : r.status === 'authfail' ? 'voided'
      : 'waiting';
    const isPending = r.status !== 'completed' && r.status !== 'signed' && r.status !== 'voided' && r.status !== 'authfail' && env.status !== 'voided' && env.status !== 'draft';

    const authTag = r.accessCode ? <span className="ds-badge primary ds-badge-xs" title="Access Code Protected">{dsIcon('lock', 10)} Code</span>
      : r.smsAuth ? <span className="ds-badge primary ds-badge-xs" title="SMS Authentication">{dsIcon('smartphone', 10)} SMS</span>
      : r.idv ? <span className="ds-badge green ds-badge-xs" title="ID Verification">{dsIcon('shield', 10)} IDV</span> : '';
    const privTag = r.privateMessage ? <span className="ds-badge yellow ds-badge-xs" title="Private Message Included">{dsIcon('mail', 10)} Private Note</span> : '';
    const privBox = r.privateMessage ? <div style={{ fontSize: '11.5px', color: '#854d0e', background: '#fef9c3', padding: '4px 8px', borderRadius: '4px', marginTop: '4px', border: '1px solid #fef08a', lineHeight: '1.4' }}><b>Private Note:</b> "{r.privateMessage}"</div> : '';
    const witTag = r.action === 'Witness' ? <span className="ds-recip-subnote">(Witness)</span> : '';
    const reminderTag = r.reminderSent ? <span className="ds-badge yellow ds-badge-xs" style={{ background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a', fontWeight: '700', padding: '2px 8px' }} title="Reminder Notification Resent">{dsIcon('mail', 10)} Reminder Sent {r.reminderTime || 'Just now'}</span> : '';
    const correctedTag = r.correctedSent ? <span className="ds-badge green ds-badge-xs" style={{ background: '#dcfce7', color: '#15803d', border: '1px solid #86efac', fontWeight: '700' }} title="Corrected & Resent">{dsIcon('check', 10)} Invitation Resent {r.correctedTime || 'Just now'}</span> : '';
    const rowStyle = r.correctedSent
      ? { style: css('background:#f0fdf4;border:1.5px solid #86efac;border-radius:8px;padding:12px 14px;') }
      : (r.reminderSent
        ? { style: css('background:#fffbeb;border:1.5px solid #fde047;border-radius:8px;padding:12px 14px;') }
        : {});

    return <div className="ds-recipient-row" {...rowStyle}>

        <div className="ds-recipient-order">Order {r.order}</div>
        <div className="ds-recipient-info">
          <b>
            {r.name}
            {' '}
            <span className="ds-recip-subnote">({r.role})</span>
            {' '}
            {authTag}
            {' '}
            {privTag}
            {' '}
            {witTag}
            {' '}
            {reminderTag}
            {' '}
            {correctedTag}
          </b>
          {' '}
          <span style={css(r.correctedSent ? 'color:#15803d;font-weight:600;' : r.reminderSent ? 'color:#854d0e;font-weight:600;' : '')}>
            {r.email}
            {r.correctedSent ? <> <span style={{ color: '#166534', fontSize: '11px', fontWeight: '700' }}>(✓ Resent)</span></> : r.reminderSent ? <> <span style={{ color: '#a16207', fontSize: '11px', fontWeight: '700' }}>(✓ Reminder Resent)</span></> : ''}
          </span>
          {' '}
          {privBox}
        </div>
        <div className="ds-recip-action-col">
          <div>
            <span className={`ds-badge ${statusClass}`}>{r.status === 'authfail' ? 'Auth Failed' : dsStatusLabel(r.status || 'waiting')}</span>
          </div>
          <div className="ds-recip-subnote">{r.action}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
            {isPending ? <button type="button" className="ds-btn sm ds-recip-resend-btn" onClick={() => dsActionResendRecipient(env.id, r.id)}>Resend</button> : ''}
            {' '}
            {isPending && !dsDemoMode() ? <button type="button" className="ds-btn sm" title={`Simulate signing as ${r.name} (Training Tool)`} onClick={() => dsPromptSimulateSigner(env.id, r.name)}>{dsIcon('pen', 13)}</button> : ''}
          </div>
        </div>
      </div>;
  });

  // Derived fields summary for all 86 envelopes
  let fieldsSummary = '';
  if (env.fields && env.fields.length) {
    /* Buckets are exclusive and tested in this order on purpose. "Date Signed" contains
       the string "Signed", so a /sig/i test counted every date field as a signature as
       well — ENV-2026-9041 reported "8 signature fields" over 4, and the leftover
       arithmetic then lost four initials. Date first, then initials, then signature. */
    const kind = f => {
      const t = (f.type || '') + ' ' + (f.label || '');
      if (/date/i.test(t)) return 'date';
      if (/init/i.test(t)) return 'initial';
      if (/sign/i.test(t)) return 'signature';
      return 'other';
    };
    const n = k => env.fields.filter(f => kind(f) === k).length;
    const sigCount = n('signature'), dateCount = n('date'), initCount = n('initial'), otherCount = n('other');
    const parts = [`${sigCount} signature field${sigCount === 1 ? '' : 's'}`,
                   `${dateCount} date signed field${dateCount === 1 ? '' : 's'}`];
    if (initCount) parts.push(`${initCount} initial field${initCount === 1 ? '' : 's'}`);
    if (otherCount) parts.push(`${otherCount} other field${otherCount === 1 ? '' : 's'}`);
    fieldsSummary = `${parts.join(', ')} assigned across ${signers.length} recipient${signers.length === 1 ? '' : 's'}.`;
  } else {
    /* No fields on the envelope means no fields on the document. This branch used to
       invent a plausible-sounding count, so the panel asserted tags a trainee would
       then fail to find anywhere in the file. */
    fieldsSummary = 'No fields placed on this envelope.';
  }

  // Status Action Buttons (All 8 statuses supported without dead states)
  let actionButtons = '';
  if (env.status === 'waiting') {
    actionButtons = <>
      {' '}
      <button className="ds-btn primary" id="dsBtnSendReminder" onClick={() => dsActionResend(env.id)}>{dsIcon('mail')} Send Reminder</button>
      {' '}
      <button className="ds-btn" id="dsBtnCorrectEnv" onClick={() => dsActionCorrect(env.id)}>{dsIcon('edit')} Correct Envelope</button>
      {' '}
      <button className="ds-btn danger" id="dsBtnVoidEnv" onClick={() => dsActionVoid(env.id)}>{dsIcon('ban')} Void</button>
      {' '}
      <button className="ds-btn" onClick={() => dsOpenAuditModal(env.id)}>{dsIcon('history')} History</button>
      {' '}
      <button className="ds-btn" onClick={() => dsPromptMoveFolder(env.id)}>{dsIcon('folder')} Move to Folder</button>
      {' '}
      <button className="ds-btn" onClick={() => dsActionDelete(env.id)}>{dsIcon('trash')} Delete</button>
    </>;
  } else if (env.status === 'completed') {
    actionButtons = <>
      {' '}
      <button className="ds-btn primary" onClick={() => dsViewEnvelopeDoc(env.id, 0)}>{dsIcon('eye')} View Document</button>
      {' '}
      <button className="ds-btn" id="dsBtnViewCertificate" onClick={() => dsOpenCertificateModal(env.id)}>{dsIcon('award')} Certificate of Completion</button>
      {' '}
      <button className="ds-btn" onClick={() => dsSaveEnvelopeAsTemplate(env.id)}>{dsIcon('fileText')} Save as Template</button>
      {' '}
      <button className="ds-btn" onClick={() => dsActionDownload(env.id)}>{dsIcon('download')} Download PDF</button>
      {' '}
      <button className="ds-btn" onClick={() => dsOpenAuditModal(env.id)}>{dsIcon('history')} History</button>
      {' '}
      <button className="ds-btn" onClick={() => dsPromptMoveFolder(env.id)}>{dsIcon('folder')} Move to Folder</button>
      {' '}
      <button className="ds-btn" onClick={() => dsActionDelete(env.id)}>{dsIcon('trash')} Delete</button>
    </>;
  } else if (env.status === 'draft') {
    actionButtons = <>
      {' '}
      <button className="ds-btn primary" onClick={() => dsResumeDraft(env.id)}>{dsIcon('edit')} Continue Editing</button>
      {' '}
      <button className="ds-btn" onClick={() => dsPromptMoveFolder(env.id)}>{dsIcon('folder')} Move to Folder</button>
      {' '}
      <button className="ds-btn danger" onClick={() => dsActionDelete(env.id)}>{dsIcon('trash')} Delete Draft</button>
    </>;
  } else if (env.status === 'voided') {
    actionButtons = <>
      {' '}
      <button className="ds-btn primary" onClick={() => dsDuplicateEnvelope(env.id)}>{dsIcon('copy')} Duplicate as New</button>
      {' '}
      <button className="ds-btn" onClick={() => dsOpenAuditModal(env.id)}>{dsIcon('history')} View History</button>
      {' '}
      <button className="ds-btn" onClick={() => dsPromptMoveFolder(env.id)}>{dsIcon('folder')} Move to Folder</button>
      {' '}
      <button className="ds-btn" onClick={() => dsActionDelete(env.id)}>{dsIcon('trash')} Delete</button>
    </>;
  } else if (env.status === 'expired') {
    actionButtons = <>
      {' '}
      <button className="ds-btn primary" onClick={() => dsResendExpired(env.id)}>{dsIcon('refresh')} Resend as New</button>
      {' '}
      <button className="ds-btn" onClick={() => dsDuplicateEnvelope(env.id)}>{dsIcon('copy')} Duplicate</button>
      {' '}
      <button className="ds-btn" onClick={() => dsOpenAuditModal(env.id)}>{dsIcon('history')} View History</button>
      {' '}
      <button className="ds-btn" onClick={() => dsActionDelete(env.id)}>{dsIcon('trash')} Delete</button>
    </>;
  } else if (env.status === 'declined') {
    actionButtons = <>
      {' '}
      <button className="ds-btn primary" onClick={() => dsViewDeclineReason(env.id)}>{dsIcon('alert')} View Decline Reason</button>
      {' '}
      <button className="ds-btn" onClick={() => dsDuplicateEnvelope(env.id)}>{dsIcon('copy')} Duplicate as New</button>
      {' '}
      <button className="ds-btn" onClick={() => dsOpenAuditModal(env.id)}>{dsIcon('history')} View History</button>
      {' '}
      <button className="ds-btn" onClick={() => dsActionDelete(env.id)}>{dsIcon('trash')} Delete</button>
    </>;
  } else if (env.status === 'authfail') {
    actionButtons = <>
      {' '}
      <button className="ds-btn primary" onClick={() => dsActionCorrect(env.id)}>{dsIcon('edit')} Correct Recipient</button>
      {' '}
      <button className="ds-btn" onClick={() => dsActionResend(env.id)}>{dsIcon('mail')} Resend</button>
      {' '}
      <button className="ds-btn" onClick={() => dsOpenAuditModal(env.id)}>{dsIcon('history')} View History</button>
      {' '}
      <button className="ds-btn" onClick={() => dsActionDelete(env.id)}>{dsIcon('trash')} Delete</button>
    </>;
  } else if (env.status === 'deleted') {
    actionButtons = <>
      {' '}
      <button className="ds-btn primary" onClick={() => dsRestoreEnvelope(env.id)}>{dsIcon('restore')} Restore to Agreements</button>
      {' '}
      <button className="ds-btn danger" onClick={() => dsConfirmPurge(env.id)}>{dsIcon('trash')} Delete Permanently</button>
    </>;
  }

  return <>
    <div className="ds-detail-back" onClick={() => dsGoto('envelopes')}>← Back to Agreements</div>
    <div className="ds-detail-head">
      <div>
        <h2 className="ds-page-title">{env.subject}</h2>
        <div className="ds-detail-sub">Envelope ID: <b>{env.id}</b> {' ·  Created:'} {env.createdDate} {' ·  Sent by:'} {env.sender} {' · '} {remText}</div>
      </div>
      {' '}
      <span className={`ds-badge ${env.status} ds-detail-badge`}>{dsStatusLabel(env.status)}</span>
    </div>
    {' '}
    {env.statusNote ? <div className="ds-banner danger" style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '12px 16px', margin: '12px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '16px' }}>⚠️</span>
        {' '}
        <div>
          <b style={{ color: '#991b1b' }}>Delivery Alert:</b>
          {' '}
          <span style={{ color: '#b91c1c', fontSize: '13px' }}>{env.statusNote}</span>
        </div>
      </div> : ''}
    {' '}
    {env.correctedAt ? <div id="dsCorrectedBanner" className="ds-banner success" style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '12px 16px', margin: '12px 0', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '50%', background: '#10b981', color: '#fff', fontWeight: '700', fontSize: '14px' }}>✓</span>
        {' '}
        <div style={{ flex: '1' }}>
          <div style={{ fontWeight: '700', color: '#166534', fontSize: '13.5px' }}>{'Envelope Corrected & Fresh Signing Invitation Dispatched'}</div>
          <div style={{ color: '#15803d', fontSize: '12.5px', marginTop: '2px' }}>
            A fresh invitation email was successfully delivered to
            {' '}
            <b>{env.recipients[0]?.name || 'Recipient'}</b>
            {' '}
            at
            {' '}
            <code>{env.recipients[0]?.email || ''}</code>
            . Delivery failure cleared; envelope is actively waiting for signature.
          </div>
        </div>
        {' '}
        <span className="ds-badge green ds-badge-xs">Sent Just now</span>
      </div> : ''}
    {' '}
    {env.lastReminderSent ? <div id="dsReminderBanner" className="ds-banner success" style={{ background: '#fefce8', border: '1.5px solid #fde047', borderRadius: '8px', padding: '12px 16px', margin: '12px 0', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '50%', background: '#eab308', color: '#fff', fontWeight: '700', fontSize: '14px' }}>{dsIcon('mail', 14)}</span>
        {' '}
        <div style={{ flex: '1' }}>
          <div style={{ fontWeight: '700', color: '#854d0e', fontSize: '13.5px' }}>✓ Reminder Notification Dispatched Live</div>
          <div style={{ color: '#a16207', fontSize: '12.5px', marginTop: '2px' }}>
            Reminder notification email was successfully resent to
            {' '}
            <b>{env.lastReminderSent.recipients || 'Sarah Johnson'}</b>
            . Event recorded in Envelope Activity and Audit Trail below.
          </div>
        </div>
        {' '}
        <span className="ds-badge yellow ds-badge-xs">Sent Just now</span>
      </div> : ''}
    {' '}
    {' '}
    <div className="ds-action-bar">{actionButtons}</div><DsAfterBar />
    {' '}
    {' '}
    <div className="ds-panel" id="dsDetailRecipientsPanel">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <h4 style={{ margin: '0' }}>{'Recipients & Signing Status Timeline'}</h4>
        {' '}
        {env.correctedAt ? <span className="ds-badge green" style={{ fontSize: '11.5px', padding: '3px 8px', fontWeight: '600' }}>✓ Typo Corrected · Dispatched</span> : ''}
        {' '}
        {env.lastReminderSent ? <span className="ds-badge yellow" style={{ fontSize: '11.5px', padding: '3px 8px', fontWeight: '600' }}>✓ Reminder Resent · Dispatched</span> : ''}
      </div>
      <div className="ds-recipients-list">{recipRows}</div>
      <div className="ds-fields-summary-box">{dsIcon('pin', 14)} <span><b>Fields Placed:</b> {fieldsSummary}</span></div>
    </div>
    {' '}
    {' '}
    <div className="ds-panel" id="dsDetailAuditPanel">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
        <h4 style={{ margin: '0', display: 'flex', alignItems: 'center', gap: '8px' }}>
          {dsIcon('history', 15)}
          {' '}
          {'Envelope Activity & Audit Trail'}
          {' '}
          {dsDemo.auditLogs[env.id] && dsDemo.auditLogs[env.id].length ? <span className="ds-badge green ds-badge-xs" style={{ fontSize: '10.5px', fontWeight: '700' }}>✓ Live Activity Logged</span> : ''}
        </h4>
        {' '}
        <button type="button" className="ds-btn sm" onClick={() => dsOpenAuditModal(env.id)}>View Full Audit Trail →</button>
      </div>
      <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 14px' }}>
        {(function() {
          const allLogs = typeof dsGetAuditLogs === 'function' ? dsGetAuditLogs(env.id) : [];
          const recentLogs = allLogs.slice().reverse().slice(0, 4);
          if (!recentLogs.length) return <p style={{ color: '#64748b', fontSize: '12px', margin: '4px 0' }}>No audit events recorded yet.</p>;
          return recentLogs.map((l, idx) => {
            const isLive = l.action.includes('Reminder') || l.action.includes('Corrected') || l.action.includes('Voided') || l.action.includes('Restored');
            const isBorder = idx < recentLogs.length - 1 ? 'border-bottom:1px solid #e2e8f0;' : '';
            return <div style={css(`display:flex;align-items:flex-start;gap:12px;padding:8px 0;${isBorder}font-size:12.5px;`)}>
            <span style={{ fontFamily: 'monospace', fontSize: '11px', color: '#64748b', minWidth: '135px', whiteSpace: 'nowrap', paddingTop: '2px' }}>{l.timestamp}</span>
            {' '}
            <div style={{ flex: '1' }}>
              <div style={{ fontWeight: '600', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>{l.action}</span>
                {' '}
                {isLive ? <span className="ds-badge green ds-badge-xs" style={{ fontSize: '10px', fontWeight: '700' }}>Live Update</span> : ''}
              </div>
              <div style={{ color: '#64748b', fontSize: '11.5px', marginTop: '1px' }}>
                Actor:
                {' '}
                <b>{l.actor}</b>
                {' '}
                · IP:
                {' '}
                <code>{l.ip}</code>
                {/* (" — " in one text piece, as the plain page has it: split in two, the text is a fraction wider) */}
                {l.details ? <>{' — '}<span style={{ color: '#334155' }}>{l.details}</span></> : ' '}
              </div>
            </div>
          </div>;
          });
        })()}
      </div>
    </div>
    {' '}
    {' '}
    <div className="ds-panel ds-detail-doc-panel">
      <h4>Documents ({env.documents.length})</h4>
      <div className="ds-doc-chips">
        {env.documents.map((d, i) => <>
          {' '}
          <button type="button" className="ds-doc-chip" onClick={() => dsViewEnvelopeDoc(env.id, i)}>
            <span>{dsIcon('file')}</span>
            {' '}
            <span className="ds-doc-chip-name">{d.name}</span>
            {' '}
            <span className="ds-doc-chip-pages">{d.pages ? `(${d.pages}${d.pages === 1 ? ' page' : ' pages'})` : ''}</span>
            {' '}
            <span className="ds-doc-chip-action">{dsIcon('eye', 13)} View</span>
          </button>
        </>)}
      </div>
    </div>
    {' '}
    {' '}
    <div className="ds-panel">
      <h4>Email Message Details</h4>
      <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '14px 16px' }}>
        <div style={{ fontSize: '12.5px', color: '#64748b', marginBottom: '6px' }}><b style={{ color: '#1e293b' }}>Subject:</b> {env.subject}</div>
        {/* white-space: pre-line keeps the line breaks the page's template had around the message */}
        <div style={{ fontSize: '13px', color: '#334155', lineHeight: '1.6', whiteSpace: 'pre-line' }}>
          {'\n          '}<b style={{ color: '#1e293b' }}>Message:</b>{' ' + (env.message || `Please review and sign the attached documents for ${env.subject}. Thank you.`) + '\n        '}
        </div>
      </div>
    </div>
  </>;
}

/* ---------- Envelope Action Handlers ---------- */
function dsResumeDraft(envId) {
  const env = dsGetEnvelope(envId);
  if (!env) return;
  dsResetWizard();
  dsState.wizardData = {
    subject: env.subject || 'Draft Agreement',
    message: 'Please review and sign the attached document.',
    documents: env.documents && env.documents.length ? [...env.documents] : [{ name: 'Document.pdf', pages: 2 }],
    recipients: env.recipients && env.recipients.length ? env.recipients.map(r => Object.assign({}, r)) : [
      { id: 'wr1', name: '', email: '', role: 'Signer 1', action: 'Needs to Sign', order: 1 }
    ],
    fields: env.fields ? [...env.fields] : [],
    useSequentialOrder: true,
    resumeDraftId: envId
  };
  dsState.wizardBaseline = JSON.stringify(dsState.wizardData);
  dsSuppressMarks = true;
  dsGoto('new-envelope');
  dsSuppressMarks = false;
  simToast(`Resumed draft "${env.subject}".`, { tone: 'good' });
}

function dsDuplicateEnvelope(envId) {
  const env = dsGetEnvelope(envId);
  if (!env) return;
  dsResetWizard();
  dsState.wizardData = {
    subject: `Copy of ${env.subject}`,
    message: 'Please review and sign the attached document.',
    documents: env.documents && env.documents.length ? [...env.documents] : [{ name: 'Document.pdf', pages: 2 }],
    recipients: env.recipients && env.recipients.length ? env.recipients.map(r => Object.assign({}, r, { status: 'waiting' })) : [],
    fields: env.fields ? [...env.fields] : [],
    useSequentialOrder: true
  };
  dsState.wizardBaseline = JSON.stringify(dsState.wizardData);
  dsSuppressMarks = true;
  dsGoto('new-envelope');
  dsSuppressMarks = false;
  simToast(`Duplicated envelope as new draft: "Copy of ${env.subject}".`, { tone: 'good' });
}

function dsResendExpired(envId) {
  const env = dsGetEnvelope(envId);
  if (!env) return;
  const [ty, tm, td] = DS_TODAY.split('-').map(Number);
  const newClosing = new Date(Date.UTC(ty, tm - 1, td + 21)).toISOString().slice(0, 10);
  const updatedRecips = (env.recipients || []).map(r => Object.assign({}, r, {
    status: r.action === 'Receives a Copy' ? 'received' : 'waiting'
  }));

  dsSetEnvelopeOverride(envId, {
    status: 'waiting',
    statusNote: null,
    closingDate: newClosing,
    recipients: updatedRecips
  });

  dsAddAuditLog(envId, 'Envelope Re-issued & Resent', {
    text: `Expired envelope reactivated with a 21-day closing window (Closing: ${newClosing}). Fresh signing invitations sent to all pending recipients.`
  });

  simToast(`Envelope ${envId} re-sent as active with a 21-day signing window!`, { tone: 'good', duration: 4500 });
  dsRenderRoot();
}

function dsViewDeclineReason(envId) {
  const env = dsGetEnvelope(envId);
  const reason = env ? (env.statusNote || 'Recipient declined to sign stating terms required revision.') : 'Terms revision required.';
  dsConfirm({
    title: 'Decline Reason — ' + (env ? env.id : envId),
    body: `The recipient declined this envelope with the following note:\n\n"${reason}"\n\nYou can duplicate this envelope to adjust terms and re-send.`,
    confirmLabel: 'Duplicate & Re-send',
    danger: false,
    onConfirm: () => dsDuplicateEnvelope(envId)
  });
}

function dsActionDelete(envId) {
  const env = dsGetEnvelope(envId);
  dsConfirm({
    title: 'Move envelope to Deleted?',
    body: `Envelope "${env ? env.subject : envId}" will be moved to the Deleted folder. You can restore it later from the Deleted view.`,
    confirmLabel: 'Move to Deleted',
    danger: true,
    onConfirm: () => {
      dsSetEnvelopeOverride(envId, { status: 'deleted' });
      simToast(`Envelope ${envId} moved to Deleted.`, { tone: 'good' });
      if (dsState.view === 'envelope-detail') dsGoto('envelopes');
      else dsRenderRoot();
    }
  });
}

function dsSaveAsTemplate(envId) {
  const env = dsGetEnvelope(envId);
  if (!env) return;
  if (!dsDemo.templates) dsDemo.templates = [];
  const tmplId = 'TMPL-CUSTOM-' + (dsDemo.templates.length + 1);
  const newTmpl = {
    id: tmplId,
    name: env.subject + ' (Template)',
    category: env.type || 'Custom',
    description: `Template generated from envelope ${env.id}. Standard document roles and workflow pre-configured.`,
    documentsCount: (env.documents || []).length || 1,
    recipients: (env.recipients || []).map(r => r.role || r.name),
    usageCount: 0,
    lastUsed: null
  };
  dsDemo.templates.push(newTmpl);
  simToast(`Saved "${env.subject}" as a new template!`, { tone: 'good' });
}

function dsPromptResendModal(envId, recipId) {
  const env = dsGetEnvelope(envId);
  if (!env) return;

  closeLayer('dsResendModalWrap');

  const pendingRecips = (env.recipients || []).filter(r => r.status !== 'completed' && r.status !== 'signed' && r.status !== 'voided');
  
  const recipCheckboxes = pendingRecips.map(r => {
    const checked = !recipId || r.id === recipId;
    return <>
      {' '}
      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '9px 12px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', marginBottom: '6px', cursor: 'pointer', fontSize: '12.5px' }}>
        <input type="checkbox" name="dsResendRecip" value={r.id} {...(checked ? { defaultChecked: true } : {})} style={{ accentColor: 'var(--ds-cobalt,#4C00FB)', width: '15px', height: '15px' }} />
        {' '}
        <span style={{ flex: '1' }}><b>{r.name}</b> <span style={{ color: '#64748b' }}>({r.role}) · {r.email}</span></span>
        {' '}
        <span className="ds-badge yellow ds-badge-xs">{dsStatusLabel(r.status || 'waiting')}</span>
      </label>
    </>;
  });

  openLayer('dsResendModalWrap', <div className="ds-modal-backdrop" id="dsResendModalWrap"><div className="ds-modal-card" style={{ maxWidth: '540px' }}>
      <div className="ds-modal-head">
        <div>
          <h3 className="ds-adopt-head-wrap" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>{dsIcon('mail', 16)} Send Reminder Notification</h3>
          <div className="ds-audit-actor">{env.subject} · #{env.id}</div>
        </div>
        {' '}
        <button type="button" className="ds-btn ds-cert-close-btn" onClick={() => closeLayer('dsResendModalWrap')}>{dsIcon('x', 13)}</button>
      </div>
      <div className="ds-modal-body" style={{ padding: '16px 20px' }}>
        <p style={{ fontSize: '13px', color: '#334155', margin: '0 0 12px', lineHeight: '1.5' }}>Select the signers who should receive an immediate email reminder notification to complete their signature:</p>
        <div style={{ marginBottom: '14px' }}>
          {(recipCheckboxes.length ? recipCheckboxes : null) || <p style={{ color: '#64748b', fontSize: '12px' }}>All signers have already completed their signatures.</p>}
        </div>
        <div style={{ marginBottom: '14px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#1e293b', marginBottom: '5px' }}>Personalized Reminder Note</label>
          {' '}
          <textarea id="dsResendMessage" rows="3" className="ds-input" style={{ width: '100%', padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '12.5px', fontFamily: 'inherit', boxSizing: 'border-box' }} placeholder="Add a custom note to the reminder email..." defaultValue={'Hello, this is a reminder to review and sign the ' + env.subject + '. Please reach out if you have any questions before signing.'} />
        </div>
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '6px', padding: '8px 12px', fontSize: '11.5px', color: '#166534', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {dsIcon('check', 14)}
          {' '}
          <span>Audit trail event with exact timestamp and IP will be recorded automatically in Envelope History.</span>
        </div>
      </div>
      <div className="ds-modal-foot" style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
        <button type="button" className="ds-btn" onClick={() => closeLayer('dsResendModalWrap')}>Cancel</button>
        {' '}
        <button type="button" className="ds-btn primary" onClick={() => dsConfirmSendReminder(env.id)}>Send Reminder Now »</button>
      </div>
    </div></div>);
  if (typeof SimEngine !== 'undefined' && SimEngine.walkActive && SimEngine.walkActive()) {
    SimEngine.sync();
  }
}

function dsConfirmSendReminder(envId) {
  const env = dsGetEnvelope(envId);
  if (!env) return;
  const checkboxes = document.querySelectorAll('#dsResendModalWrap input[name="dsResendRecip"]:checked');
  const selectedIds = Array.from(checkboxes).map(cb => cb.value);
  const msg = (document.getElementById('dsResendMessage')?.value || '').trim();

  if (!selectedIds.length) {
    simToast('Please select at least one recipient to receive a reminder.', { tone: 'bad' });
    return;
  }

  const names = [];
  const updatedRecips = (env.recipients || []).map(r => {
    if (selectedIds.indexOf(r.id) !== -1) {
      names.push(r.name);
      return Object.assign({}, r, { reminderSent: true, reminderTime: 'Just now' });
    }
    return Object.assign({}, r);
  });
  dsSetEnvelopeOverride(envId, { recipients: updatedRecips });

  const namesStr = names.join(', ');
  dsAddAuditLog(envId, 'Reminder Email Notification Sent', {
    text: 'Resent notification email to ' + namesStr + (msg ? ': "' + msg + '"' : '')
  });

  dsSetEnvelopeOverride(envId, {
    recipients: updatedRecips,
    lastReminderSent: {
      recipients: namesStr,
      time: 'Just now',
      timestamp: Date.now()
    }
  });

  dsMark('ds_c5_2');
  if (envId === 'ENV-2026-9041') dsMark('ds_l02_remind_sarah');
  closeLayer('dsResendModalWrap');

  simToast(`✓ Reminder dispatched to ${namesStr}! Envelope audit log updated.`, { tone: 'good', duration: 4000 });
  dsRenderRoot();

  if (typeof SimEngine !== 'undefined' && SimEngine.walkActive && SimEngine.walkActive()) {
    const cur = SimEngine.currentStep();
    if (cur && (cur.checklistId === 'ds_c5_2' || cur.checklistId === 'ds_l02_remind_sarah')) {
      SimEngine.stepCompleted();
    }
  }
}

function dsActionResendRecipient(envId, recipId) {
  dsPromptResendModal(envId, recipId);
}

/* -- Envelope Actions (B-8: all alert/prompt replaced with toasts + in-page forms) -- */
function dsActionResend(envId) {
  dsPromptResendModal(envId);
}

function dsActionCorrect(envId) {
  const env = dsGetEnvelope(envId);
  if (!env) return;
  const formId = 'dsCorrectForm-' + envId;
  if (document.getElementById(formId)) return;   /* already open */
  const bar = document.querySelector('.ds-action-bar');
  if (!bar) return;

  /* Correcting an envelope cannot touch anyone who has already signed. Their
     signature is bound to the name and address that were on the envelope when
     they signed it; changing either afterwards would invalidate the certificate.
     Docusign enforces this, and a VA who learns the rule here will not ask a
     client why the correction "did not go through". */
  const signed = r => r.status === 'completed' || r.status === 'signed';

  const rows = env.recipients.map((r, i) => {
    const locked = signed(r);
    return <div className={`ds-corr-row${locked ? ' locked' : ''}`}>
        <label htmlFor={`dsCorrectEmail-${i}`}>
          {r.name}
          {' '}
          <span>({r.role})</span>
          {' '}
          {locked ? <span className="ds-corr-tag">{dsIcon('check', 12)}Signed — locked</span> : ''}
        </label>
        {' '}
        <input type="text" id={`dsCorrectName-${i}`} defaultValue={r.name} placeholder="Full name" {...(locked ? { disabled: true } : {})} />
        {' '}
        <Live>{() => { const fb = dsCorrFb(i); return <input type="email" id={`dsCorrectEmail-${i}`} defaultValue={r.email} placeholder="name@example.com" {...(locked ? { disabled: true } : {})} style={fb ? { borderColor: fb.color } : undefined} onInput={(event) => dsOnCorrectEmailInput(event.currentTarget, envId, i)} onKeyDown={(event) => { if(event.key==='Enter'){event.preventDefault();dsCorrectSubmit(envId);} }} />; }}</Live>
        {' '}
        <Live>{() => { const fb = dsCorrFb(i); return <div id={`dsCorrectEmailFeedback-${i}`} className="ds-corr-feedback" style={{ fontSize: '12px', marginTop: '4px', fontWeight: '500', display: fb ? 'block' : 'none', ...(fb ? { color: fb.color } : {}) }}>{fb ? fb.html : null}</div>; }}</Live>
      </div>;
  });

  const editable = env.recipients.filter(r => !signed(r)).length;

  dsAfterBar(formId, <div id={formId} className="ds-panel ds-corr">
    <h4>Correct envelope {envId}</h4>
    <p className="ds-corr-lede">
      Update the name or email of anyone who has not signed yet. Recipients who have already signed are locked: their signature is bound to the details that were on the envelope at the time.
    </p>
    {' '}
    {editable ? rows : <>
      {rows}
      <p className="ds-corr-none">{dsIcon('alert', 14)}Every recipient has already signed. There is nothing left to correct on this envelope.</p>
    </>}
    {' '}
    <div className="ds-corr-foot">
      <button type="button" className="ds-btn primary" id={`dsBtnCorrectSubmit-${envId}`} {...(editable ? {} : { disabled: true })} onClick={() => dsCorrectSubmit(envId)}>{'Save & Resend'}</button>
      {' '}
      <button type="button" className="ds-btn" onClick={() => { dsRemoveAfterBar(formId); if(typeof SimEngine !== 'undefined' && SimEngine.sync) SimEngine.sync(); }}>Cancel</button>
    </div>
  </div>);

  const email0 = document.getElementById('dsCorrectEmail-0');
  if (email0 && envId === 'ENV-2026-8812') {
    dsOnCorrectEmailInput(email0, envId, 0);
  } else if (typeof SimEngine !== 'undefined' && SimEngine.sync) {
    SimEngine.sync();
  }
}

/* Forms opened right under the envelope's action bar (Correct, Void): the newest one
   comes first, as bar.after() put it; they go when the screen is drawn again. */
function dsAfterBar(id, el) { const st = regionState('root'); st.afterBar = [{ id, el }].concat(st.afterBar || []); draw(); }
function dsRemoveAfterBar(id) { const st = regionState('root'); st.afterBar = (st.afterBar || []).filter(x => x.id !== id); draw(); }
function DsAfterBar() {
  return <Live>{() => (regionState('root').afterBar || []).map(x => <Fragment key={x.id}>{x.el}</Fragment>)}</Live>;
}
/* the feedback under a corrected email, and the field's border, as set in place */
function dsCorrFb(i) { return (regionState('root').corrFb || {})[i] || null; }

function dsOnCorrectEmailInput(inputEl, envId, i) {
  if (envId === 'ENV-2026-8812' && i === 0) {
    const val = (inputEl.value || '').trim().toLowerCase();
    const fb = document.getElementById('dsCorrectEmailFeedback-' + i);
    const isRepaired = val.endsWith('@gmail.com') && !val.includes('gmial');
    if (fb) {
      const st = regionState('root');
      let k;
      if (isRepaired) {
        k = { color: '#107c41', html: <>✓ Domain corrected to <b>@gmail.com</b>{'. Ready to click "Save & Resend".'}</> };
      } else if (val.includes('gmial')) {
        k = { color: '#c53929', html: '⚠ Typo detected: "gmial.com" must be changed to "gmail.com"' };
      } else {
        k = { color: '#b06000', html: 'Type a valid address ending in @gmail.com' };
      }
      st.corrFb = { ...(st.corrFb || {}), [i]: k };
      draw();
    }
  }
  if (typeof SimEngine !== 'undefined' && SimEngine.sync) {
    SimEngine.sync();
  }
}

function dsCorrectSubmit(envId) {
  const env = dsGetEnvelope(envId);
  if (!env) return;
  const signed = r => r.status === 'completed' || r.status === 'signed';
  const updated = [];
  let changes = 0;
  let prevEmail = '';

  for (let i = 0; i < env.recipients.length; i++) {
    const r = env.recipients[i];
    if (signed(r)) { updated.push(Object.assign({}, r)); continue; }

    const emailEl = document.getElementById('dsCorrectEmail-' + i);
    const nameEl = document.getElementById('dsCorrectName-' + i);
    const email = emailEl ? emailEl.value.trim() : r.email;
    const name = nameEl ? nameEl.value.trim() : r.name;

    if (envId === 'ENV-2026-8812' && i === 0) {
      const lower = email.toLowerCase();
      if (lower.includes('gmial') || !lower.endsWith('@gmail.com')) {
        simToast('David Miller\'s email must be corrected to "@gmail.com" (e.g. david.m.freelance@gmail.com).', { tone: 'bad', duration: 4000 });
        if (emailEl) emailEl.focus();
        return;
      }
    }

    if (!dsEmailSyntaxOk(email)) {
      simToast('"' + email + '" is not a valid email address.');
      if (emailEl) emailEl.focus();
      return;
    }
    if (!name) {
      simToast('A recipient cannot be left without a name.');
      if (nameEl) nameEl.focus();
      return;
    }
    if (email !== r.email || name !== r.name) {
      changes++;
      prevEmail = r.email;
    }

    const updatedRecipient = Object.assign({}, r, {
      email: email,
      name: name,
      correctedSent: true,
      correctedTime: 'Just now'
    });
    if (envId === 'ENV-2026-8812' && i === 0) {
      delete updatedRecipient.deliveryStatus;
    }
    updated.push(updatedRecipient);
  }

  if (!changes) { simToast('Nothing was changed.'); return; }

  const formId = 'dsCorrectForm-' + envId;
  const formEl = document.getElementById(formId);

  dsSetEnvelopeOverride(envId, {
    recipients: updated,
    statusNote: null,
    deliveryStatus: null,
    correctedAt: 'Just now'
  });
  dsAddAuditLog(envId, 'Envelope Corrected & Invitations Resent', {
    text: changes + ' recipient detail(s) updated; signing invitation re-sent to ' + updated[0].email
  });

  if (formEl) dsRemoveAfterBar(formId);
  dsRenderRoot();

  simToast('Corrected! Fresh invitation sent to ' + updated[0].email, { tone: 'good', duration: 4000 });

  dsShowCorrectDispatchModal(envId, {
    recipientName: updated[0].name,
    recipientRole: updated[0].role,
    oldEmail: prevEmail,
    newEmail: updated[0].email
  });
}

function dsShowCorrectDispatchModal(envId, details) {
  closeLayer('dsDispatchModalWrap');

  const env = dsGetEnvelope(envId);
  const subject = env ? env.subject : 'Independent Contractor Agreement — Freelance VA';
  openLayer('dsDispatchModalWrap', <div id="dsDispatchModalWrap" className="ds-modal-backdrop" style={{ zIndex: '220' }} onClick={(event) => { if (event.target === event.currentTarget) dsCloseDispatchModal(); }}><div className="ds-modal-card" style={{ maxWidth: '560px', animation: 'dsFadeIn .2s ease-out', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.35)' }}>
      <div className="ds-modal-head" style={{ background: 'var(--ds-navy,#002738)', color: '#fff', padding: '16px 20px', borderBottom: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#10b981', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: '700' }}>✓</div>
          <div>
            <h3 style={{ margin: '0', fontSize: '16px', fontWeight: '600', color: '#fff' }}>Signing Invitation Dispatched</h3>
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>Envelope ID: {envId} · DocuSign Delivery Service</div>
          </div>
        </div>
        {' '}
        <button type="button" className="ds-btn ds-cert-close-btn" style={{ color: '#cbd5e1' }} onClick={() => dsCloseDispatchModal()}>{dsIcon('x', 14)}</button>
      </div>
      <div className="ds-modal-body" style={{ padding: '20px' }}>
        <div style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #edf2f7 100%)', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '16px', marginBottom: '16px', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '20px' }}>📨</span>
              {' '}
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a' }}>Fresh Email Notification Sent</span>
            </div>
            {' '}
            <span className="ds-badge green" style={{ fontSize: '11px', padding: '3px 8px', fontWeight: '600' }}>● DISPATCHED</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '8px 12px', fontSize: '12.5px', lineHeight: '1.6' }}>
            <div style={{ color: '#64748b', fontWeight: '600' }}>Recipient:</div>
            <div>
              <b>{details.recipientName}</b>
              {' '}
              <span style={{ color: '#64748b' }}>({details.recipientRole || 'Contractor'})</span>
            </div>
            <div style={{ color: '#64748b', fontWeight: '600' }}>Corrected Email:</div>
            <div>
              <span style={{ background: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: '4px', fontFamily: 'monospace', fontWeight: '700', border: '1px solid #86efac' }}>{'\n                ' + details.newEmail + '\n              '}</span>
              {' '}
              <span style={{ color: '#10b981', fontSize: '11px', marginLeft: '6px', fontWeight: '600' }}>✓ Resent</span>
            </div>
            <div style={{ color: '#64748b', fontWeight: '600' }}>Previous Error:</div>
            <div>
              <span style={{ textDecoration: 'line-through', color: '#94a3b8', fontFamily: 'monospace', fontSize: '12px' }}>{'\n                ' + details.oldEmail + '\n              '}</span>
              {' '}
              <span style={{ color: '#ef4444', fontSize: '11px', marginLeft: '6px' }}>(Bounced domain corrected)</span>
            </div>
            <div style={{ color: '#64748b', fontWeight: '600' }}>Subject Line:</div>
            <div style={{ color: '#334155' }}>Please DocuSign: {subject}</div>
            <div style={{ color: '#64748b', fontWeight: '600' }}>Delivery Protocol:</div>
            <div style={{ color: '#059669', fontSize: '12px' }}>DocuSign MTA · TLS 1.3 Encrypted · Response 250 OK</div>
          </div>
        </div>
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '6px', padding: '10px 14px', fontSize: '12px', color: '#166534', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '16px' }}>📋</span>
          {' '}
          <div>
            <b>Audit Trail Updated:</b>
            {' '}
            The correction has been recorded in the permanent envelope certificate. The "Delivery Failed" alert has been cleared.
          </div>
        </div>
      </div>
      <div className="ds-modal-foot" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
        <span style={{ fontSize: '12px', color: '#64748b' }}>The corrected invitation has been dispatched.</span>
        {' '}
        <button type="button" className="ds-btn primary" onClick={() => dsCloseDispatchModal()} style={{ fontWeight: '600' }}>View Updated Envelope →</button>
      </div>
    </div></div>);

  if (typeof SimEngine !== 'undefined' && SimEngine.sync) {
    SimEngine.sync();
  }
}

function dsCloseDispatchModal() {
  closeLayer('dsDispatchModalWrap');

  // Scroll to ensure the corrected banner and recipients list are front and center
  const targetEl = document.getElementById('dsCorrectedBanner') || document.getElementById('dsDetailRecipientsPanel') || document.querySelector('.ds-recipients-list');
  if (targetEl && targetEl.scrollIntoView) {
    targetEl.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  // Mark step done and notify walkthrough when user clicks "View Updated Envelope"
  dsMark('ds_c5_3');
}

function dsActionVoid(envId) {
  /* B-5/B-8: was prompt() with pre-filled reason + 'Superceded' typo. */
  const env = dsGetEnvelope(envId);
  if (!env) return;
  dsMark('ds_c5_4');
  const formId = 'dsVoidForm-' + envId;
  if (document.getElementById(formId)) return;
  const bar = document.querySelector('.ds-action-bar');
  if (!bar) return;
  dsAfterBar(formId, <div id={formId} className="ds-panel ds-corr">
    <h4>Void envelope {envId}</h4>
    <p className="ds-corr-lede">
      This instantly revokes every signing link. It cannot be undone, and the reason you give is recorded in the audit trail and shown to recipients — which is why Docusign insists on one.
    </p>
    {' '}
    <label className="ds-corr-label" htmlFor="dsVoidReason">Reason for voiding (required, at least 10 characters)</label>
    {' '}
    <textarea id="dsVoidReason" rows="3" className="ds-wiz-input" placeholder="e.g. Superseded by a revised purchase agreement dated today" onInput={() => dsVoidReasonInput()} />
    {' '}
    <Live>{() => <span className="ds-wiz-count" id="dsVoidHint">{regionState('root').voidHint || '10 characters minimum'}</span>}</Live>
    {' '}
    <div className="ds-corr-foot">
      <Live>{() => <button className="ds-btn danger-solid" id="dsVoidGo" disabled={regionState('root').voidGo != null ? regionState('root').voidGo : true} onClick={() => dsVoidSubmit(envId)}>Void envelope</button>}</Live>
      {' '}
      <button className="ds-btn" onClick={() => dsRemoveAfterBar(formId)}>Cancel</button>
    </div>
  </div>);
}
/* Live gate on the reason. Disabling the button is friendlier than rejecting
   on submit: the requirement is visible before anything is typed. */
function dsVoidReasonInput() {
  const ta = document.getElementById('dsVoidReason');
  const go = document.getElementById('dsVoidGo');
  const hint = document.getElementById('dsVoidHint');
  if (!ta || !go) return;
  const n = ta.value.trim().length;
  const st = regionState('root');
  st.voidGo = n < 10;
  if (hint) st.voidHint = n < 10
    ? (10 - n) + ' more character' + (10 - n === 1 ? '' : 's') + ' needed'
    : 'Recorded in the audit trail';
  draw();
}

function dsVoidSubmit(envId) {
  const reason = (document.getElementById('dsVoidReason') || {}).value || '';
  if (reason.trim().length < 10) {
    simToast('Enter a reason of at least 10 characters.');
    return;
  }
  /* B-6 fix: persist via override layer */
  const env = dsGetEnvelope(envId);
  if (!env) return;
  const voidedRecips = env.recipients.map(r => Object.assign({}, r, { status: 'voided' }));
  dsSetEnvelopeOverride(envId, { status: 'voided', recipients: voidedRecips, voidReason: reason.trim() });
  dsAddAuditLog(envId, 'Envelope Voided', { text: reason.trim() });
  dsMark('ds_c5_4');
  /* B-11 fix: 'Superceded' → 'Superseded' is fixed by removing the pre-filled prompt */
  simToast(`Envelope ${envId} voided. All signing links revoked.`, { tone: 'good' });
  dsRenderRoot();
}

function dsActionDownload(envId) {
  simToast(`Downloading completed document package for ${envId}...`, { duration: 3000 });
}

function dsActionDownloadCert(envId) {
  simToast(`Downloading Certificate of Completion for ${envId}...`, { duration: 3000 });
}


/* ==================== TEMPLATES (PHASE B / F8) ==================== */

function dsTemplatesHTML() {
  const q = (dsState.tmplQuery || '').trim().toLowerCase();
  const subView = dsState.tmplSubView || 'my';
  const all = dsAllTemplates();

  const list = all.filter(t => {
    if (!q) return true;
    return (t.name + ' ' + (t.category || '') + ' ' + (t.description || '')).toLowerCase().indexOf(q) > -1;
  });

  const cards = list.map(t => {
    const isCustom = !!t.custom;
    return <div className="ds-tpl-card">
        <div className="ds-tpl-head">
          <span className="ds-tpl-ico">{dsIcon('fileText', 18)}</span>
          {' '}
          <div className="ds-tpl-title">
            <b>{t.name} {isCustom ? <span className="ds-badge green ds-badge-xs">Custom</span> : ''}</b>
            {' '}
            <span className="ds-tpl-cat">{t.category || 'General'}</span>
          </div>
          {' '}
          <button type="button" className="ds-tpl-kebab" aria-label="More actions" onClick={() => dsOpenTemplate(t.id)}>{dsIcon('more', 18)}</button>
        </div>
        <p className="ds-tpl-desc">{t.description || ''}</p>
        <dl className="ds-tpl-meta">
          <div>
            <dt>Documents</dt>
            <dd>{t.documentsCount || (t.documents ? t.documents.length : 1)}</dd>
          </div>
          <div>
            <dt>Recipients</dt>
            <dd>{t.recipients.length}</dd>
          </div>
          {' '}
          {t.usageCount != null ? <div>
              <dt>Sent</dt>
              <dd>{t.usageCount}</dd>
            </div> : ''}
        </dl>
        <ul className="ds-tpl-recips">
          {t.recipients.map(r => <li>
              {dsIcon('user', 13)}
              {typeof r === 'string' ? r : (r.role || r.name)}
              {typeof r === 'object' && r.name ? ` (${r.name})` : ''}
            </li>)}
        </ul>
        <div className="ds-tpl-foot">
          <button type="button" className="ds-btn cta sm ds-tpl-use-btn" onClick={() => dsUseTemplate(t.id)}>Use</button>
          {' '}
          <button type="button" className="ds-btn sm" onClick={() => dsOpenTemplate(t.id)}>View / Edit</button>
        </div>
      </div>;
  });

  return <>
    {' '}
    {' '}
    <div className="ds-filterbar" style={{ marginBottom: '18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '1', maxWidth: '560px' }}>
        <div className="ds-searchpill" style={{ flex: '1' }}>
          {dsIcon('search', 16)}
          {' '}
          <input type="text" defaultValue={dsState.tmplQuery || ''} placeholder="Search My Templates" aria-label="Search templates" onInput={(event) => dsSetTemplateQuery(event.currentTarget.value)} />
          {' '}
          {dsState.tmplQuery ? <button type="button" aria-label="Clear search" onClick={() => dsSetTemplateQuery('')}>{dsIcon('x', 14)}</button> : ''}
        </div>
        {' '}
        <button type="button" className="ds-pill" onClick={() => simToast('Date filter')}>Date {dsIcon('caret', 14)}</button>
        {' '}
        <button type="button" className="ds-pill" onClick={() => simToast('Advanced search')}>Advanced search {dsIcon('caret', 14)}</button>
        {' '}
        {dsState.tmplQuery ? <button type="button" className="ds-clearlink" onClick={() => dsSetTemplateQuery('')}>Clear</button> : ''}
      </div>
      {' '}
      <button type="button" className="ds-help-btn" title="View density" onClick={() => simToast('Switched view density.')}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="4" y1="9" x2="20" y2="9"></line>
          <line x1="4" y1="15" x2="20" y2="15"></line>
          <circle cx="8" cy="9" r="2"></circle>
          <circle cx="16" cy="15" r="2"></circle>
        </svg>
      </button>
    </div>
    {' '}
    {list.length ? <div className="ds-tpl-grid">{cards}</div> : <>
      {' '}
      {' '}
      <div className="ds-empty-hero-layout">
        <div className="ds-empty-hero-art">
          <svg width="200" height="160" viewBox="0 0 200 160" fill="none">
            <rect x="35" y="25" width="90" height="120" rx="8" fill="#f0f4ff" stroke="#cbd5e1" strokeWidth="2"></rect>
            {' '}
            <line x1="50" y1="48" x2="105" y2="48" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round"></line>
            {' '}
            <line x1="50" y1="62" x2="112" y2="62" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round"></line>
            {' '}
            <line x1="50" y1="76" x2="95" y2="76" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round"></line>
            {' '}
            <line x1="50" y1="90" x2="108" y2="90" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round"></line>
            {' '}
            <path d="M25 95 Q 65 55, 135 25" stroke="#00c2cb" strokeWidth="2" strokeDasharray="4 4" fill="none"></path>
            {' '}
            <polygon points="135,22 150,26 140,36" fill="#00c2cb"></polygon>
            {' '}
            <path d="M25 115 Q 75 75, 155 45" stroke="#4f86f7" strokeWidth="2" strokeDasharray="4 4" fill="none"></path>
            {' '}
            <polygon points="155,42 170,46 160,56" fill="#4f86f7"></polygon>
          </svg>
        </div>
        <div className="ds-empty-hero-content">
          <h2>Resending the same envelopes?</h2>
          <p>Save documents, placeholder recipients and fields as a template so you can save time.</p>
          <div>
            <button type="button" className="ds-btn-primary" onClick={() => dsOpenTemplateBuilder()}>Create a Template</button>
            {' '}
            <a className="ds-link-secondary" onClick={() => simToast('Browse starter templates catalog')}>Browse starter templates</a>
          </div>
        </div>
      </div>
    </>}
    {' '}
    {' '}
    <div className="ds-pager" style={{ marginTop: '24px', borderTop: '1px solid var(--ds26-hairline)', paddingTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--ds24-muted)' }}><span>25 / Page</span> {dsIcon('caret', 12)}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: 'var(--ds26-ink-90)' }}>
        <span>Page 1</span>
        {' '}
        <div style={{ display: 'flex', gap: '4px' }}>
          <button type="button" className="ds-btn sm" disabled style={{ padding: '2px 6px' }}>‹</button>
          {' '}
          <button type="button" className="ds-btn sm" disabled style={{ padding: '2px 6px' }}>›</button>
        </div>
      </div>
    </div>
  </>;
}

function dsSetTmplSubView(v) {
  dsState.tmplSubView = v;
  dsSyncNav();
  dsRenderRoot();
}

function dsSetTemplateCat(c) { dsState.tmplCat = c; dsRenderRoot(); }
function dsSetTemplateQuery(q) {
  dsState.tmplQuery = q;
  const pos = document.activeElement && document.activeElement.selectionStart;
  dsRenderRoot();
  const next = document.querySelector('.ds-searchpill input');
  if (next) { next.focus(); if (pos != null && next.setSelectionRange) next.setSelectionRange(pos, pos); }
}

function dsOpenTemplate(tmplId) {
  dsState.activeTemplateId = tmplId;
  dsGoto('template-detail');
}

function dsTemplateFields(tmpl) {
  if (tmpl.fields && tmpl.fields.length) {
    const byRole = {};
    tmpl.fields.forEach(f => {
      const r = f.role || f.recipientId || 'Signer';
      (byRole[r] = byRole[r] || []).push(f.type || f.label || 'Field');
    });
    return (tmpl.recipients || []).map(r => {
      const roleName = typeof r === 'string' ? r : r.role;
      const signs = typeof r === 'object' ? dsRecipientSigns(r) : (/signer|sign|buyer|seller/i.test(r) && !/cc|copy/i.test(r));
      return {
        role: roleName,
        signs: signs,
        fields: byRole[roleName] || (signs ? ['Signature', 'Date Signed'] : [])
      };
    });
  }

  return (tmpl.recipients || []).map(r => {
    const roleName = typeof r === 'string' ? r : r.role;
    const signs = typeof r === 'object' ? dsRecipientSigns(r) : (/signer|sign|buyer|seller/i.test(r) && !/cc|copy/i.test(r));
    return {
      role: roleName,
      signs: signs,
      fields: signs
        ? ['Signature', 'Date Signed', 'Full Name'].concat(/broker|manager|lender/i.test(roleName) ? ['Title'] : [])
        : []
    };
  });
}

function dsTemplateDetailHTML() {
  const t = dsAllTemplates().find(x => x.id === dsState.activeTemplateId);
  if (!t) return <p>Template not found.</p>;
  const roles = dsTemplateFields(t);
  const totalFields = roles.reduce((n, r) => n + r.fields.length, 0);
  const isCustom = !!t.custom;

  return <>
    {' '}
    <button type="button" className="ds-backlink" onClick={() => dsGoto('templates')}>{dsIcon('arrowLeft', 15)} Templates</button>
    {' '}
    <div className="ds-pagehead">
      <h1 className="ds-page-title sm">{t.name} {isCustom ? <span className="ds-badge green ds-badge-xs">Custom</span> : ''}</h1>
      <div className="ds-pagehead-btns">
        {isCustom ? <>
          {' '}
          <button type="button" className="ds-btn" onClick={() => dsOpenTemplateBuilder(t.id)}>{dsIcon('edit', 15)} Edit Template</button>
          {' '}
          <button type="button" className="ds-btn danger" onClick={() => dsDeleteTemplate(t.id)}>{dsIcon('trash', 15)} Delete</button>
          {' '}
        </> : <>
          {' '}
          <button type="button" className="ds-btn" onClick={() => dsOpenTemplateBuilder(t.id, true)}>{dsIcon('copy', 15)} {'Duplicate & Edit'}</button>
          {' '}
        </>}
        {' '}
        <button type="button" className="ds-btn primary" onClick={() => dsUseTemplate(t.id)}>Use Template</button>
      </div>
    </div>
    <p className="ds-pagelede">{t.description}</p>
    <div className="ds-kpi-row">
      <div className="ds-kpi"><span className="ds-kpi-label">Category</span><b className="ds-kpi-text">{t.category}</b></div>
      <div className="ds-kpi"><span className="ds-kpi-label">Documents</span><b>{t.documentsCount || (t.documents ? t.documents.length : 1)}</b></div>
      <div className="ds-kpi">
        <span className="ds-kpi-label">Fields placed</span>
        <b>{totalFields}</b>
        <span className="ds-kpi-sub">Across {roles.length} role{roles.length === 1 ? '' : 's'}</span>
      </div>
      <div className="ds-kpi">
        <span className="ds-kpi-label">Times sent</span>
        <b>{t.usageCount != null ? t.usageCount : '—'}</b>
        <span className="ds-kpi-sub">{t.lastUsed ? `Last used ${t.lastUsed}` : 'Never used'}</span>
      </div>
    </div>
    <h3 className="ds-sec-h">Recipient roles</h3>
    <p className="ds-pagelede">
      A role is a placeholder. When you use the template you fill in who each one actually is; the fields below travel with them.
    </p>
    <table className="ds-agr-tbl ds-agr-tbl-compact">
      <thead>
        <tr>
          <th>Role</th>
          <th>Signs?</th>
          <th>Fields pre-placed</th>
        </tr>
      </thead>
      <tbody>
        {roles.map(r => <tr>
            <td><b>{r.role}</b></td>
            <td>
              {r.signs ? <span className="ds-yes">{dsIcon('check', 15)}</span> : <span className="ds-no">Receives a copy</span>}
            </td>
            <td>
              {r.fields.length ? r.fields.map(f => <span className="ds-fieldchip">{f}</span>) : <span className="ds-no">—</span>}
            </td>
          </tr>)}
      </tbody>
    </table>
    <h3 className="ds-sec-h">Documents</h3>
    <ul className="ds-doclist">
      {(t.documents || Array.from({ length: t.documentsCount || 1 }, (_, i) => ({ name: `${t.name}${t.documentsCount > 1 ? ' — Part ' + (i + 1) : ''}.pdf` }))).map((d, i) => <li className="ds-doc-item-clickable" onClick={() => dsViewTemplateDoc(t.id, i)}>{dsIcon('file', 17)} <span>{d.name || d}</span> <span className="ds-doc-hint">{dsIcon('eye', 13)} View</span></li>)}
    </ul>
  </>;
}

/* ---------- Use Template with Role Assignment (Phase B.3) ---------- */
function dsUseTemplate(tmplId) {
  dsMark('ds_c4_2');
  const all = dsAllTemplates();
  const tmpl = all.find(t => t.id === tmplId) || DS_TEMPLATES.find(t => t.id === tmplId);
  if (!tmpl) {
    simToast('Template not found.');
    return;
  }
  dsOpenRoleMatchModal(tmpl);
}

function dsOpenRoleMatchModal(tmpl) {

  const rawRoles = tmpl.recipients || ['Buyer', 'Seller', 'Agent (CC)'];
  const roles = rawRoles.map((r, i) => {
    if (typeof r === 'object') {
      return { id: 'r' + i, role: r.role || 'Signer', action: r.action || 'Needs to Sign', order: r.order || (i + 1), name: r.name || '', email: r.email || '' };
    }
    const isCC = /cc|copy|agent/i.test(r) && !/buyer|seller|signer/i.test(r);
    return {
      id: 'r' + i,
      role: r.replace(/\s*\(.*?\)/, '').trim() || r,
      action: isCC ? 'Receives a Copy' : 'Needs to Sign',
      order: i + 1,
      name: '',
      email: ''
    };
  });

  const contactOptions = DS_S_CONTACTS.map(c => <option value={c.email}>{c.name} — {c.company}</option>);

  openLayer('dsRoleMatchModalWrap', <div className="ds-modal-backdrop" id="dsRoleMatchModalWrap"><div className="ds-modal-card ds-role-match-card">
      <div className="ds-modal-head">
        <div>
          <h3 className="ds-adopt-head-wrap">{dsIcon('users')} Match Template Roles to Recipients</h3>
          <div className="ds-audit-actor">Template: <b>{tmpl.name}</b> · Fields will auto-assign to matched recipients</div>
        </div>
        {' '}
        <button type="button" className="ds-btn ds-cert-close-btn" onClick={() => dsCloseRoleMatchModal()}>{dsIcon('x', 13)}</button>
      </div>
      <div className="ds-modal-body">
        <datalist id="dsRoleMatchContactList">{contactOptions}</datalist>
        {' '}
        <p className="ds-wiz-sub">
          Enter the names and email addresses for each recipient role. DocuSign will automatically place all signature, initial, and date fields on the right person.
        </p>
        <div>
          {roles.map((r, idx) => <div className="ds-role-match-row">
              <div className="ds-role-match-head">
                <b>Role: {r.role}</b>
                {' '}
                <span className={`ds-badge ${r.action === 'Receives a Copy' ? 'draft' : 'completed'}`}>{r.action} · Order {r.order}</span>
              </div>
              <div className="ds-role-match-inputs">
                <div>
                  <label>Full Name</label>
                  {' '}
                  <input type="text" id={`dsRmName-${idx}`} defaultValue={r.name} placeholder="e.g. John Smith" />
                </div>
                <div>
                  <label>Email Address</label>
                  {' '}
                  <input type="email" id={`dsRmEmail-${idx}`} defaultValue={r.email} placeholder="name@example.com" list="dsRoleMatchContactList" />
                </div>
              </div>
            </div>)}
        </div>
      </div>
      <div className="ds-modal-foot">
        <button type="button" className="ds-btn" onClick={() => dsCloseRoleMatchModal()}>Cancel</button>
        {' '}
        <button type="button" className="ds-btn primary" onClick={() => dsApplyRoleMatching(tmpl.id)}>{'Apply & Continue to Envelope →'}</button>
      </div>
    </div></div>);
}

function dsCloseRoleMatchModal() {
  closeLayer('dsRoleMatchModalWrap');
}

function dsApplyRoleMatching(tmplId) {
  const all = dsAllTemplates();
  const tmpl = all.find(t => t.id === tmplId) || DS_TEMPLATES.find(t => t.id === tmplId);
  if (!tmpl) return;

  const rawRoles = tmpl.recipients || ['Buyer', 'Seller', 'Agent (CC)'];
  const assignedRecips = [];

  for (let i = 0; i < rawRoles.length; i++) {
    const r = rawRoles[i];
    const nameInput = document.getElementById('dsRmName-' + i);
    const emailInput = document.getElementById('dsRmEmail-' + i);
    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';

    if (email && !dsEmailSyntaxOk(email)) {
      simToast(`"${email}" is not a valid email address.`);
      if (emailInput) emailInput.focus();
      return;
    }

    const roleName = typeof r === 'string' ? r.replace(/\s*\(.*?\)/, '').trim() : r.role;
    const action = typeof r === 'object' ? r.action : (/cc|copy|agent/i.test(r) && !/buyer|seller|signer/i.test(r) ? 'Receives a Copy' : 'Needs to Sign');
    const order = typeof r === 'object' ? (r.order || i + 1) : (i + 1);

    assignedRecips.push({
      id: 'wr' + (100 + i),
      role: roleName,
      name: name || roleName,
      email: email || (name ? name.toLowerCase().replace(/\s+/g, '.') + '@example.com' : `signer${i + 1}@example.com`),
      action: action,
      order: order
    });
  }

  /* Reset wizard and apply template data */
  dsResetWizard();
  dsState.wizardData.subject = tmpl.name;
  dsState.wizardData.documents = tmpl.documents && tmpl.documents.length
    ? JSON.parse(JSON.stringify(tmpl.documents))
    : [{ name: tmpl.name + '.pdf', pages: tmpl.documentsCount || 2 }];
  dsState.wizardData.recipients = assignedRecips;
  dsState.wizardData.useSequentialOrder = assignedRecips.some((r, idx) => r.order !== 1);

  /* Build / Map fields to matched recipients */
  const fields = [];
  assignedRecips.forEach((r, idx) => {
    if (dsRecipientSigns(r)) {
      fields.push({
        id: 'wf' + (idx * 2 + 1),
        type: 'Signature',
        recipientId: r.id,
        page: 1,
        label: r.role + ' Signature',
        required: true,
        value: null,
        /* Percentages of the page box, same basis as dsAddCustomCanvasField().
           These used to be pixels (120 / 400 + idx*80), which would drift the
           moment the canvas zoomed or the viewport narrowed. */
        x: 16,
        y: Math.min(88, 62 + idx * 9)
      });
      fields.push({
        id: 'wf' + (idx * 2 + 2),
        type: 'Date Signed',
        recipientId: r.id,
        page: 1,
        label: 'Date Signed',
        required: true,
        value: null,
        x: 47,
        y: Math.min(88, 62 + idx * 9)
      });
    }
  });
  dsState.wizardData.fields = fields;

  dsCloseRoleMatchModal();
  simToast(`Template applied! Fields placed and assigned to recipients.`, { tone: 'good', duration: 4000 });
  dsState.wizardStep = 3;
  dsGoto('new-envelope');
}

/* ---------- Template Builder: Create / Edit (Phase B.1 & B.2) ---------- */
function dsOpenTemplateBuilder(tmplId, isDuplicate) {
  let initial = {
    name: '',
    category: 'Real Estate',
    description: '',
    documents: [{ name: 'Document_1.pdf', pages: 2 }],
    recipients: [
      { role: 'Buyer', action: 'Needs to Sign', order: 1, name: '', email: '' },
      { role: 'Seller', action: 'Needs to Sign', order: 2, name: '', email: '' },
      { role: 'Agent', action: 'Receives a Copy', order: 3, name: '', email: '' }
    ]
  };

  if (tmplId) {
    const all = dsAllTemplates();
    const existing = all.find(t => t.id === tmplId);
    if (existing) {
      initial = {
        id: isDuplicate ? null : existing.id,
        name: isDuplicate ? `Copy of ${existing.name}` : existing.name,
        category: existing.category || 'Real Estate',
        description: existing.description || '',
        documents: existing.documents ? JSON.parse(JSON.stringify(existing.documents)) : [{ name: `${existing.name}.pdf`, pages: existing.documentsCount || 2 }],
        recipients: (existing.recipients || []).map((r, i) => {
          if (typeof r === 'object') return Object.assign({}, r);
          const isCC = /cc|copy/i.test(r);
          return { role: r, action: isCC ? 'Receives a Copy' : 'Needs to Sign', order: i + 1, name: '', email: '' };
        })
      };
    }
  }

  dsState.templateBuilderData = initial;
  dsRenderTemplateBuilderModal();
}

function dsRenderTemplateBuilderModal() {
  /* (the box is added once and filled again on every change) */

  const d = dsState.templateBuilderData;
  const categories = ['Real Estate', 'HR & Onboarding', 'Legal', 'Finance', 'Procurement', 'Operations'];

  fillLayer('dsTplBuilderModalWrap', <div className="ds-modal-backdrop" id="dsTplBuilderModalWrap"><div className="ds-modal-card ds-tpl-builder-card">
      <div className="ds-modal-head">
        <div>
          <h3 className="ds-adopt-head-wrap">{dsIcon('fileText')} {d.id ? 'Edit Template' : 'Create New Template'}</h3>
          <div className="ds-audit-actor">Configure reusable documents, recipient roles, and default actions</div>
        </div>
        {' '}
        <button type="button" className="ds-btn ds-cert-close-btn" onClick={() => dsCloseTemplateBuilder()}>{dsIcon('x', 13)}</button>
      </div>
      <div className="ds-modal-body">
        <div className="ds-tpl-builder-grid">
          <div className="ds-tpl-builder-field">
            <label>Template Name *</label>
            {' '}
            <input type="text" id="dsTbName" defaultValue={d.name} placeholder="e.g. Standard Listing Agreement Package" onInput={(event) => dsState.templateBuilderData.name = event.currentTarget.value} />
          </div>
          <div className="ds-tpl-builder-field">
            <label>Category</label>
            {' '}
            <select id="dsTbCat" onChange={(event) => dsState.templateBuilderData.category = event.currentTarget.value}>{categories.map(c => <option value={c} {...(d.category === c ? { selected: true } : {})}>{c}</option>)}</select>
          </div>
        </div>
        <div className="ds-tpl-builder-field">
          <label>Description</label>
          {' '}
          <textarea rows="2" id="dsTbDesc" placeholder="Describe the purpose of this template and when to use it..." onInput={(event) => dsState.templateBuilderData.description = event.currentTarget.value} defaultValue={d.description} />
        </div>
        <h4 className="ds-sec-h">Recipient Roles</h4>
        <p className="ds-wiz-sub">Define the roles that will participate in this template workflow.</p>
        <div id="dsTbRolesList">
          {d.recipients.map((r, i) => <div className="ds-tpl-role-item">
              <input type="text" defaultValue={r.role} placeholder="Role Name (e.g. Buyer)" onInput={(event) => dsState.templateBuilderData.recipients[i].role = event.currentTarget.value} />
              {' '}
              <select onChange={(event) => dsState.templateBuilderData.recipients[i].action = event.currentTarget.value}>
                <option value="Needs to Sign" {...(r.action === 'Needs to Sign' ? { selected: true } : {})}>Needs to Sign</option>
                <option value="Receives a Copy" {...(r.action === 'Receives a Copy' ? { selected: true } : {})}>Receives a Copy (CC)</option>
                <option value="Needs to View" {...(r.action === 'Needs to View' ? { selected: true } : {})}>Needs to View</option>
                <option value="Witness" {...(r.action === 'Witness' ? { selected: true } : {})}>Witness</option>
              </select>
              {' '}
              <input type="number" min="1" max="10" defaultValue={r.order || i + 1} title="Signing Order" ref={nativeChange((event) => dsState.templateBuilderData.recipients[i].order = parseInt(event.currentTarget.value,10)||1)} />
              {' '}
              <input type="text" defaultValue={r.name || ''} placeholder="Default Name (optional)" onInput={(event) => dsState.templateBuilderData.recipients[i].name = event.currentTarget.value} />
              {' '}
              <input type="email" defaultValue={r.email || ''} placeholder="Default Email (optional)" onInput={(event) => dsState.templateBuilderData.recipients[i].email = event.currentTarget.value} />
              {' '}
              <button type="button" className="ds-btn sm danger" onClick={() => dsTbRemoveRole(i)}>{dsIcon('x', 12)}</button>
            </div>)}
        </div>
        {' '}
        <button type="button" className="ds-btn sm" onClick={() => dsTbAddRole()}>+ Add Role</button>
      </div>
      <div className="ds-modal-foot">
        <button type="button" className="ds-btn" onClick={() => dsCloseTemplateBuilder()}>Cancel</button>
        {' '}
        <button type="button" className="ds-btn primary" onClick={() => dsSaveTemplateBuilder()}>Save Template</button>
      </div>
    </div></div>);
}

function dsTbAddRole() {
  const d = dsState.templateBuilderData;
  d.recipients.push({ role: 'Role ' + (d.recipients.length + 1), action: 'Needs to Sign', order: d.recipients.length + 1, name: '', email: '' });
  dsRenderTemplateBuilderModal();
}

function dsTbRemoveRole(index) {
  const d = dsState.templateBuilderData;
  if (d.recipients.length <= 1) {
    simToast('A template must have at least one recipient role.');
    return;
  }
  d.recipients.splice(index, 1);
  dsRenderTemplateBuilderModal();
}

function dsCloseTemplateBuilder() {
  closeLayer('dsTplBuilderModalWrap');
  dsState.templateBuilderData = null;
}

function dsSaveTemplateBuilder() {
  const d = dsState.templateBuilderData;
  if (!d) return;

  const name = (d.name || '').trim();
  if (!name) {
    simToast('Template name is required.');
    const el = document.getElementById('dsTbName');
    if (el) el.focus();
    return;
  }

  if (!d.recipients || !d.recipients.length) {
    simToast('Add at least one recipient role.');
    return;
  }

  if (!dsDemo.templates) dsDemo.templates = [];

  const tmplId = d.id || ('TMPL-DEMO-' + (100 + dsDemo.templates.length + 1));
  const newTmpl = {
    id: tmplId,
    name: name,
    category: d.category || 'Real Estate',
    description: d.description || `Custom template for ${name}`,
    documentsCount: d.documents ? d.documents.length : 1,
    documents: d.documents || [{ name: `${name}.pdf`, pages: 2 }],
    recipients: d.recipients.map(r => Object.assign({}, r)),
    custom: true,
    usageCount: 0,
    lastUsed: null
  };

  const existingIdx = dsDemo.templates.findIndex(t => t.id === tmplId);
  if (existingIdx > -1) {
    dsDemo.templates[existingIdx] = newTmpl;
  } else {
    dsDemo.templates.push(newTmpl);
  }

  dsCloseTemplateBuilder();
  simToast(`Template "${name}" saved!`, { tone: 'good', duration: 4000 });
  dsGoto('templates');
}

function dsDeleteTemplate(tmplId) {
  const tmpl = (dsDemo.templates || []).find(t => t.id === tmplId);
  if (!tmpl) {
    simToast('Catalogue templates cannot be deleted.');
    return;
  }

  dsConfirm({
    title: `Delete Template "${tmpl.name}"?`,
    body: 'This will remove the custom template from your active session. Any in-flight envelopes created from it will remain.',
    danger: true,
    confirmLabel: 'Delete Template',
    onConfirm: () => {
      dsDemo.templates = dsDemo.templates.filter(t => t.id !== tmplId);
      simToast(`Template "${tmpl.name}" deleted.`, { tone: 'good' });
      dsGoto('templates');
    }
  });
}

function dsSaveEnvelopeAsTemplate(envId) {
  const env = dsGetEnvelope(envId);
  if (!env) return;
  if (!dsDemo.templates) dsDemo.templates = [];
  const tmplId = 'TMPL-DEMO-' + (100 + dsDemo.templates.length + 1);
  const newTmpl = {
    id: tmplId,
    name: env.subject + ' Template',
    category: env.type || 'Real Estate',
    description: `Template generated from envelope ${env.id}`,
    documentsCount: env.documents ? env.documents.length : 1,
    documents: env.documents ? JSON.parse(JSON.stringify(env.documents)) : [{ name: env.subject + '.pdf', pages: 2 }],
    recipients: (env.recipients || []).map(r => ({
      role: r.role || r.name || 'Signer',
      action: r.action || 'Needs to Sign',
      order: r.order || 1,
      name: '',
      email: ''
    })),
    fields: env.fields ? JSON.parse(JSON.stringify(env.fields)) : [],
    custom: true,
    usageCount: 0,
    lastUsed: null
  };
  dsDemo.templates.push(newTmpl);
  simToast(`Saved envelope as template "${newTmpl.name}"!`, { tone: 'good', duration: 4000 });
  dsGoto('templates');
}

/* ==================== SCENARIOS ==================== */
function dsScenariosHTML() {
  const score = dsScenarioScore();
  const cards = DS_SCENARIOS.map(s => {
    const r = dsStore.scenarios[s.id];
    const statusText  = r ? (r.correct ? 'Correct' : 'Incorrect') : 'Not Started';
    const statusClass = r ? (r.correct ? 'completed' : 'voided') : 'draft';
    return <div className="ds-scenario-card" onClick={() => dsGoto('scenario-detail',s.id)}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}><b>{s.title}</b> <span className={`ds-badge ${statusClass}`} style={{ flexShrink: '0' }}>{statusText}</span></div>
        <p>{s.situation.slice(0, 100)}…</p>
      </div>;
  });

  return <>
    <div className="ds-listhead">
      <div>
        <h2 className="ds-page-title">Scenario Challenges</h2>
        <div className="sub">Test your VA judgment on real-world DocuSign situations</div>
      </div>
      <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--ds-blue)' }}>{score.correct}/{score.answered} {'correct  · '} {score.total} scenarios</div>
    </div>
    <div className="ds-scenario-grid">{cards}</div>
  </>;
}

/* ==================== SCENARIO DETAIL ==================== */
function dsScenarioDetailHTML() {
  const s = DS_SCENARIOS.find(x => x.id === dsState.activeScenarioId);
  if (!s) return <p style={{ color: '#888', padding: '24px' }}>Scenario not found.</p>;
  const r = dsStore.scenarios[dsScopedItemKey(s.id)];
  /* A retaken item keeps its record (firstAttempt is preserved) but has no current answer,
     so "answered" has to mean "there is an answer right now" — otherwise Try Again clears
     the answer and leaves the options disabled forever. answered can legitimately be 0. */
  const answeredNow = !!(r && r.answered != null);

  /* B-3: options are shown in shuffled order */
  const order = dsOptionOrder(s.id, s.options.length);
  const opts = order.map(origIdx => {
    let cls = '';
    if (answeredNow) {
      if (origIdx === s.correct)                    cls = 'correct';
      else if (origIdx === r.answered && !r.correct) cls = 'incorrect';
    }
    return <>
      {' '}
      <button type="button" className={`ds-option ${cls}`} {...(answeredNow ? { disabled: true } : {})} onClick={() => dsAnswerScenario(s.id,origIdx)}>{s.options[origIdx]}</button>
    </>;
  });

  /* A wrong answer used to be terminal: the options were disabled and nothing offered a way
     back, so a single mis-click on Lesson 1's scenario locked the entire curriculum behind an
     unsatisfiable step. Retry is always available; what protects the score is firstAttempt,
     which dsAnswerScenario records once and never overwrites. Once the answer IS correct and
     a Continue button is showing, Retake is dropped — clicking it there would wipe the
     resolved state and take the Continue button down with it. */
  const continueBtn = (answeredNow && r.correct && SimEngine.continueHTML)
    ? SimEngine.continueHTML(dsFindLessonStep('decide', 'scenarioId', s.id)) : '';
  const retakeBtn = (answeredNow && !r.correct)
    ? <button type="button" className="ds-btn sm" onClick={() => dsRetakeScenario(s.id)}>Try Again</button>
    : '';
  const firstLine = (answeredNow && r.firstAttempt)
    ? <div className="ds-first-attempt">First attempt: {r.firstAttempt.correct ? '✓ correct' : '✗ incorrect'} · this is what counts toward your score.</div>
    : '';
  const guidanceText = (answeredNow && r.correct) ? dsScenarioGuidanceHTML(s.id) : '';
  const feedback = answeredNow ? <div className={`ds-feedback ${r.correct ? 'correct' : 'incorrect'}`}>
      <b>{r.correct ? 'Correct!' : 'Not quite right.'}</b>
      {' '}
      <p className="ds-feedback-body">{s.explanation}</p>
      {' '}
      {firstLine}
      {' '}
      {guidanceText}
      {' '}
      {continueBtn || retakeBtn ? <div className="ds-feedback-actions">{continueBtn}{retakeBtn}</div> : ''}
    </div> : '';

  return <>
    <div className="ds-detail-back" onClick={() => dsGoto('scenarios')}>← Back to Scenarios</div>
    <div className="ds-panel" style={{ marginTop: '0' }}>
      <h3 style={{ margin: '0 0 14px', color: '#222', fontSize: '17px' }}>{s.title}</h3>
      <div style={{ fontSize: '14px', lineHeight: '1.7', color: '#333', marginBottom: '20px', background: '#f5f5f5', padding: '16px 18px', borderRadius: '8px', borderLeft: '4px solid var(--ds-blue)' }}>{s.situation}</div>
      <div style={{ fontSize: '12px', fontWeight: '700', color: '#888', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: '12px' }}>Select the best action:</div>
      {' '}
      {opts}
      {' '}
      {feedback}
    </div>
  </>;
}

/* Clears the current answer so the options unlock, while keeping firstAttempt — retaking is
   for learning, not for laundering a wrong first answer into a right one. Mirrors
   qzRetakeScenario in the Qualia module. */
function dsRetakeScenario(scenId) {
  const key = dsScopedItemKey(scenId);
  const prev = dsStore.scenarios[key] || {};
  if (prev.firstAttempt) dsStore.scenarios[key] = { firstAttempt: prev.firstAttempt };
  else delete dsStore.scenarios[key];
  dsSave();
  dsRenderRoot();
  /* If the walkthrough is parked on this exact step it is showing "Not quite" with no way
     forward; re-rendering its tip puts the original instruction back. */
  if (SimEngine.walkActive()) {
    const step = SimEngine.currentStep();
    if (step && step.type === 'decide' && step.scenarioId === scenId) SimEngine.renderTip(step, false);
  }
}
function dsAnswerScenario(scenId, optIdx) {
  const s = DS_SCENARIOS.find(x => x.id === scenId);
  if (!s) return;
  const isCorrect = (optIdx === s.correct);
  const key = dsScopedItemKey(scenId);
  const existing = dsStore.scenarios[key] || dsStore.scenarios[scenId];
  const record = { answered: optIdx, correct: isCorrect, ts: Date.now() };
  /* B-3 fix: track first attempt separately for exam-quality grading. */
  if (!existing) record.firstAttempt = { answered: optIdx, correct: isCorrect };
  else record.firstAttempt = existing.firstAttempt || { answered: optIdx, correct: isCorrect };
  dsStore.scenarios[key] = record;
  dsStore.scenarios[scenId] = record;
  dsSave();
  /* B-7: Report score to SCApp core */
  const su = SCApp && SCApp.currentUser && SCApp.currentUser();
  if (su && SCApp.setModeScore) {
    const sc = dsScenarioScore();
    SCApp.setModeScore(su.id, 'docusign', 'scenario', sc.correct, sc.total);
  }
  /* Notify walkthrough (for 'decide' steps linked to this scenario) */
  if (isCorrect) dsNotifyStepDone('scenario:' + scenId);
  dsRenderRoot();
}

/* ============================================================================
   TRIAGE MECHANIC (D-1: Lesson 5, Lesson 10 & Exam)
   ============================================================================ */
const DS_TRIAGE_ACTION_LABELS = {
  'resend': 'Send Reminder (Resend)',
  'correct': 'Correct Envelope (In-flight Edit)',
  'void': 'Void Envelope (Mandatory Reason)',
  'none': 'No Action Needed (On Track / Completed)',
  'report-phishing': 'Report Phishing / Security Threat',
  'escalate': 'Escalate to Supervising Broker'
};

function dsTriageHTML() {
  const id = dsState.activeTriageId || 'tri-env-9041';
  const item = DS_TRIAGE_ITEMS.find(x => x.id === id) || DS_TRIAGE_ITEMS[0];
  const r = dsStore.triages[dsScopedItemKey(item.id)];
  const answeredNow = !!(r && r.answered != null);

  const actions = ['resend', 'correct', 'void', 'none', 'report-phishing', 'escalate'];
  const btns = actions.map(act => {
    let cls = '';
    if (answeredNow) {
      if (act === item.rightAction)                 cls = 'correct';
      else if (act === r.answered && !r.correct)   cls = 'incorrect';
    }
    return <button type="button" className={`ds-option ${cls}`} {...(answeredNow ? { disabled: true } : {})} onClick={() => dsTriageAnswer(item.id,String(act))} style={{ marginBottom: '8px', textAlign: 'left' }}><b>{DS_TRIAGE_ACTION_LABELS[act]}</b></button>;
  });

  const docBtn = item.doc ? <div style={{ marginBottom: '14px' }}>
      <button type="button" className="ds-btn primary sm" onClick={() => SimEngine.viewDoc(String(item.doc),String(item.docTitle))}>{'Open & Inspect'} {item.docTitle || 'Document'}</button>
    </div> : '';

  const retryBtn = (answeredNow && !r.correct)
    ? <button type="button" className="ds-btn sm" onClick={() => dsRetakeTriage(item.id)}>Try Again</button>
    : '';
  const guidanceText = (answeredNow && r.correct)
    ? <div style={{ marginTop: '10px', padding: '8px 12px', background: '#eef7f1', border: '1px solid #c3e6cb', borderRadius: '6px', fontSize: '12.5px', color: '#1e7e34', fontWeight: '600' }}>👉 Now continue with the lesson: close this panel and follow the guided step in the workspace.</div>
    : '';
  const feedback = answeredNow ? <div className={`ds-feedback ${r.correct ? 'correct' : 'incorrect'}`}>
      <b>{r.correct ? 'Correct triage action.' : 'Not the right action here.'}</b>
      {' '}
      <p className="ds-feedback-body">{item.explain}</p>
      {' '}
      {guidanceText}
      {' '}
      {retryBtn ? <div className="ds-feedback-actions">{retryBtn}</div> : ''}
    </div> : '';

  return <>
    <div className="ds-detail-back" onClick={() => dsGoto('dashboard')}>← Back to Dashboard</div>
    <div className="ds-panel" style={{ marginTop: '0' }}>
      <span className="ds-badge yellow" style={{ fontSize: '11px', marginBottom: '6px', display: 'inline-block' }}>TRIAGE DECISION</span>
      {' '}
      <h3 style={{ margin: '0 0 12px', color: '#222', fontSize: '17px' }}>{item.title}</h3>
      <div style={{ fontSize: '14px', lineHeight: '1.7', color: '#333', marginBottom: '16px', background: '#f5f5f5', padding: '16px 18px', borderRadius: '8px', borderLeft: '4px solid var(--ds-blue)' }}>{item.situation}</div>
      {' '}
      {docBtn}
      {' '}
      <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--ds-muted)', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: '12px' }}>What is the appropriate action for this item?</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>{btns}</div>
      {' '}
      {feedback}
    </div>
  </>;
}

/* Same rule as dsRetakeScenario: unlock the choices, keep firstAttempt. Used by both the
   triage and verify banks, which store their records in different bags but with the same
   shape. */
function dsRetakeItem(bag, itemId, stepType, stepKey) {
  const key = dsScopedItemKey(itemId);
  const prev = bag[key] || {};
  if (prev.firstAttempt) bag[key] = { firstAttempt: prev.firstAttempt };
  else delete bag[key];
  dsSave();
  dsRenderRoot();
  if (SimEngine.walkActive()) {
    const step = SimEngine.currentStep();
    if (step && step.type === stepType && step[stepKey] === itemId) SimEngine.renderTip(step, false);
  }
}
function dsRetakeTriage(itemId) { dsRetakeItem(dsStore.triages, itemId, 'triage', 'triageId'); }
function dsRetakeVerify(itemId) { dsRetakeItem(dsStore.reviews, itemId, 'verify', 'reviewId'); }

function dsTriageAnswer(itemId, action) {
  const item = DS_TRIAGE_ITEMS.find(x => x.id === itemId);
  if (!item) return;
  const isCorrect = (action === item.rightAction);
  const key = dsScopedItemKey(itemId);
  const prev = dsStore.triages[key];
  const rec = {
    answered: action, correct: isCorrect, ts: Date.now(),
    firstAttempt: (prev && prev.firstAttempt) || { answered: action, correct: isCorrect }
  };
  dsStore.triages[key] = rec;
  if (key !== itemId) dsStore.triages[itemId] = rec;
  if (isCorrect) dsMark('tri:' + itemId);
  dsSave();
  if (isCorrect) dsNotifyStepDone('tri:' + itemId);
  dsRenderRoot();
}

/* ---------- Triage execution — perform the correct action in real time ---------- */
const DS_TRIAGE_EXEC_LABELS = {
  'resend': 'Send Reminder Now',
  'correct': 'Open Correct Form',
  'void': 'Open Void Panel',
  'none': null,
  'report-phishing': 'Report as Phishing',
  'escalate': 'Escalate Now'
};

function dsTriageExecute(triageId) {
  const item = DS_TRIAGE_ITEMS.find(x => x.id === triageId);
  if (!item) return;
  const act = item.rightAction;

  if (act === 'resend' && item.envId) {
    const env = dsGetEnvelope(item.envId);
    if (env && env.status === 'expired') {
      dsResendExpired(item.envId);
    } else {
      dsActionResend(item.envId);
    }
    dsAsk = null;
    dsRenderRoot();
    return;
  }

  if (act === 'void' && item.envId) {
    dsAsk = null;
    dsGoto('envelope-detail', item.envId);
    requestAnimationFrame(() => {
      const bar = document.querySelector('.ds-action-bar');
      if (bar) {
        /* (the bar's one button whose onclick named dsActionVoid) */
        const btn = bar.querySelector('#dsBtnVoidEnv');
        if (btn) btn.click();
      }
    });
    return;
  }

  if (act === 'correct' && item.envId) {
    dsAsk = null;
    dsGoto('envelope-detail', item.envId);
    requestAnimationFrame(() => dsActionCorrect(item.envId));
    return;
  }

  if (act === 'report-phishing') {
    dsAsk = null;
    simToast('Phishing email reported to IT Security.', { tone: 'good', duration: 4000 });
    dsRenderRoot();
    return;
  }

  if (act === 'escalate' && item.envId) {
    dsAddAuditLog(item.envId, 'Escalated to Supervising Broker', {
      text: item.situation
    });
    dsAsk = null;
    simToast(`Envelope ${item.envId} escalated to supervising broker with context attached.`, { tone: 'good', duration: 4000 });
    dsRenderRoot();
    return;
  }

  if (act === 'escalate' && !item.envId) {
    dsAsk = null;
    simToast('Escalated to supervising broker for review.', { tone: 'good', duration: 4000 });
    dsRenderRoot();
    return;
  }

  if (act === 'none') {
    dsAsk = null;
    simToast('No action needed — item is on track.', { tone: 'good', duration: 3000 });
    dsRenderRoot();
    return;
  }
}

function dsScenarioGuidanceHTML(scenarioId) {
  const GUIDES = {
    'ds_scen_l01_correct': [
      <>
        <b>Preserves Chain of Custody:</b>
        {' '}
        Correcting in-flight keeps the permanent Envelope ID and complete audit records intact.
      </>,
      <>
        <b>Protects Valid Signatures:</b>
        {' '}
        Signatures already collected on other recipients remain valid — voiding wipes everything out.
      </>,
      <>
        <b>Shift Progress:</b>
        {' '}
        Task 1 is complete! Click Continue below to proceed to Task 2 (following up on a stalled purchase agreement).
      </>
    ],
    'ds_scen_l03_send': [
      <>
        <b>{'Verify Documents & Subject:'}</b>
        {' '}
        Confirm all required exhibits are attached and write a clear, descriptive subject line (e.g. "Purchase Agreement — 123 Main Street").
      </>,
      <>
        <b>{'Audit Recipient Roles & Routing:'}</b>
        {' '}
        Ensure signers are set to "Needs to Sign" and informational parties are set to "Receives a Copy".
      </>,
      <>
        <b>Field Ownership:</b>
        {' '}
        Check that signature, date, and initial tags are assigned to the correct parties before sending.
      </>
    ],
    'ds_scen_1': [
      <>Click <b>Manage</b> (or <b>Sent</b> in sidebar).</>,
      <>Click on envelope <b>ENV-2026-9041</b> (123 Main Street Purchase Agreement).</>,
      <>Click <b>Send Reminder</b> in the action bar to re-notify John Smith.</>
    ],
    'ds_scen_2': [
      <>Open envelope <b>ENV-2026-8812</b> in Sent.</>,
      <>Click <b>Correct Envelope</b> in the action bar.</>,
      <>Fix the recipient email typo and click <b>{'Save & Resend'}</b>.</>
    ],
    'ds_scen_3': [
      <>Open envelope <b>ENV-2026-9041</b> in Sent.</>,
      <>Click <b>Void</b> in the action bar.</>,
      'Enter the mandatory reason: "Superseded by updated contract terms" and confirm.'
    ],
    'ds_scen_4': [
      <>Open envelope <b>ENV-2026-9041</b> in Sent.</>,
      'Review the Recipient Timeline: Sarah Johnson (Order 2) was only notified after John (Order 1) signed.',
      <>Click <b>Send Reminder</b> in the action bar to re-notify Sarah.</>
    ],
    'ds_scen_7': [
      <>Navigate to the <b>Templates</b> tab.</>,
      <>Find the pre-built template and click <b>Use</b> to auto-populate documents, roles, and fields.</>
    ],
    'ds_scen_10': [
      <>Open envelope <b>ENV-2026-9005</b>.</>,
      <>Click <b>Void</b> and enter reason: "Tenant declined lease due to incorrect terms".</>
    ],
    'ds_scen_11': [
      <>Open envelope <b>ENV-2026-9008</b>.</>,
      <>Click <b>Send Reminder</b> to re-notify Sarah Johnson before the expiration deadline.</>
    ],
    'ds_scen_12': [
      <>Envelope <b>ENV-2026-9014</b> has locked access after 3 failed access codes.</>,
      'Escalate to the supervising agent and deliver the new code via a secure phone call, never email.'
    ]
  };
  const steps = GUIDES[scenarioId] || [
    'Apply the correct procedure directly in the DocuSign workspace.'
  ];
  const lis = steps.map(s => <li>{s}</li>);
  const isL01Correct = scenarioId === 'ds_scen_l01_correct';
  const headerText = isL01Correct ? '👉 Key Takeaways:' : '👉 Action Plan (What to do next in the workspace):';
  return <div style={{ marginTop: '12px', background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '12px 14px' }}>
      <div style={{ fontWeight: '700', color: '#166534', fontSize: '13px', marginBottom: '6px' }}>{headerText}</div>
      <ol style={{ margin: '0', paddingLeft: '18px', fontSize: '12.5px', color: '#15803d', lineHeight: '1.6' }}>{lis}</ol>
    </div>;
}

function dsCloseAskAndGuide(scenId) {
  dsAsk = null;
  dsRenderRoot();
  if (typeof SimEngine !== 'undefined' && SimEngine.walkActive && SimEngine.walkActive()) {
    if (typeof simWalkAdvance === 'function') {
      simWalkAdvance();
    } else {
      SimEngine.sync();
    }
  }
}

/* ============================================================================
   SCENARIO EXECUTE — after answering a decide question correctly, the VA
   can perform the real action in the simulator instead of just knowing the
   answer.  Not every scenario has an executable action (some are conceptual
   or communication-based), so missing entries are simply skipped.
   ============================================================================ */
const DS_SCENARIO_EXEC = {
  'ds_scen_1':  { label: 'Open Envelope & Send Reminder', envId: 'ENV-2026-9041', action: 'resend' },
  'ds_scen_2':  { label: 'Open Correct Form', envId: 'ENV-2026-8812', action: 'correct' },
  'ds_scen_3':  { label: 'Open Void Panel', envId: 'ENV-2026-9041', action: 'void' },
  'ds_scen_4':  { label: 'Send Reminder to Sarah', envId: 'ENV-2026-9041', action: 'resend' },
  'ds_scen_7':  { label: 'Go to Templates', action: 'templates' },
  'ds_scen_10': { label: 'Open Void Panel', envId: 'ENV-2026-9005', action: 'void' },
  'ds_scen_11': { label: 'Send Reminder to Sarah', envId: 'ENV-2026-9008', action: 'resend' },
  'ds_scen_12': { label: 'Escalate to Broker', envId: 'ENV-2026-9014', action: 'escalate' },
  'ds_scen_l01_correct': { label: 'Open Correct Form', envId: 'ENV-2026-8812', action: 'correct' }
};

function dsScenarioExecute(scenarioId) {
  const cfg = DS_SCENARIO_EXEC[scenarioId];
  if (!cfg) return;

  if (cfg.action === 'resend' && cfg.envId) {
    dsAsk = null;
    if (typeof SimEngine !== 'undefined' && SimEngine.walkActive && SimEngine.walkActive()) {
      SimEngine.advance();
    } else {
      dsGotoAllEnvelopes();
      simToast('Locate ' + cfg.envId + ' in the Sent list and click Send Reminder.', { tone: 'good', duration: 4000 });
    }
    return;
  }

  if (cfg.action === 'correct' && cfg.envId) {
    dsAsk = null;
    dsGoto('envelope-detail', cfg.envId);
    requestAnimationFrame(() => dsActionCorrect(cfg.envId));
    return;
  }

  if (cfg.action === 'void' && cfg.envId) {
    dsAsk = null;
    dsGoto('envelope-detail', cfg.envId);
    requestAnimationFrame(() => {
      const bar = document.querySelector('.ds-action-bar');
      if (bar) {
        /* (the bar's one button whose onclick named dsActionVoid) */
        const btn = bar.querySelector('#dsBtnVoidEnv');
        if (btn) btn.click();
      }
    });
    return;
  }

  if (cfg.action === 'escalate' && cfg.envId) {
    dsAddAuditLog(cfg.envId, 'Escalated to Supervising Broker', {
      text: 'Authentication failure — recipient locked out after 3 failed access code attempts.'
    });
    dsAsk = null;
    simToast(`Envelope ${cfg.envId} escalated to supervising broker.`, { tone: 'good', duration: 4000 });
    dsGoto('envelope-detail', cfg.envId);
    return;
  }

  if (cfg.action === 'templates') {
    dsAsk = null;
    dsOpenTemplates();
    return;
  }
}

/* ============================================================================
   VERIFY MECHANIC (D-1: Lesson 6, Lesson 7, Lesson 9 & Exam)
   ============================================================================ */
function dsVerifyHTML() {
  const id = dsState.activeVerifyId || 'ver-cert-9041';
  const item = DS_VERIFY_ITEMS.find(x => x.id === id) || DS_VERIFY_ITEMS[0];
  const r = dsStore.reviews[dsScopedItemKey(item.id)];
  const answeredNow = !!(r && r.answered != null);

  const opts = item.options.map(opt => {
    let cls = '';
    if (answeredNow) {
      if (opt.id === item.rightOptionId)           cls = 'correct';
      else if (opt.id === r.answered && !r.correct) cls = 'incorrect';
    }
    return <button type="button" className={`ds-option ${cls}`} {...(answeredNow ? { disabled: true } : {})} onClick={() => dsVerifyAnswer(item.id,opt.id)} style={{ marginBottom: '8px', textAlign: 'left' }}><b>{opt.id.toUpperCase()}.</b> {opt.text}</button>;
  });

  const docBtn = <button type="button" className="ds-btn primary" onClick={() => SimEngine.viewDoc(String(item.doc),String(item.docTitle))}>Open {item.docTitle} →</button>;

  const continueBtn = (answeredNow && r.correct && SimEngine.continueHTML)
    ? SimEngine.continueHTML(dsFindLessonStep('verify', 'reviewId', item.id)) : '';
  const retryBtn = answeredNow
    ? ((r.correct && continueBtn) ? ''
      : <button type="button" className="ds-btn sm" onClick={() => dsRetakeVerify(item.id)}>{r.correct ? 'Redo' : 'Try Again'}</button>)
    : '';
  const feedback = answeredNow ? <div className={`ds-feedback ${r.correct ? 'correct' : 'incorrect'}`}>
      <b>{r.correct ? 'Audit verified.' : 'That is not what the document shows.'}</b>
      {' '}
      <p className="ds-feedback-body">{item.explain}</p>
      <div className="ds-feedback-actions">{continueBtn}{retryBtn}</div>
    </div> : '';

  return <>
    <div className="ds-detail-back" onClick={() => dsGoto('dashboard')}>← Back to Dashboard</div>
    <div className="ds-panel" style={{ marginTop: '0' }}>
      <span className="ds-badge green" style={{ fontSize: '11px', marginBottom: '6px', display: 'inline-block' }}>DOCUMENT VERIFICATION</span>
      {' '}
      <h3 style={{ margin: '0 0 12px', color: '#222', fontSize: '17px' }}>{item.title}</h3>
      <div style={{ background: '#f0f4ff', border: '1px solid #c5d8ff', borderRadius: '8px', padding: '14px 18px', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <span style={{ fontSize: '12px', fontWeight: '700', color: '#1a237e' }}>STEP 1: INSPECT SOURCE DOCUMENT</span>
          {' '}
          <div style={{ fontSize: '13px', color: '#333', marginTop: '2px' }}>Compare system timestamps and signer records with the document audit trail.</div>
        </div>
        {' '}
        {docBtn}
      </div>
      <div style={{ fontSize: '13.5px', lineHeight: '1.6', color: '#333', marginBottom: '16px', background: '#fafafa', padding: '12px 16px', borderRadius: '6px', border: '1px solid #e0e0e0' }}>
        <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--ds-muted)', textTransform: 'uppercase' }}>SYSTEM LOG</span>
        <br />
        {' '}
        <b>{item.systemValue}</b>
      </div>
      <div style={{ fontSize: '13px', fontWeight: '700', color: '#222', marginBottom: '12px' }}>{item.question}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>{opts}</div>
      {' '}
      {feedback}
    </div>
  </>;
}

function dsVerifyAnswer(itemId, optionId) {
  const item = DS_VERIFY_ITEMS.find(x => x.id === itemId);
  if (!item) return;
  const isCorrect = (optionId === item.rightOptionId);
  const key = dsScopedItemKey(itemId);
  const prev = dsStore.reviews[key];
  const vrec = {
    answered: optionId, correct: isCorrect, ts: Date.now(),
    firstAttempt: (prev && prev.firstAttempt) || { answered: optionId, correct: isCorrect }
  };
  dsStore.reviews[key] = vrec;
  if (key !== itemId) dsStore.reviews[itemId] = vrec;
  if (isCorrect) dsMark('ver:' + itemId);
  dsSave();
  if (isCorrect) dsNotifyStepDone('ver:' + itemId);
  dsRenderRoot();
}

/* ============================================================================
   COMPOSE MECHANIC (D-1: Lesson 8 & Exam)
   ============================================================================ */
function dsComposeHTML() {
  const id = dsState.activeComposeId || 'cmp-void-notice';
  const item = DS_COMPOSE_ITEMS.find(x => x.id === id) || DS_COMPOSE_ITEMS[0];
  const r = dsStore.composes[dsScopedItemKey(item.id)];

  let feedback = '';
  if (r) {
    const rubricRows = r.results.map(crit => <div style={css(`display:flex;align-items:center;gap:10px;font-size:12.5px;margin-bottom:4px;color:${crit.pass ? '#2e7d32' : '#c62828'};`)}>
        <span>{crit.pass ? dsIcon('check', 13) : dsIcon('x', 13)}</span>
        {' '}
        <span>{crit.label} {crit.required ? '(Required)' : ''}</span>
      </div>);

    feedback = <div className={`ds-feedback ${r.passed ? 'correct' : 'incorrect'}`}>
        <b>
          {r.passed ? <>{dsIcon('checkCircle')} Rubric Criteria Met ({r.passedCount}/{r.totalCount})</> : <>{dsIcon('xCircle')} Needs Revision ({r.passedCount}/{r.totalCount})</>}

        </b>
        {' '}
        <div style={{ marginTop: '8px' }}>{rubricRows}</div>
        {' '}
        {r.passed && SimEngine.continueHTML ? SimEngine.continueHTML(dsFindLessonStep('compose', 'composeId', item.id)) : ''}
      </div>;
  }

  return <>
    <div className="ds-detail-back" onClick={() => dsGoto('dashboard')}>← Back to Dashboard</div>
    <div className="ds-panel" style={{ marginTop: '0' }}>
      <span className="ds-badge primary" style={{ fontSize: '11px', marginBottom: '6px', display: 'inline-block' }}>CLIENT COMMUNICATION</span>
      {' '}
      <h3 style={{ margin: '0 0 12px', color: '#222', fontSize: '17px' }}>{item.title}</h3>
      <div style={{ fontSize: '14px', lineHeight: '1.7', color: '#333', marginBottom: '16px', background: '#f5f5f5', padding: '16px 18px', borderRadius: '8px', borderLeft: '4px solid var(--ds-blue)' }}>{item.scenario}</div>
      <div style={{ marginBottom: '14px' }}>
        <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--ds-muted)', marginBottom: '6px', textTransform: 'uppercase' }}>Draft Email Message</label>
        {' '}
        <textarea id="dsComposeText" rows="6" placeholder="Dear Robert,..." style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--ds-line)', borderRadius: '6px', fontSize: '13.5px', lineHeight: '1.6', resize: 'vertical' }} defaultValue={r ? r.text : ''} />
      </div>
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '14px' }}>
        <button type="button" className="ds-btn primary" onClick={() => dsComposeGrade(item.id)}>{'Submit & Check Rubric →'}</button>
      </div>
      {' '}
      {feedback}
    </div>
  </>;
}

function dsComposeGrade(itemId) {
  const item = DS_COMPOSE_ITEMS.find(x => x.id === itemId);
  if (!item) return;
  const textarea = document.getElementById('dsComposeText');
  const text = (textarea ? textarea.value : '').toLowerCase();

  const results = item.rubric.map(crit => {
    const match = crit.keywords.some(kw => text.includes(kw.toLowerCase()));
    return { id: crit.id, label: crit.label, required: crit.required, pass: match };
  });

  const reqFailed = results.some(r => r.required && !r.pass);
  const passed = !reqFailed && text.trim().length >= 25;
  const passedCount = results.filter(r => r.pass).length;

  const compKey = dsScopedItemKey(itemId);
  const compRec = {
    text: textarea ? textarea.value : '',
    passed: passed,
    results: results,
    passedCount: passedCount,
    totalCount: results.length,
    ts: Date.now()
  };
  dsStore.composes[compKey] = compRec;
  if (compKey !== itemId) dsStore.composes[itemId] = compRec;

  if (passed) dsMark('cmp:' + itemId);
  dsSave();
  if (passed) dsNotifyStepDone('cmp:' + itemId);
  dsRenderRoot();
}

/* ============================================================================
   ASK POPUP — floating question dialog for lesson walkthroughs
   Mirrors Qualia's qzAsk system: questions appear as a right-anchored dialog
   over the current product screen, rather than navigating to a full page.
   ============================================================================ */
let dsAsk = null;
let dsAskLast = null;

/* The question layer is added to <body> the first time it is needed and stays; its
   content is drawn again on every dsAskRender(), and its open class follows. */
let dsAskOpen = false;
function DsAskLayer() {
  return <Live>{() => <div id="dsAskLayer" className={cx('ds-ask', dsAskOpen && 'open')}><Region id="ask" host="dsAskLayer" /></div>}</Live>;
}
function dsAskLayerEl() {
  if (!hasLayer('dsAskLayer')) openLayer('dsAskLayer', <DsAskLayer />);
  return document.getElementById('dsAskLayer');
}
/* classes the page put on <body> itself (Page owns the others) */
function dsBodyClass(c, on) {
  if (document.body && document.body.classList) document.body.classList.toggle(c, !!on);
}

function dsAskClose() {
  dsAsk = null;
  if (hasLayer('dsAskLayer')) {
    dsAskOpen = false;
    setRegion('ask', null);
  }
  dsBodyClass('ds-asking', false);
  dsRenderRoot();
}

function dsAskContinue() {
  const meta = dsAskStepMeta();
  const isLast = meta && meta.lesson && meta.lesson.steps && meta.index === meta.lesson.steps.length - 1;
  dsAsk = null;
  if (hasLayer('dsAskLayer')) {
    dsAskOpen = false;
    setRegion('ask', null);
  }
  dsBodyClass('ds-asking', false);

  if (typeof SimEngine !== 'undefined' && SimEngine.walkActive && SimEngine.walkActive()) {
    if (isLast) {
      if (typeof simWalkShowComplete === 'function') {
        simWalkShowComplete();
      } else if (typeof SimEngine.showComplete === 'function') {
        SimEngine.showComplete();
      } else {
        if (meta && meta.lesson) dsNoteLessonComplete(meta.lesson.id);
        dsRenderRoot();
      }
    } else {
      if (typeof simWalkAdvance === 'function') simWalkAdvance();
      else dsRenderRoot();
    }
  } else {
    if (isLast && meta && meta.lesson) dsNoteLessonComplete(meta.lesson.id);
    dsRenderRoot();
  }
}

function dsAskReopen() {
  if (!dsAskLast) return;
  if (dsAskLast.kind === 'scenario') dsAskScenario(dsAskLast.id);
  else if (dsAskLast.kind === 'triage') dsAskTriage(dsAskLast.id);
  else if (dsAskLast.kind === 'verify') dsAskVerify(dsAskLast.id);
  else if (dsAskLast.kind === 'compose') dsAskCompose(dsAskLast.id);
}

function dsAskScenario(scenarioId) {
  dsAsk = { kind: 'scenario', id: scenarioId };
  dsAskLast = dsAsk;
  dsRenderRoot();
}

function dsAskTriage(triageId) {
  dsAsk = { kind: 'triage', id: triageId };
  dsAskLast = dsAsk;
  dsRenderRoot();
}

function dsAskVerify(verifyId) {
  dsAsk = { kind: 'verify', id: verifyId };
  dsAskLast = dsAsk;
  dsRenderRoot();
}

function dsAskCompose(composeId) {
  dsAsk = { kind: 'compose', id: composeId };
  dsAskLast = dsAsk;
  dsRenderRoot();
}

function dsAskStepMeta() {
  if (!SimEngine.walkActive()) return null;
  const l = SimEngine.currentLesson();
  const w = SimEngine.walkState();
  return (l && w) ? { lesson: l, index: w.stepIndex } : null;
}

function dsAskChromeHTML(title) {
  const meta = dsAskStepMeta();
  const kicker = meta
    ? `Lesson ${meta.lesson.number} — Step ${meta.index + 1} of ${meta.lesson.steps.length}`
    : 'Practice question';
  return <div className="ds-ask-head">
      <button type="button" className="ds-ask-close" onClick={() => dsAskClose()} title="Close">×</button>
      {' '}
      <div className="ds-ask-kicker">{kicker}</div>
      <h3>{title}</h3>
    </div>;
}

function dsAskFootHTML() {
  const meta = dsAskStepMeta();
  if (!meta) return <div className="ds-ask-foot"></div>;
  const hasPrev = meta.index > 0;
  const currentStep = meta.lesson && meta.lesson.steps ? meta.lesson.steps[meta.index] : null;
  const isDone = currentStep ? SimEngine.stepDone(currentStep) : false;
  const hasNext = meta.lesson && meta.lesson.steps ? meta.index < meta.lesson.steps.length - 1 : false;
  const dots = meta.lesson.steps.map((s, i) => {
    const isCurrent = i === meta.index;
    const stepIsDone = SimEngine.stepDone(s);
    const cls = isCurrent ? 'current' : (stepIsDone ? 'done' : '');
    const canJump = (i < meta.index || stepIsDone) && !isCurrent;
    return <button type="button" className={`ds-ask-dot ${cls}${canJump ? ' clickable' : ''}`} {...(canJump ? { onClick: () => simWalkJumpTo(i) } : { disabled: true })} title={`Step ${i + 1}`}>{i + 1}</button>;
  });
  const canAdvance = (typeof SimEngine !== 'undefined' && SimEngine.walkState)
    ? (function () {
        const w = SimEngine.walkState();
        return w ? (w.stepIndex < (w.maxStepIndex != null ? w.maxStepIndex : w.stepIndex) || isDone) : isDone;
      })()
    : isDone;

  const prevArrowHTML = hasPrev
    ? <button type="button" className="ds-btn sm ds-ask-arrow-btn prev" onClick={() => simWalkBack()} title="Previous step" aria-label="Previous step" style={{ minWidth: '32px', height: '28px', padding: '0 8px', fontSize: '14px', fontWeight: '800', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>←</button>
    : <button type="button" className="ds-btn sm ds-ask-arrow-btn prev disabled" disabled style={{ minWidth: '32px', height: '28px', padding: '0 8px', fontSize: '14px', fontWeight: '800', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', opacity: '0.35', cursor: 'not-allowed' }}>←</button>;

  return <div className="ds-ask-foot" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
      {prevArrowHTML}
      {' '}
      <div className="ds-ask-dots">{dots}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><span className="ds-ask-exit" onClick={() => simWalkExit()}>Exit walkthrough</span></div>
    </div>;
}

function dsAskScenarioHTML(id) {
  const s = DS_SCENARIOS.find(x => x.id === id);
  if (!s) return '';
  const r = dsStore.scenarios[dsScopedItemKey(s.id)];
  const answeredNow = !!(r && r.answered != null);

  const order = dsOptionOrder(s.id, s.options.length);
  const opts = order.map(origIdx => {
    let cls = '';
    if (answeredNow) {
      if (origIdx === s.correct) cls = 'correct';
      else if (origIdx === r.answered && !r.correct) cls = 'incorrect';
    }
    return <button type="button" className={`ds-option ${cls}`} {...(answeredNow ? { disabled: true } : {})} onClick={() => dsAnswerScenario(s.id,origIdx)}>{s.options[origIdx]}</button>;
  });

  const meta = dsAskStepMeta();
  const isLast = meta && meta.lesson && meta.lesson.steps && meta.index === meta.lesson.steps.length - 1;
  const continueLabel = isLast ? 'Finish Lesson \u2713' : 'Continue \u2192';

  const continueBtn = (answeredNow && r.correct)
    ? <button type="button" className="ds-btn primary sm ds-ask-continue-btn" onClick={() => dsAskContinue()} style={{ fontWeight: '600', padding: '7px 18px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>{continueLabel}</button>
    : '';
  const retakeBtn = (answeredNow && !r.correct)
    ? <button type="button" className="ds-btn sm" onClick={() => dsRetakeScenario(s.id)}>Try Again</button>
    : '';
  const firstLine = (answeredNow && r.firstAttempt)
    ? <div className="ds-first-attempt">First attempt: {r.firstAttempt.correct ? '✓ correct' : '✗ incorrect'}</div> : '';
  const guidanceText = (answeredNow && r.correct) ? dsScenarioGuidanceHTML(s.id) : '';
  const feedback = answeredNow ? <div className={`ds-feedback ${r.correct ? 'correct' : 'incorrect'}`}>
      <b>{r.correct ? 'Correct!' : 'Not quite right.'}</b>
      {' '}
      <p className="ds-feedback-body">{s.explanation}</p>
      {' '}
      {firstLine}
      {' '}
      {guidanceText}
      {' '}
      <div className="ds-feedback-actions" style={{ marginTop: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>{continueBtn} {retakeBtn}</div>
    </div> : '';

  return <>
    {dsAskChromeHTML(s.title)}
    <div className="ds-ask-body">
      <p className="situation">{s.situation}</p>
      <div className="ds-ask-sub">Select the best action:</div>
      {' '}
      {opts}
      {' '}
      {feedback}
    </div>
    {dsAskFootHTML()}
  </>;
}

function dsAskTriageHTML(id) {
  const item = DS_TRIAGE_ITEMS.find(x => x.id === id);
  if (!item) return '';
  const r = dsStore.triages[dsScopedItemKey(item.id)];
  const answeredNow = !!(r && r.answered != null);

  const actions = ['resend', 'correct', 'void', 'none', 'report-phishing', 'escalate'];
  const btns = actions.map(act => {
    let cls = '';
    if (answeredNow) {
      if (act === item.rightAction) cls = 'correct';
      else if (act === r.answered && !r.correct) cls = 'incorrect';
    }
    return <button type="button" className={`ds-option ${cls}`} {...(answeredNow ? { disabled: true } : {})} onClick={() => dsTriageAnswer(item.id,String(act))}><b>{DS_TRIAGE_ACTION_LABELS[act]}</b></button>;
  });

  const docBtn = item.doc
    ? <div className="ds-ask-doc-btn">
        <button type="button" className="ds-btn primary sm" onClick={() => SimEngine.viewDoc(String(item.doc),String(item.docTitle))}>{'Open & Inspect'} {item.docTitle || 'Document'}</button>
      </div>
    : '';

  const meta = dsAskStepMeta();
  const isLast = meta && meta.lesson && meta.lesson.steps && meta.index === meta.lesson.steps.length - 1;
  const continueLabel = isLast ? 'Finish Lesson \u2713' : 'Continue \u2192';

  const continueBtn = (answeredNow && r.correct)
    ? <button type="button" className="ds-btn primary sm ds-ask-continue-btn" onClick={() => dsAskContinue()} style={{ fontWeight: '600', padding: '7px 18px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>{continueLabel}</button>
    : '';
  const retryBtn = (answeredNow && !r.correct)
    ? <button type="button" className="ds-btn sm" onClick={() => dsRetakeTriage(item.id)}>Try Again</button>
    : '';
  const guidanceText = (answeredNow && r.correct)
    ? <div style={{ marginTop: '10px', padding: '8px 12px', background: '#eef7f1', border: '1px solid #c3e6cb', borderRadius: '6px', fontSize: '12.5px', color: '#1e7e34', fontWeight: '600' }}>👉 Now continue with the lesson: click Continue below to follow the guided step in the workspace.</div>
    : '';
  const feedback = answeredNow ? <div className={`ds-feedback ${r.correct ? 'correct' : 'incorrect'}`}>
      <b>{r.correct ? 'Correct triage action.' : 'Not the right action here.'}</b>
      {' '}
      <p className="ds-feedback-body">{item.explain}</p>
      {' '}
      {guidanceText}
      {' '}
      <div className="ds-feedback-actions" style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>{continueBtn} {retryBtn}</div>
    </div> : '';

  return <>
    {dsAskChromeHTML(item.title)}
    <div className="ds-ask-body">
      <p className="situation">{item.situation}</p>
      {' '}
      {docBtn}
      {' '}
      <div className="ds-ask-sub">What is the appropriate action?</div>
      <div className="ds-triage-actions">{btns}</div>
      {' '}
      {feedback}
    </div>
    {dsAskFootHTML()}
  </>;
}

function dsAskVerifyHTML(id) {
  const item = DS_VERIFY_ITEMS.find(x => x.id === id);
  if (!item) return '';
  const r = dsStore.reviews[dsScopedItemKey(item.id)];
  const answeredNow = !!(r && r.answered != null);

  const opts = item.options.map(opt => {
    let cls = '';
    if (answeredNow) {
      if (opt.id === item.rightOptionId) cls = 'correct';
      else if (opt.id === r.answered && !r.correct) cls = 'incorrect';
    }
    return <button type="button" className={`ds-option ${cls}`} {...(answeredNow ? { disabled: true } : {})} onClick={() => dsVerifyAnswer(item.id,opt.id)}><b>{opt.id.toUpperCase()}.</b> {opt.text}</button>;
  });

  const docBtn = <button type="button" className="ds-btn primary sm" onClick={() => SimEngine.viewDoc(String(item.doc),String(item.docTitle))}>Open {item.docTitle} →</button>;

  const meta = dsAskStepMeta();
  const isLast = meta && meta.lesson && meta.lesson.steps && meta.index === meta.lesson.steps.length - 1;
  const continueLabel = isLast ? 'Finish Lesson \u2713' : 'Continue \u2192';

  const continueBtn = (answeredNow && r.correct)
    ? <button type="button" className="ds-btn primary sm ds-ask-continue-btn" onClick={() => dsAskContinue()} style={{ fontWeight: '600', padding: '7px 18px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>{continueLabel}</button>
    : '';
  const retryBtn = (answeredNow && !r.correct)
    ? <button type="button" className="ds-btn sm" onClick={() => dsRetakeVerify(item.id)}>Try Again</button>
    : '';
  const feedback = answeredNow ? <div className={`ds-feedback ${r.correct ? 'correct' : 'incorrect'}`}>
      <b>{r.correct ? 'Audit verified.' : 'That is not what the document shows.'}</b>
      {' '}
      <p className="ds-feedback-body">{item.explain}</p>
      <div className="ds-feedback-actions" style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>{continueBtn} {retryBtn}</div>
    </div> : '';

  return <>
    {dsAskChromeHTML(item.title)}
    <div className="ds-ask-body">
      <div style={{ background: '#f0f4ff', border: '1px solid #c5d8ff', borderRadius: '8px', padding: '12px 16px', marginBottom: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <span style={{ fontSize: '11px', fontWeight: '700', color: '#1a237e' }}>INSPECT SOURCE DOCUMENT</span>
          {' '}
          <div style={{ fontSize: '12px', color: '#333', marginTop: '2px' }}>Compare system records with the document audit trail.</div>
        </div>
        {' '}
        {docBtn}
      </div>
      <div style={{ fontSize: '12.5px', lineHeight: '1.6', color: '#333', marginBottom: '14px', background: '#fafafa', padding: '10px 14px', borderRadius: '6px', border: '1px solid #e0e0e0' }}>
        <span style={{ fontSize: '10px', fontWeight: '700', color: 'var(--ds-muted)', textTransform: 'uppercase' }}>SYSTEM LOG</span>
        <br />
        {' '}
        <b>{item.systemValue}</b>
      </div>
      <div className="ds-ask-sub">{item.question}</div>
      {' '}
      {opts}
      {' '}
      {feedback}
    </div>
    {dsAskFootHTML()}
  </>;
}

function dsAskComposeHTML(id) {
  const item = DS_COMPOSE_ITEMS.find(x => x.id === id);
  if (!item) return '';
  const r = dsStore.composes[dsScopedItemKey(item.id)];

  let feedback = '';
  if (r) {
    const rubricRows = r.results.map(crit => <div style={css(`display:flex;align-items:center;gap:8px;font-size:11.5px;margin-bottom:3px;color:${crit.pass ? '#2e7d32' : '#c62828'};`)}>
        <span>{crit.pass ? dsIcon('check', 12) : dsIcon('x', 12)}</span>
        {' '}
        <span>{crit.label} {crit.required ? '(Required)' : ''}</span>
      </div>);

    const meta = dsAskStepMeta();
    const isLast = meta && meta.lesson && meta.lesson.steps && meta.index === meta.lesson.steps.length - 1;
    const continueLabel = isLast ? 'Finish Lesson \u2713' : 'Continue \u2192';
    const continueBtn = r.passed
      ? <button type="button" className="ds-btn primary sm ds-ask-continue-btn" onClick={() => dsAskContinue()} style={{ fontWeight: '600', padding: '7px 18px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>{continueLabel}</button>
      : '';

    feedback = <div className={`ds-feedback ${r.passed ? 'correct' : 'incorrect'}`}>
        <b>
          {r.passed ? `Rubric Criteria Met (${r.passedCount}/${r.totalCount})` : `Needs Revision (${r.passedCount}/${r.totalCount})`}
        </b>
        {' '}
        <div style={{ marginTop: '6px' }}>{rubricRows}</div>
        {' '}
        {continueBtn}
      </div>;
  }

  return <>
    {dsAskChromeHTML(item.title)}
    <div className="ds-ask-body">
      <p className="situation">{item.scenario}</p>
      <div style={{ marginBottom: '12px' }}>
        <label style={{ display: 'block', fontSize: '10.5px', fontWeight: '700', color: 'var(--ds-muted)', marginBottom: '5px', textTransform: 'uppercase' }}>Draft Email Message</label>
        {' '}
        <textarea id="dsComposeText" rows="5" placeholder="Dear Robert,..." style={{ width: '100%', padding: '8px 10px', border: '1px solid var(--ds-line)', borderRadius: '6px', fontSize: '12.5px', lineHeight: '1.6', resize: 'vertical', boxSizing: 'border-box' }} defaultValue={r ? r.text : ''} />
      </div>
      <div style={{ marginBottom: '12px' }}>
        <button type="button" className="ds-btn primary sm" onClick={() => dsComposeGrade(item.id)}>{'Submit & Check Rubric →'}</button>
      </div>
      {' '}
      {feedback}
    </div>
    {dsAskFootHTML()}
  </>;
}

function dsAskRender() {
  const el = dsAskLayerEl();
  const wasOpen = dsAskOpen;

  if (dsAsk && !SimEngine.walkActive()) dsAsk = null;
  if (dsAsk && SimEngine.walkActive()) {
    const cur = SimEngine.currentStep();
    const mine = !!cur && (
      (dsAsk.kind === 'scenario' && cur.type === 'decide' && cur.scenarioId === dsAsk.id) ||
      (dsAsk.kind === 'triage' && cur.type === 'triage' && cur.triageId === dsAsk.id) ||
      (dsAsk.kind === 'verify' && cur.type === 'verify' && cur.reviewId === dsAsk.id) ||
      (dsAsk.kind === 'compose' && cur.type === 'compose' && cur.composeId === dsAsk.id)
    );
    if (!mine) dsAsk = null;
  }

  let savedComposeText = null;
  if (dsAsk && dsAsk.kind === 'compose') {
    const ta = el.querySelector('#dsComposeText');
    if (ta) savedComposeText = ta.value;
  }

  let html = '';
  if (dsAsk && dsAsk.kind === 'scenario') html = dsAskScenarioHTML(dsAsk.id);
  else if (dsAsk && dsAsk.kind === 'triage') html = dsAskTriageHTML(dsAsk.id);
  else if (dsAsk && dsAsk.kind === 'verify') html = dsAskVerifyHTML(dsAsk.id);
  else if (dsAsk && dsAsk.kind === 'compose') html = dsAskComposeHTML(dsAsk.id);

  const open = !!html;
  /* (a card that has just opened carries ds-ask-enter, which the page added after drawing it) */
  setRegion('ask', open ? <>
    <div className="ds-ask-scrim"></div>
    <div className={cx('ds-ask-card', !wasOpen && 'ds-ask-enter')}>{html}</div>
  </> : '');
  dsAskOpen = open;
  draw();

  if (savedComposeText !== null) {
    const ta = el.querySelector('#dsComposeText');
    if (ta && !ta.value) ta.value = savedComposeText;
  }

  dsBodyClass('ds-asking', open);
}

/* ============================================================================
   FINAL EXAM ENGINE (D-4)
   ============================================================================ */
let dsExamTimerHandle = null;

function dsAllExamBank() {
  const ext = (typeof DS_EXAM_BANK_EXT !== 'undefined') ? DS_EXAM_BANK_EXT : [];
  return DS_EXAM_BANK.concat(ext);
}

function dsExamBuild() {
  if (dsStore.exam && !dsStore.exam.submittedAt) return; // Keep active attempt
  const allBank = dsAllExamBank();
  const items = [];
  DS_EXAM_BLUEPRINT.forEach(bp => {
    const pool = allBank.filter(b => b.category === bp.category);
    const order = dsOptionOrder('exam_pool_' + bp.category, pool.length);
    for (let i = 0; i < Math.min(bp.count, pool.length); i++) {
      items.push(pool[order[i]]);
    }
  });

  dsStore.exam = {
    items: items.map(it => it.id),
    answers: {},
    startedAt: Date.now(),
    expiresAt: Date.now() + (DS_EXAM_MINUTES * 60 * 1000),
    score: 0,
    max: 0,
    submittedAt: null
  };
  dsSave();
}

function dsExamItems() {
  if (!dsStore.exam) return [];
  const allBank = dsAllExamBank();
  return dsStore.exam.items.map(id => allBank.find(b => b.id === id)).filter(Boolean);
}

function dsExamTimeLeftLabel() {
  if (!dsStore.exam || dsStore.exam.submittedAt) return 'Completed';
  const remain = Math.max(0, Math.floor((dsStore.exam.expiresAt - Date.now()) / 1000));
  if (remain <= 0 && !dsStore.exam.submittedAt) {
    setTimeout(dsExamSubmit, 10);
    return '00:00 (Time Expired)';
  }
  const m = Math.floor(remain / 60);
  const s = remain % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function dsExamScoreItem(item) {
  const ans = dsStore.exam.answers[item.id];
  if (!ans) return 0;
  if (item.type === 'decide') {
    return ans.choice === item.correct ? (item.points || 5) : 0;
  }
  if (item.type === 'triage') {
    return ans.choice === item.rightAction ? (item.points || 5) : 0;
  }
  if (item.type === 'verify') {
    return ans.choice === item.rightOptionId ? (item.points || 5) : 0;
  }
  if (item.type === 'compose') {
    const text = (ans.text || '').toLowerCase();
    const req = item.rubric.filter(r => r.required);
    const passed = req.filter(r => r.keywords.some(kw => text.includes(kw.toLowerCase()))).length;
    return req.length ? Math.round((item.points || 10) * (passed / req.length)) : 0;
  }
  return 0;
}

function dsExamSubmit() {
  if (!dsStore.exam || dsStore.exam.submittedAt) return;
  if (dsExamTimerHandle) { clearInterval(dsExamTimerHandle); dsExamTimerHandle = null; }

  const items = dsExamItems();
  let score = 0, max = 0;
  items.forEach(item => {
    const pts = item.points || 5;
    max += pts;
    score += dsExamScoreItem(item);
  });

  dsStore.exam.score = score;
  dsStore.exam.max = max;
  dsStore.exam.submittedAt = Date.now();
  dsSave();

  /* B-7: Report exam score to SCApp core */
  const su = SCApp && SCApp.currentUser && SCApp.currentUser();
  if (su && SCApp.setModeScore) {
    SCApp.setModeScore(su.id, 'docusign', 'exam', score, max);
  }

  dsGoto('dashboard');
}

function dsExamResetAttempt() {
  dsStore.exam = null;
  dsSave();
  dsExamBuild();
  dsState.examIndex = 0;
  dsRenderRoot();
}

function dsExamHTML() {
  if (!dsStore.exam || !dsStore.exam.startedAt) dsExamBuild();

  // Start timer ticking if active
  if (!dsExamTimerHandle && !dsStore.exam.submittedAt) {
    dsExamTimerHandle = setInterval(() => {
      const el = document.getElementById('dsExamClock');
      if (el) { regionState('root').examClock = dsExamTimeLeftLabel(); draw(); }
      if (dsStore.exam && !dsStore.exam.submittedAt && Date.now() >= dsStore.exam.expiresAt) {
        dsExamSubmit();
      }
    }, 1000);
  }

  // If submitted, show result card
  if (dsStore.exam && dsStore.exam.submittedAt) {
    return dsExamResultHTML();
  }

  const items = dsExamItems();
  const i = Math.max(0, Math.min(dsState.examIndex || 0, items.length - 1));
  const item = items[i];
  if (!item) return <p>No exam questions found.</p>;

  const ans = dsStore.exam.answers[item.id] || {};
  let body = '';

  if (item.type === 'decide') {
    const order = dsOptionOrder('exam_opt_' + item.id, item.options.length);
    const opts = order.map(origIdx => <>
      {' '}
      <button type="button" className={`ds-option ${ans.choice === origIdx ? 'selected' : ''}`} onClick={() => dsExamSelectChoice(item.id, origIdx)} style={{ marginBottom: '8px', textAlign: 'left' }}>{item.options[origIdx]}</button>
    </>);

    body = <>
      <div style={{ fontSize: '14px', lineHeight: '1.7', color: '#333', marginBottom: '16px', background: '#f5f5f5', padding: '16px 18px', borderRadius: '8px', borderLeft: '4px solid var(--ds-blue)' }}>{item.situation}</div>
      <div style={{ fontSize: '12.5px', fontWeight: '700', color: 'var(--ds-muted)', textTransform: 'uppercase', marginBottom: '10px' }}>Select the best action:</div>
      <div>{opts}</div>
    </>;
  } else if (item.type === 'triage') {
    const actions = ['resend', 'correct', 'void', 'none', 'report-phishing', 'escalate'];
    const btns = actions.map(act => <>
      {' '}
      <button type="button" className={`ds-option ${ans.choice === act ? 'selected' : ''}`} onClick={() => dsExamSelectChoice(item.id, String(act))} style={{ marginBottom: '8px', textAlign: 'left' }}><b>{DS_TRIAGE_ACTION_LABELS[act]}</b></button>
    </>);

    body = <>
      <div style={{ fontSize: '14px', lineHeight: '1.7', color: '#333', marginBottom: '16px', background: '#f5f5f5', padding: '16px 18px', borderRadius: '8px', borderLeft: '4px solid var(--ds-blue)' }}>{item.situation}</div>
      <div style={{ fontSize: '12.5px', fontWeight: '700', color: 'var(--ds-muted)', textTransform: 'uppercase', marginBottom: '10px' }}>Choose triage action:</div>
      <div>{btns}</div>
    </>;
  } else if (item.type === 'verify') {
    const docBtn = <button type="button" className="ds-btn primary sm" onClick={() => SimEngine.viewDoc(String(item.doc),String(item.docTitle))}>Open {item.docTitle} →</button>;
    const opts = item.options.map(opt => <>
      {' '}
      <button type="button" className={`ds-option ${ans.choice === opt.id ? 'selected' : ''}`} onClick={() => dsExamSelectChoice(item.id, opt.id)} style={{ marginBottom: '8px', textAlign: 'left' }}><b>{opt.id.toUpperCase()}.</b> {opt.text}</button>
    </>);

    body = <>
      <div style={{ background: '#f0f4ff', border: '1px solid #c5d8ff', borderRadius: '8px', padding: '12px 16px', marginBottom: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '13px', fontWeight: '600', color: '#1a237e' }}>Inspect document audit log:</span>
        {' '}
        {docBtn}
      </div>
      <div style={{ fontSize: '13px', background: '#fafafa', padding: '10px 14px', border: '1px solid #e0e0e0', borderRadius: '6px', marginBottom: '14px' }}>
        <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--ds-muted)' }}>RECORD LOG:</span>
        {' '}
        <b>{item.systemValue}</b>
      </div>
      <div style={{ fontSize: '13px', fontWeight: '700', marginBottom: '10px' }}>{item.question}</div>
      <div>{opts}</div>
    </>;
  } else if (item.type === 'compose') {
    body = <>
      <div style={{ fontSize: '14px', lineHeight: '1.7', color: '#333', marginBottom: '16px', background: '#f5f5f5', padding: '16px 18px', borderRadius: '8px', borderLeft: '4px solid var(--ds-blue)' }}>{item.situation}</div>
      {' '}
      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--ds-muted)', marginBottom: '6px', textTransform: 'uppercase' }}>Draft Communication</label>
      {' '}
      <textarea rows="5" placeholder="Type your response here..." style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--ds-line)', borderRadius: '6px', fontSize: '13px' }} onInput={(event) => dsExamInputText(item.id, event.currentTarget.value)} defaultValue={ans.text || ''} />
    </>;
  }

  const isLast = i === items.length - 1;
  const isAnswered = ans.choice !== undefined || (ans.text && ans.text.trim().length > 10);

  return <>
    <div style={{ background: '#002738', color: '#fff', padding: '12px 20px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
      <div><b>DocuSign VA Certification Exam</b> · Question {i + 1} of {items.length}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ fontSize: '12.5px', color: '#9fb4c9' }}>Time Remaining:</span>
        {' '}
        {((t0) => <Live>{() => <span id="dsExamClock" className="ds-exam-clock">{regionState('root').examClock != null ? regionState('root').examClock : t0}</span>}</Live>)(dsExamTimeLeftLabel())}
      </div>
    </div>
    <div className="ds-panel" style={{ marginTop: '0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h3 style={{ margin: '0', fontSize: '16px', color: '#222' }}>{item.label}</h3>
        {' '}
        <span style={{ fontSize: '12px', color: 'var(--ds-muted)' }}>{item.points || 5} points</span>
      </div>
      {' '}
      {body}
      {' '}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #eee' }}>
        <button type="button" className="ds-btn" {...(i === 0 ? { disabled: true } : {})} onClick={() => dsExamNav((i - 1))}>← Previous</button>
        {' '}
        {isLast ? <button type="button" className="ds-btn yellow" style={{ fontWeight: '800', padding: '8px 22px' }} onClick={() => dsExamSubmit()}>Submit Exam {dsIcon('arrowRight', 14)}</button> : <button type="button" className="ds-btn primary" onClick={() => dsExamNav((i + 1))}>Next Question →</button>}
      </div>
    </div>
  </>;
}

function dsExamSelectChoice(itemId, choice) {
  if (!dsStore.exam || dsStore.exam.submittedAt) return;
  dsStore.exam.answers[itemId] = { choice: choice, ts: Date.now() };
  dsSave();
  dsRenderRoot();
}

function dsExamInputText(itemId, text) {
  if (!dsStore.exam || dsStore.exam.submittedAt) return;
  dsStore.exam.answers[itemId] = { text: text, ts: Date.now() };
  dsSave();
}

function dsExamNav(index) {
  dsState.examIndex = index;
  dsRenderRoot();
}

function dsExamResultHTML() {
  const ex = dsStore.exam;
  if (!ex) return <p>No exam data found.</p>;

  const items = dsExamItems();
  const pct = ex.max ? ex.score / ex.max : 0;
  const passed = pct >= DS_EXAM_PASS_PCT;

  const rows = items.map(item => {
    const got = dsExamScoreItem(item);
    const pts = item.points || 5;
    const isFull = got === pts;
    return <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderBottom: '1px solid #f0f0f0', fontSize: '13px' }}>
        <div>
          <span style={css(`color:${isFull ? '#2e7d32' : got > 0 ? '#f57c00' : '#c62828'};font-weight:700;margin-right:8px;`)}>{isFull ? dsIcon('check', 13) : got > 0 ? dsIcon('alert', 13) : dsIcon('x', 13)}</span>
          {' '}
          <b>{item.label}</b>
        </div>
        <div style={css(`font-weight:700;color:${isFull ? '#2e7d32' : '#555'};`)}>{got}/{pts} pts</div>
      </div>;
  });

  return <>
    <div className="ds-detail-back" onClick={() => dsGoto('dashboard')}>← Back to Dashboard</div>
    <div className="ds-panel" style={{ marginTop: '0' }}>
      <div style={css(`background:${passed ? '#e8f5e9' : '#ffebee'};border:1px solid ${passed ? '#a5d6a7' : '#ffcdd2'};border-radius:8px;padding:24px;text-align:center;margin-bottom:20px;`)}>
        <h2 style={css(`margin:0 0 6px;color:${passed ? '#2e7d32' : '#c62828'};`)}>{passed ? 'Passed Docusign Certification' : 'Did Not Pass — Score Below 75%'}</h2>
        <div style={{ fontSize: '24px', fontWeight: '800', color: '#222', margin: '10px 0' }}>{ex.score} / {ex.max} ({Math.round(pct * 100)}%)</div>
        <p style={{ fontSize: '13px', color: 'var(--ds-muted)', maxWidth: '480px', margin: '0 auto' }}>
          {passed ? 'Congratulations! You have demonstrated high competency across DocuSign envelope configuration, routing, in-flight management, and security verification.' : 'Review the lessons and try the exam again to earn certification.'}
        </p>
        <div style={{ marginTop: '16px' }}>
          <button type="button" className={`ds-btn ${passed ? 'primary' : 'yellow'}`} onClick={() => dsExamResetAttempt()}>{passed ? 'Retake Exam' : 'Try Again →'}</button>
        </div>
      </div>
      <div className="ds-listhead" style={{ marginTop: '16px' }}>
        <div>
          <h4 style={{ margin: '0' }}>Score Breakdown by Question</h4>
        </div>
      </div>
      <div style={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: '8px', overflow: 'hidden' }}>{rows}</div>
    </div>
  </>;
}

/* ============================================================================
   LESSON INFRASTRUCTURE
   Wires DocuSign-specific step completion into the shared SimEngine.
   ============================================================================ */

/* Maps a step to its "done" status. The engine calls this for every step on
   every render, so it must be fast and side-effect-free. */
/* Returns the ACTUAL step object from the lesson currently being worked, or null. The engine
   resolves a step's position with steps.indexOf(step), which is reference equality — handing
   it a rebuilt literal always yielded -1 and silently suppressed the Continue button. */
function dsFindLessonStep(type, key, id) {
  /* 1. Try active walkthrough lesson */
  if (SimEngine.currentLesson) {
    const cl = SimEngine.currentLesson();
    if (cl && cl.steps) {
      const step = cl.steps.find(st => st.type === type && st[key] === id);
      if (step) return step;
    }
  }
  /* 2. Try dsState.lessonId */
  if (dsState.lessonId) {
    const l = SimEngine.findLesson(dsState.lessonId);
    if (l && l.steps) {
      const step = l.steps.find(st => st.type === type && st[key] === id);
      if (step) return step;
    }
  }
  /* 3. Global search across all DS_LESSONS */
  if (typeof DS_LESSONS !== 'undefined') {
    for (let i = 0; i < DS_LESSONS.length; i++) {
      const step = DS_LESSONS[i].steps.find(st => st.type === type && st[key] === id);
      if (step) return step;
    }
  }
  return null;
}
function dsLessonStepDone(step) {
  const lid = step._lessonId;
  if (step.type === 'do' && step.walk && step.walk.doneWhen && step.walk.doneWhen()) return true;
  if (step.type === 'do') {
    const key = lid ? step.checklistId + '#' + lid : step.checklistId;
    return !!(dsStore.checklist[key] || dsStore.checklist[step.checklistId]);
  }
  if (step.type === 'decide') {
    const key = lid ? step.scenarioId + '#' + lid : step.scenarioId;
    const r = dsStore.scenarios[key] || dsStore.scenarios[step.scenarioId];
    return !!(r && r.correct);
  }
  if (step.type === 'triage') {
    const key = lid ? step.triageId + '#' + lid : step.triageId;
    const r = dsStore.triages[key] || dsStore.triages[step.triageId];
    return !!(r && r.correct);
  }
  if (step.type === 'verify') {
    const key = lid ? step.reviewId + '#' + lid : step.reviewId;
    const r = dsStore.reviews[key] || dsStore.reviews[step.reviewId];
    return !!(r && r.correct);
  }
  if (step.type === 'compose') {
    const key = lid ? step.composeId + '#' + lid : step.composeId;
    const r = dsStore.composes[key] || dsStore.composes[step.composeId];
    return !!(r && r.passed);
  }
  if (step.type === 'configure') return !!(dsStore.checklist['cfg:' + step.id] || dsStore.checklist[step.id]);
  return false;
}

/* Human-readable label shown in the lesson detail's step list (D1 fix). */
function dsLessonStepLabel(step) {
  if (!step) return '';
  if (step.type === 'do') {
    if (typeof DS_CHECKLISTS !== 'undefined') {
      for (const key in DS_CHECKLISTS) {
        if (DS_CHECKLISTS[key] && Array.isArray(DS_CHECKLISTS[key].items)) {
          const it = DS_CHECKLISTS[key].items.find(i => i.id === step.checklistId);
          if (it) return it.title || it.label;
        }
      }
    }
    if (step.walk && step.walk.text) return step.walk.text;
    return step.label || step.checklistId || 'Action required';
  }
  if (step.type === 'decide') {
    const s = typeof DS_SCENARIOS !== 'undefined' && DS_SCENARIOS.find(x => x.id === step.scenarioId);
    if (s) return s.title || s.label;
    if (step.walk && step.walk.text) return step.walk.text;
    return step.label || step.scenarioId || 'Decision required';
  }
  if (step.type === 'triage') {
    const t = typeof DS_TRIAGE_ITEMS !== 'undefined' && DS_TRIAGE_ITEMS.find(x => x.id === step.triageId);
    if (t) return t.title || t.label;
    if (step.walk && step.walk.text) return step.walk.text;
    return step.label || step.triageId || 'Triage decision';
  }
  if (step.type === 'verify') {
    const v = typeof DS_VERIFY_ITEMS !== 'undefined' && DS_VERIFY_ITEMS.find(x => x.id === step.reviewId);
    if (v) return v.title || v.label;
    if (step.walk && step.walk.text) return step.walk.text;
    return step.label || step.reviewId || 'Verification required';
  }
  if (step.type === 'compose') {
    const c = typeof DS_COMPOSE_ITEMS !== 'undefined' && DS_COMPOSE_ITEMS.find(x => x.id === step.composeId);
    if (c) return c.title || c.label;
    if (step.walk && step.walk.text) return step.walk.text;
    return step.label || step.composeId || 'Draft notice';
  }
  if (step.type === 'configure') {
    if (step.walk && step.walk.text) return step.walk.text;
    return step.label || 'Configure envelope';
  }
  return step.label || (step.walk && step.walk.text) || step.id || '';
}

/* Step chip: good / bad / pending. */
function dsLessonStepStatus(step) {
  const lid = step._lessonId;
  if (dsLessonStepDone(step)) return 'good';
  if (step.type === 'decide') {
    const key = lid ? step.scenarioId + '#' + lid : step.scenarioId;
    const s = dsStore.scenarios[key];
    if (s && s.answered != null && !s.correct) return 'bad';
  }
  if (step.type === 'triage') {
    const key = lid ? step.triageId + '#' + lid : step.triageId;
    const s = dsStore.triages[key];
    if (s && s.answered != null && !s.correct) return 'bad';
  }
  if (step.type === 'verify') {
    const key = lid ? step.reviewId + '#' + lid : step.reviewId;
    const s = dsStore.reviews[key];
    if (s && s.answered != null && !s.correct) return 'bad';
  }
  return 'pending';
}

/* Navigate to the correct view when a step is clicked in the lesson detail.
   Suppresses marks during navigation so the engine moving you to a view is not
   confused with the trainee navigating there by hand. */
function dsLessonStepNavigate(step) {
  dsSuppressMarks = true;
  if (step.type === 'do' && step.view)       dsGoto(step.view, step.viewArg);
  else if (step.type === 'decide')           dsGoto('scenario-detail', step.scenarioId);
  else if (step.type === 'triage')           dsGoto('triage', step.triageId);
  else if (step.type === 'verify')           dsGoto('verify', step.reviewId);
  else if (step.type === 'compose')          dsGoto('compose', step.composeId);
  else if (step.type === 'configure')        dsGoto(step.view || 'new-envelope', step.viewArg);
  else dsRenderRoot();
  dsSuppressMarks = false;
}

/* Called from dsMark() and dsAnswerScenario() when something relevant completes. */
function dsNotifyStepDone(triggerId) {
  if (!SimEngine.walkActive()) return;
  const step = SimEngine.currentStep();
  if (!step) return;

  /* Does this trigger match the current walkthrough step? */
  let match = false;
  if (step.type === 'do' && step.checklistId === triggerId) match = true;
  if (step.type === 'decide' && triggerId === 'scenario:' + step.scenarioId) match = true;
  if (step.type === 'triage' && triggerId === 'tri:' + step.triageId) match = true;
  if (step.type === 'verify' && triggerId === 'ver:' + step.reviewId) match = true;
  if (step.type === 'compose' && triggerId === 'cmp:' + step.composeId) match = true;
  if (step.type === 'configure' && triggerId === 'cfg:' + step.id) match = true;

  if (match) SimEngine.stepCompleted();
}

/* Lesson ever-complete tracking (for gating: restarting a lesson must not re-lock later ones). */
function dsLessonEverComplete(lessonId) { return !!dsStore.lessonsDone[lessonId]; }
function dsNoteLessonComplete(lessonId) {
  if (!dsStore.lessonsDone[lessonId]) {
    dsStore.lessonsDone[lessonId] = Date.now();
    dsSave();
  }
}

/* Clears one item's progress while KEEPING firstAttempt. Restarting a lesson must not be a
   way to erase a wrong first answer and re-take it clean — the honest first-try result is
   what gets reported, so it is the one thing a restart is not allowed to touch. */
function dsResetItemState(bag, id) {
  const prev = bag[id];
  if (prev && prev.firstAttempt) bag[id] = { firstAttempt: prev.firstAttempt };
  else delete bag[id];
}

/* Undoes the world-state a lesson changes, so a replay starts from the same place the first
   run did. Progress records are cleared generically by dsResetLesson; this covers the things
   that outlive them — an envelope this lesson voided or corrected, a document it uploaded,
   a reminder it logged. Without it, restarting Lesson 5 leaves ENV-6620 already voided and
   the trainee replays a lesson whose whole premise ("stop this from being signed") is gone.
   Only lessons that actually mutate something appear here. */
/* Restores base DS_ENVELOPES array recipients and flags to their static defaults in case of in-memory mutation */
function dsRestoreBaseEnvelopes() {
  const e8812 = DS_ENVELOPES.find(e => e.id === 'ENV-2026-8812');
  if (e8812) {
    e8812.status = 'waiting';
    e8812.deliveryStatus = 'failed';
    e8812.statusNote = 'Delivery Failed — bounce received from invalid domain gmial.com';
    delete e8812.correctedAt;
    if (e8812.recipients && e8812.recipients[0]) {
      e8812.recipients[0].email = 'david.m.freelance@gmial.com';
      e8812.recipients[0].deliveryStatus = 'failed';
      delete e8812.recipients[0].correctedSent;
      delete e8812.recipients[0].correctedTime;
    }
  }
  const e9041 = DS_ENVELOPES.find(e => e.id === 'ENV-2026-9041');
  if (e9041 && e9041.recipients) {
    e9041.recipients.forEach(r => {
      delete r.reminderSent;
      delete r.reminderTime;
    });
  }
}

const DS_LESSON_UNDO = {
  'l01-workspace': () => {
    dsClearEnvelopeOverride('ENV-2026-8812');
    dsClearEnvelopeOverride('ENV-2026-9041');
    dsRestoreBaseEnvelopes();
    dsResetWizard();
  },
  'l02-envelope-state': () => {
    dsClearEnvelopeOverride('ENV-2026-9041');
    dsClearEnvelopeOverride('ENV-2026-8812');
    dsClearEnvelopeOverride('ENV-2026-7734');
    dsClearEnvelopeOverride('ENV-2026-6620');
    dsRestoreBaseEnvelopes();
    if (typeof dsCloseCertificateModal === 'function') dsCloseCertificateModal();
  },
  'l03-send-envelope': () => {
    dsClearEnvelopeOverride('ENV-2026-9041');
    closeLayer('dsSampleDocsWrap');
    dsResetWizard();
  },
  'l04-form-fields': () => {
    dsClearEnvelopeOverride('ENV-2026-9041');
  },
  'l05-void-resend': () => {
    dsClearEnvelopeOverride('ENV-2026-6620');
    dsClearEnvelopeOverride('ENV-2026-9041');
  },
  'l06-templates-actions': () => {
    ['ENV-2026-9041', 'ENV-2026-8812', 'ENV-2026-6620', 'ENV-2026-7734'].forEach(dsClearEnvelopeOverride);
  },
  'l07-reports-audit': () => {
    ['ENV-2026-9041', 'ENV-2026-8812', 'ENV-2026-6620'].forEach(dsClearEnvelopeOverride);
  },
  'l08-bulk-power': () => {
    ['ENV-2026-9041', 'ENV-2026-8812', 'ENV-2026-6620'].forEach(dsClearEnvelopeOverride);
  },
  'l09-security-roles': () => {
    ['ENV-2026-9041', 'ENV-2026-8812', 'ENV-2026-6620'].forEach(dsClearEnvelopeOverride);
  },
  'l10-capstone': () => {
    DS_ENVELOPES.forEach(e => dsClearEnvelopeOverride(e.id));
    dsDemo.overrides = {};
    dsDemo.auditLogs = {};
    dsRestoreBaseEnvelopes();
    dsResetWizard();
  }
};

/* Removes every override recorded against one envelope, returning it to its DS_ENVELOPES
   baseline. The base data is immutable by design (see the overrides layer), so this is just
   dropping the diff on top of it. */
function dsClearEnvelopeOverride(envId) {
  if (dsDemo.overrides && dsDemo.overrides[envId]) delete dsDemo.overrides[envId];
  if (dsDemo.auditLogs && dsDemo.auditLogs[envId]) delete dsDemo.auditLogs[envId];
}

/* Clears one lesson so it can be run again. Scoped keys ensure that resetting one lesson
   does not touch another lesson's progress on shared items. */
function dsResetLesson(lessonId) {
  const l = SimEngine.findLesson(lessonId);
  if (!l) return;
  l.steps.forEach(step => {
    if (step.type === 'do' && step.checklistId) {
      delete dsStore.checklist[step.checklistId + '#' + lessonId];
      delete dsStore.checklist[step.checklistId];
    }
    if (step.type === 'decide' && step.scenarioId) {
      delete dsStore.scenarios[step.scenarioId + '#' + lessonId];
      delete dsStore.scenarios[step.scenarioId];
    }
    if (step.type === 'triage' && step.triageId) {
      delete dsStore.triages[step.triageId + '#' + lessonId];
      delete dsStore.triages[step.triageId];
    }
    if (step.type === 'verify' && step.reviewId) {
      delete dsStore.reviews[step.reviewId + '#' + lessonId];
      delete dsStore.reviews[step.reviewId];
    }
    if (step.type === 'compose' && step.composeId) {
      delete dsStore.composes[step.composeId + '#' + lessonId];
      delete dsStore.composes[step.composeId];
    }
    if (step.type === 'configure') {
      delete dsStore.checklist['cfg:' + step.id];
      if (dsStore.configures) dsResetItemState(dsStore.configures, step.id);
    }
    if (step.viewArg && typeof step.viewArg === 'string' && step.viewArg.startsWith('ENV-')) {
      dsClearEnvelopeOverride(step.viewArg);
    }
  });

  delete dsStore.lessonsDone[lessonId];

  // Clean up any open modals or forms left over
  closeLayer('dsResendModalWrap');
  closeLayer('dsDispatchModalWrap');
  closeLayer('dsCorrectForm-ENV-2026-8812');
  dsAsk = null;

  const undo = DS_LESSON_UNDO[lessonId];
  if (undo) undo();
  dsSave();
  dsSaveDemo();
  dsRenderRoot();
  if (typeof SimEngine !== 'undefined' && SimEngine.sync) SimEngine.sync();

  simToast(`Lesson ${l.number} restarted — its steps and workspace changes are reset.`, { tone: 'good' });
}

/* ============================================================================
   SANDBOX EXTENSIONS: AUDIT TRAIL, CERTIFICATE, LIVE SIGNER, REPORTS & SETTINGS
   ============================================================================ */

/* ---------- Audit Log System ----------
   The history tab and the certificate of completion are where DocuSign most
   looks like DocuSign, and they were the least believable thing in the module:
   every envelope was seeded with the same two events, both dated 2026-08-11, so
   an NDA completed on the 2nd claimed to have been created nine days later. The
   IP was Math.random(), which meant the history literally rewrote itself every
   time the panel repainted.

   So the trail is derived, not stored. dsBuildAuditTrail(env) reconstructs it
   from the envelope itself — its creation date, its sender, its recipients and
   their individual statuses — which makes it impossible for the history to
   disagree with the envelope it belongs to. Everything is seeded off the
   envelope id, so the same envelope yields the same trail on every render.

   Events the visitor causes (a reminder, a correction, a void, a signature) are
   appended to dsDemo.auditLogs and concatenated on top, which is why they show
   up immediately and vanish on reload. */

/* One timezone for the whole account, taken from the regional settings so the
   audit trail and Settings > Regional cannot contradict each other. */
function dsAuditTz() {
  return (typeof DS_S_REGIONAL !== 'undefined' && DS_S_REGIONAL.tzAbbr) ? DS_S_REGIONAL.tzAbbr : 'CST';
}

/* ISO date + minutes-since-midnight -> "YYYY-MM-DD HH:MM:SS CST". Minutes may
   exceed a day; the date rolls forward, which is what a two-day signing gap
   needs. */
function dsAuditStamp(isoDate, minutes) {
  const [y, m, d] = String(isoDate).split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d) + minutes * 60000);
  return t.toISOString().slice(0, 19).replace('T', ' ') + ' ' + dsAuditTz();
}

function dsBuildAuditTrail(env) {
  if (!env) return [];
  const rand = (typeof dsSRand !== 'undefined') ? dsSRand('trail|' + env.id) : (() => 0.5);
  const ip = (typeof dsSOfficeIp !== 'undefined') ? dsSOfficeIp(env.id) : '10.42.1.11';
  const sender = env.sender || 'Alex Rivera (VA)';
  const out = [];

  /* Business hours: created somewhere between 09:00 and 11:00. */
  let t = 540 + Math.floor(rand() * 120);

  out.push({ timestamp: dsAuditStamp(env.createdDate, t), action: 'Envelope Created',
             actor: sender, ip: ip, details: 'Created via Docusign eSignature Web' });

  /* A draft was never sent, so its trail stops here. Anything else went out. */
  if (env.status === 'draft') return out;

  t += 2;
  out.push({ timestamp: dsAuditStamp(env.createdDate, t), action: 'Envelope Sent',
             actor: sender, ip: ip, details: 'Notification invitations dispatched to ' + (env.recipients || []).length + ' recipient(s)' });

  /* Recipients in signing order. Each one's own status decides how their part of
     the story ends, which is what stops a "completed" envelope from showing a
     recipient who never signed. */
  const recips = (env.recipients || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
  recips.forEach(r => {
    const rIp = (typeof dsSOfficeIp !== 'undefined') ? dsSOfficeIp(env.id + '|' + r.email) : ip;

    t += 3 + Math.floor(rand() * 25);
    out.push({ timestamp: dsAuditStamp(env.createdDate, t), action: 'Email Delivered',
               actor: r.name, ip: '54.240.14.' + (40 + Math.floor(rand() * 60)),
               details: 'Delivered to ' + r.email });

    /* A recipient who never opened it stops at Delivered — that is exactly the
       state Lesson 5 asks the trainee to notice and chase. */
    if (r.status === 'waiting' || r.status === 'sent' || r.status === 'created') return;

    t += 60 + Math.floor(rand() * 900);
    out.push({ timestamp: dsAuditStamp(env.createdDate, t), action: 'Envelope Viewed',
               actor: r.name, ip: rIp, details: 'Opened the signing session' });

    t += 4 + Math.floor(rand() * 40);
    if (r.status === 'completed' || r.status === 'signed') {
      out.push({ timestamp: dsAuditStamp(env.createdDate, t), action: 'Signed',
                 actor: r.name, ip: rIp, details: 'Signature and required fields completed' });
    } else if (r.status === 'declined') {
      out.push({ timestamp: dsAuditStamp(env.createdDate, t), action: 'Declined to Sign',
                 actor: r.name, ip: rIp, details: env.statusNote || 'Recipient declined' });
    } else if (r.status === 'authfail') {
      out.push({ timestamp: dsAuditStamp(env.createdDate, t), action: 'Authentication Failed',
                 actor: r.name, ip: rIp, details: 'Three failed SMS authentication attempts; access blocked' });
    } else if (r.status === 'expired') {
      out.push({ timestamp: dsAuditStamp(env.createdDate, t), action: 'Access Expired',
                 actor: r.name, ip: rIp, details: 'Signing link expired before completion' });
    } else if (r.status === 'received' || r.status === 'copied') {
      out.push({ timestamp: dsAuditStamp(env.createdDate, t), action: 'Copy Received',
                 actor: r.name, ip: rIp, details: 'Received a copy; no signature required' });
    }
  });

  /* Only a genuinely finished envelope gets sealed. */
  const signers = recips.filter(r => r.action !== 'Receives a Copy');
  const allSigned = signers.length > 0 && signers.every(r => r.status === 'completed' || r.status === 'signed');
  if (env.status === 'completed' && allSigned) {
    t += 2;
    out.push({ timestamp: dsAuditStamp(env.createdDate, t), action: 'Envelope Completed',
               actor: 'Docusign eSignature', ip: '—',
               details: 'All parties signed. Certificate of completion sealed with a SHA-256 digest.' });
  }
  if (env.status === 'voided') {
    t += 30;
    out.push({ timestamp: dsAuditStamp(env.createdDate, t), action: 'Envelope Voided',
               actor: sender, ip: ip, details: env.voidReason || 'Voided by sender' });
  }
  if (env.status === 'expired') {
    out.push({ timestamp: dsAuditStamp(env.closingDate || env.createdDate, 1439), action: 'Envelope Expired',
               actor: 'Docusign eSignature', ip: '—', details: 'Expiration reached before all recipients signed' });
  }

  return out;
}

/* Records something the visitor just did. Only their own actions are stored —
   the rest of the trail is derived, so storing it would only create a second
   copy that could fall out of step. */
function dsAddAuditLog(envId, action, details) {
  if (!dsDemo.auditLogs[envId]) dsDemo.auditLogs[envId] = [];
  const now = new Date();
  const ts = now.toISOString().slice(0, 19).replace('T', ' ') + ' ' + dsAuditTz();
  dsDemo.auditLogs[envId].push({
    timestamp: ts,
    action: action,
    actor: details?.actor || ((dsDemo.user ? dsDemo.user.name : 'Alex Rivera') + ' (VA)'),
    /* Derived from the envelope, never random: an audit entry whose IP changes
       on every repaint is not an audit entry. */
    ip: details?.ip || (typeof dsSOfficeIp !== 'undefined' ? dsSOfficeIp(envId) : '10.42.1.11'),
    details: details?.text || ''
  });
}

function dsGetAuditLogs(envId) {
  const env = dsGetEnvelope(envId);
  return dsBuildAuditTrail(env).concat(dsDemo.auditLogs[envId] || []);
}

function dsOpenAuditModal(envId) {
  const env = dsGetEnvelope(envId);
  if (!env) return;
  const logs = dsGetAuditLogs(envId);

  const rows = logs.map(l => <div className="ds-audit-row">
      <div className="ds-audit-time">{l.timestamp}</div>
      <div className="ds-audit-main">
        <div className="ds-audit-action">{l.action}</div>
        <div className="ds-audit-actor">User: <b>{l.actor}</b> · IP: <code>{l.ip}</code></div>
        {' '}
        {l.details ? <div className="ds-audit-details">{l.details}</div> : ''}
      </div>
    </div>);

  openLayer('dsAuditModalWrap', <div className="ds-modal-backdrop" id="dsAuditModalWrap"><div className="ds-modal-card">
      <div className="ds-modal-head">
        <div>
          <h3 className="ds-adopt-head-wrap">{dsIcon('history')} {'Envelope History & Audit Trail'}</h3>
          <div className="ds-audit-actor">{env.subject} · {env.id}</div>
        </div>
        {' '}
        <button type="button" className="ds-btn ds-cert-close-btn" onClick={() => dsCloseAuditModal()}>{dsIcon('x', 13)}</button>
      </div>
      <div className="ds-modal-body">
        <div className="ds-audit-banner">
          <b>Security Audit Record:</b>
          {' '}
          Every event in DocuSign is cryptographically timestamped with IP address and certificate hash.
        </div>
        <div>{rows}</div>
      </div>
      <div className="ds-modal-foot"><button type="button" className="ds-btn primary" onClick={() => dsCloseAuditModal()}>Close History</button></div>
    </div></div>);
}
function dsCloseAuditModal() {
  closeLayer('dsAuditModalWrap');
}

function dsCertPendingLabel(r, env) {
  switch (r.status) {
    case 'declined': return 'Declined to sign' + (env.statusNote ? '' : '');
    case 'authfail': return 'Authentication failed — signing blocked';
    case 'expired':  return 'Access expired before signing';
    case 'voided':   return 'Envelope voided before signing';
    case 'created':  return 'Not yet sent';
    default:         return 'Awaiting signature';
  }
}

function dsOpenCertificateModal(envId) {
  const env = dsGetEnvelope(envId);
  if (!env) return;
  dsMark('ds_cert_open');

  /* Status derivation — unchanged from the audited version. */
  const certSigners = (env.recipients || []).filter(r => r.action !== 'Receives a Copy');
  const ccRecips = (env.recipients || []).filter(r => r.action === 'Receives a Copy');
  const signedCount = certSigners.filter(r => r.status === 'completed' || r.status === 'signed').length;
  const sealed = env.status === 'completed' && certSigners.length > 0 && signedCount === certSigners.length;
  const certStatus =
    sealed                        ? 'Completed' :
    env.status === 'voided'       ? 'Voided' :
    env.status === 'declined'     ? 'Declined' :
    env.status === 'expired'      ? 'Expired' :
    env.status === 'authfail'     ? 'Authentication Failed' :
    env.status === 'draft'        ? 'Created' :
                                    'Sent';

  const envGuid = dsEnvelopeGuid(env.id);
  const guidFlat = envGuid.replace(/-/g, '');

  /* 12h timestamp helper: convert an ISO date to "M/D/YYYY H:MM:SS AM/PM" in Central Time.
     Deterministic: the minute/second comes from the PRNG seeded on the envelope + recipient,
     never from the clock. The hour parameter is the base hour (24h), offset is the day offset. */
  const rndTs = dsMulberry32(dsHashString('certts|' + env.id));
  function certTs(dateStr, hourBase) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    const h24 = hourBase || (9 + Math.floor(rndTs() * 8));
    const mn = Math.floor(rndTs() * 60);
    const sc = Math.floor(rndTs() * 60);
    const h12 = h24 === 0 ? 12 : (h24 > 12 ? h24 - 12 : h24);
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    return m + '/' + d + '/' + y + ' ' + h12 + ':' + String(mn).padStart(2, '0') + ':' + String(sc).padStart(2, '0') + ' ' + ampm;
  }

  const createdDate = env.createdDate || DS_TODAY;
  const sentTs = certTs(createdDate, 10);

  /* Per-signer timestamps: sent, viewed, signed — each advanced from the previous by PRNG minutes. */
  const signerRows = certSigners.map((r, idx) => {
    const hasSigned = r.status === 'completed' || r.status === 'signed';
    const rndR = dsMulberry32(dsHashString('certr|' + env.id + '|' + r.email));

    /* Sent timestamp: first signer gets sentTs, subsequent get a bit later */
    const [sy, sm, sd] = createdDate.split('-').map(Number);
    const sentH = 10 + idx;
    const sentMn = Math.floor(rndR() * 60);
    const sentSc = Math.floor(rndR() * 60);
    const sentH12 = sentH > 12 ? sentH - 12 : sentH;
    const sentAmpm = sentH >= 12 ? 'PM' : 'AM';
    const rSent = sm + '/' + sd + '/' + sy + ' ' + sentH12 + ':' + String(sentMn).padStart(2, '0') + ':' + String(sentSc).padStart(2, '0') + ' ' + sentAmpm;

    /* Viewed: 1-48 hours later */
    const viewHoursLater = 1 + Math.floor(rndR() * 47);
    const viewDate = new Date(Date.UTC(sy, sm - 1, sd, sentH + viewHoursLater, Math.floor(rndR() * 60), Math.floor(rndR() * 60)));
    const vM = viewDate.getUTCMonth() + 1, vD = viewDate.getUTCDate(), vY = viewDate.getUTCFullYear();
    const vH = viewDate.getUTCHours(), vMn = viewDate.getUTCMinutes(), vSc = viewDate.getUTCSeconds();
    const vH12 = vH === 0 ? 12 : (vH > 12 ? vH - 12 : vH);
    const vAmpm = vH >= 12 ? 'PM' : 'AM';
    const rViewed = vM + '/' + vD + '/' + vY + ' ' + vH12 + ':' + String(vMn).padStart(2, '0') + ':' + String(vSc).padStart(2, '0') + ' ' + vAmpm;

    /* Signed: 5-30 min after viewed */
    const signMinLater = 5 + Math.floor(rndR() * 25);
    const signDate = new Date(viewDate.getTime() + signMinLater * 60000);
    const sM = signDate.getUTCMonth() + 1, sD = signDate.getUTCDate(), sY = signDate.getUTCFullYear();
    const sH = signDate.getUTCHours(), sMn = signDate.getUTCMinutes(), sSc = signDate.getUTCSeconds();
    const sH12 = sH === 0 ? 12 : (sH > 12 ? sH - 12 : sH);
    const sAmpm = sH >= 12 ? 'PM' : 'AM';
    const rSigned = sM + '/' + sD + '/' + sY + ' ' + sH12 + ':' + String(sMn).padStart(2, '0') + ':' + String(sSc).padStart(2, '0') + ' ' + sAmpm;

    const ip = dsSOfficeIp(env.id + '|' + r.email);
    const sigHex = dsSignatureHex(env.id, r.email);

    /* Authentication Details block */
    let authBlock = '';
    if (r.accessCode) {
      const authTs = rViewed; /* code entered just before viewing */
      authBlock = <>
        {'\n        '}
        <div className="cert-disc">
          {'\n          '}
          <span className="k">{'Authentication Details'}</span>
          <br />
          {'\n            Access Code Entered: '}
          {authTs}
          <br />
          {'\n              Result: Passed'}
          <br />
          {'\n              Attempts: 1 of 3'}
          <br />
          {'\n              Code Reference: '}
          {r.accessCode}
          {'\n        '}
        </div>
      </>;
    } else if (r.smsAuth) {
      authBlock = <>
        {'\n        '}
        <div className="cert-disc">
          {'\n          '}
          <span className="k">{'Authentication Details'}</span>
          <br />
          {'\n            SMS Authentication:'}
          <br />
          {'\n              Type: SMS'}
          <br />
          {'\n              Status: Passed'}
          <br />
          {'\n              Phone: *** *** '}
          {Math.floor(rndR() * 9000 + 1000)}
          {'\n        '}
        </div>
      </>;
    } else if (r.idv) {
      authBlock = <>
        {'\n        '}
        <div className="cert-disc">
          {'\n          '}
          <span className="k">{'Authentication Details'}</span>
          <br />
          {'\n            ID Verification Details:'}
          <br />
          {'\n              Type: IDV'}
          <br />
          {'\n              Status: Passed'}
          <br />
          {'\n              Document Presented: State Driver Licence (TX)'}
          <br />
          {'\n              Checks: Document authenticity, biometric selfie match'}
          <br />
          {'\n              Submitted: '}
          {rViewed}
          <br />
          {'\n              Performed: '}
          {rViewed}
          {'\n        '}
        </div>
      </>;
    }

    /* Electronic Record and Signature Disclosure per signer */
    const discRndH = dsMulberry32(dsHashString('disc|' + env.id + '|' + r.email));
    const discId = (function () {
      let hex = '';
      while (hex.length < 32) hex += Math.floor(discRndH() * 0x100000000).toString(16).padStart(8, '0');
      hex = hex.slice(0, 32);
      return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20, 32);
    })();
    const discBlock = hasSigned ? <>
      {'\n        '}
      <div className="cert-disc">
        {'\n          '}
        <span className="k">{'Electronic Record and Signature Disclosure:'}</span>
        <br />
        {'\n            Accepted: '}
        {rViewed}
        <br />
        {'\n            ID: '}
        {discId}
        {'\n        '}
      </div>
    </> : '';

    /* Security level label */
    const secLabel = r.accessCode ? <>{'Email, Account Authentication (None), '}<b>{'Access Code'}</b></> :
      r.smsAuth ? <>{'Email, Account Authentication (None), '}<b>{'SMS'}</b></> :
      r.idv ? <>{'Email, Account Authentication (None), '}<b>{'ID Verification'}</b></> :
      'Email, Account Authentication (None)';

    return <>
      {'\n      '}
      <div className="cert-row">
        {'\n        '}
        <div className="c1">
          {'\n          '}
          <div className="who">{r.name}</div>
          {'\n          '}
          <div>{r.email}</div>
          {'\n          '}
          <div>{r.role}</div>
          {'\n          '}
          <div className="muted">{'Security Level: '}{secLabel}</div>
          {'\n          '}
          {authBlock}
          {'\n          '}
          {discBlock}
          {'\n        '}
        </div>
        {'\n        '}
        <div className="c2">
          {'\n          '}
          {hasSigned ? <>
            {'\n            '}
            <div className="cert-sig">
              {'\n              '}
              <div className="name">{r.name}</div>
              {'\n              '}
              <div className="sid">{sigHex}</div>
              {'\n            '}
            </div>
            {'\n            '}
            <div className="muted" ref={styleAttr('margin-top:6px;')}>
              {'Signature Adoption: Pre-selected Style'}
              <br />
              {'Using IP Address: '}
              {ip}
            </div>
            {'\n          '}
          </> : <span className="cert-nosig">{'Signature not yet recorded'}</span>}
          {'\n        '}
        </div>
        {'\n        '}
        <div className="c3">
          {'\n          Sent: '}
          {rSent}
          <br />
          {'\n          '}
          {hasSigned ? <>
            {'Viewed: '}
            {rViewed}
            <br />
            {'Signed: '}
            {rSigned}
          </> : <>
            {'Viewed: '}
            {r.viewedDate ? rViewed : r.status === 'waiting' ? '—' : rViewed}
            <br />
            {'Signed: —'}
          </>}
          {'\n        '}
        </div>
        {'\n      '}
      </div>
    </>;
  });

  /* Carbon Copy rows */
  const ccRows = ccRecips.map(r => {
    const rndC = dsMulberry32(dsHashString('certcc|' + env.id + '|' + r.email));
    const ccH = 10 + Math.floor(rndC() * 8);
    const [cy, cm, cd] = createdDate.split('-').map(Number);
    const ccTs = cm + '/' + cd + '/' + cy + ' ' + (ccH > 12 ? ccH - 12 : ccH) + ':' + String(Math.floor(rndC() * 60)).padStart(2, '0') + ':' + String(Math.floor(rndC() * 60)).padStart(2, '0') + ' ' + (ccH >= 12 ? 'PM' : 'AM');
    return <>
      {'\n      '}
      <div className="cert-row">
        {'\n        '}
        <div className="c1">
          {'\n          '}
          <div className="who">{r.name}</div>
          {'\n          '}
          <div>{r.email}</div>
          {'\n          '}
          <div>{r.role || 'Copy Recipient'}</div>
          {'\n          '}
          <div className="muted">{'Security Level: Email, Account Authentication (None)'}</div>
          {'\n          '}
          <div className="cert-disc">
            <span className="k">{'Electronic Record and Signature Disclosure:'}</span>
            <br />
            {'  Not Offered via DocuSign'}
          </div>
          {'\n        '}
        </div>
        {'\n        '}
        <div className="c2">{'COPIED'}</div>
        {'\n        '}
        <div className="c3">{'Sent: '}{ccTs}</div>
        {'\n      '}
      </div>
    </>;
  });

  /* Envelope Summary Events — derive from actual status with complete 4-stage audit trail */
  let summaryRows = [<div className="cert-row">
      <div className="c1">{'Envelope Sent'}</div>
      <div className="c2">{'Hashed/Encrypted'}</div>
      <div className="c3">{sentTs}</div>
    </div>];
  const lastRnd = dsMulberry32(dsHashString('certlast|' + env.id));
  const lH = 14 + Math.floor(lastRnd() * 6);
  const [ly, lm, ld] = createdDate.split('-').map(Number);
  const deliverDate = new Date(Date.UTC(ly, lm - 1, ld + 1 + Math.floor(lastRnd() * 3), lH, Math.floor(lastRnd() * 60), Math.floor(lastRnd() * 60)));
  const dM = deliverDate.getUTCMonth() + 1, dD = deliverDate.getUTCDate(), dY = deliverDate.getUTCFullYear();
  const dH = deliverDate.getUTCHours(), dMn = deliverDate.getUTCMinutes(), dSc = deliverDate.getUTCSeconds();
  const dH12 = dH === 0 ? 12 : (dH > 12 ? dH - 12 : dH);
  const dAmpm = dH >= 12 ? 'PM' : 'AM';
  const deliverTs = dM + '/' + dD + '/' + dY + ' ' + dH12 + ':' + String(dMn).padStart(2, '0') + ':' + String(dSc).padStart(2, '0') + ' ' + dAmpm;

  const completeDate = new Date(deliverDate.getTime() + (5 + Math.floor(lastRnd() * 25)) * 60000);
  const cM = completeDate.getUTCMonth() + 1, cD = completeDate.getUTCDate(), cY = completeDate.getUTCFullYear();
  const cH = completeDate.getUTCHours(), cMn = completeDate.getUTCMinutes(), cSc = completeDate.getUTCSeconds();
  const cH12 = cH === 0 ? 12 : (cH > 12 ? cH - 12 : cH);
  const cAmpm = cH >= 12 ? 'PM' : 'AM';
  const completeTs = cM + '/' + cD + '/' + cY + ' ' + cH12 + ':' + String(cMn).padStart(2, '0') + ':' + String(cSc).padStart(2, '0') + ' ' + cAmpm;

  const sealDate = new Date(completeDate.getTime() + 2000);
  const seM = sealDate.getUTCMonth() + 1, seD = sealDate.getUTCDate(), seY = sealDate.getUTCFullYear();
  const seH = sealDate.getUTCHours(), seMn = sealDate.getUTCMinutes(), seSc = sealDate.getUTCSeconds();
  const seH12 = seH === 0 ? 12 : (seH > 12 ? seH - 12 : seH);
  const seAmpm = seH >= 12 ? 'PM' : 'AM';
  const sealTs = seM + '/' + seD + '/' + seY + ' ' + seH12 + ':' + String(seMn).padStart(2, '0') + ':' + String(seSc).padStart(2, '0') + ' ' + seAmpm;

  if (sealed) {
    summaryRows.push(<div className="cert-row">
        <div className="c1">{'Certified Delivered'}</div>
        <div className="c2">{'Security Checked'}</div>
        <div className="c3">{deliverTs}</div>
      </div>);
    summaryRows.push(<div className="cert-row">
        <div className="c1">{'Signing Complete'}</div>
        <div className="c2">{'Security Checked'}</div>
        <div className="c3">{completeTs}</div>
      </div>);
    summaryRows.push(<div className="cert-row">
        <div className="c1">{'Completed'}</div>
        <div className="c2">{'Security Checked'}</div>
        <div className="c3">{sealTs}</div>
      </div>);
  } else if (signedCount > 0) {
    summaryRows.push(<div className="cert-row">
        <div className="c1">{'Certified Delivered'}</div>
        <div className="c2">{'Security Checked'}</div>
        <div className="c3">{deliverTs}</div>
      </div>);
    summaryRows.push(<div className="cert-row">
        <div className="c1">{'Signing Complete'}</div>
        <div className="c2 muted">{'Not yet reached'}</div>
        <div className="c3">{'—'}</div>
      </div>);
    summaryRows.push(<div className="cert-row">
        <div className="c1">{'Completed'}</div>
        <div className="c2 muted">{'Not yet reached'}</div>
        <div className="c3">{'—'}</div>
      </div>);
  } else if (env.status === 'voided') {
    summaryRows.push(<div className="cert-row">
        <div className="c1">{'Certified Delivered'}</div>
        <div className="c2">{'Security Checked'}</div>
        <div className="c3">{'Status: Voided'}</div>
      </div>);
    summaryRows.push(<div className="cert-row">
        <div className="c1">{'Signing Complete'}</div>
        <div className="c2">{'Security Checked'}</div>
        <div className="c3">{'Status: Voided'}</div>
      </div>);
    summaryRows.push(<div className="cert-row">
        <div className="c1">{'Completed'}</div>
        <div className="c2">{'Security Checked'}</div>
        <div className="c3">{'Status: Voided'}</div>
      </div>);
  } else if (env.status === 'declined') {
    summaryRows.push(<div className="cert-row">
        <div className="c1">{'Certified Delivered'}</div>
        <div className="c2">{'Security Checked'}</div>
        <div className="c3">{'Status: Declined'}</div>
      </div>);
    summaryRows.push(<div className="cert-row">
        <div className="c1">{'Signing Complete'}</div>
        <div className="c2">{'Security Checked'}</div>
        <div className="c3">{'Status: Declined'}</div>
      </div>);
    summaryRows.push(<div className="cert-row">
        <div className="c1">{'Completed'}</div>
        <div className="c2">{'Security Checked'}</div>
        <div className="c3">{'Status: Declined'}</div>
      </div>);
  } else {
    summaryRows.push(<div className="cert-row">
        <div className="c1">{'Certified Delivered'}</div>
        <div className="c2 muted">{'Not yet reached'}</div>
        <div className="c3">{'—'}</div>
      </div>);
    summaryRows.push(<div className="cert-row">
        <div className="c1">{'Signing Complete'}</div>
        <div className="c2 muted">{'Not yet reached'}</div>
        <div className="c3">{'—'}</div>
      </div>);
    summaryRows.push(<div className="cert-row">
        <div className="c1">{'Completed'}</div>
        <div className="c2 muted">{'Not yet reached'}</div>
        <div className="c3">{'—'}</div>
      </div>);
  }

  /* Source Envelope metadata */
  const docs = env.documents || [];
  const totalDocPages = docs.reduce((s, d) => s + (d.pages || 1), 0);
  const totalSigs = certSigners.length;
  const totalInits = (env.fields || []).filter(f => f.type === 'Initial').length;
  const senderName = (env.sender || 'Alex Rivera').replace(/\s*\(VA\)/, '');
  const senderEmail = 'alex.rivera@agency.example.com';
  const senderIp = dsSOfficeIp(env.id);

  /* (the whitespace of the plain template is kept: Download Certificate saves this box's markup) */
  openLayer('dsCertModalWrap', <div className="ds-modal-backdrop" id="dsCertModalWrap">
    {'\n    '}
    <div className="ds-modal-card ds-cert-card">
      {'\n      '}
      <div className="ds-modal-head ds-cert-head">
        {'\n        '}
        <div className="ds-cert-head-left">
          {'\n          '}
          <span>{dsIcon('award', 20)}</span>
          {'\n          '}
          <div>
            {'\n            '}
            <h3 className="ds-cert-title">{'Certificate of Completion'}</h3>
            {'\n            '}
            <div className="ds-cert-sub">{'Envelope Tracking ID: '}{env.id}</div>
            {'\n          '}
          </div>
          {'\n        '}
        </div>
        {'\n        '}
        <button type="button" className="ds-btn ds-cert-close-btn" onClick={() => dsCloseCertificateModal()}>{dsIcon('x', 13)}</button>
        {'\n      '}
      </div>
      {'\n      '}
      <div className="ds-modal-body ds-cert-body">
        {'\n        '}
        <div className="paper">
          {'\n\n        '}
          <h1 className="cert-title">{'Certificate Of Completion'}</h1>
          {'\n\n        '}
          <div className="cert-idline">
            {'\n          '}
            <span>{'Envelope Id: '}{guidFlat}</span>
            {'\n          '}
            <span><b>{'Status: '}{certStatus}</b></span>
            {'\n        '}
          </div>
          {'\n        '}
          <div className="cert-subject">
            {'\n          Subject: '}
            {env.subject}
            <br />
            {'\n          Customer Reference: '}
            {env.id}
            {'\n        '}
          </div>
          {'\n\n        '}
          <div ref={styleAttr('font-size:9.5px;font-weight:700;margin-bottom:4px;')}>{'Source Envelope:'}</div>
          {'\n        '}
          <div className="cert-grid">
            {'\n          '}
            <div>
              {'\n            '}
              <div>{'Document Pages: '}{totalDocPages}</div>
              {'\n            '}
              <div>{'Certificate Pages: '}{totalDocPages > 2 ? 3 : 2}</div>
              {'\n            '}
              <div>{'AutoNav: Enabled'}</div>
              {'\n            '}
              <div>{'EnvelopeId Stamping: Enabled'}</div>
              {'\n            '}
              <div>{'Time Zone: (UTC-06:00) Central Time (US & Canada)'}</div>
              {'\n          '}
            </div>
            {'\n          '}
            <div>
              {'\n            '}
              <div>{'Signatures: '}{totalSigs}</div>
              {'\n            '}
              <div>{'Initials: '}{totalInits}</div>
              {'\n          '}
            </div>
            {'\n          '}
            <div>
              {'\n            '}
              <div>{'Envelope Originator:'}</div>
              {'\n            '}
              <div>{senderName}</div>
              {'\n            '}
              <div>{'1201 Guadalupe St, Suite 300'}</div>
              {'\n            '}
              <div>{'Austin, TX 78701'}</div>
              {'\n            '}
              <div>{senderEmail}</div>
              {'\n            '}
              <div>{'IP Address: '}{senderIp}</div>
              {'\n          '}
            </div>
            {'\n        '}
          </div>
          {'\n\n        '}
          <div className="cert-sec"><span>{'Record Tracking'}</span></div>
          {'\n        '}
          <div className="cert-row">
            {'\n          '}
            <div className="c1">
              {'Status: Original'}
              <br />
              <span className="muted">{sentTs}</span>
            </div>
            {'\n          '}
            <div className="c2">
              {'Holder: '}
              {senderName}
              <br />
              <span className="muted">{senderEmail}</span>
            </div>
            {'\n          '}
            <div className="c3">{'Location: DocuSign'}</div>
            {'\n        '}
          </div>
          {'\n\n        '}
          <div className="cert-sec">
            <span>{'Signer Events'}</span>
            <span className="c2">{'Signature'}</span>
            <span className="c3">{'Timestamp'}</span>
          </div>
          {'\n        '}
          {(signerRows.length ? signerRows : null) || <div className="cert-empty">{' '}</div>}
          {'\n\n        '}
          <div className="cert-sec">
            <span>{'In Person Signer Events'}</span>
            <span className="c2">{'Signature'}</span>
            <span className="c3">{'Timestamp'}</span>
          </div>
          {'\n        '}
          <div className="cert-empty">{' '}</div>
          {'\n\n        '}
          <div className="cert-sec">
            <span>{'Editor Delivery Events'}</span>
            <span className="c2">{'Status'}</span>
            <span className="c3">{'Timestamp'}</span>
          </div>
          {'\n        '}
          <div className="cert-empty">{' '}</div>
          {'\n\n        '}
          <div className="cert-sec">
            <span>{'Agent Delivery Events'}</span>
            <span className="c2">{'Status'}</span>
            <span className="c3">{'Timestamp'}</span>
          </div>
          {'\n        '}
          <div className="cert-empty">{' '}</div>
          {'\n\n        '}
          <div className="cert-sec">
            <span>{'Intermediary Delivery Events'}</span>
            <span className="c2">{'Status'}</span>
            <span className="c3">{'Timestamp'}</span>
          </div>
          {'\n        '}
          <div className="cert-empty">{' '}</div>
          {'\n\n        '}
          <div className="cert-sec">
            <span>{'Certified Delivery Events'}</span>
            <span className="c2">{'Status'}</span>
            <span className="c3">{'Timestamp'}</span>
          </div>
          {'\n        '}
          <div className="cert-empty">{' '}</div>
          {'\n\n        '}
          <div className="cert-sec">
            <span>{'Carbon Copy Events'}</span>
            <span className="c2">{'Status'}</span>
            <span className="c3">{'Timestamp'}</span>
          </div>
          {'\n        '}
          {(ccRows.length ? ccRows : null) || <div className="cert-empty">{' '}</div>}
          {'\n\n        '}
          <div className="cert-sec">
            <span>{'Witness Events'}</span>
            <span className="c2">{'Signature'}</span>
            <span className="c3">{'Timestamp'}</span>
          </div>
          {'\n        '}
          <div className="cert-empty">{' '}</div>
          {'\n\n        '}
          <div className="cert-sec">
            <span>{'Notary Events'}</span>
            <span className="c2">{'Signature'}</span>
            <span className="c3">{'Timestamp'}</span>
          </div>
          {'\n        '}
          <div className="cert-empty">{' '}</div>
          {'\n\n        '}
          <div className="cert-sec">
            <span>{'Envelope Summary Events'}</span>
            <span className="c2">{'Status'}</span>
            <span className="c3">{'Timestamps'}</span>
          </div>
          {'\n        '}
          {summaryRows}
          {'\n\n        '}
          <div className="cert-sec">
            <span>{'Payment Events'}</span>
            <span className="c2">{'Status'}</span>
            <span className="c3">{'Timestamps'}</span>
          </div>
          {'\n        '}
          <div className="cert-empty">{' '}</div>
          {'\n\n        '}
          <div className="cert-sec"><span>{'Electronic Record and Signature Disclosure'}</span></div>
          {'\n        '}
          <div className="cert-legal">
            {'\n          '}
            <h3>{'Electronic Record and Signature Disclosure created on: 1/14/2024 10:02:41 AM'}</h3>
            {'\n          '}
            <p>
              {'From time to time, Lone Star Realty may be required by law to provide to you certain\n          written notices or disclosures. Described below are the terms and conditions for providing\n          to you such notices and disclosures electronically through the DocuSign system.'}
            </p>
            {'\n          '}
            <h3>{'Signer authentication'}</h3>
            {'\n          '}
            <p>
              {'Where the sender has applied an authentication requirement to a recipient, that recipient\n          must satisfy it before the signing session will open. An Access Code is a secret supplied by\n          the sender and shared with the recipient out of band; three consecutive failures block the\n          recipient and the envelope must be corrected before they can proceed. ID Verification\n          requires the recipient to submit a government-issued photo identity document, which is\n          checked for authenticity and matched against a live capture of the recipient.'}
            </p>
            {'\n          '}
            <h3>{'Getting paper copies'}</h3>
            {'\n          '}
            <p>
              {'At any time, you may request from us a paper copy of any record provided or made available\n          electronically to you by us.'}
            </p>
            {'\n          '}
            <h3>{'Required hardware and software'}</h3>
            {'\n          '}
            <p>
              {'Operating Systems: Windows 2000 or above, Mac OS X. Browsers: Final release versions of\n          Internet Explorer 6.0 or above, Mozilla Firefox, Safari, or Chrome. PDF Reader: Acrobat or\n          similar software may be required to view and print PDF files.'}
            </p>
            {'\n        '}
          </div>
          {'\n\n        '}
        </div>
        {'\n      '}
      </div>
      {'\n      '}
      <div className="ds-modal-foot">
        {'\n        '}
        <button type="button" className="ds-btn" onClick={() => dsDownloadCertificate(env.id)}>{dsIcon('download')}{' Download Certificate'}</button>
        {'\n        '}
        <button type="button" className="ds-btn primary" onClick={() => dsCloseCertificateModal()}>{'Close Certificate'}</button>
        {'\n      '}
      </div>
      {'\n    '}
    </div>
  </div>);
}
function dsCloseCertificateModal() {
  closeLayer('dsCertModalWrap');
}

function dsDownloadCertificate(envId) {
  const env = dsGetEnvelope(envId);
  if (!env) return;
  const body = document.querySelector('.ds-cert-body');
  if (!body) return;
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Certificate of Completion - ${env.id}</title><style>
    body { font-family: Arial, Helvetica, sans-serif; font-size: 9.5px; color: #24262b; margin: 0; padding: 36px 20px; background: #e9ebee; line-height: 1.45; }
    .paper { max-width: 760px; margin: 0 auto; background: #fff; padding: 46px 52px; box-shadow: 0 12px 40px rgba(20,25,22,.18); }
    .cert-title { text-align: center; font-size: 15px; font-weight: 400; margin: 0 0 18px; letter-spacing: .2px; color: #24262b; }
    .cert-idline { display: flex; justify-content: space-between; gap: 20px; font-size: 9.5px; border-bottom: 1px solid #24262b; padding-bottom: 5px; margin-bottom: 5px; }
    .cert-subject { font-size: 9.5px; margin-bottom: 12px; }
    .cert-grid { display: flex; gap: 26px; font-size: 9px; margin-bottom: 16px; }
    .cert-grid > div { flex: 1; }
    .cert-sec { display: flex; justify-content: space-between; gap: 16px; background: #e8eaed; border-top: 1px solid #b9bdc5; font-size: 9.5px; font-weight: 700; padding: 4px 6px; margin: 14px 0 0; }
    .cert-sec span { font-weight: 700; }
    .cert-sec span:first-child, .cert-sec .c1 { flex: 1; font-weight: 700; }
    .cert-sec .c2 { width: 200px; flex: none; font-weight: 700; }
    .cert-sec .c3 { width: 190px; flex: none; font-weight: 700; }
    .cert-row { display: flex; justify-content: space-between; gap: 16px; font-size: 9px; padding: 8px 6px; border-bottom: 1px solid #e4e6e9; }
    .cert-row .c1 { flex: 1; }
    .cert-row .c2 { width: 200px; flex: none; }
    .cert-row .c3 { width: 190px; flex: none; }
    .cert-row .who { font-weight: 700; font-size: 9.5px; }
    .cert-row .muted { color: #6e727c; }
    .cert-empty { font-size: 9px; color: #6e727c; padding: 6px; border-bottom: 1px solid #e4e6e9; min-height: 16px; }
    .cert-sig { border: 1px solid #b9bdc5; border-radius: 2px; padding: 12px 7px 3px; position: relative; background: #fff; min-height: 44px; display: inline-block; min-width: 140px; }
    .cert-sig::before { content: "Signed by:"; position: absolute; top: 2px; left: 6px; font-size: 6.5px; color: #6e727c; }
    .cert-sig .name { font-family: 'Brush Script MT', cursive, serif; font-size: 19px; font-style: italic; color: #002738; line-height: 1; }
    .cert-sig .sid { font-size: 6.5px; color: #6e727c; letter-spacing: .4px; margin-top: 3px; }
    .cert-nosig { font-size: 9px; color: #6e727c; font-style: italic; }
    .cert-disc { font-size: 8.5px; color: #24262b; margin-top: 6px; }
    .cert-disc .k { color: #6e727c; }
    .cert-legal { font-size: 8px; color: #3c4048; line-height: 1.5; margin-top: 8px; }
    .cert-legal h3 { font-size: 9px; margin: 12px 0 4px; font-weight: 700; }
    @media print { body { margin: 10mm; background: #fff; padding: 0; } .paper { box-shadow: none; padding: 0; } }
  </style></head><body>${body.innerHTML}</body></html>`;
  try {
    if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Certificate_Of_Completion_${env.id}.html`;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      setTimeout(() => { link.remove(); URL.revokeObjectURL(url); }, 200);
    }
  } catch (e) {}
  simToast(`Certificate of Completion downloaded (${env.id}).`, { tone: 'good' });
}

/* ---------- Deterministic Document Renderer (Phase A) ----------
   Generates a plausible, fully-styled HTML document for any envelope in the account.
   Uses envelope metadata (type, subject, recipients, dates, status) to generate
   coherent contract clauses, party definitions, and status-accurate signature blocks.
   Reuses the visual language of doc.css inlined in <style> so it is 100% self-contained
   and requires zero network requests. */
function dsGetDocPageContent(env, doc, curPage, totalPages, type, signers, closing, created) {
  const isFinalPage = curPage === totalPages;
  const isFirstPage = curPage === 1;
  const typeLower = (type || '').toLowerCase();
  const subj = (env.subject || '').toLowerCase();

  // Helper for initial slots at page bottom on intermediate pages
  const renderInitialsRow = () => {
    if (isFinalPage) return '';
    return `
      <div class="initials" style="display:flex;justify-content:flex-end;gap:20px;margin-top:28px;padding-top:14px;border-top:1px dashed #d8dbe0;">
        ${signers.map(r => {
          const isSigned = r.status === 'signed' || r.status === 'completed' || env.status === 'completed';
          const inits = dsRecipInitials(r.name || 'Signer');
          return `
            <div class="ibox" style="display:flex;flex-direction:column;align-items:center;gap:3px;">
              <div class="slot" style="width:54px;height:26px;border:1px solid #999;border-radius:3px;display:flex;align-items:center;justify-content:center;background:${isSigned ? 'rgba(238,242,255,0.75)' : '#fafafa'};font-family:'Brush Script MT',cursive,serif;font-size:16px;font-weight:700;color:#1e3a8a;">
                ${isSigned ? esc(inits) : ''}
              </div>
              <label style="font-family:-apple-system,BlinkMacSystemFont,sans-serif;font-size:9.5px;color:#777;text-transform:uppercase;">${esc(r.role || 'Signer')} Initials</label>
            </div>`;
        }).join('')}
      </div>`;
  };

  // PAGE 1: Parties, Property Description, Primary Consideration & Background
  if (isFirstPage) {
    if (/purchase|property|real estate/i.test(typeLower) || /purchase/i.test(subj)) {
      return `
        <h2 class="sec">1. Parties &amp; Property Identification</h2>
        <div class="row">
          ${signers.map(r => `<div class="f"><label>${esc(r.role || 'Party')}</label><div class="v big">${esc(r.name)}</div><div class="v mono">${esc(r.email)}</div></div>`).join('')}
        </div>
        <div class="row">
          <div class="f"><label>Property / Subject Transaction</label><div class="v big">${esc(env.subject)}</div></div>
          <div class="f"><label>Jurisdiction / County</label><div class="v">Travis County, State of Texas</div></div>
        </div>
        <h2 class="sec">2. Purchase Price &amp; Earnest Money Consideration</h2>
        <p class="clause">Buyer agrees to purchase and Seller agrees to convey the real property described herein. The agreed Purchase Price and Earnest Money escrow deposit shall be held pursuant to the Escrow Agreement and disbursed at final closing on or before <b>${esc(closing)}</b>.</p>
        <h2 class="sec">3. Effective Date &amp; Mutual Recitals</h2>
        <p class="clause">This Agreement is made effective as of <b>${esc(created)}</b>. The recitals set forth above are incorporated into and made an essential part of this contractual instrument.</p>
        ${renderInitialsRow()}`;
    } else if (/lease|rental/i.test(typeLower) || /lease/i.test(subj)) {
      return `
        <h2 class="sec">1. Lease Parties &amp; Demised Premises</h2>
        <div class="row">
          ${signers.map(r => `<div class="f"><label>${esc(r.role || 'Party')}</label><div class="v big">${esc(r.name)}</div><div class="v mono">${esc(r.email)}</div></div>`).join('')}
        </div>
        <div class="row">
          <div class="f"><label>Premises Description</label><div class="v big">${esc(env.subject)}</div></div>
        </div>
        <h2 class="sec">2. Lease Term &amp; Base Rental Rate</h2>
        <p class="clause">The lease term commences on <b>${esc(created)}</b> and terminates on <b>${esc(closing)}</b>. Tenant covenants to pay monthly base rent in advance on the first day of each calendar month without offset or deduction.</p>
        <h2 class="sec">3. Security Deposit &amp; Holding Account</h2>
        <p class="clause">Tenant has deposited with Landlord a security deposit to secure faithful performance of all covenants hereunder, held in a designated escrow trust account.</p>
        ${renderInitialsRow()}`;
    } else if (/hr|contractor|employment|onboarding/i.test(typeLower) || /contractor/i.test(subj)) {
      return `
        <h2 class="sec">1. Parties &amp; Engagement Scope</h2>
        <div class="row">
          ${signers.map(r => `<div class="f"><label>${esc(r.role || 'Party')}</label><div class="v big">${esc(r.name)}</div><div class="v mono">${esc(r.email)}</div></div>`).join('')}
        </div>
        <div class="row">
          <div class="f"><label>Engagement Project / Title</label><div class="v big">${esc(env.subject)}</div></div>
        </div>
        <h2 class="sec">2. Scope of Services &amp; Deliverables</h2>
        <p class="clause">Contractor shall perform professional services in virtual transaction coordination, document compliance, and client communications as requested by Company during the term commencing <b>${esc(created)}</b>.</p>
        <h2 class="sec">3. Compensation &amp; Invoicing Schedule</h2>
        <p class="clause">Company shall compensate Contractor pursuant to the agreed fee schedule upon receipt of verified task milestones and semi-monthly invoicing.</p>
        ${renderInitialsRow()}`;
    } else {
      return `
        <h2 class="sec">1. Designated Parties &amp; Background</h2>
        <div class="row">
          ${signers.map(r => `<div class="f"><label>${esc(r.role || 'Party')}</label><div class="v big">${esc(r.name)}</div><div class="v mono">${esc(r.email)}</div></div>`).join('')}
        </div>
        <div class="row">
          <div class="f"><label>Agreement Reference</label><div class="v big">${esc(env.subject)}</div></div>
        </div>
        <h2 class="sec">2. Purpose &amp; Consideration</h2>
        <p class="clause">This Agreement sets forth the mutual terms and obligations between the parties regarding <b>${esc(env.subject)}</b>, effective as of <b>${esc(created)}</b>.</p>
        <h2 class="sec">3. Primary Terms &amp; Conditions</h2>
        <p class="clause">Each party covenants to perform its respective covenants in good faith and in full compliance with applicable state and federal laws.</p>
        ${renderInitialsRow()}`;
    }
  }

  // PAGE 2 (when total >= 3): Financial Schedules, Due Diligence, Inspection & Performance Terms
  if (curPage === 2 && totalPages >= 3) {
    return `
      <h2 class="sec">4. Performance Terms &amp; Due Diligence Covenants</h2>
      <p class="clause">Each party shall exercise commercially reasonable diligence in satisfying all contractual milestones. The inspection and review period shall run concurrently from the Effective Date of <b>${esc(created)}</b>.</p>
      <div class="row">
        <div class="f"><label>Verification Period</label><div class="v">10 Business Days</div></div>
        <div class="f"><label>Escrow Agent</label><div class="v">Kaplan Title &amp; Escrow</div></div>
        <div class="f"><label>Target Closing / Completion</label><div class="v big">${esc(closing)}</div></div>
      </div>
      <h2 class="sec">5. Representations, Warranties &amp; Authority</h2>
      <p class="clause">Each signatory represents and warrants that they possess full corporate or personal authority to enter into and bind their respective party to this instrument without restriction.</p>
      <h2 class="sec">6. Escrow Procedures &amp; Title Verification</h2>
      <p class="clause">All funds, instruments, and closing certificates shall be delivered into escrow and released only upon full mutual verification and compliance verification.</p>
      ${renderInitialsRow()}`;
  }

  // PAGE 3 (when total >= 4): Confidentiality, Risk Allocation, Insurance & Covenants
  if (curPage === 3 && totalPages >= 4) {
    return `
      <h2 class="sec">7. Confidentiality &amp; Non-Public Information (NPI)</h2>
      <p class="clause">The parties agree that all confidential information, financial data, and Non-Public Personal Information (NPI) disclosed under this Agreement shall remain strictly confidential and protected from unauthorized third-party disclosure.</p>
      <h2 class="sec">8. Risk of Loss &amp; Indemnification</h2>
      <p class="clause">Each party shall indemnify, defend, and hold harmless the other party and its agents from any claims, losses, or liabilities arising out of gross negligence or willful misconduct.</p>
      <h2 class="sec">9. Maintenance &amp; Operating Covenants</h2>
      <p class="clause">During the pendency of this transaction, all assets, accounts, and premises shall be maintained in substantially the same condition as of the Effective Date.</p>
      ${renderInitialsRow()}`;
  }

  // PAGE 4 (when total >= 5): Default, Remedies, Termination & Force Majeure
  if (curPage === 4 && totalPages >= 5) {
    return `
      <h2 class="sec">10. Events of Default &amp; Notice Periods</h2>
      <p class="clause">Failure of either party to perform any material obligation under this Agreement shall constitute an Event of Default after written notice and expiration of a five (5) business day cure period.</p>
      <h2 class="sec">11. Remedies, Liquidated Damages &amp; Termination</h2>
      <p class="clause">Upon an uncured Event of Default, the non-defaulting party may pursue all remedies available at law or in equity, including specific performance or termination of this Agreement with return of deposit.</p>
      <h2 class="sec">12. Force Majeure &amp; Unforeseen Delays</h2>
      <p class="clause">Neither party shall be liable for delays occasioned by acts of God, governmental moratoria, strikes, or utility interruptions beyond reasonable control.</p>
      ${renderInitialsRow()}`;
  }

  // FINAL PAGE: General Legal Provisions, UETA / ESIGN Act
  if (isFinalPage) {
    return `
      <h2 class="sec">${totalPages > 1 ? (totalPages * 3 - 2) + '. ' : '3. '}General Legal Provisions &amp; Governing Law</h2>
      <p class="clause">This instrument constitutes the entire agreement between the parties and supersedes all prior negotiations, representations, or oral agreements. This Agreement shall be governed by and construed in accordance with the laws of the State of Texas, with exclusive venue in Travis County.</p>
      <h2 class="sec">${totalPages > 1 ? (totalPages * 3 - 1) + '. ' : '4. '}Electronic Execution &amp; DocuSign Legal Seal</h2>
      <p class="clause">The parties expressly agree that mutual electronic signatures transmitted and recorded via DocuSign eSignature satisfy all statutory requirements of the Electronic Signatures in Global and National Commerce Act (15 U.S.C. &sect; 7001 et seq.) and the Uniform Electronic Transactions Act.</p>`;
  }

  // Intermediate page fallback
  return `
    <h2 class="sec">Additional Covenants &amp; Operational Provisions</h2>
    <p class="clause">The parties further agree to all stipulations, exhibits, and schedules attached hereto and referenced in <b>${esc(env.subject)}</b>.</p>
    <h2 class="sec">Compliance &amp; Good Faith Cooperation</h2>
    <p class="clause">Both parties covenant to provide all supplemental documentation and signatures required to effectuate the closing and delivery of this transaction on or before <b>${esc(closing)}</b>.</p>
    ${renderInitialsRow()}`;
}

/* ---------- Envelope GUID ----------
   DocuSign identifies an envelope by a GUID and, with EnvelopeId Stamping on,
   burns "Docusign Envelope ID: <GUID>" into the top-left margin of every page
   it produces. The generated documents carried no such stamp, so the 88
   background envelopes printed as plain contracts while the three real library
   files — once stamped — printed as DocuSign output. Same account, two kinds of
   paper.

   ENV-2026-9041 stays exactly as it is: it is this simulator's customer
   reference, and the lessons, the exam, the notifications and the walkthrough
   row targets all address envelopes by it. The GUID is derived from it, so the
   pairing is stable across reloads and a trainee can match a stamped page back
   to a row in Agreements.

   Deterministic by construction — same envelope id, same GUID, forever. A
   Math.random() here would rewrite the stamp on every repaint, which is the
   one thing a document identifier must never do. */
/* The documents in documents/ carry their envelope GUID as a literal, burned into
   every page and repeated in their certificates and notification emails. Those
   literals are the source of truth for the envelopes they belong to — deriving a
   second, different GUID for the same envelope would put two identifiers on one
   file, which is precisely the confusion this stamp exists to remove. Everything
   else is derived. */
const DS_ENVELOPE_GUIDS = {
  'ENV-2026-9041': '4C2B9A17-3E5F-4D8A-9B21-77E3A1D0F5C6',  /* doc-purchase-agreement + doc-property-disclosure */
  'ENV-2026-8812': '9D4A61E7-2B08-4F3C-A5D1-6C8B037E9142',  /* doc-contractor-agreement */
  'ENV-2026-9002': '3F1C07B6-A9D2-4E58-BA0C-7719E4D3F820',  /* certificate-9002-auth */
  'ENV-2026-7799': 'E3B0C442-98FC-4C14-9AFB-F4C8996FB924'   /* certificate-anomaly, counterparty */
};

function dsEnvelopeGuid(envId) {
  if (DS_ENVELOPE_GUIDS[envId]) return DS_ENVELOPE_GUIDS[envId];
  /* Drawn from mulberry32 rather than by concatenating dsHashString(seed + i).
     FNV-1a over inputs that differ only in a trailing digit leaves the chunks
     visibly correlated — the first attempt produced 666B257C-676B-270F-686B-...,
     which no GUID has ever looked like. The PRNG is already in this file and
     mixes properly. */
  const rnd = dsMulberry32(dsHashString('envelope-guid|' + String(envId || '')));
  let hex = '';
  while (hex.length < 32) hex += Math.floor(rnd() * 0x100000000).toString(16).padStart(8, '0');
  hex = hex.slice(0, 32).split('');
  /* Version 4, variant 1 — the shape a DocuSign envelope id actually has. */
  hex[12] = '4';
  hex[16] = '89ab'[Math.floor(rnd() * 4)];
  hex = hex.join('').toUpperCase();
  return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) +
         '-' + hex.slice(16, 20) + '-' + hex.slice(20, 32);
}

function dsRenderEnvelopeDocument(env, docIndex, pageNum) {
  if (!env) return '<p>Document not available.</p>';
  docIndex = docIndex || 0;
  pageNum = pageNum || 1;
  const docs = env.documents && env.documents.length ? env.documents : [{ name: (env.subject || 'Document') + '.pdf', pages: 1 }];
  const doc = docs[docIndex] || docs[0];
  const totalPages = doc.pages || 1;
  const curPage = Math.max(1, Math.min(pageNum, totalPages));

  const recips = env.recipients || [];
  const type = env.type || 'Agreement';
  const created = env.createdDate || DS_TODAY;
  const closing = env.closingDate || '2026-09-01';
  /* When this document carries fields, the viewer paints a real "Sign here" tag over
     every unsigned line after load. Printing "[ Pending Signature ]" underneath one
     leaves two overlapping labels saying the same thing, so the placeholder gives way
     to the tag. Documents with no fields keep it — there the line would otherwise be
     an unexplained blank. */
  const hasTags = (env.fields || []).some(f => (f.docIndex || 0) === docIndex);
  const envGuid = dsEnvelopeGuid(env.id);

  // Build parties summary
  const signers = recips.filter(r => r.action !== 'Receives a Copy');

  /* One sheet per page, all of them, in one scroll.
     This used to render ONLY the active page, so a generated document had exactly one
     `.paper` in the DOM and scrolling stopped at the bottom of it, while the three real
     library documents ship all their pages at once and scroll straight through. Two
     navigation models in one viewer: the same "Next Page" control meant "regenerate the
     frame" on 88 envelopes and "jump within the document" on 3. DocuSign presents an
     envelope as a continuous scroll, so that is the model both paths use now, and
     pageNum became "scroll here after load" rather than "render only this". */
  const sigBlocksFor = () => `
    <h2 class="sec">${totalPages > 1 ? (totalPages * 3) + '. ' : '5. '}Execution &amp; Signatures</h2>
    <div class="sigrow">
      ${signers.map(r => {
        const isSigned = r.status === 'completed' || r.status === 'signed' || env.status === 'completed';
        const isVoided = env.status === 'voided' || r.status === 'voided';
        const isExpired = env.status === 'expired' || r.status === 'expired';
        const sigStamp = r.signatureData
          ? `<img src="${r.signatureData}" alt="Signature" style="max-height:36px;vertical-align:bottom;">`
          : `<span class="ds-signed-stamp ${r.signatureStyle || 'ds-sig-1'}" style="font-family:'Brush Script MT',cursive,serif;font-size:22px;color:#1e3a8a;font-style:italic;">${esc(r.name)}</span>`;
        return `
          <div class="sig">
            <div class="line" style="${isSigned ? 'color:#1e3a8a;' : 'color:#999;font-style:normal;font-size:12px;'}">
              ${isSigned ? sigStamp : (isVoided ? '[ VOIDED ]' : (isExpired ? '[ EXPIRED ]' : (hasTags ? '' : '[ Pending Signature ]')))}
            </div>
            <label>${esc(r.role || 'Signer')} &mdash; ${esc(r.name)} &middot; ${isSigned ? 'Signed: ' + esc(r.signedDate || env.createdDate || DS_TODAY) : esc(r.status || 'waiting')}</label>
          </div>`;
      }).join('')}
    </div>`;

  const sheetsHTML = Array.from({ length: totalPages }, (_, i) => {
    const pg = i + 1;
    const clauses = dsGetDocPageContent(env, doc, pg, totalPages, type, signers, closing, created);
    return `
  <div class="paper" data-page="${pg}">
    <div class="ds-envstamp" aria-hidden="true"><span>Docusign Envelope ID: ${esc(envGuid)}</span></div>
    ${pg === 1 ? `
    <div class="letterhead">
      <div>
        <h1>${esc(doc.name.replace(/\.pdf$/i, '').replace(/_/g, ' '))}</h1>
        <div class="sub">${esc(type)} &middot; DocuSign eSignature Package${totalPages > 1 ? ` &middot; ${totalPages} pages` : ''}</div>
      </div>
      <div class="ref"><b>${esc(env.id)}</b>Date: ${esc(created)}</div>
    </div>` : `
    <div class="contd">${esc(doc.name.replace(/\.pdf$/i, '').replace(/_/g, ' '))} &middot; ${esc(env.id)} &middot; continued</div>`}
    ${clauses}
    ${pg === totalPages ? sigBlocksFor() : ''}
    <div class="foot">Generated for SkillCloud Academy DocuSign Training &middot; Envelope ID: ${esc(env.id)}</div>
    <div class="pagenum">Page ${pg} of ${totalPages}</div>
  </div>`;
  }).join('');


  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(doc.name || env.subject)}</title>
  <style>
    :root { --ink: #24262b; --muted: #6e727c; --line: #d8dbe0; --green: #1c6b43; --blue: #0066cc; }
    * { box-sizing: border-box; }
    body { margin: 0; background: #e9ebee; font-family: Georgia, 'Times New Roman', Times, serif; color: var(--ink); padding: 24px 16px; }
    .banner { max-width: 760px; margin: 0 auto 12px; background: #fdf6e8; border-left: 4px solid #d9a441; color: #6b4c0f; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 12px; padding: 8px 14px; border-radius: 0 6px 6px 0; }
    .doc-nav-bar { max-width: 760px; margin: 0 auto 12px; display: flex; justify-content: space-between; align-items: center; gap: 10px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 12px; flex-wrap: wrap; }
    .doc-tabs { display: flex; gap: 6px; flex-wrap: wrap; }
    .doc-tab-btn { background: #fff; border: 1px solid #ccc; border-radius: 4px; padding: 4px 10px; font-size: 12px; cursor: pointer; font-family: inherit; font-weight: 600; color: #333; }
    .doc-tab-btn.active { background: #0066cc; color: #fff; border-color: #0066cc; }
    .page-pager { display: flex; align-items: center; gap: 8px; margin-left: auto; }
    .page-btn { background: #fff; border: 1px solid #ccc; border-radius: 4px; padding: 4px 8px; font-size: 11.5px; cursor: pointer; font-family: inherit; }
    .page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .page-count { font-weight: 600; color: #555; }
    .paper { position: relative; max-width: 760px; margin: 0 auto 26px; background: #fff; padding: 44px 52px 46px 78px; box-shadow: 0 8px 30px rgba(20, 25, 22, .15); line-height: 1.6; scroll-margin-top: 56px; }
    .ds-envstamp { position: absolute; left: 20px; top: 40px; height: 340px; width: 14px; pointer-events: none; }
    .ds-envstamp span { display: block; writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; font-family: Arial, Helvetica, sans-serif; font-size: 8px; letter-spacing: .55px; color: #8d929a; }
    .paper:last-of-type { margin-bottom: 0; }
    .contd { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 10px; text-transform: uppercase; letter-spacing: .5px; color: var(--muted); border-bottom: 1px solid var(--line); padding-bottom: 8px; margin-bottom: 22px; }
    .pagenum { position: absolute; bottom: 16px; right: 52px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 10.5px; letter-spacing: .4px; color: var(--muted); }
    .letterhead { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid var(--ink); padding-bottom: 14px; margin-bottom: 24px; }
    .letterhead h1 { font-size: 18px; margin: 0 0 4px; letter-spacing: .3px; }
    .letterhead .sub { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: .6px; }
    .letterhead .ref { text-align: right; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 12px; color: var(--muted); }
    .letterhead .ref b { display: block; color: var(--ink); font-size: 13px; }
    h2.sec { font-size: 13px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; text-transform: uppercase; letter-spacing: .6px; color: var(--blue); border-bottom: 1px solid var(--line); padding-bottom: 6px; margin: 24px 0 12px; }
    .row { display: flex; gap: 20px; margin-bottom: 10px; flex-wrap: wrap; }
    .row .f { flex: 1; min-width: 160px; }
    .row .f label { display: block; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 10px; text-transform: uppercase; letter-spacing: .4px; color: var(--muted); margin-bottom: 2px; }
    .row .f .v { font-size: 14px; }
    .row .f .v.big { font-weight: 700; font-size: 15px; }
    .row .f .v.mono { font-family: Consolas, monospace; font-size: 12px; color: #555; }
    p.clause { font-size: 13.5px; margin: 0 0 12px; }
    .sigrow { display: flex; gap: 24px; margin-top: 16px; flex-wrap: wrap; }
    .sig { flex: 1; min-width: 180px; }
    .sig .line { border-bottom: 1px solid var(--ink); height: 32px; font-family: 'Brush Script MT', cursive, sans-serif; font-size: 19px; padding-top: 4px; }
    /* Once a line holds a signature it becomes the bordered "Signed by:" block
       DocuSign draws, rather than a name resting on an underline. */
    .sig .line:not(:empty) { border: 1px solid #b9bdc5; border-radius: 2px; background: #fff; height: auto; min-height: 46px; padding: 13px 8px 3px; position: relative; }
    .sig .line:not(:empty)::before { content: "Signed by:"; position: absolute; top: 2px; left: 7px; font-family: Arial, Helvetica, sans-serif; font-size: 7px; font-style: normal; letter-spacing: .3px; color: #6e727c; }
    .sig label { display: block; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 10px; text-transform: uppercase; letter-spacing: .4px; color: var(--muted); margin-top: 6px; }
    .foot { margin-top: 28px; text-align: center; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 11px; color: var(--muted); }
  </style>
</head>
<body>
  <div class="banner">Official DocuSign Test Drive Document &middot; Envelope ID ${esc(envGuid)} &middot; Ref ${esc(env.id)} &middot; ${totalPages} page${totalPages === 1 ? '' : 's'}</div>
  ${sheetsHTML}
</body>
</html>`;
}

function dsViewEnvelopeDoc(envId, docIndex, pageNum) {
  const env = dsGetEnvelope(envId);
  if (!env) {
    simToast('Envelope not found.');
    return;
  }
  docIndex = docIndex || 0;
  pageNum = pageNum || 1;

  /* Two hard-coded branches used to live here, serving a single-page HTML file
     for ENV-2026-9041 and ENV-2026-8812 and returning early. Both discarded
     docIndex and pageNum, so ENV-2026-9041 — which carries two documents and
     nine pages — opened as one page with no navigation and no way to reach the
     Property Disclosure at all. The generic path below already handles multiple
     documents and real paging, so the special cases were removed rather than
     repaired. */

  const doc = (env.documents && env.documents[docIndex]) ? env.documents[docIndex] : { name: env.subject };
  const docName = doc.name || env.subject;

  /* An uploaded document was never read — only its name was. It used to refuse
     to open at all, which contradicted the wizard, where the same file does get
     blank stand-in sheets to place fields on. Same sheets here, so the two views
     tell the same story, and the banner inside them says what they are. */
  if (doc.uploaded) {
    SimEngine.viewDoc('about:blank', docName);
    const upFrame = document.getElementById('simDocFrame');
    if (upFrame) {
      /* (what the page wrote into the viewer frame is the engine's frame state) */
      simDocFrame({ dsDoc: null });
      /* Same fields as any other document. Placing a signature on a blank sheet
         and then finding the sent envelope empty would undo the whole point of
         giving uploads pages in the first place. */
      simDocFrame({ onload: () => {
        let ud;
        try { ud = upFrame.contentDocument; } catch (e) { return; }
        if (!ud || !ud.body) return;
        dsPaintViewerFields(ud, env, docIndex);
        /* Blank practice sheets are a document like any other: same bar, same scroll. */
        const uDocs = (env.documents && env.documents.length) ? env.documents : [doc];
        dsWireDocNav(ud, env, docIndex, pageNum, uDocs, doc.pages || DS_UPLOAD_BLANK_PAGES);
      } });
      simDocFrame({ srcdoc: dsBlankDocHTML(docName, doc.pages || DS_UPLOAD_BLANK_PAGES) });
    }
    return;
  }

  /* A document with a DS_DOC_LIBRARY entry has a real body on disk, so show that
     instead of generating one. Everything else keeps the synthetic renderer —
     the NDA, the listing agreement and the buyer representation have no file. */
  const lib = dsDocFromLibrary(docName);
  if (lib) { dsViewLibraryDoc(env, docIndex, pageNum, lib); return; }

  const html = dsRenderEnvelopeDocument(env, docIndex, pageNum);
  SimEngine.viewDoc('about:blank', docName);
  const frame = document.getElementById('simDocFrame');
  /* data-ds-doc identifies which library FILE the frame currently holds. A generated
     document is not one of them, so the marker has to go — left behind, dsViewLibraryDoc
     would read it as "already showing this file" and skip the reload that repaints the
     page bar. */
  if (frame) {
    simDocFrame({ dsDoc: null });
    /* The generated sheet gets the same tag layer as a library document. Without this
       the 81 background envelopes rendered signature LINES but never a single "Sign
       here" tag, while the detail panel told the trainee the envelope had fields on
       it. Anchoring measures element boxes, so it has to wait for layout. */
    simDocFrame({ onload: () => {
      let gd;
      try { gd = frame.contentDocument; } catch (e) { return; }
      if (!gd || !gd.body) return;
      dsPaintViewerFields(gd, env, docIndex, { pendingOnly: true });
      const gDocs = (env.documents && env.documents.length) ? env.documents : [doc];
      dsWireDocNav(gd, env, docIndex, pageNum, gDocs, doc.pages || 1);
    } });
    simDocFrame({ srcdoc: html });
  }
}

/* ---------- Library documents ----------
   Loaded into the viewer frame by src, not read in and re-emitted. An iframe
   navigation is not fetch/XHR/WebSocket, so the module keeps its zero-network
   invariant, and it is the same mechanism SimEngine.viewDoc has always used.

   The synthetic renderer builds its page bar into its own markup. Here the file
   on disk knows nothing about envelopes, so the bar is injected after load.
   Both paths end up presenting the same chrome. The frame is same-origin, so
   contentDocument is reachable without a request. */
function dsViewLibraryDoc(env, docIndex, pageNum, lib) {
  const frame = document.getElementById('simDocFrame');
  const already = frame && frame.getAttribute('data-ds-doc') === lib.id;

  SimEngine.viewDoc(lib.path, lib.title || lib.name);
  if (!frame) return;
  simDocFrame({ dsDoc: lib.id });

  const run = () => dsDecorateLibraryDoc(frame, env, docIndex, pageNum, lib);

  /* onload is reassigned every time, deliberately. Re-pointing src at the file
     already loaded makes the browser reload it, and that reload fires whatever
     handler is registered — so a handler left over from the previous call would
     redecorate with that call's page number and undo this one. Assigning the
     fresh closure first means the reload lands on the right page.

     run() is also called directly for the case where the browser serves the
     same src without a reload and no load event ever arrives. Decorating twice
     is harmless: the decorator removes the previous bar before building one. */
  simDocFrame({ onload: run });
  if (already) run();
}

/* Stamping signatures on real library documents (doc-*.html) */
/* Fills the document's own execution slots for parties who have already signed.
   `consumed` is the set of elements the tag layer already claimed, handed in by
   dsPaintViewerFields.

   This used to bail out entirely whenever the envelope carried any custom field —
   which meant the three curriculum envelopes, the only ones with real documents
   behind them, never had a single signature or initial rendered. John Smith read
   as "completed" everywhere in the product while his signature line sat blank.
   Now the two passes cooperate: tags win on the slots they occupy, and every other
   slot is still stamped according to that recipient's actual status. */
function dsStampLibraryDocSignatures(d, env, consumed) {
  if (!d || !d.body || !env) return;
  const recips = env.recipients || [];
  /* Only signers are ever stamped. A "Receives a Copy" recipient putting a signature
     on a document would contradict the whole point of Lesson 2. */
  const signerRecips = recips.filter(r => r.action !== 'Receives a Copy');
  const isEnvCompleted = env.status === 'completed';
  const taken = consumed || new Set();
  /* Drawn signatures are images rendered into the file's own signature line (portals). */
  const stamps = [];

  // 1. Initial Slots (.initials .ibox .slot)
  const iboxes = Array.from(d.querySelectorAll('.initials .ibox, .ibox'));
  iboxes.forEach(ib => {
    const label = (ib.querySelector('label')?.textContent || '').toLowerCase();
    const slot = ib.querySelector('.slot');
    if (!slot || taken.has(slot)) return;

    /* No `|| recips[0]` fallback. A document carries execution slots for parties who
       are not recipients of this envelope at all — the purchase agreement has a
       "Broker Acknowledgement — Austin Premier Realty" line, and falling back to the
       first recipient stamped John Smith's name onto the broker's line. An unmatched
       slot is a slot nobody on this envelope signs, and it stays blank. */
    const recip = dsMatchRecipByLabel(label, signerRecips);

    if (recip && (recip.status === 'signed' || recip.status === 'completed' || isEnvCompleted)) {
      const inits = dsRecipInitials(recip.name || 'Signer');
      slot.textContent = inits;
      slot.setAttribute('style',
        'display:flex;align-items:center;justify-content:center;color:#1e3a8a;' +
        'font-family:"Brush Script MT",cursive,serif;font-size:16px;font-weight:700;' +
        'background:rgba(238,242,255,0.7);border-radius:3px;');
    }
  });

  // 2. Signature Lines (.sigrow .sig, .sig)
  const sigRows = Array.from(d.querySelectorAll('.sigrow'));
  sigRows.forEach(row => {
    const sigs = Array.from(row.querySelectorAll('.sig'));
    if (!sigs.length) return;

    let matchedRecip = null;
    sigs.forEach((sig, idx) => {
      const label = (sig.querySelector('label')?.textContent || '').toLowerCase();
      const line = sig.querySelector('.line');
      if (!line || taken.has(line)) return;

      if (label.includes('date')) {
        /* A date belongs to the signature immediately to its left. Guessing "any
           recipient who happens to have signed" put a date next to an empty line. */
        const r = matchedRecip;
        if (r && (r.status === 'signed' || r.status === 'completed' || isEnvCompleted)) {
          line.textContent = dsDateUS(r.signedDate || env.completedDate || env.createdDate || DS_TODAY);
          line.setAttribute('style',
            'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;' +
            'font-size:12.5px;font-weight:600;color:#1e3a8a;display:flex;align-items:flex-end;padding-bottom:6px;transform:translateY(-6px);');
        }
      } else {
        const recip = dsMatchRecipByLabel(label, signerRecips);

        if (recip) matchedRecip = recip;
        else matchedRecip = null;   /* so the Date cell beside it stays blank too */

        if (recip && (recip.status === 'signed' || recip.status === 'completed' || isEnvCompleted)) {
          if (recip.signatureData) {
            line.textContent = '';
            stamps.push({ key: 'st:' + stamps.length, container: line, el: <img src={recip.signatureData} alt="Signature" style={{ maxHeight: '28px', verticalAlign: 'bottom', transform: 'translateY(-10px)', display: 'block' }} /> });
            line.setAttribute('style', 'display:flex;align-items:flex-end;padding-bottom:0;');
          } else {
            line.textContent = recip.name || 'Signed';
            line.setAttribute('style',
              'font-family:"Brush Script MT",cursive,serif;font-size:20px;color:#1e3a8a;font-style:italic;' +
              'display:flex;align-items:flex-end;padding-bottom:6px;transform:translateY(-6px);');
          }
        }
      }
    });
  });
  setFrameDecos('st:', stamps);
}

/* ---------- Document navigation bar ----------
   One implementation for both kinds of document, injected into the frame after load.

   What it replaces: the library path built its own bar, the generated path baked a
   different one into its markup, and both drove "Prev / Next" by calling
   dsViewEnvelopeDoc() again — reloading the whole frame to perform what is, in a
   document that already holds all its pages, a scroll. The counter was printed once at
   render time and never updated, so scrolling to page 6 left it reading "Page 1 of 6",
   Prev stayed disabled because it believed you were still on page 1, and Next moved you
   BACKWARDS to page 2.

   Now the counter follows the scroll and the buttons scroll. Only switching to a
   different document in the envelope reloads the frame, because that genuinely is a
   different file. */
function dsWireDocNav(d, env, docIndex, pageNum, docs, totalPages) {
  if (!d || !d.body) return;
  const win = d.defaultView;
  const sheets = Array.from(d.querySelectorAll('[data-page]'));

  /* Re-decorating is normal: dsViewLibraryDoc calls the decorator on load AND directly
     when the browser serves the same src without reloading. Tear the previous bar and
     its listener down first, or every re-entry stacks another scroll handler. */
  setFrameDecos('nav:', []);
  const prevHost = d.getElementById('dsDocNavHost');
  if (prevHost) prevHost.remove();
  if (d.__dsNavScroll && win) win.removeEventListener('scroll', d.__dsNavScroll);

  if (!sheets.length) return;

  /* Positions the scroller by hand rather than calling scrollIntoView.
     Same reason the counter no longer waits on requestAnimationFrame: a smooth
     scrollIntoView is animation, and animation does not run in a frame that is not
     compositing, so the button would silently do nothing. Adjusting scrollTop by the
     sheet's current offset is exact, instant and always happens — and it is what a page
     button in a document viewer should do anyway. sync() is called straight after so the
     counter never lags a frame behind the jump. */
  const goTo = pg => {
    const t = sheets.find(x => +x.getAttribute('data-page') === pg);
    if (!t) return;
    const scroller = d.scrollingElement || d.documentElement;
    scroller.scrollTop += t.getBoundingClientRect().top - 56;
    sync();
  };

  /* Which page you are actually looking at: the last sheet whose top has passed under
     the bar. Sheets are in document order, so a plain scan is exact — and it stays
     correct for a sheet taller than the viewport, which threshold-based observers do
     not handle cleanly. */
  const current = () => {
    const probe = 72;
    let cur = sheets[0];
    for (const sh of sheets) { if (sh.getBoundingClientRect().top <= probe) cur = sh; }
    return +cur.getAttribute('data-page') || 1;
  };

  /* The page counter is the bar's only changing state. */
  const nav = { pg: null };
  const sync = () => { nav.pg = current(); draw(); };

  /* Called straight from the scroll event, deliberately not coalesced through
     requestAnimationFrame. rAF does not run while the frame is not compositing — a
     background tab, a hidden pane — and the counter would then sit frozen on whatever
     page it last saw while the reader scrolled on. sync() is a read of at most a dozen
     bounding rects, which is far cheaper than the risk of it silently not running. */
  const onScroll = () => sync();
  d.__dsNavScroll = onScroll;
  if (win) win.addEventListener('scroll', onScroll, { passive: true });

  /* The pager only earns its place on a multi-page document; the tabs on a multi-document
     envelope. With neither, the bar is noise. */
  if (docs.length <= 1 && totalPages <= 1) return;

  /* The bar is rendered by React into a box-less mount point at the top of the body
     (display:contents, so the sticky bar still sticks to the body). */
  const host = d.createElement('div');
  host.id = 'dsDocNavHost';
  host.style.display = 'contents';
  d.body.insertBefore(host, d.body.firstChild);
  setFrameDecos('nav:', [{ key: 'nav:bar', container: host, el: <DsDocNav nav={nav} env={env} docIndex={docIndex} docs={docs} totalPages={totalPages} onGo={delta => goTo(current() + delta)} /> }]);
  sheets.forEach(sh => { sh.style.scrollMarginTop = '56px'; });
  sync();

  /* Open on the requested page. Callers still pass a page number — the lesson steps and
     the "View" chips do — it just means "start here" now instead of "render only this". */
  const startPage = Math.max(1, Math.min(pageNum || 1, totalPages));
  if (startPage > 1) goTo(startPage);
  sync();
}

const DS_NAV_BTN = 'background:#fff;border:1px solid #ccc;border-radius:4px;padding:4px 8px;font-size:11.5px;font-family:inherit;';
function DsDocNav({ nav, env, docIndex, docs, totalPages, onGo }) {
  const navBtn = (label, delta, off) => (
    <button type="button" disabled={off} style={css(DS_NAV_BTN + 'cursor:' + (off ? 'not-allowed' : 'pointer') + ';opacity:' + (off ? '.4' : '1') + ';')} onClick={() => onGo(delta)}>{label}</button>
  );
  return <Live>{() => {
    const pg = nav.pg || 1;
    return <div id="dsDocNav" style={css('position:sticky;top:0;z-index:20;display:flex;align-items:center;' +
      'justify-content:space-between;gap:16px;flex-wrap:wrap;' +
      'background:#fff;border-bottom:1px solid #d8dbe0;padding:10px 18px;' +
      'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;' +
      'font-size:12.5px;box-shadow:0 2px 8px rgba(20,25,22,.08);margin-bottom:18px;')}>
      {/* Document tabs. Switching document IS a reload — it is another file. */}
      {docs.length > 1 ? <div style={css('display:flex;gap:6px;flex-wrap:wrap;')}>
        {docs.map((dd, i) => <button type="button" style={css(
          'border:1px solid ' + (i === docIndex ? '#260559' : '#ccc') + ';' +
          'background:' + (i === docIndex ? '#260559' : '#fff') + ';' +
          'color:' + (i === docIndex ? '#fff' : '#24262b') + ';' +
          'border-radius:4px;padding:5px 10px;font-size:11.5px;cursor:pointer;font-family:inherit;')} onClick={() => dsViewEnvelopeDoc(env.id, i, 1)}>{dd.name}</button>)}
      </div> : null}
      <div style={css('display:flex;align-items:center;gap:10px;margin-left:auto;' + (totalPages <= 1 ? 'display:none;' : ''))}>
        {navBtn('← Prev Page', -1, pg <= 1)}
        <span style={css('font-weight:600;color:#555;min-width:88px;text-align:center;')}>{nav.pg ? 'Page ' + pg + ' of ' + totalPages : null}</span>
        {navBtn('Next Page →', 1, pg >= totalPages)}
      </div>
    </div>;
  }}</Live>;
}

function dsDecorateLibraryDoc(frame, env, docIndex, pageNum, lib) {
  let d;
  try { d = frame.contentDocument; } catch (e) { return; }
  if (!d || !d.body) return;

  const docs  = (env.documents && env.documents.length) ? env.documents : [{ name: lib.name, pages: lib.pages }];
  const total = lib.pages || 1;

  /* Order matters: the tag layer runs first and reports which slots it took, so the
     stamping pass can fill only what is left instead of writing underneath a tag. */
  const consumed = dsPaintViewerFields(d, env, docIndex);
  dsStampLibraryDocSignatures(d, env, consumed);

  /* Same bar the generated documents get. It used to be hand-built here, with a counter
     printed once and Prev/Next that reloaded the file. */
  dsWireDocNav(d, env, docIndex, pageNum, docs, total);
}

/* ---------- Anchoring fields to the document's own slots ----------
   Every library document (documents/doc-*.html) marks its own execution points:
   `.sigrow > .sig > (.line + label)` for signatures and dates, `.ibox > .slot` for
   initials. Before this existed, a field with no x/y fell back to a single default
   coordinate, so ENV-2026-9041's four fields all landed stacked on top of each other
   at 16%/22% of page 1 while the real signature block on page 6 stayed empty. The
   fix is to stop guessing: find the element the field belongs on, measure it, and
   place the tag there. Fields the trainee places by hand already carry real x/y and
   are left exactly where they were dropped. */

/* One matcher, shared by the tag layer and the stamping pass, so a label can never
   resolve to one recipient in one and a different one in the other. */
function dsMatchRecipByLabel(label, recips) {
  label = (label || '').toLowerCase();
  if (!label) return null;
  return (recips || []).find(r => {
    const name = (r.name || '').toLowerCase();
    const role = (r.role || '').toLowerCase();
    if (name && label.indexOf(name) > -1) return true;
    if (role && label.indexOf(role) > -1) return true;
    /* Last-name match: documents say "Buyer Signature — John Smith", correction may
       have renamed the recipient, and a surname still identifies the party. */
    const last = name.split(' ').filter(Boolean).pop();
    return !!(last && last.length > 2 && label.indexOf(last) > -1);
  }) || null;
}

/* Percentage offset of `el` inside `page`, or null when either has no layout yet
   (a frame decorated before paint would divide by zero). */
function dsPctWithin(page, el) {
  const pr = page.getBoundingClientRect();
  const er = el.getBoundingClientRect();
  if (!pr.width || !pr.height) return null;
  return {
    x: Math.round(((er.left - pr.left) / pr.width) * 1000) / 10,
    y: Math.round(((er.top - pr.top) / pr.height) * 1000) / 10,
    w: Math.round((er.width / pr.width) * 1000) / 10
  };
}

/* Finds the element a field should sit on. `kind` is 'initial' | 'signature' | 'date'.
   Returns { pos, el } — el is handed back so the stamping pass knows this slot is
   already spoken for and must not double-fill it. */
function dsFieldAnchor(page, kind, recip, recips, seq) {
  if (kind === 'initial') {
    const slots = Array.from(page.querySelectorAll('.ibox'));
    if (!slots.length) return null;
    /* Match the box by its own label first; only fall back to signing order. */
    let box = slots.find(b => dsMatchRecipByLabel(b.querySelector('label') ? b.querySelector('label').textContent : '', [recip]) );
    if (!box) box = slots[Math.min(seq || 0, slots.length - 1)];
    const slot = box.querySelector('.slot') || box;
    const pos = dsPctWithin(page, slot);
    return pos ? { pos: pos, el: slot } : null;
  }

  const rows = Array.from(page.querySelectorAll('.sigrow'));
  if (!rows.length) return null;

  /* A row belongs to whichever recipient its signature label names. */
  let row = rows.find(rw => {
    const sig = rw.querySelector('.sig');
    if (!sig) return false;
    const lb = sig.querySelector('label');
    return dsMatchRecipByLabel(lb ? lb.textContent : '', [recip]) === recip;
  });
  if (!row) row = rows[Math.min(seq || 0, rows.length - 1)];

  const sigs = Array.from(row.querySelectorAll('.sig'));
  if (!sigs.length) return null;
  const labelOf = sg => ((sg.querySelector('label') || {}).textContent || '').toLowerCase();

  let cell;
  if (kind === 'date') cell = sigs.find(sg => labelOf(sg).indexOf('date') > -1) || sigs[1] || sigs[0];
  else                 cell = sigs.find(sg => labelOf(sg).indexOf('date') === -1) || sigs[0];

  const line = cell.querySelector('.line') || cell;
  const pos = dsPctWithin(page, line);
  return pos ? { pos: pos, el: line } : null;
}

function dsFieldShortLabel(f, who) {
  const label = (f.label || f.type || '').trim();
  const name = (who || '').trim();
  if (name && label.toLowerCase().indexOf(name.toLowerCase()) === 0) {
    const rest = label.slice(name.length).trim();
    if (rest) return rest;
  }
  return label || f.type;
}

/* Returns the set of document elements the tag layer took over, so the stamping
   pass that runs after it does not write a second signature underneath a tag. */
function dsPaintViewerFields(d, env, docIndex, opts) {
  const consumed = new Set();
  /* pendingOnly is for the generated sheet, which already draws completed signatures
     and initials into its own markup. Painting a "done" tag over those would print
     the same signature twice on the same line. Library documents arrive blank and
     need the full set. */
  const pendingOnly = !!(opts && opts.pendingOnly);
  const fields = (env.fields || []).filter(f => (f.docIndex || 0) === (docIndex || 0));
  /* The tags are rendered into the frame's pages (portals); a new call replaces them. */
  const boxes = [];
  setFrameDecos('vf:', boxes);
  if (!fields.length) return consumed;
  const recs = env.recipients || [];

  /* Per-page counter, used two ways: to pick which execution row an unlabelled field
     belongs to, and — when a page has no anchors at all — to stagger the fallback
     coordinates so fields can never pile up on one spot the way they used to. */
  const seqByPage = {};

  fields.forEach(f => {
    const pageNo = f.page || 1;
    const page = d.querySelector('[data-page="' + pageNo + '"]');
    if (!page) return;
    if (d.defaultView.getComputedStyle(page).position === 'static') page.style.position = 'relative';

    const ri = recs.findIndex(r => r.id === f.recipientId);
    const recip = recs[ri];
    const color = DS_RECIP_COLORS[(ri < 0 ? 0 : ri) % DS_RECIP_COLORS.length];
    const rFirstName = (recip && recip.name) ? recip.name.split(' ')[0] : 'Signer';
    const isInit = /init/i.test(f.type || f.label || '');
    const isDate = /date/i.test(f.type || f.label || '');
    const isSig = !isDate && /sign/i.test(f.type || f.label || '');
    const isDone = (f.value != null && f.value !== '') || (recip && (recip.status === 'signed' || recip.status === 'completed' || env.status === 'completed'));
    if (pendingOnly && isDone) return;

    let dispLabel = '';
    if (isInit) dispLabel = `${rFirstName} Init`;
    else if (isDate) dispLabel = `${rFirstName} Date`;
    else if (isSig) dispLabel = `${rFirstName} Sign`;
    else dispLabel = `${rFirstName} — ${f.type || 'Field'}`;

    const key = 'p' + pageNo;
    const seq = seqByPage[key] || 0;

    let posX = f.x;
    let posY = f.y;

    /* A hand-placed field keeps its own coordinates. Everything else is anchored to
       the document's own execution slot, which is the only way a tag lands on the
       line it belongs to instead of on a guess. */
    const wantsAnchor = (posX == null || posY == null);
    if (wantsAnchor) {
      const kind = isInit ? 'initial' : (isDate ? 'date' : 'signature');
      const anchor = dsFieldAnchor(page, kind, recip, recs, ri < 0 ? seq : ri);
      if (anchor) {
        consumed.add(anchor.el);
        posX = anchor.pos.x;
        posY = anchor.pos.y;
        /* Initial boxes are small and centred; centre the 76px tag on them. */
        if (isInit) {
          const pw = page.getBoundingClientRect().width || 1;
          posX = Math.round(Math.max(1, Math.min(88, anchor.pos.x + anchor.pos.w / 2 - (76 / pw) * 50)) * 10) / 10;
        }
      } else {
        /* No anchor on this page — spread down the sheet instead of stacking. */
        posX = 16;
        posY = Math.min(88, 22 + seq * 7);
      }
      seqByPage[key] = seq + 1;
    }

    const boxClass = 'dsview-field' + (isInit ? ' is-initial' : '') + (isDone ? ' is-done' : ' is-pending');
    let boxText = null, boxStyle = '';

    if (isDone) {
      // Completed Field Stamp: clean signature/initial/date stamp
      if (isInit) {
        boxText = dsRecipInitials(recip ? recip.name : f.value);
        boxStyle = (
          'position:absolute;left:' + posX + '%;top:' + posY + '%;' +
          'width:76px;height:28px;border-radius:3px;z-index:4;box-sizing:border-box;' +
          'display:flex;align-items:center;justify-content:center;text-align:center;' +
          'background:rgba(238,242,255,0.9);border:1px solid #4338ca;' +
          'font-family:"Brush Script MT",cursive,serif;font-size:16px;font-weight:700;color:#1e3a8a;');
      } else if (isSig) {
        /* An adopted signature in DocuSign is not a name written on the line: it is a
           bordered block captioned "Signed by:", holding the signature, with the
           16-character signature id beneath it. Printing just the script name was the
           single biggest tell that these documents had not been through DocuSign. */
        const sigText = (f.value || '').replace(/^Signed by /i, '') || (recip ? recip.name : 'Signed');
        const mark = (recip && recip.signatureData)
          ? <img src={recip.signatureData} alt="Signature" style={{ maxHeight: '22px', display: 'block' }} />
          : <span style={{ fontFamily: "'Brush Script MT',cursive,serif", fontSize: '19px', fontStyle: 'italic', color: '#002738', lineHeight: '1' }}>{sigText}</span>;
        boxText =
          <>
            <span style={{ position: 'absolute', top: '2px', left: '6px', font: '400 6.5px/1 Arial,Helvetica,sans-serif', color: '#6e727c', letterSpacing: '.3px' }}>Signed by:</span>
            {mark}
            <span style={{ position: 'absolute', bottom: '2px', left: '6px', font: '400 6.5px/1 Arial,Helvetica,sans-serif', color: '#8d929a', letterSpacing: '.4px' }}>{dsSignatureHex(env.id, (recip && recip.email) || f.id)}</span>
          </>;
        boxStyle = (
          'position:absolute;left:' + posX + '%;top:' + posY + '%;' +
          'min-width:150px;height:46px;z-index:4;box-sizing:border-box;' +
          'display:flex;align-items:center;justify-content:flex-start;' +
          'border:1px solid #b9bdc5;border-radius:2px;background:#fff;' +
          'padding:11px 8px 3px;transform:translateY(-30px);');
      } else if (isDate) {
        boxText = f.value || dsDateUS(recip?.signedDate || DS_TODAY);
        boxStyle = (
          'position:absolute;left:' + posX + '%;top:' + posY + '%;' +
          'min-width:76px;height:26px;z-index:4;box-sizing:border-box;' +
          'display:flex;align-items:flex-end;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;' +
          'font-size:12px;font-weight:600;color:#1e3a8a;transform:translateY(-10px);padding-bottom:2px;');
      } else {
        boxText = f.value || dispLabel;
        boxStyle = (
          'position:absolute;left:' + posX + '%;top:' + posY + '%;' +
          'padding:3px 8px;border-radius:3px;z-index:4;box-sizing:border-box;' +
          'background:rgba(255,255,255,0.95);border:1px solid #ccc;font-size:12px;color:#111;');
      }
    } else {
      // Pending Field Indicator: clean, compact tag with recipient color
      const widthStyle = isInit ? 'width:76px;min-width:70px;max-width:82px;height:28px;' :
                         (isDate ? 'width:80px;min-width:74px;max-width:86px;height:28px;' :
                         'width:88px;min-width:82px;max-width:94px;height:28px;');
      const liftStyle = (!isInit && posY > 45) ? 'transform:translateY(-16px);' : '';
      boxText = dispLabel;
      boxStyle = (
        'position:absolute;left:' + posX + '%;top:' + posY + '%;' +
        widthStyle + liftStyle + 'border-radius:4px;z-index:4;box-sizing:border-box;' +
        'display:flex;align-items:center;justify-content:center;text-align:center;' +
        'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:3px 4px;' +
        'background:' + color + '1a;border:1.5px dashed ' + color + ';color:' + color + ';' +
        'font:600 10.5px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;');
    }
    boxes.push({ key: 'vf:' + boxes.length, container: page, el: <div className={boxClass} style={css(boxStyle)}>{boxText}</div> });
  });
  setFrameDecos('vf:', boxes);

  return consumed;
}


function dsViewTemplateDoc(tmplId, docIndex) {
  const tmpl = dsAllTemplates().find(t => t.id === tmplId);
  if (!tmpl) {
    simToast('Template not found.');
    return;
  }
  docIndex = docIndex || 0;
  const pseudoEnv = {
    id: tmpl.id,
    subject: tmpl.name,
    type: tmpl.category || 'Template',
    createdDate: DS_TODAY,
    closingDate: '2026-09-01',
    sender: 'Alex Rivera (VA)',
    status: 'draft',
    documents: Array.from({ length: tmpl.documentsCount || 1 }, (_, i) => ({
      name: `${tmpl.name}${tmpl.documentsCount > 1 ? ' — Part ' + (i + 1) : ''}.pdf`,
      pages: 2
    })),
    /* a template saved from the builder keeps its recipients as objects, not role
       names (r.includes threw, so its documents never opened) */
    recipients: (tmpl.recipients || []).map((r, i) => typeof r === 'object' && r ? {
      id: 'tr' + i,
      name: r.name || r.role || 'Recipient',
      role: r.role || r.name || 'Recipient',
      action: dsRecipientSigns(r) ? 'Needs to Sign' : 'Receives a Copy',
      status: 'pending'
    } : {
      id: 'tr' + i,
      name: r,
      role: r,
      action: r.includes('CC') ? 'Receives a Copy' : 'Needs to Sign',
      status: 'pending'
    })
  };
  const docName = pseudoEnv.documents[docIndex].name;
  const html = dsRenderEnvelopeDocument(pseudoEnv, docIndex, 1);
  SimEngine.viewDoc('about:blank', docName);
  const frame = document.getElementById('simDocFrame');
  if (frame) { simDocFrame({ dsDoc: null, srcdoc: html }); }
}

/* ---------- Live Signer Experience Flow & Training Disclaimer ---------- */

function dsPromptSimulateSigner(envId, signerName) {
  const env = dsGetEnvelope(envId);
  if (!env) return;

  closeLayer('dsSimDisclaimerModal');

  openLayer('dsSimDisclaimerModal', <div className="ds-modal-backdrop" id="dsSimDisclaimerModal"><div className="ds-modal-card ds-sim-disclaimer-card" style={{ maxWidth: '520px', boxShadow: '0 16px 48px rgba(19,0,50,0.22)', borderRadius: '8px', overflow: 'hidden' }}>
      <div className="ds-modal-head" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--ds26-hairline, #ebecf0)', background: '#fff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '34px', height: '34px', borderRadius: '6px', background: '#ede9fe', color: '#4338ca' }}>{dsIcon('pen', 17)}</span>
          {' '}
          <div>
            <h3 style={{ margin: '0', fontSize: '16px', fontWeight: '700', color: 'var(--ds26-chrome,#260559)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              Simulate Client Signing
              {' '}
              <span style={{ fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', background: '#e0e7ff', color: '#3730a3', padding: '2px 7px', borderRadius: '4px', letterSpacing: '0.5px' }}>Training Tool</span>
            </h3>
            <div style={{ fontSize: '12.5px', color: 'var(--ds26-muted,#6b6b6b)', marginTop: '2px' }}>{env.subject} · ID: {env.id}</div>
          </div>
        </div>
        {' '}
        <button type="button" className="ds-btn sm" style={{ padding: '4px 8px', border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--ds26-muted)' }} onClick={() => dsCloseSimDisclaimer()}>{dsIcon('x', 14)}</button>
      </div>
      <div className="ds-modal-body" style={{ padding: '20px', fontSize: '13.5px', lineHeight: '1.6', color: 'var(--ds26-ink-90,#1a1a1a)', background: '#fff' }}>
        <div style={{ background: '#f5f3ff', border: '1px solid #ddd6fe', borderLeft: '4px solid #4f46e5', borderRadius: '6px', padding: '12px 14px', marginBottom: '14px', fontSize: '12.5px', color: '#3730a3', lineHeight: '1.5' }}>
          <b>Training Environment Notice:</b>
          {' '}
          This feature is an exclusive SkillCloud Academy training simulator tool and is
          {' '}
          <b>not part of the standard DocuSign interface</b>
          .
        </div>
        <p style={{ margin: '0 0 10px' }}>
          In a real production environment, clients and recipients receive an email notification in their personal inbox to review and sign documents.
        </p>
        <p style={{ margin: '0 0 14px' }}>
          We created this simulation mode so you can step into the client's shoes (
          {signerName ? <>signing as <b>{signerName}</b></> : 'experience the signer portal'}
          ), test that your tags are placed accurately, and observe how signatures trigger real-time status updates.
        </p>
      </div>
      <div className="ds-modal-foot" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px', padding: '14px 20px', borderTop: '1px solid var(--ds26-hairline,#ebecf0)', background: '#fafbfc' }}>
        <button type="button" className="ds-btn" onClick={() => dsCloseSimDisclaimer()}>Cancel</button>
        {' '}
        <button type="button" className="ds-btn primary" onClick={() => dsProceedSimSigner(env.id)}>{dsIcon('pen', 14)} Continue to Signer View</button>
      </div>
    </div></div>);
}

function dsCloseSimDisclaimer() {
  closeLayer('dsSimDisclaimerModal');
}

function dsProceedSimSigner(envId) {
  dsCloseSimDisclaimer();
  dsSimulateSigner(envId);
}

function dsSimulateSigner(envId) {
  const env = dsGetEnvelope(envId);
  if (!env) return;
  const pendingRecip = (env.recipients || []).find(r => r.status !== 'completed' && r.status !== 'signed' && r.action !== 'Receives a Copy') || env.recipients[0];
  dsState.signerEnvId = envId;
  dsState.signerRecipId = pendingRecip ? pendingRecip.id : 'r1';
  dsState.signerStyleIdx = 0;
  dsState.signerDocIdx = 0;
  dsState.signerOtherOpen = false;
  dsState.signerAttempts = 0;
  dsState.signerAdoptTab = 'style';
  dsState.signerDrawnData = null;
  dsState.signerActiveTagId = null;

  const isAlreadySigned = pendingRecip ? (pendingRecip.status === 'signed' || pendingRecip.status === 'completed') : false;
  dsState.signerAdopted = isAlreadySigned;
  dsState.signerSignedTags = {};

  if (isAlreadySigned) {
    const docs = env.documents && env.documents.length ? env.documents : [{ name: env.subject + '.pdf' }];
    const tags = dsGetSignerDocTags(env, docs[0], pendingRecip);
    tags.forEach(t => { dsState.signerSignedTags[t.id] = true; });
  }

  // Check Access Code requirement
  if (pendingRecip && pendingRecip.accessCode && !dsState.signerUnlocked) {
    dsState.signerStep = 'auth_gate';
  } else {
    dsState.signerStep = 'consent';
  }

  dsGoto('signer-experience');
}

function dsToggleSignerOtherMenu(ev) {
  if (ev) ev.stopPropagation();
  dsState.signerOtherOpen = !dsState.signerOtherOpen;
  const dd = document.getElementById('dsSignerOtherDropdown');
  if (dd) { regionState('root').otherDd = dsState.signerOtherOpen; draw(); }
}

function dsSignerFinishLater() {
  simToast('Your signing session has been saved. You can resume at any time from your email invitation.', { tone: 'good', duration: 4500 });
  dsGoto('envelopes');
}

function dsOpenDeclineModal() {
  dsState.signerOtherOpen = false;
  openLayer('dsDeclineModalWrap', <div className="ds-modal-backdrop" id="dsDeclineModalWrap"><div className="ds-modal-card ds-role-match-card">
      <div className="ds-modal-head">
        <div>
          <h3 className="ds-decline-title">{dsIcon('ban', 16)} Decline to Sign</h3>
          <div className="ds-decline-sub">Envelope will be marked as Declined and originator notified</div>
        </div>
        {' '}
        <button type="button" className="ds-btn ds-decline-close-btn" onClick={() => closeLayer('dsDeclineModalWrap')}>{dsIcon('x', 13)}</button>
      </div>
      <div className="ds-modal-body">
        <label className="ds-decline-label">Reason for declining (required):</label>
        {' '}
        <textarea id="dsDeclineReasonInput" className="ds-input ds-decline-area" placeholder="Enter reason (e.g. Terms incorrect, Price discrepancy, Document needs revision...)" />
      </div>
      <div className="ds-modal-foot">
        <button type="button" className="ds-btn" onClick={() => closeLayer('dsDeclineModalWrap')}>Cancel</button>
        {' '}
        <button type="button" className="ds-btn danger" onClick={() => dsConfirmDecline()}>Decline Document</button>
      </div>
    </div></div>);
}

function dsConfirmDecline() {
  const reason = (document.getElementById('dsDeclineReasonInput')?.value || '').trim() || 'Signer declined without specific comments';
  closeLayer('dsDeclineModalWrap');

  const envId = dsState.signerEnvId;
  const recipId = dsState.signerRecipId;
  const env = dsGetEnvelope(envId);
  if (env) {
    const updatedRecips = (env.recipients || []).map(r => {
      if (r.id === recipId) return Object.assign({}, r, { status: 'declined' });
      return r;
    });
    dsSetEnvelopeOverride(envId, {
      status: 'declined',
      declineReason: reason,
      recipients: updatedRecips
    });
    const actor = (env.recipients || []).find(r => r.id === recipId)?.name || 'Recipient';
    dsAddAuditLog(envId, 'Declined to Sign', { actor: actor, text: `Decline reason: ${reason}` });
  }

  simToast('You declined to sign this document. Envelope status updated to Declined.', { tone: 'warn', duration: 5000 });
  dsGoto('envelopes');
}

/* ==================== MULTI-TAG INTERACTIVE SIGNER FLOW ==================== */

function dsGetSignerDocTags(env, currentDoc, recip) {
  if (!env || !recip) return [];
  const docName = (currentDoc?.name || '').toLowerCase();
  const subj = (env.subject || '').toLowerCase();
  const typeLower = (env.type || '').toLowerCase();

  /* Fields placed on THIS document for this recipient.
     The docIndex filter is what stops the signing session for the Purchase Agreement
     from listing the Seller Disclosure's tags alongside its own — every curriculum and
     background envelope carries fields per document now, so an unfiltered list mixes
     two documents into one signing ceremony.
     Date Signed is excluded on purpose: DocuSign fills it from the signature event, so
     it is not something a signer clicks, and offering it as a tag would teach the
     opposite. */
  const curDocIndex = Math.max(0, (env.documents || []).indexOf(currentDoc));
  const customFields = (env.fields || []).filter(f =>
    f.recipientId === recip.id &&
    (f.docIndex || 0) === curDocIndex &&
    !/date/i.test(f.type || f.label || ''));
  if (customFields.length > 0) {
    return customFields.map((f, idx) => ({
      id: f.id || `tag_${idx}`,
      type: /init/i.test(f.type || f.label || '') ? 'initial' : 'signature',
      label: f.label || f.type || 'Signature',
      section: f.page ? `Page ${f.page}` : `Section ${idx + 1}`,
      domId: `dsTag_${f.id || idx}`
    }));
  }

  // Real estate purchase agreement:
  if (/purchase|123 main/i.test(docName) || /purchase|123 main/i.test(subj) || /purchase/i.test(typeLower)) {
    return [
      { id: 'tag_init_1', type: 'initial', label: 'Section 1 Initials', section: 'Parties & Property', domId: 'dsTag_init_1' },
      { id: 'tag_init_2', type: 'initial', label: 'Section 2 Initials', section: 'Financial Terms', domId: 'dsTag_init_2' },
      { id: 'tag_init_3', type: 'initial', label: 'Section 3 Initials', section: 'Contingencies & Inspection', domId: 'dsTag_init_3' },
      { id: 'tag_init_4', type: 'initial', label: 'Section 4 Initials', section: 'Closing & Disclosures', domId: 'dsTag_init_4' },
      { id: 'tag_sig_final', type: 'signature', label: 'Execution Signature', section: 'Execution & Signatures', domId: 'dsTag_sig_final' }
    ];
  }

  // Independent contractor agreement:
  if (/contractor|consulting|independent/i.test(docName) || /contractor|consulting/i.test(subj) || /contractor/i.test(typeLower)) {
    return [
      { id: 'tag_init_1', type: 'initial', label: 'Section 2 Initials', section: 'Compensation & Invoicing', domId: 'dsTag_init_1' },
      { id: 'tag_init_2', type: 'initial', label: 'Section 3 Initials', section: 'Work Product', domId: 'dsTag_init_2' },
      { id: 'tag_sig_final', type: 'signature', label: 'Execution Signature', section: 'Execution & Signatures', domId: 'dsTag_sig_final' }
    ];
  }

  // Property disclosure:
  if (/disclosure/i.test(docName) || /disclosure/i.test(subj)) {
    return [
      { id: 'tag_init_1', type: 'initial', label: 'Systems Initials', section: 'Systems & Equipment', domId: 'dsTag_init_1' },
      { id: 'tag_sig_final', type: 'signature', label: 'Acknowledgement Signature', section: 'Execution & Signatures', domId: 'dsTag_sig_final' }
    ];
  }

  // General / synthetic agreements:
  return [
    { id: 'tag_init_1', type: 'initial', label: 'Terms Initials', section: 'Terms & Conditions', domId: 'dsTag_init_1' },
    { id: 'tag_sig_final', type: 'signature', label: 'Execution Signature', section: 'Execution & Signatures', domId: 'dsTag_sig_final' }
  ];
}

function dsRenderSignerTag(tag, recip, sigFont, drawnData) {
  if (!tag) return '';
  const isSigned = !!(dsState.signerSignedTags && dsState.signerSignedTags[tag.id]);

  if (tag.type === 'initial') {
    if (isSigned) {
      return <span className="ds-signed-init-stamp" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '2px 10px', color: '#1e3a8a', fontFamily: "'Brush Script MT',cursive,serif", fontSize: '18px', fontWeight: '700', background: 'rgba(238,242,255,0.85)', borderBottom: '2px solid #4338ca', borderRadius: '3px', minWidth: '48px' }}>{dsRecipInitials(recip.name)}</span>;
    }
    return <Live>{() => <button type="button" className="ds-init-anchor" id={tag.domId} style={dsTagFlash(tag.domId)} onClick={() => dsClickSignerTag(tag.id)}>{dsIcon('edit', 12)} INITIAL</button>}</Live>;
  }

  // Signature
  if (isSigned) {
    if (drawnData) {
      return <img src={drawnData} alt="Signature" style={{ maxHeight: '44px', verticalAlign: 'bottom' }} />;
    }
    return <span className={`ds-signed-stamp ${sigFont}`} style={{ fontFamily: "'Brush Script MT',cursive,serif", fontSize: '24px', color: '#1e3a8a', fontStyle: 'italic' }}>{recip.name}</span>;
  }
  return <Live>{() => <button type="button" className="ds-sign-anchor" id={tag.domId} style={dsTagFlash(tag.domId)} onClick={() => dsClickSignerTag(tag.id)}>{dsIcon('pen', 14)} SIGN HERE</button>}</Live>;
}

/* The brief highlight on the tag the trainee is sent to: the page wrote it onto the
   element for 1.2s. Kept in the screen's state, so a redraw drops it as it did. */
function dsTagFlash(domId) {
  return regionState('root').flashTag === domId ? { outline: '3px solid #4f46e5', boxShadow: '0 0 14px rgba(79, 70, 229, 0.6)' } : undefined;
}

function dsClickSignerTag(tagId) {
  if (!dsState.signerSignedTags) dsState.signerSignedTags = {};
  dsState.signerActiveTagId = tagId;

  if (!dsState.signerAdopted) {
    dsOpenAdoptModal();
  } else {
    dsState.signerSignedTags[tagId] = true;
    dsCheckAllSignerTagsCompleted();
    dsRenderRoot();
    setTimeout(dsScrollToNextPendingTag, 100);
  }
}

function dsScrollToNextPendingTag() {
  const env = dsGetEnvelope(dsState.signerEnvId);
  if (!env) return;
  const recips = (env && env.recipients) ? env.recipients : [];
  const recip = recips.find(r => r.id === dsState.signerRecipId) || recips[0];
  const docs = env.documents && env.documents.length ? env.documents : [{ name: env.subject + '.pdf' }];
  const currentDoc = docs[dsState.signerDocIdx || 0] || docs[0];
  const tags = dsGetSignerDocTags(env, currentDoc, recip);
  const nextTag = tags.find(t => !dsState.signerSignedTags || !dsState.signerSignedTags[t.id]);
  if (nextTag) {
    let el = document.getElementById(nextTag.domId) || document.querySelector('.ds-init-anchor, .ds-sign-anchor');
    if (el) {
      if (el.scrollIntoView) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      const st = regionState('root');
      st.flashTag = el.id;
      draw();
      setTimeout(() => { if (st.flashTag === el.id) { st.flashTag = null; draw(); } }, 1200);
      if (!dsState.signerAdopted) {
        dsClickSignerTag(nextTag.id);
      }
    }
  } else {
    const finishBtn = document.querySelector('.ds-signer-topbar button.primary');
    if (finishBtn) finishBtn.focus();
  }
}

function dsCheckAllSignerTagsCompleted() {
  const env = dsGetEnvelope(dsState.signerEnvId);
  if (!env) return false;
  const recips = env.recipients || [];
  const recipId = dsState.signerRecipId;
  const recip = recips.find(r => r.id === recipId) || recips[0];
  const docs = env.documents && env.documents.length ? env.documents : [{ name: env.subject + '.pdf' }];
  const currentDoc = docs[dsState.signerDocIdx || 0] || docs[0];
  const tags = dsGetSignerDocTags(env, currentDoc, recip);

  const allDone = tags.length > 0 && tags.every(t => dsState.signerSignedTags && dsState.signerSignedTags[t.id]);
  if (allDone) {
    const sigStyleName = 'ds-sig-' + ((dsState.signerStyleIdx || 0) + 1);
    const updatedRecips = recips.map(r => {
      if (r.id === recipId) {
        return Object.assign({}, r, {
          status: 'signed',
          signatureStyle: sigStyleName,
          signatureData: dsState.signerDrawnData || null,
          signedDate: dsDateUS(DS_TODAY)
        });
      }
      return r;
    });
    dsSetEnvelopeOverride(env.id, {
      recipients: updatedRecips,
      fields: dsFillFieldsForRecipient(env.fields, recip)
    });
  }
  return allDone;
}

/* ---------- Authentication Gate Screen (Access Code) ---------- */
function dsSubmitAccessCode() {
  const input = document.getElementById('dsAccessCodeInput');
  const code = (input ? input.value : '').trim();
  const env = dsGetEnvelope(dsState.signerEnvId);
  const recips = (env && env.recipients) ? env.recipients : [];
  const recip = recips.find(r => r.id === dsState.signerRecipId);

  if (recip && recip.accessCode && code === String(recip.accessCode)) {
    dsState.signerUnlocked = true;
    dsState.signerStep = 'consent';
    simToast('Access Code verified successfully!', { tone: 'good' });
    dsRenderRoot();
  } else {
    dsState.signerAttempts = (dsState.signerAttempts || 0) + 1;
    if (dsState.signerAttempts >= 3) {
      dsState.signerStep = 'auth_lockout';
      if (env) {
        dsSetEnvelopeOverride(env.id, { status: 'authfail' });
        dsAddAuditLog(env.id, 'Authentication Failed', { text: `3 incorrect access code attempts for recipient ${recip ? recip.name : 'Unknown'}. Envelope locked.` });
      }
      simToast('Authentication Failed: 3 incorrect attempts. Envelope locked.', { tone: 'bad', duration: 6000 });
      dsRenderRoot();
    } else {
      simToast(`Incorrect Access Code. Attempt ${dsState.signerAttempts} of 3.`, { tone: 'bad' });
      const el = document.getElementById('dsAuthError');
      if (el) { regionState('root').authError = `Invalid access code. Please check with sender. (${3 - dsState.signerAttempts} attempts left)`; draw(); }
    }
  }
}

function dsSignerExperienceHTML() {
  const env = dsGetEnvelope(dsState.signerEnvId);
  if (!env) return <div className="ds-panel">
      <p className="ds-empty-p">Envelope not found.</p>
      <button className="ds-btn" onClick={() => dsGoto('envelopes')}>Back</button>
    </div>;

  const recips = env.recipients || [];
  const recip = recips.find(r => r.id === dsState.signerRecipId) || recips[0] || { id: 'r1', name: 'Recipient', role: 'Signer' };
  const step = dsState.signerStep || 'consent';

  /* Access Code Gate Screen */
  if (step === 'auth_gate') {
    return <div className="ds-signer-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
        <div className="ds-auth-gate-card">
          <div className="ds-auth-icon">{dsIcon('lock', 36)}</div>
          <h2 style={{ fontSize: '18px', margin: '0 0 8px' }}>Identity Verification Required</h2>
          <p style={{ fontSize: '13px', color: 'var(--ds24-muted)', lineHeight: '1.5', margin: '0 0 16px' }}>
            The sender has protected envelope
            {' '}
            <b>{env.id}</b>
            {' '}
            with an Access Code. Please enter the code provided to you to review and sign.
          </p>
          <Live>{() => <div id="dsAuthError" style={{ color: 'var(--ds24-red)', fontSize: '12px', fontWeight: '600', marginBottom: '10px', minHeight: '16px' }}>{regionState('root').authError || null}</div>}</Live>
          {' '}
          <input type="text" id="dsAccessCodeInput" className="ds-input" style={{ fontSize: '16px', textAlign: 'center', letterSpacing: '3px', fontWeight: '700', marginBottom: '12px' }} placeholder="Enter Access Code" autoFocus onKeyDown={(event) => { if(event.key==='Enter')dsSubmitAccessCode() }} />
          {' '}
          <div style={{ fontSize: '12px', color: 'var(--ds24-muted)', marginBottom: '18px' }}>Attempts remaining: <b>{3 - (dsState.signerAttempts || 0)}</b> of 3</div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button type="button" className="ds-btn" onClick={() => dsGoto('envelopes')}>Cancel</button>
            {' '}
            <button type="button" className="ds-btn primary" onClick={() => dsSubmitAccessCode()}>{'Validate & Open Document →'}</button>
          </div>
        </div>
      </div>;
  }

  /* Lockout Screen */
  if (step === 'auth_lockout') {
    return <div className="ds-signer-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
        <div className="ds-auth-gate-card" style={{ border: '2px solid var(--ds24-red)' }}>
          <div style={{ color: 'var(--ds24-red)', marginBottom: '12px' }}>{dsIcon('ban', 36)}</div>
          <h2 style={{ fontSize: '18px', margin: '0 0 8px', color: '#8a1c1c' }}>Authentication Lockout Triggered</h2>
          <p style={{ fontSize: '13px', color: 'var(--ds24-muted)', lineHeight: '1.5', margin: '0 0 18px' }}>
            You have entered an incorrect access code 3 consecutive times. To protect the security of this transaction, access to envelope
            {' '}
            <b>{env.id}</b>
            {' '}
            has been locked.
          </p>
          <div className="ds-box-tip" style={{ textAlign: 'left', marginBottom: '20px' }}>
            {dsIcon('bulb', 14)}
            {' '}
            <b>What to do next:</b>
            {' '}
            Contact the envelope originator (
            <b>{env.sender}</b>
            ) to unlock your access using the "Correct Envelope" workflow.
          </div>
          {' '}
          <button type="button" className="ds-btn primary" onClick={() => dsGoto('envelopes')}>Return to Agreements</button>
        </div>
      </div>;
  }

  const docs = env.documents && env.documents.length ? env.documents : [{ name: env.subject + '.pdf', pages: 1 }];
  const docIdx = dsState.signerDocIdx || 0;
  const currentDoc = docs[docIdx] || docs[0];

  const sigStyleFont = 'ds-sig-' + ((dsState.signerStyleIdx || 0) + 1);
  const signers = recips.filter(r => r.action !== 'Receives a Copy');

  const type = env.type || 'Agreement';
  const created = env.createdDate || DS_TODAY;
  const closing = env.closingDate || '2026-09-01';

  // Multi-tag resolution
  const tags = dsGetSignerDocTags(env, currentDoc, recip);
  const signedCount = tags.filter(t => dsState.signerSignedTags && dsState.signerSignedTags[t.id]).length;
  const allTagsSigned = tags.length > 0 && signedCount >= tags.length;
  const pendingTag = tags.find(t => !dsState.signerSignedTags || !dsState.signerSignedTags[t.id]);
  const firstTagPending = signedCount === 0;

  const tInit1 = tags.find(t => t.id === 'tag_init_1');
  const tInit2 = tags.find(t => t.id === 'tag_init_2');
  const tInit3 = tags.find(t => t.id === 'tag_init_3');
  const tInit4 = tags.find(t => t.id === 'tag_init_4');
  const tSig = tags.find(t => t.type === 'signature') || tags[tags.length - 1];
  const activeDrawn = dsState.signerDrawnData || recip.signatureData;

  let clausesHTML = '';
  const docName = (currentDoc.name || '').toLowerCase();
  const subj = (env.subject || '').toLowerCase();
  const typeLower = type.toLowerCase();

  if (/purchase|123 main/i.test(docName) || /purchase|123 main/i.test(subj) || /purchase/i.test(typeLower)) {
    clausesHTML = <div className="ds-signer-contract-content">
        <div className="ds-signer-sec-title">{'1. Parties & Property Description'}</div>
        <div className="ds-signer-info-grid">
          <div className="ds-signer-info-item">
            <label>Buyer</label>
            <div><b>{signers.find(s => /buyer/i.test(s.role || ''))?.name || 'John Smith'}</b></div>
          </div>
          <div className="ds-signer-info-item">
            <label>Seller</label>
            <div><b>{signers.find(s => /seller/i.test(s.role || ''))?.name || 'Sarah Johnson'}</b></div>
          </div>
          <div className="ds-signer-info-item full">
            <label>Property Address</label>
            <div><b>123 Main Street, Austin, TX 78701</b></div>
          </div>
          <div className="ds-signer-info-item">
            <label>Parcel ID</label>
            <div>0214-0402-0004</div>
          </div>
          <div className="ds-signer-info-item">
            <label>Approx. Living Area</label>
            <div>2,140 sq. ft.</div>
          </div>
        </div>
        {' '}
        {tInit1 ? <div className="ds-signer-initial-row">
            <span>Buyer / Seller Section 1 Acknowledgement Initials:</span>
            {' '}
            {dsRenderSignerTag(tInit1, recip, sigStyleFont, activeDrawn)}
          </div> : ''}
        {' '}
        <div className="ds-signer-sec-title">{'2. Financial & Escrow Terms'}</div>
        <div className="ds-signer-info-grid">
          <div className="ds-signer-info-item">
            <label>Purchase Price</label>
            <div><b>$485,000.00</b></div>
          </div>
          <div className="ds-signer-info-item">
            <label>Earnest Money Deposit</label>
            <div><b>$5,000.00</b> {'(Kaplan Title & Escrow)'}</div>
          </div>
          <div className="ds-signer-info-item">
            <label>Target Closing Date</label>
            <div><b>{closing}</b></div>
          </div>
        </div>
        {' '}
        {tInit2 ? <div className="ds-signer-initial-row">
            <span>{'Earnest Money & Escrow Initials:'}</span>
            {' '}
            {dsRenderSignerTag(tInit2, recip, sigStyleFont, activeDrawn)}
          </div> : ''}
        {' '}
        <div className="ds-signer-sec-title">{'3. Contingencies & Inspection'}</div>
        <p className="ds-signer-clause">
          Buyer shall obtain written financing approval on or before August 24, 2026. General inspection period shall expire within 7 days of the Effective Date. Seller shall provide title commitment within 10 days.
        </p>
        {' '}
        {tInit3 ? <div className="ds-signer-initial-row">
            <span>{'Contingencies & Inspection Deadlines Initials:'}</span>
            {' '}
            {dsRenderSignerTag(tInit3, recip, sigStyleFont, activeDrawn)}
          </div> : ''}
        {' '}
        <div className="ds-signer-sec-title">{'4. Possession & Electronic Execution'}</div>
        <p className="ds-signer-clause">
          Seller delivers possession upon funding and deed recording. Each party consents to electronic execution through DocuSign eSignature, which carries full legal force under the Uniform Electronic Transactions Act.
        </p>
        {' '}
        {tInit4 ? <div className="ds-signer-initial-row"><span>Possession Terms Initials:</span> {dsRenderSignerTag(tInit4, recip, sigStyleFont, activeDrawn)}</div> : ''}
      </div>;
  } else if (/contractor|consulting|independent/i.test(docName) || /contractor|consulting/i.test(subj) || /contractor/i.test(typeLower)) {
    clausesHTML = <div className="ds-signer-contract-content">
        <div className="ds-signer-sec-title">{'1. Parties & Engagement Scope'}</div>
        <div className="ds-signer-info-grid">
          <div className="ds-signer-info-item">
            <label>Client / Brokerage</label>
            <div><b>Lone Star Realty</b></div>
          </div>
          <div className="ds-signer-info-item">
            <label>Contractor</label>
            <div><b>{recip.name || 'Alex Rivera'}</b></div>
          </div>
          <div className="ds-signer-info-item full">
            <label>Services Scope</label>
            <div><b>{'Virtual Transaction Coordination & Document Management'}</b></div>
          </div>
        </div>
        <div className="ds-signer-sec-title">{'2. Compensation & Invoicing'}</div>
        <p className="ds-signer-clause">
          Contractor shall receive compensation of $350.00 per closed transaction file. Invoices shall be processed semi-monthly upon verified completion of escrow audit checklists.
        </p>
        {' '}
        {tInit1 ? <div className="ds-signer-initial-row">
            <span>{'Compensation & Schedule Initials:'}</span>
            {' '}
            {dsRenderSignerTag(tInit1, recip, sigStyleFont, activeDrawn)}
          </div> : ''}
        {' '}
        <div className="ds-signer-sec-title">{'3. Work Product & Independent Status'}</div>
        <p className="ds-signer-clause">
          All deliverables created during the engagement shall constitute works made for hire. Contractor operates strictly as an independent contractor and not as an employee.
        </p>
        {' '}
        {tInit2 ? <div className="ds-signer-initial-row"><span>Independent Status Terms Initials:</span> {dsRenderSignerTag(tInit2, recip, sigStyleFont, activeDrawn)}</div> : ''}
        {' '}
        <div className="ds-signer-sec-title">{'4. Confidentiality & Electronic Execution'}</div>
        <p className="ds-signer-clause">
          Contractor agrees to maintain strict confidentiality regarding all Non-Public Personal Information (NPI) of clients. Signatures executed via DocuSign eSignature are legally enforceable.
        </p>
      </div>;
  } else if (/disclosure/i.test(docName) || /disclosure/i.test(subj)) {
    clausesHTML = <div className="ds-signer-contract-content">
        <div className="ds-signer-sec-title">{'1. Property Condition & Occupancy'}</div>
        <div className="ds-signer-info-grid">
          <div className="ds-signer-info-item full">
            <label>Property Address</label>
            <div><b>123 Main Street, Austin, TX 78701</b></div>
          </div>
          <div className="ds-signer-info-item">
            <label>Seller</label>
            <div><b>Sarah Johnson</b></div>
          </div>
          <div className="ds-signer-info-item">
            <label>Occupancy</label>
            <div>Owner Occupied (6 years)</div>
          </div>
        </div>
        <div className="ds-signer-sec-title">{'2. Systems, Equipment & Environmental'}</div>
        <p className="ds-signer-clause">
          Central HVAC serviced March 2026. Water heater gas unit installed 2021. Property is located in Flood Zone X (minimal risk) with no flooding history during current ownership.
        </p>
        {' '}
        {tInit1 ? <div className="ds-signer-initial-row">
            <span>{'Systems & Defects Acknowledgement Initials:'}</span>
            {' '}
            {dsRenderSignerTag(tInit1, recip, sigStyleFont, activeDrawn)}
          </div> : ''}
        {' '}
        <div className="ds-signer-sec-title">{'3. Certification & Acknowledgement'}</div>
        <p className="ds-signer-clause">
          Seller certifies that this disclosure notice reflects Seller's true knowledge of property condition. Buyer acknowledges receipt and agrees this disclosure does not substitute for a professional home inspection.
        </p>
      </div>;
  } else if (/lease|rental/i.test(docName) || /lease|rental/i.test(subj) || /lease/i.test(typeLower)) {
    clausesHTML = <div className="ds-signer-contract-content">
        <div className="ds-signer-sec-title">{'1. Premises & Designated Parties'}</div>
        <div className="ds-signer-info-grid">
          <div className="ds-signer-info-item full">
            <label>Leased Premises</label>
            <div><b>{env.subject}</b></div>
          </div>
          {' '}
          {signers.map(s => <div className="ds-signer-info-item">
              <label>{s.role || 'Party'}</label>
              <div><b>{s.name}</b></div>
            </div>)}
        </div>
        <div className="ds-signer-sec-title">{'2. Term, Rent & Electronic Execution'}</div>
        <p className="ds-signer-clause">
          The lease term commences on
          {' '}
          <b>{created}</b>
          {' '}
          and terminates on
          {' '}
          <b>{closing}</b>
          . The parties agree that electronic records and signatures executed herein are valid and enforceable.
        </p>
        {' '}
        {tInit1 ? <div className="ds-signer-initial-row"><span>{'Terms & Deliverables Initials:'}</span> {dsRenderSignerTag(tInit1, recip, sigStyleFont, activeDrawn)}</div> : ''}
      </div>;
  } else {
    clausesHTML = <div className="ds-signer-contract-content">
        <div className="ds-signer-sec-title">{'1. Agreement Scope & Designated Parties'}</div>
        <div className="ds-signer-info-grid">
          {signers.map(s => <div className="ds-signer-info-item">
              <label>{s.role || 'Designated Party'}</label>
              <div><b>{s.name}</b></div>
              <div style={{ fontSize: '11.5px', color: 'var(--ds24-muted)' }}>{s.email || ''}</div>
            </div>)}
          {' '}
          <div className="ds-signer-info-item full">
            <label>Agreement Reference</label>
            <div><b>{env.subject}</b></div>
          </div>
        </div>
        <div className="ds-signer-sec-title">{'2. Terms, Conditions & Deliverables'}</div>
        <p className="ds-signer-clause">
          The undersigned parties agree to perform the duties and obligations stipulated in this instrument. Effective as of
          {' '}
          <b>{created}</b>
          {' '}
          with target completion on or before
          {' '}
          <b>{closing}</b>
          .
        </p>
        <div className="ds-signer-sec-title">{'3. Execution & Electronic Signature Validity'}</div>
        <p className="ds-signer-clause">
          Mutual electronic signatures transmitted and sealed via DocuSign eSignature constitute valid, binding, and enforceable execution of this instrument pursuant to the ESIGN Act and UETA.
        </p>
      </div>;
  }

  return <div className="ds-signer-shell" onClick={() => { if(dsState.signerOtherOpen){dsState.signerOtherOpen=false;if(document.getElementById('dsSignerOtherDropdown')){regionState('root').otherDd=false;draw();}} }}>
      <div className="ds-signer-topbar">
        <div className="ds-signer-topbar-left">
          <img src="Images-resources/OIP.webp" alt="DocuSign" className="ds-signer-logo" />
          {' '}
          <span className="ds-signer-user-tag">Reviewing as: <b className="ds-signer-user-name">{recip.name}</b> ({recip.role})</span>
        </div>
        <div className="ds-signer-topbar-actions">
          {allTagsSigned ? <>
            {' '}
            <button type="button" className="ds-btn yellow ds-signer-finish-btn" onClick={() => dsFinishSigning()}>FINISH {dsIcon('check', 13)}</button>
            {' '}
          </> : <>
            {' '}
            <button type="button" className="ds-btn primary sm" style={{ fontWeight: '700' }} onClick={() => dsScrollToNextPendingTag()}>
              {firstTagPending ? 'START ▾' : 'NEXT ▾'}
              {' '}
              <span className="ds-signer-tag-counter">{signedCount}/{tags.length}</span>
            </button>
            {' '}
            <div className="ds-signer-other-wrap">
              <button type="button" className="ds-btn ds-signer-sub-btn" onClick={(event) => dsToggleSignerOtherMenu(event)}>Other Actions {dsIcon('caret', 12)}</button>
              {' '}
              <OnDiv className="ds-signer-other-dd" id="dsSignerOtherDropdown" cls="open" flag="otherDd">
                <button type="button" onClick={() => dsAdoptSignatureFinal(true)}>{dsIcon('check', 13)} Sign All Fields</button>
                {' '}
                <button type="button" onClick={() => dsOpenDeclineModal()}>{dsIcon('ban', 13)} Decline to Sign</button>
                {' '}
                <button type="button" onClick={() => dsSignerFinishLater()}>{dsIcon('clock', 13)} Finish Later</button>
                {' '}
                <button type="button" onClick={() => dsOpenAuditModal(env.id)}>{dsIcon('history', 13)} View History</button>
              </OnDiv>
            </div>
          </>}
          {' '}
          <button type="button" className="ds-btn ds-signer-exit-btn" onClick={() => dsGoto('envelopes')}>Exit Signing</button>
        </div>
      </div>
      {' '}
      {' '}
      {step === 'consent' ? <div className="ds-signer-banner">
          <div className="ds-signer-banner-inner">
            <input type="checkbox" id="chkConsent" className="ds-signer-chk" defaultChecked />
            {' '}
            <label htmlFor="chkConsent" className="ds-signer-chk-label">I agree to use electronic records and signatures for <b>{env.subject}</b>.</label>
          </div>
          {' '}
          <button type="button" className="ds-btn primary ds-signer-cta" onClick={() => dsSignerConsentContinue()}>CONTINUE →</button>
        </div> : ''}
      {' '}
      {' '}
      <div className="ds-signer-body">
        {docs.length > 1 ? <div className="doc-tabs ds-signer-doc-tabs">
            {docs.map((d, i) => <>
              {' '}
              <button type="button" className={`doc-tab-btn ${i === docIdx ? 'active' : ''}`} onClick={() => dsSetSignerDoc(i)}>{d.name}</button>
              {' '}
            </>)}
          </div> : ''}
        {' '}
        <div className="ds-signer-doc">
          {pendingTag ? <div className="ds-start-marker" onClick={() => dsScrollToNextPendingTag()}>{firstTagPending ? 'START' : 'NEXT'} {dsIcon('caret', 12)}</div> : ''}
          {' '}
          <div className="ds-signer-doc-head">
            <h2 className="ds-signer-doc-title">{currentDoc.name.replace(/\.pdf$/i, '').replace(/_/g, ' ')}</h2>
            <div className="ds-signer-doc-sub">DocuSign Official Execution Copy · {env.id}</div>
          </div>
          {' '}
          {clausesHTML}
          {' '}
          <div className="ds-signer-sec-title" style={{ marginTop: '24px' }}>{'Execution & Signatures'}</div>
          <div className="ds-signer-sig-grid">
            {signers.map(r => {
              const isCurrent = r.id === recip.id;
              const isSigned = r.status === 'signed' || r.status === 'completed';
              return <div className="ds-signer-sig-col" {...(isCurrent ? { id: "dsSignAnchorTarget" } : {})}>
                <div className="ds-signer-sig-title">{r.role || 'Signer'} ({r.name})</div>
                <div className="ds-signer-sig-holder">
                  {isCurrent ? dsRenderSignerTag(tSig, recip, sigStyleFont, activeDrawn) : isSigned ? r.signatureData ? <img src={r.signatureData} alt="Drawn signature" style={{ maxHeight: '48px' }} /> : <span className={`ds-signed-stamp ${r.signatureStyle || 'ds-sig-1'}`}>{r.name}</span> : <div className="ds-sign-pending-box">[ Awaiting Signature: {r.name} ]</div>}
                </div>
                <div className="ds-signer-sig-date">
                  Date:
                  {' '}
                  <b>
                    {isCurrent ? allTagsSigned ? recip.signedDate || DS_TODAY : 'Pending Signature' : isSigned ? r.signedDate || env.createdDate || DS_TODAY : 'Pending'}
                  </b>
                </div>
              </div>;
            })}
          </div>
        </div>
      </div>
    </div>;
}

function dsSetSignerDoc(idx) {
  dsState.signerDocIdx = idx;
  dsRenderRoot();
}

function dsSignerConsentContinue() {
  dsState.signerStep = 'signing';
  dsRenderRoot();
}

/* ---------- Multi-Tab Adopt Signature Modal (Phase E.3) ---------- */
/* The adopt dialog's inline style is all !important, which a style object cannot say:
   written on the box once it exists, as the page wrote it. */
function dsAdoptImportant(el) {
  if (el) el.style.cssText = 'position:fixed !important;inset:0 !important;z-index:999999 !important;background:rgba(0,0,0,0.65) !important;display:grid !important;place-items:center !important;padding:20px !important;';
}
function dsOpenAdoptModal(ev) {
  if (ev && ev.stopPropagation) ev.stopPropagation();
  closeLayer('dsAdoptModalWrap');
  clearRegion('adoptTab');

  dsState.signerStep = 'signing';
  const env = dsGetEnvelope(dsState.signerEnvId);
  const recips = (env && env.recipients) ? env.recipients : [];
  const recip = recips.find(r => r.id === dsState.signerRecipId) || recips[0] || { name: 'Recipient', role: 'Signer' };
  const name = recip.name || 'Recipient';
  const initials = name.split(' ').map(p => p[0]).join('');

  dsState.signerAdoptTab = dsState.signerAdoptTab || 'style';
  dsAdoptTabSel = dsState.signerAdoptTab;

  openLayer('dsAdoptModalWrap', <div className="ds-modal-backdrop" id="dsAdoptModalWrap" ref={dsAdoptImportant}><div className="ds-modal-card">
      <div className="ds-modal-head">
        <div>
          <h3 className="ds-adopt-head-wrap">Adopt Your Signature</h3>
          <div className="ds-adopt-sub">Confirm your name, initials, and signing method</div>
        </div>
        {' '}
        <button type="button" className="ds-btn ds-adopt-close-btn" onClick={() => dsCloseAdoptModal()}>{dsIcon('x', 13)}</button>
      </div>
      <div className="ds-modal-body">
        <div className="ds-adopt-grid">
          <div>
            <label className="ds-adopt-label">Full Name</label>
            {' '}
            <input type="text" className="ds-input" id="dsAdoptNameInput" defaultValue={name} readOnly />
          </div>
          <div>
            <label className="ds-adopt-label">Initials</label>
            {' '}
            <input type="text" className="ds-input" id="dsAdoptInitInput" defaultValue={initials} readOnly />
          </div>
        </div>
        <div className="ds-adopt-tabs">
          <Live>{() => <button type="button" className={`ds-adopt-tab ${dsAdoptTabSel === 'style' ? 'on' : ''}`} onClick={() => dsSetAdoptTab('style')}>Select Style</button>}</Live>
          {' '}
          <Live>{() => <button type="button" className={`ds-adopt-tab ${dsAdoptTabSel === 'draw' ? 'on' : ''}`} onClick={() => dsSetAdoptTab('draw')}>Draw</button>}</Live>
          {' '}
          <Live>{() => <button type="button" className={`ds-adopt-tab ${dsAdoptTabSel === 'upload' ? 'on' : ''}`} onClick={() => dsSetAdoptTab('upload')}>Upload</button>}</Live>
        </div>
        <div id="dsAdoptTabContent"><Region id="adoptTab" host="dsAdoptTabContent" initial={dsRenderAdoptTabContent(name, initials)} /></div>
        <div className="ds-sig-legal">
          By clicking
          {' '}
          <b>Adopt and Sign</b>
          , I agree that the signature and initials will be the electronic representation of my signature and initials for all purposes.
        </div>
      </div>
      <div className="ds-modal-foot" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
        <button type="button" className="ds-btn" onClick={() => dsCloseAdoptModal()}>Cancel</button>
        {' '}
        <button type="button" className="ds-btn" onClick={() => dsAdoptSignatureFinal(false)}>{'Adopt & Sign'}</button>
        {' '}
        <button type="button" className="ds-btn yellow ds-adopt-finish-btn" onClick={() => dsAdoptSignatureFinal(true)}>{'Adopt & Sign All'} {dsIcon('check', 13)}</button>
      </div>
    </div></div>);

  if (dsState.signerAdoptTab === 'draw') {
    dsInitCanvasDrawing();
  }
}

/* the tab shown as on: the one when the box was drawn, then each click (the plain page set the
   class in the markup and changed it only here, so the reset when the signer view opens does not
   move it while the box is open) */
let dsAdoptTabSel = null;
function dsSetAdoptTab(tab) {
  dsState.signerAdoptTab = tab;
  const env = dsGetEnvelope(dsState.signerEnvId);
  const recips = (env && env.recipients) ? env.recipients : [];
  const recip = recips.find(r => r.id === dsState.signerRecipId) || recips[0] || { name: 'Recipient' };
  const name = recip.name || 'Recipient';
  const initials = name.split(' ').map(p => p[0]).join('');

  /* (the tab shown as on is changed here; the content is drawn again) */
  dsAdoptTabSel = tab;
  draw();
  const cont = document.getElementById('dsAdoptTabContent');
  if (cont) setRegion('adoptTab', dsRenderAdoptTabContent(name, initials));

  if (tab === 'draw') {
    dsInitCanvasDrawing();
  }
}

function dsRenderAdoptTabContent(name, initials) {
  const tab = dsState.signerAdoptTab;
  if (tab === 'draw') {
    return <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <span style={{ fontSize: '12px', color: 'var(--ds24-muted)', fontWeight: '600' }}>Draw your signature in the box below:</span>
          {' '}
          <button type="button" className="ds-btn sm" onClick={() => dsClearDrawCanvas()}>{dsIcon('trash', 12)} Clear</button>
        </div>
        {' '}
        <canvas id="dsSigCanvas" className="ds-draw-canvas" width="480" height="130"></canvas>
      </div>;
  } else if (tab === 'upload') {
    return <div style={{ textAlign: 'center', padding: '24px 16px', border: '1px dashed var(--ds24-line)', borderRadius: '6px', background: '#fafafa' }}>
        {dsIcon('download', 28)}
        {' '}
        <b style={{ display: 'block', margin: '10px 0 4px', fontSize: '13.5px' }}>Upload Signature Image</b>
        {' '}
        <p style={{ fontSize: '12px', color: 'var(--ds24-muted)', margin: '0 0 14px' }}>Supported formats: PNG, JPG, BMP (Transparent background recommended)</p>
        {' '}
        <button type="button" className="ds-btn primary sm" onClick={() => simToast('Loaded default vectorized signature image.', { tone: 'good' })}>Browse Files</button>
      </div>;
  }

  dsSigCardsSel = dsState.signerStyleIdx;
  return <>
    <Live>{() => <div className={`ds-sig-style-card ${dsSigCardsSel === 0 ? 'selected' : ''}`} onClick={() => dsSelectSignatureStyle(0)}>
      <div className="ds-sig-1 ds-sig-name">{name}</div>
      <div className="ds-sig-1 ds-sig-init">{initials}</div>
    </div>}</Live>
    <Live>{() => <div className={`ds-sig-style-card ${dsSigCardsSel === 1 ? 'selected' : ''}`} onClick={() => dsSelectSignatureStyle(1)}>
      <div className="ds-sig-2 ds-sig-name">{name}</div>
      <div className="ds-sig-2 ds-sig-init">{initials}</div>
    </div>}</Live>
    <Live>{() => <div className={`ds-sig-style-card ${dsSigCardsSel === 2 ? 'selected' : ''}`} onClick={() => dsSelectSignatureStyle(2)}>
      <div className="ds-sig-3 ds-sig-name">{name}</div>
      <div className="ds-sig-3 ds-sig-init">{initials}</div>
    </div>}</Live>
    <Live>{() => <div className={`ds-sig-style-card ${dsSigCardsSel === 3 ? 'selected' : ''}`} onClick={() => dsSelectSignatureStyle(3)}>
      <div className="ds-sig-4 ds-sig-name">{name}</div>
      <div className="ds-sig-4 ds-sig-init">{initials}</div>
    </div>}</Live>
  </>;
}

function dsInitCanvasDrawing() {
  const canvas = document.getElementById('dsSigCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  let drawing = false;

  const getPos = e => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const start = e => { drawing = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
  const move = e => { if (!drawing) return; const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); };
  const stop = () => { drawing = false; dsState.signerDrawnData = canvas.toDataURL(); };

  canvas.onmousedown = start; canvas.onmousemove = move; window.onmouseup = stop;
  canvas.ontouchstart = start; canvas.ontouchmove = move; canvas.ontouchend = stop;
}

function dsClearDrawCanvas() {
  const canvas = document.getElementById('dsSigCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  dsState.signerDrawnData = null;
}

function dsCloseAdoptModal() {
  closeLayer('dsAdoptModalWrap');
}

/* the style card shown as chosen: the choice when the cards were drawn, then each click (the plain
   page set the class in the markup and changed it only here, so a choice reset elsewhere while
   the box is open, as opening the signer view does, does not move it) */
let dsSigCardsSel = null;
function dsSelectSignatureStyle(idx) {
  dsState.signerStyleIdx = idx;
  dsState.signerDrawnData = null;
  dsSigCardsSel = idx;
  draw();
}

/* MM/DD/YYYY — the shape the graded curriculum stores in a Date Signed field
   ('08/11/2026'), not the ISO DS_TODAY it is derived from. */
function dsDateUS(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? m[2] + '/' + m[3] + '/' + m[1] : (iso || '');
}

function dsRecipInitials(name) {
  const s = (name || '').trim().split(/\s+/).map(p => p.charAt(0)).join('').toUpperCase().slice(0, 3);
  return s || '--';
}

/* Signing used to move the recipient's status and nothing else, so the fields
   the sender placed stayed empty forever — an envelope signed inside the module
   never came to look like the seeded ones in docusign-data.js, which do carry
   values. This fills the fields that follow from who signed, in exactly the
   formats that file already uses, so the two are indistinguishable.

   Types a signer has to type into by hand (Text, Checkbox, Company, Title…) are
   deliberately left alone: claiming to fill them would be inventing content. */
function dsFillFieldsForRecipient(fields, recip) {
  return (fields || []).map(f => {
    if (f.recipientId !== recip.id || f.value != null) return f;
    let v;
    switch (f.type) {
      case 'Signature':     v = recip.name || 'Signer'; break;
      case 'Initial':       v = dsRecipInitials(recip.name); break;
      case 'Date Signed':   v = dsDateUS(DS_TODAY); break;
      case 'Name':          v = recip.name || null; break;
      case 'Email Address': v = recip.email || null; break;
      default: return f;
    }
    return Object.assign({}, f, { value: v });
  });
}

function dsAdoptSignatureFinal(signAll) {
  dsCloseAdoptModal();
  dsState.signerAdopted = true;
  if (!dsState.signerSignedTags) dsState.signerSignedTags = {};

  const env = dsGetEnvelope(dsState.signerEnvId);
  const recips = (env && env.recipients) ? env.recipients : [];
  const recip = recips.find(r => r.id === dsState.signerRecipId) || recips[0] || { name: 'Signer', role: 'Signer' };
  const docs = env.documents && env.documents.length ? env.documents : [{ name: env.subject + '.pdf' }];
  const currentDoc = docs[dsState.signerDocIdx || 0] || docs[0];
  const tags = dsGetSignerDocTags(env, currentDoc, recip);

  if (signAll || !dsState.signerActiveTagId) {
    tags.forEach(t => { dsState.signerSignedTags[t.id] = true; });
  } else {
    dsState.signerSignedTags[dsState.signerActiveTagId] = true;
  }

  const allTagsSigned = dsCheckAllSignerTagsCompleted();

  if (allTagsSigned) {
    dsAddAuditLog(env.id, 'Document Signed', { actor: `${recip.name} (${recip.role})`, text: 'All required signature and initial fields completed electronically' });
    simToast('All required fields completed and signed!', { tone: 'good' });
  } else {
    simToast('Signature adopted! Click remaining fields or use NEXT to complete.', { tone: 'good' });
    setTimeout(dsScrollToNextPendingTag, 300);
  }

  dsRenderRoot();
}

function dsFinishSigning() {
  const envId = dsState.signerEnvId;
  const env = dsGetEnvelope(envId);
  if (env) {
    const allSigned = (env.recipients || []).filter(r => r.action !== 'Receives a Copy').every(r => r.status === 'completed' || r.status === 'signed');
    if (allSigned) {
      dsSetEnvelopeOverride(envId, { status: 'completed' });
      dsAddAuditLog(envId, 'Envelope Completed', { text: 'All required signers executed agreement. Certificate of Completion sealed.' });

    }
  }
  simToast('You finished signing! Agreement is now completed and sealed.', { tone: 'good', duration: 5000 });
  dsGoto('envelopes');
}


/* ---------- Reports & Settings Views ---------- */
/* ============================================================================
   REPORTS — every figure counted, none typed.
   ============================================================================
   The previous version had a hand-written six-month series sitting next to a
   donut built from the real envelopes, which meant the bar chart and the list
   could disagree and nobody would notice. Now both come from the same place.

   If you ever find yourself about to type a number into this file, the data is
   not reaching you and the fix is upstream, not here.

   Charts are hand-written inline SVG. No chart library, and none is needed: a
   grouped bar chart is arithmetic, and a donut is stroke-dasharray on a circle.
   ============================================================================ */

/* Twelve months back from DS_TODAY, oldest first, counted off createdDate. */
function dsMonthlySeries(list) {
  const [ty, tm] = DS_TODAY.split('-').map(Number);
  const months = [];
  const index = {};
  for (let i = 11; i >= 0; i--) {
    const d = new Date(Date.UTC(ty, tm - 1 - i, 1));
    const key = d.toISOString().slice(0, 7);
    const row = { key: key, m: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getUTCMonth()], sent: 0, completed: 0 };
    index[key] = row;
    months.push(row);
  }
  list.forEach(e => {
    const row = index[(e.createdDate || '').slice(0, 7)];
    if (!row) return;
    /* Drafts were never sent, so they are not volume. */
    if (e.status !== 'draft') row.sent++;
    if (e.status === 'completed') row.completed++;
  });
  return months;
}

/* Mean days from creation to closing across completed envelopes. */
function dsMedianTurnaround(list) {
  const spans = list
    .filter(e => e.status === 'completed' && e.createdDate && e.closingDate)
    .map(e => dsDaysBetween(e.createdDate, e.closingDate))
    .filter(n => n >= 0);
  if (!spans.length) return null;
  spans.sort((a, b) => a - b);
  const mid = Math.floor(spans.length / 2);
  return spans.length % 2 ? spans[mid] : (spans[mid - 1] + spans[mid]) / 2;
}
function dsDaysBetween(a, b) {
  const [ay, am, ad] = String(a).split('-').map(Number);
  const [by, bm, bd] = String(b).split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
}

function dsReportsGoto(tab) { dsState.reportTab = tab; dsRenderRoot(); }

/* Grouped bar chart. Geometry is computed rather than hard-coded so changing the
   series never requires re-measuring anything by hand. */
function dsBarChartSVG(series) {
  const W = 620, H = 220, padL = 34, padB = 30, padT = 12;
  const max = Math.max(1, Math.max.apply(null, series.map(d => Math.max(d.sent, d.completed))));
  const step = Math.max(1, Math.ceil(max / 4 / 5) * 5);
  const top = step * 4;
  const plotH = H - padB - padT;
  const plotW = W - padL - 8;
  const slot = plotW / series.length;
  const bw = Math.min(16, slot / 3.2);

  let grid = [];
  for (let i = 0; i <= 4; i++) {
    const v = step * i;
    const y = padT + plotH - (v / top) * plotH;
    grid.push(<>
      <line x1={padL} y1={y} x2={W} y2={y} className="ds-chart-grid"></line>
      <text x={padL - 8} y={y + 4} className="ds-chart-axis" textAnchor="end">{v}</text>
    </>);
  }

  let bars = [];
  series.forEach((d, i) => {
    const cx = padL + slot * i + slot / 2;
    const hs = (d.sent / top) * plotH;
    const hc = (d.completed / top) * plotH;
    bars.push(<rect x={cx - bw - 1.5} y={padT + plotH - hs} width={bw} height={hs} rx="2" className="ds-bar-sent"><title>{d.m} sent: {d.sent}</title></rect>);
    bars.push(<rect x={cx + 1.5} y={padT + plotH - hc} width={bw} height={hc} rx="2" className="ds-bar-done"><title>{d.m} completed: {d.completed}</title></rect>);
    bars.push(<text x={cx} y={H - 10} className="ds-chart-axis" textAnchor="middle">{d.m}</text>);
  });

  return <svg viewBox={`0 0 ${W} ${H}`} className="ds-chart" role="img" aria-label="Envelopes sent and completed per month">{grid}{bars}</svg>;
}

/* Donut: one <circle> per slice, each rotated by the running total via
   stroke-dashoffset. Standard trick, and it keeps the markup tiny. */
function dsDonutSVG(slices) {
  const R = 58, C = 2 * Math.PI * R;
  const total = slices.reduce((a, s) => a + s.v, 0) || 1;
  let offset = 0;
  const arcs = slices.filter(s => s.v > 0).map(s => {
    const len = (s.v / total) * C;
    const el = <circle cx="80" cy="80" r={R} fill="none" stroke={s.c} strokeWidth="22" strokeDasharray={`${len.toFixed(2)} ${(C - len).toFixed(2)}`} strokeDashoffset={(-offset).toFixed(2)} transform="rotate(-90 80 80)"><title>{s.k}: {s.v}</title></circle>;
    offset += len;
    return el;
  });
  return <svg viewBox="0 0 160 160" className="ds-donut" role="img" aria-label="Envelope status distribution">
      {arcs}
      <text x="80" y="76" textAnchor="middle" className="ds-donut-num">{total}</text>
      <text x="80" y="95" textAnchor="middle" className="ds-donut-lbl">envelopes</text>
    </svg>;
}

/* Horizontal ranking bars, used for senders. */
function dsRankBars(rows) {
  const max = Math.max(1, Math.max.apply(null, rows.map(r => r.v)));
  return <ul className="ds-rank">
      {rows.map(r =>
    <li>
          <span className="ds-rank-label">{r.k}</span>
          <span className="ds-rank-track"><i style={css(`width:${Math.round(r.v / max * 100)}%;`)}></i></span>
          <b>{r.v}</b>
        </li>)}
    </ul>;
}

function dsReportsHTML() {
  const selectedDash = dsState.reportDash || 'admin';

  return <>
    {' '}
    {' '}
    <div className="ds-pagehead" style={{ marginBottom: '20px' }}>
      <h1 className="ds-page-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {selectedDash === 'my' ? 'My dashboard' : 'Administrator dashboard'}
        {' '}
        <span style={{ fontSize: '18px', color: 'var(--ds24-muted)', cursor: 'pointer' }} title="Dashboard metrics information">ⓘ</span>
      </h1>
    </div>
    {' '}
    {' '}
    <div className="ds-rep-card">
      <div className="ds-rep-card-head">
        <div className="ds-rep-card-title">Envelope Usage</div>
        <div className="ds-rep-card-period">
          <span>Time Period</span>
          {' '}
          <select className="ds-select" style={{ minWidth: '140px', height: '32px', fontSize: '13px' }} onChange={() => simToast('Time period updated.')}>
            <option selected>Last 30 Days</option>
            <option>Last 6 Months</option>
            <option>Last 12 Months</option>
          </select>
        </div>
      </div>
      <div className="ds-rep-card-empty">
        <h4>No results.</h4>
        <p>There are no matching results. Try adjusting your filters.</p>
        {' '}
        <button type="button" className="ds-btn primary" onClick={() => simToast('Filters reset to defaults.')}>Reset Filters</button>
      </div>
    </div>
    {' '}
    {' '}
    <div className="ds-rep-card">
      <div className="ds-rep-card-head">
        <div className="ds-rep-card-title">Envelope Success</div>
        <div className="ds-rep-card-period">
          <span>Time Period</span>
          {' '}
          <select className="ds-select" style={{ minWidth: '140px', height: '32px', fontSize: '13px' }} onChange={() => simToast('Time period updated.')}>
            <option selected>Last 30 Days</option>
            <option>Last 6 Months</option>
            <option>Last 12 Months</option>
          </select>
        </div>
      </div>
      <div className="ds-rep-card-empty">
        <h4>No results.</h4>
      </div>
    </div>
  </>;
}

function dsSetReportDash(d) {
  dsState.reportDash = d;
  dsSyncNav();
  dsRenderRoot();
}

function dsOpenNewReportModal() {
  openLayer('dsNewReportModalWrap', <div className="ds-modal-backdrop" id="dsNewReportModalWrap"><div className="ds-modal-card">
      <div className="ds-modal-head">
        <h3 className="ds-adopt-head-wrap">{dsIcon('chart')} Create Custom Report</h3>
        {' '}
        <button type="button" className="ds-btn ds-cert-close-btn" onClick={() => closeLayer('dsNewReportModalWrap')}>{dsIcon('x', 13)}</button>
      </div>
      <div className="ds-modal-body">
        <p className="ds-audit-actor">Select report metric, date range, and grouping to execute a real-time account analysis.</p>
        <div className="ds-form-group">
          <label className="ds-label">Report Title</label>
          {' '}
          <input type="text" id="dsNewReportTitle" className="ds-input" defaultValue="Custom Envelope Velocity Report" />
        </div>
        <div className="ds-form-group">
          <label className="ds-label">Primary Metric</label>
          {' '}
          <select id="dsNewReportMetric" className="ds-select">
            <option value="Envelope Status & Turnaround">{'Envelope Status & Turnaround Time'}</option>
            <option value="Delivery Failures & Bounces">{'Delivery Failures, Bounces & Lockouts'}</option>
            <option value="Template Usage Velocity">{'Template Usage & Adoption'}</option>
            <option value="Void & Decline Analysis">{'Void & Decline Reasons Audit'}</option>
            <option value="Signer Routing Velocity">Sequential vs Parallel Routing Speed</option>
          </select>
        </div>
        <div className="ds-form-group">
          <label className="ds-label">Date Range</label>
          {' '}
          <select id="dsNewReportRange" className="ds-select">
            <option value="Last 30 Days">Last 30 Days (to {DS_TODAY})</option>
            <option value="Last 90 Days">Last 90 Days</option>
            <option value="Year to Date">Year to Date (2026)</option>
            <option value="All Time">All Time</option>
          </select>
        </div>
        <div className="ds-form-group">
          <label className="ds-label">Group Results By</label>
          {' '}
          <select id="dsNewReportGroupBy" className="ds-select">
            <option value="status">By Envelope Status</option>
            <option value="sender">By Sender / VA</option>
            <option value="type">By Transaction / Agreement Type</option>
          </select>
        </div>
      </div>
      <div className="ds-modal-foot">
        <button type="button" className="ds-btn" onClick={() => closeLayer('dsNewReportModalWrap')}>Cancel</button>
        {' '}
        <button type="button" className="ds-btn primary" onClick={() => dsSubmitNewReport()}>{'Generate & Run Report →'}</button>
      </div>
    </div></div>);
}

function dsSubmitNewReport() {
  const title = document.getElementById('dsNewReportTitle')?.value || 'Custom Velocity Report';
  const metric = document.getElementById('dsNewReportMetric')?.value || 'Envelope Status & Turnaround';
  const range = document.getElementById('dsNewReportRange')?.value || 'Last 30 Days';
  const groupBy = document.getElementById('dsNewReportGroupBy')?.value || 'status';

  closeLayer('dsNewReportModalWrap');
  simToast(`Report "${title}" generated successfully.`, { tone: 'good' });
  dsRunReportModal(title, { metric, range, groupBy });
}

function dsExportReportsCSV() {
  const envs = dsAllEnvelopes();
  const headers = ['Envelope ID', 'Subject', 'Type', 'Sender', 'Status', 'Created Date', 'Closing Date', 'Recipients Count'];
  const rows = envs.map(e => [
    `"${e.id}"`,
    `"${(e.subject || '').replace(/"/g, '""')}"`,
    `"${(e.type || 'Agreement').replace(/"/g, '""')}"`,
    `"${(e.sender || '').replace(/"/g, '""')}"`,
    `"${e.status || 'waiting'}"`,
    `"${e.createdDate || ''}"`,
    `"${e.closingDate || ''}"`,
    (e.recipients || []).length
  ].join(','));

  const csv = [headers.join(','), ...rows].join('\r\n');
  try {
    if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `docusign-envelope-report-${DS_TODAY}.csv`);
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        link.remove();
        URL.revokeObjectURL(url);
      }, 100);
    }
  } catch (e) { /* fallback */ }
  simToast('Report data exported to CSV.', { tone: 'good' });
}

function dsRunReportModal(reportName, opts) {
  const envs = dsAllEnvelopes();

  const completed = envs.filter(e => e.status === 'completed').length;
  const waiting = envs.filter(e => e.status === 'waiting').length;
  const voided = envs.filter(e => e.status === 'voided').length;
  const expired = envs.filter(e => e.status === 'expired').length;
  const declined = envs.filter(e => e.status === 'declined').length;
  const authfail = envs.filter(e => e.status === 'authfail').length;

  const rows = envs.slice(0, 15).map(e => <tr>
      <td><b>{e.id}</b></td>
      <td>{e.subject}</td>
      <td>{e.sender}</td>
      <td>{e.createdDate}</td>
      <td><span className={`ds-badge ${e.status}`}>{dsStatusLabel(e.status)}</span></td>
    </tr>);

  openLayer('dsReportModalWrap', <div className="ds-modal-backdrop" id="dsReportModalWrap"><div className="ds-modal-card ds-tpl-builder-card">
      <div className="ds-modal-head">
        <div>
          <h3 className="ds-adopt-head-wrap">{dsIcon('chart')} Report: {reportName}</h3>
          <div className="ds-audit-actor">Live Analysis · Generated {DS_TODAY} across {envs.length} account envelopes</div>
        </div>
        {' '}
        <button type="button" className="ds-btn ds-cert-close-btn" onClick={() => closeLayer('dsReportModalWrap')}>{dsIcon('x', 13)}</button>
      </div>
      <div className="ds-modal-body">
        <div className="ds-kpi-row">
          <div className="ds-kpi"><span className="ds-kpi-label">Total Envelopes</span><b>{envs.length}</b></div>
          <div className="ds-kpi"><span className="ds-kpi-label">Completed</span><b className="pos">{completed}</b></div>
          <div className="ds-kpi"><span className="ds-kpi-label">In Progress</span><b>{waiting}</b></div>
          <div className="ds-kpi"><span className="ds-kpi-label">Voided / Declined</span><b className="neg">{voided + declined}</b></div>
        </div>
        <h4 className="ds-sec-h">Envelope Activity Breakdown (Sample of {envs.length})</h4>
        <div className="ds-set-scroll">
          <table className="ds-agr-tbl ds-agr-tbl-compact">
            <thead>
              <tr>
                <th>ID</th>
                <th>Subject</th>
                <th>Sender</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>{rows}</tbody>
          </table>
        </div>
      </div>
      <div className="ds-modal-foot">
        <button type="button" className="ds-btn" onClick={() => dsExportReportsCSV()}>{dsIcon('download')} Export CSV</button>
        {' '}
        <button type="button" className="ds-btn primary" onClick={() => closeLayer('dsReportModalWrap')}>Close Report</button>
      </div>
    </div></div>);
}

/* ============================================================================
   SETTINGS — the real navigation tree.
   Docusign's Settings is a grouped rail with dozens of pages, not a single panel
   of four inputs. The whole rail is shown because seeing the shape of it is part
   of what a VA needs to recognise; nine pages are built out, and the rest answer
   with a considered empty state rather than a dead link.

   Every control on these pages is disabled. They exist so the screens are
   recognisable, not so a visitor can change settings nothing would honour.
   The one exception is Account Profile, whose three fields write to dsDemo and
   therefore vanish on reload — that is the point of the dual-state model.
   ============================================================================ */
/* Groups and page names below were read off a signed-in eSignature Admin on
   apps.docusign.com, so the rail is a truthful map of where a setting lives.
   Admin is deliberately a MAP, not a working surface: pages without a builder
   fall through to the stub in dsSettingsHTML(), which names the group the
   setting lives under in a real account. That is the intended depth here —
   a VA does not administer a client's Docusign account.

   Two pages are kept that the observed account did not list, because they are
   real Docusign Admin features gated behind higher plans, not inventions:
   Signing Groups and Identity Verification. Trust Center was dropped — in the
   live product that is a footer link, not an Admin page. */
const DS_SETTINGS_TREE = [
  { group: 'Account', pages: [
    { id: 'billing',    label: 'Plan and Billing' },
    { id: 'profile',    label: 'Account Profile' },
    { id: 'security',   label: 'Security Settings' },
    { id: 'regional',   label: 'Regional Settings' },
    { id: 'brands',     label: 'Branding' },
    { id: 'stamps',     label: 'Stamps' },
    { id: 'updates',    label: 'Updates' },
    { id: 'valuecalc',  label: 'Value Calculator' }
  ]},
  { group: 'Users and Groups', pages: [
    { id: 'users',      label: 'Users' },
    { id: 'perms',      label: 'Permission Profiles' },
    { id: 'groups',     label: 'Groups' },
    { id: 'siggroups',  label: 'Signing Groups' }
  ]},
  { group: 'Signing and Sending', pages: [
    { id: 'signing',    label: 'Signing Settings' },
    { id: 'sending',    label: 'Sending Settings' },
    { id: 'emailtpl',   label: 'Email Preferences' },
    { id: 'custody',    label: 'Custody Transfer' },
    { id: 'retention',  label: 'Document Retention' },
    { id: 'disclosure', label: 'Legal Disclosure' },
    { id: 'reminders',  label: 'Reminders and Expiration' },
    { id: 'comments',   label: 'Comments' },
    { id: 'docfields',  label: 'Document Custom Fields' },
    { id: 'envfields',  label: 'Envelope Custom Fields' },
    { id: 'idv',        label: 'Identity Verification' }
  ]},
  { group: 'Integrations', pages: [
    { id: 'apps',       label: 'App Center' },
    { id: 'connect',    label: 'Connect' },
    { id: 'api',        label: 'Apps and Keys' },
    { id: 'apiusage',   label: 'API Usage Center' },
    { id: 'cors',       label: 'CORS' }
  ]},
  { group: 'Agreement Actions', pages: [
    { id: 'rules',       label: 'Rules' },
    { id: 'connections', label: 'Connections' }
  ]},
  { group: 'Auditing', pages: [
    { id: 'auditlogs',   label: 'Audit Logs' },
    { id: 'bulkactions', label: 'Bulk Actions' }
  ]}
];

/* Settings edits are real: the three profile fields write straight into dsDemo,
   so Save must confirm a save rather than claim the feature is missing. What it
   cannot promise is survival — that is what the reload note says. */
function dsSaveSettings() {
  simToast('Account settings saved for this session.', { tone: 'good' });
}

/* Disconnecting an app is destructive and irreversible from the UI, so it asks
   first — type B. The connection itself is catalogue data, so the confirmation
   is honest about what will and will not happen. */
function dsConfirmDisconnect(i) {
  const app = DS_S_CONNECTED_APPS[i];
  if (!app) return;
  dsConfirm({
    title: 'Disconnect ' + app.name + '?',
    body: app.name + ' will immediately lose access to this account. Envelopes it has already sent are unaffected, but any workflow that depends on it will stop.',
    danger: true,
    confirmLabel: 'Disconnect',
    onConfirm: () => dsDemoAction('Disconnecting an integration')
  });
}

function dsSettingsGoto(page) {
  dsState.settingsPage = page;
  dsRenderRoot();
  const main = document.querySelector('.ds-main');
  if (main) main.scrollTop = 0;
}

/* Small builders so each page reads as content rather than markup. */
function dsSetSection(title, help, body) {
  return <section className="ds-set-sec">
      <h3>{title}</h3>
      {help ? <p className="ds-set-help">{help}</p> : ''}
      {body}
    </section>;
}
function dsSetField(label, control, hint) {
  return <div className="ds-set-field"><label>{label}</label>{control}{hint ? <span className="ds-set-hint">{hint}</span> : ''}</div>;
}
function dsSetInput(value, opts) {
  opts = opts || {};
  return <input type={opts.type || 'text'} className="ds-input" defaultValue={value} {...(opts.live ? { onInput: (event) => opts.live(event.currentTarget.value) } : { disabled: true })} />;
}
function dsSetSelect(options, selected) {
  return <select className="ds-select" disabled>{options.map(o => <option {...(o === selected ? { selected: true } : {})}>{o}</option>)}</select>;
}
function dsSetToggle(label, on, hint) {
  return <div className="ds-set-toggle">
      <input type="checkbox" {...(on ? { defaultChecked: true } : {})} disabled />
      <div><b>{label}</b>{hint ? <span>{hint}</span> : ''}</div>
    </div>;
}

/* Every page below reads from docusign-shell-data.js. Nothing is typed inline any
   more: a user list that disagreed with the senders on the envelopes was one of
   the loudest coherence bugs in the module. */
const DS_SETTINGS_PAGES = {

  profile: () => {
    const u = dsDemo.user;
    return <>{dsSetSection('Account Profile',
      'Identifies your account on every envelope you send and on the certificate of completion.',
      <>
        <div className="ds-set-grid">
          {dsSetField('Account Holder Name', dsSetInput(u.name, { live: v => { dsDemo.user.name = v; } }))}
          {dsSetField('Email Address', dsSetInput(u.email, { type: 'email', live: v => { dsDemo.user.email = v; } }))}
          {dsSetField('Company / Brokerage', dsSetInput(u.accountName, { live: v => { dsDemo.user.accountName = v; } })
)}
          {dsSetField('Job Title', dsSetInput(u.role))}
        </div>
        <div className="ds-set-grid">
          {dsSetField('Account ID', dsSetInput(u.accountId), 'Assigned by Docusign. Cannot be changed.')}
          {dsSetField('Account Plan', dsSetInput(DS_S_PLAN.name + ' — ' + DS_S_PLAN.seatsTotal + ' seats'))}
        </div>
        <div className="ds-set-actions">
          <button type="button" className="ds-btn primary" onClick={() => dsSaveSettings()}>Save Changes</button>
          <button type="button" className="ds-btn" onClick={() => dsSettingsGoto('profile')}>Cancel</button>
        </div>
      </>)}{dsSetSection('Signature',
      'The signature applied when you sign an envelope yourself.',
      <div className="ds-set-sigcard">
          <div className="ds-set-sigpreview ds-sig-1">{u.name}</div>
          <div><b>Adopted signature</b><span className="ds-set-hint">Style: Segoe Script · Adopted {dsSDay(-211)}</span></div>
          <button type="button" className="ds-btn sm" onClick={() => dsDemoAction('Changing your adopted signature')}>Edit</button>
        </div>)}</>;
  },

  billing: () => {
    const p = DS_S_PLAN;
    const pct = Math.round(p.seatsUsed / p.seatsTotal * 100);
    return <>{dsSetSection('Plan and Billing',
      'What this account pays for and how many of its seats are in use.',
      <>
        <div className="ds-set-grid">
          {dsSetField('Plan', dsSetInput(p.name))}
          {dsSetField('Billing cycle', dsSetInput(p.cycle))}
          {dsSetField('Amount', dsSetInput(p.amount))}
          {dsSetField('Renews on', dsSetInput(p.renews))}
        </div>
        <div className="ds-set-seats">
          <div className="ds-set-seatbar"><i style={css(`width:${pct}%;`)}></i></div>
          <span><b>{p.seatsUsed}</b> of {p.seatsTotal} seats in use</span>
        </div>
        <div className="ds-set-actions">
          <button type="button" className="ds-btn primary" onClick={() => dsDemoAction('Changing your plan')}>Change Plan</button>
          <button type="button" className="ds-btn" onClick={() => dsDemoAction('Updating the payment method')}>Payment Method</button>
        </div>
      </>)}{dsSetSection('Invoices', '',
      <table className="ds-agr-tbl ds-agr-tbl-compact">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Status</th>
              <th className="col-run"></th>
            </tr>
          </thead>
          <tbody>
            {p.invoices.map(i =>
        <tr>
                <td className="ds-mono">{i.id}</td>
                <td>{i.date}</td>
                <td>{i.amount}</td>
                <td><span className="ds-badge completed">{i.status}</span></td>
                <td>
                  <button type="button" className="ds-btn sm" onClick={() => dsDemoAction('Downloading an invoice')}>PDF</button>
                </td>
              </tr>)}
          </tbody>
        </table>)}</>;
  },

  regional: () => {
    const r = DS_S_REGIONAL;
    return dsSetSection('Regional Settings',
      'Applies to every timestamp this account shows, including the audit trail and the certificate of completion.',
      <div className="ds-set-grid">
          {dsSetField('Time zone', dsSetInput(r.timezone))}
          {dsSetField('Date format', dsSetInput(r.dateFormat))}
          {dsSetField('Time format', dsSetInput(r.timeFormat))}
          {dsSetField('Language', dsSetInput(r.language))}
          {dsSetField('Currency', dsSetInput(r.currency))}
        </div>);
  },

  users: () => {
    const rows = DS_S_USERS.map(u =>
      <tr>
          <td>
            <b>{u.name}</b>
            <div className="ds-agr-from">{u.email}</div>
          </td>
          <td>{u.permissionProfile}</td>
          <td>{u.group}</td>
          <td>
            <span className={`ds-badge ${u.status === 'Active' ? 'completed' : u.status === 'Pending' ? 'waiting' : 'draft'}`}>{u.status}</span>
          </td>
          <td>{u.lastSignIn || '—'}</td>
          <td><button type="button" className="ds-btn sm" onClick={() => dsDemoAction('Editing a user')}>Edit</button></td>
        </tr>);
    return dsSetSection('Users',
      'Everyone who can send or view envelopes on this account. A closed user keeps their completed envelopes; they simply cannot sign in.',
      <>
        <div className="ds-set-scroll">
          <table className="ds-agr-tbl ds-agr-tbl-compact">
            <thead>
              <tr>
                <th>Name</th>
                <th>Permission Profile</th>
                <th>Group</th>
                <th>Status</th>
                <th>Last Sign-In</th>
                <th className="col-run"></th>
              </tr>
            </thead>
            <tbody>{rows}</tbody>
          </table>
        </div>
        <div className="ds-set-actions">
          <button type="button" className="ds-btn primary" onClick={() => dsDemoAction('Inviting a user')}>Add User</button>
          <button type="button" className="ds-btn" onClick={() => dsDemoAction('Exporting the user list')}>Export</button>
        </div>
      </>);
  },

  groups: () => {
    /* Membership is counted from DS_S_USERS rather than stored, so a group can
       never claim four members while the user list shows three. */
    const rows = DS_S_GROUPS.map(gr => {
      const n = DS_S_USERS.filter(u => u.group === gr.name).length;
      return <tr>
          <td><b>{gr.name}</b></td>
          <td className="num">{n}</td>
          <td>{gr.desc}</td>
          <td><button type="button" className="ds-btn sm" onClick={() => dsDemoAction('Editing a group')}>Edit</button></td>
        </tr>;
    });
    return dsSetSection('Groups',
      'Groups let you assign a permission profile and a set of templates to several users at once.',
      <>
        <table className="ds-agr-tbl ds-agr-tbl-compact">
          <thead>
            <tr>
              <th>Group</th>
              <th className="num">Members</th>
              <th>Description</th>
              <th className="col-run"></th>
            </tr>
          </thead>
          <tbody>{rows}</tbody>
        </table>
        <div className="ds-set-actions">
          <button type="button" className="ds-btn primary" onClick={() => dsDemoAction('Creating a group')}>New Group</button>
        </div>
      </>);
  },

  perms: () => {
    /* The matrix is painted from the capability flags on each profile, so the
       grid and the profile list are physically incapable of disagreeing. */
    const head = DS_S_PERMISSION_PROFILES.map(p => <th className="num">{p.name}</th>);
    const body = DS_S_CAPABILITIES.map(c =>
      <tr>
          <td><b>{c.label}</b></td>
          {DS_S_PERMISSION_PROFILES.map(p =>
        <td className="num">{p.caps[c.key] ? <span className="ds-yes">{dsIcon('check', 15)}</span> : <span className="ds-no">—</span>}</td>
      )}
        </tr>);
    const counts = DS_S_PERMISSION_PROFILES.map(p =>
      <td className="num ds-set-usercount">{DS_S_USERS.filter(u => u.permissionProfile === p.name).length}</td>);
    return dsSetSection('Permission Profiles',
      'A profile is a named set of capabilities, and every user has exactly one. This is the screen that answers "why can I not void that envelope?".',
      <>
        <div className="ds-set-scroll">
          <table className="ds-agr-tbl ds-agr-tbl-compact ds-set-matrix">
            <thead>
              <tr>
                <th>Capability</th>
                {head}
              </tr>
            </thead>
            <tbody>
              {body}
              <tr className="ds-set-matrix-foot">
                <td><b>Users assigned</b></td>
                {counts}
              </tr>
            </tbody>
          </table>
        </div>
        <div className="ds-set-actions">
          <button type="button" className="ds-btn primary" onClick={() => dsDemoAction('Creating a permission profile')}>New Profile</button>
        </div>
      </>);
  },

  siggroups: () => dsSetSection('Signing Groups',
    'A signing group is addressed as one recipient. Whoever opens it first takes the signature, which is how a team covers a role without naming an individual on the envelope.',
    <>
      <table className="ds-agr-tbl ds-agr-tbl-compact">
        <thead>
          <tr>
            <th>Group</th>
            <th>Members</th>
            <th>Notes</th>
            <th className="col-run"></th>
          </tr>
        </thead>
        <tbody>
          {DS_S_SIGNING_GROUPS.map(sg =>
      <tr>
              <td><b>{sg.name}</b></td>
              <td>{sg.members.join(', ')}</td>
              <td>{sg.note}</td>
              <td>
                <button type="button" className="ds-btn sm" onClick={() => dsDemoAction('Editing a signing group')}>Edit</button>
              </td>
            </tr>)}
        </tbody>
      </table>
      <div className="ds-set-actions">
        <button type="button" className="ds-btn primary" onClick={() => dsDemoAction('Creating a signing group')}>New Signing Group</button>
      </div>
    </>),

  sending: () => <>{dsSetSection('Sending Settings',
    'Defaults applied to every envelope this account sends. Individual envelopes can override most of them at send time.',
    <>
      <div className="ds-set-grid">
        {dsSetField('Default email subject', dsSetInput('Please Docusign: [[DocumentName]]'))}
        {dsSetField('Default sender name', dsSetInput(dsDemo.user.name))}
      </div>
      {dsSetToggle('Allow senders to set signing order', true, 'Required for the Buyer-then-Seller sequence used on purchase agreements.')}
      {dsSetToggle('Allow recipients to reassign', false, 'Off, because reassignment moves a signature outside the intended party.')}
      {dsSetToggle('Attach the completed PDF to the completion email', true)}
      {dsSetToggle('Allow senders to add comments to documents', true)}
      {dsSetToggle('Require a reason when a recipient declines', true)}
    </>)}{dsSetSection('Document Handling', '',
    <div className="ds-set-grid">
        {dsSetField('Maximum envelope size', dsSetSelect(['25 MB', '50 MB', '100 MB'], '25 MB'))}
        {dsSetField('Attachment types allowed', dsSetInput('PDF, DOCX, PNG, JPG'))}
      </div>)}</>,

  signing: () => dsSetSection('Signing Settings',
    'What a recipient sees and is allowed to do inside the signing session.',
    <>
      {dsSetToggle('Require signers to adopt a signature before signing', true)}
      {dsSetToggle('Allow drawn signatures', true)}
      {dsSetToggle('Allow signers to download the document before signing', true)}
      {dsSetToggle('Show the "Finish Later" option', true)}
      {dsSetToggle('Require every required field before Finish', true, 'Off would let a signer skip a field the file legally needs.')}
      {dsSetToggle('Allow signers to add a comment when declining', true)}
    </>),

  reminders: () => dsSetSection('Reminders and Expiration',
    'The cadence that chases an unsigned envelope for you. A VA who understands this screen stops sending manual nudges the system was already going to send.',
    <>
      <div className="ds-set-grid">
        {dsSetField('First reminder after', dsSetSelect(['1 day', '2 days', '3 days', '5 days'], '2 days'), 'Counted from the moment the envelope is sent.')}
        {dsSetField('Then repeat every', dsSetSelect(['1 day', '2 days', '3 days', '7 days'], '3 days'))}
      </div>
      {dsSetToggle('Send automatic reminders', true)}
      <div className="ds-set-grid">
        {dsSetField('Envelope expires after', dsSetSelect(['30 days', '60 days', '120 days'], '120 days'))}
        {dsSetField('Warn recipients before expiry', dsSetSelect(['1 day', '3 days', '7 days'], '3 days'))}
      </div>
      {dsSetToggle('Notify the sender when an envelope expires', true)}
    </>),

  brands: () => dsSetSection('Branding',
    'A brand controls the logo, colours and wording a recipient sees in the signing session and in every notification email.',
    <>
      <div className="ds-set-brandgrid">
        {DS_S_BRANDS.map(b =>
        <div className={`ds-set-brand${b.isDefault ? ' default' : ''}`}>
            <div className="ds-set-brandbar" style={css(`background:${b.color};`)}><span className="ds-set-brandlogo" {...H(b.logo)}></span>
</div>
            <b>{b.name}</b>
            <span className="ds-set-hint">
              {b.isDefault ? 'Default for sending and signing' : 'Available to senders'}
              {' '}
              ·
              {' '}
              {b.languages.join(', ')}
            </span>
            <button type="button" className="ds-btn sm" onClick={() => dsDemoAction('Editing a brand')}>Edit</button>
          </div>)}
      </div>
      <div className="ds-set-actions">
        <button type="button" className="ds-btn primary" onClick={() => dsDemoAction('Creating a brand')}>Add Brand</button>
      </div>
    </>),

  emailtpl: () => dsSetSection('Email Preferences',
    'The six messages Docusign sends on your behalf. Placeholders in double brackets are filled in per envelope.',
    <div className="ds-set-maillist">
        {DS_S_EMAIL_TEMPLATES.map(t =>
        <div className="ds-set-mail">
            <div className="ds-set-mail-h">
              <b>{t.name}</b>
              <span>{t.event}</span>
              <button type="button" className="ds-btn sm" onClick={() => dsDemoAction('Editing an email template')}>Edit</button>
            </div>
            <div className="ds-set-mail-subj">{t.subject}</div>
            <p>{t.body}</p>
          </div>)}
      </div>),

  apps: () => dsSetSection('App Center',
    'Applications authorised to act on this account. Revoking one stops it immediately; envelopes it already sent are unaffected.',
    <div className="ds-set-appgrid">
        {DS_S_CONNECTED_APPS.map((a, i) =>
      <div className="ds-set-app">
            <div className="ds-set-applogo">{a.name.charAt(0)}</div>
            <div className="ds-set-appbody">
              <b>{a.name}</b>
              <p>{a.desc}</p>
              <span className="ds-set-hint">{a.connected ? `Connected ${a.since} · ${a.scope}` : a.scope}</span>
            </div>
            <div className="ds-set-appfoot">
              <span className={`ds-badge ${a.connected ? 'completed' : 'draft'}`}>{a.connected ? 'Connected' : 'Not connected'}</span>
              {a.connected ? <button type="button" className="ds-btn sm danger" onClick={() => dsConfirmDisconnect(i)}>Disconnect</button> : <button type="button" className="ds-btn sm" onClick={() => dsDemoAction('Connecting an app')}>Connect</button>}
            </div>
          </div>)}
      </div>),

  api: () => dsSetSection('Apps and Keys',
    'Integration credentials. Keys are shown masked and cannot be revealed again after creation — that is how the real product behaves, and it is the habit worth learning.',
    <>
      <div className="ds-set-grid">
        {dsSetField('Account API base URL', dsSetInput('https://na4.docusign.net/restapi'))}
        {dsSetField('API Account ID', dsSetInput(dsDemo.user.accountId))}
      </div>
      <table className="ds-agr-tbl ds-agr-tbl-compact">
        <thead>
          <tr>
            <th>Key</th>
            <th>Secret</th>
            <th>Scope</th>
            <th>Created</th>
            <th>Last used</th>
            <th className="col-run"></th>
          </tr>
        </thead>
        <tbody>
          {DS_S_API_KEYS.map(k =>
      <tr>
              <td><b>{k.name}</b></td>
              <td className="ds-mono">{k.masked}</td>
              <td>{k.scope}</td>
              <td>{k.created}</td>
              <td>{k.lastUsed}</td>
              <td>
                <button type="button" className="ds-btn sm" onClick={() => dsDemoAction('Regenerating an API key')}>Regenerate</button>
              </td>
            </tr>)}
        </tbody>
      </table>
      <div className="ds-set-actions">
        <button type="button" className="ds-btn primary" onClick={() => dsDemoAction('Creating an API key')}>New Key</button>
      </div>
    </>),

  connect: () => dsSetSection('Connect',
    'Webhook subscriptions. Docusign posts envelope events to these URLs as they happen; a failing endpoint is why a downstream system stops seeing signatures.',
    <table className="ds-agr-tbl ds-agr-tbl-compact">
        <thead>
          <tr>
            <th>Subscription</th>
            <th>Events</th>
            <th>Status</th>
            <th className="num">Recent failures</th>
            <th className="col-run"></th>
          </tr>
        </thead>
        <tbody>
          {DS_S_CONNECT.map(c =>
      <tr>
              <td>
                <b>{c.name}</b>
                <div className="ds-mono">{c.url}</div>
              </td>
              <td>{c.events.join(', ')}</td>

              <td><span className={`ds-badge ${c.status === 'Active' ? 'completed' : 'draft'}`}>{c.status}</span></td>
              <td className={`num${c.failures ? ' ds-set-fail' : ''}`}>{c.failures}</td>
              <td>
                <button type="button" className="ds-btn sm" onClick={() => dsDemoAction('Editing a Connect subscription')}>Edit</button>
              </td>
            </tr>)}
        </tbody>
      </table>),

  security: () => <>{dsSetSection('Security Settings',
    'Account-wide rules. These are the settings an escrow or title client will ask about before letting a VA near their envelopes.',
    <>
      <div className="ds-set-grid">
        {dsSetField('Minimum password length', dsSetSelect(['8 characters', '10 characters', '12 characters'], '12 characters'))}
        {dsSetField('Password expires after', dsSetSelect(['Never', '90 days', '180 days'], '90 days'))}
        {dsSetField('Session timeout', dsSetSelect(['15 minutes', '20 minutes', '30 minutes'], '20 minutes'))}
        {dsSetField('Failed sign-in lockout', dsSetSelect(['3 attempts', '5 attempts', '10 attempts'], '5 attempts'))}
      </div>
      {dsSetToggle('Require multi-factor authentication for all users', true)}
      {dsSetToggle('Require SMS or phone authentication for signers on real-estate envelopes', true, 'This is what the "Authentication Failed" quick view is counting.')}
      {dsSetToggle('Restrict sign-in to the IP allowlist', false)}
      {dsSetToggle('Block downloads of completed documents outside the account', false)}
    </>)}{dsSetSection('Data Retention', '',
    <div className="ds-set-grid">
        {dsSetField('Keep completed envelopes for', dsSetSelect(['3 years', '7 years', 'Indefinitely'], '7 years'))}
        {dsSetField('Purge voided envelopes after', dsSetSelect(['90 days', '1 year', '24 months'], '24 months'))}
      </div>)}</>,

  auditlogs: () => dsSetSection('Audit Logs',
    'Every action taken on this account, by any user. Read-only by design — an audit log you can edit is not an audit log.',
    <>
      <div className="ds-set-scroll">
        <table className="ds-agr-tbl ds-agr-tbl-compact">
          <thead>
            <tr>
              <th className="col-ts">Timestamp</th>
              <th>Action</th>
              <th>Actor</th>
              <th>IP</th>
            </tr>
          </thead>
          <tbody>
            {DS_S_SECURITY_EVENTS.map(e =>
      <tr>
                <td className="ds-mono">{e.timestamp}</td>
                <td><b>{e.action}</b></td>
                <td>{e.actor}</td>
                <td className="ds-mono">{e.ip}</td>
              </tr>)}
          </tbody>
        </table>
      </div>
      <div className="ds-set-actions"><button type="button" className="ds-btn" onClick={() => dsDemoAction('Exporting the audit log')}>Export</button></div>
    </>),

  idv: () => {
    const on = !!(dsDemo.settings && dsDemo.settings.idvEnabled);
    return dsSetSection('Identity Verification (IDV)',
      'Require signers to verify their identity with a government-issued ID, passport, or electronic ID before opening an envelope.',
      <>
        <div className="ds-set-toggle">
          <input type="checkbox" id="dsIdvToggle" {...(on ? { defaultChecked: true } : {})} onChange={(event) => { if(!dsDemo.settings)dsDemo.settings={}; dsDemo.settings.idvEnabled=event.currentTarget.checked; dsRenderRoot(); simToast(event.currentTarget.checked ? 'Identity Verification enabled for this account.' : 'Identity Verification disabled.', { tone: 'good' }); }} />
          <div>
            <b>Enable DocuSign ID Verification</b>
            <span>Allows senders to require government ID or passport verification per recipient on sensitive envelopes.</span>
          </div>
        </div>
        <div className="ds-box-tip">
          {dsIcon('shield', 14)}
          {' '}
          <b>VA Security Note:</b>
          {' '}
          When enabled in Account Settings, senders can toggle ID Verification on individual signers in Step 2 of the Send Wizard.
        </div>
      </>);
  }
};


function dsSettingsHTML() {
  const page = dsState.settingsPage || 'profile';
  const flat = [];
  DS_SETTINGS_TREE.forEach(g => g.pages.forEach(p => flat.push(p)));
  const current = flat.find(p => p.id === page) || flat[0];

  const rail = DS_SETTINGS_TREE.map(g => <div className="ds-set-group">
      <div className="ds-set-grouplabel">{g.group}</div>
      {' '}
      {g.pages.map(p => <>
        {' '}
        <button type="button" className={`ds-set-link${p.id === current.id ? ' on' : ''}`} onClick={() => dsSettingsGoto(p.id)}>{p.label}{DS_SETTINGS_PAGES[p.id] ? '' : <span className="ds-set-dot" title="Not built in this demo"></span>}</button>
      </>)}
    </div>);

  const builder = DS_SETTINGS_PAGES[current.id];
  const body = builder ? builder() : <div className="ds-set-empty">
      {dsIcon('settings', 44)}
      {' '}
      <h3>{current.label}</h3>
      <p>This settings page is not available in the demo environment.</p>
      <p className="ds-set-emptysub">
        In a live Docusign account it lives under
        {' '}
        <b>{(DS_SETTINGS_TREE.find(g => g.pages.some(p => p.id === current.id)) || {}).group || ''}</b>
        .
      </p>
    </div>;

  return <>
    <h1 className="ds-page-title">Settings</h1>
    <div className="ds-set-layout">
      <nav className="ds-set-rail" aria-label="Settings">{rail}</nav>
      <div className="ds-set-body">
        <h2 className="ds-set-title">{current.label}</h2>
        {' '}
        {body}
      </div>
    </div>
  </>;
}

/* ---------- Topbar Popovers ---------- */
function dsToggleAccountDropdown(ev) {
  ev.stopPropagation();
  const existing = document.getElementById('dsFloatingPopover');
  if (existing) { closeLayer('dsFloatingPopover'); return; }

  const u = dsDemo.user || { name: 'Alex Rivera', email: 'alex.rivera@agency.com', accountName: 'Keller Williams Realty — Lone Star', accountId: 'KW-TX-98421' };
  /* (placed under its button, as the page placed it once it was in) */
  const btn = document.getElementById('dsUserAvatar');
  const rect = btn ? btn.getBoundingClientRect() : null;
  openLayer('dsFloatingPopover', <div className="ds-popover-menu" id="dsFloatingPopover" style={rect ? { top: (rect.bottom + 8) + 'px', right: (window.innerWidth - rect.right) + 'px' } : undefined}><>
    <div className="ds-popover-header">
      <span>{'Account & Profile'}</span>
      {' '}
      <span className="ds-badge completed" style={{ fontSize: '10px' }}>Active Sandbox</span>
    </div>
    <div className="ds-popover-body">
      <div className="ds-popover-user-row">
        <div className="ds-user-avatar ds-popover-avatar">VA</div>
        <div>
          <div className="ds-popover-user-name">{u.name}</div>
          <div className="ds-popover-user-email">{u.email}</div>
          <div className="ds-popover-user-account">{u.accountName}</div>
        </div>
      </div>
      <div className="ds-popover-acct-id">Account ID: <code>{u.accountId}</code></div>
      <div>
        <button type="button" className="ds-btn ds-popover-btn-center" onClick={() => dsGoto('settings')}>{dsIcon('settings')} Account Settings</button>
      </div>
      {' '}
      {' '}
      <div className="ds-popover-training">
        <span>Training tools</span>
        {' '}
        <button type="button" className="ds-btn ds-popover-btn-center" onClick={() => dsExportSandboxJSON()}>{dsIcon('download')} Export Sandbox (JSON)</button>
        {' '}
        <button type="button" className="ds-btn danger ds-popover-btn-center" onClick={() => dsConfirmResetSandbox()}>{dsIcon('refresh')} Reset Sandbox to Default</button>
      </div>
    </div>
  </></div>);
}

/* Per-recipient breakdown, rendered as an extra row under the batch it belongs
   to rather than a separate screen — the numbers only make sense next to the
   totals they add up to. */
function dsBulkDetailHTML(batch) {
  const d = dsBulkRecipients(batch);
  return <tr className="ds-bulk-detail">
      <td colSpan="6">
        <div className="ds-bulk-panel">
          <div className="ds-bulk-panel-h">
            <b>Recipients</b>
            {' '}
            <span>{batch.done} of {batch.recips} complete</span>
            {' '}
            <button type="button" className="ds-btn sm" onClick={(event) => { event.stopPropagation();dsDemoAction('Exporting a bulk send report') }}>{dsIcon('download', 14)} Export</button>
          </div>
          <table className="ds-agr-tbl ds-agr-tbl-compact">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th className="col-status">Status</th>
              </tr>
            </thead>
            <tbody>
              {d.rows.map(r => <tr>
                  <td>{r.name}</td>
                  <td className="ds-mono">{r.email}</td>
                  <td><span className="ds-agr-status">{dsStatusIcon(r.status, 16)}{dsStatusLabel(r.status)}</span></td>
                </tr>)}
            </tbody>
          </table>
          {' '}
          {d.hidden ? <p className="ds-bulk-more">and {d.hidden} more recipient{d.hidden === 1 ? '' : 's'}</p> : ''}
        </div>
      </td>
    </tr>;
}

function dsToggleNotifDropdown(ev) {
  ev.stopPropagation();
  const existing = document.getElementById('dsFloatingPopover');
  if (existing) { closeLayer('dsFloatingPopover'); return; }

  const notifs = dsDemo.notifications || [];
  const unread = notifs.filter(n => !n.read).length;

  /* Each row navigates to the envelope it names and marks itself read. Opening
     the panel no longer clears the dot on its own: seeing that something exists
     is not the same as having read it, and clearing on open was why the dot
     never came back. */
  const items = notifs.map(n => <div className={`ds-notif${n.read ? '' : ' unread'}`} onClick={() => dsOpenNotif(n.id)}>
      <span className="ds-notif-dot" aria-hidden="true"></span>
      {' '}
      <div>
        <b>{n.title}</b>
        {' '}
        <p>{n.text}</p>
        {' '}
        <span className="ds-notif-meta">{n.date || ''}{n.envId ? ` · ${n.envId}` : ''}</span>
      </div>
    </div>);

  /* (placed under its button, as the page placed it once it was in) */
  const btn = document.getElementById('dsNotifBtn');
  const rect = btn ? btn.getBoundingClientRect() : null;
  openLayer('dsFloatingPopover', <div className="ds-popover-menu" id="dsFloatingPopover" style={rect ? { top: (rect.bottom + 8) + 'px', right: (window.innerWidth - rect.right) + 'px' } : undefined}><>
    <div className="ds-popover-header">
      <span>Notifications{unread ? ` (${unread})` : ''}</span>
      {' '}
      <button type="button" className="ds-linkbtn" onClick={(event) => { event.stopPropagation();dsMarkAllNotifsRead() }}>Mark all read</button>
    </div>
    <div className="ds-popover-body">{items.length ? items : <div className="ds-notif-empty">No notifications.</div>}</div>
  </></div>);
}

function dsConfirmResetSandbox() {
  if (confirm('Are you sure you want to reset all sandbox test envelopes and restore default training state?')) {
    dsResetDemo();
    simToast('Sandbox restored to initial clean training state!', { tone: 'good' });
    closeLayer('dsFloatingPopover');
    dsGoto('envelopes');
  }
}

function dsExportSandboxJSON() {
  const jsonStr = JSON.stringify({ progress: dsStore, sandbox: dsDemo }, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `DocuSign_Sandbox_State_${DS_TODAY}.json`;
  a.click();
  simToast('Sandbox session state exported as JSON file!', { tone: 'good' });
}

/* Lesson detail HTML: the engine does most of the work; the host provides this thin wrapper. */
function dsLessonDetailHTML() {
  const id = dsState.lessonId;
  if (!id) return <p>No lesson selected.</p>;
  return SimEngine.lessonDetailHTML(id);
}

/* Hands the shared engine everything it cannot know on its own. Note that `lessons` is
   passed by reference to the live array, so nothing has to be re-registered when the
   curriculum changes, and `store` is a getter rather than the object itself because
   dsLoad() REPLACES dsStore wholesale on load. */
function dsInitEngine() {
  DS_LESSONS.forEach(function (l) { l.steps.forEach(function (s) { s._lessonId = l.id; }); });
  SimEngine.init({
    lessons: DS_LESSONS,
    store: () => dsStore,
    save: dsSave,
    render: dsRenderRoot,
    goHome: () => dsGoto('dashboard'),
    showLesson: (id) => { dsState.view = 'lesson'; dsState.lessonId = id; dsSyncNav(); dsRenderRoot(); },
    currentLessonId: () => dsState.lessonId,
    navigate: dsLessonStepNavigate,
    stepDone: dsLessonStepDone,
    stepLabel: dsLessonStepLabel,
    stepStatus: dsLessonStepStatus,
    /* Types whose page renders its own explanation + Continue button. */
    selfFeedbackTypes: ['decide', 'verify', 'configure', 'triage', 'compose'],
    feedbackSelector: '.ds-feedback, .sim-feedback',
    beforeStep: function () {
      dsAsk = null;
      closeLayer('dsResendModalWrap');
      closeLayer('dsDispatchModalWrap');
      if (hasLayer('dsAskLayer')) {
        dsAskOpen = false;
        setRegion('ask', null);
      }
      dsBodyClass('ds-asking', false);
    },
    lessonEverComplete: dsLessonEverComplete,
    noteLessonComplete: dsNoteLessonComplete,
    resetLesson: dsResetLesson,
    btnClass: 'ds-btn',
    /* (the plain engine found these two by their global names) */
    exitLesson: dsExitLesson,
    mark: dsMark
  });
}

/* ---------- The page opens / is left ----------
   What the plain page did on DOMContentLoaded, plus what a reload used to do for
   free: everything this module keeps starts over each time the page is entered. */
const DS_BASE_DATA = [DS_ENVELOPES, DS_S_ENVELOPES, DS_S_MAIL_ENVELOPES, DS_TEMPLATES, DS_S_TEMPLATES, DS_S_POWERFORMS, DS_S_BULK_BATCHES];
const DS_BASE_SNAP = DS_BASE_DATA.map(a => { try { return structuredClone(a); } catch (e) { return null; } });
function dsRestoreBaseData() {
  DS_BASE_DATA.forEach((arr, n) => {
    const snap = DS_BASE_SNAP[n];
    if (!snap || !Array.isArray(arr)) return;
    arr.length = snap.length;
    snap.forEach((o, i) => {
      const fresh = structuredClone(o);
      if (arr[i] && typeof arr[i] === 'object' && fresh && typeof fresh === 'object') {
        Object.keys(arr[i]).forEach(k => { delete arr[i][k]; });
        Object.assign(arr[i], fresh);
      } else arr[i] = fresh;
    });
  });
}
let dsTourTimer = null;
export function dsBoot() {
  dsRestoreBaseData();
  dsStore = dsDefaultStore();
  dsDemo = dsDefaultDemo();
  dsState = dsDefaultState();
  dsShell = dsDefaultShell();
  dsFieldSeq = 0; dsRecipSeq = 0; dsSentSeq = 0;
  dsSuppressMarks = false; dsConfirmPending = null; dsSkipWizardGuard = false;
  dsAsk = null; dsAskLast = null; dsAskOpen = false;
  if (dsExamTimerHandle) { clearInterval(dsExamTimerHandle); dsExamTimerHandle = null; }
  window.addEventListener('keydown', dsHardRefreshKey);
  window.addEventListener('click', dsCloseMenusOnClick);

  dsLoad();
  dsResetWizard();
  dsInitEngine();
  dsSyncUser();
  /* Before the first paint, so the course chrome never flashes on a demo link. */
  dsApplyDemoMode();
  dsRefreshNotifDot();
  dsSyncNav();
  dsRenderRoot();
  /* Launch tour on first visit — but not on a stakeholder link, where a tour of
     a curriculum that is hidden would make no sense. */
  if (!dsDemoMode() && !dsStore.tourSeen) {
    dsTourTimer = setTimeout(dsTourStart, 500);
  }
}
export function dsTeardown() {
  window.removeEventListener('keydown', dsHardRefreshKey);
  window.removeEventListener('click', dsCloseMenusOnClick);
  if (dsTourTimer) { clearTimeout(dsTourTimer); dsTourTimer = null; }
  if (dsExamTimerHandle) { clearInterval(dsExamTimerHandle); dsExamTimerHandle = null; }
  dsBodyClass('ds-demo', false);
  dsBodyClass('ds-asking', false);
}
/* the sidebar as the page's markup served it, before dsRenderSidebar first draws it */
export function dsSetStaticSidebar(el) { setRegion('sidebar', el); }
/* the tour's last step is remembered with the course progress */
export function dsSaveTourSeen() { dsStore.tourSeen = true; dsSave(); }
/* what the page's own markup calls */
export { dsGoto, dsOpenTemplates, dsToggleSidebar, dsOpenNewEnvelope, dsToggleSidebarGroup, dsToggleSidebarMore, dsQuickView, dsOpenSent, dsOpenDeleted, dsDemoAction, dsToggleAccountDropdown, dsResetProgress, dsCreateNewFolder, SbGroup, SbExtra, SbMoreBtn, dsAskScenario, dsGetEnvelope, dsAskTriage, dsResetWizard, dsGotoAllEnvelopes, dsSeedLessonEnvelope, dsAskVerify, dsAskCompose, dsCloseCertificateModal };

/* The Transaction Coordinator simulation from start to end (see ../walk.mjs):
   tx, ny      the Texas and New York cases (documents, both emails short
               and then sent, the decision wrong then right, the fields, the
               floating buttons, restart, exit)
   panels      the dashboard and its panels: Tax Records (every record, an
               unknown address, an empty search), Prompt Practice with
               search, the Deadline Quiz to its result, the reference
               library and its "Practice the … MLS entry" links, reset
               progress, the hub's extras
   and, from their own files: mls (the MLS entry, every state), va (Virginia,
   on ?instructor=1), seller (California, the seller's side) and canew
   (California, the buyer's side) */
import { walks as mls } from './tc-mls.mjs';
import { walks as va, page as vaPage } from './tc-va.mjs';
import { walks as seller } from './tc-seller.mjs';
import { walks as canew } from './tc-canew.mjs';

export const page = '/roles/transaction-coordinator.html';

const EMAIL = 'Hello everyone, the contract is executed and every deadline is on the calendar. I will confirm the deposit with title today and send the next update tomorrow.';
const fill = (id, value) => ({ do: 'fill .*#' + id + '[. ]', value });
const doc = (label) => ['wf-doc-btn.*View the actual ' + label, 'wf-doc-modal-max', 'wf-doc-modal-max', 'wf-doc-modal-close'];
const email = (id) => [id + '-btn', fill(id, 'Too short'), id + '-btn', fill(id, EMAIL), id + '-btn'];
const next = 'wf-nav-btn.primary', prev = 'wf-nav-btn.outline';

export const walks = {
  tx: [
    { wait: 600 },
    'rh-cta', 'mls-state-card.st-tx', 'wf-card-cta-btn',
    /* step 1: the executed contract */
    ...doc('executed contract'), next,
    /* step 2: the welcome email */
    fill('wf-tx-welcome-subj', 'Welcome to your purchase'), ...email('wf-tx-welcome-body'), prev, next, next,
    /* step 3: the parties */
    fill('wf-tx-p5', 'Joseph & Deanna Whempner'), ...doc('MUD notice'), ...doc('HOA addendum'), next,
    /* step 4: option fee and EMD */
    fill('wf-tx-financing', 'Third Party Financing Addendum sent'), ...doc('Third Party Financing'), ...email('wf-tx-funds-body'), next,
    /* step 5: the Option Period */
    ...doc('seller.s disclosure'), 'wf-hint-fab', 'wf-hint-fab', next,
    /* step 6: repair and rent-back, the decision wrong then right */
    ...doc('temporary lease'), 'lc-choice.*Sure, since', 'lc-choice.*title company', 'lc-choice.*No. A seller occupying', next,
    /* step 7: closing prep */
    fill('wf-tx-walkthrough', 'May 5, 2026 at 4 PM'), 'wf-notes-fab', fill('wf-notes-textarea', 'Walkthrough May 5'), 'wf-notes-panel-close', 'wf-notes-fab', 'wf-notes-fab', next,
    /* step 8: the wrap-up and the score */
    ...email('wf-tx-close-body'),
    'lc-result-btn.primary', next, 'lc-chip-btn.*Reset Case', next, next,
    'lc-chip-btn.*Scenarios', 'wf-card-cta-btn', 'tc-header-reset-btn', 'lc-panel-back.tc-header-back-btn', 'lc-panel-back.tc-header-back-btn',
    'mls-state-card.st-tx', 'wf-card-cta-btn', 'lc-chip-btn.*Scenarios', 'lc-panel-back.tc-header-back-btn', 'lc-panel-back.tc-header-back-btn'
  ],
  ny: [
    { wait: 600 },
    'rh-cta', 'mls-state-card.st-ny', 'wf-card-cta-btn',
    /* step 1: the accepted offer and the escalation clause */
    ...doc('purchase contract'), ...doc('escalation clause'), next,
    /* step 2: attorney review */
    'label.*for=wf-ny-batty', ...doc('buyer attorney approval'), ...doc('seller attorney approval'), next,
    /* step 3: the parties */
    fill('wf-ny-p5', 'ESL Bank'), prev, next, next,
    /* step 4: the deposit */
    ...doc('deposit check'), ...doc('commission invoice'), next,
    /* step 5: the inspection waiver */
    ...doc('inspection waiver'), next,
    /* step 6: the executor, the decision wrong then right */
    'lc-choice.*That should be fine', 'lc-choice.*No. Only a legally appointed', 'wf-hint-fab', 'wf-hint-fab', next,
    /* step 7: closing prep */
    fill('wf-ny-hoa-est', 'Requested from Crofton'), next,
    /* step 8: the wrap-up and the score */
    fill('wf-ny-close-subj', 'Closed: 15 Braintree Crescent'), ...email('wf-ny-close-body'),
    'lc-result-btn.outline', 'wf-card-cta-btn', next, 'tc-header-reset-btn', 'lc-chip-btn.*Scenarios',
    'lc-panel-back.tc-header-back-btn', 'mls-state-card.st-va', 'sim-back-nav-btn', 'mls-state-card.st-ca', 'wf-card-cta-btn.*§2', 'lc-panel-back.tc-header-back-btn', 'lc-panel-back.tc-header-back-btn', 'lc-panel-back.tc-header-back-btn'
  ],
  panels: [
    { wait: 600 },
    /* Tax Records from the hub: every record, an unknown address, nothing typed */
    'rh-extra.*Tax Records',
    'tax-chip.*4232 Maplehurst', 'tax-chip.*139 S Edinburgh', 'tax-chip.*2931 McDonough', 'tax-chip.*15 Braintree',
    fill('tax-address-input', '100 Main Street'), 'tax-search-btn', '#tax-result.*tax-chip.*139 S Edinburgh',
    fill('tax-address-input', ''), 'tax-search-btn', 'select#tax-state-sel.*=ny$',
    '#panel-tax.*lc-panel-back',
    /* Prompt Practice */
    'rh-mod.*Prompt Practice', 'prompt-item-card.*#3', 'prompt-item-card.*#7', 'prompt-btn-copy',
    { do: 'fill .*#prompt-search', value: 'wire' }, { do: 'fill .*#prompt-search', value: 'zzz' }, { do: 'fill .*#prompt-search', value: '' },
    'prompt-item-card.*#10', '#panel-prompt.*lc-panel-back',
    /* the quiz, to the end */
    'rh-mod.*Deadline Quiz', 'lc-quiz-start-btn',
    'lc-choice.*\\] 5 business days', 'lc-next-btn', 'lc-choice.*unrestricted right', 'lc-next-btn', 'lc-choice.*3 days', 'lc-next-btn',
    'lc-choice.*17 days', 'lc-next-btn', 'lc-choice.*3 days', 'lc-next-btn', 'lc-choice.*Ratification Date', 'lc-next-btn',
    'lc-choice.*An attorney', 'lc-next-btn', 'lc-choice.*\\$1,000,000', 'lc-next-btn',
    '?Retake quiz', '?lc-choice.*\\] 1 business day', '#panel-quiz.*lc-panel-back',
    /* the reference library from the hub, and its links to MLS Practice */
    'rh-extra.*Reference library', 'summary.*Drafting emails', 'summary.*checklists',
    'summary.*Texas: TREC', ['Practice the Texas MLS entry', 600], 'mls-back-btn', 'mls-back-btn', 'mls-back-btn', 'mls-back-btn',
    'summary.*California: CAR', ['Practice the California MLS entry', 600], 'mls-back-btn', 'mls-back-btn', 'mls-back-btn',
    'summary.*New York: Attorney', ['Practice the New York MLS entry', 600], 'mls-back-btn', 'mls-back-btn', 'mls-back-btn', 'mls-back-btn',
    'summary.*Virginia: NVAR', ['Practice the Virginia MLS entry', 600], 'mls-back-btn', 'mls-back-btn', 'mls-back-btn', 'mls-back-btn',
    /* the dashboard under the library: its cards, the library closed, reset progress */
    'rd-mode-card.*data-mode=tax', 'tax-chip.*4232 Maplehurst', '#panel-tax.*lc-panel-back',
    'rd-mode-card.*data-mode=quiz', '#panel-quiz.*lc-panel-back',
    'rd-mode-card.*data-mode=prompt', '#panel-prompt.*lc-panel-back',
    'rd-mode-resources', 'rd-mode-resources', 'rd-mode-resources',
    'rd-reset-btn',
    'rd-mode-card.*data-mode=sim', 'lc-panel-back.tc-header-back-btn'
  ],
  ...mls,
  va: Object.assign([...va.va], { page: vaPage }),
  ...seller,
  ...canew
};

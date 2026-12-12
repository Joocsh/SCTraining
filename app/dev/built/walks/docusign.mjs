/* The DocuSign test drive (see ../walk.mjs): each walk starts on a fresh page. */
export const page = '/Docusign/testdrive-docusign.html';

const TOUR_NEXT = 'dsTourNextBtn';
const TOUR_BACK = 'dsTourBackBtn';
const START = [{ wait: 1200 }, 'Skip tour'];

/* The lesson questions, read from the page's own data so a walk can answer one wrong
   and then right without copying the answers here. */
import fs from 'node:fs';
const dataText = fs.readFileSync(new URL('../../../../Docusign/docusign-data.js', import.meta.url), 'utf8');
const listOf = (name) => {
  const at = dataText.indexOf('const ' + name + ' = [');
  const end = dataText.indexOf('\n];', at);
  return new Function('return ' + dataText.slice(dataText.indexOf('[', at), end + 2))();
};
const SCEN = Object.fromEntries(listOf('DS_SCENARIOS').map((s) => [s.id, s]));
const reEsc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const OPT = 'ds-ask-body>button.ds-option \\[type=button\\] ';
/* a question in the lesson panel: a wrong option, Try Again, the right one, Continue.
   A control's name keeps 60 characters of its text, so two options that start alike are
   told apart only by the order mark (§2): try the first, and the other if that was wrong. */
const key60 = (t) => t.replace(/\s+/g, ' ').trim().slice(0, 60);
const decide = (id) => {
  const s = SCEN[id];
  const k = s.options.map(key60);
  const right = k[s.correct];
  const wrong = k.findIndex((x, i) => i !== s.correct && x !== right);
  const pat = OPT + reEsc(right);
  if (k.filter((x) => x === right).length === 1) return [OPT + reEsc(k[wrong]), 'Try Again', pat, 'ds-ask-continue-btn'];
  return [OPT + reEsc(k[wrong]), 'Try Again', pat + '$', '?Try Again', '?' + pat + ' §2$', 'ds-ask-continue-btn'];
};
/* a triage card: the wrong action, Try Again, the right one, Continue */
const TRI = 'ds-triage-actions>button.ds-option \\[type=button\\] ';
const TRI_LABEL = { resend: 'Send Reminder', correct: 'Correct Envelope', void: 'Void Envelope', none: 'No Action Needed', 'report-phishing': 'Report Phishing', escalate: 'Escalate to' };
const TRIAGE = Object.fromEntries(listOf('DS_TRIAGE_ITEMS').map((t) => [t.id, t]));
const triage = (id) => {
  const right = TRIAGE[id].rightAction;
  const wrong = right === 'none' ? 'escalate' : 'none';
  return ['?ds-ask-doc-btn>button', '?sim-doc-modal-done-btn', TRI + TRI_LABEL[wrong], 'Try Again', TRI + TRI_LABEL[right], 'ds-ask-continue-btn'];
};
/* a document check: open the document, a wrong answer, Try Again, the right one, Continue */
const VERIFY = Object.fromEntries(listOf('DS_VERIFY_ITEMS').map((v) => [v.id, v]));
const verify = (id) => {
  const right = VERIFY[id].rightOptionId.toUpperCase();
  const wrong = right === 'A' ? 'B' : 'A';
  return ['ds-ask-body>div>button.ds-btn.primary.sm \\[type=button\\] Open', 'sim-doc-modal-done-btn', OPT + wrong + '\\. ', 'Try Again', OPT + right + '\\. ', 'ds-ask-continue-btn'];
};
/* a message to write: too short first (graded, not passed), then one that meets the rubric */
const compose = (good) => [
  { do: 'fill .*dsComposeText', value: 'Hello, see attached.' }, 'Submit & Check Rubric',
  { do: 'fill .*dsComposeText', value: good }, 'Submit & Check Rubric', 'ds-ask-continue-btn'
];

export const walks = {
  /* the guided tour: forward, back, forward to the end */
  tour: [
    { wait: 1200 },
    TOUR_NEXT, TOUR_NEXT, TOUR_BACK, TOUR_NEXT, TOUR_NEXT, TOUR_NEXT, TOUR_NEXT, TOUR_NEXT, TOUR_NEXT, TOUR_NEXT, TOUR_NEXT,
    ['?' + TOUR_NEXT, 300],
    'data-view=dashboard', 'ds-help-btn.*layout density', 'ds-help-btn.*\\?$', 'ds-legal>button.*English', 'ds-legal>button.*Trust'
  ],
  /* the agreements list: filters, menus, pages, sidebar */
  list: [
    ...START,
    'data-view=envelopes',
    'dsPopStatus.*Status$', 'dsStatusRadio.*value=completed', 'ds-status-btn-apply',
    'dsPillSender.*Sender', 'dsPillSender.*Dana Whitfield',
    'Clear All|ds-clearlink',
    'dsActionWrap_ENV-2026-9041.*More actions', 'dsActionWrap_ENV-2026-9041.*More actions',
    'button.ds-pill .*Advanced search', 'ds-adv-grid.*=completed', 'ds-adv-foot.*Reset fields', 'ds-adv-foot.*Close',
    { do: 'fill .*Search agreements', value: 'Cedar' },
    { do: 'fill .*Search agreements', value: '' },
    'ds-pagenum .* 2$', 'Previous page', 'pick .*ds-pager-size.*=50', 'pick .*ds-pager-size.*=20',
    'dsSbMore', 'a#sb-drafts', 'a#sb-deleted', 'a#sb-waiting', 'a#sb-expiring', 'a#sb-authfail', 'dsSbMore',
    'a#sb-inbox', 'a#sb-completed', 'a#sb-action', 'a#sb-sent',
    'dsGrpFolders.*grouphead', 'dsGrpFolders.*grouphead', 'dsSbFolders.*Buyer Packages', 'dsSbFolders.*New Folder',
    'dsGrpEnvelopes.*grouphead', 'dsGrpEnvelopes.*grouphead'
  ],
  /* an envelope: reminder, correct, void, history, folder, documents */
  detail: [
    ...START,
    'data-view=envelopes', 'tr.link \\[data-env-id=ENV-2026-9041\\]',
    'dsBtnSendReminder', 'dsResendRecip.*value=r2', 'dsResendRecip.*value=r3', 'Send Reminder Now', 'dsResendRecip.*value=r2',
    { do: 'fill .*dsResendMessage', value: 'Please sign today.' }, 'Send Reminder Now',
    'dsBtnCorrectEnv', { do: 'fill .*dsCorrectEmail-1', value: 'not-an-email' }, 'dsBtnCorrectSubmit', { do: 'fill .*dsCorrectEmail-1', value: 'sarah.j@example.com' }, 'dsBtnCorrectSubmit',
    '?dsCorrectForm.*Cancel',
    'dsBtnVoidEnv', { do: 'fill .*dsVoidReason', value: 'short' }, '?dsVoidGo', { do: 'fill .*dsVoidReason', value: 'Superseded by a revised purchase agreement' }, 'dsVoidForm.*Cancel',
    'action-bar>button.ds-btn \\[\\] History', 'Close History',
    'View Full Audit Trail', 'Close History|ds-cert-close-btn',
    'Move to Folder',
    'action-bar>button.ds-btn \\[\\] Delete', 'dsConfirmModal.*Cancel',
    'ds-doc-chip.*Purchase_Agreement_123_Main', { wait: 1500 }, 'sim-doc-modal-close',
    'ds-doc-chip.*Seller_Property_Disclosure', { wait: 1500 }, 'sim-doc-modal-done-btn',
    'ds-recip-resend-btn'
  ],
  /* the signer's view: consent, adopt a signature (each tab), sign, other actions */
  signer: [
    ...START,
    'data-view=envelopes', 'tr.link \\[data-env-id=ENV-2026-9041\\]',
    'Simulate signing as Sarah', 'dsSimDisclaimerModal.*Cancel', 'Simulate signing as Sarah', 'Continue to Signer View',
    'ds-signer-cta', 'doc-tab-btn.*Seller_Property', 'doc-tab-btn.*Purchase_Agreement', 'ds-start-marker',
    'ds-adopt-tab.*Draw', 'move .*dsSigCanvas|move .*canvas', 'ds-adopt-tab.*Upload', 'Browse Files', 'ds-adopt-tab.*Select Style',
    'ds-sig-style-card.*§2', 'ds-adopt-close-btn', 'ds-sign-anchor', 'ds-sig-style-card.*§3', 'ds-modal-foot>button.ds-btn \\[type=button\\] Adopt & Sign$',
    'ds-start-marker', '?ds-start-marker', '?ds-start-marker',
    'doc-tab-btn.*Seller_Property', '?ds-start-marker', '?ds-init-anchor|ds-sign-anchor',
    'Other Actions', 'View History', 'Close History|ds-cert-close-btn', 'Other Actions', 'Decline to Sign', 'ds-decline-close-btn',
    'Other Actions', 'Decline to Sign', 'dsDeclineModalWrap.*Cancel', 'Other Actions', 'Decline to Sign',
    { do: 'fill .*dsDeclineReasonInput', value: 'The price is wrong' }, 'Decline Document', '?data-view=envelopes'
  ],
  /* a new envelope, each step sent wrong first and then right */
  wizard: [
    ...START,
    'ds-hero-start-btn', { do: 'fill .*dsWizSubject', value: 'xxxxx' }, 'dsBtnSampleDocs', 'ds-sampledoc-actions>button.ds-btn \\[type=button\\] Preview$', { wait: 1500 }, 'sim-doc-modal-close',
    'dsAttachSampleDocBtn', { do: 'fill .*dsWizSubject', value: 'Please sign: Purchase Agreement' }, { do: 'fill .*dsWizMessage', value: 'Thanks for your help.' },
    'file .*dsFileInput', 'dsBtnNextRecipients',
    { do: 'fill .*dsWr-wr1.*Full name', value: 'Jane Buyer' }, { do: 'fill .*dsWr-wr1.*name@example.com', value: 'jane@' },
    'ds-wr-adv-btn', 'ds-wr-adv-btn', 'Add Recipient', 'dsWr-wr100.*ds-wr-del', 'input#chkSeq', 'input#chkSeq',
    { do: 'fill .*dsWr-wr1.*name@example.com', value: 'jane.buyer@example.com' }, 'dsWr-wr1.*ds-wr-role.*=Buyer',
    'dsBtnNextFields',
    'dsBtnReviewAndSend', 'ds-wiz-adv-head', 'ds-wiz-adv-head', 'dsBtnSendFinal', '?ds-confirm-foot.*(Cancel|Got it)',
    'Back to Fields', 'dsBtnAuditFields', '?ds-confirm-foot.*(Cancel|Got it)',
    'ds-canvas-doctab.*practice.pdf', 'ds-canvas-doctab.*Purchase_Agreement', 'ds-canvas-pagebtn',
    'ds-palette-btn \\[type=button\\] Date Signed', 'ds-palette-magic-btn', 'dsBtnAuditFields', '?ds-confirm-foot.*(Cancel|Got it)',
    'dsBtnReviewAndSend', 'dsBtnSendFinal'
  ],
  /* templates: the list, a card's menu, view, use one, and the builder */
  templates: [
    ...START,
    'data-view=templates\\] Templates$', 'li>a \\[\\] Shared with Me', 'li>a \\[\\] Favorites', 'li>a \\[\\] Show More', 'li>a \\[\\] My Templates',
    'Workflow Templates', 'Template Gallery', 'data-view=templates\\] Templates$',
    { do: 'fill .*Search templates', value: 'Lease' }, { do: 'fill .*Search templates', value: '' },
    'ds-filterbar>div>button.ds-pill \\[type=button\\] Date', 'ds-filterbar>div>button.ds-pill \\[type=button\\] Advanced search', 'title=View density', 'title=View density',
    'ds-tpl-kebab',
    'ds-doc-item-clickable', { wait: 1500 }, 'sim-doc-modal-close', 'ds-backlink',
    'ds-tpl-card.*View / Edit §2', 'Duplicate & Edit',
    { do: 'fill .*dsTbName', value: '' }, 'Save Template', '?ds-confirm-foot.*(Cancel|Got it)',
    { do: 'fill .*dsTbName', value: 'My Practice NDA' }, 'dsTbCat.*=Legal', { do: 'fill .*dsTbDesc', value: 'Practice copy' },
    'Add Role', { do: 'fill .*dsTbRolesList.*Role Name.*§2', value: '' }, { do: 'fill .*dsTbRolesList.*Default Email.*§2', value: 'bad-email' }, 'Save Template', '?ds-confirm-foot.*(Cancel|Got it)',
    { do: 'fill .*Search templates', value: 'Practice' }, { do: 'fill .*Search templates', value: '' }, 'ds-tpl-use-btn', 'Apply & Continue',
    'ds-fld.c0 \\[\\] Contractor Signature', 'ds-fld-del', 'Auto-Place Standard Fields', 'Back to Recipients', 'dsBtnNextFields',
    'dsBtnReviewAndSend', 'dsBtnSendFinal', '?ds-confirm-foot.*(Cancel|Got it)',
    'data-view=templates\\] Templates$', 'Create Template',
    'Save Template', '?ds-confirm-foot.*(Cancel|Got it)', 'dsTbRolesList.*button.ds-btn.sm.danger \\[type=button\\]  §3', 'dsTplBuilderModalWrap.*ds-modal-foot>button.ds-btn \\[type=button\\] Cancel',
    'Create Template', { do: 'fill .*dsTbName', value: 'Lease Renewal Pack' }, { do: 'fill .*dsTbRolesList.*Role Name \\(e.g. Buyer\\) type=text\\] $', value: 'Tenant' },
    { do: 'fill .*dsTbRolesList.*Role Name.*§2', value: 'Landlord' }, { do: 'fill .*dsTbRolesList.*Role Name.*§3', value: 'Agent' }, 'Save Template', '?ds-confirm-foot.*(Cancel|Got it)',
    /* the saved template's document (its recipients are objects, which used to throw) */
    { do: 'fill .*Search templates', value: 'Lease Renewal' }, 'ds-tpl-kebab', 'ds-doc-item-clickable', { wait: 1500 }, 'sim-doc-modal-close', 'ds-backlink'
  ],
  /* reports: dashboards, each report list, the period pickers */
  reports: [
    ...START,
    'data-view=reports', 'title=Dashboard metrics information', 'ds-rep-card-period.*=Last 6 Months$', 'ds-rep-card-period.*=Last 12 Months §2', '?Reset Filters',
    'li>a \\[\\] Administrator dashboard', 'li>a \\[\\] All \\(', 'li>a \\[\\] Envelope \\(', 'li>a \\[\\] Recipient \\(', 'li>a \\[\\] Usage \\(', 'li>a \\[\\] Custom \\(',
    'li>a \\[\\] Downloads', 'li>a \\[\\] My dashboard',
    'ds-rep-card-period.*=Last 30 Days §2', 'ds-rep-card-period.*=Last 12 Months$', '?Reset Filters'
  ],
  /* admin: every settings page, the account menu */
  admin: [
    ...START,
    'data-view=settings',
    ...['Plan and Billing', 'Account Profile', 'Security Settings', 'Regional Settings', 'Branding', 'Stamps', 'Updates', 'Value Calculator', 'Users',
      'Permission Profiles', 'Groups', 'Signing Groups', 'Signing Settings', 'Sending Settings', 'Email Preferences', 'Custody Transfer', 'Document Retention',
      'Legal Disclosure', 'Reminders and Expiration', 'Comments', 'Document Custom Fields', 'Envelope Custom Fields', 'Identity Verification', 'App Center',
      'Connect', 'Apps and Keys', 'API Usage Center', 'CORS', 'Rules', 'Connections', 'Audit Logs', 'Bulk Actions'].map((t) => 'ds-set-link \\[type=button\\] ' + t + '$'),
    'ds-set-link \\[type=button\\] Account Profile$',
    { do: 'fill .*ds-set-field>input.ds-input \\[type=text', value: 'Alex R. Rivera' }, 'ds-set-actions>button.ds-btn.primary \\[type=button\\] Save Changes',
    'ds-avatar-wrap', 'ds-avatar-wrap', 'data-view=dashboard', 'ds-avatar-wrap', 'Account Settings'
  ],
  /* PowerForms: filters, copy, the response list, a simulated submission, create */
  powerforms: [
    ...START,
    'data-view=envelopes', 'sb-powerforms',
    { do: 'fill .*dsPfSearchInput', value: 'Lease' }, { do: 'fill .*dsPfSearchInput', value: 'W-9' }, { do: 'fill .*dsPfSearchInput', value: '' },
    'ds-pf-filter-group.*Disabled', 'ds-pf-filter-group.*Active', 'ds-pf-filter-group.*All',
    'ds-pf-tbl-url-chip', 'ds-pf-actions-cell>button.ds-btn.sm \\[type=button\\] Copy URL §2', 'dsActionWrap_pf_new-client-intake',
    'Get Embed Code', 'View Submissions \\(47', 'dsPfRespModalWrap.*Close$',
    'ds-pf-resps-pill.*18 responses', 'View Envelope §2', 'sb-powerforms',
    'dsActionWrap_pf_contractor-onboard', 'ds-row-action-item \\[\\] Test / Sign Form', 'dsPfSimModalWrap.*Cancel', 'ds-pf-link-name.*Contractor Onboarding',
    { do: 'fill .*dsPfSimName', value: 'Robin Park' }, { do: 'fill .*dsPfSimEmail', value: 'robin@' }, 'Begin Signing', '?ds-confirm-foot.*(Cancel|Got it)',
    'input#chkConsent', 'ds-signer-cta', 'ds-start-marker', 'ds-sign-anchor', 'ds-adopt-finish-btn', 'ds-signer-finish-btn',
    'sb-powerforms', 'dsActionWrap_pf_w9-self-service', 'ds-row-action-item.danger \\[\\] Disable PowerForm',
    'ds-pf-filter-group.*Disabled', 'dsActionWrap_pf_w9-self-service', 'ds-row-action-item \\[\\] Activate PowerForm', 'ds-pf-filter-group.*All',
    'ds-agr-header>button.ds-btn-primary \\[type=button\\] Create PowerForm',
    'dsPfModalWrap.*Create PowerForm', '?ds-confirm-foot.*(Cancel|Got it)', '?ds-agr-header>button.ds-btn-primary \\[type=button\\] Create PowerForm', { do: 'fill .*dsPfTitle', value: 'Tenant Move-In Packet' }, 'dsPfTmpl.*=TMPL-04',
    { do: 'fill .*dsPfInstructions', value: 'Please complete every field.' }, 'dsPfModalWrap.*Create PowerForm', '?ds-confirm-foot.*(Cancel|Got it)', 'ds-pf-link-name.*Tenant Move-In', '?dsPfSimModalWrap.*Cancel'
  ],
  /* the rest: Home's buttons, shared access, the quick views, void, delete, the account menu */
  misc: [
    ...START,
    'ds-hero-pill-btn.*Sign Document', 'View Our Guide', 'ds-hero-pill-btn.*Use Envelope Template', 'data-view=dashboard', 'ds-first-doc-link', 'data-view=dashboard', '?dsConfirmGo',
    'ds-hero-pill-btn.*Get Signatures', 'data-view=envelopes', '?dsConfirmGo',
    'ds-shared-header-btn', 'Request Access', 'dsReqAccessModalWrap.*ds-cert-close-btn', 'Request Access', 'dsReqAccessModalWrap.*Cancel', 'Request Access',
    'dsReqAccessScope.*§2|dsReqAccessScope', { do: 'fill .*dsReqAccessReason', value: 'Coverage while the agent is away' }, 'Submit Request',
    '?td>button.ds-btn.sm \\[type=button\\] Cancel', 'button.ds-btn.sm.danger \\[type=button\\] Remove', 'dsConfirmModal.*Cancel', 'button.ds-btn.sm.danger \\[type=button\\] Remove', 'dsConfirmGo',
    'data-view=envelopes', 'dsSbMore', 'sb-bulk', 'sb-authfail', 'sb-expiring', 'sb-waiting', 'sb-drafts', 'dsSbMore',
    'sb-sent', 'tr.link \\[data-env-id=ENV-2026-6620\\]', 'Duplicate as New', 'data-view=envelopes', '?dsConfirmGo', 'sb-sent', 'tr.link \\[data-env-id=ENV-2026-9041\\]', 'dsBtnVoidEnv', { do: 'fill .*dsVoidReason', value: 'The list price changed to $485,000' }, 'dsVoidGo', '?ds-confirm-foot.*(Cancel|Got it)',
    'sb-sent', 'tr.link \\[data-env-id=ENV-2026-7734\\]', 'dsBtnViewCertificate', 'Download Certificate', 'Close Certificate',
    'action-bar>button.ds-btn \\[\\] Delete', 'dsConfirmGo',
    '?dsSbMore', 'sb-deleted', 'tr.link \\[data-env-id=ENV-2026-7734\\]', '?ds-detail-back',
    'ds-avatar-wrap', 'Export Sandbox', 'ds-avatar-wrap', 'Reset Sandbox to Default',
    'data-view=envelopes', 'sb-sent', 'tr.link \\[data-env-id=ENV-2026-9041\\]', 'ds-detail-back'
  ],
  /* the lessons in order (each unlocks the next), each task done wrong first and then right */
  lessons: [
    ...START,
    'Open training', 'ds-lesson-card.unlocked', 'sim-try-btn',
    'tr.link \\[data-env-id=ENV-2026-9041\\]', 'ds-detail-back', 'tr.link \\[data-env-id=ENV-2026-8812\\]',
    'sim-walk-step-btn.next', 'dsBtnVoidEnv', 'dsVoidForm.*Cancel', 'dsBtnCorrectEnv',
    { do: 'fill .*dsCorrectEmail-0', value: 'david.m.freelance@gmial.com' }, 'dsBtnCorrectSubmit', '?ds-confirm-foot.*(Cancel|Got it)',
    { do: 'fill .*dsCorrectEmail-0', value: 'david.m.freelance@gmail.com' }, '?dsBtnCorrectSubmit', 'View Updated Envelope',
    'sim-walk-step-btn.next', ...decide('ds_scen_l01_correct'),
    'tr.link \\[data-env-id=ENV-2026-7734\\]', 'ds-detail-back', 'tr.link \\[data-env-id=ENV-2026-9041\\]', '?sim-walk-step-btn.next',
    'dsBtnSendReminder', 'Send Reminder Now', '?sim-walk-step-btn.next',
    ...decide('ds_scen_4'),
    'ds-tpl-use-btn', '?sim-walk-step-btn.next',
    ...decide('ds_scen_7'), '?dsRoleMatchModalWrap.*Cancel', 'sb-inbox', 'sb-action', '?sim-walk-step-btn.next',
    'Back to Lessons', '?Open training', 'ds-lesson-card.unlocked.*LESSON 2', 'sim-try-btn',
    'tr.link \\[data-env-id=ENV-2026-8812\\]', 'ds-detail-back', 'tr.link \\[data-env-id=ENV-2026-9041\\]', '?sim-walk-step-btn.next',
    'tr.link \\[data-env-id=ENV-2026-9041\\]', 'ds-detail-back', 'tr.link \\[data-env-id=ENV-2026-7734\\]', 'dsBtnViewCertificate', '?sim-walk-step-btn.next',
    '?ds-cert-close-btn', '?data-view=envelopes', '?ds-pagenum \\[type=button\\] 2', 'tr.link \\[data-env-id=ENV-2026-6620\\]', '?sim-walk-step-btn.next',
    ...decide('ds_scen_8'), ...decide('ds_scen_9'), '?sim-walk-step-btn.next',
    '?Back to Lessons', '?Open training', 'ds-lesson-card.unlocked.*LESSON 3', 'sim-try-btn',
    'ds-new-btn', '?sim-walk-step-btn.next', 'dsBtnSampleDocs', 'dsSampleDocsWrap.*ds-cert-close-btn', 'dsBtnSampleDocs', 'dsAttachSampleDocBtn', 'dsBtnNextRecipients', '?sim-walk-step-btn.next',
    'dsBtnNextFields', '?ds-confirm-foot.*(Cancel|Got it)', '?sim-walk-step-btn.next',
    'ds-fld.c0>select.ds-fld-who.*=wr2$', 'dsBtnAuditFields', '?ds-confirm-foot.*(Cancel|Got it)', 'ds-fld.c0>select.ds-fld-who.*=wr1$', '?sim-walk-step-btn.next',
    'Back to Recipients', 'dsBtnNextFields', '?sim-walk-step-btn.next',
    'dsBtnReviewAndSend', '?sim-walk-step-btn.next', 'dsBtnSendFinal', '?ds-confirm-foot.*(Cancel|Got it)', '?sim-walk-step-btn.next',
    ...decide('ds_scen_l03_send'), '?sim-walk-step-btn.next',
    /* lesson 4 */
    '?Back to Lessons', '?Open training', 'ds-lesson-card.unlocked.*LESSON 4', 'sim-try-btn',
    'Add Recipient', 'input#chkSeq', '?sim-walk-step-btn.next', 'input#chkSeq', '?sim-walk-step-btn.next',
    ...decide('ds_scen_5'), ...decide('ds_scen_13'), ...decide('ds_scen_11'), '?sim-walk-step-btn.next',
    /* lesson 5 */
    '?Back to Lessons', '?dsConfirmGo', '?Open training', 'ds-lesson-card.unlocked.*LESSON 5', 'sim-try-btn',
    'ds-palette-btn \\[type=button\\] Date Signed', 'dsBtnAddField', '?sim-walk-step-btn.next', 'dsBtnAuditFields', '?ds-confirm-foot.*(Cancel|Got it)', '?sim-walk-step-btn.next',
    ...decide('ds_scen_6'), ...decide('ds_scen_14'), ...decide('ds_scen_2'), '?sim-walk-step-btn.next',
    /* lesson 6 */
    '?Back to Lessons', '?dsConfirmGo', '?Open training', 'ds-lesson-card.unlocked.*LESSON 6', 'sim-try-btn',
    'data-view=templates', '?sim-walk-step-btn.next', 'ds-tpl-use-btn', '?dsRoleMatchModalWrap.*Cancel',
    /* already corrected in lesson 1: Save & Resend with nothing changed is refused, then Next */
    'dsBtnCorrectEnv', 'dsBtnCorrectSubmit', 'dsCorrectForm.*Cancel', 'sim-walk-step-btn.next',
    ...decide('ds_scen_3'), ...decide('ds_scen_1'), ...decide('ds_scen_10'), '?sim-walk-step-btn.next',
    /* lesson 8 */
    '?Back to Lessons', '?dsConfirmGo', '?Open training', 'ds-lesson-card.unlocked.*LESSON 8', 'sim-try-btn',
    ...verify('ver-cert-9041'), ...verify('ver-cert-anomaly'), ...verify('ver-cert-9002'), ...verify('ver-loan-npi'),
    ...decide('ds_scen_12'), '?sim-walk-step-btn.next',
    /* lesson 9 */
    '?Back to Lessons', '?dsConfirmGo', '?Open training', 'ds-lesson-card.unlocked.*LESSON 9', 'sim-try-btn',
    ...triage('tri-env-9005'), ...triage('tri-env-9008'),
    ...compose('Dear Robert, we had to void the previous link because the price was updated to $485,000. A new envelope is sending now. Thank you, regards.'),
    ...compose('Hello Tomas, your access code for the loan closing document on DocuSign is TX-8821. Please do not share it with anyone. Thank you.'),
    ...compose('Hello, please review and sign the listing agreement: it expires in 3 days, and after that it must be re-sent as a new envelope. Thank you, regards.'),
    '?sim-walk-step-btn.next',
    /* lesson 10 */
    '?Back to Lessons', '?dsConfirmGo', '?Open training', 'ds-lesson-card.unlocked.*LESSON 10', 'sim-try-btn',
    ...triage('tri-env-9041'), ...triage('tri-env-8812'), ...triage('tri-env-7734'), ...triage('tri-env-6620'),
    ...triage('tri-mail-phish1'), ...triage('tri-mail-phish2'), ...triage('tri-env-9005'), ...triage('tri-env-9001'),
    '?sim-walk-step-btn.next', '?Back to Lessons', '?Open training', 'data-view=envelopes'
  ],
  /* the final exam: every question answered (a wrong pick changed before moving on), back and forth, submit */
  exam: [
    ...START,
    'data-view=envelopes', 'sb-exam',
    ...Array.from({ length: 14 }, (_, i) => [
      '?ds-panel>div>button.ds-option.*§' + (i % 3 + 2), '?ds-panel>div>button.ds-option',
      { do: '?fill .*ds-panel.*textarea', value: i % 2 ? 'short' : 'Hi Sarah, the envelope was voided because the price changed. A corrected agreement is on its way today. Thanks for your patience.' },
      i === 3 ? '?Previous Question|ds-exam-prev' : '?zzz-none', i === 3 ? '?Next Question' : '?zzz-none',
      '?Next Question|Submit Exam|Finish Exam'
    ]).flat(),
    '?dsConfirmGo', '?Submit Exam|Finish Exam', 'data-view=envelopes', 'sb-exam'
  ]
};

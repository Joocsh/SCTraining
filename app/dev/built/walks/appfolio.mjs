/* The AppFolio test drive, every screen and every form (see ../walk.mjs). */
export const page = '/AppFolio/testdrive-appfolio.html';

const TOUR = ['af-tour-foot.*\\] Next$', 'af-tour-foot.*\\] Next$', 'af-tour-foot.*\\] Next$', 'af-tour-foot.*\\] Done$'];
/* a section of the sidebar (at phone width the sidebar is a drawer: open it first) */
const SB = (s) => ['?af-hamburger', 'af-sb-item \\[.*data-section=' + s + ' '];
const TAB = (t) => 'af-tab.*data-subtab=' + t + ' ';
const SECTIONS = {
  leasing: ['vacancies', 'guest-cards', 'applications', 'leases', 'renewals', 'lsg-metrics', 'signals'],
  people: ['tenants', 'homeowners', 'owners', 'vendors', 'tax', 'users'],
  accounting: ['overview', 'receipts', 'delinquency', 'statements', 'reconcile', 'payables', 'journal', 'diagnostics'],
  maintenance: ['work-orders', 'recurring', 'inspections', 'unit-turns', 'projects', 'purchase', 'inventory', 'fixed-assets', 'performer'],
  reporting: ['reports', 'scheduled', 'metrics', 'surveys'],
  communication: ['comm-inbox', 'comm-bulk', 'comm-templates', 'comm-calls']
};
const tour = (s) => [...SB(s), ...SECTIONS[s].map(TAB)];
/* a button in the open pop-up's footer */
const MODAL = (t) => 'af-modal-foot>button[^\\]]*\\] ' + t;

export const walks = {
  all: [
    { wait: 600 },
    ...TOUR,
    /* dashboard */
    'pick .*af-dash-select.*=prop:PROP-02', 'pick .*af-dash-select.*=all', 'af-dash-customize',
    'af-dash-widget-hd.*Move Outs', 'af-dash-widget-hd.*Online Payments', 'af-dash-widget-hd.*Notifications',
    'af-strip-btn.*Assistant', 'af-strip-btn.*Tasks', 'af-strip-btn.*Support',
    /* every section and tab */
    ...SB('calendar'), 'af-cal-view.*Month', 'af-cal-view.*Week', 'af-cal-view.*Day', 'af-cal-view.*Agenda', 'af-cal-step.*Previous', 'af-cal-step.*Next', 'af-cal-today',
    ...tour('leasing'), ...SB('properties'), ...tour('people'), ...tour('accounting'), ...tour('maintenance'), ...tour('reporting'),
    ...tour('communication'), ...SB('whats-new'), ...SB('lessons'),
    /* lesson 1, played through its walkthrough (the last step's question answered wrong, then right) */
    'af-lesson.*LESSON 1 ', 'Start Lesson', ...SB('properties'), ['data-prop=PROP-11.*button|button.*data-prop=PROP-11', 300], ['data-unit=UNIT-11-102', 300],
    ['af-ask-option.*A\\. Raise', 300], 'af-ask.*Try Again', ['af-ask-option.*B\\. Proactively', 300], 'af-ask-continue-btn.*Finish Lesson',
    /* properties: a new one sent empty, then filled in; one opened and edited */
    ...SB('properties'), 'Add Property', MODAL('Save Property'), { do: 'fill .*#afPropName', value: '12 Elm Court' }, { do: 'fill .*#afPropAddr', value: '12 Elm Court' },
    'pick .*#afPropType.*=duplex', MODAL('Save Property'),
    'button.*data-prop=PROP-11', 'Edit Property', MODAL('Cancel'), 'Edit Property', MODAL('Save'),
    /* a unit, its resident, a payment and a late fee */
    'data-unit=UNIT-11-102', 'tr.link.*WO-ENTRY-01', 'Preview 24-Hour Notice', 'sim-doc-modal-done-btn',
    'Enter Vendor Invoice', MODAL('Post Invoice'), { do: 'fill .*#afInvNumber', value: '44821' }, { do: 'fill .*#afInvAmount', value: '180' },
    { do: 'fill .*#afInvReason', value: 'Supply line failed at end of life, owner responsibility' }, 'pick .*#afInvBillTo.*=owner', MODAL('Post Invoice'),
    '\\] ← Back to Maintenance', ...SB('properties'), 'button.*data-prop=PROP-11', 'data-unit=UNIT-11-102', 'href=javascript.*Marcus Vance',
    'Post Payment', { do: 'fill .*#afPayAmt', value: '0' }, MODAL('Record Payment'), { do: 'fill .*#afPayAmt', value: '1550' }, 'pick .*#afPayMethod.*=ach', MODAL('Record Payment'),
    'View Lease Agreement', 'sim-doc-modal-done-btn', 'Apply Late Fee',
    { do: 'fill .*#afLateFeeAmt', value: '75' }, MODAL('Apply Fee'),
    /* people: a resident and an owner, each sent empty first */
    ...SB('people'), TAB('tenants'), 'Add Resident', MODAL('Create Resident'), { do: 'fill .*#afResName', value: 'Rachel Adams' },
    { do: 'fill .*#afResEmail', value: 'rachel.adams@example.com' }, MODAL('Create Resident'),
    TAB('owners'), 'Add Owner', MODAL('Create Owner'), { do: 'fill .*#afOwnName', value: 'Austin Capital Holdings LLC' },
    { do: 'fill .*#afOwnEmail', value: 'contact@austincapital.example.com' }, MODAL('Create Owner'),
    'tr.link.*Eleanor Vance', 'Request Owner Draw', { do: 'fill .*#afDrawAmt', value: '9999999' }, MODAL('Submit Draw Request'),
    'Acknowledge & Close', 'Request Owner Draw', { do: 'fill .*#afDrawAmt', value: '500' }, MODAL('Submit Draw Request'), '?Acknowledge & Close',
    '\\] View$', '?sim-doc-modal-done-btn',
    /* leasing */
    ...SB('leasing'), TAB('guest-cards'), 'af-bulklink.*Mark Waitlisted', 'input \\[aria-label=Select Miller, Michael', 'af-bulklink.*Mark Waitlisted',
    'af-sortth.*Name', 'af-sortth.*Name', 'af-searchpanel-open', { do: 'fill .*placeholder=Search by name', value: 'Miller' }, 'af-searchpanel.*\\] Search$',
    'Reset Filters', 'af-searchpanel.*\\] Close$', 'af-linkbtn \\[data-gc=GC-2026-003', 'data-gc-advance=GC-2026-003', TAB('applications'), 'data-app=APP-2026-005', 'Screening Decision', 'pick .*#afAppDecision.*=den', 'Preview Adverse Action Notice', 'sim-doc-modal-done-btn',
    MODAL('Confirm Decision'), TAB('leases'), 'af-seg.*Ready to Countersign', 'af-seg.*Out for Signing', 'af-seg.*Printed', 'af-seg.*\\] All$',
    'data-lease=LEASE-0001', 'data-action=renew-lease', { do: 'fill .*#afRenewRent', value: '0' }, MODAL('Offer Renewal'),
    '?' + MODAL('Cancel'), '?data-action=renew-lease', { do: 'fill .*#afRenewRent', value: '1700' }, MODAL('Offer Renewal'),
    'data-action=move-out', { do: 'fill .*#afMoDeductions', value: '185' }, MODAL('Complete Move-Out'),
    { do: 'fill .*#afMoReason', value: 'Carpet cleaning beyond normal wear, $185' }, MODAL('Complete Move-Out'), '?Acknowledge',
    TAB('renewals'), 'aria-label=Remove Eligible', 'pick .*af-chipadd.*=Sent$', { do: 'fill .*placeholder=Search by tenant', value: 'Cruz' }, 'af-searchpanel.*\\] Search$|\\] Search$',
    'Reset Filters', 'af-btn.sm.primary.*Generate Offer', { do: 'fill .*#afRenewRent', value: '2600' }, MODAL('Offer Renewal'),
    TAB('vacancies'), 'pick .*=rent$', 'af-vac-more', 'af-vac-post.*\\] Activate', 'af-vac-post.*\\] Learn More', 'af-vac-post.*\\] Post',
    /* maintenance */
    ...SB('maintenance'), TAB('work-orders'), 'New Service Request', MODAL('Create Work Order'), 'pick .*#afWoCat.*=hvac',
    { do: 'fill .*#afWoDesc', value: 'AC blowing warm air in the bedroom' }, { do: 'fill .*#afWoEst', value: '250' }, MODAL('Create Work Order'),
    TAB('inspections'), 'th.af-th-chk>input', 'af-bulklink.*Mark Done', TAB('projects'), 'Add Project', MODAL('Save'),
    { do: 'fill .*#afQc_name', value: 'Roof replacement, Building B' }, { do: 'fill .*#afQc_budget', value: '42000' }, MODAL('Save'),
    TAB('inventory'), 'Add Inventory', MODAL('Save'), { do: 'fill .*#afQc_name', value: 'Air filters 20x25' }, MODAL('Save'),
    'th.af-th-chk>input', 'af-bulklink.*Hide Item', TAB('fixed-assets'), 'Add Fixed Asset', MODAL('Save'), { do: 'fill .*#afQc_label', value: 'Legacy Park - Pool pump' }, MODAL('Save'),
    /* accounting */
    ...SB('accounting'), TAB('receipts'), '\\] \\+ Post Payment', 'pick .*#afPayLease.*=LEASE-0002', { do: 'fill .*#afPayAmt', value: '' }, MODAL('Record Payment'),
    { do: 'fill .*#afPayAmt', value: '2450' }, MODAL('Record Payment'), TAB('reconcile'), 'Save Reconciliation', 'click .*input \\[type=checkbox\\]', 'Save Reconciliation',
    'pick .*select.af-select.*=BANK-02', TAB('statements'), 'af-btn.sm.*\\] Review', '?sim-doc-modal-done-btn', '?' + MODAL('Close'), TAB('payables'), 'Pay Bill', TAB('journal'), TAB('diagnostics'),
    /* reporting */
    ...SB('reporting'), TAB('reports'), 'af-report-star', 'af-report-more', 'af-reports-grouphead.*Accounting Reports', 'af-reports-grouphead.*Accounting Reports',
    'af-report-name.*Account Totals', ...SB('reporting'), TAB('reports'), { do: 'fill .*#afReportSearch', value: 'rent roll' }, 'af-report-name.*Rent Roll', TAB('metrics'), 'af-info-circle-btn', 'circle \\[\\] Sep 06', 'af-chart-bar-group.*Dec 2026',
    'af-sect-head.*Demand in the Last 7 Days', 'af-sect-head.*Demand in the Last 7 Days', 'af-linkbtn.*Units Vacant', ...SB('reporting'), TAB('surveys'),
    /* communication */
    ...SB('communication'), TAB('comm-inbox'), 'af-linkbtn.*\\] Guest card', ...SB('communication'), TAB('comm-inbox'), '\\] \\+ New Message', MODAL('Send Message'),
    { do: 'fill .*#afMsgTo', value: 'Marcus Vance' }, 'pick .*#afMsgChannel.*=SMS', { do: 'fill .*#afMsgSubj', value: 'Pest control visit' },
    { do: 'fill .*#afMsgBody', value: 'Pest control will service your unit on Friday morning.' }, MODAL('Send Message'),
    /* tasks */
    'af-strip-btn.*Tasks', 'af-strip-btn.*Tasks',
    /* global search, its scopes, the mode switch */
    'af-topsearch-btn', 'af-gs-scope.*\\] Vendors', { do: '?fill .*#afGlobalSearch', value: 'Vance' }, 'af-gs-scope.*\\] All', '?af-gs-hit.*Eleanor',
    { do: '?fill .*#afGlobalSearch', value: 'Vance' }, 'af-topmenu.*Add Functionality', 'af-topmenu.*First Choice', 'af-mode-btn.*Sandbox', 'af-alert.*Largest outstanding', 'af-mode-btn.*Training',
    '?af-sb-minimize', '?af-sb-minimize', 'af-sb-caret', 'af-sb-caret',
    /* the graded exercises: a review, a scenario, a compose, a reconcile and a triage */
    ...SB('lessons'), 'af-lesson.*LESSON 2 ', 'Start Lesson', { wait: 300 }, 'af-sb-item.*data-section=people ', { wait: 300 },
    ['td.af-tar>button.*Flag Error §2$', 300], 'af-btn.*\\] Try Again', ['td.af-tar>button.*Flag Error §8$', 300], 'sim-walk-step-btn.next', { wait: 300 },
    ['af-ask-option.*B\\. Delete', 300], 'af-ask.*Try Again', ['af-ask-option.*A\\. Create', 300], 'af-ask-continue-btn',
    ...SB('lessons'), 'af-lesson.*LESSON 13 ', 'Start Lesson', { wait: 300 }, 'af-btn.sm.*\\] ↑ §3$', 'af-btn.sm.*\\] ↓ §2$', 'Submit Priority Order', { wait: 300 }, 'af-btn.*\\] Try Again', 'sim-walk-step-btn.next', { wait: 300 },
    ['af-ask-option.*Active water leaks', 300], 'af-ask-continue-btn', { wait: 300 }, ['af-ask-option.*Federal law', 300], 'af-ask-continue-btn', { wait: 300 },
    'Submit Priority Order', { wait: 300 }, 'sim-walk-step-btn.next', { wait: 300 },
    'Submit Reconciliation', '?af-btn.*\\] Try Again', 'input\\#afRecDeduct-0', 'input\\#afRecDeduct-2', { do: 'fill .*\\#afRecRefundInput', value: '1915.00' }, 'Submit Reconciliation',
    { wait: 300 }, 'sim-walk-step-btn.next', { wait: 300 },
    'Send Reply', '?af-btn.*\\] Try Again', 'simWalkExampleToggle', 'simWalkExampleToggle', 'afComposeExampleBtn', 'Use this example', 'Send Reply', { wait: 300 }, 'sim-walk-step-btn.next.finish', { wait: 300 },
    ...SB('lessons'), 'af-lesson.*LESSON 7 ', 'Start Lesson', { wait: 300 }, 'Confirm Screening Disclosure', { wait: 300 }, 'sim-walk-exit \\[', 'af-btn.sm.*\\] Exit lesson', { wait: 300 }
  ]
};

/* The Qualia test drive: the tour, every section and form, a lesson walkthrough and the
   exam (see ../walk.mjs). */
export const page = '/Quialia/testdrive-qualia.html';

const NEXT = 'qzTourNextBtn';
const SKIP = 'tour-tip-btns>button .*Skip';
const NAV = (tab, text) => 'qz-nav-item [^\\]]*\\[data-tab=' + tab + '\\] ' + (text || '');
const TABS = [
  ['overview'], ['dataentry', 'Properties'], ['dataentry', 'Contacts'], ['loan'], ['earnest'], ['prorations'], ['payoffs'], ['cpl'], ['policy-info'],
  ['commitment'], ['requirements'], ['exceptions'], ['final-policy'], ['cd-a'], ['accounting', 'Did Not'], ['cd-c'], ['cd-e'], ['cd-f'], ['cd-g'], ['cd-h'],
  ['cd-j'], ['cd-km'], ['cd-ln'], ['closing'], ['preview-cd'], ['preview-settlement'], ['mailing'], ['recording', 'e-Recording$'], ['proceeds'], ['workflow'],
  ['marketplace'], ['erecording'], ['underwriter'], ['esign'], ['documents'], ['accounting', 'Accounting'], ['vendors'], ['communication'], ['tasks']
].map(([t, x]) => NAV(t, x));

export const walks = {
  /* the guided tour: forward, back, to the end */
  tour: [
    { wait: 700 },
    NEXT, NEXT, 'qzTourBackBtn', 'qzTourBackBtn', NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, 'qzTourNextBtn.*Finish',
    '?qzTourNextBtn'
  ],
  /* the tour: its opt-out box ticked and cleared, then skipped */
  tourskip: [
    { wait: 700 }, NEXT, 'qzTourOptOut', 'qzTourOptOut', 'qzTourOptOut', SKIP,
    'qzUserBtn', 'qzUserBtn'
  ],
  /* an order: every tab of its side bar */
  order: [
    { wait: 700 }, SKIP, 'data-order-id=ORD-2026-1483', ...TABS,
    '?qz-panel-sec-h \\[\\] CHAT', '?qz-panel-sec-h \\[\\] TASKS', '?qz-panel-sec-h \\[\\] HELP', '?qz-panel-sec-h \\[\\] NOTES',
    'qz-otab>button.x', 'data-order-id=ORD-2026-1485', 'data-view=orders', 'data-order-id=ORD-2026-1516', 'qz-otab .*1420', 'qz-otab .*950', 'qz-otab>button.x', 'qz-dash-btn'
  ],
  /* the Core sections beside Orders, each form sent empty first and then filled */
  shell: [
    { wait: 700 }, SKIP,
    /* contacts */
    'data-view=contacts', { do: 'fill .*Search name, company', value: 'dana' }, { do: 'fill .*Search name, company', value: '' },
    'qzs-chip .*Buyer', 'qzs-chip .*Attorney', 'qzs-chip .*All', 'tr.link .*Dana Whitfield', 'qzs-panel-actions>button.* Email$',
    'qzs-panel-actions>button.* Call$', 'qzs-panel-actions>button.* Edit$', 'qzsModal.*button.qz-btn.primary', '?qzsModal.*Cancel',
    'qzs-panel-close', 'New Contact', 'qzsModal.*Save Contact', { do: 'fill .*#qzsCName', value: 'Practice Person' }, 'pick .*#qzsCType.*=Lender',
    'fill .*#qzsCEmail', 'fill .*#qzsCPhone', 'pick .*#qzsCLinkOrder.*=ORD-2026-1483', 'qzsModal.*Save Contact',
    { do: 'fill .*Search name, company', value: 'practice' }, 'tr.link .*Practice Person', 'qzs-panel-actions>button.*Delete', '?qzConfirmModalWrap.*primary|qzConfirmModalWrap.*danger',
    { do: 'fill .*Search name, company', value: '' }, 'Import', 'qzs-head-btns>button.* Export$',
    /* calendar */
    'data-view=calendar', 'Next month', 'Previous month', 'qzs-seg .*Week', 'qzs-seg .*Day', 'qzs-seg .*Agenda', 'qzs-seg .*Month', 'button.qz-btn.sm .*Today',
    'input \\[type=checkbox\\]', 'input \\[type=checkbox\\]', 'qzs-cal-pill .*Team stand-up', '?qzsModal.*Edit', '?qzsModal.*primary', '?qzsModal.*×', '?qzsModal.*Close|qzsModal.*Cancel',
    'qzs-cal-more', '?qzsModal.*×|qzs-.*close', 'New Event', 'qzsModal.*Schedule Event', { do: 'fill .*#qzsEvTitle', value: 'Practice signing' },
    'pick .*#qzsEvCal.*=signings', 'fill .*#qzsEvDate', 'fill .*#qzsEvTime', 'pick .*#qzsEvOrder.*=ORD-2026-1483', 'qzsModal.*Schedule Event',
    'qzs-cal-cell \\[title=Click to add event on Dec 17', '?qzsModal.*Cancel',
    /* accounting */
    'data-view=accounting', '\\+ Add Account', '?qzsModal.*primary', '?qzsModal.*Cancel',
    'span \\[\\] Receipts', 'Export CSV', '\\+ Post Receipt', 'qzsModal.*button.qz-btn.primary', 'pick .*#qzsRcpOrder.*=ORD-2026-1483', 'fill .*#qzsRcpPayer', { do: 'fill .*#qzsRcpAmount', value: '2500' }, 'pick .*#qzsRcpMethod.*=Personal Check', 'qzsModal.*button.qz-btn.primary', '?qzsModal.*Cancel',
    'span \\[\\] Disbursements', 'Approve \\[|button.qz-btn.sm.primary \\[type=button\\] Approve$', 'Approve All Pending', '\\+ New Disbursement', 'qzsModal.*button.qz-btn.primary', 'pick .*#qzsDisbOrder.*=ORD-2026-1483', 'fill .*#qzsDisbPayee', { do: 'fill .*#qzsDisbAmount', value: '1200.50' }, 'qzsModal.*button.qz-btn.primary', 'button.qz-btn.sm \\[type=button\\] Void$', '?qzVoidModal.*primary', '?qzVoidModal.*Cancel', '?qzsModal.*Cancel',
    'span \\[\\] Reconciliation', 'Export History', '\\+ Start 3-Way', 'qzsModal.*button.qz-btn.primary', '?qzsModal.*Cancel',
    'span \\[\\] Invoices', '\\+ New Invoice', 'qzsModal.*button.qz-btn.primary', 'fill .*#qzsInvBillTo', { do: 'fill .*#qzsInvAmount', value: '745' }, 'fill .*#qzsInvDesc', 'qzsModal.*button.qz-btn.primary', '?qzsModal.*Cancel',
    'span \\[\\] Positive Pay', '\\+ Generate Positive Pay', '?qzsModal.*primary', '?qzsModal.*Cancel', 'span \\[\\] Overview',
    /* reports */
    'data-view=reports', { do: 'fill .*Search reports', value: 'zzz' }, { do: 'fill .*Search reports', value: '' },
    'qzs-rail-item .*Closed Orders', 'qzs-rail-item .*Open Orders Aging', 'qzs-rail-item .*Revenue by Agent', 'qzs-rail-item .*Fee Analysis',
    'qzs-rail-item .*Escrow Balances', 'qzs-rail-item .*Policy Production', 'qzs-rail-item .*Trust Activity', 'qzs-rail-item .*CPL Issuance',
    'qzs-rail-item .*Audit Activity', 'qzs-rail-item .*Productivity by User', 'qzs-rail-item .*Login History', 'qzs-rail-item .*Task Completion',
    'qzs-rail-cat-h.*PRODUCTION', 'qzs-rail-cat-h.*PRODUCTION', 'Favorite', 'pick .*Date Range.*=jul2026', 'pick .*Office:.*=Frisco', 'Run Report', '?Schedule', '?Export',
    /* compliance */
    'data-view=compliance', 'qzs-alert.high.link', '?qzs-panel-close|qzsModal.*×', 'span \\[\\] Exceptions', 'span \\[\\] CPLs', '?Issue CPL', '?qzsModal.*primary', '?fill .*#qzsCplLender', '?qzsModal.*primary', '?qzsModal.*Cancel',
    'span \\[\\] Wire Verification', 'span \\[\\] ALTA Best Practices', 'span \\[\\] Audit Log', 'span \\[\\] Overview',
    /* admin */
    'data-view=admin', { do: 'fill .*Search users', value: 'dana' }, { do: 'fill .*Search users', value: '' }, 'qzs-chip .*Closer', 'qzs-chip .*All',
    'Invite User', 'qzsModal.*button.qz-btn.primary', 'fill .*#qzsUsrName', 'fill .*#qzsUsrEmail', 'qzsModal.*button.qz-btn.primary', '?qzsModal.*Cancel',
    'button.qz-btn.sm \\[type=button\\] Edit$', '?qzsModal.*Cancel', 'button.qz-btn.sm \\[type=button\\] Disable$', 'button.qz-btn.sm \\[type=button\\] Enable$',
    'qzs-rail-item .*Offices', 'qzs-rail-item .*Order Templates', 'qzs-rail-item .*Workflow Templates', 'qzs-rail-item .*Document Templates',
    'qzs-rail-item .*Fee Schedules', 'qzs-rail-item .*Integrations', 'qzs-rail-item .*Notifications', 'qzs-rail-item .*Security', 'qzs-rail-item .*Audit',
    'qzs-rail-item .*Users & Roles'
  ],
  /* the orders list and its forms */
  orders: [
    { wait: 700 }, SKIP,
    'pick .*All Statuses.*=Closed', 'pick .*All Statuses.*=all', 'pick .*All Stages.*=Closing Prep', 'pick .*All Types.*=Refinance',
    'pick .*All Types.*=all', 'pick .*All Stages.*=all', 'qz-pagination>button.*Next', 'qz-pagination>button.*Next', 'qz-pagination>button.*Prev',
    { do: '?fill .*qzTopSearchInput', value: 'Smith' }, { do: '?fill .*qzTopSearchInput', value: 'nothing-matches' }, { do: '?fill .*qzTopSearchInput', value: '' },
    /* a new order: Next with nothing typed, then the whole wizard */
    'New Order', 'qzWizModal.*Next', 'qzWizModal.*Previous', { do: 'fill .*#qzWizAddr', value: '100 Practice Ln' }, { do: 'fill .*#qzWizCity', value: 'Plano' },
    { do: 'fill .*#qzWizStateZip', value: 'TX 75024' }, 'fill .*#qzWizLegal', 'pick .*#qzWizType.*=Refinance', 'qzWizModal.*Next',
    '?fill .*#qzWizBuyer \\[', '?fill .*#qzWizBuyerEmail', '?fill .*#qzWizSeller \\[', '?fill .*#qzWizSellerEmail', '?qzWizModal.*Next',
    '?fill .*#qzWizPrice', '?fill .*#qzWizLoan', '?fill .*#qzWizLender', '?fill .*#qzWizClosing', '?qzWizModal.*Next',
    '?qzWizModal.*(Create|Open|Save|Finish)', '?qzWizModal.*primary', '?qzWizModal.*primary',
    'data-view=orders', { do: '?fill .*qzTopSearchInput', value: 'Practice' }, '?tr.link .*100 Practice', 'data-view=orders', { do: '?fill .*qzTopSearchInput', value: '' },
    /* a quote */
    'Get a Quote', '?qzQuoteModal.*primary', '?qzQuoteModal.*fill', '?qzQuoteModal.*primary', '?qzQuoteModal.*(Close|Cancel|×)',
    /* edit and delete from the list */
    'title=Edit Order', 'qzEditOrderModal.*primary', '?qzEditOrderModal.*(Cancel|×)',
    'title=Delete Order', '?qzConfirmModalWrap.*Cancel', 'title=Delete Order', '?qzConfirmModalWrap.*(danger|primary)'
  ],
  /* the forms inside an order */
  orderforms: [
    { wait: 700 }, SKIP, 'data-order-id=ORD-2026-1483',
    'Edit Order \\[|button.qz-btn.sm \\[type=button\\] Edit Order', 'qzEditOrderModal.*primary', 'Change Order #', '?qzPromptModalWrap.*primary', 'Change Order #', '?fill .*qzPromptModalWrap', '?qzPromptModalWrap.*primary',
    'Toggle HUD/CD', { do: 'fill .*data-field=titleNumber', value: 'TX-PRACTICE-1' }, { do: 'fill .*data-field=sourceOfBusiness', value: 'Practice referral' },
    'fill .*data-field=closingDate', 'qz-kv>label>input \\[type=checkbox\\]', 'qz-people-btn', '?qzPeoplePicker.*(item|row|button)', '?qzPeoplePicker.*(Close|×|Cancel)',
    '\\+ Add Party', '?qzAddPartyModal.*primary', '?fill .*qzAddPartyModal', '?qzAddPartyModal.*primary', '?qzAddPartyModal.*(Cancel|×)',
    'title=Edit Party', '?qzEditPartyModal.*primary', 'title=Delete Party', '?qzConfirmModalWrap.*Cancel',
    '?qz-panel-sec-h \\[\\] NOTES', '?fill .*qz-panel-sec-b.*(textarea|input)', '?qz-panel-sec-b.*Save', '?qz-panel-sec-h \\[\\] TASKS', '?qz-panel-task', '?qz-panel-sec-h \\[\\] TASKS',
    NAV('documents'), '?Add Document|\\+ Document|Upload', '?qzAddDocModal.*primary', '?fill .*qzAddDocModal', '?qzAddDocModal.*primary', '?qzAddDocModal.*(Cancel|×)',
    '?title=Edit Document|Edit \\[', '?qzEditDocModal.*primary', '?Templates|Template Library', '?qzTemplateModal.*(Generate|primary)', '?qzTemplateModal.*(Close|×)',
    NAV('tasks'), '?Add Task|\\+ Task', '?qzAddTaskModal.*primary', '?fill .*qzAddTaskModal', '?qzAddTaskModal.*primary', '?qzAddTaskModal.*(Cancel|×)',
    '?qz-task-tick>input', '?title=Edit Task', '?qzEditTaskModal.*primary',
    NAV('communication'), '?New Thread|\\+ Thread|New Message', '?qzNewThreadModal.*primary', '?fill .*qzNewThreadModal', '?qzNewThreadModal.*primary', '?qzNewThreadModal.*(Cancel|×)',
    NAV('vendors'), '?Add Vendor|\\+ Vendor', '?qzAddVendorModal.*primary', '?fill .*qzAddVendorModal', '?qzAddVendorModal.*primary', '?qzAddVendorModal.*(Cancel|×)',
    NAV('accounting', 'Accounting'), '?Add Line|\\+ Line|Add Ledger', '?qzAddLedgerModal.*primary', '?fill .*qzAddLedgerModal', '?qzAddLedgerModal.*primary', '?qzAddLedgerModal.*(Cancel|×)',
    NAV('exceptions'), '?Add Exception|\\+ Exception', NAV('workflow'), '?Advance|Next Stage', '?qzConfirmModalWrap.*Cancel',
    NAV('dataentry', 'Contacts'), NAV('loan'), NAV('payoffs'), { do: 'fill .*Unpaid Principal', value: '150000' }, NAV('proceeds')
  ],
  /* the top bar: documents, messages, alerts, the user menu, home and my tasks */
  topbar: [
    { wait: 700 }, SKIP,
    'qzDocBtn', 'qz-dd-tab .*Recent Files', '?fill .*qzDocDropdown', 'qz-dd-tab .*Quick Generate', 'qz-doc-tpl-btn', '?qzTemplateModal.*(Close|×)', '?Done Reading|sim-doc.*(Close|Done)',
    'qzDocBtn', 'qzDocBtn', '?qzDocBtn', '?qz-dd-link-btn .*All Documents', 'qzMailBtn', { do: 'fill .*Search conversations', value: '1483' }, { do: 'fill .*Search conversations', value: '' },
    'qz-msg-item.* F Frisco', 'qzMailBtn', 'qzMessagesDropdown.*\\+ New', '?qzQuickComposeModal.*primary', '?fill .*qzQuickComposeModal', '?qzQuickComposeModal.*primary', '?qzQuickComposeModal.*(Cancel|×)',
    'qzMailBtn', 'View All', 'qzBell', 'qz-dd-tab .*My Tasks', 'qz-dd-tab .*Activity Feed', 'qz-alert-item', 'qzBell', 'Mark All Read', 'All Tasks',
    'qzUserBtn', 'User Settings & Preferences', '?qz-subtabs>span|qz-settings.*tab', 'qzUserBtn', 'Notification Preferences', 'qzUserBtn', 'Company Settings', 'qzUserBtn', 'Help & Support',
    'qzBrand', '?Order Queue', '?Action Queue', '?Tasks', '?Notifications', '?Orders \\[',
    'qzLessonsBtn', '?qz-back'
  ],
  /* lesson 1, walked through (at phone width the search box is hidden, so the lesson does not
     move on from its first step: what follows the order's row is optional there) */
  lesson1: [
    { wait: 700 }, SKIP, 'qzLessonsBtn', 'MODULE 01', 'Start Lesson',
    { do: '?fill .*qzTopSearchInput', value: '14' },
    'data-order-id=ORD-2026-1483', '?' + NAV('workflow'), '?sim-walk-next', '?sim-walk-next', '?sim-walk-next',
    '?' + NAV('dataentry', 'Properties'), '?sim-walk-next', '?sim-walk-next', '?sim-walk-next', '?data-detab=parties', '?sim-walk-next', '?sim-walk-next',
    '?data-detab=transaction', '?sim-walk-next', '?sim-walk-next',
    /* the phone: a wrong number first */
    { do: '?fill .*data-field=phone\\] $', value: '(469) 555-0100' }, '?qzDeSaveBtn|Save', { do: '?fill .*data-field=phone\\] $', value: '(469) 555-0187' }, '?qzDeSaveBtn|Save Changes',
    '?sim-walk-next', '?sim-walk-next', '?sim-walk-next',
    /* the new order scenario: a wrong answer, then each */
    '?qz-ask.*(option|choice)', '?qz-ask.*(Try again|Retry|Retake)', '?qz-ask.*(option|choice) §2', '?qz-ask.*(Continue|Next)', '?sim-walk-next',
    '?qz-otab>button.x', '?sim-walk-next', '?sim-walk-next', '?sim-walk-exit \\[\\]',
    'qzLessonsBtn', 'MODULE 01', '?qz-back', 'qzLessonsBtn', 'MODULE 02', '?Start Lesson|Continue|Resume', '?sim-walk-exit \\[\\]'
  ],
  /* every lesson: each step of its walkthrough in turn */
  lessons: [
    { wait: 700 }, SKIP,
    ...['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'].flatMap((m) => [
      'qzLessonsBtn', 'MODULE ' + m, '?Start Lesson|Continue|Resume',
      ...Array(10).fill('?sim-walk-step-btn.next'), '?sim-walk-exit \\[\\]'
    ]),
    'qzLessonsBtn', '?Final Exam'
  ]
};

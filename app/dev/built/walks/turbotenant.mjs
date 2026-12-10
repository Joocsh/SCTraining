/* The TurboTenant test drive, every screen and every form (see ../walk.mjs). */
export const page = '/testdrive-turbotenant.html';

const MODAL = (text) => 'modal-foot>button.*\\] ' + text + '$';

export const walks = {
  /* each screen in turn, each form sent wrong first and then right */
  all: [
    { wait: 600 },
    /* dashboard */
    'fill .*#todoIn', 'todo-input>button', 'tc.*Air Filters', 'pill-toggle.*Year', 'qa-list>button.*Invite to apply',
    MODAL('Invite'), 'fill .*#ivFn', 'fill .*#ivEm', MODAL('Invite'), 'pick .*#ivProp.*=510 Coley Street', MODAL('Invite'),
    ['qa-list>button.*Create a charge', 300], MODAL('Create'), 'pick .*#ccLease.*=510 Coley Street - Anayzia', MODAL('Create'),
    { do: 'fill .*#ccAmt', value: '950' }, 'chip.*Utility', MODAL('Create'),
    'td.exp', 'chg-actions.*Record Payment', MODAL('Record Payment'), 'pm.*Zelle', MODAL('Record Payment'), 'fill .*#rpDate', MODAL('Record Payment'),
    'td.exp', 'chg-actions.*Edit', { do: 'fill .*#ecAmt', value: '900' }, MODAL('Save'),
    'chg-actions.*Edit', 'Delete Charge', MODAL('Cancel'),
    'chg-actions.*Delete', MODAL('Delete Charge'),
    'tabs>button.*deposits', 'tabs>button.*overview', 'ptile.*PAID', 'header.*Create Charge|hd-row.*Create Charge', 'button.x',
    /* messages */
    'nav-item.*Messages', 'chat-item.*Anayzia', 'composer>button.plus', 'button.use.*Pre-Screener|qr-tpl.*Thank you for your interest',
    'composer>button.send', 'fill .*#msgIn', 'composer>button.send', 'msg-tabs.*RENTERS',
    /* properties */
    'nav-item.*Properties', 'prop-card.*8 Lyford', 'qa-list>button.*Edit Listing', '\\] PUBLISH$', 'div.ck>input', 'ck.*SET AVAILABILITY',
    'pd-tabs>button.*maintenance', 'pd-tabs>button.*documents', 'upload-zone', 'pd-tabs>button.*leases', 'pd-tabs>button.*expenses',
    'pd-tabs>button.*overview', 'sec-card.*Create Request', MODAL('Submit Request') + '|Submit Request', 'pick .*#crCat.*=Electrical', 'Submit Request',
    'fill .*#crTitle', 'Submit Request', 'fill .*#crDesc', 'Submit Request',
    /* the request just made */
    'status-btn', 'status-menu>button.*In Progress', 'ai-chips>button.*estimated', 'ai-chips>button.*draft', 'Add Note', MODAL('Save Note'),
    'fill .*#mnNote', MODAL('Save Note'), 'card>button.*Send Work Order', 'modal-foot>button.*Send Work Order', 'pick .*#woPro.*=Ricky',
    'modal-foot>button.*Send Work Order', 'span.star', '\\] ← Back$',
    'rowlink>td.*★', 'rowlink.*Bathtub', '\\] ← Back$', 'hd-row>.*Create Request|Create Request', 'button.x',
    /* leases, documents */
    'nav-item.*Lease Profiles', 'View Lease Options', 'View Payments', 'nav-item.*Docs', 'tabs>button.*E-SIGN', 'doc-act.*E-sign',
    /* leads */
    'nav-item.*Leads', 'seg-toggle>button.*Active', 'View Archived', '\\] Unarchive$', 'lead-table.*link-btn.*View', 'tabs>button.*MESSAGES',
    'composer>button.plus', 'button.use', 'composer>button.send', 'tabs>button.*SUMMARY', 'Archive Lead', 'seg-toggle>button.*Archived',
    'msg-ic', 'Unarchive Lead', 'lead-table.*Archive$', 'rgt>.*Invite to Apply', MODAL('Cancel'),
    /* applicants, tenants */
    'seg.*APPLICANTS', 'applicant-card>button.*APPLICANT §2', 'applicant-card>button.*VIEW APPLICANT$', 'tabs>button.*APPLICATION', 'tabs>button.*SCREENING',
    'tabs>button.*MESSAGES', 'fill .*#appMsgIn', 'composer>button.send', '\\] ← All Applicants$', 'seg-toggle>button.*Active', 'Check Archived',
    'seg.*TENANTS', 'tenant-table>tbody>tr>td>a', 'nav-item.*Tenants', 'msg-ic',
    /* accounting, help */
    'nav-item.*Insights', 'Learn More', 'nav-item.*Transactions', 'See Accounting', 'nav-item.*Need Help', 'nav-item.*Dashboard',
    ['todo-foot>button', 300], 'button.x'
  ]
};

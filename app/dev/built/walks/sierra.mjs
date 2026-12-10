/* The Sierra test drive, played to the end (see ../walk.mjs). */
export const page = '/testdrive-sierra.html';

const NEXT = 'data-act=next';
const COACH = 'div#coach.coach>button.coach-btn';
const QUIZ = (text) => 'quiz-opt.*' + text;

export const walks = {
  /* the stops in order, every task done, every quiz answer right */
  right: [
    { wait: 800 }, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT,
    COACH,
    'f-pill.*New', 'lead-card.*Marcus',
    'consent-row>button.toggle.*§3', 'side-add', 'fill .*#tagInput', 'tag-add>button', 'fill .*#noteInput', 'note-box>button.*Log',
    'pick .*pf-pill.*=Under Contract', 'fill .*#taskInput', 'Create Task',
    /* Stop 6 asks to move Marcus into a pond from his record: done here, where the record is */
    'pick .*pond-add-select.*=unclaimed', COACH,
    'tab-btn.*Plans', 'tab-btn.*Properties', 'tab-btn.*Searches', 'tab-btn.*Suggest', 'pool-card.*Alder', 'pool-card.*Windham', 'Send List', COACH,
    ['Call Marcus', 1500], { wait: 3000 }, 'End Call', 'mini-btn.*Connected', 'fill .*#callNote', 'Save Call', COACH,
    '?pond-top.*Unclaimed', '?Approve', 'subtab.*Settings', { do: 'fill .*input.select', value: '5' }, COACH,
    '?funnel-row.*Registered', 'pick .*=Last 90 days', COACH,
    [QUIZ('Leads Dashboard'), 2000], [QUIZ('Summary'), 2000], [QUIZ('Respect it'), 2000], [QUIZ('Searches tab'), 2000],
    [QUIZ('The Users page'), 2000], [QUIZ('Working status'), 2000], [QUIZ('timeout is paused'), 2000],
    'fill .*#certName', 'Print certificate'
  ],
  /* free roam, every tab, the wrong answers, and the parts of each screen the route skips */
  wander: [
    { wait: 800 }, NEXT, 'data-act=back', 'data-act=skip',
    'snav-tab.*SAVED SEARCHES', 'snav-tab.*LISTINGS', 'snav-tab.*CONTENT', 'subtab.*Campaigns', 'pool-card.*Market Update', 'pick .*=Hot', 'Send Campaign',
    'subtab.*Website Pages', 'consent-row>button.toggle', 'snav-tab.*BLOG', 'snav-tab.*USERS', 's-avatar',
    'consent-row>button.toggle', 'fill .*#sigInput', 'note-box>button', 'pick .*=9:00 AM', 'Back to the test drive',
    'Replay tour', NEXT, NEXT, 'data-act=skip',
    'snav-tab.*LEADS', 'toggle', 'f-pill.*Returning', 'f-pill.*All', 'lsub-tab.*Lead Ponds', 'subtab.*Agent Activity', 'subtab.*Settings',
    'consent-row>button.toggle', 'consent-row>button.toggle.*§6', 'pick .*=both', 'subtab.*Individual', '\\+ New Pond', '?pond-top.*Unclaimed',
    '?Deny', '?Return to Pond', '?pond-top.*Long-Term', '?Return to Pond', 'lsub-tab.*All Leads', 'lead-card.*Marcus',
    'Create Task', 'note-box>button.*Log', 'side-add', 'tag-add>button', 'fill .*#tagInput', 'tag-add>button', 'tag-add>button',
    'tx2', 'Manage Tags', 'fill .*Search lead tags', 'pick .*tmgr-row.*=priority', 'color-swatch.*§3', 'fill .*#newTagName', 'Add Lead Tag', 'Add Lead Tag',
    'Tag History', 'Custom Label', 'View on', 'Comms Consent History', 'Close Manage Tags',
    'pick .*pf-pill.*=Closed', 'fill .*#txnAmount', 'Save Transaction', 'Add Transaction', 'Cancel',
    'pick .*pond-add-select.*=nurture', 'call-btn', 'dial-tab.*Text', 'tmpl-chip.*Missed', 'note-box>button.*Send',
    'dial-tab.*Voicemail', 'vm-item>button.*§2', 'dial-tab.*Transfer', 'xfer-row>button', 'dial-tab.*Call',
    ['Call Marcus', 400], 'snav-tab.*REPORTING', '?funnel-row.*Closed', '?funnel-row.*Closed', 'pick .*=Year to date',
    'snav-tab.*LEADS', 'lead-card.*Tanya', 'ld-back', 'lsub-tab.*Lead Ponds'
  ]
};

/* The FollowUpBoss test drive, every section and every form (see ../walk.mjs). */
export const page = '/testdrive-followupboss.html';

const SAVE = (text) => 'modal-actions>button.*\\] ' + text + '$';

export const walks = {
  /* each section in turn, each form sent wrong first and then right */
  all: [
    { wait: 700 },
    '?Skip',
    /* people: lists, filters, columns, selection */
    '?rail.*Hot Lead', '?rail.*Website Leads Pond', 'fub-newlist.*New List', '?rail.*All People', 'fub-newlist.*New List',
    'fub-dd-btn.*Everyone', 'agent-dd.*Dana Ruiz', 'fub-newlist.*New List', '?rail.*Practice answer', '?rail.*All People',
    'pick .*#quickFilterField.*=stage', 'pick .*#quickFilterValue.*=Nurturing', 'filter-chip.*span', '?rail.*Attempted Contact',
    'fub-dd-btn.*Columns', 'colsDD.*checkbox\\]  §2$', 'colsDD.*checkbox\\]  §4$', '?rail.*All People',
    'fub-bulk>button.*Email', '#selectAllChk', 'fub-bulk>button.*Email', 'fub-bulk>button.*Tag', 'fub-bulk>button.*Call',
    'fub-bulk>button.*group', 'fub-bulk>button.*Delete', 'fub-bulk>button.*Export', '#selectAllChk',
    { do: 'fill .*#topSearch', value: 'omar' }, 'agentBtn', 'agentDD.*\\] Everyone', '?rail.*All People', '?rail.*Past Clients', 'pill-btn.*How Smart Lists',
    /* a lead's record */
    'tr.rowlink>td \\[\\] OH Omar', '?arrows>button.*›$', '?arrows>button.*‹$',
    'pick .*fub-stage-select.*Attempted.*=Hot Lead', 'pv-sec-h \\[\\] Financing', 'pv-sec-h \\[\\] Details', 'pv-sec-h \\[\\] Details',
    'fub-tag-add', 'span.rm', 'data-c=email', 'composerSaveBtn', 'fill .*#composerBox', 'composerSaveBtn',
    'data-c=call', 'fill .*#composerBox', 'composerSaveBtn', 'data-t=call', 'data-t=all', 'data-t=note',
    'pv-right.*span.plus \\[\\] \\+$', SAVE('Add Task'), 'fill .*#taskNameInput', 'pick .*#taskDueSel.*=overdue', SAVE('Add Task'),
    'pv-right.*span.plus \\[\\] \\+ §2$', SAVE('Add Appointment'), 'fill .*#apptTitleInput', 'fill .*#apptTimeInput', SAVE('Add Appointment'),
    'Start a plan', 'plan-pick', 'View full plan', 'fub-modal-close',
    'pv-sec-h \\[\\] Activity', 'pv-left.*span.plus', 'fub-back.*All People',
    /* a pond lead: claim, then send back */
    '?rail.*Website Leads Pond', { do: 'fill .*#topSearch', value: 'diego' }, 'tr.rowlink>td \\[\\] DF Diego', 'Claim this lead', 'pick .*Send to Pond.*=__pond__', 'fub-back',
    /* inbox */
    'fub-tabs.*Inbox', '?fub-msg \\[\\] Yesterday', 'btns>button.*Close$', '?data-mt=unread', '?data-mt=all', '?inbox-rail>a \\[\\] Closed', '?btns>button.*Reopen',
    '?inbox-rail>a \\[\\] Inbox$', '?inbox-rail>a \\[\\] Drafts', 'btns>button.*Reply', 'fill .*Reply to', 'fub-thread.*cfoot>button.*Send$', '?profile-link',
    /* tasks */
    'fub-tabs.*Tasks', 'task-row>input|fub-task-row.*input', 'taskTabs.*Overdue|admin-tabs.*Overdue', 'admin-tabs.*Future', 'admin-tabs.*Today',
    'task-row>input|fub-task-row.*input', 'pill-btn.*How Tasks',
    /* calendar */
    'fub-tabs.*Calendar', 'cal-mode.*Month', 'cal-mode.*Day', 'cal-mode.*Week', 'fub-newlist.*Add Appointment', SAVE('Add Appointment'),
    'fill .*#apptTitleInput', 'pick .*#apptDaySel.*§|pick .*#apptDaySel', SAVE('Add Appointment'), 'cal-item',
    /* reporting */
    'fub-tabs.*Reporting',
    /* admin */
    'fub-tabs.*Admin', 'admin-card.*Lead Flow', 'admin-tabs.*Groups', 'admin-tabs.*Teams', 'fub-newlist.*Invite', 'admin-tabs.*Ponds', 'rowlink.*unclaimed',
    'fub-tabs.*Admin', 'admin-tabs.*Action Plans', 'tr.rowlink', 'fub-modal-close', 'fub-newlist.*Action Plan', SAVE('Create Action Plan'),
    'fill .*#planNameInput', 'pick .*data-f-action.*=email', 'fub-dd-btn.*Add Step', 'ap-step-del', 'fub-dd-btn.*Add Step', 'pick .*data-f-action.*=note §2|pick .*data-f-action.*=note',
    'fill .*data-f=days', SAVE('Create Action Plan'),
    'admin-tabs.*Automations', 'fub-toggle', 'td.rowlink', 'fub-modal-close', 'fub-newlist.*Automation', 'auto-card.*Deal Stage', 'auto-card.*Stage Changed',
    'pick .*auto-value-pick.*=Hot Lead|pick .*Choose.*=Hot Lead', 'auto-card.*Add Note', 'fub-dd-btn.*Set', 'fill .*#autoActionValInput', 'fub-dd-btn.*Set', 'fill .*#autoNameInput', SAVE('Save'),
    'admin-tabs.*Email Templates', 'tr.rowlink.*Welcome|tr.rowlink', 'fill .*#tplNameInput', SAVE('Save'), 'fub-newlist.*Email Template', SAVE('Save'), 'fill .*#tplNameInput', SAVE('Save'),
    'admin-tabs.*Stages', 'fub-newlist.*Add Stage', 'fub-newlist.*Add Stage',
    'admin-tabs.*Tags', 'fill .*#tagSearch', 'fub-newlist.*\\+ Tag', { do: 'fill .*#tagSearch', value: 'Buy' }, 'row-actions>button',
    'admin-tabs.*Custom Fields', 'admin-tabs.*Company', 'admin-tabs.*Overview',
    /* notifications and profile */
    'fub-icon-btn.*Notifications', 'fub-notif \\[\\] SO Samuel', 'fub-icon-btn.*Notifications', 'Mark all as read', 'fub-notif.read \\[\\] IC',
    'fub-profile-btn', 'item.*My Settings', SAVE('Save'), 'fub-profile-btn', 'item.*Power-Ups', 'fub-icon-btn.*Chat',
    'fub-tabs.*People', '?Replay tour', '?tour.*Next', '?tour.*Next', '?tour.*Next', '?tour.*Next', '?tour.*Next', '?tour.*Next', '?tour.*Next', '?tour.*Next', '?tour.*(Done|Finish)'
  ]
};

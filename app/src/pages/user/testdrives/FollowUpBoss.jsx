/* ══════════════════════════════════════════════════════════
   FollowUpBoss test drive (was testdrive-followupboss.html): a practice copy
   of the FollowUpBoss CRM (People, Inbox, Tasks, Calendar, Reporting and
   Admin) to click through freely, with a guided tour.

   The plain page kept every section in the page and filled parts of them
   with innerHTML from separate functions, each at its own moment, and
   switched classes in place. Here each of those parts is a component that
   shows the data as it was when its function last ran (a version number per
   part), and the classes switched in place are state. The data lives in one
   object (G), changed by the same functions as before.
   ══════════════════════════════════════════════════════════ */
import { Fragment, memo, useEffect, useReducer, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Page from '../../../components/Page.jsx';
import { CSS } from '../../../lib/css.js';
import { currentUser, logout } from '../../../lib/core.js';
import css from './followupboss.css?raw';
import { AGENTS, avColor, fresh, initials, TASK_TAB_STATES } from './followupboss-data.js';
import { useTour } from './Tour.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');
const H = (html) => ({ dangerouslySetInnerHTML: { __html: html } });
const byId = (list, id) => list.filter((x) => x.id === id)[0];

const PATHS = {
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .3 2 .7 3a2 2 0 0 1-.4 2.1L8 10.3a16 16 0 0 0 6 6l1.5-1.5a2 2 0 0 1 2.1-.4c1 .4 2 .6 3 .7a2 2 0 0 1 1.7 2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  people: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  bank: '<path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  pin: '<path d="M4 5h16v11H8l-4 4z"/>',
  chat: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-4-.9L3 21l1.9-5.5a8.4 8.4 0 0 1-.9-4A8.5 8.5 0 0 1 12.5 3 8.5 8.5 0 0 1 21 11.5z"/>',
  task: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
  play: '<circle cx="12" cy="12" r="10"/><path d="M10 8l6 4-6 4z"/>',
  chart: '<path d="M18 20V10M12 20V4M6 20v-6"/>',
  bolt: '<path d="M13 2 3 14h7l-1 8 11-14h-7z"/>'
};
/* small inline icon set (matches the real app's outline icons) */
const PvIcon = ({ n }) => <svg className="pvic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...H(PATHS[n] || '')} />;
const Chev = ({ className, w = 11 }) => <svg className={className} width={w} height={w} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M6 9l6 6 6-6" /></svg>;
const DdChev = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M6 9l6 6 6-6" /></svg>;

const SMART = [
  ['today', 'today', "Today's Leads", "Today's Leads", 'cntToday'],
  ['stage:Attempted Contact', 'stage', 'Attempted Contact', 'Attempted Contact', 'cntAC'],
  ['stage:Nurturing', 'stage', 'Nurturing', 'Nurturing', 'cntNU'],
  ['stage:Hot Lead', 'stage', 'Hot Lead', 'Hot Lead', 'cntHL'],
  ['stage:Appointment Set', 'stage', 'Appointment Set', 'Appointment Set', 'cntAS'],
  ['pond', 'pond', 'Website Leads Pond', '\u{1F4A7} Website Leads Pond', 'cntPond']
];
const ADMIN_TABS = [['overview', 'Overview'], ['leadflow', 'Lead Flow'], ['groups', 'Groups'], ['teams', 'Teams'], ['ponds', 'Ponds'], ['actionplans', 'Action Plans'], ['automations', 'Automations'], ['templates', 'Email Templates'], ['stages', 'Stages'], ['tags', 'Tags'], ['fields', 'Custom Fields'], ['company', 'Company']];
const NOT_INCLUDED = 'Not included in this basic Test Drive.';
const TRAINING = 'Training only, this does not save anywhere real.';

function newCase() {
  return {
    ...fresh(),
    curFilter: null, curAgent: null, curView: 'people', curLeadId: null, curSearch: '', selected: new Set(), hiddenCols: {},
    rail: new Set(['all']), agentUi: { active: null, label: 'Everyone' }, qf: { field: '', value: '', showValue: false, opts: [], chip: null, empty: true },
    listShown: true, detailOpen: false, inboxFolder: 'inbox', inboxTab: 'all', threadIdx: 0, taskTab: 'today', calMode: 'week',
    adminSub: 'overview', dd: null, modal: { kind: null, arg: null }, modalOpen: false, toast: { made: false, text: '', show: false },
    customLists: [], tagQuery: '', inboxDrawn: false,
    V: { detail: 0, inbox: 0, thread: 0, tasks: 0, cal: 0, report: 0, stages: 0, modal: 0 }
  };
}

/* calendar days start today, so the demo week lines up with the day it is opened */
function calDays() {
  const days = []; const base = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    days.push({ offset: i, label: d.toLocaleDateString('en-US', { weekday: 'short' }), num: d.getDate() });
  }
  return days;
}
function calDayLabel(offset) {
  const d = calDays().filter((x) => x.offset === offset)[0];
  if (!d) return 'Day ' + offset;
  return offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow' : (d.label + ' ' + d.num);
}
function stepWhenLabel(days) { return days === 0 ? 'Immediately' : ('Run ' + days + ' day' + (days === 1 ? '' : 's') + ' after the previous step'); }

export default function FollowUpBossTestDrive() {
  const ref = useRef(null);
  if (!ref.current) ref.current = newCase();
  const G = ref.current;
  const [, bump] = useReducer((x) => x + 1, 0);
  const draw = () => flushSync(bump);
  const tdMe = currentUser();
  const topSearch = useRef(null);
  const act = useRef({});

  /* ── the plain page's functions ── */
  function fubToast(msg) {
    G.toast = { made: true, text: msg, show: true };
    clearTimeout(G.toastT);
    G.toastT = setTimeout(() => { G.toast = { ...G.toast, show: false }; bump(); }, 2600);
    draw();
  }
  function fubVisibleList() {
    let list = G.LEADS;
    const f = G.curFilter;
    if (f && f.type === 'stage') list = list.filter((l) => l.stage === f.value);
    else if (f && f.type === 'source') list = list.filter((l) => l.source === f.value);
    else if (f && f.type === 'pond') list = list.filter((l) => l.pond === f.value);
    else if (f && f.type === 'today') list = list.filter((l) => /hour|minute/.test(l.last));
    if (G.curAgent) list = list.filter((l) => l.agent === G.curAgent);
    if (G.curSearch) list = list.filter((l) => (l.name + ' ' + l.email).toLowerCase().indexOf(G.curSearch) >= 0);
    return list;
  }
  function toggleRowSelect(id, checked) { if (checked) G.selected.add(id); else G.selected.delete(id); draw(); }
  function toggleSelectAll(checked) { fubVisibleList().forEach((l) => (checked ? G.selected.add(l.id) : G.selected.delete(l.id))); draw(); }
  function fubBulkAction(kind) {
    if (G.selected.size === 0) { fubToast('Select people first.'); return; }
    const ids = Array.from(G.selected);
    const names = ids.map((id) => byId(G.LEADS, id)).filter(Boolean).map((l) => l.name);
    if (kind === 'tag') {
      const tag = window.prompt('Add a tag to ' + ids.length + ' selected people:');
      if (!tag) return;
      ids.forEach((id) => { const l = byId(G.LEADS, id); if (l && l.tags.indexOf(tag) === -1) l.tags.push(tag); });
      fubToast('Added "' + tag + '" to ' + ids.length + ' people. Training only, this does not save anywhere real.');
      return;
    }
    if (kind === 'email') fubToast('Would open a bulk email to: ' + names.slice(0, 3).join(', ') + (names.length > 3 ? ' +' + (names.length - 3) + ' more' : '') + '. Training only.');
    else if (kind === 'call') fubToast('Would start a call session with ' + ids.length + ' selected people. Training only.');
    else if (kind === 'group') fubToast('Would add ' + ids.length + ' people to a group or pond. Training only.');
    else if (kind === 'delete') fubToast('Deleting people is not included in this basic Test Drive.');
    else if (kind === 'export') fubToast(NOT_INCLUDED);
  }
  const qfReset = () => { G.qf = { ...G.qf, field: '', showValue: false, chip: null, empty: true }; };
  function fubFilter(key, type, value) {
    G.curFilter = { type, value }; G.rail = new Set([key]);
    qfReset();
    fubShowList(false);
  }
  function fubSearchGo() {
    G.curSearch = (topSearch.current.value || '').trim().toLowerCase();
    showView('people');
    fubShowList(false);
  }
  function fubLocked(name) { fubToast('"' + name + '" is a locked Smart List in the real account, restricted lists like this aren\'t included in this basic Test Drive.'); }
  function fubAgentFilter(i, agent) { G.curAgent = agent; G.agentUi = { active: i, label: agent || 'Everyone' }; G.dd = null; draw(); }
  function fubQuickFilterFieldChange(field) {
    if (!field) { G.qf = { ...G.qf, field, showValue: false }; draw(); return; }
    let opts = [];
    if (field === 'stage') opts = Array.from(new Set(G.LEADS.map((l) => l.stage)));
    if (field === 'source') opts = Array.from(new Set(G.LEADS.map((l) => l.source)));
    G.qf = { ...G.qf, field, opts, value: '', showValue: true };
    draw();
  }
  function fubQuickFilterApply(val) {
    const field = G.qf.field;
    G.qf = { ...G.qf, value: val };
    if (!field || !val) { draw(); return; }
    G.curFilter = { type: field, value: val }; G.rail = new Set();
    G.qf = { ...G.qf, chip: (field === 'stage' ? 'Stage' : 'Source') + ': ' + val, empty: false };
    draw();
  }
  /* as before, All People is marked again without unmarking anything */
  function fubQuickFilterClear() { G.curFilter = null; qfReset(); G.rail.add('all'); draw(); }
  function toggleDD(e, which) { e.stopPropagation(); G.dd = G.dd === which ? null : which; draw(); }
  function toggleCol(name, checked) { G.hiddenCols[name] = !checked; draw(); }
  function fubShowList(resetFilter) {
    G.listShown = true; G.detailOpen = false;
    if (resetFilter) {
      G.curFilter = null; G.curAgent = null; G.curSearch = ''; G.selected.clear();
      topSearch.current.value = '';
      G.rail = new Set(['all']); qfReset();
      G.agentUi = { active: null, label: 'Everyone' };
    }
    draw();
  }
  function fubOpen(id) {
    const list = fubVisibleList();
    G.curLeadId = id;
    const l = byId(G.LEADS, id); if (!l) return;
    const idx = list.findIndex((x) => x.id === id);
    G.pager = { idx, total: list.length, prev: idx > 0 ? list[idx - 1].id : id, next: idx < list.length - 1 ? list[idx + 1].id : id };
    G.listShown = false; G.detailOpen = true; G.V.detail++;
    draw();
  }
  function fubChangeStage(id, newStage) {
    const l = byId(G.LEADS, id); if (!l) return;
    l.stage = newStage;
    fubToast('Moved ' + l.name + ' to "' + newStage + '". Training only, this does not save anywhere real.');
  }
  function claimLead(id) {
    const l = byId(G.LEADS, id); if (!l) return;
    const me = tdMe ? tdMe.name : 'You';
    l.agent = me; l.pond = '';
    fubOpen(id);
    fubToast('Claimed ' + l.name + ' for ' + me + '. Training only, this does not save anywhere real.');
  }
  function fubReassign(id, val) {
    const l = byId(G.LEADS, id); if (!l) return;
    if (val === '__pond__') {
      l.agent = null; l.pond = 'Website Leads Pond';
      fubToast('Sent ' + l.name + ' back to the Website Leads Pond. Training only, this does not save anywhere real.');
    } else {
      l.agent = val; l.pond = '';
      fubToast('Reassigned ' + l.name + ' to ' + val + '. Training only, this does not save anywhere real.');
    }
    fubOpen(id);
  }
  function fubRemoveTag(l, tag) { l.tags = l.tags.filter((t) => t !== tag); draw(); }
  function fubAddTagPrompt(l) {
    const tag = window.prompt('Add a tag to ' + l.name + ':');
    if (!tag) return;
    if (l.tags.indexOf(tag) === -1) l.tags.push(tag);
    draw();
  }
  function assignPlan(leadId, planId) {
    const l = byId(G.LEADS, leadId), p = byId(G.ACTION_PLANS, planId);
    if (!l || !p) return;
    l.plan = planId;
    closeFubModal();
    fubOpen(leadId);
    fubToast('Started "' + p.name + '" for ' + l.name + '. Training only, this does not run anywhere real.');
  }
  function createTask(leadId, name, targetId, state) {
    if (!name) { fubToast('Give the task a name first.'); return; }
    const l = byId(G.LEADS, leadId || targetId);
    const dueLabel = state === 'due' ? 'Today' : state === 'overdue' ? 'Yesterday' : 'Next week';
    G.TASKS.push({ who: l ? l.name : 'Unassigned', what: name, due: dueLabel, state });
    fubTasks();
    if (G.curLeadId) fubOpen(G.curLeadId);
    closeFubModal();
    fubToast('Task added. Training only, this does not save anywhere real.');
  }
  function createAppt(leadId, title, targetId, dayOffset, time) {
    if (!title) { fubToast('Give the appointment a title first.'); return; }
    const id = Math.max(0, G.APPOINTMENTS.reduce((m, a) => Math.max(m, a.id), 0)) + 1;
    G.APPOINTMENTS.push({ id, leadId: leadId || targetId, title, dayOffset, time });
    if (G.curView === 'calendar') G.V.cal++;
    if (G.curLeadId) fubOpen(G.curLeadId);
    closeFubModal();
    fubToast('Appointment added. Training only, this does not save anywhere real.');
  }

  /* inbox */
  function fubInboxThreads() {
    let list = G.THREADS.filter((t) => (G.inboxFolder === 'closed' ? t.closed : !t.closed));
    if (G.inboxTab === 'unread') list = list.filter((t) => t.unread);
    return list;
  }
  function fubInbox() {
    G.inboxDrawn = true; G.V.inbox++;
    const list = fubInboxThreads();
    G.inboxList = list.map((t) => ({ ...t }));
    if (list.length) fubThread(Math.min(G.threadIdx, list.length - 1));
    else { G.thread = null; draw(); }
  }
  function fubThread(i) {
    G.threadIdx = i;
    const t = fubInboxThreads()[i]; if (!t) return;
    t.unread = false;
    G.thread = t; G.V.thread++;
    draw();
  }
  function fubCloseThread(t) {
    t.closed = !t.closed;
    G.threadIdx = 0;
    fubInbox();
    fubToast(t.closed ? 'Conversation closed. Find it under the Closed folder.' : 'Conversation reopened.');
  }
  function fubInboxFolder(folder) { G.inboxFolder = folder; G.threadIdx = 0; fubInbox(); }
  function fubInboxTab(tab) { G.inboxTab = tab; G.threadIdx = 0; fubInbox(); }

  /* tasks */
  function fubTasks(tab) { G.taskTab = tab || G.taskTab; G.V.tasks++; draw(); }
  function toggleTaskDone(t) {
    if (t.state === 'done') t.state = t._prevState || 'due';
    else { t._prevState = t.state; t.state = 'done'; }
    fubTasks();
    fubToast((t.state === 'done' ? 'Marked done: ' : 'Reopened: ') + t.what + '. Training only.');
  }

  /* admin */
  function toggleAuto(a) { a.enabled = !a.enabled; fubToast(a.name + ' turned ' + (a.enabled ? 'on' : 'off') + '. Training only.'); }
  function fubAddStage() {
    const name = window.prompt('Name for the new stage:');
    if (!name) return;
    if (G.ALL_STAGES.indexOf(name) >= 0) { fubToast('That stage already exists.'); return; }
    G.ALL_STAGES.push(name);
    G.STAGE_COLOR[name] = ['#f1f2f4', '#68727c'];
    G.V.stages++;
    fubToast('Stage "' + name + '" added. It now shows up in every lead\'s Stage dropdown. Training only.');
  }
  function fubAddTagAdmin() {
    const name = window.prompt('Name for the new tag:');
    if (!name) return;
    if (G.TAGS.some((t) => t.name.toLowerCase() === name.toLowerCase())) { fubToast('That tag already exists.'); return; }
    G.TAGS.push({ name, used: 0 });
    fubToast('Tag "' + name + '" created. Training only, this does not save anywhere real.');
  }
  function saveSmartList() {
    if (!G.curFilter && !G.curAgent && !G.curSearch) {
      fubToast('Filter the list first (a stage, source, agent or search), then press + New List to save it as a Smart List.');
      return;
    }
    const name = window.prompt('Name for your new Smart List:');
    if (!name) return;
    /* the custom lists are drawn again, so none of them stays marked */
    G.rail.forEach((k) => { if (k.indexOf('custom:') === 0) G.rail.delete(k); });
    G.customLists.push({ name, filter: G.curFilter ? { ...G.curFilter } : null, agent: G.curAgent, search: G.curSearch, count: fubVisibleList().length });
    fubToast('Smart List "' + name + '" saved to the sidebar. Training only, this does not save anywhere real.');
  }
  function applyCustomList(i) {
    const c = G.customLists[i]; if (!c) return;
    G.curFilter = c.filter ? { ...c.filter } : null;
    G.curAgent = c.agent; G.curSearch = c.search;
    G.rail = new Set(['custom:' + i]);
    fubShowList(false);
  }
  function fubGoToPond(pondName) {
    showView('people');
    G.curFilter = { type: 'pond', value: pondName };
    G.curAgent = null;
    G.rail = new Set(['pond']);
    fubShowList(false);
  }
  function calSetMode(mode) { G.calMode = mode; G.V.cal++; draw(); }
  function fubOpenFromCalendar(leadId) { showView('people'); fubShowList(true); fubOpen(leadId); }
  function markAllRead() { G.NOTIFS.forEach((n) => { n.unread = false; }); draw(); }
  function openFromNotif(i) {
    G.NOTIFS[i].unread = false;
    G.dd = null;
    showView('people');
    fubShowList(true);
    fubOpen(G.NOTIFS[i].leadId);
  }
  function openFubModal(kind, arg) { G.modal = { kind, arg }; G.V.modal++; G.modalOpen = true; draw(); }
  function closeFubModal() { G.modalOpen = false; draw(); }
  function showView(view) {
    G.curView = view;
    if (view === 'inbox') fubInbox();
    if (view === 'tasks') fubTasks();
    if (view === 'calendar') G.V.cal++;
    if (view === 'reporting') G.V.report++;
    draw();
  }
  function adminGo(sub) { showView('admin'); G.adminSub = sub; draw(); }

  const A = act.current;
  Object.assign(A, {
    G, tdMe, fubToast, fubVisibleList, toggleRowSelect, toggleSelectAll, fubOpen, fubChangeStage, claimLead, fubReassign, fubRemoveTag, fubAddTagPrompt,
    assignPlan, createTask, createAppt, fubThread, fubCloseThread, fubOpenFromCalendar, toggleTaskDone, toggleAuto, fubGoToPond, openFubModal, closeFubModal,
    showView, fubShowList, draw
  });

  /* clicks outside a dropdown close it; Escape closes the pop-up and the dropdowns */
  useEffect(() => {
    const onClick = (e) => { if (!e.target.closest('.fub-dd-wrap') && G.dd) { G.dd = null; bump(); } };
    const onKey = (e) => { if (e.key === 'Escape') { G.modalOpen = false; G.dd = null; bump(); } };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); clearTimeout(G.toastT); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  const tour = useTour({
    key: 'sc_tour_fub_v2',
    steps: [
      { title: 'Welcome to the FollowUpBoss Test Drive', text: 'This is a practice copy of the CRM your team works leads in. The tour points out where everything lives, takes about a minute, and you can skip it at any time.', target: null },
      { title: 'The top bar', text: 'The FollowUpBoss logo takes you home. To its right sit the six sections you will live in all day, then search, notifications, and your profile.', target: '.fub-topbar', before: () => { A.showView('people'); A.fubShowList(false); } },
      { title: 'The six sections', text: 'People holds every lead. Inbox is your conversations. Tasks is what you owe leads today. Calendar has showings and appointments. Reporting is the numbers. Admin is the setup behind all of it.', target: '.fub-tabs' },
      { title: 'Smart Lists', text: 'The left rail slices your database automatically. Today’s Leads, Attempted Contact, Hot Leads: each one is a saved filter with a live count, so you always know what needs attention.', target: '.fub-rail', before: () => A.showView('people') },
      { title: 'The People list', text: 'Every lead with their stage, source, and last activity. Click any row to open the full lead record with the timeline, notes, and the actions you can take.', target: '#peopleList', before: () => A.showView('people') },
      { title: 'Inbox', text: 'Calls, texts, and emails with a lead, threaded in one place. Nothing here sends for real, so practice replying freely.', target: '#view-inbox', before: () => A.showView('inbox') },
      { title: 'Tasks', text: 'Follow ups you or an action plan created, so nothing falls through the cracks. Work the list top to bottom and check items off as you go.', target: '#view-tasks', before: () => A.showView('tasks') },
      { title: 'Admin', text: 'Where lead flow, stages, action plans, templates, ponds, and teams get configured. Worth understanding early: most of what feels automatic in the CRM is set up here.', target: '#adminTabs', before: () => A.showView('admin') },
      { title: 'You are ready to practice', text: 'Explore in any order. A good first pass: open a lead from People, reply to a thread in Inbox, then clear a task. Replay this tour any time from the bar at the top.', target: null, before: () => { A.showView('people'); A.fubShowList(false); } }
    ]
  });
  /* shown once per browser, a moment after the page is drawn */
  useEffect(() => {
    if (tour.seen()) return undefined;
    const t = setTimeout(() => tour.start(), 450);
    return () => clearTimeout(t);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  /* the Teams table was drawn once, when the page opened */
  if (!G.teamSnap) {
    const meName = tdMe ? tdMe.name : 'You';
    G.teamSnap = [{ name: 'Paula Aragone', role: 'Owner', status: 'Active' }, { name: 'Dana Ruiz', role: 'Agent', status: 'Active' }, { name: meName, role: 'Lead Manager (Test Drive)', status: 'Active' }]
      .map((u) => ({ ...u, count: G.LEADS.filter((l) => l.agent === u.name).length }));
  }

  const L = G.LEADS;
  const unreadCt = G.THREADS.filter((t) => t.unread && !t.closed).length;
  const view = G.curView;
  const list = fubVisibleList();
  const f = G.curFilter;
  let label = '';
  if (f && f.type === 'stage') label = ' · ' + f.value;
  else if (f && f.type === 'source') label = ' · Source: ' + f.value;
  else if (f && f.type === 'pond') label = ' · ' + f.value;
  else if (f && f.type === 'today') label = " · Today's Leads";
  if (G.curAgent) label += ' · ' + G.curAgent;
  if (G.curSearch) label += ' · Search: "' + G.curSearch + '"';
  const n = G.selected.size;
  const listSub = n > 0 ? 'Selected ' + n + ' ' + (n === 1 ? 'person' : 'people') + ' — Select all ' + list.length : 'Showing ' + list.length + ' ' + (list.length === 1 ? 'person' : 'people') + label;
  const hc = (c) => cx('col-' + c, G.hiddenCols[c] && 'col-hide');
  const counts = {
    cntAll: L.length, cntToday: L.filter((l) => /hour|minute/.test(l.last)).length, cntAC: L.filter((l) => l.stage === 'Attempted Contact').length,
    cntNU: L.filter((l) => l.stage === 'Nurturing').length, cntHL: L.filter((l) => l.stage === 'Hot Lead').length, cntAS: L.filter((l) => l.stage === 'Appointment Set').length,
    cntCL: L.filter((l) => l.stage === 'Closed').length, cntPond: L.filter((l) => l.pond === 'Website Leads Pond').length
  };
  const tagQ = G.tagQuery.toLowerCase();
  const tagList = G.TAGS.filter((t) => t.name.toLowerCase().indexOf(tagQ) >= 0);

  return (
    <Page title="Test Drive: FollowUpBoss · SkillCloud Academy" css={[CSS.topbar, CSS.styles, CSS.tour]} bodyClass="h-body td-fullscreen">
      <style>{css}</style>
      <header className="scbar">
        <a className="scbar-back" href="index.html#test-drive-open" onClick={() => tour.reset()}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9.5 3.5 5 8l4.5 4.5" /></svg><span>Test Drive</span></a>
        <span className="scbar-id"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" /></svg><span className="scbar-name">SkillCloud</span></span>
        <span className="scbar-sep">/</span>
        <span className="scbar-ctx">FollowUpBoss<em>Test drive</em></span>
        <div className="scbar-right">
          <button type="button" className="scbar-act" onClick={() => tour.start()}>&#9654; Replay tour</button>
          <span className="scbar-safe"><i></i>Practice sandbox<span>&middot; nothing is saved</span></span>
        </div>
      </header>

      <div className="fub" id="fubApp">
        <div className="fub-topbar">
          <div className="fmark"><img src="assets/img/logo-fub.svg" alt="FollowUpBoss" /></div>
          <div className="fub-tabs">
            {[['people', 'People'], ['inbox', 'Inbox'], ['tasks', 'Tasks'], ['calendar', 'Calendar'], ['reporting', 'Reporting'], ['admin', 'Admin']].map(([v, lb]) => (
              <span key={v} className={view === v ? 'active' : ''} data-view={v} onClick={() => { showView(v); if (v === 'people') fubShowList(false); }}>
                {v === 'inbox' ? <>{'Inbox '}<span className="ct" style={unreadCt ? undefined : { display: 'none' }}>{unreadCt}</span></> : lb}
              </span>))}
          </div>
          <div className="fub-search"><input type="text" id="topSearch" ref={topSearch} placeholder="Search" onKeyDown={(e) => { if (e.key === 'Enter') fubSearchGo(); }} /></div>
          <div className="fub-topbar-right">
            <button type="button" className="fub-icon-btn" onClick={() => fubToast(NOT_INCLUDED)} aria-label="Email"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg></button>
            <button type="button" className="fub-icon-btn" onClick={() => fubToast(NOT_INCLUDED)} aria-label="Calling"><svg viewBox="0 0 24 24" {...H(PATHS.phone)} /></button>
            <button type="button" className="fub-icon-btn" onClick={() => fubToast(NOT_INCLUDED)} aria-label="Chat"><svg viewBox="0 0 24 24" {...H(PATHS.chat)} /></button>
            <div className="fub-dd-wrap">
              <button type="button" className="fub-icon-btn" onClick={(e) => toggleDD(e, 'notif')} aria-label="Notifications">
                <svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>
                <span className={cx('fub-badge-dot', !G.NOTIFS.some((x) => x.unread) && 'hide')} id="notifDot"></span>
              </button>
              <div className={cx('fub-dropdown', G.dd === 'notif' && 'open')} id="notifDropdown">
                <div className="fub-dd-head"><span>Notifications</span><a onClick={markAllRead}>Mark all as read</a></div>
                <div className="fub-notif-list" id="notifList">
                  {G.NOTIFS.map((x, i) => (
                    <div key={i} className={cx('fub-notif', !x.unread && 'read')} onClick={() => openFromNotif(i)}>
                      <span className="av" style={{ background: avColor(x.leadId) }}>{initials(x.who)}</span>
                      <div className="body"><div className="top"><b>{x.who}</b><span>{x.ts}</span></div>
                        <div className="ttl">{x.type + ' · ' + x.detail}</div><div className="prev">{x.preview}</div></div>
                      <span className="dot"></span></div>))}
                </div>
              </div>
            </div>
            <div className="fub-dd-wrap">
              <div className="fub-profile-btn" onClick={(e) => toggleDD(e, 'profile')}>
                <span className="fub-avatar" id="fubAvatarInitials">{tdMe ? (tdMe.avatar || tdMe.name.charAt(0)).toUpperCase() : 'PA'}</span>
                <svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
              </div>
              <div className={cx('fub-dropdown fub-profile-menu', G.dd === 'profile' && 'open')} id="profileDropdown">
                <div className="item" onClick={() => { G.dd = null; openFubModal('settings'); }}><span className="ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg></span>My Settings</div>
                <div className="item" onClick={() => fubToast(NOT_INCLUDED)}><span className="ic"><svg viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="2" /><path d="M12 18h.01" /></svg></span>My Devices</div>
                <div className="item" onClick={() => fubToast(NOT_INCLUDED)}><span className="ic"><svg viewBox="0 0 24 24"><path d="M13 2 3 14h7l-1 8 11-14h-7z" /></svg></span>Power-Ups</div>
                <div className="item" onClick={() => fubToast(NOT_INCLUDED)}><span className="ic"><svg viewBox="0 0 24 24"><path d="M3 11l18-7-7 18-2-8-8-3z" /></svg></span>Product Changes</div>
                <div className="item" onClick={() => fubToast(NOT_INCLUDED)}><span className="ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg></span>System Status</div>
                <div className="divider"></div>
                <div className="item logout-btn" onClick={(e) => { e.preventDefault(); const go = () => { window.location.href = '/login.html'; }; logout().then(go, go); }}><span className="ic"><svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" /></svg></span>Log Out</div>
              </div>
            </div>
          </div>
        </div>

        <div className="fub-body">
          {/* ================= PEOPLE VIEW ================= */}
          <div id="view-people" style={{ display: view === 'people' ? 'flex' : 'none' }}>
            <div className="fub-rail" style={G.detailOpen ? { display: 'none' } : undefined}>
              <div className="rail-title">People</div>
              <a className={G.rail.has('all') ? 'active' : undefined} onClick={() => fubShowList(true)}><span className="lbl">All People</span><span className="n" id="cntAll">{counts.cntAll}</span></a>
              <div className="divider"></div>
              <div className="rail-h">Smart Lists</div>
              {SMART.map(([key, type, value, lb, cid]) => <a key={key} className={G.rail.has(key) ? 'active' : undefined} onClick={() => fubFilter(key, type, value)}><span className="lbl">{lb}</span><span className="n" id={cid}>{counts[cid]}</span></a>)}
              <span id="customLists">{G.customLists.map((c, i) => <a key={i} className={G.rail.has('custom:' + i) ? 'active' : undefined} onClick={() => applyCustomList(i)}><span className="lbl">{'☆ ' + c.name}</span><span className="n">{c.count}</span></a>)}</span>
              <a onClick={() => fubLocked('Past Clients')}><span className="lbl"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="10" width="16" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>Past Clients</span><span className="n" id="cntCL">{counts.cntCL}</span></a>
              <a onClick={() => fubLocked('Active Clients')}><span className="lbl"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="10" width="16" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>Active Clients</span><span className="n">0</span></a>
            </div>

            <div className="fub-main">
              <div id="peopleList" style={G.listShown ? undefined : { display: 'none' }}>
                <div className="fub-listhead">
                  <div>
                    <h2>All People</h2>
                    <div className="sub" id="listSub">{listSub}</div>
                  </div>
                  <button className="fub-newlist" onClick={saveSmartList}>+ New List</button>
                </div>

                <div className="fub-toolbar">
                  <div className="fub-bulk">
                    <button type="button" onClick={() => fubBulkAction('email')} aria-label="Email"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg></button>
                    <button type="button" onClick={() => fubBulkAction('call')} aria-label="Call"><svg viewBox="0 0 24 24" {...H(PATHS.phone)} /></button>
                    <button type="button" onClick={() => fubBulkAction('group')} aria-label="Add to group"><svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M20 8v6M23 11h-6" /></svg></button>
                    <button type="button" onClick={() => fubBulkAction('tag')} aria-label="Tag"><svg viewBox="0 0 24 24"><path d="M20.6 12.6 12 21.2a2 2 0 0 1-2.8 0L2 14V4a2 2 0 0 1 2-2h10z" /><circle cx="7.5" cy="8.5" r="1.5" /></svg></button>
                    <button type="button" onClick={() => fubBulkAction('delete')} aria-label="Delete"><svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6" /></svg></button>
                    <button type="button" onClick={() => fubBulkAction('export')} aria-label="Export"><svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="M7 10l5 5 5-5M12 15V3" /></svg></button>
                  </div>
                  <span className="fub-pill-btn" onClick={() => fubToast("Smart Lists are saved searches, like Today's Leads or Hot Lead, that update automatically.")}>How Smart Lists work</span>
                  <span className="fub-spacer"></span>
                  <div className="fub-dd-wrap">
                    <button type="button" className="fub-dd-btn" onClick={(e) => toggleDD(e, 'cols')}>Columns <DdChev /></button>
                    <div className={cx('fub-cols-dd', G.dd === 'cols' && 'open')} id="colsDD">
                      <label><input type="checkbox" defaultChecked disabled /> Name</label>
                      {[['pond', 'Pond'], ['source', 'Source'], ['lasttext', 'Last Text'], ['visits', 'Visits']].map(([c, lb]) => <label key={c}><input type="checkbox" defaultChecked onChange={(e) => toggleCol(c, e.target.checked)} />{' ' + lb}</label>)}
                    </div>
                  </div>
                  <div className="fub-dd-wrap">
                    <button type="button" className="fub-dd-btn" onClick={(e) => toggleDD(e, 'agent')} id="agentBtn">{G.agentUi.label + ' '}<DdChev /></button>
                    <div className={cx('fub-agent-dd', G.dd === 'agent' && 'open')} id="agentDD">
                      {[null, 'Paula Aragone', 'Dana Ruiz'].map((a, i) => <a key={i} className={(G.agentUi.active == null ? 0 : G.agentUi.active) === i ? 'active' : ''} onClick={() => fubAgentFilter(i, a)}>{a || 'Everyone'}</a>)}
                    </div>
                  </div>
                  <button type="button" className="fub-dd-btn" onClick={() => fubToast('Filters let you narrow the list, try the panel on the right.')}>Filters</button>
                </div>

                <div className="fub-list-row">
                  <div className="fub-table-wrap">
                    <table className="fub-tbl" id="peopleTable">
                      <thead><tr>
                        <th style={{ width: 34 }}><input type="checkbox" id="selectAllChk" checked={list.length > 0 && list.every((l) => G.selected.has(l.id))} onChange={(e) => toggleSelectAll(e.target.checked)} /></th>
                        <th>Name</th><th>Stage</th><th>Agent</th><th className={hc('pond')}>Pond</th><th className={hc('source')}>Source</th>
                        <th>Last Email</th><th className={hc('lasttext')}>Last Text</th><th>Last Visit</th><th className={hc('visits')}>Visits</th>
                      </tr></thead>
                      <tbody id="peopleRows">
                        {list.map((l) => {
                          const sc = G.STAGE_COLOR[l.stage] || ['#eef2f6', '#5b6b7e'];
                          const sel = G.selected.has(l.id);
                          const open = () => fubOpen(l.id);
                          return (
                            <tr key={l.id} className={cx('rowlink', sel && 'rowsel')}><td onClick={(e) => e.stopPropagation()}><input type="checkbox" checked={sel} onChange={(e) => toggleRowSelect(l.id, e.target.checked)} /></td>
                              <td onClick={open}><div className="lead-name"><span className="av" style={{ background: avColor(l.id) }}>{initials(l.name)}</span><span className="who"><b>{l.name}</b><span>{l.email}</span></span></div></td>
                              <td onClick={open}><span className="stage-pill" style={{ background: sc[0], color: sc[1] }}>{l.stage}</span></td>
                              <td onClick={open}>{l.agent ? l.agent : <span style={{ color: 'var(--fmuted)', fontStyle: 'italic' }}>Unassigned</span>}</td>
                              <td className={hc('pond')} onClick={open}>{l.pond || ''}</td>
                              <td className={hc('source')} onClick={open}>{l.source}</td>
                              <td onClick={open}>{l.plan ? <span style={{ color: 'var(--fmuted)' }}>&mdash;</span> : null}</td>
                              <td className={hc('lasttext')} onClick={open}></td>
                              <td onClick={open}>{l.last}</td>
                              <td className={hc('visits')} onClick={open}>{1 + (l.id % 3)}</td></tr>);
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className="fub-filter-panel">
                    <div className="ttl">Filters</div>
                    <select id="quickFilterField" value={G.qf.field} onChange={(e) => fubQuickFilterFieldChange(e.target.value)}>
                      <option value="">Add a filter&hellip;</option>
                      <option value="stage">Stage</option>
                      <option value="source">Source</option>
                    </select>
                    <select id="quickFilterValue" style={{ display: G.qf.showValue ? 'block' : 'none' }} value={G.qf.value} onChange={(e) => fubQuickFilterApply(e.target.value)}>
                      {G.qf.opts.length || G.qf.showValue ? <option value="">Choose a value&hellip;</option> : null}
                      {G.qf.opts.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                    <div id="quickFilterChip">{G.qf.chip ? <div className="fub-filter-chip">{G.qf.chip}<span className="x" onClick={fubQuickFilterClear}>&times;</span></div> : null}</div>
                    <div className="fub-filter-empty" id="quickFilterEmpty" style={G.qf.empty ? undefined : { display: 'none' }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 5h16l-6 8v6l-4-2v-4z" /></svg>
                      <div>No filters added yet</div>
                    </div>
                  </div>
                </div>
              </div>

              <div id="personDetailWrap" className={cx('fub-detail', G.detailOpen && 'active')}>
                {G.V.detail ? <PersonDetail key={G.V.detail} A={A} l={byId(L, G.curLeadId)} pager={G.pager} /> : null}
              </div>
            </div>
          </div>

          {/* ================= INBOX VIEW ================= */}
          <div className={cx('fub-inbox', view === 'inbox' && 'active')} id="view-inbox">
            <div className="fub-inbox-rail">
              <div className="rail-title" style={{ padding: '2px 18px 10px', fontWeight: 800, fontSize: 14 }}>My Inbox <span style={{ color: 'var(--fmuted)', fontWeight: 700, fontSize: 12 }} id="inboxCount">{'(' + unreadCt + ')'}</span></div>
              <a className={G.inboxFolder === 'inbox' ? 'active' : ''} onClick={() => fubInboxFolder('inbox')}>Inbox</a>
              <a onClick={() => fubToast(NOT_INCLUDED)}>Assigned</a>
              <a onClick={() => fubToast(NOT_INCLUDED)}>Drafts</a>
              <a onClick={() => fubToast(NOT_INCLUDED)}>Sent</a>
              <a className={G.inboxFolder === 'closed' ? 'active' : ''} onClick={() => fubInboxFolder('closed')}>Closed</a>
            </div>
            <div className="fub-msgcol">
              <div className="fub-msg-tabs">
                <span className={G.inboxTab === 'all' ? 'active' : ''} data-mt="all" onClick={() => fubInboxTab('all')}>All</span>
                <span className={G.inboxTab === 'unread' ? 'active' : ''} data-mt="unread" onClick={() => fubInboxTab('unread')}>Unread</span>
              </div>
              <div className="fub-msglist" id="msgList">
                {!G.inboxDrawn ? null : G.inboxList.length ? G.inboxList.map((t, i) => (
                  <div key={i} className={cx('fub-msg', i === G.threadIdx && 'active')} onClick={() => fubThread(i)}>
                    <span className="ts">{t.ts}</span><b>{t.name}{t.unread ? <>{' '}<span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: 'var(--fblue-d)', verticalAlign: 2 }}></span></> : null}</b>
                    <div className="prev">{t.subj + ' — ' + t.prev}</div></div>))
                  : <div className="fub-empty" style={{ margin: 16 }}>No conversations here.</div>}
              </div>
            </div>
            <div className="fub-thread" id="msgThread">{G.thread ? <Thread key={G.V.thread} A={A} t={G.thread} /> : null}</div>
            <div className="fub-inbox-contact" id="inboxContact">{G.thread ? <InboxContact A={A} t={G.thread} /> : null}</div>
          </div>

          {/* ================= TASKS VIEW ================= */}
          <Tasks A={A} v={G.V.tasks} active={view === 'tasks'} />

          {/* ================= CALENDAR VIEW ================= */}
          <div className={cx('fub-calendar', view === 'calendar' && 'active')} id="view-calendar">
            <Calendar A={A} v={G.V.cal} mode={G.calMode} setMode={calSetMode} />
          </div>

          {/* ================= REPORTING VIEW ================= */}
          <div className={cx('fub-reporting', view === 'reporting' && 'active')} id="view-reporting">
            <div className="fub-listhead">
              <div><h2>Reporting</h2><div className="sub">A snapshot of the numbers a Lead Manager watches every day</div></div>
            </div>
            <div id="reportBody">{G.V.report ? <Reporting key={G.V.report} A={A} /> : null}</div>
          </div>

          {/* ================= ADMIN VIEW ================= */}
          <div className={cx('fub-admin', view === 'admin' && 'active')} id="view-admin">
            <div className="fub-admin-tabs" id="adminTabs">
              {ADMIN_TABS.map(([s, lb]) => <span key={s} className={G.adminSub === s ? 'active' : ''} data-sub={s} onClick={() => adminGo(s)}>{lb}</span>)}
            </div>
            <AdminOverview active={G.adminSub === 'overview'} go={adminGo} />

            {/* ACTION PLANS */}
            <div className={cx('fub-admin-panel', G.adminSub === 'actionplans' && 'active')} id="admin-actionplans">
              <div className="fub-admin-head"><div><h3>Action Plans</h3><p>Automated sequences of emails, texts, and tasks sent to a lead over time.</p></div>
                <button type="button" className="fub-newlist" onClick={() => openFubModal('createPlan')}>+ New Action Plan</button>
              </div>
              <table className="fub-admin-tbl">
                <thead><tr><th>Name</th><th>Category</th><th>Steps</th></tr></thead>
                <tbody id="planRows">{G.ACTION_PLANS.map((p) => <tr key={p.id} className="rowlink" onClick={() => openFubModal('plan', p.id)}><td><b>{p.name}</b></td><td>{p.category}</td><td>{p.steps.length}</td></tr>)}</tbody>
              </table>
            </div>

            {/* AUTOMATIONS */}
            <div className={cx('fub-admin-panel', G.adminSub === 'automations' && 'active')} id="admin-automations">
              <div className="fub-admin-head"><div><h3>Automations</h3><p>Rules that start an action plan or update a lead automatically when something happens.</p></div>
                <button type="button" className="fub-newlist" onClick={() => openFubModal('createAuto')}>+ New Automation</button>
              </div>
              <table className="fub-admin-tbl">
                <thead><tr><th>Name</th><th>Trigger &rarr; Action</th><th>Times Run</th><th>Enabled</th></tr></thead>
                <tbody id="autoRows">{G.AUTOMATIONS.map((a) => (
                  <tr key={a.id}><td className="rowlink" onClick={() => openFubModal('auto', a.id)} style={{ cursor: 'pointer', color: 'var(--fblue-d)', fontWeight: 700 }}>{a.name}</td>
                    <td>{a.triggerType}{a.triggerVal ? <>{' '}<b>{a.triggerVal}</b></> : null}{' → ' + a.actionType + ' '}<b>{a.actionVal}</b></td>
                    <td>{a.timesRun}</td>
                    <td><button type="button" className={cx('fub-toggle', a.enabled && 'on')} id={'autoToggle' + a.id} onClick={() => toggleAuto(a)}><i></i></button></td></tr>))}
                </tbody>
              </table>
            </div>

            {/* EMAIL TEMPLATES */}
            <div className={cx('fub-admin-panel', G.adminSub === 'templates' && 'active')} id="admin-templates">
              <div className="fub-admin-head"><div><h3>Email Templates</h3><p>Pre-written emails your team can send with one click or use inside an action plan.</p></div>
                <button type="button" className="fub-newlist" onClick={() => openFubModal('template', null)}>+ Email Template</button>
              </div>
              <table className="fub-admin-tbl">
                <thead><tr><th>Template</th><th>Used In</th></tr></thead>
                <tbody id="templateRows">{G.TEMPLATES.map((t) => (
                  <tr key={t.id} className="rowlink" onClick={() => openFubModal('template', t.id)}><td><b>{t.name}</b><div className="small muted">{t.subject}</div></td>
                    <td>{t.usedIn + ' action plan' + (t.usedIn === 1 ? '' : 's')}</td></tr>))}
                </tbody>
              </table>
            </div>

            {/* STAGES */}
            <div className={cx('fub-admin-panel', G.adminSub === 'stages' && 'active')} id="admin-stages">
              <div className="fub-admin-head"><div><h3>Stages</h3><p>The pipeline every lead in People moves through, from first contact to closed.</p></div>
                <button type="button" className="fub-newlist" onClick={fubAddStage}>Add Stage</button>
              </div>
              <table className="fub-admin-tbl">
                <thead><tr><th>Stage Name</th><th>People</th></tr></thead>
                <StageRows G={G} v={G.V.stages} />
              </table>
            </div>

            {/* LEAD FLOW */}
            <div className={cx('fub-admin-panel', G.adminSub === 'leadflow' && 'active')} id="admin-leadflow">
              <div className="fub-admin-head"><div><h3>Lead Flow</h3><p>Every place a lead can come from, and what happens to it the moment it arrives.</p></div></div>
              <div id="leadFlowRows">{G.LEAD_SOURCES.map((s) => (
                <div key={s.name} className="lf-row"><div className="lf-main"><b>{s.name}</b><span className="lf-type" {...H(s.type)} /><span className="lf-contact">{s.contact}</span>
                  <div className="lf-last">{'Last lead · ' + s.lastLead + ' · ' + s.lastWhen + ' · ' + s.count + ' leads'}</div></div>
                  {s.distribution ? <div className="lf-cols"><div><span className="lf-lbl">Distribution</span><div className="lf-val">{s.distribution}</div></div>
                    <div><span className="lf-lbl">Action Plan</span><div className="lf-val">{s.actionPlan || 'No action plan'}</div></div></div> : null}
                </div>))}
              </div>
            </div>

            {/* GROUPS */}
            <div className={cx('fub-admin-panel', G.adminSub === 'groups' && 'active')} id="admin-groups">
              <div className="fub-admin-head"><div><h3>Groups</h3><p>New leads can be sent round robin to a group instead of a single agent.</p></div></div>
              <table className="fub-admin-tbl">
                <thead><tr><th>Name</th><th>Distribution Type</th><th>Members</th></tr></thead>
                <tbody id="groupRows">{G.GROUPS.map((g) => <tr key={g.id}><td><b>{g.name}</b></td><td>{g.type}</td><td>{g.members.map((m) => <MiniAv key={m} m={m} />)}</td></tr>)}</tbody>
              </table>
            </div>

            {/* TEAMS */}
            <div className={cx('fub-admin-panel', G.adminSub === 'teams' && 'active')} id="admin-teams">
              <div className="fub-admin-head"><div><h3>Teams</h3><p>Everyone with access to this account and what they're allowed to do.</p></div>
                <button type="button" className="fub-newlist" onClick={() => fubToast("Inviting new users isn't included in this basic Test Drive.")}>+ Invite User</button>
              </div>
              <table className="fub-admin-tbl">
                <thead><tr><th>User</th><th>Role</th><th>Leads</th><th>Status</th></tr></thead>
                <tbody id="teamRows">{G.teamSnap.map((u, i) => (
                  <tr key={i}><td><div className="lead-name"><span className="av" style={{ background: avColor(u.name.length) }}>{initials(u.name)}</span><span className="who"><b>{u.name}</b></span></div></td>
                    <td>{u.role}</td><td>{u.count}</td><td><span className="stage-pill" style={{ background: '#eafaf1', color: '#1e8449' }}>{u.status}</span></td></tr>))}
                </tbody>
              </table>
            </div>

            {/* PONDS */}
            <div className={cx('fub-admin-panel', G.adminSub === 'ponds' && 'active')} id="admin-ponds">
              <div className="fub-admin-head"><div><h3>Ponds</h3><p>A shared pool of leads with no individual owner, any agent in the pond can claim one to start working it.</p></div></div>
              <table className="fub-admin-tbl">
                <thead><tr><th>Name</th><th>Pond Lead</th><th>Team Members</th><th>Unclaimed Leads</th></tr></thead>
                <tbody id="pondRows">{G.PONDS.map((p) => (
                  <tr key={p.id}><td><b>{p.name}</b></td><td><span className="mini-av" style={{ background: avColor(3) }} title={p.lead}>{initials(p.lead)}</span></td>
                    <td>{p.members.map((m) => <MiniAv key={m} m={m} />)}</td>
                    <td className="rowlink" style={{ cursor: 'pointer', color: 'var(--fblue-d)', fontWeight: 700 }} onClick={() => fubGoToPond(p.name)}>{L.filter((l) => l.pond === p.name).length + ' unclaimed →'}</td></tr>))}
                </tbody>
              </table>
            </div>

            {/* TAGS */}
            <div className={cx('fub-admin-panel', G.adminSub === 'tags' && 'active')} id="admin-tags">
              <div className="fub-admin-head">
                <div><h3 id="tagsCount">{G.TAGS.length + ' Tags'}</h3><p>Labels your team adds to a contact to segment and filter the People list.</p></div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <input className="search" type="text" id="tagSearch" placeholder="Search tags" onInput={(e) => { G.tagQuery = e.target.value; draw(); }} />
                  <button type="button" className="fub-newlist" onClick={fubAddTagAdmin}>+ Tag</button>
                </div>
              </div>
              <table className="fub-admin-tbl">
                <thead><tr><th>Name</th><th>Used</th><th></th></tr></thead>
                <tbody id="tagRows">{tagList.length ? tagList.map((t) => (
                  <tr key={t.name}><td>{t.name}</td><td>{t.used}</td><td><div className="fub-row-actions">
                    <button type="button" onClick={() => fubToast(TRAINING)} aria-label="Edit"><svg viewBox="0 0 24 24"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg></button>
                    <button type="button" onClick={() => fubToast(TRAINING)} aria-label="Delete"><svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6" /></svg></button>
                  </div></td></tr>))
                  : <tr><td colSpan="3" style={{ color: 'var(--fmuted)', textAlign: 'center' }}>No tags match your search.</td></tr>}
                </tbody>
              </table>
            </div>

            {/* CUSTOM FIELDS */}
            <div className={cx('fub-admin-panel', G.adminSub === 'fields' && 'active')} id="admin-fields">
              <div className="fub-admin-head"><div><h3>Custom Fields</h3><p>The fields that show up in the Details section of every contact record.</p></div></div>
              <table className="fub-admin-tbl">
                <thead><tr><th>Field</th><th>Type</th></tr></thead>
                <tbody id="fieldRows">{G.CUSTOM_FIELDS.map((x) => <tr key={x.name}><td><b>{x.name}</b></td><td>{x.type}</td></tr>)}</tbody>
              </table>
            </div>

            {/* COMPANY */}
            <div className={cx('fub-admin-panel', G.adminSub === 'company' && 'active')} id="admin-company">
              <div className="fub-admin-head"><div><h3>Company</h3><p>Office details shown on outgoing emails and used for business hours.</p></div></div>
              <div className="fub-companycard">
                <div className="kv"><b>Company Name</b> Aragone &amp; Associates</div>
                <div className="kv"><b>Address</b> 4 Corporate Plaza #100, Newport Beach, CA 92660</div>
                <div className="kv"><b>Business Hours</b> Mon&ndash;Fri, 9:00 AM &ndash; 6:00 PM</div>
                <div className="kv"><b>Time Zone</b> Pacific Time (GMT-07:00)</div>
              </div>
            </div>
          </div>
        </div>

        <div className={cx('fub-modal-overlay', G.modalOpen && 'open')} id="fubModalOverlay" onClick={(e) => { if (e.target === e.currentTarget) closeFubModal(); }}>
          <div className="fub-modal" id="fubModalBody">{G.modal.kind ? <Modal key={G.V.modal} A={A} kind={G.modal.kind} arg={G.modal.arg} /> : null}</div>
        </div>
        {G.toast.made ? <div id="fubToastEl" className={cx('fub-toast', G.toast.show && 'show')}>{G.toast.text}</div> : null}
      </div>
      {tour.element}
    </Page>
  );
}

const MiniAv = ({ m }) => <span className="mini-av" style={{ background: avColor(m.length) }} title={m}>{initials(m)}</span>;

/* the Stages table, drawn when the page opened and when a stage is added */
const StageRows = memo(function StageRows({ G }) {
  return (
    <tbody id="stageRows">{G.ALL_STAGES.map((s) => {
      const sc = G.STAGE_COLOR[s] || ['#f1f2f4', '#68727c'];
      return <tr key={s}><td><span className="stage-pill" style={{ background: sc[0], color: sc[1] }}>{s}</span></td><td>{G.LEADS.filter((l) => l.stage === s).length}</td></tr>;
    })}</tbody>
  );
}, (a, b) => a.v === b.v);

function AdminOverview({ active, go }) {
  const card = (sub, ic, title, text) => <div className="fub-admin-card" onClick={() => go(sub)}><div className="ic" {...H(ic)} /><b>{title}</b><p>{text}</p></div>;
  return (
    <div className={cx('fub-admin-panel', active && 'active')} id="admin-overview">
      <div className="fub-admin-sec">
        <h5>Lead Distribution</h5>
        <div className="fub-admin-grid">
          {card('leadflow', '&#8635;', 'Lead Flow', 'See leads flowing in and choose how to assign them to associates.')}
          {card('groups', '&#128101;', 'Groups', 'Distribute new leads round robin across a group of agents.')}
          {card('ponds', '&#128230;', 'Ponds', 'Shared pools of leads any associate can claim and work.')}
        </div>
      </div>
      <div className="fub-admin-sec">
        <h5>Follow Up</h5>
        <div className="fub-admin-grid">
          {card('actionplans', '&#9654;', 'Action Plans', 'Automated task and email sequences triggered on a stage change.')}
          {card('automations', '&#8635;', 'Automations', 'Rules that start an action plan or add a tag when something happens.')}
          {card('templates', '&#9993;', 'Email Templates', 'Reusable email templates the team sends to leads.')}
        </div>
      </div>
      <div className="fub-admin-sec">
        <h5>Customize</h5>
        <div className="fub-admin-grid">
          {card('stages', '&#128202;', 'Stages', 'The pipeline stages every lead moves through.')}
          {card('tags', '&#127991;', 'Tags', 'Labels your team uses to segment and filter the People list.')}
          {card('fields', '&#9881;', 'Custom Fields', 'The fields that show up on every contact record.')}
        </div>
      </div>
      <div className="fub-admin-sec">
        <h5>Account</h5>
        <div className="fub-admin-grid">
          {card('teams', '&#128100;', 'Teams', 'Add, edit, and manage the associates on this account.')}
          {card('company', '&#127970;', 'Company', 'Office address, business hours, and account level settings.')}
        </div>
      </div>
    </div>
  );
}

/* ── a lead's record, drawn fresh by each fubOpen() ── */
function PvSec({ icon, title, closed, right, bolt, add, children }) {
  const [shut, setShut] = useState(!!closed);
  return (
    <div className={cx('pv-sec', shut && 'closed')}>
      <div className="pv-sec-h" onClick={(e) => { if (e.target.closest('.plus')) return; setShut(!shut); }}>
        <PvIcon n={icon} /><b>{title}</b>
        {right ? <span className="mut" style={{ fontSize: '11.5px' }}>{right}</span> : null}
        {bolt ? <span className="boltic"><PvIcon n="bolt" /></span> : null}
        {add ? <span className="plus" onClick={add}>+</span> : null}
        <Chev className="chev" />
      </div>
      <div className="pv-sec-body">{children}</div>
    </div>
  );
}

const COMPOSER = (l) => ({
  note: { ph: 'Add notes or type @name to notify', btn: 'Create Note' },
  email: { ph: 'Write an email to ' + l.name + '...', btn: 'Send Email' },
  text: { ph: 'Write a text message to ' + l.name + '...', btn: 'Send Text' },
  call: { ph: 'What did you talk about?', btn: 'Log Call' }
});

function countTimeline(l, type) {
  let n = (l.activity || []).filter((a) => a.type === type).length;
  if (type === 'note') n += 1;               /* seeded note */
  if (type === 'system') n += 1;             /* lead-created entry */
  if (type === 'email' && l.plan) n += 1;    /* action-plan email */
  return n;
}

function PersonDetail({ A, l, pager }) {
  const { G, fubToast } = A;
  const [mode, setMode] = useState('note');
  const [feed, setFeed] = useState('all');
  const box = useRef(null);
  /* what the record showed when it was drawn */
  const snap = useRef(null);
  if (!snap.current) snap.current = { counts: ['email', 'note', 'text', 'call', 'system'].map((t) => countTimeline(l, t)), stage: l.stage, agent: l.agent };
  const { idx, total, prev, next } = pager;
  const cfg = COMPOSER(l)[mode];
  const train = () => fubToast(TRAINING);
  const me = A.tdMe;

  function composerPost() {
    const text = (box.current.value || '').trim();
    if (!text) { fubToast('Write something first.'); return; }
    const meName = me ? me.name : 'You';
    const meIc = me ? (me.avatar || me.name.charAt(0)).toUpperCase() : 'ME';
    const heads = { note: 'Note', email: meName + ' › ' + l.name, text: 'Text to ' + l.name, call: 'Call logged' };
    l.activity = l.activity || [];
    l.activity.unshift({ type: mode, av: '#0076a4', ic: meIc, head: heads[mode], sub: 'Just now', body: text });
    const verbs = { note: 'Note created', email: 'Email sent', text: 'Text sent', call: 'Call logged' };
    box.current.value = '';
    fubToast(verbs[mode] + ' and added to the timeline. Training only, nothing is sent anywhere real.');
  }

  /* the timeline: the lead's activity, the inquiry and the first note */
  const items = (l.activity || []).concat([
    { type: 'system', av: '#e8862b', ic: 'GI', head: 'General Inquiry', sub: 'via ' + l.source, body: l.name + ' was added to the People list and ' + (l.agent ? ('assigned to ' + l.agent + '.') : ('sent to the ' + (l.pond || 'pond') + ' for an agent to claim.')) },
    { type: 'note', av: avColor(l.id), ic: initials(l.name), head: 'Note', sub: l.last, body: l.note }
  ]);
  if (l.plan) {
    const plan = byId(G.ACTION_PLANS, l.plan);
    if (plan) {
      const step = plan.steps.filter((s) => s.action === 'email')[0];
      const tpl = step ? byId(G.TEMPLATES, step.templateId) : null;
      items.unshift({ type: 'email', av: '#0076a4', ic: 'AP', head: (l.agent || 'Unassigned') + ' › ' + l.name, sub: 'just now', tpl: tpl ? { subject: tpl.subject, text: tpl.preview.replace(/%contact_first_name%/g, l.name.split(' ')[0]) } : null, body: 'Action plan started.', via: 'via action plan' });
    }
  }
  const shown = feed === 'all' ? items : items.filter((i) => i.type === feed);
  const tasks = G.TASKS.filter((t) => t.who === l.name);
  const appts = G.APPOINTMENTS.filter((a) => a.leadId === l.id);
  const plan = l.plan ? byId(G.ACTION_PLANS, l.plan) : null;

  return (
    <>
      <div className="fub-pager">
        <span className="fub-back" style={{ margin: 0 }} onClick={() => A.fubShowList(false)}>&larr; All People</span>
        <span className="arrows">{'Person ' + (idx + 1) + ' of ' + total}
          <button type="button" disabled={idx <= 0} onClick={() => A.fubOpen(prev)}>&lsaquo;</button>
          <button type="button" disabled={idx >= total - 1} onClick={() => A.fubOpen(next)}>&rsaquo;</button>
        </span>
      </div>
      <div className="fub-detail-grid">
        {/* ===== LEFT COLUMN — one continuous card with icon sections, like the real person view ===== */}
        <div className="pv-left">
          <div className="pv-head"><span className="av" style={{ background: avColor(l.id) }}>{initials(l.name)}</span>
            <div><b>{l.name}</b><span>{'Last Communication ' + l.last}</span></div></div>
          <div className="pv-contact">
            <div className="pv-crow"><PvIcon n="phone" /><a onClick={() => fubToast('Calling is not included in this basic Test Drive.')}>{l.phone}</a> <span className="mut">{'(' + l.phoneType + ')'}</span></div>
            <div className="pv-crow"><PvIcon n="mail" /><a onClick={() => fubToast('Use Send Email in the middle panel.')}>{l.email}</a></div>
            <div className="pv-crow"><PvIcon n="home" /><a onClick={train}>Add address</a></div>
          </div>
          <PvSec icon="people" title="Relationships" add={train}><div className="pv-empty">No relationships</div></PvSec>
          <PvSec icon="list" title="Details">
            <div className="pv-row"><b>Stage</b><span className="val">
              <select className="fub-stage-select" defaultValue={snap.current.stage} onChange={(e) => A.fubChangeStage(l.id, e.target.value)}>{G.ALL_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
            </span></div>
            <div className="pv-row"><b>Assigned to</b><span className="val">{!snap.current.agent ? (
              <><span style={{ color: 'var(--fmuted)', fontStyle: 'italic' }}>{'Unassigned · ' + (l.pond || 'Pond')}</span>{' '}
                <button type="button" className="fub-dd-btn" style={{ padding: '4px 10px', fontSize: '11.5px', color: 'var(--fblue-d)', borderColor: 'var(--fblue)' }} onClick={() => A.claimLead(l.id)}>Claim this lead</button></>
            ) : (
              <select className="fub-stage-select" defaultValue={snap.current.agent} onChange={(e) => A.fubReassign(l.id, e.target.value)}>
                {AGENTS.map((a) => <option key={a}>{a}</option>)}
                <option value="__pond__">Send to Pond&hellip;</option>
              </select>)}</span></div>
            <div className="pv-row"><b>Source</b><span className="val">{l.source}<span className="mut">{', ' + l.last}</span></span></div>
            <div className="pv-row"><b>Price</b><span className="val">{l.price}</span></div>
            <div className="pv-row"><b>Timeframe</b><span className="val">{l.timeframe}</span></div>
            <div className="pv-row" style={{ alignItems: 'flex-start' }}><b>Tags</b><span className="val"><span className="fub-tagrow" id={'tagRow' + l.id}>
              {l.tags.map((t) => <span key={t} className="fub-tag">{t}<span className="rm" onClick={() => A.fubRemoveTag(l, t)}>&times;</span></span>)}
              <button type="button" className="fub-tag-add" onClick={() => A.fubAddTagPrompt(l)}>+</button>
            </span></span></div>
          </PvSec>
          <PvSec icon="bank" title="Financing" closed>{l.financing ? <div className="pv-plain">{l.financing}</div> : <div className="pv-empty">No financing info yet</div>}</PvSec>
          <PvSec icon="info" title="Background">{l.background ? <div className="pv-plain">{l.background}</div> : <a className="pv-addlink" onClick={train}>Add background</a>}</PvSec>
          <PvSec icon="user" title="Social Profile">{l.social ? <div className="pv-row"><b>Google</b><span className="val"><a onClick={() => fubToast('External search is not included in this Test Drive.')}>{'Search ' + l.name}</a></span></div> : <div className="pv-empty">Social not found</div>}</PvSec>
          <PvSec icon="edit" title="Custom Fields" closed><div className="pv-empty">No custom fields filled in</div></PvSec>
        </div>

        {/* ===== MIDDLE — composer + activity feed ===== */}
        <div className="mid">
          <div className="fub-composer">
            <div className="ctabs" id="composerTabs">
              {[['note', 'pin', 'Create Note'], ['email', 'mail', 'Send Email'], ['text', 'chat', 'Text'], ['call', 'phone', 'Log Call']].map(([c, ic, lb]) => (
                <span key={c} className={mode === c ? 'active' : ''} data-c={c} onClick={() => { setMode(c); box.current.value = ''; }}><PvIcon n={ic} />{lb}</span>))}
              <span className="fub-pill-btn howit" onClick={() => fubToast("This walks you through notes, emails, texts, and call logs, all saved to the lead's timeline.")}>&#9432; How it works</span>
            </div>
            <textarea id="composerBox" ref={box} className={mode === 'note' ? 'note-bg' : ''} placeholder={cfg.ph}></textarea>
            <div className="cfoot"><span className="fub-pill-btn" onClick={() => fubToast('Team Mentions let you notify a teammate with @name inside a note.')}>&#9432; Try Team Mentions</span>
              <button type="button" id="composerSaveBtn" onClick={composerPost}>{cfg.btn}</button></div>
          </div>
          <div className="fub-feed-filters" id="feedFilters">
            <span className={feed === 'all' ? 'active' : ''} data-t="all" onClick={() => setFeed('all')}><PvIcon n="list" />All</span>
            {[['email', 'mail'], ['note', 'pin'], ['text', 'chat'], ['call', 'phone'], ['system', 'home']].map(([t, ic], i) => (
              <span key={t} className={feed === t ? 'active' : ''} data-t={t} onClick={() => setFeed(t)}><PvIcon n={ic} /><i className="ct">{snap.current.counts[i]}</i></span>))}
            <span className="filters-dd" onClick={() => fubToast('Use the icons to filter the feed by type.')}>Filters <Chev w={10} /></span>
          </div>
          <div className="fub-timeline" id="fubTimeline">
            {shown.length ? shown.map((i, k) => (
              <div key={k} className="fub-tlitem"><span className="av" style={{ background: i.av }}>{i.ic}</span>
                <div className="content"><div className="thead"><b>{i.head}{i.via ? <span className="via">{i.via}</span> : null}</b><span>{i.sub}</span></div>
                  <p>{i.tpl ? <><b>{i.tpl.subject}</b><br />{i.tpl.text}</> : i.body}</p></div></div>))
              : <div className="fub-empty">No activity of this type yet.</div>}
          </div>
        </div>

        {/* ===== RIGHT COLUMN — stacked sections like the real person view ===== */}
        <div className="pv-right">
          <PvSec icon="task" title="Tasks" add={() => A.openFubModal('createTask', l.id)} bolt>
            {tasks.length ? tasks.map((t, i) => <div key={i} className="fub-task"><b>{t.what}</b><span>{t.due}</span></div>) : <div className="fub-empty">No open tasks for this lead.</div>}
          </PvSec>
          <PvSec icon="cal" title="Appointments" add={() => A.openFubModal('createAppt', l.id)}>
            {appts.length ? appts.map((a) => <div key={a.id} className="fub-task"><b>{a.title}</b><span>{calDayLabel(a.dayOffset) + ' · ' + a.time}</span></div>) : <div className="fub-empty">No appointments scheduled.</div>}
          </PvSec>
          <PvSec icon="file" title="Files" add={train}><div className="pv-empty">No files</div></PvSec>
          <PvSec icon="people" title="Collaborators" add={train}><div className="pv-empty">No collaborators</div></PvSec>
          <PvSec icon="play" title="Action Plans" add={() => A.openFubModal('startPlan', l.id)}>
            {!plan ? <><div className="fub-empty">No active action plan.</div>
              <a onClick={() => A.openFubModal('startPlan', l.id)} style={{ display: 'inline-block', marginTop: 8, fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}>+ Start a plan</a></>
              : <div className="fub-plan-active"><b>{plan.name}</b><span>{'Step 1 of ' + plan.steps.length + ' · started today'}</span><a onClick={() => A.openFubModal('plan', plan.id)}>View full plan &rarr;</a></div>}
          </PvSec>
          <PvSec icon="chart" title="Activity" right={'Seen ' + l.last}>
            <div className="pv-lbl">Marketing Source</div><div className="pv-plain">{l.source}</div>
            <div className="pv-lbl">At a Glance</div><div className="pv-glance"><PvIcon n="home" />{' ' + (1 + (l.id % 4)) + ' visits   '}<PvIcon n="file" />{' ' + (l.id % 2 === 0 ? '1' : '0') + ' form'}</div>
          </PvSec>
        </div>
      </div>
    </>
  );
}

/* ── inbox: the open conversation and its contact ── */
function Thread({ A, t }) {
  return (
    <>
      <div className="fub-thread-head"><div><h3 style={{ margin: '0 0 2px' }}>{t.name}</h3><div className="sub" style={{ margin: 0 }}>{t.subj}</div></div>
        <div className="btns"><button type="button" onClick={() => A.fubToast('Reply below, then press Send.')}>&#8617; Reply</button>
          <button type="button" onClick={() => A.fubCloseThread(t)}>{t.closed ? 'Reopen' : 'Close'}</button></div></div>
      <div className="fub-bubble">{t.body.split('\n').map((line, i) => <Fragment key={i}>{i ? <br /> : null}{line}</Fragment>)}</div>
      <div className="fub-composer"><textarea placeholder={'Reply to ' + t.name + '...'}></textarea><div className="cfoot"><button type="button" onClick={() => A.fubToast('Training only, this does not send anywhere real.')}>Send</button></div></div>
    </>
  );
}
function InboxContact({ A, t }) {
  const { G } = A;
  const l = byId(G.LEADS, t.leadId);
  if (!l) return null;
  const sc = G.STAGE_COLOR[l.stage] || ['#eef2f6', '#5b6b7e'];
  return (
    <>
      <div className="p-name"><span className="av" style={{ background: avColor(l.id) }}>{initials(l.name)}</span><div><b style={{ fontSize: 14 }}>{l.name}</b><span>{'Last communication ' + t.ts}</span></div></div>
      <div className="kv"><b>Phone</b>{' ' + l.phone}</div>
      <div className="kv"><b>Email</b>{' ' + l.email}</div>
      <h4>Details</h4>
      <div className="kv"><b>Stage</b> <span className="stage-pill" style={{ background: sc[0], color: sc[1] }}>{l.stage}</span></div>
      <div className="kv"><b>Agent</b> {l.agent ? l.agent : <i style={{ color: 'var(--fmuted)' }}>Unassigned</i>}</div>
      <h4>Recent Conversations</h4>
      {G.THREADS.filter((x) => x.leadId === l.id).map((x, i) => <div key={i} className="conv">{'✉ ' + x.subj}</div>)}
      <span className="profile-link" onClick={() => A.fubOpenFromCalendar(l.id)}>View full profile &rarr;</span>
    </>
  );
}

/* ── tasks: the page's static text until the view is first opened ── */
const TASK_COLORS = { due: ['#eaf4fa', '#0076a4'], overdue: ['#fdeceb', '#c0392b'], done: ['#eafaf1', '#1e8449'], upcoming: ['#eef2f6', '#5b6b7e'] };
function Tasks({ A, v, active }) {
  const { G } = A;
  const drawn = v > 0;
  const tab = G.taskTab;
  const list = drawn ? G.TASKS.filter((t) => TASK_TAB_STATES[tab].indexOf(t.state) >= 0) : [];
  return (
    <div className={cx('fub-tasks', active && 'active')} id="view-tasks">
      <div className="fub-listhead">
        <div><h2 id="taskViewTitle">{!drawn || tab === 'today' ? "Today's Tasks" : tab === 'overdue' ? 'Overdue' : 'Future'}</h2><div className="sub" id="taskViewSub">{drawn ? list.length + ' task' + (list.length === 1 ? '' : 's') : 'Follow ups your team owes leads today'}</div></div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span className="fub-pill-btn" onClick={() => A.fubToast('Tasks are reminders you or an action plan create, so nothing falls through the cracks.')}>How Tasks work</span>
          <button type="button" className="fub-dd-btn" onClick={() => A.fubToast("Filtering by lead, type, or source isn't included in this basic Test Drive.")}>Filters</button>
        </div>
      </div>
      <div className="fub-admin-tabs" id="taskTabs">
        <span className={tab === 'today' ? 'active' : ''} data-t="today" onClick={() => { G.taskTab = 'today'; G.V.tasks++; A.draw(); }}>Today's Tasks</span>
        <span className={tab === 'overdue' ? 'active' : ''} data-t="overdue" onClick={() => { G.taskTab = 'overdue'; G.V.tasks++; A.draw(); }}>{drawn ? 'Overdue (' + G.TASKS.filter((t) => t.state === 'overdue').length + ')' : 'Overdue'}</span>
        <span className={tab === 'future' ? 'active' : ''} data-t="future" onClick={() => { G.taskTab = 'future'; G.V.tasks++; A.draw(); }}>{drawn ? 'Future (' + G.TASKS.filter((t) => t.state === 'upcoming').length + ')' : 'Future'}</span>
      </div>
      <div id="taskRows">
        {!drawn ? null : !list.length ? <div className="fub-empty" style={{ padding: 30, textAlign: 'center' }}>No tasks found, nice work!</div>
          : list.map((t) => {
            const c = TASK_COLORS[t.state];
            return (
              <div key={G.TASKS.indexOf(t)} className="fub-task-row"><input type="checkbox" checked={t.state === 'done'} onChange={() => A.toggleTaskDone(t)} />
                <div><div className="t-name" style={t.state === 'done' ? { textDecoration: 'line-through', color: 'var(--fmuted)' } : undefined}>{t.what}</div><div className="t-sub">{t.who}</div></div>
                <span className="t-due" style={{ background: c[0], color: c[1] }}>{t.due}</span></div>);
          })}
      </div>
    </div>
  );
}

/* ── calendar: drawn when the view opens, the mode changes or an appointment is added on it ── */
function calItems(G, offset, open) {
  const items = G.APPOINTMENTS.filter((a) => a.dayOffset === offset).slice().sort((a, b) => a.time.localeCompare(b.time));
  if (!items.length) return null;
  return items.map((a) => { const l = byId(G.LEADS, a.leadId); return <div key={a.id} className="cal-item" onClick={() => open(a.leadId)}><b>{a.time}</b>{a.title + (l ? ' · ' + l.name : '')}</div>; });
}
const Calendar = memo(function Calendar({ A, v, mode, setMode }) {
  const { G } = A;
  const now = new Date();
  const drawn = v > 0;
  const open = A.fubOpenFromCalendar;
  const empty = <div className="cal-empty">No appointments</div>;
  let title = 'Calendar', sub = 'Showings and appointments for this week', grid = null, gridCls = 'fub-cal-grid';
  if (drawn) {
    title = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    gridCls = 'fub-cal-grid' + (mode === 'day' ? ' mode-day' : mode === 'month' ? ' mode-month' : '');
    if (mode === 'day') {
      sub = 'Everything scheduled for today';
      const d = calDays()[0];
      grid = <div className="cal-day today"><div className="cal-day-head">{d.label + ' '}<b>{d.num}</b></div>{calItems(G, 0, open) || empty}</div>;
    } else if (mode === 'month') {
      sub = 'Showings and appointments this month';
      const first = new Date(now.getFullYear(), now.getMonth(), 1);
      const startDow = first.getDay();
      const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const cells = [];
      for (let i = 0; i < 42; i++) {
        const d = new Date(now.getFullYear(), now.getMonth(), 1 + i - startDow);
        cells.push({ date: d, offset: Math.round((d - todayMid) / 86400000), inMonth: d.getMonth() === now.getMonth() });
      }
      while (cells.length > 35 && cells.slice(35).every((c) => !c.inMonth)) cells.length = 35;
      grid = cells.map((c, i) => (
        <div key={i} className={cx('cal-day', c.offset === 0 && 'today', !c.inMonth && 'other-month')}><div className="cal-day-head"><b>{c.date.getDate()}</b></div>
          {c.offset >= 0 && c.offset < 7 ? calItems(G, c.offset, open) : null}</div>));
    } else {
      grid = calDays().map((d) => <div key={d.offset} className={cx('cal-day', d.offset === 0 && 'today')}><div className="cal-day-head">{d.label + ' '}<b>{d.num}</b></div>{calItems(G, d.offset, open) || empty}</div>);
    }
  }
  return (
    <>
      <div className="fub-listhead">
        <div><h2 id="calTitle">{title}</h2><div className="sub" id="calSub">{sub}</div></div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div className="cal-mode" id="calModeTabs">
            {[['day', 'Day'], ['week', 'Week'], ['month', 'Month']].map(([m, lb]) => <span key={m} className={mode === m ? 'active' : ''} data-cm={m} onClick={() => setMode(m)}>{lb}</span>)}
          </div>
          <button type="button" className="fub-newlist" onClick={() => A.openFubModal('createAppt', null)}>+ Add Appointment</button>
        </div>
      </div>
      <div className={gridCls} id="calGrid">{grid}</div>
    </>
  );
}, (a, b) => a.v === b.v && a.mode === b.mode);

/* ── reporting: drawn each time the view opens ── */
function Reporting({ A }) {
  const { G } = A;
  const L = G.LEADS;
  const total = L.length;
  const bySource = {}, byStage = {}, byAgent = {};
  L.forEach((l) => {
    bySource[l.source] = (bySource[l.source] || 0) + 1;
    byStage[l.stage] = (byStage[l.stage] || 0) + 1;
    const ag = l.agent || 'Unassigned (Pond)';
    byAgent[ag] = (byAgent[ag] || 0) + 1;
  });
  const todays = L.filter((l) => /hour|minute/.test(l.last)).length;
  const hotOrAppt = L.filter((l) => l.stage === 'Hot Lead' || l.stage === 'Appointment Set').length;
  const convPct = total ? Math.round((hotOrAppt / total) * 100) : 0;
  const tile = (label, val) => <div className="rep-tile"><div className="rep-tile-label">{label}</div><div className="rep-tile-val">{val}</div></div>;
  const block = (title, data, colorMap) => {
    const entries = Object.keys(data).map((k) => [k, data[k]]).sort((a, b) => b[1] - a[1]);
    const max = Math.max.apply(null, entries.map((e) => e[1])) || 1;
    return (
      <div className="rep-block"><h4>{title}</h4>
        {entries.map((e) => {
          const color = colorMap && colorMap[e[0]] ? colorMap[e[0]][1] : '#4eaddd';
          return <div key={e[0]} className="rep-row"><span className="rep-row-lbl" title={e[0]}>{e[0]}</span><div className="rep-row-bar"><i style={{ width: Math.round((e[1] / max) * 100) + '%', background: color }}></i></div><span className="rep-row-val">{e[1]}</span></div>;
        })}
      </div>);
  };
  return (
    <>
      <div className="rep-tiles">
        {tile('New Leads (Today)', todays)}
        {tile('Total People', total)}
        {tile('In the Pond', L.filter((l) => !l.agent).length)}
        {tile('Lead → Appointment', convPct + '%')}
      </div>
      <div className="rep-cols">
        {block('Leads by Source', bySource)}
        {block('Leads by Stage', byStage, G.STAGE_COLOR)}
        {block('Leads by Agent', byAgent)}
      </div>
    </>
  );
}

/* ── the pop-up ── */
const Close = ({ A }) => <button className="fub-modal-close" onClick={A.closeFubModal}>&times;</button>;
const Actions = ({ A, save, label, disabled }) => (
  <div className="modal-actions"><button className="btn-cancel" type="button" onClick={A.closeFubModal}>Cancel</button>
    <button className="btn-save" type="button" disabled={disabled} onClick={save}>{label}</button></div>
);
const val = (id) => document.getElementById(id).value;
function stepDesc(G, s) {
  if (s.action === 'email') { const t = byId(G.TEMPLATES, s.templateId); return { icon: '&#9993;', cls: 'email', label: 'Send Email', detail: t ? t.name : '(template removed)' }; }
  if (s.action === 'task') return { icon: '&#9776;', cls: 'task', label: 'Create Task', detail: s.taskName };
  if (s.action === 'stage') return { icon: '&#8635;', cls: 'task', label: 'Change Stage', detail: s.stage };
  if (s.action === 'note') return { icon: '&#128204;', cls: 'task', label: 'Add Note', detail: s.note };
  if (s.action === 'tag') return { icon: '&#127991;', cls: 'task', label: 'Add Tag', detail: s.tag };
  return { icon: '', cls: '', label: '', detail: '' };
}
const AutoNode = ({ icon, color, label, value }) => <div className="auto-node"><div className="dot" style={{ background: color }} {...H(icon)} /><div className="box"><div className="lbl">{label}</div><div className="val">{value}</div></div></div>;

function Modal({ A, kind, arg }) {
  const { G, fubToast } = A;
  if (kind === 'startPlan') {
    const l = byId(G.LEADS, arg);
    return (
      <>
        <Close A={A} />
        <h3>Start an Action Plan</h3><div className="sub">{'Choose a plan to start for ' + l.name + '.'}</div>
        {G.ACTION_PLANS.map((p) => <div key={p.id} className="fub-plan-pick" onClick={() => A.assignPlan(l.id, p.id)}><b>{p.name}</b><span>{p.category + ' · ' + p.steps.length + ' steps'}</span></div>)}
      </>
    );
  }
  if (kind === 'createTask' || kind === 'createAppt') {
    const l = arg ? byId(G.LEADS, arg) : null;
    const task = kind === 'createTask';
    const leadSel = l ? null : <div className="fub-field"><label>Lead</label><select id={task ? 'taskLeadSel' : 'apptLeadSel'}>{G.LEADS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div>;
    if (task) return (
      <>
        <Close A={A} />
        <h3>Add Task</h3><div className="sub">{l ? 'For ' + l.name : 'Pick who this task is for'}</div>
        {leadSel}
        <div className="fub-field"><label>Task Name</label><input id="taskNameInput" placeholder="e.g. Call to confirm details" /></div>
        <div className="fub-field"><label>Due</label><select id="taskDueSel">
          <option value="due">Today</option><option value="overdue">Yesterday (overdue)</option><option value="upcoming">Next week</option></select></div>
        <Actions A={A} label="Add Task" save={() => A.createTask(arg, (val('taskNameInput') || '').trim(), l ? null : parseInt(val('taskLeadSel'), 10), val('taskDueSel'))} />
      </>
    );
    return (
      <>
        <Close A={A} />
        <h3>Add Appointment</h3><div className="sub">{l ? 'For ' + l.name : 'Pick who this appointment is for'}</div>
        {leadSel}
        <div className="fub-field"><label>Title</label><input id="apptTitleInput" placeholder="e.g. Showing at 218 Birchwood Lane" /></div>
        <div className="fub-field"><label>Day</label><select id="apptDaySel">{calDays().map((d) => <option key={d.offset} value={d.offset}>{d.label + ' ' + d.num}</option>)}</select></div>
        <div className="fub-field"><label>Time</label><input id="apptTimeInput" placeholder="e.g. 2:00 PM" /></div>
        <Actions A={A} label="Add Appointment" save={() => A.createAppt(arg, (val('apptTitleInput') || '').trim(), l ? null : parseInt(val('apptLeadSel'), 10), parseInt(val('apptDaySel'), 10), (val('apptTimeInput') || 'TBD').trim())} />
      </>
    );
  }
  if (kind === 'plan') {
    const p = byId(G.ACTION_PLANS, arg);
    return (
      <>
        <Close A={A} />
        <h3>{p.name}</h3><div className="sub">{p.category + ' · ' + p.steps.length + ' steps'}</div>
        <div className="flow">{p.steps.map((s, i) => {
          const d = stepDesc(G, s);
          return <div key={i} className="flow-step"><div className="flow-when">{stepWhenLabel(s.days)}</div><div className={'flow-node ' + d.cls}><span className="fic" {...H(d.icon)} /><div className="txt"><b>{d.label}</b>{d.detail}</div></div></div>;
        })}</div>
      </>
    );
  }
  if (kind === 'auto') {
    const a = byId(G.AUTOMATIONS, arg);
    const t = G.AUTO_TRIGGERS.filter((x) => x.label === a.triggerType)[0], ac = G.AUTO_ACTIONS.filter((x) => x.label === a.actionType)[0];
    return (
      <>
        <Close A={A} />
        <h3>{a.name}</h3><div className="sub">Start automation when this event occurs</div>
        <div className="auto-flow">
          <AutoNode icon={t ? t.icon : '&#9889;'} color={t ? t.color : '#6c5ce7'} label={a.triggerType.toUpperCase()} value={a.triggerVal || 'Any'} />
          <div className="auto-connector"></div>
          <AutoNode icon={ac ? ac.icon : '&#9654;'} color={ac ? ac.color : '#1e8449'} label={a.actionType.toUpperCase()} value={(a.actionType === 'Action Plan' ? 'Start ' : '') + a.actionVal} />
          <div className="auto-connector"></div>
          <AutoNode icon="&#10003;" color="#c0392b" label="COMPLETED" value="Run once per person" />
        </div>
      </>
    );
  }
  if (kind === 'createPlan') return <CreatePlan A={A} />;
  if (kind === 'createAuto') return <CreateAuto A={A} />;
  if (kind === 'template') {
    const t = arg ? byId(G.TEMPLATES, arg) : null;
    const save = () => {
      const name = (val('tplNameInput') || '').trim(), subj = (val('tplSubjInput') || '').trim(), body = (val('tplBodyInput') || '').trim();
      if (!name) { fubToast('Give the template a name first.'); return; }
      if (t) { t.name = name; t.subject = subj; t.preview = body; }
      else G.TEMPLATES.push({ id: Math.max(0, G.TEMPLATES.reduce((m, x) => Math.max(m, x.id), 0)) + 1, name, subject: subj, preview: body, usedIn: 0 });
      A.closeFubModal();
      fubToast('Template ' + (arg ? 'updated' : 'created') + '. Training only, this does not save anywhere real.');
    };
    return (
      <>
        <Close A={A} />
        <h3>{t ? 'Edit Email Template' : 'New Email Template'}</h3><div className="sub">{t ? 'Used in ' + t.usedIn + ' action plan' + (t.usedIn === 1 ? '' : 's') : 'Use merge fields like %contact_first_name% to personalize it'}</div>
        <div className="fub-field"><label>Name</label><input id="tplNameInput" defaultValue={t ? t.name : ''} placeholder="e.g. Open House Follow Up" /></div>
        <div className="fub-field"><label>Subject</label><input id="tplSubjInput" defaultValue={t ? t.subject : ''} placeholder="e.g. Great meeting you, %contact_first_name%!" /></div>
        <div className="fub-field"><label>Body</label><textarea id="tplBodyInput" rows="6" placeholder="Hi %contact_first_name%, ..." defaultValue={t ? t.preview : ''}></textarea></div>
        <Actions A={A} label="Save" save={save} />
      </>
    );
  }
  if (kind === 'settings') {
    const me = A.tdMe;
    return (
      <>
        <Close A={A} />
        <h3>Settings</h3><div className="sub">Your profile in this Test Drive account</div>
        <div className="fub-field"><label>Name</label><input defaultValue={me ? me.name : 'Associate'} /></div>
        <div className="fub-field"><label>Login Email</label><input defaultValue={me ? me.email : ''} /></div>
        <div className="fub-field"><label>Time Zone</label><select><option>Pacific Time (GMT-07:00)</option><option>Mountain Time (GMT-06:00)</option><option>Central Time (GMT-05:00)</option><option>Eastern Time (GMT-04:00)</option></select></div>
        <Actions A={A} label="Save" save={() => { fubToast(TRAINING); A.closeFubModal(); }} />
      </>
    );
  }
  return null;
}

/* Add Action Plan: steps added and removed on the spot, as the real builder does */
const STEP_FIELDS = {
  email: (G) => <><div className="fub-field"><label>Email Template</label><select data-f="templateId">{G.TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
    <div className="fub-field"><label>From</label><select data-f="from"><option>Agent assigned to the contact</option><option>Paula Aragone</option><option>Dana Ruiz</option></select></div></>,
  task: () => <><div className="fub-field"><label>Task Name</label><input data-f="taskName" placeholder="Task, e.g. Call the lead" /></div>
    <div className="fub-field"><label>Task Type</label><select data-f="taskType"><option>Follow Up</option><option>Call</option><option>Email</option><option>Text</option></select></div>
    <div className="fub-field"><label>Assign To</label><select data-f="assignTo"><option>Agent assigned to the contact</option><option>Paula Aragone</option><option>Dana Ruiz</option></select></div></>,
  stage: (G) => <div className="fub-field"><label>Stage</label><select data-f="stage">{G.ALL_STAGES.map((s) => <option key={s}>{s}</option>)}</select></div>,
  note: () => <div className="fub-field"><label>Note</label><textarea data-f="note" rows="2" placeholder="Note text"></textarea></div>,
  tag: () => <div className="fub-field"><label>Tag</label><input data-f="tag" placeholder="e.g. Hot Lead" /></div>
};
function PlanStep({ G, remove }) {
  const [action, setAction] = useState('task');
  const [days, setDays] = useState(0);
  return (
    <div className="ap-step" data-action={action}>
      <div className="ap-step-top">
        <span className="ap-step-when" data-when="">{stepWhenLabel(days)}</span>
        <span className="ap-step-run">Run <input type="number" min="0" data-f="days" defaultValue="0" onInput={(e) => setDays(parseInt(e.target.value, 10) || 0)} /> days after the previous step</span>
        <button type="button" className="ap-step-del" onClick={remove} aria-label="Remove step">&times;</button>
      </div>
      <div className="ap-step-body">
        <label>Action</label>
        <select data-f-action="" value={action} onChange={(e) => setAction(e.target.value)}><option value="task">Create task</option><option value="email">Send email</option><option value="stage">Change stage</option><option value="note">Add note</option><option value="tag">Add tag(s)</option></select>
        <div className="ap-step-fields" key={action}>{STEP_FIELDS[action](G)}</div>
      </div>
    </div>
  );
}
function CreatePlan({ A }) {
  const { G, fubToast } = A;
  const [steps, setSteps] = useState([1]);
  const uid = useRef(1);
  const box = useRef(null);
  function create() {
    const name = (val('planNameInput') || '').trim();
    if (!name) { fubToast('Give your action plan a name first.'); return; }
    const rows = box.current.querySelectorAll('.ap-step');
    if (!rows.length) { fubToast('Add at least one step first.'); return; }
    const category = val('planCategoryInput');
    const out = [];
    const f = (row, k) => row.querySelector('[data-f="' + k + '"]').value;
    rows.forEach((row) => {
      const action = row.dataset.action;
      const step = { days: parseInt(f(row, 'days'), 10) || 0, action };
      if (action === 'email') { step.templateId = parseInt(f(row, 'templateId'), 10); step.from = f(row, 'from'); }
      else if (action === 'task') { step.taskName = (f(row, 'taskName') || '').trim() || 'Follow up'; step.taskType = f(row, 'taskType'); step.assignTo = f(row, 'assignTo'); }
      else if (action === 'stage') step.stage = f(row, 'stage');
      else if (action === 'note') step.note = (f(row, 'note') || '').trim() || 'Note';
      else if (action === 'tag') step.tag = (f(row, 'tag') || '').trim() || 'Tag';
      out.push(step);
    });
    G.ACTION_PLANS.push({ id: Math.max(0, G.ACTION_PLANS.reduce((m, p) => Math.max(m, p.id), 0)) + 1, name, category, steps: out });
    A.closeFubModal();
    fubToast('Action plan "' + name + '" created. Training only, this teaches the real create flow but does not save anywhere real.');
  }
  return (
    <>
      <Close A={A} />
      <h3>Add Action Plan</h3><div className="sub">Build a sequence of steps, just like the real Action Plan builder.</div>
      <div className="fub-field"><label>Name</label><input id="planNameInput" placeholder="e.g. New Buyer Lead Follow Up" /></div>
      <div className="fub-field"><label>Category</label><select id="planCategoryInput"><option>Buyer Leads</option><option>Seller Leads</option><option>Past Clients</option><option>Just Listed</option><option>General</option></select></div>
      <label className="ap-check"><input type="checkbox" defaultChecked /> Automatically pause this action plan when the lead responds</label>
      <label className="ap-check"><input type="checkbox" /> Include all email addresses for email steps</label>
      <label className="ap-check"><input type="checkbox" defaultChecked /> Share with everyone</label>
      <div id="draftStepsContainer" className="ap-steps" ref={box}>{steps.map((k) => <PlanStep key={k} G={G} remove={() => setSteps((s) => s.filter((x) => x !== k))} />)}</div>
      <button type="button" className="fub-dd-btn" onClick={() => setSteps((s) => s.concat(++uid.current))}>+ Add Step</button>
      <Actions A={A} label="Create Action Plan" save={create} />
    </>
  );
}

/* New Automation: pick a trigger card, its value, an action card and its value */
function CreateAuto({ A }) {
  const { G, fubToast } = A;
  const [d, setD] = useState({ trigger: null, triggerVal: null, action: null, actionVal: null });
  const noteIn = useRef(null);
  const t = d.trigger ? G.AUTO_TRIGGERS.filter((x) => x.key === d.trigger)[0] : null;
  const a = d.action ? G.AUTO_ACTIONS.filter((x) => x.key === d.action)[0] : null;
  const ready = !!(d.trigger && d.action && d.actionVal && (!t.needsValue || d.triggerVal));
  const pick = (o) => <select onChange={(e) => { if (e.target.value) o.set(e.target.value); }}><option value="">Choose&hellip;</option>{o.options().map((x) => <option key={x}>{x}</option>)}</select>;
  let body;
  if (!t) {
    body = <div className="auto-card-grid">{G.AUTO_TRIGGERS.map((x) => (
      <div key={x.key} className={cx('auto-card', x.disabled && 'disabled')} onClick={() => (x.disabled ? fubToast(x.disabledMsg) : setD({ ...d, trigger: x.key, triggerVal: null }))}><div className="dot" style={{ background: x.color }} {...H(x.icon)} /><span>{x.label}</span></div>))}</div>;
  } else if (t.needsValue && !d.triggerVal) {
    body = <div className="auto-value-pick"><label>{t.valueLabel}</label>{pick({ options: t.options, set: (v) => setD({ ...d, triggerVal: v }) })}</div>;
  } else {
    let rest;
    if (!a) {
      rest = <><div className="auto-build-label">+ Add action</div><div className="auto-card-grid">{G.AUTO_ACTIONS.map((x) => (
        <div key={x.key} className="auto-card" onClick={() => setD({ ...d, action: x.key, actionVal: null })}><div className="dot" style={{ background: x.color }} {...H(x.icon)} /><span>{x.label}</span></div>))}</div></>;
    } else if (a.needsValue && !d.actionVal) {
      rest = a.isText
        ? <div className="auto-value-pick"><label>{a.valueLabel}</label><input id="autoActionValInput" ref={noteIn} placeholder="Note text" />
          <button type="button" className="fub-dd-btn" style={{ marginTop: 8 }} onClick={() => { const v = noteIn.current.value; if (v) setD({ ...d, actionVal: v }); }}>Set</button></div>
        : <div className="auto-value-pick"><label>{a.valueLabel}</label>{pick({ options: a.options, set: (v) => setD({ ...d, actionVal: v }) })}</div>;
    } else {
      rest = <><AutoNode icon={a.icon} color={a.color} label={a.label.toUpperCase()} value={(a.key === 'plan' ? 'Start ' : '') + d.actionVal} /><div className="auto-connector"></div>
        <AutoNode icon="&#10003;" color="#c0392b" label="COMPLETED" value="Run once per person" /></>;
    }
    body = <><AutoNode icon={t.icon} color={t.color} label={t.label.toUpperCase()} value={d.triggerVal || 'Any'} /><div className="auto-connector"></div>{rest}</>;
  }
  function create() {
    const name = (val('autoNameInput') || '').trim() || 'Untitled automation';
    G.AUTOMATIONS.push({ id: Math.max(0, G.AUTOMATIONS.reduce((m, x) => Math.max(m, x.id), 0)) + 1, name, triggerType: t.label, triggerVal: d.triggerVal || '', actionType: a.label, actionVal: d.actionVal, timesRun: 0, enabled: true });
    A.closeFubModal();
    fubToast('Automation "' + name + '" created and turned on. Training only, this teaches the real create flow but does not save anywhere real.');
  }
  return (
    <>
      <Close A={A} />
      <h3>New Automation</h3><div className="sub">Pick what should trigger this automation and what should happen, just like the real Automations builder.</div>
      <div className="fub-field"><label>Automation Name</label><input id="autoNameInput" placeholder="e.g. New Lead Auto-Start" /></div>
      <div id="autoBuilderArea"><div className="auto-build-label">Start automation when any of these events occur</div><div className="auto-flow">{body}</div></div>
      <div className="modal-actions"><button className="btn-cancel" type="button" onClick={A.closeFubModal}>Cancel</button>
        <button className="btn-save" type="button" id="autoSaveBtn" disabled={!ready} onClick={create}>Save</button></div>
    </>
  );
}

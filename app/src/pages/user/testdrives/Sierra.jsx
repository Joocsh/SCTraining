/* ══════════════════════════════════════════════════════════
   Sierra test drive (was testdrive-sierra.html): eight stops through a
   practice copy of the Sierra Interactive CRM, a coach panel with the tasks
   of each stop, free roam through the other tabs, and a final quiz.

   The plain page drew four parts with innerHTML (the work area, the coach,
   the top tabs and the trip bar), each only when its render function was
   called. Here each part is a component drawn again, fresh, when that same
   function is called (its key changes, so what was typed in it is gone, as
   before) and left as it is otherwise. The case itself lives in one object
   (G), changed by the same functions as before.
   ══════════════════════════════════════════════════════════ */
import { Fragment, memo, useEffect, useReducer, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Page from '../../../components/Page.jsx';
import { CSS } from '../../../lib/css.js';
import css from './sierra.css?raw';
import { useTour } from './Tour.jsx';
import { blogPosts, dialerNumber, dialerTeammates, fresh, funnelStages, pondActivity, quiz, smsTemplates, stopsMeta, teamUsers, templates, topTabs, voicemailDrops } from './sierra-data.js';

const FONTS = 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap';
const cx = (...a) => a.filter(Boolean).join(' ');

const TOUR_STEPS = [
  { title: 'Welcome to the Sierra Test Drive', text: 'This is a practice copy of Sierra Interactive, the CRM your team runs on. The tour shows you the layout before you start working leads. It takes about a minute and you can skip it at any time.', target: null },
  { title: 'Your route through the test drive', text: 'The bar at the top tracks where you are: which stop you are on, how many tasks you have cleared, and the odometer. Work the stops in order and it adds up to a full day in the CRM.', target: '.hud' },
  { title: 'The Sierra utility bar', text: 'The Sierra logo takes you home. Next to it are lead search, Ask Sierra for quick answers, and on the right your resources, users, settings, inbox, and profile.', target: '.sierra-utility' },
  { title: 'Ask Sierra', text: 'Sierra’s built in assistant. In the real product this is where you ask questions about a lead or your pipeline without digging through screens.', target: '.ask-sierra' },
  { title: 'Main navigation', text: 'The tabs that move you between the dashboard, leads, and the rest of the CRM. They highlight as you advance through the stops.', target: '#sierraNav' },
  { title: 'The work area', text: 'Everything you actually do happens here: the dashboard, lead lists, and lead records. It changes with each stop on your route.', target: '#main' },
  { title: 'Your coach', text: 'The panel on the right tells you what to do at each stop and checks your work as you go. When you get stuck, read this first.', target: '#coach' },
  { title: 'You are ready to drive', text: 'Follow the coach through the eight stops. Nothing here touches a real lead, so click freely. Replay this tour any time from the bar at the top.', target: null }
];

function newCase() {
  return {
    ...fresh(),
    currentStop: 1, selectedLeadId: null, activeTab: 'summary', dashboardFilter: 'all', managerView: false, suggestPicks: new Set(),
    freeform: null, contentSub: 'pages', pondView: 'ponds', openPondId: null, quizIndex: 0, quizScore: 0,
    tagsMgrOpen: false, tagsMgrSearch: '', tagsMgrCategory: '', showTxnForm: false, tagAddOpen: false, newTagColor: '#46599B',
    callState: 'idle', selectedDisposition: '', callSeconds: 0, callTimer: null, dialerTab: 'call', recordingOn: true,
    dialerDraftText: '', vmDropSent: false, transferTarget: '', reportRange: 'Last 30 days', openFunnelStage: null,
    selectedTemplate: null, selectedAudience: 'Warm',
    v: { main: 0, coach: 0, nav: 0 }, top: { stopNum: '1', stopName: 'Orientation', progress: '0 / 10 tasks', odo: '000000' },
    toast: { text: '', show: false }
  };
}

export default function SierraTestDrive() {
  const ref = useRef(null);
  if (!ref.current) ref.current = newCase();
  const G = ref.current;
  const [, bump] = useReducer((x) => x + 1, 0);
  const timers = useRef(new Set());
  const draw = (fn) => { fn(); flushSync(bump); };
  const tour = useTour({ key: 'sc_tour_sierra_v2', steps: TOUR_STEPS });

  /* ── the plain page's functions ── */
  const allTasksFlat = () => Object.values(G.tasksByStop).flat();
  const completedCount = () => allTasksFlat().filter((t) => t.done).length;
  const totalTasks = () => allTasksFlat().length;
  const getLead = () => G.leads.find((l) => l.id === (G.selectedLeadId || 1));
  const later = (fn, ms) => { const t = setTimeout(() => { timers.current.delete(t); fn(); }, ms); timers.current.add(t); return t; };

  function updateTopbar() {
    draw(() => {
      const miles = completedCount() * 90 + (G.currentStop - 1) * 45;
      G.top = {
        stopNum: G.freeform ? '—' : String(G.currentStop),
        stopName: G.freeform ? freeformLabel(G.freeform) + ' (free roam)' : stopsMeta[G.currentStop - 1].name,
        progress: `${completedCount()} / ${totalTasks()} tasks`,
        odo: String(miles).padStart(6, '0')
      };
    });
  }
  function toast(msg) {
    draw(() => { G.toast = { text: msg, show: true }; });
    clearTimeout(G.toastT);
    G.toastT = setTimeout(() => draw(() => { G.toast = { ...G.toast, show: false }; }), 2400);
  }
  function markTask(id) {
    const t = allTasksFlat().find((x) => x.id === id);
    if (t && !t.done) { t.done = true; toast('✓ Task logged'); updateTopbar(); renderCoach(); }
  }
  function renderMain() {
    draw(() => {
      /* the lead record's view set the tab it showed */
      if (!G.freeform && G.currentStop === 3) G.activeTab = 'summary';
      if (!G.freeform && G.currentStop === 4) G.activeTab = G.activeTab === 'summary' ? 'plans' : G.activeTab;
      G.v = { ...G.v, main: G.v.main + 1 };
    });
  }
  const renderCoach = () => draw(() => { G.v = { ...G.v, coach: G.v.coach + 1 }; });
  const renderNav = () => draw(() => { G.v = { ...G.v, nav: G.v.nav + 1 }; });

  function goStop(n) {
    if (n !== 5 && G.callTimer) { clearInterval(G.callTimer); G.callTimer = null; G.callState = 'idle'; }
    G.freeform = null;
    G.currentStop = n;
    if (n === 2) G.selectedLeadId = null;
    updateTopbar(); renderMain(); renderCoach(); renderNav();
    const main = document.getElementById('main'); if (main) main.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function goFreeform(id) {
    if (G.callTimer) { clearInterval(G.callTimer); G.callTimer = null; G.callState = 'idle'; }
    G.freeform = id;
    updateTopbar(); renderMain(); renderCoach(); renderNav();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function clickTopTab(t) {
    if (t === 'LEADS') goStop(2);
    else if (t === 'SAVED SEARCHES') goFreeform('savedsearches');
    else if (t === 'LISTINGS') goFreeform('listings');
    else if (t === 'CONTENT') goFreeform('content');
    else if (t === 'BLOG') goFreeform('blog');
    else if (t === 'USERS') goFreeform('users');
    else if (t === 'REPORTING') goStop(7);
  }
  function advanceFromNoTask() { if (G.currentStop === stopsMeta.length) return; goStop(G.currentStop + 1); }

  const A = {
    G, toast, goStop, goFreeform, clickTopTab, advanceFromNoTask, getLead, totalTasks,
    toggleManager() { G.managerView = !G.managerView; renderMain(); },
    setFilter(v) { G.dashboardFilter = v; if (v === 'new') markTask('filterHot'); renderMain(); renderCoach(); },
    clickLead(id) { G.selectedLeadId = id; G.activeTab = 'summary'; if (G.currentStop === 2) { markTask('openLead'); goStop(3); return; } renderMain(); },
    switchTab(id) {
      G.activeTab = id;
      if (G.currentStop === 4) { if (id === 'plans') markTask('viewPlans'); if (id === 'properties') markTask('viewProps'); if (id === 'searches') markTask('viewSearches'); }
      renderMain(); renderCoach();
    },
    toggleTagAdd() { G.tagAddOpen = !G.tagAddOpen; renderMain(); },
    toggleConsent(ch) { const l = getLead(); l.consent[ch] = !l.consent[ch]; if (ch === 'call' && G.currentStop === 3) markTask('toggleConsent'); renderMain(); renderCoach(); },
    addTag(input) {
      const val = input.value.trim(); if (!val) return;
      const l = getLead();
      if (l.tags.includes(val)) { toast('That tag is already applied'); return; }
      l.tags.push(val); input.value = '';
      if (G.currentStop === 3) markTask('addTag');
      renderMain(); renderCoach();
    },
    removeTag(name) {
      const l = getLead();
      if (tagMeta(name).locked) { toast('\u{1F512} Agents can\'t un-apply this tag'); return; }
      l.tags = l.tags.filter((t) => t !== name);
      renderMain(); renderCoach();
    },
    toggleTagsMgr() { G.tagsMgrOpen = !G.tagsMgrOpen; renderMain(); },
    setTagSearch(v) { G.tagsMgrSearch = v; renderMain(); },
    setTagCategoryFilter(v) { G.tagsMgrCategory = v; renderMain(); },
    pickNewTagColor(c) { G.newTagColor = c; },
    createLibraryTag(name0, cat) {
      const name = name0.trim();
      if (!name) { toast('Give the tag a name first'); return; }
      if (G.tagLibrary.some((t) => t.name.toLowerCase() === name.toLowerCase())) { toast('A tag with that name already exists'); return; }
      G.tagLibrary.push({ name, category: cat || null, color: G.newTagColor, locked: false });
      toast(`✓ "${name}" added to Lead Tags`);
      renderMain();
    },
    logNote(v) {
      const val = v.trim(); if (!val) return;
      getLead().timeline.unshift({ type: 'note', who: 'You', when: 'just now', body: val });
      if (G.currentStop === 3) markTask('logNote');
      renderMain(); renderCoach();
    },
    changeStatus(val) {
      if (!val) return;
      getLead().status = val;
      toast(`Status updated to "${val}"`);
      if (G.currentStop === 3) markTask('changeStatus');
      if (val === 'Closed') G.showTxnForm = true;
      renderMain(); renderCoach();
    },
    openTxnForm() { G.showTxnForm = true; renderMain(); },
    cancelTxnForm() { G.showTxnForm = false; renderMain(); },
    saveTransaction(date, amount, leadType) {
      const l = getLead();
      if (!date || !amount) { toast('Add a date and amount first'); return; }
      l.transactions.unshift({ date, amount, leadType });
      l.timeline.unshift({ type: 'note', who: 'You', when: 'just now', body: `Transaction logged — $${Number(amount).toLocaleString()} (${leadType}), reflected in Lead Source Reporting.` });
      G.showTxnForm = false;
      toast('✓ Transaction saved — reflected in Lead Source Reporting');
      renderMain(); renderCoach();
    },
    createTask(v) {
      if (!v.trim()) { toast('Write a task first'); return; }
      toast('✓ Task created and assigned to you');
      if (G.currentStop === 3) markTask('addTask');
      renderMain(); renderCoach();
    },
    togglePick(id) { if (G.suggestPicks.has(id)) G.suggestPicks.delete(id); else G.suggestPicks.add(id); renderMain(); },
    sendSuggestList() {
      if (G.suggestPicks.size < 2) { toast('Pick at least 2 homes first'); return; }
      toast(`✓ List sent to ${getLead().name}`);
      if (G.currentStop === 4) markTask('sendSuggest');
      renderCoach();
    },
    /* the dialer */
    setDialerTab(t) { G.dialerTab = t; renderMain(); },
    placeCall() {
      G.callState = 'ringing'; renderMain();
      later(() => {
        G.callState = 'connected'; G.callSeconds = 0; renderMain();
        G.callTimer = setInterval(() => { G.callSeconds++; if (G.currentStop === 5) renderMain(); }, 1000);
      }, 1200);
      if (G.currentStop === 5) markTask('placeCall');
      renderCoach();
    },
    endCall() { clearInterval(G.callTimer); G.callState = 'wrapped'; renderMain(); },
    pickDisposition(d) { G.selectedDisposition = d; renderMain(); },
    saveDisposition(note0) {
      if (!G.selectedDisposition) { toast('Pick a disposition first'); return; }
      const note = note0.trim();
      getLead().timeline.unshift({ type: 'call', who: 'You', when: 'just now', body: `${G.selectedDisposition}${note ? ' — ' + note : ''}` });
      toast('✓ Call logged to timeline');
      G.callState = 'idle';
      if (G.currentStop === 5) markTask('logDisposition');
      renderMain(); renderCoach();
    },
    useSmsTemplate(i) { G.dialerDraftText = smsTemplates[i].body.replace('{first}', getLead().name.split(' ')[0]); renderMain(); },
    sendDialerText(box) {
      const msg = box ? box.value.trim() : '';
      if (!msg) { toast('Write a message first'); return; }
      getLead().timeline.unshift({ type: 'text', who: 'You', when: 'just now', body: msg });
      G.dialerDraftText = '';
      toast('✓ Text sent and logged to timeline');
      renderMain(); renderCoach();
    },
    dropVoicemail(name) {
      getLead().timeline.unshift({ type: 'call', who: 'You', when: 'just now', body: `Voicemail Drop — "${name}"` });
      G.vmDropSent = true; toast('✓ Voicemail dropped'); renderMain(); renderCoach();
    },
    startTransfer(name) {
      getLead().timeline.unshift({ type: 'call', who: 'You', when: 'just now', body: `Call transferred to ${name}` });
      G.transferTarget = name; toast(`✓ Transferred to ${name}`); renderMain(); renderCoach();
    },
    /* lead ponds */
    setPondView(v) { G.pondView = v; renderMain(); },
    togglePond(id) { G.openPondId = G.openPondId === id ? null : id; renderMain(); },
    moveToPond(pondId, selectEl) {
      if (!pondId) return;
      const l = getLead(), pond = G.ponds.find((p) => p.id === pondId);
      pond.leads.push({ id: 'p' + Date.now(), name: l.name, source: l.source, state: 'Not Working', agent: null });
      toast(`✓ ${l.name} moved to ${pond.name}`);
      if (selectEl) selectEl.value = '';
      /* (any stop: his record is only shown at stops 3 and 4, so the Stop 6 task could not be done) */
      if (l.id === 1 && pondId === 'unclaimed') markTask('moveToPond');
      renderCoach();
    },
    approveClaim(pondId, leadId) {
      const pl = G.ponds.find((p) => p.id === pondId).leads.find((l) => l.id === leadId);
      pl.state = 'Claimed';
      toast(`✓ Approved — ${pl.name} is now owned by ${pl.agent}`);
      if (G.currentStop === 6 && leadId === 'p2') markTask('approveClaim');
      renderMain(); renderCoach();
    },
    denyClaim(pondId, leadId) {
      const pl = G.ponds.find((p) => p.id === pondId).leads.find((l) => l.id === leadId);
      pl.state = 'Not Working'; pl.agent = null; pl.note = '';
      toast('Claim denied — returned to Not Working'); renderMain(); renderCoach();
    },
    returnToPond(pondId, leadId) {
      const pl = G.ponds.find((p) => p.id === pondId).leads.find((l) => l.id === leadId);
      pl.state = 'Not Working'; pl.agent = null;
      toast('Lead returned to the pond — visible to all agents with access again'); renderMain(); renderCoach();
    },
    createPond() {
      const n = G.ponds.length + 1;
      G.ponds.push({ id: 'pond' + n, name: 'New Pond ' + n, description: 'Describe this pond\'s purpose — e.g. “Hot Inbound” or “Sphere of Influence.”',
        agentsAccess: 'All Agents', defaultManager: 'Jordan Blake', timeLimitHours: 24, inboundAction: 'Do nothing', leads: [] });
      toast('✓ New pond created — customize its settings'); renderMain();
    },
    togglePondSetting(key) { G.pondSettings[key] = !G.pondSettings[key]; renderMain(); },
    toggleContactMethod(ch) { G.pondSettings.contact[ch] = !G.pondSettings.contact[ch]; renderMain(); },
    setMaxWorking(v) {
      G.pondSettings.maxWorking = Math.max(1, parseInt(v, 10) || 1);
      toast('✓ Max working leads updated');
      if (G.currentStop === 6 && G.pondSettings.maxWorking === 5) markTask('setMaxWorking');
      renderMain(); renderCoach();
    },
    setIncomingRouting(v) { G.pondSettings.incomingRouting = v; toast('✓ Setting saved'); },
    /* reports */
    toggleFunnelStage(id) { G.openFunnelStage = G.openFunnelStage === id ? null : id; if (G.currentStop === 7) markTask('viewFunnel'); renderMain(); renderCoach(); },
    changeReportRange(v) { G.reportRange = v; if (G.currentStop === 7 && v !== 'Last 30 days') markTask('changeRange'); renderMain(); renderCoach(); },
    /* content and settings */
    setContentSub(s) { G.contentSub = s; renderMain(); },
    togglePage(i) { G.sitePages[i].published = !G.sitePages[i].published; renderMain(); },
    pickTemplate(id) { G.selectedTemplate = id; renderMain(); },
    setAudience(v) { G.selectedAudience = v; renderMain(); },
    sendCampaign() {
      if (!G.selectedTemplate) { toast('Choose a template first'); return; }
      toast(`✓ Campaign sent to ${G.leads.filter((l) => G.selectedAudience === 'All' || l.status === G.selectedAudience).length} leads`);
    },
    toggleNotif(key) { G.notifPrefs[key] = !G.notifPrefs[key]; renderMain(); },
    saveSignature(v) { G.signature = v; toast('✓ Signature saved'); },
    setWorkingHours(v) { G.workingHours = v; toast('Working hours updated'); },
    /* the final quiz: the next question after 1.6 s */
    answered(i) { if (i === quiz[G.quizIndex].correct) G.quizScore++; later(() => { G.quizIndex++; renderMain(); }, 1600); }
  };
  function tagMeta(name) { return G.tagLibrary.find((t) => t.name === name) || { name, category: null, color: '#5B6774', locked: false }; }
  A.tagMeta = tagMeta;
  A.leadsWithTag = (name) => G.leads.filter((l) => l.tags.includes(name)).length;
  const act = useRef(A); act.current = A;

  /* START: no landing screen, straight into Stop 1; the tour waits a beat */
  useEffect(() => {
    goStop(1);
    let t = null;
    if (!tour.seen()) t = setTimeout(() => tour.start(), 350);
    const tm = timers.current;
    return () => { clearTimeout(t); tm.forEach(clearTimeout); clearInterval(G.callTimer); clearTimeout(G.toastT); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Page title="Sierra Test Drive · SkillCloud Academy" css={[CSS.tour, FONTS, CSS.topbar]}>
      <style>{css}</style>
      <header className="scbar">
        <a className="scbar-back" href="index.html#test-drive" onClick={() => tour.reset()}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9.5 3.5 5 8l4.5 4.5" /></svg><span>Test Drive</span></a>
        <span className="scbar-id"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" /></svg><span className="scbar-name">SkillCloud</span></span>
        <span className="scbar-sep">/</span>
        <span className="scbar-ctx">Sierra<em>Test drive</em></span>
        <div className="scbar-right">
          <button type="button" className="scbar-act" onClick={() => tour.start()}>&#9654; Replay tour</button>
          <span className="scbar-safe"><i></i>Practice sandbox<span>&middot; nothing is saved</span></span>
        </div>
      </header>

      <div id="app" className="screen active">
        <div className="hud">
          <div className="hud-left">
            <span className="hud-tag">Test Drive</span>
            <span className="hud-stop">Stop <b id="stopNum">{G.top.stopNum}</b> of <b id="stopTotal">8</b> — <b id="stopName">{G.top.stopName}</b></span>
          </div>
          <div className="hud-right">
            <span className="hud-progress" id="tbProgress">{G.top.progress}</span>
            <div className="odometer"><span className="label">Odometer</span><span className="digits mono" id="odoDigits">{G.top.odo}</span><span className="label">mi</span></div>
          </div>
        </div>

        <div className="sierra-utility">
          <div className="s-logo"><img src="assets/img/logo-sierra.svg" alt="Sierra Interactive" /></div>
          <div className="s-search"><input placeholder="Search Leads" disabled /><button>🔍</button></div>
          <div className="ask-sierra">💡 Ask Sierra <span className="kbd">Ctrl + K</span></div>
          <div className="s-util-right">
            <div className="s-ic" title="Resources">📖</div>
            <div className="s-ic" onClick={() => goFreeform('users')} title="Users">👥</div>
            <div className="s-ic" onClick={() => goFreeform('settings')} title="Account Settings">⚙️</div>
            <div className="s-inbox" title="Inbox"><span style={{ fontSize: '16px' }}>🔔</span> Inbox <span className="badge">12</span></div>
            <div className="s-avatar" onClick={() => goFreeform('settings')}>VA</div>
          </div>
        </div>
        <div className="sierra-nav" id="sierraNav"><Nav key={G.v.nav} v={G.v.nav} act={act} /></div>

        <div className="app-body">
          <div className="main-wrap">
            <div className="main" id="main"><Main key={G.v.main} v={G.v.main} act={act} /></div>
            <div className="coach" id="coach"><Coach key={G.v.coach} v={G.v.coach} act={act} /></div>
          </div>
        </div>
      </div>

      <div id="toast" className={G.toast.show ? 'show' : undefined}>{G.toast.text}</div>
      {tour.element}
    </Page>
  );
}

function freeformLabel(id) {
  return { savedsearches: 'Saved Searches', listings: 'Listings', content: 'Content', blog: 'Blog', users: 'Users', settings: 'Account Settings' }[id] || id;
}
const statusClass = (s) => s.toLowerCase().replace(/\s+/g, '-');
const iconFor = (type) => ({ call: '📞', email: '✉', note: '📝', site: '🌐', text: '💬' }[type] || '•');
const initials = (name) => name.split(' ').map((w) => w[0]).slice(0, 2).join('');

/* ── the top tabs ── */
const Nav = memo(function Nav({ act }) {
  const A = act.current, G = A.G;
  const active = G.freeform ? ({ savedsearches: 'SAVED SEARCHES', listings: 'LISTINGS', content: 'CONTENT', blog: 'BLOG' }[G.freeform] || null) : stopsMeta[G.currentStop - 1].nav;
  return topTabs.map((t) => <button key={t} className={cx('snav-tab', t === active && 'active')} onClick={() => act.current.clickTopTab(t)}>{t}</button>);
});

/* ── the coach panel ── */
const FREEFORM_COPY = {
  savedsearches: 'Every saved search across your leads lands here. Converting one into an E-Alert means the lead gets notified the moment a new match hits the market — no manual work required.',
  listings: 'Every active listing your team represents, pulled straight from the MLS feed. Useful when a lead asks about a property you don\'t recognize by address.',
  content: 'Website Pages controls what leads see when they land on your site. Campaigns is where one-off marketing sends live — separate from the automated Action Plan touches.',
  blog: 'Blog posts feed your site\'s SEO and give you something fresh to share with nurture leads who aren\'t ready for a call yet.',
  users: 'Every teammate with CRM access — agents, ISAs, and VAs — along with their role and last login. Useful for admin tasks like confirming who owns a lead.',
  settings: 'Personal preferences: how you\'re notified about new leads, your email signature, and your working hours.'
};
const COACH_INTRO = {
  1: 'Every new hire starts here. Sierra is where your leads, listings, and follow-up all live — read the map, then hit the road.',
  2: 'The Leads Dashboard is the lot: every lead your team has, filterable by status, source, and activity. Fast filtering is how top agents avoid working the wrong lead first.',
  3: 'The Summary tab is command central for a lead — contact info, consent, tags, pipeline status, tasks, and the full communication timeline all live here.',
  4: 'Four more tabs round out the lead record. Each one answers a different question: what are they doing (Properties), what are they looking for (Searches), and how do you stay in front of them (Plans, Suggest).',
  5: 'The Dialer lets you call, text, drop a voicemail, or transfer a lead straight from their record — using your assigned Dialer number so your personal cell stays private. Every outcome logs automatically to the timeline.',
  6: 'Lead Ponds share leads across the team instead of assigning them one-by-one. Agents work a lead before they own it, limits and timeouts keep leads circulating, and you keep full visibility as the manager.',
  7: 'Reports turn all that activity into numbers your team lead actually looks at — response time and funnel conversion above all else.',
  8: 'One last checkpoint before you\'re cleared to work real leads.'
};

const Coach = memo(function Coach({ act }) {
  const A = act.current, G = A.G, stop = G.currentStop;
  if (G.freeform) {
    return (
      <>
        <div className="coach-eyebrow">Free roam</div>
        <h3>{freeformLabel(G.freeform)}</h3>
        <p className="coach-copy">{FREEFORM_COPY[G.freeform]}</p>
        <button className="coach-btn" onClick={() => act.current.goStop(stop)}>← Back to the test drive</button>
      </>
    );
  }
  const tasks = G.tasksByStop[stop], info = stopsMeta[stop - 1];
  if (!tasks) {
    return (
      <>
        <div className="coach-eyebrow">Trainer notes</div>
        <h3>{info.name}</h3>
        <p className="coach-copy">{COACH_INTRO[stop] || ''}</p>
        {stop === stopsMeta.length ? null : <button className="coach-btn" onClick={() => act.current.advanceFromNoTask()}>Continue →</button>}
      </>
    );
  }
  const done = tasks.filter((t) => t.done).length, firstUndone = tasks.find((t) => !t.done);
  return (
    <>
      <div className="coach-eyebrow">Trainer notes</div>
      <h3>{info.name}</h3>
      <p className="coach-copy">{COACH_INTRO[stop] || ''}</p>
      {tasks.map((t) => (
        <div key={t.id} className={cx('task', t.done ? 'done' : firstUndone && firstUndone.id === t.id && 'active')}>
          <div className="task-check">{t.done ? '✓' : ''}</div>
          <div className="task-body"><div className="t-title">{t.title}</div><div className="t-hint">{t.hint}</div></div>
        </div>
      ))}
      <button className="coach-btn" disabled={done < tasks.length} onClick={() => act.current.goStop(stop + 1)}>
        {done < tasks.length ? `Complete all tasks to continue (${done}/${tasks.length})` : 'Next stop →'}
      </button>
    </>
  );
});

/* ── the work area ── */
const Main = memo(function Main({ act }) {
  const A = act.current, G = A.G;
  const [local, setLocal] = useState({ swatch: 0, picked: null });
  const views = { savedsearches: SavedSearches, listings: Listings, content: Content, blog: Blog, users: Users, settings: Settings };
  if (G.freeform && views[G.freeform]) return views[G.freeform]({ A, G });
  const stop = { 1: Orientation, 2: Dashboard, 3: LeadDetail, 4: LeadDetail, 5: Dialer, 6: LeadPonds, 7: Reports, 8: Final }[G.currentStop];
  return stop ? stop({ A, G, local, setLocal }) : null;
});

function Orientation() {
  return (
    <>
      <div className="section-head"><div><h2 className="display">Welcome to Sierra</h2>
        <div className="section-sub">Your real estate team's CRM — leads, listings, websites, and follow-up automation in one place.</div></div></div>
      <div className="orient-grid">
        <div className="card orient-card">
          <h3>What Sierra actually is</h3>
          <p>Sierra Interactive is the CRM and website platform your brokerage runs on. Leads come in from your website, ads, and referrals — Sierra captures them, and it's your job to work them well.</p>
          <ul className="orient-list">
            <li><b>01</b><span>Leads land in the <b>Leads Dashboard</b>, tagged with a source and a status.</span></li>
            <li><b>02</b><span>Each lead has a <b>Lead Detail Page</b> — the single place you'll spend most of your day.</span></li>
            <li><b>03</b><span><b>Action Plans</b> automate the first several touches so no lead goes cold on day one.</span></li>
            <li><b>04</b><span>You layer in the personal touch: calls, notes, curated listings, and timely follow-up.</span></li>
            <li><b>05</b><span><b>Lead Ponds</b> let managers share leads across a team before anyone owns them outright.</span></li>
          </ul>
        </div>
        <div className="card orient-card">
          <h3>How this test drive works</h3>
          <p>You'll move through 8 stops. Trainer notes on the right tell you exactly what to click. The top navigation matches the real platform — LEADS, SAVED SEARCHES, LISTINGS, CONTENT, BLOG, USERS, REPORTING — and every tab is unlocked, so feel free to explore beyond the guided stops.</p>
          <p style={{ marginTop: '12px' }}>Nothing here touches a real lead or sends a real message — it's a safe sandbox built to mirror Sierra's actual layout, so what you learn transfers directly to your real dashboard on day one.</p>
        </div>
      </div>
    </>
  );
}

function Dashboard({ A, G }) {
  const filterTask = G.tasksByStop[2][0], openTask = G.tasksByStop[2][1];
  const filtered = G.leads.filter((l) => {
    if (G.dashboardFilter === 'new') return l.status === 'New' || l.status === 'Hot';
    if (G.dashboardFilter === 'returning') return l.status === 'Warm' || l.status === 'Nurture';
    return true;
  });
  return (
    <>
      <div className="dash-title-row">
        <h1>Dashboard</h1>
        <div className="mgr-toggle">{'Manager View '}
          <button className={cx('toggle', G.managerView && 'on')} onClick={A.toggleManager}><span className="knob"></span></button>
          {' Agent View '}
        </div>
      </div>
      <div className="leads-subnav">
        <span className="lsub-tab active">All Leads</span>
        <span className="lsub-tab" onClick={() => A.goStop(6)}>Lead Ponds</span>
      </div>
      <div className="stat-row">
        <div className="card stat-card"><div className="stat-ic">🏠</div><div className="stat-num">72</div><div className="stat-lab">Pending<br />Inquiries</div></div>
        <div className="card stat-card"><div className="stat-ic">✉️</div><div className="stat-num">51</div><div className="stat-lab">Pending<br />Emails</div></div>
      </div>
      {!filterTask.done ? <div className="hint-banner pulse" style={{ width: 'fit-content' }}>↓ Try a filter pill below — set it to <b>New</b> leads (Marcus is Hot, which counts as New here).</div> : null}
      <div className="leads-head">
        <h3>Leads <span className="count">{G.leads.length}</span></h3>
        <span className="view-all">View All</span>
      </div>
      <div className="filter-row">
        <div className={cx('filter-pills', !filterTask.done && 'pulse')}>
          <button className={cx('f-pill', G.dashboardFilter === 'new' && 'active')} onClick={() => A.setFilter('new')}>{G.leads.filter((l) => l.status === 'New' || l.status === 'Hot').length + ' New'}</button>
          <button className={cx('f-pill', G.dashboardFilter === 'returning' && 'active')} onClick={() => A.setFilter('returning')}>{G.leads.filter((l) => l.status === 'Warm' || l.status === 'Nurture').length + ' Returning'}</button>
          <button className={cx('f-pill', G.dashboardFilter === 'all' && 'active')} onClick={() => A.setFilter('all')}>All</button>
        </div>
        <select className="select" disabled><option>Past Day</option></select>
      </div>
      {filtered.map((l) => (
        <div key={l.id} className={cx('card lead-card', l.id === 1 && filterTask.done && !openTask.done && 'pulse')} onClick={() => A.clickLead(l.id)}>
          <div className="lc-top">
            <div className="lc-id">
              <div className="lc-avatar">👤</div>
              <div><div className="lc-name">{l.name}</div><div className="lc-source">{'Lead Source: ' + l.source}</div></div>
            </div>
            <div className="lc-tags"><span className="pill type">{l.type}</span><span className={'pill ' + statusClass(l.status)}>{l.status}</span></div>
          </div>
          <div className="lc-meta">
            <span>{'📍 ' + l.area}</span>
            <span>{'💲 ' + l.price}</span>
            <span>{'🕑 ' + l.lastActive}</span>
          </div>
          <div className="lc-divider">{'Registered: ' + l.registered}</div>
          <div className="lc-agent"><span className="lc-agent-avatar">{l.agent === 'Unassigned' ? '—' : l.agent.split(' ').map((w) => w[0]).join('')}</span>{' ' + l.agent}</div>
        </div>
      ))}
    </>
  );
}

const LD_TABS = [{ id: 'summary', label: 'Summary' }, { id: 'plans', label: 'Plans' }, { id: 'properties', label: 'Properties' }, { id: 'searches', label: 'Searches' }, { id: 'suggest', label: 'Suggest' }];

function LeadDetail({ A, G, local, setLocal }) {
  const tab = G.activeTab, l = A.getLead();
  const s4 = G.tasksByStop[4];
  const needsTab = { plans: s4[0], properties: s4[1], searches: s4[2], suggest: s4[3] };
  const firstUnfinished = ['plans', 'properties', 'searches', 'suggest'].find((o) => !needsTab[o].done);
  return (
    <>
      <div className="ld-back" onClick={() => A.goStop(2)}>← Leads Dashboard</div>
      <div className="ld-head">
        <div className="ld-identity">
          <div className="avatar">{l.initials}</div>
          <div>
            <h2 className="display">{l.name}</h2>
            <div className="ld-meta"><span className="pill type">{l.type}</span><span className={'pill ' + statusClass(l.status)}>{l.status}</span>
              {'\n            '}<span>{l.price}</span>{' · '}<span>{l.area}</span></div>
          </div>
        </div>
        <div className="ld-actions">
          <span className="pf-link" style={{ fontSize: '12.5px', marginRight: '6px' }} onClick={() => A.goStop(2)}>Lead Dashboard</span>
          <button className="call-btn" onClick={() => A.goStop(5)}>📞 Call</button>
          <select className="pond-add-select" defaultValue="" onChange={(e) => A.moveToPond(e.target.value, e.target)}>
            <option value="">🌊 Add to Pond…</option>
            {G.ponds.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <div className="fish-menu" title="Quick actions">⋯</div>
        </div>
      </div>
      <div className="tabs">
        {LD_TABS.map((t) => {
          const pulse = G.currentStop === 4 && needsTab[t.id] && !needsTab[t.id].done && tab !== t.id && firstUnfinished === t.id;
          return <button key={t.id} className={cx('tab-btn', tab === t.id && 'active', pulse && 'pulse')} onClick={() => A.switchTab(t.id)}>{t.label}</button>;
        })}
      </div>
      {tab === 'summary' ? <SummaryTab A={A} G={G} l={l} local={local} setLocal={setLocal} /> : null}
      {tab === 'plans' ? <PlansTab l={l} /> : null}
      {tab === 'properties' ? <PropertiesTab l={l} /> : null}
      {tab === 'searches' ? <SearchesTab l={l} /> : null}
      {tab === 'suggest' ? <SuggestTab A={A} G={G} l={l} /> : null}
    </>
  );
}

const HIST_TITLE = { call: 'Call Logged', text: 'Text Sent', email: 'Email Activity', note: 'Note Added', site: 'Site Activity' };
const SWATCHES = ['#46599B', '#B14B32', '#3E6B63', '#F5A522', '#5B6774'];

function SummaryTab({ A, G, l, local, setLocal }) {
  const s3 = G.tasksByStop[3], on3 = G.currentStop === 3;
  const count = (type) => l.timeline.filter((t) => t.type === type).length;
  const task = useRef(null), note = useRef(null), tag = useRef(null), newName = useRef(null), newCat = useRef(null);
  const txDate = useRef(null), txAmount = useRef(null), txType = useRef(null);
  const filteredTags = G.tagLibrary.filter((t) => (!G.tagsMgrSearch || t.name.toLowerCase().includes(G.tagsMgrSearch.toLowerCase())) && (!G.tagsMgrCategory || t.category === G.tagsMgrCategory));
  return (
    <div className="sum-grid">
      <div className="pf-card">
        <div className="pf-band">
          <div className="pf-avatar">{l.initials}</div>
          <div className="pf-name">{l.name}</div>
          <div className="pf-source">Source: <span className="pf-link">{l.source}</span></div>
          <div className="pf-pills">
            <span className="pf-pill buy">{l.type === 'Buy' ? 'BUY' : 'SELL'}</span>
            <select className={cx('pf-pill status', on3 && !s3[3].done && 'pulse')} defaultValue="" onChange={(e) => A.changeStatus(e.target.value)} style={{ border: 'none', appearance: 'none', WebkitAppearance: 'none' }}>
              <option value="" disabled style={{ display: 'none' }}>{l.status}</option>
              <option value="Hot">Hot</option>
              <option value="Warm">Warm</option>
              <option value="New">New</option>
              <option value="Under Contract">Under Contract</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>
        <div className="pf-body">
          <div className="pf-sec-lab">Summary</div>
          <div className="pf-sec-lab" style={{ marginTop: '14px' }}>Agents</div>
          <div className="pf-row" style={{ borderTop: 'none' }}><span className="pk"><span className="pf-agent-tag">BUY</span></span><span className="pv">{l.buyAgent}</span></div>
          <div className="pf-row"><span className="pk"><span className="pf-agent-tag">SELL</span></span><span className="pv">{l.sellAgent}</span></div>
          <div className="pf-row"><span className="pk">Lender</span><span className="pv">{l.lender}</span></div>
          <div className="pf-row"><span className="pk">Collaborators</span><span className="pv">{l.collaborators}</span></div>

          <div className="pf-phone-row"><div className="pf-ic-circle">📞</div><div><div className="pf-phone-main">{l.phone}</div><div className="pf-sub-link" onClick={() => A.toast('Custom label editor is admin-only in this simulator')}>+ Custom Label</div></div></div>
          <div className="pf-phone-row"><div className={cx('pf-ic-circle', l.emailVerified && 'verified')}>{l.emailVerified ? '✓' : '✉'}</div><div className="pf-sub-link" style={{ color: 'var(--navy-3)', fontWeight: 600 }}>{l.email}</div></div>
          <div className="pf-phone-row"><div className="pf-ic-circle">🔗</div><div className="pf-link" onClick={() => A.toast('Would open lead in ' + l.connectedPlatform + ' (external, disabled in this simulator)')}>{'View on ' + l.connectedPlatform}</div></div>

          <div className="pf-sec-lab">Overview</div>
          <div className="pf-consent-row"><span className="pk" style={{ fontSize: '12.5px', color: 'var(--slate)' }}>Comms Consent</span><span className="pf-consent-history" onClick={() => A.toast('Opens the full consent change log')}>Comms Consent History</span></div>
          <div className="consent-row" style={{ padding: '6px 0' }}><span style={{ fontSize: '12px' }}>Text messages</span><button className={cx('toggle', l.consent.text && 'on')} onClick={() => A.toggleConsent('text')}><span className="knob"></span></button></div>
          <div className="consent-row" style={{ padding: '6px 0' }}><span style={{ fontSize: '12px' }}>Email</span><button className={cx('toggle', l.consent.email && 'on')} onClick={() => A.toggleConsent('email')}><span className="knob"></span></button></div>
          <div className={cx('consent-row', on3 && !s3[0].done && 'pulse')} style={{ padding: '6px 0' }}><span style={{ fontSize: '12px' }}>Phone calls</span><button className={cx('toggle', l.consent.call && 'on')} onClick={() => A.toggleConsent('call')}><span className="knob"></span></button></div>

          <div className="pf-sec-lab">Pipeline &amp; Tasks</div>
          <div className="note-box" style={{ marginTop: '4px' }}>
            <textarea id="taskInput" ref={task} placeholder="Create a follow-up task…" className={cx(on3 && !s3[4].done && 'pulse')}></textarea>
            <button onClick={() => A.createTask(task.current.value)}>Create Task</button>
          </div>
        </div>
      </div>

      <div>
        <div className="hist-head">
          <div><span className="hist-title">History</span><span className="hist-count">{l.timeline.length}</span></div>
          <div className="hist-filters">
            <span>≡ All</span><span>⭐ 0</span><span>{'✉ ' + count('email')}</span><span>{'📞 ' + count('call')}</span><span>{'📝 ' + count('note')}</span>
          </div>
        </div>
        <div className="hist-quicklog">
          <div className="note-box" style={{ margin: 0 }}>
            <textarea id="noteInput" ref={note} placeholder="Log a note about this lead…" className={cx(on3 && !s3[2].done && 'pulse')}></textarea>
            <button onClick={() => A.logNote(note.current.value)}>Log</button>
          </div>
        </div>
        {l.timeline.map((t, i) => (
          <div key={i} className="hist-card">
            <div className="hist-card-top">
              <div className="hist-card-title"><span className="hist-ic">{iconFor(t.type)}</span>{HIST_TITLE[t.type] || 'Activity'}</div>
              <div className="hist-card-meta"><span>{t.when}</span><span>☆</span></div>
            </div>
            <div className="hist-card-body">{t.body}</div>
          </div>
        ))}
        <div className="side-card" style={{ marginTop: '4px' }}>
          <div className="side-head"><span className="side-title">Lead Source Reporting</span></div>
          <p style={{ fontSize: '12px', color: 'var(--slate)', margin: '0 0 10px' }}>Transactions logged here roll up into Reporting by Lead Source.</p>
          {l.transactions.length ? l.transactions.map((tx, i) => (
            <div key={i} className="txn-item"><span>{tx.date + ' · ' + tx.leadType}</span><span className="tamt">{'$' + Number(tx.amount).toLocaleString()}</span></div>
          )) : <p style={{ fontSize: '12px', color: 'var(--slate)' }}>No transactions logged for this lead yet.</p>}
          {!G.showTxnForm ? <button className="mini-btn" onClick={A.openTxnForm}>+ Add Transaction</button> : (
            <div className="txn-form">
              <div className="frow">
                <input type="date" id="txnDate" ref={txDate} defaultValue={new Date().toISOString().slice(0, 10)} />
                <input type="number" id="txnAmount" ref={txAmount} placeholder="Transaction amount ($)" />
                <select id="txnType" ref={txType} defaultValue={l.type === 'Sell' ? 'Seller' : 'Buyer'}>
                  <option value="Buyer">Buyer</option>
                  <option value="Seller">Seller</option>
                </select>
              </div>
              <button className="mini-btn" onClick={() => A.saveTransaction(txDate.current.value, txAmount.current.value, txType.current.value)}>Save Transaction</button>
              {' '}<button className="mini-btn" style={{ borderColor: 'transparent', background: 'none' }} onClick={A.cancelTxnForm}>Cancel</button>
              <p style={{ fontSize: '11px', color: 'var(--slate)', margin: '10px 0 0' }}>Saved transactions appear here and roll up into Reporting by Lead Source — Source Reporting, All Transactions, and All Agents tabs.</p>
            </div>
          )}
        </div>
      </div>

      <div>
        <div className="side-card">
          <div className="side-head"><span className="side-title">Tags</span><span className="side-add" onClick={A.toggleTagAdd} title="Add a tag">+</span></div>
          <div className="applied-toggle">{'Applied (' + l.tags.length + ') ' + (l.tags.length ? '⌃' : '')}</div>
          <div>{l.tags.length ? l.tags.map((t) => {
            const meta = A.tagMeta(t);
            /* (the plain page dropped apostrophes from the name it passed on: kept) */
            return <span key={t} className="summ-tag-chip">{(meta.locked ? '🔒' : '') + t}{meta.locked ? null : <span className="tx2" onClick={() => A.removeTag(t.replace(/'/g, ''))}>×</span>}</span>;
          }) : <span style={{ color: 'var(--slate)', fontSize: '12px' }}>No tags yet</span>}</div>
          {G.tagAddOpen ? (
            <div className="tag-add" style={{ marginTop: '8px' }}>
              <input id="tagInput" ref={tag} list="tagLibraryList" placeholder="Add a tag (try Pre-Approved)" className={cx(on3 && !s3[1].done && 'pulse')} />
              <datalist id="tagLibraryList">{G.tagLibrary.map((t) => <option key={t.name} value={t.name} />)}</datalist>
              <button onClick={() => A.addTag(tag.current)}>Add</button>
            </div>
          ) : null}
          <span className="tag-history-link" onClick={() => A.toast('Opens the full tag change log for this lead')}>Tag History</span>
          <span className="tag-history-link" onClick={A.toggleTagsMgr}>{G.tagsMgrOpen ? 'Close Manage Tags' : 'Manage Tags (categories & colors)'}</span>
          {G.tagsMgrOpen ? (
            <div className="tags-mgr-panel">
              <div className="tmgr-row">
                <input placeholder="Search lead tags…" defaultValue={G.tagsMgrSearch} onInput={(e) => A.setTagSearch(e.target.value)} />
                <select defaultValue={G.tagsMgrCategory} onChange={(e) => A.setTagCategoryFilter(e.target.value)}>
                  <option value="">All Categories</option>
                  {G.tagCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="tmgr-list">
                {filteredTags.length ? filteredTags.map((t) => {
                  const cat = G.tagCategories.find((c) => c.id === t.category);
                  return (
                    <div key={t.name} className="tmgr-item">
                      <span className="tswatch" style={{ background: t.color }}></span>
                      <span className="tname">{t.name + (t.locked ? ' 🔒' : '')}</span>
                      <span className="tcat">{(cat && cat.name) || '—'}</span>
                      <span className="tcount">{A.leadsWithTag(t.name) + ' leads'}</span>
                    </div>
                  );
                }) : <p style={{ fontSize: '12px', color: 'var(--slate)', margin: 0 }}>No tags match.</p>}
              </div>
              <div className="tmgr-row" style={{ marginTop: '12px' }}>
                <input id="newTagName" ref={newName} placeholder="New tag name" />
                <select id="newTagCategory" ref={newCat} defaultValue="">
                  <option value="">No category</option>
                  {G.tagCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <button className="mini-btn" onClick={() => A.createLibraryTag(newName.current.value, newCat.current.value)}>+ Add Lead Tag</button>
              </div>
              <div className="color-swatch-row" id="newTagColors">
                {SWATCHES.map((c, i) => <span key={c} className={cx('color-swatch', local.swatch === i && 'selected')} style={{ background: c }} onClick={() => { A.pickNewTagColor(c); setLocal({ ...local, swatch: i }); }}></span>)}
              </div>
              <p style={{ fontSize: '11px', color: 'var(--slate)', margin: 0 }}>New tags apply to all leads in this account and can be reused from the search box above.</p>
            </div>
          ) : null}
        </div>

        <div className="side-card">
          <div className="side-head"><span className="side-title">Data</span></div>
          <div className="data-grid">
            <div className="data-cell"><div className="dnum">{l.stats.avgPrice}</div><div className="dlab">Avg Price</div></div>
            <div className="data-cell"><div className="dnum">{l.stats.visits}</div><div className="dlab">Visits</div></div>
            <div className="data-cell"><div className="dnum">{l.stats.properties}</div><div className="dlab">Properties</div></div>
            <div className="data-cell"><div className="dnum">{l.stats.inquiries}</div><div className="dlab">Inquiries</div></div>
            <div className="data-cell"><div className="dnum">{l.stats.favorites}</div><div className="dlab">Favorites</div></div>
            <div className="data-cell"><div className="dnum">{l.stats.ealerts}</div><div className="dlab">E-Alerts</div></div>
          </div>
        </div>

        <div className="side-card">
          <div className="side-head"><span className="side-title">Recent Activity</span></div>
          <div className="recent-date"><span>{l.recentActivity.date}</span><span>{l.recentActivity.location}</span></div>
          <div className="recent-cat">{l.recentActivity.category}</div>
          <div className="recent-count">{l.recentActivity.count + ' Viewed'}</div>
        </div>

        <div className="side-card">
          <div className="side-head"><span className="side-title">Property Analysis</span>
            <div className="pa-tabs"><span className="active">All</span><span>Saved</span></div>
          </div>
          <table className="pa-table"><tbody>
            <tr><th>Price</th><th>City</th><th>Zip</th><th>Source</th></tr>
            {l.properties.length ? l.properties.map((p, i) => (
              <tr key={i}><td>{p.price}</td><td>{l.area.split(',')[0]}</td><td>{l.zip}</td><td>{l.source}</td></tr>
            )) : <tr><td colSpan="4" style={{ color: 'var(--slate)' }}>No properties yet</td></tr>}
          </tbody></table>
        </div>
      </div>
    </div>
  );
}

function PlansTab({ l }) {
  return (
    <div className="ld-layout">
      <div className="card ld-panel">
        <h4>Snapshot</h4>
        <div className="kv"><span className="k">Status</span><span className="v">{l.status}</span></div>
        <div className="kv"><span className="k">Type</span><span className="v">{l.type}</span></div>
        <div className="kv"><span className="k">Assigned</span><span className="v">{l.agent}</span></div>
      </div>
      <div>
        <div className="card plan-card">
          <div className="plan-top"><h4>{l.plan.name}</h4><span className={'pill ' + (l.plan.status === 'Active' ? 'new' : 'nurture')}>{l.plan.status}</span></div>
          {l.plan.steps.length ? <ul className="plan-steps">{l.plan.steps.map((s, i) => (
            <li key={i}><span className={'step-dot ' + s.state}></span><span className="step-day">{s.day}</span><span>{s.label + (s.state === 'next' ? ' — up next' : '')}</span></li>
          ))}</ul> : <p style={{ fontSize: '13px', color: 'var(--slate)' }}>No action plan has been assigned to this lead yet.</p>}
        </div>
        <p className="section-sub">Best practice: let automation carry routine touches, but assign yourself the manual steps — like calls — so the personal moments never get missed.</p>
      </div>
    </div>
  );
}

function PropertyCards({ list, tagOf }) {
  return <div className="prop-grid">{list.map((p, i) => (
    <div key={i} className="card prop-card"><div className="prop-img">Listing photo</div>
      <div className="prop-body"><div className="prop-price">{p.price}</div><div className="prop-addr">{p.addr}</div>
        <div className="prop-tags"><span className="prop-tag">{tagOf(p)}</span></div></div></div>
  ))}</div>;
}

function PropertiesTab({ l }) {
  const n = (tag) => l.properties.filter((p) => p.tag === tag).length;
  return (
    <div className="ld-layout">
      <div className="card ld-panel">
        <h4>Filter</h4>
        <div className="kv"><span className="k">All</span><span className="v">{l.properties.length}</span></div>
        <div className="kv"><span className="k">Saved</span><span className="v">{n('Saved')}</span></div>
        <div className="kv"><span className="k">Info Requests</span><span className="v">{n('Info Request')}</span></div>
        <div className="kv"><span className="k">Showing Requests</span><span className="v">{n('Showing Requested')}</span></div>
      </div>
      <div>{l.properties.length ? <PropertyCards list={l.properties} tagOf={(p) => p.tag} />
        : <div className="card ld-panel"><p style={{ fontSize: '13px', color: 'var(--slate)', margin: 0 }}>No property activity logged yet.</p></div>}
      </div>
    </div>
  );
}

function SearchesTab({ l }) {
  return (
    <div className="ld-layout">
      <div className="card ld-panel"><h4>Why this matters</h4>
        <p style={{ fontSize: '12.5px', color: 'var(--slate)', lineHeight: 1.6, margin: 0 }}>Saved searches show intent. Convert one into an E-Alert so the lead gets notified automatically the moment a new match hits the market.</p></div>
      <div>{l.searches.length ? l.searches.map((s, i) => (
        <div key={i} className="card search-card"><div className="sc-top"><h4>{s.name}</h4><button className="mini-btn">Convert to E-Alert</button></div>
          <div className="crit">{s.crit}</div></div>
      )) : <div className="card ld-panel"><p style={{ fontSize: '13px', color: 'var(--slate)', margin: 0 }}>No saved searches yet.</p></div>}
      </div>
    </div>
  );
}

const POOL = [
  { id: 'a', addr: '214 Alder Ct', price: '$489,000' }, { id: 'b', addr: '88 Windham Row', price: '$462,500' },
  { id: 'c', addr: '1220 Birchwood Ln', price: '$525,000' }, { id: 'd', addr: '56 Fernwood Ave', price: '$471,000' }
];

function SuggestTab({ A, G, l }) {
  return (
    <div className="ld-layout">
      <div className="card ld-panel"><h4>New Suggest List</h4>
        <p style={{ fontSize: '12.5px', color: 'var(--slate)', lineHeight: 1.6 }}>{'Pick homes below, then send. This goes straight to ' + l.name.split(' ')[0] + '\'s inbox as a curated list.'}</p>
        <div className="kv"><span className="k">Selected</span><span className="v">{G.suggestPicks.size}</span></div></div>
      <div>
        <div className="suggest-pool">{POOL.map((p) => (
          <div key={p.id} className={cx('card pool-card', G.suggestPicks.has(p.id) && 'picked')} onClick={() => A.togglePick(p.id)}>
            <div className="pool-check">{G.suggestPicks.has(p.id) ? '✓' : ''}</div>
            <div className="pool-info"><b>{p.addr}</b><span>{p.price}</span></div></div>
        ))}</div>
        <button className="coach-btn" style={{ width: 'auto', padding: '12px 22px' }} onClick={A.sendSuggestList}>Send List</button>
      </div>
    </div>
  );
}

function Dialer({ A, G }) {
  const l = A.getLead(), s5 = G.tasksByStop[5], first = l.name.split(' ')[0];
  const callNote = useRef(null), textBox = useRef(null);
  return (
    <>
      <div className="ld-back" onClick={() => A.goStop(3)}>← Back to lead</div>
      <div className="section-head"><div><h2 className="display">Sierra Dialer</h2>
        <div className="section-sub">Call, text, drop a voicemail, or transfer — straight from the lead record. Every outcome logs itself to the timeline.</div></div></div>
      {G.recordingOn ? <div className="rec-banner"><span className="rec-dot"></span>Call recording is ON for this account — leads may hear a brief recording disclosure. Manage this under Account Settings → Dialer.</div> : null}
      <div className="ld-layout">
        <div className="card ld-panel"><h4>Calling</h4>
          <div className="kv"><span className="k">Lead</span><span className="v">{l.name}</span></div>
          <div className="kv"><span className="k">Number</span><span className="v">{l.phone}</span></div>
          <div className="kv"><span className="k">Call consent</span><span className="v">{l.consent.call ? 'Granted' : 'Not granted'}</span></div>
          <div className="kv"><span className="k">Text consent</span><span className="v">{l.consent.text ? 'Granted' : 'Not granted'}</span></div>
          <div className="kv"><span className="k">Status</span><span className="v dial-status">{{ idle: 'Not on a call', ringing: 'Ringing', connected: 'Connected', wrapped: 'Wrapping up' }[G.callState]}</span></div>
          <div className="dialer-id-card">
            <div>
              <div className="did-lab">Your Dialer Number (Caller ID)</div>
              <div className="did-num">{dialerNumber}</div>
            </div>
          </div>
          <p style={{ fontSize: '11.5px', color: 'var(--slate)', margin: '10px 0 0', lineHeight: 1.5 }}>This is the number leads see and text back — your personal cell stays private.</p>
        </div>
        <div className="card ld-panel">
          <div className="dial-tabs">
            {[['call', '📞 Call'], ['text', '💬 Text'], ['voicemail', '🔊 Voicemail Drop'], ['transfer', '↪ Transfer']].map(([k, label]) => (
              <button key={k} className={cx('dial-tab', G.dialerTab === k && 'active')} onClick={() => A.setDialerTab(k)}>{label}</button>
            ))}
          </div>
          {G.dialerTab === 'call' ? (
            <>
              {G.callState === 'idle' ? (
                <>
                  <h4>Dial pad</h4>
                  <p style={{ fontSize: '13px', color: 'var(--slate)', margin: '0 0 18px' }}>{'Ready to call ' + first + ' at ' + l.phone + '.'}</p>
                  <button className={cx('coach-btn', !s5[0].done && 'pulse')} style={{ width: 'auto', padding: '13px 26px', background: 'var(--teal)' }} onClick={A.placeCall}>{'📞 Call ' + first}</button>
                </>
              ) : null}
              {G.callState === 'ringing' ? <><h4>Ringing…</h4><p style={{ fontSize: '13px', color: 'var(--slate)' }}>{'Connecting to ' + l.phone + ' from ' + dialerNumber}</p></> : null}
              {G.callState === 'connected' ? (
                <>
                  <h4>{'Call connected — 00:' + String(G.callSeconds).padStart(2, '0')}</h4>
                  <p style={{ fontSize: '13px', color: 'var(--slate)', margin: '0 0 16px' }}>Wrap up the conversation, then end the call to log a disposition.</p>
                  <button className="coach-btn" style={{ width: 'auto', padding: '12px 22px', background: 'var(--rust)' }} onClick={A.endCall}>End Call</button>
                </>
              ) : null}
              {G.callState === 'wrapped' ? (
                <>
                  <h4>Log this call</h4>
                  <p style={{ fontSize: '12.5px', color: 'var(--slate)', margin: '0 0 12px' }}>Every call needs a disposition — it's what makes the timeline and reports accurate.</p>
                  <div className="toolbar" style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
                    {['Connected', 'Voicemail', 'No Answer', 'Busy'].map((d) => (
                      <button key={d} className="mini-btn" style={G.selectedDisposition === d ? { borderColor: 'var(--orange)', background: 'rgba(245,165,34,0.14)' } : undefined} onClick={() => A.pickDisposition(d)}>{d}</button>
                    ))}
                  </div>
                  <div className="note-box"><textarea id="callNote" ref={callNote} placeholder="What did you talk about?"></textarea><button onClick={() => A.saveDisposition(callNote.current.value)}>Save Call</button></div>
                </>
              ) : null}
            </>
          ) : null}
          {G.dialerTab === 'text' ? (
            <>
              <h4>Send a text</h4>
              <p style={{ fontSize: '12.5px', color: 'var(--slate)', margin: '0 0 12px' }}>Texts send from your Dialer number and log to the timeline automatically.</p>
              {!l.consent.text ? <p style={{ fontSize: '12px', color: 'var(--rust)', fontWeight: 600, margin: '0 0 12px' }}>This lead hasn't granted text consent — texting is disabled until that's turned on in Summary.</p> : null}
              <div className="tmpl-row">
                {smsTemplates.map((t, i) => <button key={i} className="tmpl-chip" onClick={() => A.useSmsTemplate(i)}>{t.name}</button>)}
              </div>
              <div className="note-box"><textarea id="dialerTextInput" ref={textBox} placeholder="Type a message…" disabled={!l.consent.text} defaultValue={G.dialerDraftText}></textarea><button disabled={!l.consent.text} onClick={() => A.sendDialerText(textBox.current)}>Send</button></div>
            </>
          ) : null}
          {G.dialerTab === 'voicemail' ? (
            <>
              <h4>Voicemail Drop</h4>
              <p style={{ fontSize: '12.5px', color: 'var(--slate)', margin: '0 0 14px' }}>Drop a pre-recorded voicemail without the phone ever ringing — it logs to the timeline just like a live call.</p>
              <div className="vm-lib">
                {voicemailDrops.map((v) => <div key={v.name} className="vm-item"><span><span className="vname">{v.name}</span><span className="vlen">{v.len}</span></span><button className="mini-btn" onClick={() => A.dropVoicemail(v.name.replace(/'/g, ''))}>Drop</button></div>)}
              </div>
              {G.vmDropSent ? <p style={{ fontSize: '12px', color: 'var(--teal)', fontWeight: 600 }}>✓ Voicemail dropped and logged to the timeline.</p> : null}
            </>
          ) : null}
          {G.dialerTab === 'transfer' ? (
            <>
              <h4>Transfer this call</h4>
              <p style={{ fontSize: '12.5px', color: 'var(--slate)', margin: '0 0 14px' }}>Hand off to a teammate or lending partner — you can merge in or complete a full handoff. All transfer activity is logged.</p>
              <div className="xfer-list">
                {dialerTeammates.map((t) => (
                  <div key={t.name} className="xfer-row"><div className="xfer-who"><span className={cx('xfer-dot', t.busy && 'busy')}></span>{t.name + ' '}<span style={{ color: 'var(--slate)', fontWeight: 500 }}>{'— ' + t.role}</span></div>
                    <button className="mini-btn" disabled={t.busy} onClick={() => A.startTransfer(t.name.replace(/'/g, ''))}>{t.busy ? 'Busy' : 'Transfer'}</button></div>
                ))}
              </div>
              {G.transferTarget ? <p style={{ fontSize: '12px', color: 'var(--teal)', fontWeight: 600 }}>{'✓ Transfer to ' + G.transferTarget + ' logged.'}</p> : null}
            </>
          ) : null}
        </div>
      </div>
      <div className="stat-row" style={{ marginTop: '22px' }}>
        <div className="card stat-card"><div className="stat-ic">📞</div><div className="stat-num">18</div><div className="stat-lab">Calls<br />Today</div></div>
        <div className="card stat-card"><div className="stat-ic">✅</div><div className="stat-num">61%</div><div className="stat-lab">Connect<br />Rate</div></div>
        <div className="card stat-card"><div className="stat-ic">⏱</div><div className="stat-num">3:42</div><div className="stat-lab">Avg Call<br />Length</div></div>
        <div className="card stat-card"><div className="stat-ic">💬</div><div className="stat-num">9</div><div className="stat-lab">Texts<br />Sent</div></div>
      </div>
      <p style={{ fontSize: '11.5px', color: 'var(--slate)', marginTop: '10px' }}>Full team dialer stats — call volume, recordings, response times — live on the Dialer Dashboard for managers.</p>
    </>
  );
}

function LeadPonds({ A, G }) {
  return (
    <>
      <div className="section-head"><div><h2 className="display">Lead Ponds</h2>
        <div className="section-sub">Share leads across your team while keeping control, fairness, and accountability — found under Leads → Lead Ponds.</div></div></div>
      <div className="leads-subnav">
        <span className="lsub-tab" onClick={() => A.goStop(2)}>All Leads</span>
        <span className="lsub-tab active">Lead Ponds</span>
      </div>
      <div className="subtabs">
        <button className={cx('subtab', G.pondView === 'ponds' && 'active')} onClick={() => A.setPondView('ponds')}>Individual Ponds</button>
        <button className={cx('subtab', G.pondView === 'settings' && 'active')} onClick={() => A.setPondView('settings')}>Lead Pond Settings</button>
        <button className={cx('subtab', G.pondView === 'activity' && 'active')} onClick={() => A.setPondView('activity')}>Agent Activity</button>
      </div>
      {G.pondView === 'ponds' ? <PondsList A={A} G={G} /> : null}
      {G.pondView === 'settings' ? <PondSettings A={A} G={G} /> : null}
      {G.pondView === 'activity' ? <PondActivity /> : null}
    </>
  );
}

function PondsList({ A, G }) {
  const s6 = G.tasksByStop[6];
  return (
    <>
      <div className="section-head" style={{ marginBottom: '14px' }}>
        <div className="section-sub" style={{ margin: 0 }}>Leads enter a pond via routing rules, manual assignment from a lead record, or bulk actions from the dashboard.</div>
        <button className="mini-btn" onClick={A.createPond}>+ New Pond</button>
      </div>
      {G.ponds.map((p) => {
        const n = (s) => p.leads.filter((l) => l.state === s).length;
        const pending = n('Pending Approval');
        return (
          <div key={p.id} className="card pond-card">
            <div className="pond-top" onClick={() => A.togglePond(p.id)}>
              <div><div className="pond-name">{p.name}</div><div className="pond-desc">{p.description}</div></div>
              <div className="pond-counts">
                <span className="pcount not">{n('Not Working') + ' Not Working'}</span>
                <span className="pcount working">{n('Working') + ' Working'}</span>
                <span className={cx('pcount pending', pending > 0 && !s6[1].done && 'pulse')}>{pending + ' Pending Approval'}</span>
              </div>
            </div>
            <div className="pond-meta">
              <span><b>Assigned Agents:</b>{' ' + p.agentsAccess}</span>
              <span><b>Default Manager:</b>{' ' + p.defaultManager}</span>
              <span><b>Time Limit to Claim:</b>{' ' + p.timeLimitHours + ' hrs'}</span>
              <span><b>Inbound Action:</b>{' ' + p.inboundAction}</span>
            </div>
            {G.openPondId === p.id ? (
              <div className="pond-leads">
                {p.leads.length ? p.leads.map((l) => (
                  <div key={l.id} className="pond-lead-row">
                    <div><b>{l.name}</b><div className="lc-source">{l.source}{l.note ? <>{' · '}<span style={{ color: 'var(--orange-dim)' }}>{l.note}</span></> : null}</div></div>
                    <span className={'pill ' + (l.state === 'Working' ? 'hot' : l.state === 'Pending Approval' ? 'warm' : l.state === 'Claimed' ? 'new' : 'nurture')}>{l.state}</span>
                    <span className="pond-agent">{l.agent ? l.agent : '—'}</span>
                    <div className="pond-actions">
                      {l.state === 'Pending Approval' ? <><button className="mini-btn" onClick={() => A.approveClaim(p.id, l.id)}>Approve</button><button className="mini-btn" onClick={() => A.denyClaim(p.id, l.id)}>Deny</button></> : null}
                      {l.state === 'Working' ? <button className="mini-btn" onClick={() => A.returnToPond(p.id, l.id)}>Return to Pond</button> : null}
                    </div>
                  </div>
                )) : <p style={{ fontSize: '12.5px', color: 'var(--slate)' }}>No leads currently in this pond.</p>}
              </div>
            ) : null}
          </div>
        );
      })}
    </>
  );
}

const CONTACT_LABELS = { call: 'Call', text: 'Text', email: 'Email', onsite: 'Onsite Message', voicemail: 'Voicemail' };

function PondSettings({ A, G }) {
  const s6 = G.tasksByStop[6], ps = G.pondSettings;
  /* the field saves when it changes (the browser's "change", on Enter or leaving it), as before */
  const onChange = (el) => { if (el && !el.scChange) { el.scChange = true; el.addEventListener('change', () => A.setMaxWorking(el.value)); } };
  const toggle = (on, fn) => <button className={cx('toggle', on && 'on')} onClick={fn}><span className="knob"></span></button>;
  return (
    <div className="ld-layout">
      <div className="card ld-panel">
        <h4>Why this matters</h4>
        <p style={{ fontSize: '12.5px', color: 'var(--slate)', lineHeight: 1.6 }}>These are global defaults — they apply to every pond unless a pond overrides them. Get these right first, then create individual ponds.</p>
        <p style={{ fontSize: '12.5px', color: 'var(--slate)', lineHeight: 1.6 }}>Low limits and short timeouts keep leads circulating. High limits and long timeouts let leads stagnate invisibly.</p>
      </div>
      <div>
        <div className="card ld-panel" style={{ marginBottom: '16px' }}>
          <h4>Maximum Leads an Agent Can Work (per Pond)</h4>
          <p style={{ fontSize: '12.5px', color: 'var(--slate)', margin: '0 0 10px' }}>A user's own "Max Working Leads" profile setting overrides this global value if one is set.</p>
          <input type="number" min="1" max="50" className={cx('select', !s6[2].done && 'pulse')} style={{ width: '100px' }} defaultValue={ps.maxWorking} ref={onChange} />
        </div>
        <div className="card ld-panel" style={{ marginBottom: '16px' }}>
          <div className="consent-row" style={{ borderTop: 'none' }}><span><b>Require Manager Approval to Claim</b><br /><span style={{ color: 'var(--slate)', fontSize: '11.5px' }}>Agents submit a claim request with a reason instead of claiming directly.</span></span>
            {toggle(ps.requireApproval, () => A.togglePondSetting('requireApproval'))}</div>
          <div className="consent-row"><span>Allow Agent-Level Users to Manage Tags</span>{toggle(ps.allowTags, () => A.togglePondSetting('allowTags'))}</div>
          <div className="consent-row"><span>Allow Agent-Level Users to Manage Listing Alerts</span>{toggle(ps.allowAlerts, () => A.togglePondSetting('allowAlerts'))}</div>
          <div className="consent-row"><span>Allow Bulk Add to Call List</span>{toggle(ps.allowBulkCallList, () => A.togglePondSetting('allowBulkCallList'))}</div>
        </div>
        <div className="card ld-panel" style={{ marginBottom: '16px' }}>
          <h4>Allow Agent-Level Users to Contact Pond Leads By</h4>
          {Object.keys(CONTACT_LABELS).map((ch) => (
            <div key={ch} className="consent-row"><span>{CONTACT_LABELS[ch]}</span>
              {toggle(ps.contact[ch], () => A.toggleContactMethod(ch))}</div>
          ))}
          <p style={{ fontSize: '11.5px', color: 'var(--slate)', marginTop: '10px' }}>Any permitted channel moves the lead into Working status the moment it's used.</p>
        </div>
        <div className="card ld-panel">
          <h4>Incoming Calls from Unworked Pond Leads</h4>
          <select className="select" defaultValue={ps.incomingRouting} onChange={(e) => A.setIncomingRouting(e.target.value)}>
            <option value="default">Route to the default user</option>
            <option value="broadcast">Broadcast to pond agents</option>
            <option value="both">Broadcast to pond agents and the default user</option>
          </select>
        </div>
      </div>
    </div>
  );
}

function PondActivity() {
  return (
    <div className="card ld-panel">
      <h4>Agent Activity</h4>
      <div className="roster-row head"><span></span><span>Agent</span><span>Pond</span><span>Working</span><span>Claims (30d)</span></div>
      {pondActivity.map((a) => (
        <div key={a.agent} className="roster-row"><span className="roster-avatar">{initials(a.agent)}</span>
          <span>{a.agent}</span><span>{a.pond}</span><span>{a.working}</span><span>{a.claims}</span></div>
      ))}
      <p style={{ fontSize: '11.5px', color: 'var(--slate)', marginTop: '14px' }}>This is your operational dashboard — working counts, claims, approvals, and transfers, filterable by agent, pond, or timeframe.</p>
    </div>
  );
}

function Reports({ A, G }) {
  const s7 = G.tasksByStop[7];
  return (
    <>
      <div className="section-head"><div><h2 className="display">Reports</h2>
        <div className="section-sub">The numbers your team lead checks every Monday morning.</div></div></div>
      <div className="filter-row">
        <select className={cx('select', !s7[1].done && 'pulse')} defaultValue={G.reportRange} onChange={(e) => A.changeReportRange(e.target.value)}>
          <option>Last 30 days</option>
          <option>Last 90 days</option>
          <option>Year to date</option>
        </select>
        <span style={{ fontSize: '12.5px', color: 'var(--slate)' }}>{'Showing: ' + G.reportRange}</span>
      </div>
      <div className="card ld-panel" style={{ marginBottom: '18px' }}>
        <h4>Response Time</h4>
        <div className="score-row" style={{ margin: '6px 0 0' }}>
          <div className="score-item"><div className="num mono">4m 12s</div><div className="lab">Avg. first response</div></div>
          <div className="score-item"><div className="num mono">96%</div><div className="lab">Leads contacted &lt; 1hr</div></div>
          <div className="score-item"><div className="num mono">2.3</div><div className="lab">Touches per lead / week</div></div>
        </div>
      </div>
      <div className="card ld-panel">
        <h4>Conversion Funnel — click a stage for the breakdown</h4>
        {funnelStages.map((s, i) => {
          const pct = Math.round((s.count / funnelStages[0].count) * 100);
          return (
            <Fragment key={s.id}>
              <div className={cx('funnel-row', !s7[0].done && 'pulse')} onClick={() => A.toggleFunnelStage(s.id)}>
                <div className="funnel-label">{s.label}</div><div className="funnel-track"><div className="funnel-bar" style={{ width: pct + '%' }}></div></div>
                <div className="funnel-count mono">{s.count}</div></div>
              {G.openFunnelStage === s.id ? <div className="funnel-detail">{s.byline + '. ' + (i > 0 ? `That's a ${Math.round((s.count / funnelStages[i - 1].count) * 100)}% carry-through from ${funnelStages[i - 1].label}.` : '')}</div> : null}
            </Fragment>
          );
        })}
      </div>
    </>
  );
}

function SavedSearches({ G }) {
  const all = G.leads.flatMap((l) => l.searches.map((s) => ({ ...s, lead: l.name })));
  return (
    <>
      <div className="section-head"><div><h2 className="display">Saved Searches</h2>
        <div className="section-sub">Every saved search across all leads, in one place.</div></div></div>
      {all.map((s, i) => (
        <div key={i} className="card search-card"><div className="sc-top"><h4>{s.name + ' '}<span style={{ color: 'var(--slate)', fontWeight: 500, fontSize: '12px' }}>{'— ' + s.lead}</span></h4>
          <button className="mini-btn">Convert to E-Alert</button></div><div className="crit">{s.crit}</div></div>
      ))}
    </>
  );
}

const LISTINGS = [
  { addr: '214 Alder Ct', price: '$489,000', status: 'Active' }, { addr: '88 Windham Row', price: '$462,500', status: 'Active' },
  { addr: '1220 Birchwood Ln', price: '$525,000', status: 'Pending' }, { addr: '71 Elm St', price: '$399,900', status: 'Active' },
  { addr: '92 North Ridge Ter', price: '$549,000', status: 'Active' }, { addr: '310 Union Lofts #4B', price: '$339,000', status: 'Sold' }
];
function Listings() {
  return (
    <>
      <div className="section-head"><div><h2 className="display">Listings</h2>
        <div className="section-sub">Active MLS-fed listings your team represents.</div></div></div>
      <PropertyCards list={LISTINGS} tagOf={(p) => p.status} />
    </>
  );
}

function Content({ A, G }) {
  return (
    <>
      <div className="section-head"><div><h2 className="display">Content</h2>
        <div className="section-sub">What leads see on your site, and what you send them directly.</div></div></div>
      <div className="subtabs">
        <button className={cx('subtab', G.contentSub === 'pages' && 'active')} onClick={() => A.setContentSub('pages')}>Website Pages</button>
        <button className={cx('subtab', G.contentSub === 'campaigns' && 'active')} onClick={() => A.setContentSub('campaigns')}>Campaigns</button>
      </div>
      {G.contentSub === 'pages' ? (
        <div className="ld-layout">
          <div className="card ld-panel"><h4>Site Health</h4>
            <div className="kv"><span className="k">Status</span><span className="v">Live</span></div>
            <div className="kv"><span className="k">Domain</span><span className="v">yourteam.sierrasites.com</span></div>
            <div className="kv"><span className="k">Visits (30d)</span><span className="v">2,140</span></div></div>
          <div className="card ld-panel"><h4>Pages</h4>
            {G.sitePages.map((p, i) => (
              <div key={i} className="consent-row"><span><b>{p.name}</b><br /><span style={{ color: 'var(--slate)', fontSize: '11.5px' }}>{p.url}</span></span>
                <button className={cx('toggle', p.published && 'on')} onClick={() => A.togglePage(i)}><span className="knob"></span></button></div>
            ))}
          </div>
        </div>
      ) : (
        <div className="ld-layout">
          <div className="card ld-panel"><h4>Campaign Summary</h4>
            <div className="kv"><span className="k">Template</span><span className="v">{G.selectedTemplate ? templates.find((t) => t.id === G.selectedTemplate).name : '— none —'}</span></div>
            <div className="kv"><span className="k">Audience</span><span className="v">{G.selectedAudience}</span></div>
            <div className="kv"><span className="k">Recipients</span><span className="v">{G.leads.filter((l) => G.selectedAudience === 'All' || l.status === G.selectedAudience).length + ' leads'}</span></div></div>
          <div>
            <div className="card ld-panel" style={{ marginBottom: '16px' }}><h4>1. Choose a template</h4>
              <div className="suggest-pool">{templates.map((t) => (
                <div key={t.id} className={cx('card pool-card', G.selectedTemplate === t.id && 'picked')} onClick={() => A.pickTemplate(t.id)}>
                  <div className="pool-check">{G.selectedTemplate === t.id ? '✓' : ''}</div>
                  <div className="pool-info"><b>{t.name}</b><span>{t.desc}</span></div></div>
              ))}</div></div>
            <div className="card ld-panel"><h4>2. Confirm audience &amp; send</h4>
              <div className="status-row" style={{ marginBottom: '14px', borderTop: 'none' }}>
                {/* (the plain page always showed "Warm" picked when it drew this, whatever the audience was: kept) */}
                <select className="select" defaultValue="Warm" onChange={(e) => A.setAudience(e.target.value)}>
                  <option value="All">All Leads</option><option value="Hot">Hot</option><option value="Warm">Warm</option>
                  <option value="New">New</option><option value="Nurture">Nurture</option>
                </select></div>
              <button className="coach-btn" style={{ width: 'auto', padding: '12px 22px' }} onClick={A.sendCampaign}>Send Campaign</button></div>
          </div>
        </div>
      )}
    </>
  );
}

function Blog() {
  return (
    <>
      <div className="section-head"><div><h2 className="display">Blog</h2>
        <div className="section-sub">SEO content and something fresh to share with nurture leads.</div></div></div>
      {blogPosts.map((p) => (
        <div key={p.title} className="card search-card"><div className="sc-top"><h4>{p.title}</h4><span className={'pill ' + (p.status === 'Published' ? 'new' : 'nurture')}>{p.status}</span></div>
          <div className="crit">{p.date}</div></div>
      ))}
    </>
  );
}

function Users() {
  return (
    <>
      <div className="section-head"><div><h2 className="display">Users</h2>
        <div className="section-sub">Everyone with access to this CRM account — useful for confirming lead ownership on admin tasks.</div></div></div>
      <div className="card ld-panel">
        <div className="roster-row head"><span></span><span>Name</span><span>Role</span><span>Status</span><span>Last Login</span></div>
        {teamUsers.map((u) => (
          <div key={u.name} className="roster-row"><span className="roster-avatar">{initials(u.name)}</span>
            <span>{u.name}</span><span>{u.role}</span><span>{u.status}</span><span>{u.login}</span></div>
        ))}
      </div>
    </>
  );
}

function Settings({ A, G }) {
  const sig = useRef(null);
  const toggle = (key) => <button className={cx('toggle', G.notifPrefs[key] && 'on')} onClick={() => A.toggleNotif(key)}><span className="knob"></span></button>;
  return (
    <>
      <div className="section-head"><div><h2 className="display">Account Settings</h2>
        <div className="section-sub">Your personal preferences — these don't affect anyone else on the team.</div></div></div>
      <div className="ld-layout">
        <div className="card ld-panel"><h4>New Lead Alerts</h4>
          <div className="consent-row"><span>Email me</span>{toggle('newLeadEmail')}</div>
          <div className="consent-row"><span>Text me</span>{toggle('newLeadText')}</div>
          <div className="consent-row"><span>Call me</span>{toggle('newLeadCall')}</div>
          <div className="consent-row"><span>Daily digest email</span>{toggle('dailyDigest')}</div>
        </div>
        <div>
          <div className="card ld-panel" style={{ marginBottom: '16px' }}><h4>Email Signature</h4>
            <div className="note-box"><textarea id="sigInput" ref={sig} style={{ minHeight: '90px' }} defaultValue={G.signature}></textarea><button onClick={() => A.saveSignature(sig.current.value)}>Save</button></div></div>
          <div className="card ld-panel"><h4>Working Hours</h4>
            <p style={{ fontSize: '12.5px', color: 'var(--slate)', margin: '0 0 10px' }}>Sierra won't route auto-dial reminders to you outside this window.</p>
            <select className="select" defaultValue={G.workingHours} onChange={(e) => A.setWorkingHours(e.target.value)}>
              <option>8:00 AM – 6:00 PM</option>
              <option>9:00 AM – 5:00 PM</option>
              <option>7:00 AM – 7:00 PM</option>
            </select></div>
        </div>
      </div>
    </>
  );
}

function Final({ A, G, local, setLocal }) {
  if (G.quizIndex < quiz.length) {
    const q = quiz[G.quizIndex], p = local.picked, done = p !== null;
    const pick = (i) => { setLocal({ ...local, picked: i }); A.answered(i); };
    return (
      <>
        <div className="section-head"><div><h2 className="display">License to Drive</h2>
          <div className="section-sub">{'Question ' + (G.quizIndex + 1) + ' of ' + quiz.length}</div></div></div>
        <div className="card quiz-card"><div className="quiz-q">{q.q}</div>
          {q.opts.map((o, i) => <button key={i} className={cx('quiz-opt', done && i === q.correct && 'correct', done && i === p && p !== q.correct && 'wrong')} disabled={done} onClick={() => pick(i)}>{o}</button>)}
          <div className={cx('quiz-fb', done && 'show')} id="quizFb">{done ? (p === q.correct ? 'Correct — ' : 'Not quite — ') + q.why : ''}</div></div>
      </>
    );
  }
  return (
    <div className="cert">
      <div className="cert-eyebrow">Sierra Test Drive — Certificate of Completion</div>
      <h2 className="display">You've earned your license to drive.</h2>
      <input className="cert-name-input" id="certName" placeholder="Type your name" />
      <div className="score-row">
        <div className="score-item"><div className="num mono">{G.quizScore + '/' + quiz.length}</div><div className="lab">Quiz Score</div></div>
        <div className="score-item"><div className="num mono">{A.totalTasks() + '/' + A.totalTasks()}</div><div className="lab">Tasks Completed</div></div>
        <div className="score-item"><div className="num mono">{G.top.odo}</div><div className="lab">Miles Driven</div></div>
      </div>
      <div className="cert-meta">{'Completed ' + new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) + ' · Sierra CRM Onboarding Simulator'}</div>
      <div style={{ marginTop: '26px' }}><button className="btn-primary" style={{ color: 'var(--navy-3)' }} onClick={() => window.print()}>Print certificate</button></div>
    </div>
  );
}

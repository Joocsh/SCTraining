/* ══════════════════════════════════════════════════════════
   California buyer case: the step frame (step()) and its left panel
   (communications, key facts, contacts, documents) with the handlers that
   change it in place (assets/js/tc-ca-new-case.js).
   ══════════════════════════════════════════════════════════ */
import { DOCS, CONTACTS, CONTACT_ORDER, DOC_TYPES } from './data.js';

const TABS = ['inbox', 'facts', 'contacts', 'docs'];
const SWITCH_TITLES = {
  all: ['Transaction Tools', '1634 Benedict Canyon &middot; Buyer File'],
  inbox: ['Communications', 'Inbox &amp; Sent Messages'],
  facts: ['Key Transaction Facts', '1634 Benedict Canyon Dr &middot; Beverly Hills'],
  contacts: ['Parties &amp; Contacts', 'Directory'],
  docs: ['Documents &amp; Files', 'Escrow &amp; Contract Files']
};

export function sidePart(X) {
  const { E } = X;
  const draw = () => E.draw();
  const ls = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* as it is */ } };
  const side = () => (X.screen ? X.screen.sidebar : null);

  /* ── the left panel's parts ── */
  const keyFacts = (n, stepFacts) => {
    const defaults = [
      ['Buyers', 'Nilanthi Melony & Senaka Mahaarachchi'],
      ['Property', n >= 2 ? '1634 Benedict Canyon Dr, Beverly Hills 90210' : 'Searching (Los Angeles County)'],
      ['Purchase Price', n >= 3 ? '$3,695,000 (accepted Feb 2)' : (n === 2 ? '$3,695,000 (offer)' : 'No offer yet')],
      ['Deposit (EMD)', n >= 4 ? '$110,850 (received)' : (n === 3 ? '$110,850 due Feb 5' : 'Set by the offer')],
      ['Loan', 'Chase · $2,956,000 (80%)'],
      ['Escrow #', n >= 3 ? '2064-AS · Next Door Escrow' : 'Not opened'],
      ['Title', n >= 3 ? 'Chicago Title · FBSC2601151' : 'Not opened'],
      ['COE', n >= 3 ? 'Wed, Mar 4, 2026' : '30 days after acceptance'],
      ['Seller credit', n >= 7 ? '$95,000 (RR No. 1)' : 'None']
    ];
    const rows = [], shown = {};
    (stepFacts || []).forEach((f) => { shown[f[0].toLowerCase()] = true; rows.push({ label: f[0], val: f[1], step: true }); });
    defaults.forEach((f) => { if (!shown[f[0].toLowerCase()]) rows.push({ label: f[0], val: f[1] }); });
    return rows;
  };
  const contactsOf = (keys) => {
    const on = {};
    (keys || []).forEach((k) => { on[k] = true; });
    return CONTACT_ORDER.filter((k) => CONTACTS[k] && on[k]).map((k) => CONTACTS[k]);
  };
  const docsVM = (keys, hideDocs) => ({ hideDocs: !!hideDocs, empty: !keys || !keys.length, items: (keys || []).filter((k) => DOCS[k]).map((k) => {
    const d = DOCS[k], meta = DOC_TYPES[k] || { type: 'contract', badge: 'draft', label: 'Document' };
    const assigned = !!X.SS_STATE['bc-ss_' + k];
    const badge = assigned ? 'signed' : meta.badge;
    return { key: k, title: d[1], sub: meta.label, info: d[2], badge, assigned,
      badgeText: assigned ? '📋 Filed' : (badge === 'signed' ? '✅ Signed' : (badge === 'draft' ? '📝 Draft' : '🔒 Locked')) };
  }) });
  const isUnread = (e) => e.folder === 'inbox' && X.tcMailIsVisible(e) && !X.tcMailIsRead(e.id);
  /* the communications part (the left panel's and tcRefreshInboxList's) */
  const inboxVM = () => {
    const inbox = X.TC_EMAILS.filter(X.tcMailIsVisible).sort(X.tcMailSortNewest).filter((e) => e.folder === 'inbox');
    let unread = 0;
    inbox.forEach((e) => { if (isUnread(e)) unread++; });
    return { unread, items: inbox.slice(0, 3).map((e) => ({ id: e.id, unread: isUnread(e), bg: e.avatarBg, initials: e.avatarInitials,
      sender: e.senderName, time: X.tcMailShortTime(e), subj: X.tcMailSubject(e), snip: X.tcMailSnip(e) })) };
  };
  const leftPanel = (n, facts, docs, contacts, hideDocs) => {
    const ib = inboxVM();
    const collapsed = ls('tc_left_collapsed') === '1';
    let tab = ls('tc_left_tab') || 'inbox';
    if (TABS.indexOf(tab) === -1) tab = 'inbox';
    E.g._tcActiveSidebarTab = tab;
    const contactCount = contacts ? contacts.length : 0, docCount = docs ? docs.length : 0;
    const titleMap = {
      inbox: ['Communications', (ib.unread > 0 ? ib.unread + ' new message' + (ib.unread > 1 ? 's' : '') : 'Inbox &amp; Sent')],
      facts: ['Key Transaction Facts', '1634 Benedict Canyon Dr &middot; Beverly Hills'],
      contacts: ['Parties &amp; Contacts', contactCount + ' active participants'],
      docs: ['Documents &amp; Files', docCount + ' phase documents']
    };
    const secs = {};
    /* hidden: the class is-hidden and display:none !important; shown by a tab switch: display:flex !important */
    TABS.forEach((k) => { secs[k] = { disp: tab === k ? null : 'none', hidden: tab !== k, folded: false, arrow: '▾' }; });
    return {
      /* tglCol: what the toggle button says; a tab switch opens the panel without changing it (as the plain file did) */
      collapsed, tglCol: collapsed, tab, flash: 0, title: titleMap[tab][0], sub: titleMap[tab][1], secs,
      contactCount, docCount, railUnread: ib.unread, railTitleUnread: ib.unread, dragging: {},
      inbox: { list: ib.items, count: ib.unread },
      facts: keyFacts(n, facts), contacts: contactsOf(contacts),
      docs: docsVM(docs, hideDocs)
    };
  };

  X.side = (facts, docs, contacts, hideDocs) => ({ facts: facts || [], docs: docs || [], contacts: contacts || [], hideDocs: !!hideDocs });

  /* step(): the frame of a step, with its left panel */
  X.stepFrame = (n, title, date, lead, main, aside, last, deadline) => {
    const docs = (aside && aside.docs) || [];
    const hideDocs = !!(aside && aside.hideDocs);
    const sidebar = leftPanel(n, (aside && aside.facts) || [], docs, (aside && aside.contacts) || [], hideDocs);
    setTimeout(X.tcInitTimer, 50);
    X.B.sidebar = sidebar;
    return { n, title, date, lead, main, sidebar, last, prev: n > 1,
      docsChip: docs.length && !hideDocs ? docs.length : 0, deadline: deadline || null };
  };

  /* ── the left panel's handlers ── */
  X.tcToggleSidebar = () => {
    const sb = side();
    if (!sb || !document.getElementById('tc-workspace-grid') || !document.getElementById('tc-sidebar-left')) return;
    sb.collapsed = !sb.collapsed;
    sb.tglCol = sb.collapsed;
    lsSet('tc_left_collapsed', sb.collapsed ? '1' : '0');
    draw();
  };
  X.tcTogglePanel = () => X.tcToggleSidebar();
  X.tcOpenStepDocs = () => {
    X.tcSwitchSidebarTab('docs');
    const sb = side();
    if (sb) { sb.flash++; draw(); }
  };
  X.tcRailClick = (tab) => {
    const sb = side();
    if (sb && document.getElementById('tc-sidebar-left') && !sb.collapsed && E.g._tcActiveSidebarTab === tab) { X.tcToggleSidebar(); return; }
    X.tcSwitchSidebarTab(tab);
  };
  X.tcSwitchSidebarTab = (tab) => {
    if (TABS.indexOf(tab) === -1) tab = 'inbox';
    E.g._tcActiveSidebarTab = tab;
    lsSet('tc_left_tab', tab);
    const sb = side();
    if (!sb || !document.getElementById('tc-sidebar-left')) return;
    if (sb.collapsed) { sb.collapsed = false; lsSet('tc_left_collapsed', '0'); }
    sb.tab = tab;
    sb.title = SWITCH_TITLES[tab][0];
    sb.sub = SWITCH_TITLES[tab][1];
    TABS.forEach((k) => {
      const sec = sb.secs[k];
      if (tab === 'all' || tab === k) {
        sec.hidden = false;
        sec.disp = 'flex';
        if (tab !== 'all') { sec.folded = false; sec.arrow = '▾'; }
      } else { sec.hidden = true; sec.disp = 'none'; }
    });
    draw();
  };
  X.tcToggleSection = (id) => {
    const sb = side();
    if (!sb || !sb.secs[id]) return;
    const sec = sb.secs[id];
    sec.folded = !sec.folded;
    sec.arrow = sec.folded ? '▶' : '▼';
    draw();
  };
  /* sidebar inbox rows open the message in the mail app; they never move the case */
  X.tcSelectEmail = (id) => { E.g._tcActiveEmailId = id; X.tcMailOpen(id); };
  X.tcRefreshInboxList = () => {
    const sb = side();
    if (!sb || !document.getElementById('tc-inbox-list')) return;
    const ib = inboxVM();
    sb.inbox = { list: ib.items, count: ib.unread };
    sb.railUnread = ib.unread;
    draw();
  };
  X.tcInitTimer = () => {
    if (!E.g._tcStartTime) E.g._tcStartTime = Date.now();
    if (!E.g._tcTimerInterval) {
      E.g._tcTimerInterval = setInterval(() => {
        const el = document.getElementById('tc-status-timer');
        if (!el) return;
        const s = Math.floor((Date.now() - E.g._tcStartTime) / 1000), m = Math.floor(s / 60), r = s % 60;
        el.textContent = (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
      }, 1000);
    }
  };

  /* ── the documents: dragged to a SkySlope slot, marked as filed in place ── */
  X.caNewDocDragStart = (ev, docKey) => {
    if (ev && ev.dataTransfer) {
      ev.dataTransfer.setData('text/plain', docKey);
      ev.dataTransfer.setData('application/x-doc-key', docKey);
      ev.dataTransfer.effectAllowed = 'copyMove';
    }
    const sb = side();
    if (sb) { sb.dragging[docKey] = true; draw(); }
  };
  X.caNewDocDragEnd = () => {
    const sb = side();
    if (sb) sb.dragging = {};
    X.ssClearDragOver();
    draw();
  };
  X.caNewSsMarkSidebarDocAssigned = (docKey, isAssigned) => {
    const sb = side();
    if (!sb) return;
    const it = sb.docs.items.find((d) => d.key === docKey);
    if (!it) return;
    it.assigned = !!isAssigned;
    draw();
  };
}

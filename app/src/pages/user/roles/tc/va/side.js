/* ══════════════════════════════════════════════════════════
   Virginia case: the step frame (step()), its left panel (communications,
   key facts, contacts, documents) with the handlers that change it in place,
   the progressive document list, and the small builders the steps are made
   of (card, inbox, chat, replyPick, the simulated items) (assets/js/tc-va-case.js).
   ══════════════════════════════════════════════════════════ */
import { DOCS, DIR, CONTACTS, CONTACT_ORDER, DOC_TYPES, TC_NAME, TC_ADDR, CASE_ADDR } from './data.js';
import { vaSimMail, VA_SIM_COMPOSE, vaSimReplyPickArgs, VA_SIM_DECISIONS } from './sim.js';

const TABS = ['inbox', 'facts', 'contacts', 'docs'];
const SWITCH_TITLES = {
  all: ['Transaction Tools', '4232 Maplehurst Rd &middot; Listing File'],
  inbox: ['Communications', 'Inbox &amp; Sent Messages'],
  facts: ['Key Transaction Facts', '4232 Maplehurst Rd &middot; Virginia Beach'],
  contacts: ['Parties &amp; Contacts', 'Directory'],
  docs: ['Documents &amp; Files', 'Escrow &amp; Contract Files']
};

export const D_MAR1 = [['2026-02-28', 'Sat, Feb 28'], ['2026-03-01', 'Sun, Mar 1'], ['2026-03-02', 'Mon, Mar 2'], ['2026-03-03', 'Tue, Mar 3']];
export function timeline(items) {
  return '<ul class="mh-tl">' + items.map((i) => '<li><span class="d">' + i[0] + '</span><span class="t">' + i[1] + '</span></li>').join('') + '</ul>';
}
export function ulist(items) {
  return '<ul style="margin:0;padding-left:18px;font-size:13.5px;line-height:1.7;color:var(--v-ink)">' +
    items.map((t) => '<li>' + t + '</li>').join('') + '</ul>';
}

export function sidePart(V) {
  const { E, A } = V;
  const draw = () => E.draw();
  const ls = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* */ } };
  const side = () => (V.screen ? V.screen.sidebar : null);

  V.caNewOpen = (key) => { const d = DOCS[key]; if (d) A.wfOpenDoc(DIR + d[0], d[1]); };

  /* ── the left panel's parts ── */
  const keyFacts = (n, stepFacts) => {
    const defaults = [
      ['Property', '4232 Maplehurst Rd, Virginia Beach, VA 23462'],
      ['Seller', 'Jemal O Tamem'],
      ['Buyers', 'Sergio P Malonzo Jr. & Jasmin Malonzo'],
      ['Ratified', 'Sun, Feb 22, 2026'],
      ['Price', n >= 7 ? '$290,000 · FHA (PAA-1, Mar 6)' : (n >= 2 ? '$285,000 · FHA' : 'See the ratified contract')],
      ['Deposit', n >= 2 ? '$500 · BHHS RW Towne Realty' : 'See ¶2'],
      ['Settlement', n >= 8 ? 'Mon, Mar 30, 2026 (addendum)' : (n >= 2 ? 'Tue, Mar 17, 2026' : 'See ¶8')],
      ['Settlement agent', 'RW Towne Title LLC · 22026-67041'],
      ['Seller credit', n >= 7 ? '$5,000' : 'None']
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
  V.docsVM = (keys, hideDocs) => ({ hideDocs: !!hideDocs, items: (keys || []).filter((k) => DOCS[k]).map((k) => {
    const d = DOCS[k], meta = DOC_TYPES[k] || { type: 'contract', badge: 'draft', label: 'Document' };
    return { key: k, title: d[1], sub: meta.label, info: d[2], badge: meta.badge,
      badgeText: meta.badge === 'signed' ? '✅ Signed' : (meta.badge === 'draft' ? '📝 Draft' : '🔒 Locked') };
  }), empty: !keys || !keys.length });
  const isUnread = (e) => e.folder === 'inbox' && V.tcMailIsVisible(e) && !V.tcMailIsRead(e.id);
  /* the communications part (the left panel's and tcRefreshInboxList's) */
  const inboxVM = () => {
    const inbox = V.TC_EMAILS.filter(V.tcMailIsVisible).sort(V.tcMailSortNewest).filter((e) => e.folder === 'inbox');
    let unread = 0;
    inbox.forEach((e) => { if (isUnread(e)) unread++; });
    return { unread, items: inbox.slice(0, 3).map((e) => ({ id: e.id, unread: isUnread(e), bg: e.avatarBg, initials: e.avatarInitials,
      sender: e.senderName, time: V.tcMailShortTime(e), subj: V.tcMailSubject(e), snip: V.tcMailSnip(e) })) };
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
      facts: ['Key Transaction Facts', '4232 Maplehurst Rd &middot; Virginia Beach'],
      contacts: ['Parties &amp; Contacts', contactCount + ' active participants'],
      docs: ['Documents &amp; Files', docCount + ' phase documents']
    };
    const secs = {};
    TABS.forEach((k) => { secs[k] = { disp: tab === k ? null : 'none', hidden: tab !== k, folded: false, arrow: '▾' }; });
    return {
      collapsed, toggleCol: collapsed, tab, flash: 0, title: titleMap[tab][0], sub: titleMap[tab][1], secs,
      contactCount, docCount, railUnread: ib.unread, railUnreadTitle: ib.unread,
      inbox: { list: ib.items, count: ib.unread, countShow: ib.unread > 0 },
      facts: keyFacts(n, facts), contacts: contactsOf(contacts),
      docs: { vm: V.docsVM(docs, hideDocs), badge: docCount + ' files' }
    };
  };

  V._sideDocsMeta = { step: 0, wanted: [], hideDocs: false };
  V.side = (facts, docs, contacts, hideDocs) => ({ facts: facts || [], docs: docs || [], contacts: contacts || [], hideDocs: !!hideDocs });

  /* step(): the frame of a step, with its left panel */
  V.step = (n, title, date, lead, main, aside, last, deadline) => {
    const docs = (aside && aside.docs) || [];
    const hideDocs = !!(aside && aside.hideDocs);
    const sidebar = leftPanel(n, (aside && aside.facts) || [], docs, (aside && aside.contacts) || [], hideDocs);
    setTimeout(V.tcInitTimer, 50);
    V.B.sidebar = sidebar;
    return { n, title, date, lead, main, sidebar, nav: last === true ? null : last, prev: n > 1,
      docsChip: docs.length && !hideDocs ? docs.length : 0, deadline: deadline || null };
  };

  /* ── the left panel's handlers ── */
  V.tcToggleSidebar = () => {
    const sb = side();
    if (!sb || !document.getElementById('tc-workspace-grid') || !document.getElementById('tc-sidebar-left')) return;
    sb.collapsed = !sb.collapsed;
    sb.toggleCol = sb.collapsed;
    lsSet('tc_left_collapsed', sb.collapsed ? '1' : '0');
    draw();
  };
  V.tcTogglePanel = () => V.tcToggleSidebar();
  V.tcOpenStepDocs = () => {
    V.tcSwitchSidebarTab('docs');
    const sb = side();
    if (sb) { sb.flash++; draw(); }
  };
  V.tcRailClick = (tab) => {
    const sb = side();
    if (sb && !sb.collapsed && E.g._tcActiveSidebarTab === tab) { V.tcToggleSidebar(); return; }
    V.tcSwitchSidebarTab(tab);
  };
  V.tcSwitchSidebarTab = (tab) => {
    if (TABS.indexOf(tab) === -1) tab = 'inbox';
    E.g._tcActiveSidebarTab = tab;
    lsSet('tc_left_tab', tab);
    const sb = side();
    if (!sb) return;
    if (sb.collapsed) { sb.collapsed = false; lsSet('tc_left_collapsed', '0'); }
    sb.tab = tab;
    sb.title = SWITCH_TITLES[tab][0];
    sb.sub = SWITCH_TITLES[tab][1];
    TABS.forEach((k) => {
      const sec = sb.secs[k];
      if (tab === 'all' || tab === k) {
        sec.disp = 'flex';
        sec.hidden = false;
        if (tab !== 'all') { sec.folded = false; sec.arrow = '▾'; }
      } else { sec.disp = 'none'; sec.hidden = true; }
    });
    draw();
  };
  V.tcOpenSidebarWithTab = (tab) => {
    const sb = side();
    if (sb && sb.collapsed) { sb.collapsed = false; lsSet('tc_left_collapsed', '0'); }
    V.tcSwitchSidebarTab(tab);
  };
  V.tcToggleSection = (id) => {
    const sb = side();
    if (!sb || !sb.secs[id]) return;
    const sec = sb.secs[id];
    sec.folded = !sec.folded;
    sec.arrow = sec.folded ? '▶' : '▼';
    draw();
  };
  /* sidebar inbox rows open the message in the mail app; they never move the case */
  V.tcSelectEmail = (id) => { E.g._tcActiveEmailId = id; V.tcMailOpen(id); };
  V.tcRefreshInboxList = () => {
    const sb = side();
    if (!sb || !document.getElementById('tc-inbox-list')) return;
    const ib = inboxVM();
    sb.inbox = { list: ib.items, count: ib.unread, countShow: ib.unread > 0 };
    sb.railUnread = ib.unread;
    draw();
  };
  V.tcInitTimer = () => {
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

  /* ── progressive document reveal: each group's documents appear once what creates them happened ── */
  const DOC_GROUPS = [
    { step: 1, docs: ['contract'], when: () => V.readOk('va1_shannon_contract') },
    { step: 2, docs: ['convey'], when: () => V.readOk('va2_shannon_next') },
    { step: 3, docs: ['check'], when: () => V.readOk('va3_karen_check') },
    { step: 3, docs: ['add1'], when: () => V.readOk('va3_karen_add1') || V.readOk('va3_shannon_add1') },
    { step: 4, docs: ['hoa'], when: () => V.readOk('va4_pma_delivery') || V.readOk('va4_karen_cic2') },
    { step: 4, docs: ['cic2'], when: () => V.readOk('va4_karen_cic2') },
    { step: 4, docs: ['hoamail'], when: () => V.readOk('va4_diana_app15') },
    { step: 5, docs: ['wdi', 'moisture', 'invoice'], when: () => V.readOk('va5_karen_picra') },
    { step: 5, docs: ['inspection', 'picra'], when: () => V.readOk('va5_karen_picra') },
    { step: 6, docs: ['counter', 'paa1u'], when: () => V.readOk('va6_shannon_counter') },
    { step: 6, docs: ['add2'], when: () => V.readOk('va6_shannon_add2') },
    { step: 6, docs: ['picraok', 'paa1'], when: () => V.readOk('va6_karen_ratified') },
    { step: 7, docs: ['fha'], when: () => V.readOk('va7_brad_fha') },
    { step: 7, docs: ['hoaupdate'], when: () => V.readOk('va7_shannon_pma') },
    { step: 7, docs: ['extend'], when: () => V.readOk('va7_karen_extend') },
    { step: 8, docs: ['walk'], when: () => V.readOk('va8_karen_walk') },
    { step: 8, docs: ['alta'], when: () => V.readOk('va8_joel_alta') },
    { step: 8, docs: ['cda'], when: () => V.readOk('va8_diana_cda') },
    { step: 7, docs: ['hoapaid', 'hoaupd'], when: () => V.decOk('va-d-payhold') }
  ];
  const avail = {};
  DOC_GROUPS.forEach((g) => g.docs.forEach((k) => { if (!avail[k]) avail[k] = { step: g.step, when: g.when || null }; }));
  V.sideDocs = (stepNum, wanted) => {
    V._sideDocsMeta = { step: stepNum, wanted, hideDocs: false };
    return wanted.filter((k) => {
      const a = avail[k];
      if (!a) return true;
      if (a.step < stepNum) return true;
      if (!a.when) return true;
      return a.when();
    });
  };
  V.tcRefreshDocs = () => {
    if (!V._sideDocsMeta.wanted.length) return;
    const fresh = V.sideDocs(V._sideDocsMeta.step, V._sideDocsMeta.wanted);
    const sb = side();
    if (!sb || !document.getElementById('tc-sec-docs')) return;
    sb.docs = { vm: V.docsVM(fresh, V._sideDocsMeta.hideDocs), badge: fresh.length + ' files' };
  };
  V.sideContacts = (n) => {
    const byStep = { 1: ['shannon', 'diana', 'jemal', 'karen', 'buyers', 'brad'], 2: ['joel', 'lauren'], 4: ['david', 'pma'], 5: ['keffer', 'eric'], 8: ['jon'] };
    let out = [];
    for (let i = 1; i <= n; i++) out = out.concat(byStep[i] || []);
    return out;
  };

  /* ── what the steps are made of ── */
  V.card = (title, sub, body, type) => V.node({ t: 'card', title, sub, type: type || null, body: '' + body, flash: 0 });
  V.evalNode = () => V.node({ t: 'eval' });
  V.att = (keys) => keys.map((k) => [k, DOCS[k] ? DOCS[k][1] : k]);
  /* an email card, made when it is shown (MAIL_HTML) */
  V.mcard = (id, from, body, o) => {
    o = o || {};
    return () => {
      const c = CONTACTS[from] || {};
      return { subject: V.tcMailSubject(V.tcMailFind(id)), from: o.fromName || c.name, addr: o.addr || c.email, initials: c.initials,
        badge: o.badge === undefined ? c.brokerage : o.badge, avatarBg: c.color,
        to: o.to || ('To: <strong>' + TC_NAME + '</strong> &lt;' + TC_ADDR + '&gt;'),
        body, attach: o.attach ? V.att(o.attach) : null };
    };
  };
  V.inbox = (id, from, body, o) => V.mailSlot(id, V.mcard(id, from, body, o), { receipt: true });
  V.chat = (id, q, choices, fb, who) => {
    const c = CONTACTS[who] || {};
    return V.decision(id, q, choices, fb, { mode: 'chat', sender: c.label || c.name, initials: c.initials, role: c.role + ' · ' + CASE_ADDR });
  };
  V.banner = (key, fn, text) => V.when(key, fn, '<div class="wf-reply-footer-banner" style="display:flex;margin-top:14px;"><span class="wf-reply-footer-icon">&#10004;</span><span>' + text + '</span></div>');
  /* reply scenario: a task card that opens a template reply in Mail, plus the answer it gets */
  V.replyPick = (o) => {
    V.compose({ key: o.key, prompt: o.prompt, to: o.to, cc: o.cc || '', subj: o.subj, inst: o.inst, rules: o.rules, choices: o.choices, ans: o.ans });
    return V.mailTask(o.key, o.title, o.sub || 'Reply in Mail. Pick the template that fits your role, complete the part in [brackets] and send it.', o.sentId) +
      V.inbox(o.replyId, o.replyFrom, o.replyBody, o.replyOpts);
  };
  V.simInbox = (id) => { const e = vaSimMail(id); return V.inbox(e.id, e.from, e.html, e.opts); };
  V.simCompose = (key) => {
    let c = null;
    VA_SIM_COMPOSE.forEach((x) => { if (x.key === key) c = x; });
    if (c.kind === 'replyPick') return V.replyPick(vaSimReplyPickArgs(key));
    V.compose(c.compose);
    return V.mailTask(c.key, c.task.title, c.task.sub, c.task.sentId) + V.simInbox(c.replyId);
  };
  V.simDec = (id) => {
    let d = null;
    VA_SIM_DECISIONS.forEach((x) => { if (x.id === id) d = x; });
    return d.mode === 'chat' ? V.chat(d.id, d.q, d.choices, d.fb, d.who) : V.decision(d.id, d.q, d.choices, d.fb);
  };
  V.simReplyId = (key) => { let r = null; VA_SIM_COMPOSE.forEach((x) => { if (x.key === key) r = x.replyId; }); return r; };
  V.simReplyOk = (key) => V.replyOk(key, V.simReplyId(key));
}

/* ══════════════════════════════════════════════════════════
   A step's workspace (tc-ca-seller-case.js step()): the left panel with
   its rail (Communications, Key Facts, Contacts, Documents), the step's
   header card and its content, and the panel's handlers
   (tcToggleSidebar, tcRailClick, tcSwitchSidebarTab, tcToggleSection,
   tcRefreshInboxList, tcRefreshDocs).
   ══════════════════════════════════════════════════════════ */
import { H } from '../../engine.jsx';
import { CONTACTS, CONTACT_ORDER, DOCS, DOC_TYPES } from './data.js';
import { ICON_MAIL, ICON_DOC, ICON_CAL, ICON_ALERT } from './icons.jsx';

const TABS = ['inbox', 'facts', 'contacts', 'docs'];
const SWITCH_TITLES = {
  all: ['Transaction Tools', '8638 Hollywood Blvd &middot; Listing File'],
  inbox: ['Communications', 'Inbox &amp; Sent Messages'],
  facts: ['Key Transaction Facts', '8638 Hollywood Blvd &middot; Los Angeles'],
  contacts: ['Parties &amp; Contacts', 'Directory'],
  docs: ['Documents &amp; Files', 'Escrow &amp; Contract Files']
};
/* style="display:… !important" (React cannot write !important) */
const important = (d) => (el) => {
  if (!el) return;
  if (d) el.style.setProperty('display', d, 'important'); else el.style.removeProperty('display');
};
const ls = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* */ } };

export function workspace(C) {
  const { g, byId, W } = C;
  const stepNo = () => W.step + 1;

  /* the docs available now (sideDocs) */
  const available = (stepNum, wanted) => wanted.filter((k) => {
    const a = C.docAvail[k];
    if (!a) return true;
    if (a.step < stepNum) return true;
    if (!a.when) return true;
    return a.when();
  });
  C.sideDocs = (stepNum, wanted) => ({ stepNum, wanted });

  /* the inbox part of the panel (tcRefreshInboxList draws it again) */
  const inboxNow = () => {
    const unlocked = C.emails.filter(C.mailIsVisible).sort(C.mailSortNewest);
    const inbox = unlocked.filter((e) => e.folder === 'inbox');
    const isUnread = (e) => e.folder === 'inbox' && C.mailIsVisible(e) && !C.mailIsRead(e.id);
    let unread = 0;
    inbox.forEach((e) => { if (isUnread(e)) unread++; });
    return {
      unread,
      items: inbox.slice(0, 3).map((e) => ({
        id: e.id, unread: isUnread(e), bg: e.avatarBg, initials: e.avatarInitials, name: e.senderName,
        time: C.mailShortTime(e), subj: C.mailSubject(e), snip: C.mailSnip(e)
      }))
    };
  };
  g.tcRefreshInboxList = () => {
    const u = C.cur('side:' + stepNo());
    if (!u || !byId('tc-inbox-list')) return;
    u.inbox = inboxNow(); u.inboxK = (u.inboxK || 0) + 1;
    C.draw();
  };
  /* tcRefreshDocs: the documents part drawn again from the case */
  C.refreshDocs = () => {
    const meta = C.sideDocsMeta;
    if (!meta.wanted.length) return;
    const fresh = available(meta.step, meta.wanted);
    C.sideDocsMeta = { step: meta.step, wanted: meta.wanted, hideDocs: false };
    const u = C.cur('side:' + stepNo());
    if (!u || !byId('tc-sec-docs')) return;
    u.docs = fresh; u.hideDocs = meta.hideDocs; u.docsK = (u.docsK || 0) + 1; u.docsBadge = fresh.length; u.filed = filedNow();
    C.draw();
  };

  /* ── the panel's handlers ── */
  const side = () => C.cur('side:' + stepNo());
  /* the plain page flips these classes on the spot, before anything else changes; the same classes are set
     here before the step is drawn again (its transitions start at the click, as they did) */
  const flipNow = (el, cls, on) => {
    if (!el || el.classList.contains(cls) === on) return;
    el.classList.toggle(cls, on);
  };
  const collapseNow = (on) => {
    flipNow(byId('tc-sidebar-left'), 'collapsed', on);
    flipNow(byId('tc-workspace-grid'), 'left-collapsed', on);
  };
  g.tcToggleSidebar = () => {
    const u = side();
    if (!u || !byId('tc-workspace-grid') || !byId('tc-sidebar-left')) return;
    u.collapsed = !u.collapsed;
    u.tglCol = u.collapsed;   /* only here (and when the panel is built) does the plain page relabel the toggle */
    collapseNow(u.collapsed);
    C.draw();
    lsSet('tc_left_collapsed', u.collapsed ? '1' : '0');
  };
  g.tcTogglePanel = () => g.tcToggleSidebar();
  g.tcOpenStepDocs = () => {
    g.tcSwitchSidebarTab('docs');
    /* the flash class stays on the button until the panel is built again, as on the plain page */
    const su = side();
    if (su) su.flash = true;
    const btn = document.querySelector('.tc-rail-btn[data-tab="docs"]');
    if (btn) {
      btn.classList.remove('tc-rail-flash');
      void btn.offsetWidth;
      btn.classList.add('tc-rail-flash');
    }
  };
  g.tcRailClick = (tab) => {
    const panel = byId('tc-sidebar-left');
    if (panel && !panel.classList.contains('collapsed') && g._tcActiveSidebarTab === tab) {
      g.tcToggleSidebar();
      return;
    }
    g.tcSwitchSidebarTab(tab);
  };
  g.tcSwitchSidebarTab = (tab) => {
    if (TABS.indexOf(tab) === -1) tab = 'inbox';
    g._tcActiveSidebarTab = tab;
    lsSet('tc_left_tab', tab);
    const u = side();
    if (!u || !byId('tc-sidebar-left')) return;
    if (u.collapsed) { u.collapsed = false; lsSet('tc_left_collapsed', '0'); }
    collapseNow(false);
    document.querySelectorAll('.tc-rail-btn').forEach((b) => flipNow(b, 'active', b.getAttribute('data-tab') === tab));
    u.rail = tab;
    u.title = SWITCH_TITLES[tab][0]; u.sub = SWITCH_TITLES[tab][1];
    TABS.forEach((k) => {
      const s = u.sec[k];
      const show = tab === 'all' || tab === k;
      if (show) {
        s.hidden = false; s.disp = 'flex';
        if (tab !== 'all') { s.folded = false; s.arrow = '▾'; }
      } else {
        s.hidden = true; s.disp = 'none';
      }
    });
    C.draw();
  };
  g.tcOpenSidebarWithTab = (tab) => {
    const u = side();
    if (u && u.collapsed && byId('tc-sidebar-left')) { u.collapsed = false; collapseNow(false); C.draw(); lsSet('tc_left_collapsed', '0'); }
    g.tcSwitchSidebarTab(tab);
  };
  g.tcToggleSection = (secId) => {
    const u = side();
    if (!u || !byId('tc-sec-' + secId)) return;
    const s = u.sec[secId];
    s.folded = !s.folded;
    s.arrow = s.folded ? '▶' : '▼';
    C.draw();
  };
  /* sidebar inbox rows open the message in the mail app; they never move the case */
  g.tcSelectEmail = (emailId) => {
    g._tcActiveEmailId = emailId;
    g.tcMailOpen(emailId);
  };

  /* ── the panel ── */
  const keyFacts = (n, stepFacts) => {
    const defaults = [
      ['Seller', 'Raymond Philips'],
      ['Property', '8638 Hollywood Blvd, Los Angeles 90069'],
      ['List Price', '$2,198,000'],
      ['MLS', n >= 2 ? 'MLS# 25620067 · live Nov 20, 2025' : 'Not listed yet'],
      ['Contract Price', n >= 4 ? '$2,050,000 (accepted Jan 28)' : (n === 3 ? 'Offers in negotiation' : 'No offer yet')],
      ['Buyer', n >= 3 ? '844 LLC (Puneet Mehta) · Compass' : 'None yet'],
      ['Escrow #', n >= 4 ? '004274-PA · Closed Escrow' : 'Not opened'],
      ['COE', n >= 4 ? 'Thu, Feb 12, 2026 (ETA No. 1)' : 'Set by the offer'],
      ['Seller credit', n >= 7 ? '$15,000 + 17 repairs' : 'None']
    ];
    const shown = {};
    const rows = [];
    (stepFacts || []).forEach((f, i) => {
      shown[f[0].toLowerCase()] = true;
      rows.push(<div key={'s' + i} className="tc-fact-row"><span className="tc-fact-label">{f[0]}</span><span className="tc-fact-val" style={{ color: 'var(--v-blue,#1565c0)' }}>{f[1]}</span></div>);
    });
    defaults.forEach((f, i) => {
      if (!shown[f[0].toLowerCase()]) rows.push(<div key={'d' + i} className="tc-fact-row"><span className="tc-fact-label">{f[0]}</span><span className="tc-fact-val">{f[1]}</span></div>);
    });
    return <div className="tc-facts-card">{rows}</div>;
  };
  const contacts = (keys) => {
    const on = {};
    (keys || []).forEach((k) => { on[k] = true; });
    return (
      <div className="tc-contacts-list">
        {CONTACT_ORDER.filter((k) => CONTACTS[k] && on[k]).map((k) => {
          const c = CONTACTS[k];
          return (
            <div key={k} className="tc-contact-card active-step">
              <div className="tc-contact-top">
                <div className="tc-contact-avatar" style={{ background: c.color || 'var(--v-navy)' }}>{c.initials}</div>
                <div className="tc-contact-meta">
                  <div className="tc-contact-name">{c.name}</div>
                  <div className="tc-contact-role">{c.role}</div>
                </div>
              </div>
              <div className="tc-contact-links">
                <div><strong>Company:</strong>{' ' + (c.brokerage || '')}</div>
                <div><strong>Email:</strong>{' '}<span style={{ color: 'var(--v-blue,#1565c0)' }}>{c.email}</span></div>
                <div><strong>Phone:</strong>{' ' + c.phone}</div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };
  /* which documents were filed in SkySlope when the list was drawn: the badge keeps that text until the list is
     drawn again, while caNewSsMarkSidebarDocAssigned changes only the class and draggable */
  const filedNow = () => Object.keys(DOCS).filter((k) => !!C.SS_STATE['hs-ss_' + k]);
  const docs = (keys, hideDocs, filed) => {
    if (!keys || !keys.length) {
      return <div style={{ fontSize: '11px', color: '#94a3b8', padding: '8px', textAlign: 'center' }}>No documents assigned to this phase yet.</div>;
    }
    return (
      <div className="tc-docs-list">
        {keys.filter((k) => DOCS[k]).map((k) => {
          const d = DOCS[k];
          const meta = DOC_TYPES[k] || { type: 'contract', badge: 'draft', label: 'Document' };
          const assigned = !!C.SS_STATE['hs-ss_' + k];
          const wasFiled = filed ? filed.indexOf(k) > -1 : assigned;
          const badge = wasFiled ? 'signed' : meta.badge;
          const text = wasFiled ? '📋 Filed' : (badge === 'signed' ? '✅ Signed' : (badge === 'draft' ? '📝 Draft' : '🔒 Locked'));
          return (
            <button key={k} type="button" className={'tc-doc-item mh-doc' + (assigned ? ' is-assigned' : '')} data-doc={k}
              style={hideDocs ? { display: 'none' } : undefined} draggable={assigned ? 'false' : 'true'}
              onDragStart={(ev) => g.caNewDocDragStart(ev.nativeEvent, k, ev.currentTarget)} onDragEnd={(ev) => g.caNewDocDragEnd(ev.nativeEvent, k)}
              onClick={() => g.caNewOpen(k)} title={'Drag to SkySlope slot or click to preview ' + d[1]}>
              <div className="tc-doc-icon">{ICON_DOC}</div>
              <div className="tc-doc-meta">
                <div className="tc-doc-title">{d[1]}</div>
                <div className="tc-doc-sub">{meta.label + ' · ' + d[2]}</div>
              </div>
              <span className={'tc-doc-badge ' + badge}>{text}</span>
            </button>
          );
        })}
      </div>
    );
  };
  const panelInit = (n, facts, docKeys, contactKeys, hideDocs) => () => {
    const collapsed = ls('tc_left_collapsed') === '1';
    let tab = ls('tc_left_tab') || 'inbox';
    if (TABS.indexOf(tab) === -1) tab = 'inbox';
    g._tcActiveSidebarTab = tab;
    const inbox = inboxNow();
    const contactCount = contactKeys.length, docCount = docKeys.length;
    const titleMap = {
      inbox: ['Communications', (inbox.unread > 0 ? inbox.unread + ' new message' + (inbox.unread > 1 ? 's' : '') : 'Inbox &amp; Sent')],
      facts: ['Key Transaction Facts', '8638 Hollywood Blvd &middot; Los Angeles'],
      contacts: ['Parties &amp; Contacts', contactCount + ' active participants'],
      docs: ['Documents &amp; Files', docCount + ' phase documents']
    };
    const sec = {};
    TABS.forEach((k) => { const vis = tab === k; sec[k] = { hidden: !vis, disp: vis ? '' : 'none', folded: false, arrow: '▾' }; });
    /* step(): setTimeout(tcInitTimer, 50) each time a step is built */
    setTimeout(() => { if (typeof g.tcInitTimer === 'function') g.tcInitTimer(); }, 50);
    return {
      collapsed, tglCol: collapsed, rail: tab, title: titleMap[tab][0], sub: titleMap[tab][1], sec,
      railInboxTitle: 'Communications (' + inbox.unread + ' unread)', contactCount, docCount,
      inbox, docs: docKeys, hideDocs, docsBadge: docCount, filed: filedNow()
    };
  };
  const Panel = ({ u, n, facts, contactKeys }) => {
    const ib = u.inbox;
    const sec = (k, extra, head, content) => (
      <div className={'tc-toolbox-section' + extra + (u.sec[k].hidden ? ' is-hidden' : '') + (u.sec[k].folded ? ' is-folded' : '')} id={'tc-sec-' + k} ref={important(u.sec[k].disp)}>
        {head}
        <div className="tc-sec-content">{content}</div>
      </div>
    );
    const head = (k, title, right) => (
      <div className="tc-mac-sec-header" onClick={() => g.tcToggleSection(k)}>
        <div className="tc-mac-sec-left">{title}</div>
        {right}
      </div>
    );
    const railBtn = (tab, title, icon, badge) => (
      <button type="button" className={'tc-rail-btn' + (u.rail === tab ? ' active' : '') + (tab === 'docs' && u.flash ? ' tc-rail-flash' : '')} data-tab={tab} onClick={() => g.tcRailClick(tab)} title={title}>{icon}{badge}</button>
    );
    const toggleTitle = u.tglCol ? 'Expand panel' : 'Collapse panel';
    return (
      <aside className={'tc-sidebar-left' + (u.collapsed ? ' collapsed' : '')} id="tc-sidebar-left">
        <div className="tc-sidebar-rail">
          <button type="button" className="tc-rail-toggle-btn" onClick={() => g.tcToggleSidebar()} title={toggleTitle} aria-label={toggleTitle} aria-expanded={u.tglCol ? 'false' : 'true'}>
            <svg className="tc-ico-collapse" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line><polyline points="16 15 13 12 16 9"></polyline></svg>
            <svg className="tc-ico-expand" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line><polyline points="13 9 16 12 13 15"></polyline></svg>
          </button>
          <div className="tc-rail-divider"></div>
          {railBtn('inbox', u.railInboxTitle,
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"></path><polyline points="22 6 12 13 2 6"></polyline></svg>,
            <span className="tc-rail-badge" id="tc-rail-unread-badge" style={ib.unread > 0 ? undefined : { display: 'none' }}></span>)}
          {railBtn('facts', 'Key Transaction Facts',
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1"></rect><line x1="8" y1="11" x2="16" y2="11"></line><line x1="8" y1="15" x2="14" y2="15"></line></svg>)}
          {railBtn('contacts', 'Parties & Contacts (' + u.contactCount + ')',
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>)}
          {railBtn('docs', 'Documents & Files (' + u.docCount + ')',
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>)}
        </div>
        <div className="tc-sidebar-content" id="tc-sidebar-content">
          <div className="tc-sidebar-header">
            <div className="tc-sidebar-brand">
              <span className="tc-sidebar-status-dot"></span>
              <div>
                <span className="tc-sidebar-title" id="tc-pane-title" dangerouslySetInnerHTML={H(u.title)} />
                <span className="tc-sidebar-sub" id="tc-pane-sub" dangerouslySetInnerHTML={H(u.sub)} />
              </div>
            </div>
          </div>
          <div className="tc-toolbox-body" id="tc-toolbox-body">
            {sec('inbox', '',
              head('inbox', <><span className="tc-mac-sec-title">Communications</span><span className="tc-mac-count-pill" id="tc-inbox-unread-count" style={ib.unread > 0 ? undefined : { display: 'none' }}>{ib.unread + ' new'}</span></>,
                <span className="tc-mac-chevron" id="tc-arrow-inbox">{u.sec.inbox.arrow}</span>),
              <>
                <button type="button" className="tc-open-mail-btn" onClick={() => g.tcMailOpen()}>{ICON_MAIL}<span>Open Mail</span><b id="tc-open-mail-count" style={ib.unread > 0 ? undefined : { display: 'none' }}>{ib.unread + ' new'}</b></button>
                <div className="tc-inbox-recent-label">Recent messages</div>
                <div className="tc-inbox-list" id="tc-inbox-list" key={'ib' + (u.inboxK || 0)}>
                  {!ib.items.length
                    ? <div style={{ fontSize: '11px', color: '#94a3b8', padding: '16px 8px', textAlign: 'center' }}>No messages yet.</div>
                    : ib.items.map((e) => (
                      <button key={e.id} type="button" className={'tc-inbox-item' + (e.unread ? ' unread' : '')} data-id={e.id} onClick={() => g.tcSelectEmail(e.id)}>
                        <div className="tc-inbox-avatar" style={{ background: e.bg }}>{e.initials}</div>
                        <div className="tc-inbox-item-body">
                          <div className="tc-inbox-item-top">
                            <span className="tc-inbox-sender">{e.unread ? <span className="tc-unread-dot"></span> : null}{e.name}</span>
                            <span className="tc-inbox-time">{e.time}</span>
                          </div>
                          <div className="tc-inbox-subj">{e.subj}</div>
                          <div className="tc-inbox-snip">{e.snip}</div>
                        </div>
                      </button>
                    ))}
                </div>
              </>)}
            {sec('facts', '',
              head('facts', <span className="tc-mac-sec-title">Key Transaction Facts</span>,
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><span className="tc-mac-sec-badge">8638 Hollywood</span><span className="tc-mac-chevron" id="tc-arrow-facts">{u.sec.facts.arrow}</span></div>),
              keyFacts(n, facts))}
            {sec('contacts', '',
              head('contacts', <span className="tc-mac-sec-title">Parties &amp; Contacts</span>,
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><span className="tc-mac-sec-badge">{u.contactCount + ' active'}</span><span className="tc-mac-chevron" id="tc-arrow-contacts">{u.sec.contacts.arrow}</span></div>),
              contacts(contactKeys))}
            {sec('docs', ' tc-docs-section mh-docs-section open',
              head('docs', <span className="tc-mac-sec-title">Documents &amp; Files</span>,
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><span className="tc-mac-sec-badge">{u.docsBadge + ' files'}</span><span className="tc-mac-chevron" id="tc-arrow-docs">{u.sec.docs.arrow}</span></div>),
              <DocsPart key={'d' + (u.docsK || 0)}>{docs(u.docs, u.hideDocs, u.filed)}</DocsPart>)}
          </div>
        </div>
      </aside>
    );
  };

  /* step(n, title, date, lead, main, aside, last, deadline) */
  C.step = (n, title, date, lead, main, aside, last, deadline) => {
    const facts = (aside && aside.facts) || [];
    const sd = (aside && aside.docs) || { stepNum: n, wanted: [] };
    const contactKeys = (aside && aside.contacts) || [];
    const hideDocs = !!(aside && aside.hideDocs);
    const u = C.u('side:' + n, () => {
      /* sideDocs(stepNum, wanted): the documents whose trigger has fired */
      C.sideDocsMeta = { step: sd.stepNum, wanted: sd.wanted, hideDocs: false };
      return panelInit(n, facts, available(sd.stepNum, sd.wanted), contactKeys, hideDocs)();
    });
    let nav = null;
    if (last === 'gated') {
      nav = (
        <div className="wf-nav">
          {n > 1 ? <button className="wf-nav-btn outline" onClick={() => C.A.wfPrev()}>&larr; Previous</button> : null}
          <button className="wf-nav-btn primary" onClick={() => g.caNewGatedNext()}>Continue &rarr;</button>
        </div>
      );
    } else if (last !== true) {
      nav = (
        <div className="wf-nav">{' '}
          {n > 1 ? <><button className="wf-nav-btn outline" onClick={() => C.A.wfPrev()}>&larr; Previous</button>{' '}</> : null}
          <button className="wf-nav-btn primary" onClick={() => C.A.wfNext()}>Continue &rarr;</button>{' '}
        </div>
      );
    }
    const docCount = u.docCount;
    return (
      <div className="tc-workspace-root">
        <div className={'tc-workspace-grid' + (u.collapsed ? ' left-collapsed' : '')} id="tc-workspace-grid">
          <Panel u={u} n={n} facts={facts} contactKeys={contactKeys} />
          <main className="tc-main-workspace">
            <div className="tc-step-header-card">
              <div className="tc-step-header-top">
                <span className="tc-step-badge">{'Step ' + n + ' of 8'}</span>
                <span className="tc-step-date-chip">{ICON_CAL}<span>{date}</span></span>
              </div>
              <h2 className="tc-step-title">{title}</h2>
              <p className="tc-step-lead" dangerouslySetInnerHTML={H(lead)} />
              {docCount > 0 && !hideDocs ? (
                <button type="button" className="tc-step-docs-chip" onClick={() => g.tcOpenStepDocs()}>
                  <span className="tc-step-docs-icon">{ICON_DOC}</span>
                  <span>{'The documents for this step (' + docCount + ') are in the '}<strong>Documents</strong> tab.</span>
                  <em>View documents &rarr;</em>
                </button>
              ) : null}
              {deadline ? (
                <div className={'tc-step-contingency-chip' + (deadline.critical ? ' critical' : '')}>
                  <span className="tc-dl-icon">{ICON_ALERT}</span>
                  <span className="tc-dl-text">{deadline.text}</span>
                  <strong className="tc-dl-days">{deadline.days}</strong>
                </div>
              ) : null}
            </div>
            <div className="tc-main-content">{main}</div>
            {nav}
          </main>
        </div>
      </div>
    );
  };
  C.side = (facts, docs, contacts, hideDocs) => ({ facts: facts || [], docs, contacts: contacts || [], hideDocs: !!hideDocs });
  C.sideContacts = (n) => {
    const byStep = { 1: ['ben', 'emily', 'raymond'], 3: ['craig'], 4: ['patsy'], 7: ['cesar', 'ingrid'] };
    let out = [];
    for (let i = 1; i <= n; i++) out = out.concat(byStep[i] || []);
    return out;
  };
}
const DocsPart = ({ children }) => children;

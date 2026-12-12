/** @jsxImportSource ./docusign/jsx */
/* ══════════════════════════════════════════════════════════
   DocuSign test drive (was Docusign/testdrive-docusign.html): a practice copy
   of DocuSign eSignature with ten lessons walked by the shared lesson engine,
   scenario drills, a final exam and a guided tour.

   The plain page's scripts are modules in ./docusign: app.jsx (the product and
   the course), sim.jsx (the lesson engine: walkthrough, toasts, document
   viewer), tour.jsx, the data files, and ui.jsx, the small runtime that lets the
   page keep its timing. A part the page filled with innerHTML is a Region here,
   drawn again (fresh) only when that same function runs; what the page changed
   in place lives in that region's state and goes when it is drawn again; boxes
   the page appended to <body> are layers. This file is the page's own markup:
   the strip, the DocuSign chrome, the sidebar as first served, the footer and
   the tour.
   ══════════════════════════════════════════════════════════ */
import { useEffect } from 'react';
import Page from '../../../components/Page.jsx';
import { CSS } from '../../../lib/css.js';
import docusignCss from './docusign/docusign.css?raw';
/* app.jsx first: it loads the data files in the order the page's <script> tags did
   (the curriculum, then the account catalogue that reads DS_TODAY from it) */
import {
  dsBoot, dsTeardown, dsShell, dsGoto, dsOpenTemplates, dsToggleSidebar, dsOpenNewEnvelope, dsToggleSidebarGroup,
  dsQuickView, dsOpenSent, dsOpenDeleted, dsDemoAction, dsToggleAccountDropdown, dsResetProgress,
  SbGroup, SbExtra, SbMoreBtn, dsSetStaticSidebar
} from './docusign/app.jsx';
import { Region, Live, Layers, FrameDecos, resetUi, cx } from './docusign/ui.jsx';
import { simTeardown, simToast } from './docusign/sim.jsx';
import { DsTour, dsTourMount, dsTourTeardown } from './docusign/tour.jsx';

/* the page's inline <style> */
const PAGE_CSS = `
    html, body { height: 100%; }
    body.td-fullscreen { display: flex; flex-direction: column; height: 100vh; overflow: hidden; margin: 0; background: #f4f5f7; }

    .td-strip { flex: none; background: #001924; color: #fff; display: flex; align-items: center; gap: 12px; padding: 0 22px; height: 36px; font-size: 12.5px; }
    .td-strip-back { color: #d3e2f0; font-weight: 700; text-decoration: none; display: flex; align-items: center; gap: 5px; flex: none; }
    .td-strip-back:hover { color: #fff; text-decoration: none; }
    .td-strip-dot { width: 4px; height: 4px; border-radius: 50%; background: rgba(255, 255, 255, .35); flex: none; }
    .td-strip-app { font-weight: 800; flex: none; }
    .td-strip-app b { color: #ffc400; }
    .td-strip-msg { color: #9fb4c9; margin-left: auto; font-size: 12px; }
    .td-strip-reset-btn { background: rgba(255,255,255,.15); border: 1px solid rgba(255,255,255,.25); color: #e2e8f0; border-radius: 4px; font-size: 11px; font-weight: 600; padding: 3px 9px; cursor: pointer; margin-left: 8px; }
    .td-strip-reset-btn:hover { background: rgba(255,255,255,.25); color: #fff; }
    @media (max-width: 640px) { .td-strip-msg { display: none; } }
`;

const TOPNAV = [['dashboard', 'Home'], ['envelopes', 'Agreements'], ['templates', 'Templates'], ['reports', 'Reports'], ['settings', 'Admin']];

/* The sidebar as the page served it. dsRenderSidebar() replaces it (the region is
   drawn again) on the first view that has a sidebar; until then it is this. */
export function staticSidebar() {
  return <>
    <button className="ds-new-btn" onClick={() => dsOpenNewEnvelope()}>
      <span className="ds-new-btn-label">Start Now</span>
      {' '}
      <span className="ds-new-btn-caret" id="dsStartCaret"></span>
    </button>
    <SbGroup id="dsGrpEnvelopes">
      <button type="button" className="ds-sb-grouphead" onClick={() => dsToggleSidebarGroup('dsGrpEnvelopes')}>
        <svg className="ds-sb-caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
        {' '}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" /><polyline points="22 6 12 13 2 6" /></svg>
        {' '}
        <span>Envelopes</span>
      </button>
      <ul className="ds-sidebar-nav">
        <li><a onClick={() => dsQuickView('inbox')} id="sb-inbox">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12" /><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" /></svg>
          {' '}Inbox{' '}
        </a></li>
        <li><a onClick={() => dsOpenSent()} id="sb-sent">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
          {' '}Sent{' '}
        </a></li>
        <li><a onClick={() => dsQuickView('completed')} id="sb-completed">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
          {' '}Completed{' '}
        </a></li>
        <li><a onClick={() => dsQuickView('action')} id="sb-action">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z" /></svg>
          {' '}Action Required{' '}
        </a></li>
      </ul>
      <SbExtra>
        <li><a onClick={() => dsQuickView('draft')} id="sb-drafts">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>
          {' '}Drafts{' '}
        </a></li>
        <li><a onClick={() => dsOpenDeleted()} id="sb-deleted">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
          {' '}Deleted{' '}
        </a></li>
        <li><a onClick={() => dsQuickView('waiting')} id="sb-waiting">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
          {' '}Waiting for Others{' '}
        </a></li>
        <li><a onClick={() => dsQuickView('expired')} id="sb-expiring">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
          {' '}Expiring Soon{' '}
        </a></li>
        <li><a onClick={() => dsQuickView('authfail')} id="sb-authfail">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
          {' '}Authentication Failed{' '}
        </a></li>
        <li><a onClick={() => dsGoto('bulk-send')} id="sb-bulk">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="22 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>
          {' '}Bulk Send{' '}
        </a></li>
      </SbExtra>
      <SbMoreBtn />
    </SbGroup>
    <SbGroup id="dsGrpFolders">
      <button type="button" className="ds-sb-grouphead" onClick={() => dsToggleSidebarGroup('dsGrpFolders')}>
        <svg className="ds-sb-caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
        {' '}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>
        {' '}
        <span>Folders</span>
      </button>
      <ul className="ds-sidebar-nav" id="dsSbFolders"><Region id="folders" host="dsSbFolders" /></ul>
    </SbGroup>
    <ul className="ds-sidebar-nav flush">
      <li><a onClick={() => dsGoto('powerforms')} id="sb-powerforms">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
        {' '}PowerForms{' '}
      </a></li>
      <li><a onClick={() => dsOpenTemplates()} id="sb-templates">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
        {' '}Templates{' '}
      </a></li>
    </ul>
    <div className="ds-sb-training" id="dsSbTraining">
      <div className="ds-sidebar-label">Training</div>
      <ul className="ds-sidebar-nav flush">
        <li><a onClick={() => dsGoto('lessons')} id="sb-scenarios">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
          {' '}Lessons{' '}
        </a></li>
        <li><a onClick={() => dsGoto('complete-transaction')} id="sb-exam">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="6" /><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11" /></svg>
          {' '}Final Exam{' '}
        </a></li>
      </ul>
    </div>
  </>;
}

/* The page's body. Mounted once Page has the stylesheets in, which is when the
   plain page's DOMContentLoaded ran. */
function DsPage() {
  useEffect(() => {
    let live = true;
    queueMicrotask(() => {
      if (!live) return;
      resetUi();
      dsSetStaticSidebar(staticSidebar());
      dsTourMount();
      dsBoot();
    });
    return () => { live = false; dsTeardown(); simTeardown(); dsTourTeardown(); resetUi(); };
  }, []);

  return <>
    <header className="scbar">
      <a className="scbar-back" href="../index.html#test-drive-open" onClick={() => dsResetProgress()}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9.5 3.5 5 8l4.5 4.5" /></svg><span>Test Drive</span></a>
      <span className="scbar-id"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" /></svg><span className="scbar-name">SkillCloud</span></span>
      <span className="scbar-sep">/</span>
      <span className="scbar-ctx">DocuSign<em>Test drive</em></span>
      <div className="scbar-right">
        <span className="scbar-safe"><i></i>Practice sandbox<span>&middot; nothing is saved</span></span>
      </div>
    </header>

    <div className="ds-app" id="dsApp">
      <header className="ds-topbar" id="dsTopbar">
        <div className="ds-brand">
          <button type="button" className="ds-hamburger" id="dsHamburger" onClick={() => dsToggleSidebar()} aria-label="Toggle navigation menu">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
          </button>
          {' '}
          <img src="Images-resources/OIP.webp" alt="Docusign" className="ds-logo-img" />
        </div>
        <Live>{() => (
          <nav className="ds-topnav" id="dsTopnav">
            {TOPNAV.map(([v, label]) => (
              <a key={v} className={cx('ds-topnav-item', dsShell.topnav[v] && 'active')} data-view={v} onClick={() => (v === 'templates' ? dsOpenTemplates() : dsGoto(v))}>{label}</a>
            ))}
          </nav>
        )}</Live>
        <div className="ds-topbar-right">
          <Live>{() => (
            <button type="button" className={cx('ds-training-btn', dsShell.trainingActive && 'active', dsShell.inLesson && 'in-lesson')} id="dsTrainingBtn" onClick={() => dsGoto('lessons')} title="View Lessons & Training Curriculum">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ds-t-icon">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
              {' '}
              <span className="ds-t-label">Training</span>
              {' '}
              <span className="ds-t-badge" id="dsTrainingBadge">{dsShell.badge}</span>
            </button>
          )}</Live>
          {' '}
          <button className="ds-help-btn" title="View layout density" onClick={() => simToast('View layout density')}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="4" y1="9" x2="20" y2="9" /><line x1="4" y1="15" x2="20" y2="15" /><circle cx="8" cy="9" r="2" /><circle cx="16" cy="15" r="2" /></svg>
          </button>
          {' '}
          <button className="ds-help-btn" title="Help" onClick={() => dsDemoAction('The Docusign Help Center')}>?</button>
          {' '}
          <div className="ds-avatar-wrap" onClick={(event) => dsToggleAccountDropdown(event)} title="Gerald Aburto / Alex Rivera">
            <Live>{() => <div className="ds-user-avatar" id="dsUserAvatar" style={{ cursor: 'pointer', background: '#cce4ff', color: '#004b99', fontWeight: 700 }}>{dsShell.avatar}</div>}</Live>
            {' '}
            <span className="ds-avatar-dot"></span>
          </div>
        </div>
      </header>

      <Live>{() => <div className={cx('ds-sidebar-backdrop', dsShell.sbOpen && 'open')} id="dsSidebarBackdrop" onClick={() => dsToggleSidebar(false)}></div>}</Live>

      <Live>{() => (
        <div className={cx('ds-layout', dsShell.noSidebar && 'no-sidebar')}>
          <aside className={cx('ds-sidebar', dsShell.sbOpen && 'open')} id="dsSidebar" style={dsShell.sbHidden ? { display: 'none' } : undefined}>
            <Region id="sidebar" host="dsSidebar" />
          </aside>
          <main className="ds-main">
            <div id="dsRoot"><Region id="root" host="dsRoot" /></div>
          </main>
        </div>
      )}</Live>
    </div>

    <footer className="ds-legal">
      <button type="button" onClick={() => dsDemoAction('Changing the interface language')}>English (US) &#9662;</button>
      <span>&middot;</span>
      <button type="button" onClick={() => dsDemoAction('Contact Us')}>Contact Us</button>
      <span>&middot;</span>
      <button type="button" onClick={() => dsDemoAction('Terms of Use')}>Terms of Use</button>
      <span>&middot;</span>
      <button type="button" onClick={() => dsDemoAction('Privacy Notice')}>Privacy</button>
      <span>&middot;</span>
      <button type="button" onClick={() => dsDemoAction('Intellectual Property')}>Intellectual Property</button>
      <span>&middot;</span>
      <button type="button" onClick={() => dsDemoAction('Trust Center')}>Trust</button>
      <span>&middot;</span>
      <span className="ds-legal-copy">Copyright &copy; 2026 Docusign, Inc. All rights reserved</span>
    </footer>

    <DsTour />
    <Layers />
    <FrameDecos />
  </>;
}

export default function DocuSignTestDrive() {
  return (
    <Page title="DocuSign Test Drive — SkillCloud Academy" css={[CSS.topbar, CSS.styles, CSS.simEngine]} bodyClass="h-body td-fullscreen">
      <style>{docusignCss}</style>
      <style>{PAGE_CSS}</style>
      <DsPage />
    </Page>
  );
}

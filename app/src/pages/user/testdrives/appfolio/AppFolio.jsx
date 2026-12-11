/* ══════════════════════════════════════════════════════════
   AppFolio test drive (was AppFolio/testdrive-appfolio.html).

   The page's frame (the SkillCloud strip, the AppFolio top bar, the layout
   boxes, the tour overlay, the question layer) is written here once, as the
   plain page's HTML was. What the plain scripts painted into it is in
   app.jsx; each painted place is a region (bus.js) drawn here, keyed by its
   version so it is drawn again only when its own render function ran.
   The sim engine's markup (toasts, document viewer, walkthrough card) follows
   the frame, where SimEngine.init appended it; the two popups and the
   self-test panel are appended to <body> when they open, as before.

   Boot is the plain page's DOMContentLoaded, in the same order: the app
   (afLoad, the engine, demo mode, chrome, root), then the first-visit tour.
   ══════════════════════════════════════════════════════════ */
import { Fragment, useLayoutEffect, useReducer } from 'react';
import { createPortal, flushSync } from 'react-dom';
import Page from '../../../../components/Page.jsx';
import { CSS } from '../../../../lib/css.js';
import { V, regions, setCommit } from './bus.js';
import {
  afBoot, afTourBoot, afxSelftest, afxSelftestOnBoot, afxUnlistenAll,
  afToggleSidebar, afGoto, afGlobalSearchInput, afGlobalSearchKey, afToggleSearchScopes, afDemoAction
} from './app.jsx';
/* (after app.jsx: the engine and the data modules read it while they load) */
import { EngineMarkup, listen } from './engine.jsx';
import cssApp from './appfolio.css?raw';
import cssShell from './appfolio-shell.css?raw';

/* the React mount point stands where <body> was (body.af-fullscreen is a flex column) */
const cssRoot = 'body.af-fullscreen > #root { display: contents; }';

/* a region: what its render function last built, drawn afresh when its version changes */
function R({ name }) {
  return <Fragment key={V[name] || 0}>{regions[name]}</Fragment>;
}

/* Draw the regions that changed, now. innerHTML swapped a region's content in
   one step; React takes the old nodes out and then puts the new ones in, and
   when the focused element (the button just clicked) goes out first, Chrome
   settles focus at once, with the region empty, and the boxes around it lose
   their scroll position. So the scroll of the focused element's ancestors is
   kept across the commit (the browser still limits it to the new content). */
function commit(bump) {
  const a = document.activeElement;
  const kept = [];
  if (a && a !== document.body) {
    for (let e = a.parentElement; e; e = e.parentElement) if (e.scrollTop || e.scrollLeft) kept.push([e, e.scrollTop, e.scrollLeft]);
  }
  flushSync(bump);
  kept.forEach(([e, t, l]) => {
    if (!e.isConnected) return;
    if (e.scrollTop !== t) e.scrollTop = t;
    if (e.scrollLeft !== l) e.scrollLeft = l;
  });
}

/* The plain page started from nothing on every visit. Its state lives in
   module scope here, so coming back to the page in the same tab reloads it. */
let alive = false;
let left = false;
let booted = false;

/* Mounted last inside the frame (Page shows its children once the stylesheets
   are in): the frame is on the page when this runs. */
function Boot({ bump }) {
  useLayoutEffect(() => {
    if (left) { window.location.reload(); return undefined; }
    alive = true;
    setCommit(() => commit(bump));
    const unlisten = listen();
    /* after this commit, as DOMContentLoaded came after the markup */
    queueMicrotask(() => {
      if (!alive || booted) return;
      booted = true;
      let selftest = false;
      try { selftest = new URLSearchParams(location.search).get('selftest') === '1'; } catch (e) { selftest = false; }
      if (selftest) afxSelftest();
      afBoot();
      afTourBoot();
      if (selftest && afxSelftestOnBoot) afxSelftestOnBoot();
    });
    return () => {
      alive = false;
      setCommit(null);
      unlisten();
      afxUnlistenAll();
      /* React's development double mount comes straight back: only a real leave reloads */
      setTimeout(() => { if (!alive) left = true; }, 0);
    };
  }, []);
  return null;
}

export default function AppFolioTestDrive() {
  const [, bump] = useReducer((x) => x + 1, 0);

  return (
    <Page title="AppFolio Test Drive — SkillCloud Academy" css={[CSS.topbar, CSS.styles, CSS.simEngine]} bodyClass="h-body af-fullscreen">
      <style>{cssRoot + '\n' + cssApp + '\n' + cssShell}</style>

      <header className="scbar">
        <a className="scbar-back" href="../index.html#test-drive-open"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9.5 3.5 5 8l4.5 4.5" /></svg><span>Test Drive</span></a>
        {' '}<span className="scbar-id"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" /></svg><span className="scbar-name">SkillCloud</span></span>
        {' '}<span className="scbar-sep">/</span>
        {' '}<span className="scbar-ctx">AppFolio<em>Test drive</em></span>
        {' '}<div className="scbar-right">
          {' '}<span className="scbar-safe"><i></i>Practice sandbox<span>&middot; nothing is saved</span></span>
        </div>
      </header>

      <div className="af-shell">
        <header className="af-topbar">
          <button type="button" className="af-hamburger" onClick={() => afToggleSidebar()} aria-label="Toggle navigation">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          {' '}<a className="af-logo" href="#" onClick={(e) => { afGoto('dashboard'); e.preventDefault(); }}>
            <img className="af-logo-mark-img" src="Images-resources/brand/appfolio-mark.png" alt="AppFolio" width="28" height="28" decoding="async" />
            {' '}<span className="af-logo-title">Property Manager</span>
          </a>
          {' '}<div className="af-topsearch">
            <svg className="af-search-lens" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.7" y2="16.7" />
            </svg>
            {' '}<label className="af-sr-only" htmlFor="afGlobalSearch">Search</label>
            {' '}<input type="text" id="afGlobalSearch" placeholder="Search AppFolio" autoComplete="off"
              role="combobox" aria-expanded="false" aria-controls="afSearchPanel"
              onInput={(e) => afGlobalSearchInput(e.currentTarget.value)} onKeyDown={(e) => afGlobalSearchKey(e)} />
            {' '}<button type="button" className="af-topsearch-btn" onClick={() => afToggleSearchScopes()} aria-label="Filter Search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />
              </svg>
            </button>
            {' '}<div className="af-gs-panel" id="afSearchPanel" role="listbox" hidden><R name="search" /></div>
          </div>
          {' '}<div className="af-topbar-right">
            <button type="button" className="af-topmenu" onClick={() => afDemoAction('Add Functionality')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
              </svg>
              {' Add Functionality '}
              <span className="af-caret" aria-hidden="true">&#9662;</span>
            </button>
            {' '}<button type="button" className="af-topmenu" onClick={() => afGoto('lessons')} title="Open Training & Lessons">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="12" cy="12" r="10" /><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              {' Help & Training '}
              <span className="af-caret" aria-hidden="true">&#9662;</span>
            </button>
            {' '}<button type="button" className="af-topmenu" onClick={() => afDemoAction('Account menu')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="12" cy="8" r="4" /><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              </svg>
              {' First Choice '}
              <span className="af-caret" aria-hidden="true">&#9662;</span>
            </button>
            {' '}<div id="afModeSwitch"><R name="mode" /></div>
          </div>
        </header>

        <div className="af-layout">
          <aside className="af-sidebar" id="afSidebar"><R name="sidebar" /></aside>
          {' '}<div className="af-main">
            <div className="af-subnav" id="afSubnav" hidden><R name="subnav" /></div>
            {' '}<div id="afLessonBanner" hidden><R name="banner" /></div>
            {' '}<main className="af-body">
              <div id="afRoot"><R name="root" /></div>
              {' '}<footer className="af-footer">
                <button type="button" onClick={() => afDemoAction('Privacy policy')}>Privacy</button>
                {' '}<span aria-hidden="true">|</span>
                {' '}<button type="button" onClick={() => afGoto('lessons')}>Help &amp; Training</button>
                {' '}<span aria-hidden="true">|</span>
                {' '}<button type="button" onClick={() => afDemoAction('Make a Suggestion')}>Make a Suggestion &raquo;</button>
              </footer>
            </main>
          </div>
          {' '}<aside className="af-rail" id="afRail" hidden><R name="rail" /></aside>
          {' '}<nav className="af-railstrip" id="afRailStrip" aria-label="Panels"><R name="strip" /></nav>
        </div>
      </div>

      <div className="af-nav-backdrop" onClick={() => afToggleSidebar(false)}></div>

      <div className="af-tour" id="afTour" hidden>
        <div className="af-tour-ring" id="afTourRing"></div>
        <div className="af-tour-tip" id="afTourTip" role="dialog" aria-modal="true"><R name="tour" /></div>
      </div>

      <div id="afAskLayer" className="af-ask"><R name="ask" /></div>

      <EngineMarkup />
      <Boot bump={bump} />

      {regions.modal ? createPortal(<R name="modal" />, document.body) : null}
      {regions.confirm ? createPortal(<R name="confirm" />, document.body) : null}
      {regions.selftest ? createPortal(<R name="selftest" />, document.body) : null}
    </Page>
  );
}

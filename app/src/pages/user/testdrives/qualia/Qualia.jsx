/* ══════════════════════════════════════════════════════════
   Qualia test drive (was Quialia/testdrive-qualia.html): a practice copy of
   Qualia Core, the title and escrow product, with its 14-lesson course, the
   lesson walkthrough, the exam and a guided tour.

   The plain page loaded nine scripts into one global scope; each is a module
   here, in the same order (sim-engine.jsx, qualia-data.js, qualia-catalog-data.js,
   qualia-shell-data.js, qualia-app.jsx, qualia-shell.jsx, qualia-tour.jsx,
   qualia-selftest.jsx), and the markup they built as HTML strings is JSX. How
   their innerHTML, the modals they added to <body> and the changes they made
   in place map to React is in ui.jsx. This file is the page's own markup (the
   top bar, the tab strip, the body and the tour) and what the scripts did when
   the document was ready.
   ══════════════════════════════════════════════════════════ */
import { useEffect } from 'react';
import Page from '../../../../components/Page.jsx';
import { CSS } from '../../../../lib/css.js';
/* the module order matters: qualia-app.jsx first, so the data modules are ready
   before qualia-shell.jsx reads QZ_TODAY (as the plain page loaded them) */
import {
  qzInstall, qzBoot, qzGotoHome, qzTopSearch, qzGotoLessons, qzToggleDocDropdown, qzToggleMessagesDropdown,
  qzToggleBellDropdown, qzToggleUserDropdown
} from './qualia-app.jsx';
import { qzShellDemoMode } from './qualia-shell.jsx';
import { qzTourInstall, qzTourSkip, qzTourBack, qzTourNext, qzTourSetOptOut } from './qualia-tour.jsx';
import { qzSelftestInstall } from './qualia-selftest.jsx';
import { Layers, Region, clearLayers, ui, useUi, T } from './ui.jsx';
import qualiaCss from '../../../../../../Quialia/qualia.css?raw';
import shellCss from '../../../../../../Quialia/qualia-shell.css?raw';

/* the page's own <style> */
const PAGE_CSS = `
    html, body { height: 100%; }
    body.td-fullscreen { display: flex; flex-direction: column; height: 100vh; overflow: hidden; margin: 0; }

    .td-strip { flex: none; background: var(--v-navy); color: #fff; display: flex; align-items: center; gap: 12px; padding: 0 22px; height: 36px; font-size: 12.5px; }
    .td-strip-back { color: #d3e2f0; font-weight: 700; text-decoration: none; display: flex; align-items: center; gap: 5px; flex: none; }
    .td-strip-back:hover { color: #fff; text-decoration: none; }
    .td-strip-dot { width: 4px; height: 4px; border-radius: 50%; background: rgba(255, 255, 255, .35); flex: none; }
    .td-strip-app { font-weight: 800; flex: none; }
    .td-strip-app b { color: var(--v-cyan); }
    .td-strip-msg { color: #9fb4c9; margin-left: auto; font-size: 12px; }
    @media (max-width: 640px) { .td-strip-msg { display: none; } }
  `;

/* What the page's elements start as; the scripts change these (see ui.jsx). */
function initUi() {
  Object.assign(ui, {
    topbar: 'none', loginWrap: undefined, root: 'none', strip: 'none', bodyCore: false,
    userLabel: 'Alex', userAvatar: 'A', bell: { text: '14', display: undefined }, mail: { text: '3', display: undefined },
    open: {}, tabView: undefined, brandActive: false, lessonsActive: false, searchDisabled: false, searchTitle: undefined,
    ask: { open: false, wide: false, dockLeft: false },
    tourOpen: false, tourProgress: '', tourBack: undefined, tourNext: 'Next', tourHl: {}, tourTip: {}
  });
}
initUi();

/* The modules keep the sandbox in memory (the order data, the course, the clock shift),
   as the plain scripts did for the life of the page. Coming back to the page from another
   one in the app loads it again, so it starts fresh, as a plain page did. */
let left = false;

export default function Qualia() {
  return (
    <Page title="Test Drive: Qualia · SkillCloud Academy" css={[CSS.topbar, CSS.styles, CSS.simEngine]} bodyClass="h-body td-fullscreen">
      <style>{qualiaCss}</style>
      <style>{shellCss}</style>
      <style>{PAGE_CSS}</style>
      <Body />
    </Page>
  );
}

const dd = (id) => 'qz-topbar-dropdown ' + (id === 'qzDocDropdown' ? 'qz-doc-dropdown' : id === 'qzMessagesDropdown' ? 'qz-messages-dropdown' : 'qz-user-dropdown') + (ui.open[id] ? ' open' : '');
const stop = (event) => { event.stopPropagation(); };

function Body() {
  useUi();
  useEffect(() => {
    if (left) { window.location.replace(window.location.href); return undefined; }
    const here = window.location.pathname;
    /* the plain scripts' listeners, in the order they added them */
    const undo = [qzInstall(), qzTourInstall()];
    /* DOMContentLoaded: the app starts, then the shell's ?demo=1; the self test waited for load */
    queueMicrotask(() => { qzBoot(); qzShellDemoMode(); qzSelftestInstall(); });
    return () => {
      undo.forEach((f) => f());
      clearLayers();
      document.body.classList.remove('qz-asking', 'qzs-demo');
      if (window.location.pathname !== here) left = true;
    };
  }, []);

  return (
    <>
      <header className="scbar">{' '}
        <a className="scbar-back" href="../index.html#test-drive-open"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9.5 3.5 5 8l4.5 4.5" /></svg><span>Test Drive</span></a>{' '}
        <span className="scbar-id"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" /></svg><span className="scbar-name">SkillCloud</span></span>{' '}
        <span className="scbar-sep">/</span>{' '}
        <span className="scbar-ctx">Qualia<em>Test drive</em></span>{' '}
        <div className="scbar-right">{' '}
          <span className="scbar-safe"><i></i>Practice sandbox<span>&middot; nothing is saved</span></span>{' '}
        </div>{' '}
      </header>{' '}

      <div className="qz-app" id="qzApp">{' '}
        {/* Qualia Core chrome (dark topbar + section nav), not Connect. */}
        <div className="qz-topbar" id="qzTopbar" style={{ display: ui.topbar }}>{' '}
          {/* The logo is a button in the real product: it opens the Home landing. */}
          <button type="button" className={'qz-brand' + (ui.brandActive ? ' active' : '')} id="qzBrand" onClick={() => { qzGotoHome(); }} title="Home">{' '}
            <span className="mark"><img src="Images-resourses/brand/qualia-mark-light.svg" alt="" /></span><span className="wordmark">Qualia</span>{' '}
          </button>{' '}
          <div className="qz-tabs" id="qzCoreSections"><Region id="qzCoreSections" /></div>{' '}
          <div className="qz-search"><input type="text" id="qzTopSearchInput" placeholder="Find order&hellip;" disabled={ui.searchDisabled} title={ui.searchTitle} onInput={(event) => { qzTopSearch(event.currentTarget.value); }} /><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg></div>{' '}

          {/* The course lives outside Qualia, so its entry point is styled unlike the product's own icons. */}
          <button type="button" className={'qz-lessons-btn' + (ui.lessonsActive ? ' active' : '')} id="qzLessonsBtn" onClick={() => { qzGotoLessons(); }} title="Training Course &amp; Lessons">{' '}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H19v3H6.5A2.5 2.5 0 0 1 4 20.5z" /></svg>{' '}
            <span className="lbl">Training</span>{' '}
          </button>{' '}

          <div className="qz-top-icons">{' '}
            <button type="button" className="qz-top-ic" id="qzDocBtn" title="Document Center" onClick={(event) => { qzToggleDocDropdown(event); }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg></button>{' '}
            <div className={dd('qzDocDropdown')} id="qzDocDropdown" onClick={stop}><Region id="qzDocDropdown" /></div>{' '}

            <button type="button" className="qz-top-ic" id="qzMailBtn" title="Connect Messages" onClick={(event) => { qzToggleMessagesDropdown(event); }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg><span className="dot-badge" id="qzMailBadge" style={{ display: ui.mail.display }}>{ui.mail.text}</span></button>{' '}
            <div className={dd('qzMessagesDropdown')} id="qzMessagesDropdown" onClick={stop}><Region id="qzMessagesDropdown" /></div>{' '}

            <div className="qz-bell" id="qzBell" onClick={(event) => { qzToggleBellDropdown(event); }} title="Notifications & Activity">{' '}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg><span className="n" id="qzBellBadge" style={{ display: ui.bell.display }}>{ui.bell.text}</span>{' '}
              <div className={'qz-bell-dropdown' + (ui.open.qzBellDropdown ? ' open' : '')} id="qzBellDropdown" onClick={stop}><Region id="qzBellDropdown" /></div>{' '}
            </div>{' '}

            <div className="qz-user" id="qzUserBtn" onClick={(event) => { qzToggleUserDropdown(event); }} title="User Profile & Settings"><span className="av" id="qzUserAvatar">{ui.userAvatar}</span><span id="qzUserLabel">{ui.userLabel}</span><svg className="caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>{' '}
              <div className={dd('qzUserDropdown')} id="qzUserDropdown" onClick={stop}><Region id="qzUserDropdown" /></div>{' '}
            </div>{' '}
          </div>{' '}
        </div>{' '}

        {/* Multi-order tab strip: Core keeps several files open at once (Lesson 13). */}
        <div className="qz-topstrip" id="qzTopStrip" style={{ display: ui.strip }}>{' '}
          <div className="qz-ordertabs" id="qzOrderTabs"><Region id="qzOrderTabs" /></div>{' '}
          {/* The lesson breadcrumb rides along the right edge of this strip. */}
          <div id="qzLessonBanner"><Region id="qzLessonBanner" /></div>{' '}
        </div>{' '}

        <div className={'qz-body' + (ui.bodyCore ? ' core' : '')}>{' '}
          <div id="qzLoginWrap" style={{ display: ui.loginWrap }}><Region id="qzLoginWrap" /></div>{' '}
          <div id="qzRoot" style={{ display: ui.root }}><Region id="qzRoot" /></div>{' '}
        </div>{' '}
      </div>{' '}

      {/* The toast host, document modal and walkthrough overlay are the engine's (sim-engine.jsx). */}

      <div className={'qz-tour' + (ui.tourOpen ? ' open' : '')} id="qzTour">{' '}
        <div className="qz-tour-highlight" id="qzTourHighlight" style={{ ...ui.tourHl }}></div>{' '}
        <div className="qz-tour-tip" id="qzTourTip" role="dialog" aria-modal="true" aria-label="Guided tour" style={{ ...ui.tourTip }}>{' '}
          {/* aria-live because focus stays on Next between steps. */}
          <div className="qz-tour-tip-body" id="qzTourTipBody" aria-live="polite"><Region id="qzTourTipBody" /></div>{' '}
          <div className="qz-tour-tip-foot">{' '}
            <span id="qzTourProgress">{ui.tourProgress}</span>{' '}
            <div className="qz-tour-tip-btns">{' '}
              <button type="button" onClick={() => { qzTourSkip(); }}>Skip</button>{' '}
              <button type="button" id="qzTourBackBtn" style={{ visibility: ui.tourBack }} onClick={() => { qzTourBack(); }}>Back</button>{' '}
              <button type="button" id="qzTourNextBtn" className="primary" onClick={() => { qzTourNext(); }}>{ui.tourNext}</button>{' '}
            </div>{' '}
          </div>{' '}
          {/* Distinct from Skip on purpose: this means "never again". */}
          <label className="qz-tour-optout">{' '}
            <input type="checkbox" id="qzTourOptOut" onChange={(event) => { qzTourSetOptOut(event.currentTarget.checked); }} />{T(' ', "Don't show this tour when I launch Qualia", ' ')}</label>{' '}
        </div>{' '}
      </div>{' '}
      <Layers />
    </>
  );
}

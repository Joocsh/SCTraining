/** @jsxImportSource ./jsx */
/* DocuSign VA Training Simulator — Guided Tour (was Docusign/docusign-tour.js).
   Spotlights real UI elements in the 2026 DocuSign interface.
   Shown once on first visit; resets when training progress is cleared.

   The overlay (#dsTour) is the page's own markup, drawn by <DsTour>; what the
   plain functions wrote into it (the step's title and text, the counter, the
   progress bar, the Back / Next labels, the open and arrow classes) is the tour's
   state here. The spotlight and the card are placed by writing their style. */
import { draw, Live, cx } from './ui.jsx';
import { dsGoto, dsSaveTourSeen } from './app.jsx';

const DS_TOUR_STEPS = [
  {
    title: 'Welcome to the DocuSign VA Training Simulator',
    text: 'This interactive simulator lets you practice sending, correcting, and managing DocuSign agreements in a safe sandbox. It takes about a minute — skip at any time.',
    target: null,
    before: () => dsGoto('dashboard')
  },
  {
    title: 'DocuSign eSignature top bar',
    text: 'Matches the real DocuSign header: core navigation (Home, Agreements, Templates, Reports, Admin), help center, your profile avatar, and direct access to your Training curriculum.',
    target: '.ds-topbar'
  },
  {
    title: 'Home dashboard & quick actions',
    text: 'Your daily hub with quick-start action pills: Start, Get Signatures, Sign Document, or Use Envelope Template, plus guides for agreement management.',
    target: '.ds-home-hero',
    before: () => dsGoto('dashboard')
  },
  {
    title: 'Left sidebar — your main workspace',
    text: 'In Agreements, the sidebar gives you quick access to your Envelopes (Inbox, Sent, Completed, Action Required), Show More quick views (Drafts, Waiting for Others, Deleted, Bulk Send), Folders, and PowerForms.',
    target: '.ds-sidebar',
    before: () => dsGoto('envelopes')
  },
  {
    title: 'The Start Now button — send envelopes',
    text: 'Click this primary button at any time to launch the envelope wizard: upload documents, configure recipient roles and signing order, place signature tags, and send.',
    target: '.ds-new-btn',
    before: () => dsGoto('envelopes')
  },
  {
    title: 'Agreements — envelope queue & filters',
    text: 'Search agreements in real time, filter by date (Last 6 Months), status (Completed, Declined, In progress, Voided), or sender, and clear filters with one click.',
    target: '.ds-filterbar',
    before: () => dsGoto('envelopes')
  },
  {
    title: 'Envelope actions & row menu',
    text: 'Click any row to open full agreement details, or use the menu (···) for instant actions: Send Reminder, Correct signer email, Void with mandatory reason, History, and Download PDF.',
    target: '.ds-agr-tbl',
    before: () => dsGoto('envelopes')
  },
  {
    title: 'Templates — work smarter',
    text: 'Reusable templates for Purchase Packages, Listing Agreements, and NDAs. One click on "Use" automatically populates documents, recipient roles, and signature fields.',
    target: '.ds-tpl-grid',
    before: () => dsGoto('templates')
  },
  {
    title: 'Training curriculum & final exam',
    text: 'Access 10 hands-on guided lessons and the timed Final Exam from the sidebar or top bar at any time. Your course progress and grades are automatically saved.',
    target: '#dsSbTraining'
  },
  {
    title: "You're ready to practice",
    text: 'Explore the sandbox freely or open Lesson 1 on the Training panel to start the guided curriculum. Have fun!',
    target: null,
    before: () => dsGoto('dashboard')
  }
];

let dsTourIndex = 0;
/* what the plain functions wrote into the overlay; null until the first step is shown */
let T = { open: false, shown: null, arrow: null };
const els = { hl: null, tip: null, arrow: null };

function dsTourKeyHandler(e) {
  if (e.key === 'Escape') {
    dsTourEnd();
  } else if (e.key === 'ArrowRight') {
    dsTourNext();
  } else if (e.key === 'ArrowLeft') {
    dsTourBack();
  }
}

export function dsTourStart() {
  dsTourIndex = 0;
  if (!els.tip) return;
  T = { ...T, open: true }; draw();
  document.removeEventListener('keydown', dsTourKeyHandler);
  document.addEventListener('keydown', dsTourKeyHandler);
  dsTourShow(0);
}

function dsTourShow(i) {
  const step = DS_TOUR_STEPS[i];
  if (!step) return;
  if (typeof step.before === 'function') {
    try { step.before(); } catch (e) { /* as before */ }
  }
  T = { ...T, shown: i }; draw();

  const el = step.target ? document.querySelector(step.target) : null;
  if (el && typeof el.scrollIntoView === 'function') {
    try { el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'auto' }); } catch (e) { /* as before */ }
  }

  requestAnimationFrame(() => requestAnimationFrame(() => dsTourPosition(step)));
}

function dsTourPosition(step) {
  const highlight = els.hl;
  const tip = els.tip;
  const arrow = els.arrow;
  if (!highlight || !tip) return;

  const el = step && step.target ? document.querySelector(step.target) : null;
  const rect = el ? el.getBoundingClientRect() : null;

  if (rect && rect.width > 0 && rect.height > 0) {
    const pad = 8;
    const margin = 14;
    const t = Math.max(margin, rect.top - pad);
    const l = Math.max(margin, rect.left - pad);
    const b = Math.min(window.innerHeight - margin, rect.bottom + pad);
    const r = Math.min(window.innerWidth - margin, rect.right + pad);

    highlight.style.display      = 'block';
    highlight.style.opacity      = '1';
    highlight.style.top          = t + 'px';
    highlight.style.left         = l + 'px';
    highlight.style.width        = Math.max(0, r - l) + 'px';
    highlight.style.height       = Math.max(0, b - t) + 'px';
    highlight.style.borderRadius = '8px';

    const tipW = Math.min(360, window.innerWidth - 28);
    /* (measured with the arrow class taken off, as the plain function reset it first) */
    T = { ...T, arrow: null }; draw();
    const tipH = tip.offsetHeight || 210;

    let top = b + margin;
    let arrowDir = 'arrow-top';

    // If placing below overflows viewport bottom, place above
    if (top + tipH > window.innerHeight - margin) {
      const topAbove = t - margin - tipH;
      if (topAbove >= margin) {
        top = topAbove;
        arrowDir = 'arrow-bottom';
      } else {
        // Center vertically if tight
        top = Math.max(margin, Math.min(window.innerHeight - tipH - margin, b + margin));
        arrowDir = 'arrow-none';
      }
    }

    // Horizontal placement aligned to target left, clamped in viewport
    let left = Math.min(
      Math.max(margin, rect.left),
      Math.max(margin, window.innerWidth - tipW - margin)
    );

    // Calculate dynamic arrow horizontal position aligned with target center
    const targetCenterX = rect.left + rect.width / 2;
    const arrowLeft = Math.max(20, Math.min(tipW - 32, targetCenterX - left - 6));
    if (arrow) arrow.style.left = arrowLeft + 'px';

    T = { ...T, arrow: arrowDir }; draw();
    tip.style.top       = top  + 'px';
    tip.style.left      = left + 'px';
    tip.style.transform = 'none';
  } else {
    /* Centered — no target */
    highlight.style.display      = 'none';
    highlight.style.opacity      = '0';
    T = { ...T, arrow: 'arrow-none' }; draw();
    tip.style.top                = '50%';
    tip.style.left               = '50%';
    tip.style.transform          = 'translate(-50%, -50%)';
  }
}

export function dsTourNext() {
  if (dsTourIndex >= DS_TOUR_STEPS.length - 1) {
    dsTourEnd();
    return;
  }
  dsTourIndex++;
  dsTourShow(dsTourIndex);
}

export function dsTourBack() {
  if (dsTourIndex === 0) return;
  dsTourIndex--;
  dsTourShow(dsTourIndex);
}

export function dsTourSkip() {
  dsTourEnd();
}

function dsTourEnd() {
  if (els.tip) { T = { ...T, open: false }; draw(); }
  document.removeEventListener('keydown', dsTourKeyHandler);
  dsSaveTourSeen();
}

function onResize() {
  if (T.open) dsTourPosition(DS_TOUR_STEPS[dsTourIndex]);
}
export function dsTourMount() { window.addEventListener('resize', onResize); }
export function dsTourTeardown() {
  window.removeEventListener('resize', onResize);
  document.removeEventListener('keydown', dsTourKeyHandler);
  dsTourIndex = 0;
  T = { open: false, shown: null, arrow: null };
}

/* The overlay, as the page's markup had it */
export function DsTour() {
  return <Live>{() => {
    const total = DS_TOUR_STEPS.length;
    const i = T.shown;
    const step = i != null ? DS_TOUR_STEPS[i] : null;
    const pct = i != null ? Math.round(((i + 1) / total) * 100) : null;
    return (
      <div className={cx('ds-tour', T.open && 'open')} id="dsTour">
        <div className="ds-tour-highlight" id="dsTourHighlight" ref={(el) => { els.hl = el; }}></div>
        <div className={cx('ds-tour-tip', T.arrow)} id="dsTourTip" role="dialog" aria-modal="true" aria-labelledby="dsTourTitle" ref={(el) => { els.tip = el; }}>
          <div className="ds-tour-progress-bar">
            <div className="ds-tour-progress-fill" id="dsTourProgressFill" style={pct != null ? { width: pct + '%' } : undefined}></div>
          </div>
          <div className="ds-tour-tip-head">
            <div className="ds-tour-badge-wrap">
              <span className="ds-tour-badge" id="dsTourBadge">{i != null ? 'Step ' + (i + 1) + ' of ' + total : 'Step 1 of 10'}</span>
            </div>
            <button type="button" className="ds-tour-close-btn" onClick={() => dsTourSkip()} aria-label="Close tour" title="Close tour (Esc)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
          <div className="ds-tour-tip-body" id="dsTourTipBody">
            <h3 className="ds-tour-title" id="dsTourTitle">{step ? step.title : ''}</h3>
            <p className="ds-tour-text" id="dsTourText">{step ? step.text : ''}</p>
          </div>
          <div className="ds-tour-tip-foot">
            <button type="button" className="ds-tour-skip-link" onClick={() => dsTourSkip()}>Skip tour</button>
            <div className="ds-tour-tip-btns">
              <button type="button" id="dsTourBackBtn" className="ds-tour-btn secondary" onClick={() => dsTourBack()} style={i != null ? { visibility: i === 0 ? 'hidden' : 'visible' } : undefined}>← Back</button>
              {' '}
              <button type="button" id="dsTourNextBtn" className="ds-tour-btn primary" onClick={() => dsTourNext()}>{i != null && i === total - 1 ? 'Finish Tour' : 'Next →'}</button>
            </div>
          </div>
          <div className="ds-tour-arrow" id="dsTourArrow" ref={(el) => { els.arrow = el; }}></div>
        </div>
      </div>
    );
  }}</Live>;
}

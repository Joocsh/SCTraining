/* ══════════════════════════════════════════════════════════
   What workflow.js and the case files appended to <body>, drawn in the
   order they were appended (E.layerOrder): the floating buttons, the
   mentor's hint panel, the notepad, the document viewer, the shared date
   picker, confetti, and the case files' own layers (mail app, dock, toasts,
   decision modal, zipForm modals, …), which their owner draws (A.layerAdd(k, owner)).
   ══════════════════════════════════════════════════════════ */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cx, H } from '../engine.jsx';
import { MONTHS, dkey } from './actions.js';

function FabStack({ E, A }) {
  const F = E.fab;
  return (
    <div id="wf-fab-stack" className="wf-fab-stack" style={{ display: F.shown ? 'flex' : 'none' }}>
      <button type="button" id="wf-hint-fab" className="wf-hint-fab" aria-label={F.label} title={F.label} style={F.hintDisp ? { display: F.hintDisp } : undefined} onClick={A.wfToggleHintPanel}>
        <span className="wf-fab-icon"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18h6"></path><path d="M10 22h4"></path><path d="M12 2a7 7 0 0 0-4 12.74V17h8v-2.26A7 7 0 0 0 12 2z"></path></svg></span><span className="wf-hint-fab-label">{F.label}</span>
      </button>
      <button type="button" id="wf-notes-fab" className="wf-fab-btn wf-fab-notes" aria-label="Notepad" title="Notepad" onClick={A.wfToggleNotesPanel}>
        <span className="wf-fab-icon"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg></span><span className="wf-hint-fab-label">Notepad</span>
      </button>
      <button type="button" id="wf-reset-fab" className="wf-fab-btn wf-fab-reset" aria-label="Reset case" title="Reset case to the beginning" onClick={A.wfRestartCase}>
        <span className="wf-fab-icon">&#8635;</span><span className="wf-hint-fab-label">Reset case</span>
      </button>
      <button type="button" id="wf-exit-fab" className="wf-fab-btn wf-fab-exit" aria-label="Exit to scenarios" title="Exit to scenarios" onClick={A.wfReset}>
        <span className="wf-fab-icon"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg></span><span className="wf-hint-fab-label">Exit to scenarios</span>
      </button>
    </div>
  );
}

/* the tiers' reveal (wfRevealHintTier) is the panel's own state until it is drawn again */
export function useHintTiers() {
  const [st, set] = useState({ show: [], used: [] });
  const reveal = (i) => set((s) => ({ show: s.show.includes(i) ? s.show.filter((x) => x !== i) : s.show.concat(i), used: s.used.includes(i) ? s.used : s.used.concat(i) }));
  return [st, reveal];
}
const TIERS = [
  { name: 'Nudge', cls: 'nudge', title: 'Quick Nudge' },
  { name: 'Guidance', cls: 'guidance', title: 'Detailed Guidance' },
  { name: 'Answer', cls: 'answer', title: 'Full Solution' }
];
function StdHints({ E, A }) {
  const m = E.hint.mentor;
  const [st, reveal] = useHintTiers();
  return (
    <>
      <div className="wf-hint-panel-header">
        <div className="wf-hint-panel-avatar" dangerouslySetInnerHTML={H(m.initials)} />
        <div>
          <div className="wf-hint-panel-name" dangerouslySetInnerHTML={H(m.name)} />
          <div className="wf-hint-panel-role" dangerouslySetInnerHTML={H(m.role)} />
        </div>
        <button type="button" className="wf-hint-panel-close" onClick={() => A.wfCloseHintPanel()} aria-label="Close">&times;</button>
      </div>
      <div id="wf-hint-tiers">
        {(E.hint.list || []).map((text, i) => {
          const t = TIERS[i] || { name: 'Hint', cls: 'nudge', title: 'Hint ' + (i + 1) };
          return (
            <div key={i} className="wf-hint-tier">
              <button type="button" className={cx('wf-hint-tier-btn', st.used.includes(i) && 'used')} id={'wf-hint-btn-' + i} onClick={() => reveal(i)}>
                <span className={'wf-hint-tier-badge ' + t.cls}>{t.name}</span>
                <span>{t.title}</span>
              </button>
              <div className={cx('wf-hint-content', st.show.includes(i) && 'show')} id={'wf-hint-content-' + i}>{text}</div>
            </div>
          );
        })}
      </div>
    </>
  );
}
function HintPanel({ E, A }) {
  const h = E.hint;
  let body = null;
  if (h.mode === 'std') body = <StdHints key={h.v} E={E} A={A} />;
  else if (h.mode === 'custom' && h.custom) { const { Comp, props } = h.custom; body = <Comp key={h.v} E={E} A={A} mentor={h.custom.mentor} {...props} />; }
  return <div id="wf-hint-panel" className={cx('wf-hint-panel', h.open && 'open')}>{body}</div>;
}

function NotesPanel({ E, A }) {
  const ta = useRef(null);
  /* opening it reads the saved notes again */
  useLayoutEffect(() => { if (E.notes.open && ta.current) { try { ta.current.value = localStorage.getItem('sc_tc_ca_notepad') || ''; } catch (e) { /* */ } } }, [E.notes.v]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const el = ta.current;
    const f = () => { try { localStorage.setItem('sc_tc_ca_notepad', el.value); } catch (e) { /* */ } };
    el.addEventListener('input', f);
    return () => el.removeEventListener('input', f);
  }, []);
  return (
    <div id="wf-notes-panel" className={cx('wf-notes-panel', E.notes.open && 'open')}>
      <div className="wf-notes-panel-header">
        <div className="wf-notes-panel-title">&#128221; My Notes</div>
        <button type="button" className="wf-notes-panel-close" onClick={A.wfCloseNotesPanel} aria-label="Close">&times;</button>
      </div>
      <textarea id="wf-notes-textarea" className="wf-notes-textarea" placeholder="Take notes here &mdash; you'll need these details in later steps..." ref={ta}></textarea>
    </div>
  );
}

/* the real-document viewer (wfEnsureDocModal / wfOpenDoc) */
function DocModal({ E, A }) {
  const D = E.doc;
  const ref = useRef(null);
  useEffect(() => {
    const modal = ref.current;
    const click = (e) => { if (e.target === modal) A.wfCloseDoc(); };
    const key = (e) => { if (e.key === 'Escape' && E.doc.open) A.wfCloseDoc(); };
    modal.addEventListener('click', click);
    document.addEventListener('keydown', key);
    return () => { modal.removeEventListener('click', click); document.removeEventListener('keydown', key); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const web = !!D.web;
  return (
    <div id="wf-doc-modal" className={cx('wf-doc-modal', D.open && 'open', D.max && 'wf-modal-maximized')} ref={ref}>{' '}
      <div className="wf-doc-modal-inner">{' '}
        <div className="wf-doc-modal-header">{' '}
          <div className="wf-doc-modal-title-wrap">{' '}
            <span className={web ? 'wf-doc-badge-pdf web' : 'wf-doc-badge-pdf'} id="wf-doc-modal-badge">{web ? 'WEB' : 'PDF'}</span>{' '}
            <span className="wf-doc-modal-title" id="wf-doc-modal-title">{D.titleText}</span>{' '}
            <span className="wf-doc-hint-pill" id="wf-doc-hint-pill" title="Tip: in the PDF toolbar, click the [↔] icon to fit the page width" style={D.hint ? { display: D.hint } : undefined}>{' '}
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" /></svg>{' '}
              <span>Tip: use <b>↔</b> to fit width</span>{' '}
            </span>{' '}
          </div>{' '}
          <div className="wf-doc-modal-actions">{' '}
            <div className="wf-doc-toggle-group" id="wf-doc-toggle-group" style={{ display: D.toggle || 'none' }}>{' '}
              <button type="button" className={cx('wf-doc-toggle-btn', !web && 'active')} id="wf-doc-tab-pdf" onClick={() => A.wfSwitchDocMode('pdf')} title="View the official PDF">{' '}
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>{' '}
                <span>PDF</span>{' '}
              </button>{' '}
              <button type="button" className={cx('wf-doc-toggle-btn', web && 'active')} id="wf-doc-tab-web" onClick={() => A.wfSwitchDocMode('web')} title="View clean, readable text">{' '}
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>{' '}
                <span>Reading View</span>{' '}
              </button>{' '}
            </div>{' '}
            <button type="button" className="wf-doc-action-btn" id="wf-doc-modal-max" onClick={A.wfToggleDocMaximize} title="Maximize / full screen">{' '}
              <svg id="wf-doc-max-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">{D.iconMax ? <path d="M4 14h6v6m10-10h-6V4m0 6 7-7M3 21l7-7" /> : <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />}</svg>{' '}
              <span id="wf-doc-max-label">{D.label || 'Maximize'}</span>{' '}
            </button>{' '}
            <a id="wf-doc-modal-newtab" className="wf-doc-action-btn" target="_blank" rel="noopener" title="Open in new window" href={D.newtab || undefined}>{' '}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>{' '}
              <span>New Tab</span>{' '}
            </a>{' '}
            <a id="wf-doc-modal-download" className="wf-doc-action-btn primary" download="" target="_blank" rel="noopener" title="Download PDF" href={D.download || undefined}>{' '}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>{' '}
              <span>Download</span>{' '}
            </a>{' '}
            <button className="wf-doc-modal-close" onClick={() => A.wfCloseDoc()} aria-label="Close" title="Close (Esc)">&times;</button>{' '}
          </div>{' '}
        </div>{' '}
        <iframe id="wf-doc-modal-frame" className="wf-doc-modal-frame" title="Document preview" src={D.frame || undefined}></iframe>{' '}
      </div>
    </div>
  );
}

/* the shared date picker (#tc-calendar) */
function Calendar({ E }) {
  const K = E.cal;
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const c = (e) => K.onClick(e), ch = (e) => K.onChange(e);
    el.addEventListener('click', c);
    el.addEventListener('change', ch);
    return () => { el.removeEventListener('click', c); el.removeEventListener('change', ch); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  let body = null;
  if (K.view && K.field !== undefined && K.v) {
    const year = K.view.getFullYear(), month = K.view.getMonth();
    const selected = K.selected, today = K.today;
    const years = [];
    for (let y = Math.min(1900, year - 10); y <= Math.max(2100, year + 10); y++) years.push(y);
    const start = new Date(year, month, 1, 12);
    start.setDate(1 - start.getDay());
    const weeks = [];
    for (let w = 0; w < 6; w++) {
      const days = [];
      for (let d = 0; d < 7; d++) {
        const date = new Date(start);
        date.setDate(start.getDate() + w * 7 + d);
        const value = dkey(date), chosen = !!selected && dkey(selected) === value;
        days.push(
          <button key={d} type="button" role="gridcell" data-date={value} tabIndex={dkey(K.focus) === value ? 0 : -1}
            aria-label={MONTHS[date.getMonth()] + ' ' + date.getDate() + ', ' + date.getFullYear()} aria-selected={String(chosen)}
            aria-current={value === today ? 'date' : undefined}
            className={(date.getMonth() !== month ? 'outside ' : '') + (chosen ? 'selected ' : '') + (value === today ? 'today' : '')}>{String(date.getDate())}</button>
        );
      }
      weeks.push(<div key={w} role="row">{days}</div>);
    }
    body = (
      <>
        <div className="tc-calendar-head"><div className="tc-calendar-eyebrow">SKILLCLOUD · CASE SIMULATOR</div>
          <div className="tc-calendar-title">Choose a date<button type="button" data-cal="close" aria-label="Close calendar">&times;</button></div></div>
        <div className="tc-calendar-nav"><button type="button" data-cal="prev" aria-label="Previous month">&#8249;</button>
          <select aria-label="Month" data-cal-select="month" defaultValue={String(month)}>
            {MONTHS.map((name, i) => <option key={i} value={String(i)}>{name}</option>)}
          </select><select aria-label="Year" data-cal-select="year" defaultValue={String(year)}>
            {years.map((y) => <option key={y}>{String(y)}</option>)}
          </select><button type="button" data-cal="next" aria-label="Next month">&#8250;</button></div>
        <div className="tc-calendar-week" aria-hidden="true"><span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span></div>
        <div className="tc-calendar-grid" role="grid" aria-label={MONTHS[month] + ' ' + year}>{weeks}</div>
        <div className="tc-calendar-footer"><button type="button" data-cal="clear">Clear</button><span>MM / DD / YYYY</span><button type="button" data-cal="today">Today</button></div>
      </>
    );
  }
  return <div id="tc-calendar" className="tc-calendar" role="dialog" aria-label="Choose a date" hidden={K.hidden} ref={ref}><CalBody key={K.v}>{body}</CalBody></div>;
}
const CalBody = ({ children }) => children;

function Confetti({ c }) {
  return (
    <div className="wf-confetti-wrap">
      {c.pieces.map((p, i) => <div key={i} className="wf-confetti-piece" style={{ left: p.left, top: '-10px', background: p.bg, animationDelay: p.delay, animationDuration: p.dur, transform: p.rot }}></div>)}
    </div>
  );
}

export function TcLayers({ E, A }) {
  return E.layerOrder.map((k) => {
    if (k === 'fab') return E.fab.made ? <FabStack key={k} E={E} A={A} /> : null;
    if (k === 'hint') return <HintPanel key={k} E={E} A={A} />;
    if (k === 'notes') return <NotesPanel key={k} E={E} A={A} />;
    if (k === 'doc') return <DocModal key={k} E={E} A={A} />;
    if (k === 'calendar') return <Calendar key={k} E={E} />;
    if (k.indexOf('confetti:') === 0) { const c = E.confetti.find((x) => x.id === k); return c ? <Confetti key={k} c={c} /> : null; }
    const owner = E.layerOwners && E.layerOwners[k];
    if (owner && owner.Layer) { const L = owner.Layer; return <L key={k} id={k} E={E} A={A} />; }
    return null;
  });
}

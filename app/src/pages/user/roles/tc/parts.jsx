/* ══════════════════════════════════════════════════════════
   The pieces a Transaction Coordinator step is made of, as workflow.js
   wrote them (wfNav, wfNavFinish, wfField, wfSelect, wfTextarea, wfDocBtn,
   the score badge of wfRenderFinalScore). WfDecision and EmailStep are the
   engine's (../engine.jsx).
   ══════════════════════════════════════════════════════════ */
import { H } from '../engine.jsx';

/* an attribute value as the HTML parser read it (entities decoded) */
let pad = null;
export function decode(s) {
  if (s == null) return '';
  if (String(s).indexOf('&') < 0) return String(s);
  pad = pad || document.createElement('textarea');
  pad.innerHTML = s;
  return pad.value;
}

export function WfNav({ A, prev }) {
  return (
    <div className="wf-nav">{' '}
      {prev ? <><button className="wf-nav-btn outline" onClick={A.wfPrev}>&larr; Previous</button>{' '}</> : null}
      <button className="wf-nav-btn primary" onClick={A.wfNext}>Continue &rarr;</button>{' '}
    </div>
  );
}
/* onFinish: the label's code (wfReset by default) */
export function WfNavFinish({ A, onFinish }) {
  return (
    <div className="wf-nav">{' '}
      <button className="wf-nav-btn outline" onClick={A.wfPrev}>&larr; Previous</button>{' '}
      <button className="wf-nav-btn primary" onClick={onFinish || A.wfReset}>Finish &amp; Back to Scenarios</button>{' '}
    </div>
  );
}
export function WfField({ id, label, type, placeholder, val, ro }) {
  return (
    <div className="wf-field">{' '}
      <label htmlFor={id} dangerouslySetInnerHTML={H(label)} />{' '}
      <input type={type || 'text'} id={id} placeholder={decode(placeholder || '')} defaultValue={val ? decode(val) : undefined} readOnly={ro ? true : undefined} />{' '}
    </div>
  );
}
export function WfSelect({ id, label, opts }) {
  return (
    <div className="wf-field">{' '}
      <label htmlFor={id} dangerouslySetInnerHTML={H(label)} />{' '}
      <select id={id}><option value="">-- Select --</option>{opts.map((o, i) => <option key={i} dangerouslySetInnerHTML={H(o)} />)}</select>{' '}
    </div>
  );
}
export function WfTextarea({ id, label, placeholder, rows }) {
  return (
    <div className="wf-field wf-form-row cols1">{' '}
      <label htmlFor={id} dangerouslySetInnerHTML={H(label)} />{' '}
      <textarea id={id} rows={String(rows || 3)} placeholder={decode(placeholder || '')}></textarea>{' '}
    </div>
  );
}
export function WfDocBtn({ A, url, label }) {
  return (
    <button type="button" className="wf-doc-btn" onClick={() => A.wfOpenDoc(url, decode(label))}>{' '}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
      {' ' + label + ' '}
    </button>
  );
}
/* #wf-eval-container: empty until wfRenderFinalScore wrote the score into it (after this step was drawn) */
export function WfEval({ E, id = 'wf-eval-container' }) {
  const b = E.evalBox;
  const on = !!b && b.id === id && b.wfV === E.wf.v;
  if (!on) return <div id={id}></div>;
  const band = b.total === 0 ? 'No graded decision points in this run.'
    : b.pct >= 80 ? 'Excellent decision-making on this file.'
      : b.pct >= 50 ? 'Solid work. Review the feedback on any decisions you missed.'
        : 'Worth revisiting the decision points before your next file.';
  return (
    <div id={id}>
      {b.total > 0
        ? <div className="wf-eval-badge">{' '}<div className="wf-eval-pct">{b.pct + '%'}</div>{' '}<div className="wf-eval-detail"><strong>{b.correct + ' of ' + b.total}</strong> decision points correct<br />{band}</div>{' '}</div>
        : <div className="wf-eval-badge wf-eval-badge-neutral">{' '}<div className="wf-eval-detail">{band}</div>{' '}</div>}
    </div>
  );
}

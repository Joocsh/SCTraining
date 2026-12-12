/* ══════════════════════════════════════════════════════════
   California buyer case: the apps as tc-ca-new-case.js wrote them —
   zipForm (zipformsApp: launch pad, the RPA card, the template modal that
   stays hidden, the full-screen RPA that moves to <body> when it opens),
   SkySlope (skyslopeApp) and the county parcel search (caNewApnLookupCard).
   Each draws the view model of its node (apps.js).
   ══════════════════════════════════════════════════════════ */
import { Fragment } from 'react';
import { H } from '../../engine.jsx';
import { tcCaseFieldProps, tcCaseFieldValue } from '../actions.js';
import { ZF_LAUNCHPAD, ZF_FF, SS_CHECKLIST, APN_PARCELS } from './data.js';

const HIDE = { display: 'none' };
const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ══════════ zipForm ══════════ */
/* F(): an inline field of the RPA */
function ZfField({ X, Z, s, f, w }) {
  const id = Z.id, u = Z.ui;
  const fd = X.ZF_SECTIONS[s].fields[f];
  const fid = id + '-' + s + '-' + f;
  const style = w ? { width: (fd.kind === 'date' ? Math.max(w, 160) : w) + 'px' } : undefined;
  const validate = () => X.caNewZfValidateField(id, s, f);
  return (
    <span className={'zf-inline-wrap' + (u.wrap[fid] || '') + (u.flash[fid] ? ' zf-cascade-flash' : '')} id={fid + '-wrap'}>
      {fd.type === 'select'
        ? (
          <select className="zf-inline-select" id={fid} style={style} defaultValue={Z.vals[fid]} onChange={validate}>
            {(fd.options || []).map((o) => <option key={o[0]} value={o[0]}>{o[1]}</option>)}
          </select>
        )
        : <input {...tcCaseFieldProps(fd)} data-tc-store="zf_val_" aria-label={fd.label} className="zf-inline-input" id={fid} style={style} defaultValue={Z.vals[fid]}
          placeholder={fd.ph || ''} ref={(el) => { if (el) el.onchange = validate; }} onBlur={validate} />}
      <span className="zf-inline-check">&#10003;</span>
    </span>
  );
}
/* hints(): the field hints under a clause */
function ZfHints({ X, Z, s }) {
  return X.ZF_SECTIONS[s].fields.map((f, i) => {
    const fid = Z.id + '-' + s + '-' + i;
    const d = Z.ui.hint[fid];
    return <div key={i} className="wf-zf-hint" id={fid + '-hint'} style={d ? { display: d } : undefined}>{f.label + ': ' + f.hint}</div>;
  });
}

/* the full-screen RPA (#bc-zf-doc-modal) */
function ZfDoc({ X, Z }) {
  const u = Z.ui;
  return (
    <div className="zf-modal-overlay zf-doc-modal-overlay" id="bc-zf-doc-modal" style={{ display: u.docOpen ? "flex" : "none" }} onClick={(e) => { if (e.target === e.currentTarget) X.caNewZfCloseDocFullscreen('bc-zf'); }}>
      <div className="zf-doc-modal-dialog" id="bc-zf-doc-modal-body">
        <div id="bc-zf-doc-full">
          <div className="wf-zf-toolbar">
            <div className="wf-zf-toolbar-left">
              <span className="wf-zf-logo">ZF</span>
              <span className="wf-zf-title">zipForm&reg; Plus &middot; 1634 Benedict Canyon Dr &middot; Form: C.A.R. RPA</span>
            </div>
            <div className="wf-zf-toolbar-right" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span className={"wf-zf-status" + (u.statusDone ? " done" : "")} id="bc-zf-status">{u.statusDone ? "✓ Sent for signature" : "Draft — In Progress"}</span>
              <button type="button" className="zf-doc-close-btn" id="bc-zf-doc-close-btn" style={u.closeInline ? { display: "inline-flex" } : undefined} onClick={() => X.caNewZfCloseDocFullscreen('bc-zf')} title="Close">&times;</button>
            </div>
          </div>
          <div className="zf-doc-workspace">
            <main className="zf-doc-container">
              <div className="zf-doc-sheet">
                <div className="zf-doc-header">
                  <div className="zf-doc-car-brand">
                    <div className="zf-doc-car-logo">
                      <span className="zf-doc-car-icon">C.A.R.</span>
                      <span>CALIFORNIA ASSOCIATION OF REALTORS&reg;</span>
                    </div>
                    <div className="zf-doc-form-code">FORM RPA (REV. 12/25) &middot; PAGE 1 OF 17</div>
                  </div>
                  <div className="zf-doc-title-box">
                    <div className="zf-doc-title-main">CALIFORNIA RESIDENTIAL PURCHASE AGREEMENT</div>
                    <div className="zf-doc-title-sub">AND JOINT ESCROW INSTRUCTIONS</div>
                  </div>
                  <div className="zf-doc-meta-row">
                    <div>
                      <strong>Date Prepared:</strong>
                      {" February 1, 2026"}
                    </div>
                    <div>
                      <strong>Buyer&rsquo;s Brokerage:</strong>
                      {" The Agency · Ben Belack"}
                    </div>
                  </div>
                </div>
                <div className="zf-doc-section-block" id="bc-zf-sec-0">
                  <div className="zf-clause-head">
                    <span className="zf-clause-num">1</span>
                    <span className="zf-clause-title">OFFER</span>
                  </div>
                  <div className="zf-clause-body">
                    {"THIS IS AN OFFER FROM "}<ZfField X={X} Z={Z} s={0} f={0} w={230} />
                    {", "}<ZfField X={X} Z={Z} s={0} f={1} w={190} />
                    {" (“Buyer”)."}<br />
                    <br />
                    {"THE PROPERTY to be acquired is "}<ZfField X={X} Z={Z} s={0} f={2} w={220} />
                    {", situated in "}<ZfField X={X} Z={Z} s={0} f={3} w={140} />
                    {" (City), "}<ZfField X={X} Z={Z} s={0} f={4} w={130} />
                    {" (County), California, "}<ZfField X={X} Z={Z} s={0} f={5} w={80} />
                    {" (Zip Code), Assessor’s Parcel No. "}<ZfField X={X} Z={Z} s={0} f={6} w={130} />
                    {" (“Property”)."}
                  </div>
                  <div className="zf-clause-insight">
                    <span className="zf-clause-insight-icon">&#128161;</span>
                    <div>
                      <strong>TC Pro-Tip (postal vs. city):</strong>
                      {" The postal city and the city that has jurisdiction can differ. The RPA itself tells the buyer to investigate, and the assessor record shows which city serves the parcel."}
                    </div>
                  </div>
                  <ZfHints X={X} Z={Z} s={0} />
                </div>
                <div className="zf-doc-section-block" id="bc-zf-sec-1">
                  <div className="zf-clause-head">
                    <span className="zf-clause-num">3</span>
                    <span className="zf-clause-title">TERMS OF PURCHASE</span>
                  </div>
                  <div className="zf-clause-body">
                    {"A. Purchase Price "}<ZfField X={X} Z={Z} s={1} f={0} w={150} />
                    <br />
                    {"B. Close Of Escrow "}<ZfField X={X} Z={Z} s={1} f={4} w={60} />
                    {" Days after Acceptance"}<br />
                    {"C. Expiration of Offer: "}<ZfField X={X} Z={Z} s={1} f={5} w={120} />
                    {" at 10:00 AM"}<br />
                    {"D(1). Initial Deposit Amount "}<ZfField X={X} Z={Z} s={1} f={1} w={140} />
                    {" within 3 business days after Acceptance, by wire transfer"}<br />
                    {"E(1). First Loan Amount "}<ZfField X={X} Z={Z} s={1} f={2} w={150} />
                    {", conventional, interest rate not to exceed "}<ZfField X={X} Z={Z} s={1} f={3} w={70} />
                    {" %"}
                  </div>
                  <div className="zf-clause-insight">
                    <span className="zf-clause-insight-icon">&#128161;</span>
                    <div>
                      <strong>TC Pro-Tip (deposit):</strong>
                      {" Check the math: the deposit and the loan are percentages of the price. A wrong digit here changes what the buyers have to wire."}
                    </div>
                  </div>
                  <ZfHints X={X} Z={Z} s={1} />
                </div>
                <div className="zf-doc-section-block" id="bc-zf-sec-2">
                  <div className="zf-clause-head">
                    <span className="zf-clause-num">3L</span>
                    <span className="zf-clause-title">CONTINGENCIES &mdash; TIME TO REMOVE</span>
                  </div>
                  <div className="zf-clause-body">
                    {"L(1) Loan "}<ZfField X={X} Z={Z} s={2} f={0} w={60} />
                    {" Days after Acceptance"}<br />
                    {"L(2) Appraisal "}<ZfField X={X} Z={Z} s={2} f={1} w={60} />
                    {" Days after Acceptance"}<br />
                    {"L(3) Investigation of Property "}<ZfField X={X} Z={Z} s={2} f={2} w={60} />
                    {" Days after Acceptance"}<br />
                    {"L(5) Review of Seller Documents "}<ZfField X={X} Z={Z} s={2} f={3} w={60} />
                    {" Days after Acceptance, or 5 Days after Delivery, whichever is later"}<br />
                    {"L(6) Preliminary (“Title”) Report "}<ZfField X={X} Z={Z} s={2} f={4} w={60} />
                    {" Days after Acceptance, or 5 Days after Delivery, whichever is later"}
                  </div>
                  <div className="zf-clause-insight">
                    <span className="zf-clause-insight-icon">&#128161;</span>
                    <div>
                      <strong>TC Pro-Tip (shortened periods):</strong>
                      {" The RPA default is 17 days. Ben wrote shorter periods to make the offer stronger, which also means a tighter calendar for you."}
                    </div>
                  </div>
                  <ZfHints X={X} Z={Z} s={2} />
                </div>
                <div className="zf-doc-section-block" id="bc-zf-sec-3">
                  <div className="zf-clause-head">
                    <span className="zf-clause-num">3G/3Q</span>
                    <span className="zf-clause-title">COMPENSATION &amp; ALLOCATION OF COSTS</span>
                  </div>
                  <div className="zf-clause-body">
                    {"G(3) Seller Payment to Compensate Buyer’s Broker: Seller agrees to pay Buyer’s Broker, out of transaction proceeds, "}<ZfField X={X} Z={Z} s={3} f={0} w={70} />
                    {" % of the final purchase price."}<br />
                    <br />
                    {"Escrow Holder: "}<ZfField X={X} Z={Z} s={3} f={1} w={170} />
                    {" · Title Company: Seller’s choice"}<br />
                    {"Home warranty: "}<ZfField X={X} Z={Z} s={3} f={2} w={250} />
                    <br />
                    {"Natural Hazard Zone Disclosure report paid by: "}<ZfField X={X} Z={Z} s={3} f={3} w={110} />
                  </div>
                  <div className="zf-clause-insight">
                    <span className="zf-clause-insight-icon">&#128161;</span>
                    <div>
                      <strong>TC Pro-Tip (buyer broker compensation):</strong>
                      {" Since 2024 the offer of compensation cannot appear on the MLS, but the buyer can still ask the seller to pay it in the offer. The buyer representation agreement sets what the buyer owes; anything the seller pays is credited against it."}
                    </div>
                  </div>
                  <ZfHints X={X} Z={Z} s={3} />
                </div>
                <div className="zf-doc-section-block" id="bc-zf-sec-sign">
                  <div className="zf-clause-head">
                    <span className="zf-clause-num">32</span>
                    <span className="zf-clause-title">BUYER SIGNATURES</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: "14px", marginTop: "10px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "12px 16px" }}>
                    <div>
                      <div style={{ fontSize: "11px", color: "#64748b", fontWeight: "700" }}>BUYER:</div>
                      <div style={{ fontFamily: "'Courier New',monospace", fontSize: "13.5px", fontWeight: "700", color: "#1e3a8a", borderBottom: "1px solid #94a3b8", padding: "4px 0" }}>DocuSign &middot; pending</div>
                      <div style={{ fontSize: "10.5px", color: "#64748b", marginTop: "2px" }}>Nilanthi Melony Mahaarachchi</div>
                    </div>
                    <div>
                      <div style={{ fontSize: "11px", color: "#64748b", fontWeight: "700" }}>BUYER:</div>
                      <div style={{ fontFamily: "'Courier New',monospace", fontSize: "13.5px", fontWeight: "700", color: "#1e3a8a", borderBottom: "1px solid #94a3b8", padding: "4px 0" }}>DocuSign &middot; pending</div>
                      <div style={{ fontSize: "10.5px", color: "#64748b", marginTop: "2px" }}>Senaka Mahaarachchi</div>
                    </div>
                    <div>
                      <div style={{ fontSize: "11px", color: "#64748b", fontWeight: "700" }}>BUYER&rsquo;S AGENT:</div>
                      <div style={{ fontFamily: "'Courier New',monospace", fontSize: "13.5px", fontWeight: "700", color: "#1e3a8a", borderBottom: "1px solid #94a3b8", padding: "4px 0" }}>/s/ Ben Belack</div>
                      <div style={{ fontSize: "10.5px", color: "#64748b", marginTop: "2px" }}>The Agency &middot; DRE #01900787</div>
                    </div>
                  </div>
                </div>
                <div className="zf-doc-actionbar" id="bc-zf-submit-area">
                  <button type="button" className="wf-zf-autofill-btn tc-assist" onClick={() => X.caNewZfAutoFill('bc-zf')}>&#9889; Auto-fill from Ben&rsquo;s terms</button>
                  <button type="button" className="wf-zf-submit-btn" id="bc-zf-submit-btn" disabled={u.submitDisabled} style={u.submitHidden ? { display: "none" } : undefined} onClick={() => X.caNewZfSubmit('bc-zf')}>Send to Ben &amp; Buyers via DocuSign &rarr;</button>
                </div>
                <div id="bc-zf-progress-wrap" style={{ display: u.progress ? "block" : "none", marginTop: "16px" }}>
                  <div style={{ fontSize: "13px", fontWeight: "700", color: "var(--v-blue)", marginBottom: "6px" }}>Sending the offer package to Ben and the buyers through DocuSign&hellip;</div>
                  <div className="wf-zf-docusign-bar"><div className="wf-zf-docusign-fill"></div></div>
                </div>
                <div id="bc-zf-success-banner" className="wf-zf-success-banner" style={{ display: u.success ? "block" : "none", marginTop: "16px" }}>&#10003; Offer package sent for review and signature.</div>
              </div>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
/* the copy at the end of <body> once it has been opened (its owner: the step it was moved from) */
export function ZfDocLayer({ X }) {
  const B = X.zfDoc.B;
  if (!B || !B.zf) return null;
  return <Fragment key={X.zfDoc.gen}><ZfDoc X={X} Z={B.zf} /></Fragment>;
}

/* the template & fast-fill modal (never opened in this case; its fields are saved with the case) */
function ZfTemplateModal({ X, Z }) {
  const id = Z.id, tpl = Z.ui.tab === 'template';
  const st = X.run();
  return (
    <div className="zf-modal-overlay" id={id + '-modal'} style={{ display: Z.ui.modal ? 'flex' : 'none' }} onClick={(e) => { if (e.target === e.currentTarget) X.caNewZfCloseModal(id); }}>
      <div className="zf-modal-dialog" role="dialog" aria-modal="true" aria-labelledby={id + '-modal-title'}>
        <div className="zf-modal-header">
          <div className="zf-modal-header-left">
            <span className="zf-modal-logo-badge">ZF+</span>
            <div>
              <div className="zf-modal-title" id={id + '-modal-title'}>zipForm&reg; Plus &mdash; Template &amp; Fast Fill</div>
              <div className="zf-modal-subtitle">1634 Benedict Canyon Dr, Beverly Hills &middot; C.A.R. Form RPA (Rev. 12/25)</div>
            </div>
          </div>
          <button type="button" className="zf-modal-close-btn" onClick={() => X.caNewZfCloseModal(id)} aria-label="Close dialog">&times;</button>
        </div>
        <div className="zf-modal-tabs">
          <button type="button" className={'zf-modal-tab' + (tpl ? ' active' : '')} id={id + '-tab-btn-template'} onClick={() => X.caNewZfSwitchModalTab(id, 'template')}>&#128203; 1. Apply Office Template</button>
          <button type="button" className={'zf-modal-tab' + (tpl ? '' : ' active')} id={id + '-tab-btn-fastfill'} onClick={() => X.caNewZfSwitchModalTab(id, 'fastfill')}>&#9889; 2. Fast Fill</button>
        </div>
        <div className="zf-modal-body">
          <div id={id + '-tab-content-template'} style={tpl ? undefined : HIDE}>
            <div style={{ fontSize: '13px', color: '#475569', marginBottom: '14px' }}>Apply The Agency&rsquo;s buyer offer template. It fills the brokerage and agent details and the terms Ben sent into the C.A.R. RPA.</div>
            <div className="zf-template-card">
              <div className="zf-template-card-header">
                <div className="zf-template-title-wrap"><div className="zf-template-radio"></div><div className="zf-template-title">The Agency &mdash; Buyer Offer Package (RPA 12/25)</div></div>
                <span className="zf-template-badge">Office Template &middot; Active</span>
              </div>
              <div className="zf-template-desc">Buyer&rsquo;s brokerage The Agency (DRE #01904054) and agent Ben Belack (DRE #01900787). Seller&rsquo;s brokerage Carolwood Estates (DRE #01013548), agents Jonathan Adams / Peter Padden (DRE #02051051).</div>
              <div className="zf-template-features-grid">
                <div className="zf-template-feature-item"><span className="chk">&#10003;</span>{' Buyers: Nilanthi Melony & Senaka Mahaarachchi'}</div>
                <div className="zf-template-feature-item"><span className="chk">&#10003;</span>{' $3,695,000 · 3% deposit · 80% conventional loan'}</div>
                <div className="zf-template-feature-item"><span className="chk">&#10003;</span>{' Contingencies 21 / 14 / 12 / 7 / 7 days'}</div>
                <div className="zf-template-feature-item"><span className="chk">&#10003;</span>{' Seller pays Buyer’s Broker 2.5%'}</div>
              </div>
            </div>
            <div style={{ background: '#fef3c7', border: '1px solid #f59e0b', borderRadius: '8px', padding: '10px 14px', fontSize: '12.5px', color: '#92400e', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
              <span style={{ fontSize: '15px', lineHeight: '1' }}>&#9888;</span><div><strong>TC Notice:</strong>{' A template is a starting point. Check every field against Ben’s email before the offer goes out.'}</div>
            </div>
          </div>
          <div id={id + '-tab-content-fastfill'} style={tpl ? HIDE : { display: 'block' }}>
            <div style={{ fontSize: '13px', color: '#475569', marginBottom: '14px' }}>Review the data before it cascades into the RPA.</div>
            <div className="zf-fastfill-grid">
              {ZF_FF.map((f) => {
                const t = f[3].split('-');
                const field = X.ZF_SECTIONS[+t[0]].fields[+t[1]];
                const saved = st['ff_val_' + id + '-ff-' + f[0]];
                return (
                  <div key={f[0]} className={'zf-fastfill-field' + (f[0] === 'address' ? ' full' : '')}>
                    <label className="zf-fastfill-label" dangerouslySetInnerHTML={H(f[1])} />
                    <input {...tcCaseFieldProps(field)} data-tc-store="ff_val_" aria-label={f[1]} className="zf-fastfill-input" id={id + '-ff-' + f[0]}
                      defaultValue={tcCaseFieldValue(field, saved !== undefined ? saved : f[2])} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="zf-modal-footer">
          <div className="zf-modal-footer-left"><button type="button" className="zf-modal-btn-cancel" onClick={() => X.caNewZfCloseModal(id)}>Cancel</button></div>
          <div className="zf-modal-footer-right">
            <button type="button" className="zf-modal-btn-apply" id={id + '-btn-apply-action'} onClick={() => X.caNewZfApplyFromModal(id)}>
              {tpl ? <span>&#9889; Apply Template &amp; Cascade to RPA</span> : <span>&#10003; Save &amp; Cascade to RPA</span>}{' →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* zipformsApp(): launch pad, the RPA card, the template modal and the RPA (here until it is moved) */
export function ZfApp({ X, Z }) {
  const id = Z.id, u = Z.ui;
  const moved = !!X.zfDoc.B && X.zfDoc.B.zf === Z;
  const err = u.lpErr;
  return (
    <>
      <div className="wf-zf-app" id={id}>
        <div className="wf-zf-body">
          <div className="wf-zf-launchpad" id={id + '-lp'} style={u.lpDone ? HIDE : undefined}>
            <div className="wf-zf-lp-header">
              <h4>Launch Pad &mdash; Select Forms for This Transaction</h4>
              <p>Choose the forms that go out with this buyer&rsquo;s offer. Select only what this transaction needs.</p>
            </div>
            <div className="wf-zf-lp-list">
              {ZF_LAUNCHPAD.map((item, i) => (
                <label key={i} className="wf-zf-lp-item" id={id + '-lp-item-' + i}>
                  <input type="checkbox" id={id + '-lp-cb-' + i} defaultChecked={Z.lp[i]} onChange={() => X.caNewZfLpChange(id)} />
                  <div className="wf-zf-lp-item-text">
                    <strong>{item.label}</strong>
                    <span>{item.sub}</span>
                  </div>
                </label>
              ))}
            </div>
            <div className="wf-zf-lp-footer">
              <div className="wf-zf-lp-err" id={id + '-lp-err'} style={err && err.shown ? { display: 'block' } : HIDE} dangerouslySetInnerHTML={H(err ? err.html : '')} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', width: '100%' }}>
                <button type="button" className="wf-zf-autofill-btn tc-assist" onClick={() => X.caNewZfLpAutoFill(id)}>&#9889; Auto-fill</button>
                <button type="button" className="wf-zf-submit-btn" id={id + '-lp-btn'} onClick={() => X.caNewZfLpSubmit(id)}>Add Selected Forms &rarr;</button>
              </div>
            </div>
          </div>
          <div className={'wf-zf-form-area' + (u.formEnter ? ' wf-phase-enter' : '')} id={id + '-form-area'} style={u.formShown ? undefined : HIDE}>
            <div className={'zf-apply-card' + (u.submitted ? ' is-completed' : '')} id={id + '-apply-card'}>
              <div className="zf-apply-card-inner">
                {u.submitted
                  ? (
                    <>
                      <div className="zf-apply-card-badge done">&#10003; SENT FOR SIGNATURE</div>
                      <h4 className="zf-apply-card-title">C.A.R. Form RPA &mdash; Residential Purchase Agreement</h4>
                      <p className="zf-apply-card-prop">1634 Benedict Canyon Dr, Beverly Hills, CA 90210 &middot; Sent Feb 1, 2026</p>
                      <p className="zf-apply-card-desc" style={{ color: '#15803d', fontWeight: 600 }}>&#10003; The RPA and the offer package went to Ben for review and to both buyers through DocuSign.</p>
                      <div className="zf-apply-card-actions"><button type="button" className="zf-apply-card-btn secondary" onClick={() => X.caNewZfOpenDocFullscreen(id, false)}>View RPA</button></div>
                    </>
                  )
                  : (
                    <>
                      <div className="zf-apply-card-badge">ZF+</div>
                      <h4 className="zf-apply-card-title">C.A.R. Form RPA &mdash; Residential Purchase Agreement</h4>
                      <p className="zf-apply-card-prop">1634 Benedict Canyon Dr, Beverly Hills, CA 90210 &middot; Prepared Feb 1, 2026</p>
                      <p className="zf-apply-card-desc">Open the RPA, fill in Ben&rsquo;s terms and send the offer package for signature.</p>
                      <div className="zf-apply-card-actions"><button type="button" className="zf-apply-card-btn primary" onClick={() => X.caNewZfOpenDocFullscreen(id, false)}>&#128203; Open RPA</button></div>
                    </>
                  )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <ZfTemplateModal X={X} Z={Z} />
      {moved ? null : <ZfDoc X={X} Z={Z} />}
    </>
  );
}

/* ══════════ SkySlope (skyslopeApp) ══════════ */
function SsSlot({ X, id, item, sl }) {
  const extra = (sl.shake ? ' wf-ss-shake' : '') + (sl.over ? ' drag-over' : '');
  if (sl.attached && sl.doc) {
    const info = X.ssDocInfo(sl.doc);
    return (
      <div className={'wf-ss-dropzone has-file' + (sl.snap ? ' wf-ss-snap' : '') + extra} id={id + '-drop-' + item.key}>
        <div className="wf-ss-drop-attached">
          <div className="wf-ss-attached-info">
            <span className="wf-ss-attached-icon">&#128196;</span>
            <div>
              <div className="wf-ss-attached-title">{info ? info.name : sl.doc}</div>
              <div className="wf-ss-attached-meta">{info ? info.meta : ''}</div>
            </div>
          </div>
          <button type="button" className="wf-ss-detach-btn" onClick={() => X.caNewSsDetach(id, item.key)} title="Remove document">&times;</button>
        </div>
      </div>
    );
  }
  return (
    <div className={'wf-ss-dropzone' + extra} id={id + '-drop-' + item.key} data-slot={item.key}
      onDragOver={(ev) => X.caNewSsDragOver(ev)} onDragEnter={(ev) => X.caNewSsDragEnter(ev, id, item.key)}
      onDragLeave={(ev) => X.caNewSsDragLeave(ev, id, item.key)} onDrop={(ev) => X.caNewSsDrop(ev, id, item.key)}>
      <div className="wf-ss-drop-prompt">
        <div className="wf-ss-drop-prompt-left">
          <span className="wf-ss-drop-icon">&#128229;</span>
          <span>Drag <strong>{item.title}</strong> from sidebar Documents</span>
        </div>
        <button type="button" className="wf-ss-link-btn" onClick={() => X.caNewSsAssignPrompt(id, item.key)}>or click to assign</button>
      </div>
    </div>
  );
}
const AREA = { marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' };
export function SsApp({ X, S }) {
  const id = S.id, u = S.ui, stage = u.stage;
  const ie = u.infoErr, er = u.err, t = u.toast;
  return (
    <div className="wf-ss-app" id={id}>
      <div className="wf-ss-toolbar">
        <div className="wf-ss-toolbar-left">
          <span className="wf-ss-logo">SS</span>
          <span className="wf-ss-title" id={id + '-title'} dangerouslySetInnerHTML={H(u.titleCreated ? 'SkySlope &middot; Buyer Transaction: 1634 Benedict Canyon Dr' : 'SkySlope &middot; Create Buyer Transaction: 1634 Benedict Canyon Dr')} />
        </div>
        <div className="wf-ss-toolbar-right">
          <span className={'wf-ss-status' + (u.submitted ? ' done' : (u.statusCreated ? ' active' : ''))} id={id + '-status'}
            dangerouslySetInnerHTML={H(u.submitted ? '&#10003; Submitted for Review' : (u.statusCreated ? '&#128193; File Created' : '&#9888; Incomplete'))} />
        </div>
      </div>
      <div className="wf-ss-tabs" id={id + '-tabs'}>
        <button type="button" className={'wf-ss-tab' + (stage === 0 ? ' active' : '')} id={id + '-tab-0'} onClick={() => X.caNewSsSwitchTab(id, 0)}>
          <span className="wf-ss-tab-num">1</span><span>Transaction Details</span>
        </button>
        <button type="button" className={'wf-ss-tab' + (stage === 1 ? ' active' : '') + (u.tabLocked ? ' locked' : '')} id={id + '-tab-1'} onClick={() => X.caNewSsSwitchTab(id, 1)}
          title={u.tabLocked ? 'Create the transaction first to unlock the checklist' : undefined}>
          <span className="wf-ss-tab-num">2</span><span>Brokerage Compliance Checklist</span>
        </button>
      </div>
      <div className="wf-ss-body">
        <div className="wf-ss-stage" id={id + '-stage-0'} style={{ display: stage === 0 ? 'block' : 'none' }}>
          <div className="wf-ss-part">
            <div className="wf-ss-part-title">1. Transaction Details</div>
            <p className="wf-ss-checklist-sub">Enter the accepted contract details to open the buyer-side transaction in SkySlope.</p>
            <div className="wf-ss-fields-grid">
              {X.SS_FIELDS.map((f, i) => {
                const fid = id + '-f-' + i;
                const validate = () => X.caNewSsValidateField(id, i);
                return (
                  <div key={i} className="wf-zf-field">
                    <label htmlFor={fid}>{f.label}</label>
                    <div className={'wf-zf-input-wrap' + (u.wrap[i] || '')} id={fid + '-wrap'}>
                      <input {...tcCaseFieldProps(f)} data-tc-store="ss_val_" id={fid} defaultValue={S.vals[i]} placeholder={f.ph || ''}
                        ref={(el) => { if (el) el.onchange = validate; }} onBlur={validate} />
                      <span className="wf-zf-icon">&#10003;</span>
                    </div>
                    <div className="wf-zf-hint" id={fid + '-hint'} style={u.hint[i] ? { display: u.hint[i] } : undefined}>{f.hint}</div>
                  </div>
                );
              })}
            </div>
          </div>
          <div id={id + '-info-err'} className="wf-slide-err" style={{ display: ie && ie.shown ? 'block' : 'none', marginTop: '16px' }} dangerouslySetInnerHTML={H(ie ? ie.html : '')} />
          <div className="wf-ss-submit-area" style={AREA}>
            <button type="button" className="wf-ss-autofill-btn tc-assist" onClick={() => X.caNewSsAutoFillFields(id)}>&#9889; Auto-fill Details</button>
            <button type="button" className="wf-nav-btn primary" id={id + '-create-btn'} disabled={u.creating} onClick={() => X.caNewSsCreateListing(id)}
              dangerouslySetInnerHTML={H(u.creating ? '<span class="wf-ss-uploading-dot"></span> Creating Transaction...' : (u.createLabel ? 'Update &amp; Open Checklist &rarr;' : 'Create Transaction &amp; Open Checklist &rarr;'))} />
          </div>
        </div>
        <div className="wf-ss-stage" id={id + '-stage-1'} style={{ display: stage === 1 ? 'block' : 'none' }}>
          <div className="wf-ss-part">
            <div className="wf-ss-part-title">2. Brokerage Compliance Checklist &mdash; The Agency</div>
            <p className="wf-ss-checklist-sub">Drag each signed document from the sidebar <strong>Documents</strong> panel into its checklist slot. Rows marked Pending are uploaded later in the file.</p>
            <div className="wf-ss-checklist-table">
              {SS_CHECKLIST.map((item) => {
                const sl = u.slots[item.key];
                return (
                  <div key={item.key} className={'wf-ss-row' + (item.type === 'pending' ? ' pending' : '')} id={id + '-row-' + item.key} data-slot={item.key}>
                    <div style={{ width: '100%' }}>
                      <div className="wf-ss-row-main">
                        <div className="wf-ss-doc-name">{item.title}</div>
                        <div className="wf-ss-doc-status">
                          {item.type === 'attach'
                            ? <span className={'wf-ss-pill ' + (sl.attached ? 'attached' : 'required')} id={id + '-badge-' + item.key}>{sl.attached ? '✓ Attached' : 'Required'}</span>
                            : (item.type === 'pending' ? <span className="wf-ss-pill pending">Required &mdash; Pending</span> : null)}
                        </div>
                        {item.type === 'pending' ? <div className="wf-ss-doc-action"><span className="wf-ss-pending-note">{item.pendingText || 'Pending'}</span></div> : null}
                      </div>
                      {item.type === 'attach'
                        ? <div id={id + '-slot-container-' + item.key} style={{ marginTop: '6px' }}><SsSlot key={sl.v} X={X} id={id} item={item} sl={sl} /></div>
                        : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div id={id + '-err'} className="wf-slide-err" style={{ display: er && er.shown ? 'block' : 'none', marginTop: '16px' }} dangerouslySetInnerHTML={H(er ? er.html : '')} />
          <div className="wf-ss-submit-area" style={AREA}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button type="button" className="wf-deck-prev wf-ss-prev-btn" onClick={() => X.caNewSsSwitchTab(id, 0)}>&larr; Review Details</button>
              <button type="button" className="wf-ss-autofill-btn tc-assist" onClick={() => X.caNewSsAutoFillChecklist(id)}>&#9889; Auto-fill Checklist</button>
            </div>
            <button type="button" className="wf-nav-btn primary" id={id + '-submit-btn'} disabled={u.submitDisabled} style={u.submitHidden ? HIDE : undefined} onClick={() => X.caNewSsSubmit(id)}>Submit File for Compliance Review &rarr;</button>
          </div>
          <div id={id + '-success-banner'} className="wf-ss-success-banner" style={{ display: u.success ? 'block' : 'none', marginTop: '16px' }}>
            &#10003; File submitted to The Agency compliance. Pending items are uploaded as the transaction moves forward.
          </div>
        </div>
        <div id={id + '-toast'} className={'wf-ss-toast' + (t && t.err ? ' wf-ss-shake' : '')}
          style={t ? { display: t.shown ? 'flex' : 'none', borderLeftColor: t.err ? '#ef4444' : '#4ade80' } : HIDE}>
          {t ? <><span className="wf-ss-toast-icon">{t.err ? '⚠' : '✉'}</span><div className="wf-ss-toast-text" dangerouslySetInnerHTML={H(t.html)} /></> : null}
        </div>
      </div>
    </div>
  );
}

/* ══════════ the county parcel search (caNewApnLookupCard) ══════════ */
function ApnResults({ X, r }) {
  if (r.k === 'empty') return <div className="tc-apn-empty">Enter a street address and press Search.</div>;
  if (r.k === 'none') return <div className="tc-apn-empty" dangerouslySetInnerHTML={H('No parcels found for &ldquo;' + esc(r.q) + '&rdquo;. Check the street name and try again.')} />;
  const p = r.picked;
  return (
    <>
      <div className="tc-apn-count" dangerouslySetInnerHTML={H(APN_PARCELS.length + ' parcels match &ldquo;' + esc(r.q) + '&rdquo;. Select the one for your property.')} />
      <table className="tc-apn-table">
        <thead><tr><th>Situs address</th><th>APN</th><th>Owner of record</th><th></th></tr></thead>
        <tbody>
          {APN_PARCELS.map((x, i) => (
            <tr key={i} className={i === r.sel ? 'on' : ''}>
              <td>{x.addr}</td><td className="tc-apn-num">{x.apn}</td><td>{x.owner}</td>
              <td><button type="button" className="tc-apn-pick" onClick={() => X.caNewApnPick(i)}>{i === r.sel ? 'Selected' : 'Select'}</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      {p ? (
        <div className="tc-apn-detail">
          <div className="tc-apn-detail-title">Parcel record</div>
          <dl>
            <dt>APN</dt><dd className="tc-apn-num">{p.apn}</dd>
            <dt>Situs address</dt><dd>{p.addr}</dd>
            <dt>Owner of record</dt><dd>{p.owner}</dd>
            <dt>Jurisdiction</dt><dd>{p.city}</dd>
            <dt>Use</dt><dd>{p.use}</dd>
            <dt>Year built</dt><dd>{p.built}</dd>
          </dl>
        </div>
      ) : null}
    </>
  );
}
export function Apn({ X, node }) {
  return (
    <div className="mh-card tc-apn-card" data-type="form">
      <h4>Look up the parcel</h4>
      <p className="mh-sub">Ben did not send the Assessor&rsquo;s Parcel Number. Search the county records, select the parcel that matches the exact address, and use its record for the offer.</p>
      <div className="tc-apn-tool">
        <div className="tc-apn-bar"><span className="tc-apn-seal">LA</span><span><strong>Los Angeles County Assessor</strong>{' · Property Search'}</span></div>
        <div className="tc-apn-search">
          <input type="text" id="bc-apn-q" placeholder="Street address, e.g. 123 Main St" defaultValue={node.q} onKeyDown={(e) => { if (e.key === 'Enter') X.caNewApnSearch(); }} />
          <button type="button" className="mh-btn" onClick={() => X.caNewApnSearch()}>Search</button>
          <button type="button" className="mh-btn mh-btn-ghost tc-assist" onClick={() => X.caNewApnAutoFill()}>Auto-fill</button>
        </div>
        <div className="tc-apn-results" id="bc-apn-results"><Fragment key={node.v}><ApnResults X={X} r={node.res} /></Fragment></div>
      </div>
    </div>
  );
}

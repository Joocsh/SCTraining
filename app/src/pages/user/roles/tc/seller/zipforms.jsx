/* ══════════════════════════════════════════════════════════
   zipForm (tc-ca-seller-case.js zipformsApp): the Launch Pad, the RLA
   card, the Template & Fast Fill dialog and the full-screen RLA.

   The two dialogs are drawn inside the step and moved to <body> when they
   open (zfMountModal). A dialog is one copy per drawing of the step
   (W.v): the copy in the step and the copy moved to <body> are the same
   one (its state is C.zfCopies[domId@v]); a copy left on <body> by an
   earlier drawing stays there until the next one is moved.
   ══════════════════════════════════════════════════════════ */
import { H } from '../../engine.jsx';
import { tcCaseFieldProps, tcCaseFieldValue } from '../actions.js';
import { ZF_FF, ZF_LAUNCHPAD, toDate } from './data.js';

export function zipforms(C) {
  const { g, byId, run, W } = C;
  C.zfCopies = {};
  C.zfMounted = {};

  /* the copy getElementById finds: the step's own (not moved yet), else the one on <body> */
  const inlineShown = (id, domId) => C.zfMounted[domId] !== W.v && !!document.querySelector('#wf-body [id="' + id + '"]');
  const copyFor = (id, domId) => {
    if (inlineShown(id, domId)) return C.zfCopies[domId + '@' + W.v] || null;
    if (C.A.layerHas('zfo:' + domId)) return C.zfCopies[domId + '@' + C.zfMounted[domId]] || null;
    return null;
  };
  const modalOf = (id) => copyFor(id, id + '-modal');
  const docOf = (id) => copyFor(id, id + '-doc-modal');
  /* zfMountModal: the step's fresh copy moves to <body> (an older one there is dropped) */
  const mount = (id, domId) => {
    if (inlineShown(id, domId)) {
      C.zfMounted[domId] = W.v;
      C.layerMove('zfo:' + domId);
      C.draw();
      return C.zfCopies[domId + '@' + W.v];
    }
    if (C.A.layerHas('zfo:' + domId)) return C.zfCopies[domId + '@' + C.zfMounted[domId]];
    return null;
  };
  C.zfHide = (domId) => {
    const id = domId.replace(/-(doc-)?modal$/, '');
    const cp = copyFor(id, domId);
    if (cp) { cp.display = 'none'; C.draw(); }
  };

  /* ── the Launch Pad ── */
  g.caNewZfLpAutoFill = (id) => {
    ZF_LAUNCHPAD.forEach((item, i) => {
      const cb = byId(id + '-lp-cb-' + i);
      if (cb) cb.checked = item.ok;
    });
  };
  g.caNewZfLpChange = (id) => {
    const u = C.cur('zf:' + id);
    if (u && byId(id + '-lp-err')) { u.lpErrOn = false; C.draw(); }
  };
  g.caNewZfLpSubmit = (id) => {
    const u = C.cur('zf:' + id);
    const wrong = [];
    ZF_LAUNCHPAD.forEach((item, i) => {
      const cb = byId(id + '-lp-cb-' + i);
      const isChecked = cb && cb.checked;
      run()['zf_lp_sel_' + id + '_' + i] = isChecked;
      if (isChecked && !item.ok) wrong.push(item.label);
      if (!isChecked && item.ok) wrong.push(item.label + ' (missing)');
    });
    if (wrong.length > 0) {
      if (u && byId(id + '-lp-err')) {
        u.lpErr = '<strong>&#9888; Not quite:</strong> ' + wrong.length + ' selection' + (wrong.length === 1 ? ' is' : 's are') + ' off. ' +
          'Think about which forms a seller signs with the listing, and which ones belong to a buyer or come later with an offer.';
        u.lpErrOn = true; u.lpErrN = (u.lpErrN || 0) + 1;
        C.draw();
        byId(id + '-lp-err').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      return;
    }
    run()['zf_lp_' + id] = true;
    if (u) {
      if (byId(id + '-lp')) u.lpHidden = true;
      if (byId(id + '-form-area')) { u.areaShown = true; u.areaEnter = true; }
      C.draw();
    }
  };

  /* ── the dialogs ── */
  g.caNewZfScrollTo = (targetId) => {
    const el = byId(targetId);
    if (!el) return;
    const ws = el.closest('.zf-doc-workspace');
    if (ws) {
      const top = el.getBoundingClientRect().top - ws.getBoundingClientRect().top;
      ws.scrollTo({ top: ws.scrollTop + top - 10, behavior: 'smooth' });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  g.caNewZfToggleSection = () => {};
  g.caNewZfOpenModal = (id, tab) => {
    const cp = mount(id, id + '-modal');
    if (!cp) return;
    cp.display = 'flex';
    C.draw();
    document.body.style.overflow = 'hidden';
    g.caNewZfSwitchModalTab(id, tab || 'template');
    ZF_FF.forEach((f) => {
      const target = byId(id + '-' + f[3]);
      const ff = byId(id + '-ff-' + f[0]);
      if (target && ff && target.value) ff.value = target.value;
    });
  };
  g.caNewZfCloseModal = (id) => {
    const cp = modalOf(id);
    if (cp) { cp.display = 'none'; C.draw(); }
    document.body.style.overflow = '';
  };
  g.caNewZfSwitchModalTab = (id, tab) => {
    const cp = modalOf(id);
    if (!cp) return;
    cp.tab = tab === 'template' ? 'template' : 'fastfill';
    cp.touched = true;
    C.draw();
  };
  g.caNewZfApplyFromModal = (id) => {
    const cp = modalOf(id);
    if (cp && cp.tab !== 'template' && byId(id + '-tab-content-fastfill')) {
      mount(id, id + '-doc-modal');
      ZF_FF.forEach((f) => {
        const ff = byId(id + '-ff-' + f[0]);
        const target = byId(id + '-' + f[3]);
        if (ff && target) target.value = ff.value;
      });
    }
    g.caNewZfCloseModal(id);
    run()['zf_applied_' + id] = true;
    g.caNewZfOpenDocFullscreen(id, true);
  };
  g.caNewZfOpenDocFullscreen = (id, autoFill) => {
    const cp = mount(id, id + '-doc-modal');
    if (!cp) return;
    if (autoFill) g.caNewZfAutoFill(id);
    cp.closeShown = true;
    cp.display = 'flex';
    C.draw();
    document.body.style.overflow = 'hidden';
    /* reset scroll positions so the dialog always starts at the top */
    const modal = byId(id + '-doc-modal');
    if (modal) {
      modal.scrollTop = 0;
      const dialog = modal.querySelector('.zf-doc-modal-dialog');
      if (dialog) dialog.scrollTop = 0;
      const full = byId(id + '-doc-full');
      if (full) full.scrollTop = 0;
      const ws = modal.querySelector('.zf-doc-workspace');
      if (ws) ws.scrollTop = 0;
    }
    /* blur any active element to prevent browser auto-scrolling */
    if (document.activeElement && typeof document.activeElement.blur === 'function') document.activeElement.blur();
  };
  g.caNewZfCloseDocFullscreen = (id) => {
    const cp = docOf(id);
    if (!cp) return;
    cp.display = 'none';
    C.draw();
    document.body.style.overflow = '';
  };
  g.caNewZfAutoFill = (id) => {
    const app = C.ZF_APPS[id];
    if (!app) return;
    const cp = docOf(id);
    app.sections.forEach((sec, s) => {
      sec.fields.forEach((f, i) => {
        const fid = id + '-' + s + '-' + i;
        const el = byId(fid);
        if (el) {
          if (!el.value || el.value.trim() === '') el.value = tcCaseFieldValue(f, f.auto);
          g.caNewZfValidateField(id, s, i);
        }
        if (cp && byId(fid + '-wrap')) {
          const w = cp.wrap[fid];
          w.flash = true;
          setTimeout(() => { w.flash = false; C.draw(); }, 1400);
        }
      });
    });
    C.draw();
    const m = modalOf(id);
    if (m) { m.display = 'none'; C.draw(); }
  };
  g.caNewZfValidateField = (id, s, i) => {
    const app = C.ZF_APPS[id];
    if (!app) return false;
    const f = app.sections[s].fields[i];
    const fid = id + '-' + s + '-' + i;
    const el = byId(fid);
    const cp = docOf(id);
    if (!el || !byId(fid + '-wrap') || !cp) return false;
    const w = cp.wrap[fid];
    const val = el.value.trim();
    run()['zf_val_' + fid] = el.value;
    if (!val) {
      w.valid = false; w.invalid = false; w.hint = 'none';
      C.draw();
      g.caNewZfUpdateCounters(id);
      return false;
    }
    const ok = f.validate(val);
    if (ok) { w.invalid = false; w.valid = true; w.hint = 'none'; }
    else { w.valid = false; w.invalid = true; w.hint = 'block'; }
    C.draw();
    g.caNewZfUpdateCounters(id);
    return ok;
  };
  g.caNewZfUpdateCounters = (id) => {
    const app = C.ZF_APPS[id];
    if (!app) return;
    const cp = docOf(id);
    let total = 0, valid = 0;
    app.sections.forEach((sec, s) => {
      sec.fields.forEach((f, i) => {
        total++;
        const fid = id + '-' + s + '-' + i;
        if (cp && byId(fid + '-wrap') && cp.wrap[fid].valid) valid++;
      });
    });
    if (cp && byId(id + '-submit-btn')) { cp.submitDisabled = valid < total; C.draw(); }
  };
  g.caNewZfSubmit = (id) => {
    const cp = docOf(id);
    if (cp) {
      if (byId(id + '-submit-btn')) cp.submitDisabled = true;
      if (byId(id + '-progress-wrap')) cp.progress = true;
      C.draw();
    }
    setTimeout(() => {
      const c2 = docOf(id);
      if (c2) {
        c2.progress = false; c2.success = true; c2.submitHidden = true; c2.statusDone = true;
        C.draw();
      }
      const st = run();
      if (!st['zf_graded_' + id]) { st['zf_graded_' + id] = 1; C.record(true); }
      st['zf_submitted_' + id] = true;
      st['zf_applied_' + id] = true;
      g.caNewZfCloseDocFullscreen(id);
      const u = C.cur('zf:' + id);
      if (u && byId(id + '-apply-card')) { u.cardDone = true; u.cardN = (u.cardN || 0) + 1; C.draw(); }
      const app = C.ZF_APPS[id];
      if (app && typeof app.onSubmit === 'function') app.onSubmit();
      if (typeof g.caNewRefresh === 'function') g.caNewRefresh();
    }, 1500);
  };

  /* ── drawing ── */
  const doneCard = (id) => (
    <>
      <div className="zf-apply-card-badge done">&#10003; SENT FOR SIGNATURE</div>
      <h4 className="zf-apply-card-title">C.A.R. Form RLA &mdash; Residential Listing Agreement</h4>
      <p className="zf-apply-card-prop">8638 Hollywood Blvd, Los Angeles, CA 90069 &middot; Sent Oct 22, 2025</p>
      <p className="zf-apply-card-desc" style={{ color: '#15803d', fontWeight: 600 }}>&#10003; The RLA and the listing package went to Raymond through DocuSign.</p>
      <div className="zf-apply-card-actions"><button type="button" className="zf-apply-card-btn secondary" onClick={() => g.caNewZfOpenDocFullscreen(id, false)}>View RLA</button></div>
    </>
  );
  /* zipformsApp(id, sections, onSubmit) */
  C.zipformsApp = (id, sections, onSubmit) => {
    C.ZF_APPS[id] = { sections, onSubmit };
    const u = C.u('zf:' + id, () => {
      const st = run();
      return {
        submitted: !!st['zf_submitted_' + id], lpHidden: !!st['zf_lp_' + id], areaShown: !!st['zf_lp_' + id], areaEnter: false,
        lpSel: ZF_LAUNCHPAD.map((it, i) => !!st['zf_lp_sel_' + id + '_' + i]), lpErr: '', lpErrOn: false, cardDone: !!st['zf_submitted_' + id]
      };
    });
    /* this drawing's copies of the two dialogs */
    ['-modal', '-doc-modal'].forEach((sfx) => {
      const k = id + sfx + '@' + W.v;
      if (!C.zfCopies[k]) C.zfCopies[k] = sfx === '-modal' ? modalState(id) : docState(id, sections);
    });
    const done = u.cardDone;
    return (
      <>
        <div className="wf-zf-app" id={id}>
          <div className="wf-zf-body">
            <div className="wf-zf-launchpad" id={id + '-lp'} style={u.lpHidden ? { display: 'none' } : undefined}>
              <div className="wf-zf-lp-header">
                <h4>Launch Pad &mdash; Select Forms for This Transaction</h4>
                <p>Choose the forms for this new listing. Select only what the listing stage needs.</p>
              </div>
              <div className="wf-zf-lp-list">
                {ZF_LAUNCHPAD.map((item, i) => (
                  <label key={i} className="wf-zf-lp-item" id={id + '-lp-item-' + i}>
                    <input type="checkbox" id={id + '-lp-cb-' + i} defaultChecked={u.lpSel[i]} onChange={() => g.caNewZfLpChange(id)} />
                    <div className="wf-zf-lp-item-text">
                      <strong>{item.label}</strong>
                      <span>{item.sub}</span>
                    </div>
                  </label>
                ))}
              </div>
              <div className="wf-zf-lp-footer">
                <div className="wf-zf-lp-err" id={id + '-lp-err'} style={{ display: u.lpErrOn ? 'block' : 'none' }} key={'e' + (u.lpErrN || 0)} dangerouslySetInnerHTML={H(u.lpErr)} />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', width: '100%' }}>
                  <button type="button" className="wf-zf-autofill-btn tc-assist" onClick={() => g.caNewZfLpAutoFill(id)}>&#9889; Auto-fill</button>
                  <button type="button" className="wf-zf-submit-btn" id={id + '-lp-btn'} onClick={() => g.caNewZfLpSubmit(id)}>Add Selected Forms &rarr;</button>
                </div>
              </div>
            </div>
            <div className={'wf-zf-form-area' + (u.areaEnter ? ' wf-phase-enter' : '')} id={id + '-form-area'} style={u.areaShown ? undefined : { display: 'none' }}>
              <div className={'zf-apply-card' + (done ? ' is-completed' : '')} id={id + '-apply-card'}>
                <div className="zf-apply-card-inner" key={'c' + (u.cardN || 0)}>
                  {done ? doneCard(id) : (
                    <>
                      <div className="zf-apply-card-badge">ZF+</div>
                      <h4 className="zf-apply-card-title">C.A.R. Form RLA &mdash; Residential Listing Agreement</h4>
                      <p className="zf-apply-card-prop">8638 Hollywood Blvd, Los Angeles, CA 90069 &middot; Prepared Oct 22, 2025</p>
                      <p className="zf-apply-card-desc">Open the RLA, fill in Ben&rsquo;s terms and send the listing package to Raymond for signature.</p>
                      <div className="zf-apply-card-actions">
                        <button type="button" className="zf-apply-card-btn primary" onClick={() => g.caNewZfOpenDocFullscreen(id, false)}>&#128203; Open RLA</button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        {C.zfMounted[id + '-modal'] !== W.v ? <TemplateModal C={C} id={id} cp={C.zfCopies[id + '-modal@' + W.v]} /> : null}
        {C.zfMounted[id + '-doc-modal'] !== W.v ? <DocModal C={C} id={id} cp={C.zfCopies[id + '-doc-modal@' + W.v]} /> : null}
      </>
    );
  };
  const modalState = (id) => {
    const st = run();
    const ff = {};
    ZF_FF.forEach((f) => {
      const t = f[3].split('-');
      const field = C.ZF_APPS[id].sections[+t[0]].fields[+t[1]];
      const saved = st['ff_val_' + id + '-ff-' + f[0]];
      ff[f[0]] = tcCaseFieldValue(field, saved !== undefined ? saved : f[2]);
    });
    return { kind: 'modal', display: 'none', tab: 'template', ff };
  };
  const docState = (id, sections) => {
    const st = run();
    const wrap = {}, vals = {};
    sections.forEach((sec, s) => sec.fields.forEach((f, i) => {
      const fid = id + '-' + s + '-' + i;
      const val = tcCaseFieldValue(f, f.kind === 'date' ? toDate(st['zf_val_' + fid]) : st['zf_val_' + fid]);
      vals[fid] = val;
      wrap[fid] = { valid: val ? !!f.validate(val) : false, invalid: false, flash: false, hint: undefined };
    }));
    const submitted = !!st['zf_submitted_' + id];
    return {
      kind: 'doc', display: 'none', closeShown: false, wrap, vals, submitted,
      statusDone: submitted, submitDisabled: true, submitHidden: submitted, progress: false, success: submitted
    };
  };

  /* the zfo:<domId> layer: the copy moved to <body> */
  C.ZfLayer = ({ domId }) => {
    const id = domId.replace(/-(doc-)?modal$/, '');
    const v = C.zfMounted[domId];
    const cp = C.zfCopies[domId + '@' + v];
    if (!cp) return null;
    return cp.kind === 'modal' ? <TemplateModal key={v} C={C} id={id} cp={cp} /> : <DocModal key={v} C={C} id={id} cp={cp} />;
  };
}

function TemplateModal({ C, id, cp }) {
  const g = C.g;
  const tpl = cp.tab === 'template';
  const sections = C.ZF_APPS[id].sections;
  return (
    <div className="zf-modal-overlay" id={id + '-modal'} style={{ display: cp.display }} onClick={(e) => { if (e.target === e.currentTarget) g.caNewZfCloseModal(id); }}>
      <div className="zf-modal-dialog" role="dialog" aria-modal="true" aria-labelledby={id + '-modal-title'}>
        <div className="zf-modal-header">
          <div className="zf-modal-header-left"><span className="zf-modal-logo-badge">ZF+</span>
            <div><div className="zf-modal-title" id={id + '-modal-title'}>zipForm&reg; Plus &mdash; Template &amp; Fast Fill</div>
              <div className="zf-modal-subtitle">8638 Hollywood Blvd, Los Angeles &middot; C.A.R. Form RLA (Rev. 6/25)</div></div>
          </div>
          <button type="button" className="zf-modal-close-btn" onClick={() => g.caNewZfCloseModal(id)} aria-label="Close dialog">&times;</button>
        </div>
        <div className="zf-modal-tabs">
          <button type="button" className={'zf-modal-tab' + (tpl ? ' active' : '')} id={id + '-tab-btn-template'} onClick={() => g.caNewZfSwitchModalTab(id, 'template')}>&#128203; 1. Apply Office Template</button>
          <button type="button" className={'zf-modal-tab' + (!tpl ? ' active' : '')} id={id + '-tab-btn-fastfill'} onClick={() => g.caNewZfSwitchModalTab(id, 'fastfill')}>&#9889; 2. Fast Fill</button>
        </div>
        <div className="zf-modal-body">
          <div id={id + '-tab-content-template'} style={cp.touched ? { display: tpl ? 'block' : 'none' } : undefined}>
            <div style={{ fontSize: '13px', color: '#475569', marginBottom: '14px' }}>Apply The Agency&rsquo;s listing template. It fills the brokerage and agent details and the terms Ben sent into the C.A.R. RLA.</div>
            <div className="zf-template-card">
              <div className="zf-template-card-header"><div className="zf-template-title-wrap"><div className="zf-template-radio"></div><div className="zf-template-title">The Agency &mdash; Residential Listing Package (RLA 6/25)</div></div><span className="zf-template-badge">Office Template &middot; Active</span></div>
              <div className="zf-template-desc">Listing brokerage The Agency (DRE #01904054), agents Ben Belack (DRE #01900787) and Emily Cavan (DRE #02225812).</div>
              <div className="zf-template-features-grid">
                <div className="zf-template-feature-item"><span className="chk">&#10003;</span> Seller: Raymond Philips</div>
                <div className="zf-template-feature-item"><span className="chk">&#10003;</span> $2,198,000 &middot; 10/22/2025 to 04/21/2026</div>
                <div className="zf-template-feature-item"><span className="chk">&#10003;</span> 2.5% (+1% unrepresented buyer) &middot; 180-day continuation</div>
                <div className="zf-template-feature-item"><span className="chk">&#10003;</span> TheMLS.com + CLAW</div>
              </div>
            </div>
            <div style={{ background: '#fef3c7', border: '1px solid #f59e0b', borderRadius: '8px', padding: '10px 14px', fontSize: '12.5px', color: '#92400e', display: 'flex', gap: '8px', alignItems: 'flex-start' }}><span style={{ fontSize: '15px', lineHeight: 1 }}>&#9888;</span><div><strong>TC Notice:</strong> A template is a starting point. Check every field against Ben&rsquo;s email before it goes to the seller.</div></div>
          </div>
          <div id={id + '-tab-content-fastfill'} style={{ display: tpl ? 'none' : 'block' }}>
            <div style={{ fontSize: '13px', color: '#475569', marginBottom: '14px' }}>Review the data before it cascades into the RLA.</div>
            <div className="zf-fastfill-grid">
              {ZF_FF.map((f) => {
                const t = f[3].split('-');
                const field = sections[+t[0]].fields[+t[1]];
                return (
                  <div key={f[0]} className={'zf-fastfill-field' + (f[0] === 'address' ? ' full' : '')}><label className="zf-fastfill-label" dangerouslySetInnerHTML={H(f[1])} />
                    <input {...tcCaseFieldProps(field)} data-tc-store="ff_val_" aria-label={f[1]} className="zf-fastfill-input" id={id + '-ff-' + f[0]} defaultValue={cp.ff[f[0]]} /></div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="zf-modal-footer">
          <div className="zf-modal-footer-left"><button type="button" className="zf-modal-btn-cancel" onClick={() => g.caNewZfCloseModal(id)}>Cancel</button></div>
          <div className="zf-modal-footer-right">
            <button type="button" className="zf-modal-btn-apply" id={id + '-btn-apply-action'} onClick={() => g.caNewZfApplyFromModal(id)}>
              {tpl ? <span>&#9889; Apply Template &amp; Cascade to RLA</span> : <span>&#10003; Save &amp; Cascade to RLA</span>} &rarr;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DocModal({ C, id, cp }) {
  const g = C.g;
  const sections = C.ZF_APPS[id].sections;
  /* F(secIdx, fIdx, w): a field written into the clause */
  const F = (s, i, w) => {
    const f = sections[s].fields[i];
    const fid = id + '-' + s + '-' + i;
    const wr = cp.wrap[fid];
    const style = w ? { width: (f.kind === 'date' ? Math.max(w, 160) : w) + 'px' } : undefined;
    const validate = () => g.caNewZfValidateField(id, s, i);
    return (
      <span className={'zf-inline-wrap' + (wr.valid ? ' is-valid' : '') + (wr.invalid ? ' is-invalid' : '') + (wr.flash ? ' zf-cascade-flash' : '')} id={fid + '-wrap'}>
        {f.type === 'select'
          ? (
            <select className="zf-inline-select" id={fid} style={style} defaultValue={cp.vals[fid]} onChange={validate}>
              {(f.options || []).map((o) => <option key={o[0]} value={o[0]}>{o[1]}</option>)}
            </select>
          )
          : <input {...tcCaseFieldProps(f)} data-tc-store="zf_val_" aria-label={f.label} className="zf-inline-input" id={fid} style={style} defaultValue={cp.vals[fid]} placeholder={f.ph || ''}
            ref={(el) => { if (el) el.onchange = validate; }} onBlur={validate} />}
        <span className="zf-inline-check">&#10003;</span>
      </span>
    );
  };
  const hints = (s) => sections[s].fields.map((f, i) => {
    const fid = id + '-' + s + '-' + i;
    const d = cp.wrap[fid].hint;
    return <div key={i} className="wf-zf-hint" id={fid + '-hint'} style={d ? { display: d } : undefined}>{f.label + ': ' + f.hint}</div>;
  });
  const clause = (s, num, title, body, tip) => (
    <div className="zf-doc-section-block" id={id + '-sec-' + s}>
      <div className="zf-clause-head"><span className="zf-clause-num">{num}</span><span className="zf-clause-title" dangerouslySetInnerHTML={H(title)} /></div>
      <div className="zf-clause-body">{body}</div>
      {tip ? <div className="zf-clause-insight"><span className="zf-clause-insight-icon">&#128161;</span><div dangerouslySetInnerHTML={H(tip)} /></div> : null}
      {hints(s)}
    </div>
  );
  const sig = { fontFamily: "'Courier New',monospace", fontSize: '13.5px', fontWeight: 700, color: '#1e3a8a', borderBottom: '1px solid #94a3b8', padding: '4px 0' };
  return (
    <div className="zf-modal-overlay zf-doc-modal-overlay" id={id + '-doc-modal'} style={{ display: cp.display }} onClick={(e) => { if (e.target === e.currentTarget) g.caNewZfCloseDocFullscreen(id); }}>
      <div className="zf-doc-modal-dialog" id={id + '-doc-modal-body'}>
        <div id={id + '-doc-full'}>
          <div className="wf-zf-toolbar">
            <div className="wf-zf-toolbar-left"><span className="wf-zf-logo">ZF</span><span className="wf-zf-title">zipForm&reg; Plus &middot; 8638 Hollywood Blvd &middot; Form: C.A.R. RLA</span></div>
            <div className="wf-zf-toolbar-right" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className={'wf-zf-status' + (cp.statusDone ? ' done' : '')} id={id + '-status'}>{cp.statusDone ? <>&#10003; Sent for signature</> : <>Draft &mdash; In Progress</>}</span>
              <button type="button" className="zf-doc-close-btn" id={id + '-doc-close-btn'} style={cp.closeShown ? { display: 'inline-flex' } : undefined} onClick={() => g.caNewZfCloseDocFullscreen(id)} title="Close">&times;</button>
            </div>
          </div>
          <div className="zf-doc-workspace"><main className="zf-doc-container"><div className="zf-doc-sheet">
            <div className="zf-doc-header">
              <div className="zf-doc-car-brand"><div className="zf-doc-car-logo"><span className="zf-doc-car-icon">C.A.R.</span><span>CALIFORNIA ASSOCIATION OF REALTORS&reg;</span></div><div className="zf-doc-form-code">FORM RLA (REV. 6/25) &middot; PAGE 1 OF 7</div></div>
              <div className="zf-doc-title-box"><div className="zf-doc-title-main">RESIDENTIAL LISTING AGREEMENT</div><div className="zf-doc-title-sub">(Exclusive Authorization and Right to Sell)</div></div>
              <div className="zf-doc-meta-row"><div><strong>Date Prepared:</strong> October 22, 2025</div><div><strong>Broker:</strong> The Agency &middot; Ben Belack / Emily Cavan</div></div>
            </div>
            {clause(0, '1', 'EXCLUSIVE RIGHT TO SELL', <>
              {F(0, 0, 200)}{' (“Seller”) hereby employs and grants The Agency (“Broker”) the exclusive and irrevocable right to sell or exchange the real property described as '}
              {F(0, 1, 200)}{', situated in '}{F(0, 2, 130)}{' (City), '}{F(0, 3, 120)}{' (County), California, '}{F(0, 4, 80)}{' (Zip Code), Assessor’s Parcel No. '}{F(0, 5, 130)}{' (“Property”).'}
            </>, '<strong>TC Pro-Tip (seller name):</strong> The seller on the RLA must match title exactly. A different spelling here becomes a title problem later.')}
            {clause(1, '2A/2B', 'LISTING PERIOD &amp; PRICE', <>
              {'A(1) Listing Period: Beginning on '}{F(1, 0, 120)}{' Ending at 11:59 P.M. on '}{F(1, 1, 120)}<br />
              {'A(2) Listing Price: '}{F(1, 2, 150)}<br /><br />
              <em>K. Additional Terms: Listing to expire 6 months from the date it is inputted as Active status in the MLS.</em>
            </>, '<strong>TC Pro-Tip (two expiration rules):</strong> A California listing needs a definite end date. When Additional Terms add a second rule, calendar both dates and flag any conflict to the agent once the MLS date is known.')}
            {clause(2, '2C/4', 'COMPENSATION', <>
              {'C(1) Compensation to Seller’s Broker (only Seller’s side): '}{F(2, 0, 70)}{' % of the listing price (purchase price once a buyer signs).'}<br />
              {'C(2) Additional compensation if the buyer is unrepresented: '}{F(2, 1, 70)}{' % of the purchase price.'}<br />
              {'C(3) Continuation of right to compensation: '}{F(2, 2, 70)}{' calendar days after the Listing Period.'}
            </>, '<strong>TC Pro-Tip (seller&rsquo;s side only):</strong> The RLA covers the listing broker&rsquo;s own compensation. Anything the seller agrees to pay a buyer&rsquo;s broker is negotiated later, in the purchase agreement.')}
            {clause(3, '2E/2F', 'MARKETING &amp; REPORTS', <>
              {'MLS: '}{F(3, 0, 230)}<br />
              {'Publication of seller willingness to consider concessions: '}{F(3, 1, 260)}<br />
              {'Investigation reports: '}{F(3, 2, 260)}<br />
              {'Buyer supplemental offer letters: '}{F(3, 3, 230)}
            </>)}
            <div className="zf-doc-section-block" id={id + '-sec-sign'}>
              <div className="zf-clause-head"><span className="zf-clause-num">26</span><span className="zf-clause-title">SIGNATURES</span></div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: '14px', marginTop: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px 16px' }}>
                <div><div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>SELLER:</div><div style={sig}>DocuSign &middot; pending</div><div style={{ fontSize: '10.5px', color: '#64748b', marginTop: '2px' }}>Raymond Philips</div></div>
                <div><div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>BROKER / AGENT:</div><div style={sig}>/s/ Ben Belack</div><div style={{ fontSize: '10.5px', color: '#64748b', marginTop: '2px' }}>The Agency &middot; DRE #01900787</div></div>
              </div>
            </div>
            <div className="zf-doc-actionbar" id={id + '-submit-area'}>
              <button type="button" className="wf-zf-autofill-btn tc-assist" onClick={() => g.caNewZfAutoFill(id)}>&#9889; Auto-fill from Ben&rsquo;s terms</button>
              <button type="button" className="wf-zf-submit-btn" id={id + '-submit-btn'} disabled={cp.submitDisabled} style={cp.submitHidden ? { display: 'none' } : undefined} onClick={() => g.caNewZfSubmit(id)}>Send to Raymond via DocuSign &rarr;</button>
            </div>
            <div id={id + '-progress-wrap'} style={{ display: cp.progress ? 'block' : 'none', marginTop: '16px' }}><div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--v-blue)', marginBottom: '6px' }}>Sending the listing package to Raymond through DocuSign&hellip;</div><div className="wf-zf-docusign-bar"><div className="wf-zf-docusign-fill"></div></div></div>
            <div id={id + '-success-banner'} className="wf-zf-success-banner" style={{ display: cp.success ? 'block' : 'none', marginTop: '16px' }}>&#10003; Listing package sent for signature.</div>
          </div></main></div>
        </div>
      </div>
    </div>
  );
}

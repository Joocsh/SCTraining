/* ══════════════════════════════════════════════════════════
   SkySlope (tc-ca-seller-case.js skyslopeApp): the listing file's
   details, the brokerage compliance checklist (documents dragged in from
   the sidebar's Documents tab), its toast, and their handlers.
   ══════════════════════════════════════════════════════════ */
import { H } from '../../engine.jsx';
import { tcCaseFieldProps, tcCaseFieldValue } from '../actions.js';
import { DOCS, SS_CHECKLIST, SS_SLOT_DOC_MAP, toDate } from './data.js';

const docInfo = (k) => { const d = DOCS[k]; return d ? { id: k, name: d[1], meta: d[2], file: d[0] } : null; };
const requiredSlots = () => SS_CHECKLIST.filter((c) => c.type === 'attach').map((c) => c.key);

export function skyslope(C) {
  const { g, byId, run } = C;
  const ui = (id) => (byId(id) ? C.cur('ss:' + id) : null);
  const isCreated = (id) => { const st = run(); return !!st['ss_created_' + id] || !!C.SS_STATE[id + '_created'] || !!st['ss_submitted_' + id]; };

  /* the sidebar's document card (it follows SS_STATE) */
  g.caNewSsMarkSidebarDocAssigned = () => { C.draw(); };
  g.caNewSsDragStart = (ev, id, docKey, el) => {
    if (ev && ev.dataTransfer) {
      ev.dataTransfer.setData('text/plain', docKey);
      ev.dataTransfer.setData('application/x-doc-key', docKey);
      ev.dataTransfer.effectAllowed = 'copyMove';
    }
    const card = el || document.querySelector('.mh-doc[data-doc="' + docKey + '"]');
    if (card) card.classList.add('is-dragging');
  };
  g.caNewSsDragEnd = () => {
    document.querySelectorAll('.mh-doc').forEach((b) => { b.classList.remove('is-dragging'); });
    document.querySelectorAll('.wf-ss-dropzone').forEach((z) => { z.classList.remove('drag-over'); });
  };
  g.caNewSsDragOver = (ev) => {
    if (ev) {
      ev.preventDefault();
      if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'copy';
    }
  };
  g.caNewSsDragEnter = (ev, id, slot) => {
    if (ev) ev.preventDefault();
    const z = byId(id + '-drop-' + slot);
    if (z) z.classList.add('drag-over');
  };
  g.caNewSsDragLeave = (ev, id, slot) => {
    const z = byId(id + '-drop-' + slot);
    if (z) z.classList.remove('drag-over');
  };
  g.caNewSsDrop = (ev, id, slot) => {
    if (!ev) return;
    ev.preventDefault();
    let docKey = '';
    if (ev.dataTransfer) docKey = ev.dataTransfer.getData('application/x-doc-key') || ev.dataTransfer.getData('text/plain') || '';
    const z = byId(id + '-drop-' + slot);
    if (z) z.classList.remove('drag-over');
    if (docKey) g.caNewSsAssign(id, slot, docKey);
  };
  g.caNewSsAssign = (id, slot, docKey) => {
    const z = byId(id + '-drop-' + slot);
    const correct = SS_SLOT_DOC_MAP[slot];
    /* wrong document: shake and say so without giving the answer away */
    if (!correct || docKey !== correct) {
      g.caNewSsShowErrorAnimation(z, '⚠️ That document doesn\'t belong in this slot. Check which compliance document is needed here.');
      return;
    }
    const info = docInfo(docKey);
    C.SS_STATE[id + '_' + slot] = true;
    C.SS_STATE[id + '_doc_' + slot] = docKey;
    const u = ui(id);
    if (u) {
      if (byId(id + '-badge-' + slot)) u.badge[slot] = 'attached';
      if (byId(id + '-slot-container-' + slot)) u.slot[slot] = { doc: docKey, snap: true, n: (u.slot[slot].n || 0) + 1 };
    }
    C.draw();
    g.caNewSsMarkSidebarDocAssigned(docKey, true);
    g.caNewSsToast('&#10003; Attached: ' + (info ? info.name : docKey) + ' assigned to compliance checklist.', false);
    if (u && byId(id + '-err')) { u.errOn = false; C.draw(); }
  };
  g.caNewSsDetach = (id, slot) => {
    const docKey = C.SS_STATE[id + '_doc_' + slot];
    delete C.SS_STATE[id + '_' + slot];
    delete C.SS_STATE[id + '_doc_' + slot];
    const u = ui(id);
    if (u) {
      if (byId(id + '-badge-' + slot)) u.badge[slot] = 'required';
      if (byId(id + '-slot-container-' + slot)) u.slot[slot] = { doc: null, snap: false, n: (u.slot[slot].n || 0) + 1 };
    }
    C.draw();
    if (docKey) g.caNewSsMarkSidebarDocAssigned(docKey, false);
  };
  g.caNewSsAssignPrompt = (id, slot) => {
    const target = SS_SLOT_DOC_MAP[slot];
    if (target) g.caNewSsAssign(id, slot, target);
  };
  g.caNewSsShowErrorAnimation = (el, msg) => {
    if (el) {
      el.classList.add('wf-ss-shake');
      setTimeout(() => { el.classList.remove('wf-ss-shake'); }, 500);
    }
    g.caNewSsToast(msg, true);
  };
  g.caNewSsToast = (msg, isErr) => {
    const u = byId('hs-ss-toast') ? C.cur('ss:hs-ss') : null;
    if (!u) return;
    u.toast = { err: !!isErr, html: msg, shown: true, n: (u.toast.n || 0) + 1 };
    C.draw();
    if (g._ssToastTimer) clearTimeout(g._ssToastTimer);
    g._ssToastTimer = setTimeout(() => { u.toast.shown = false; C.draw(); }, 4500);
  };
  g.caNewSsValidateField = (id, i) => {
    const app = C.SS_APPS[id];
    if (!app) return false;
    const f = app.fields[i];
    const fid = id + '-f-' + i;
    const el = byId(fid);
    const u = ui(id);
    if (!el || !byId(fid + '-wrap') || !u) return false;
    const w = u.wrap[i];
    const val = el.value.trim();
    run()['ss_val_' + fid] = el.value;
    if (!val) {
      w.valid = false; w.invalid = false; w.hint = 'none';
      C.draw();
      return false;
    }
    const ok = f.validate(val);
    if (ok) { w.invalid = false; w.valid = true; w.hint = 'none'; } else { w.valid = false; w.invalid = true; w.hint = 'block'; }
    C.draw();
    return ok;
  };
  g.caNewSsToggle = (id, key) => {
    const t = byId(id + '-toggle-' + key);
    const u = ui(id);
    if (!t || !byId(id + '-badge-' + key) || !u) return;
    if (key === 'lead') { u.badge[key] = t.checked ? 'lead-on' : 'lead-off'; C.draw(); }
  };
  g.caNewSsAutoFillFields = (id) => {
    const app = C.SS_APPS[id];
    if (!app) return;
    app.fields.forEach((f, i) => {
      const el = byId(id + '-f-' + i);
      if (el) {
        el.value = tcCaseFieldValue(f, f.auto);
        g.caNewSsValidateField(id, i);
      }
    });
    const u = ui(id);
    if (u && byId(id + '-info-err')) { u.infoErrOn = false; C.draw(); }
  };
  g.caNewSsAutoFillChecklist = (id) => {
    requiredSlots().forEach((slot) => { if (!C.SS_STATE[id + '_' + slot]) g.caNewSsAssign(id, slot, slot); });
    const u = ui(id);
    if (u && byId(id + '-err')) { u.errOn = false; C.draw(); }
  };
  g.caNewSsAutoFill = (id) => {
    g.caNewSsAutoFillFields(id);
    g.caNewSsCreateListing(id, true);
    g.caNewSsAutoFillChecklist(id);
  };
  const infoErr = (id, html) => {
    const u = ui(id);
    if (!u || !byId(id + '-info-err')) return;
    u.infoErr = html; u.infoErrOn = true; u.infoErrN = (u.infoErrN || 0) + 1;
    C.draw();
    const el = byId(id + '-info-err');
    if (typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  g.caNewSsSwitchTab = (id, stage) => {
    if (stage === 1 && !isCreated(id)) {
      infoErr(id, '<strong>&#9888; Transaction not created yet:</strong> Complete the details below and click &ldquo;Create Transaction &amp; Open Checklist&rdquo;.');
      return;
    }
    g._caNewSsStage = stage;
    const u = ui(id);
    if (u && byId(id + '-stage-0') && byId(id + '-stage-1')) {
      u.stage = stage;
      if (stage !== 0 && byId(id + '-err')) u.errOn = false;
      C.draw();
    }
  };
  g.caNewSsCreateListing = (id, isSilent) => {
    const app = C.SS_APPS[id];
    if (!app) return false;
    for (let i = 0; i < app.fields.length; i++) {
      if (!g.caNewSsValidateField(id, i)) {
        infoErr(id, '<strong>&#9888; Incomplete details:</strong> Complete every field correctly before creating the transaction.');
        return false;
      }
    }
    let u = ui(id);
    if (u && byId(id + '-info-err')) { u.infoErrOn = false; C.draw(); }
    const finish = () => {
      const st = run();
      st['ss_created_' + id] = true;
      C.SS_STATE[id + '_created'] = true;
      const v = ui(id);
      if (v) {
        if (byId(id + '-title')) v.created = true;
        if (byId(id + '-status') && !st['ss_submitted_' + id]) v.status = 'created';
        if (byId(id + '-tab-1')) v.locked = false;
        if (byId(id + '-create-btn')) { v.createBusy = false; v.createLabel = 'update'; }
        C.draw();
      }
      g.caNewSsSwitchTab(id, 1);
      if (!isSilent) g.caNewSsToast('✓ Listing file created for 8638 Hollywood Blvd. Opening the compliance checklist...', false);
    };
    if (isSilent || C.SS_STATE[id + '_created']) {
      finish();
    } else {
      u = ui(id);
      if (u && byId(id + '-create-btn')) { u.createBusy = true; C.draw(); }
      g.caNewSsToast('⏳ Creating the SkySlope transaction...', false);
      setTimeout(finish, 1200);
    }
    return true;
  };
  g.caNewSsSubmit = (id) => {
    const app = C.SS_APPS[id];
    if (!app) return;
    for (let i = 0; i < app.fields.length; i++) {
      if (!g.caNewSsValidateField(id, i)) {
        g.caNewSsSwitchTab(id, 0);
        infoErr(id, '<strong>&#9888; Incomplete details:</strong> Complete every field correctly.');
        return;
      }
    }
    const missing = [];
    requiredSlots().forEach((slot) => {
      if (!C.SS_STATE[id + '_' + slot]) {
        const item = SS_CHECKLIST.find((c) => c.key === slot);
        missing.push(item ? item.title : slot.toUpperCase());
      }
    });
    const u = ui(id);
    if (missing.length > 0) {
      if (u && byId(id + '-err')) {
        u.err = '<strong>&#9888; Missing Documents (' + missing.length + '):</strong> The following documents must be attached from the sidebar Documents panel before submitting:<br>' +
          missing.map((d) => '&bull; ' + d).join('<br>');
        u.errOn = true; u.errN = (u.errN || 0) + 1;
        C.draw();
        const el = byId(id + '-err');
        if (typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      return;
    }
    const st = run();
    requiredSlots().forEach((slot) => { st['ss_checklist_' + slot] = 'attached'; });
    st['ss_submitted_' + id] = true;
    if (u) {
      if (byId(id + '-err')) u.errOn = false;
      if (byId(id + '-status')) u.status = 'submitted';
      if (byId(id + '-submit-btn')) u.submitHidden = true;
      if (byId(id + '-success-banner')) u.success = true;
      C.draw();
    }
    if (!st['ss_graded_' + id]) { st['ss_graded_' + id] = 1; C.record(true); }
    if (typeof g.caNewRefresh === 'function') g.caNewRefresh();
  };

  /* skyslopeApp(id, listingFields, checklistItems) */
  C.skyslopeApp = (id, fields, checklist) => {
    C.SS_APPS[id] = { fields, checklist };
    const u = C.u('ss:' + id, () => {
      const st = run();
      const submitted = !!st['ss_submitted_' + id];
      const created = !!st['ss_created_' + id] || !!C.SS_STATE[id + '_created'] || submitted;
      const stage = g._caNewSsStage !== undefined && g._caNewSsStage !== null ? g._caNewSsStage : (created ? 1 : 0);
      const badge = {}, slot = {};
      checklist.forEach((item) => {
        if (item.type === 'attach') badge[item.key] = C.SS_STATE[id + '_' + item.key] ? 'attached' : 'required';
        if (item.type === 'toggle') badge[item.key] = 'applicable';
        const doc = C.SS_STATE[id + '_' + item.key] ? C.SS_STATE[id + '_doc_' + item.key] : null;
        slot[item.key] = { doc: doc && docInfo(doc) ? doc : null, snap: false, n: 0 };
      });
      return {
        submitted, created, stage, locked: !created, status: submitted ? 'submitted' : (created ? 'created' : 'incomplete'),
        vals: fields.map((f, i) => tcCaseFieldValue(f, f.kind === 'date' ? toDate(st['ss_val_' + id + '-f-' + i]) : st['ss_val_' + id + '-f-' + i])),
        wrap: fields.map(() => ({ valid: false, invalid: false, hint: undefined })),
        infoErr: '', infoErrOn: false, createBusy: false, createLabel: created ? 'update' : 'create',
        badge, slot, err: '', errOn: false, submitHidden: submitted, success: submitted,
        toast: { err: false, html: '', shown: false, n: 0 }
      };
    });
    const statusHtml = u.status === 'submitted' ? '&#10003; Submitted for Review' : (u.status === 'created' ? '&#128193; File Created' : '&#9888; Incomplete');
    const statusCls = u.status === 'submitted' ? ' done' : (u.status === 'created' ? ' active' : '');
    const zone = (item) => (
      <div className="wf-ss-dropzone" id={id + '-drop-' + item.key} data-slot={item.key}
        onDragOver={(e) => g.caNewSsDragOver(e.nativeEvent)} onDragEnter={(e) => g.caNewSsDragEnter(e.nativeEvent, id, item.key)}
        onDragLeave={(e) => g.caNewSsDragLeave(e.nativeEvent, id, item.key)} onDrop={(e) => g.caNewSsDrop(e.nativeEvent, id, item.key)}>
        <div className="wf-ss-drop-prompt">
          <div className="wf-ss-drop-prompt-left">
            <span className="wf-ss-drop-icon">&#128229;</span>
            <span>Drag <strong>{item.title}</strong> from sidebar Documents</span>
          </div>
          <button type="button" className="wf-ss-link-btn" onClick={() => g.caNewSsAssignPrompt(id, item.key)}>or click to assign</button>
        </div>
      </div>
    );
    const attached = (key, sl) => {
      const info = docInfo(sl.doc);
      return (
        <div className={'wf-ss-dropzone has-file' + (sl.snap ? ' wf-ss-snap' : '')} id={id + '-drop-' + key}>
          <div className="wf-ss-drop-attached">
            <div className="wf-ss-attached-info">
              <span className="wf-ss-attached-icon">&#128196;</span>
              <div>
                <div className="wf-ss-attached-title">{info ? info.name : sl.doc}</div>
                <div className="wf-ss-attached-meta">{info ? info.meta : ''}</div>
              </div>
            </div>
            <button type="button" className="wf-ss-detach-btn" onClick={() => g.caNewSsDetach(id, key)} title="Remove document">&times;</button>
          </div>
        </div>
      );
    };
    const badgeOf = (item) => {
      const b = u.badge[item.key];
      if (item.type === 'attach') return <span className={'wf-ss-pill ' + b} id={id + '-badge-' + item.key}>{b === 'attached' ? <>&#10003; Attached</> : 'Required'}</span>;
      if (item.type === 'pending') return <span className="wf-ss-pill pending">Required &mdash; Pending</span>;
      if (item.type === 'toggle') {
        return b === 'lead-on'
          ? <span className="wf-ss-pill required" id={id + '-badge-' + item.key}>Required (Pre-1978)</span>
          : <span className="wf-ss-pill applicable" id={id + '-badge-' + item.key}>If Applicable</span>;
      }
      return null;
    };
    const t = u.toast;
    return (
      <div className="wf-ss-app" id={id}>
        <div className="wf-ss-toolbar">
          <div className="wf-ss-toolbar-left">
            <span className="wf-ss-logo">SS</span>
            <span className="wf-ss-title" id={id + '-title'}>{u.created ? 'SkySlope · Listing File: 8638 Hollywood Blvd' : 'SkySlope · Create Listing File: 8638 Hollywood Blvd'}</span>
          </div>
          <div className="wf-ss-toolbar-right">
            <span className={'wf-ss-status' + statusCls} id={id + '-status'} dangerouslySetInnerHTML={H(statusHtml)} />
          </div>
        </div>
        <div className="wf-ss-tabs" id={id + '-tabs'}>
          <button type="button" className={'wf-ss-tab' + (u.stage === 0 ? ' active' : '')} id={id + '-tab-0'} onClick={() => g.caNewSsSwitchTab(id, 0)}>
            <span className="wf-ss-tab-num">1</span>
            <span>Transaction Details</span>
          </button>
          <button type="button" className={'wf-ss-tab' + (u.stage === 1 ? ' active' : '') + (u.locked ? ' locked' : '')} id={id + '-tab-1'} onClick={() => g.caNewSsSwitchTab(id, 1)} title={u.locked ? 'Create the transaction first to unlock the checklist' : undefined}>
            <span className="wf-ss-tab-num">2</span>
            <span>Brokerage Compliance Checklist</span>
          </button>
        </div>
        <div className="wf-ss-body">
          <div className="wf-ss-stage" id={id + '-stage-0'} style={{ display: u.stage === 0 ? 'block' : 'none' }}>
            <div className="wf-ss-part">
              <div className="wf-ss-part-title">1. Transaction Details</div>
              <p className="wf-ss-checklist-sub">Enter the signed listing details to open the listing file in SkySlope.</p>
              <div className="wf-ss-fields-grid">
                {fields.map((f, i) => {
                  const fid = id + '-f-' + i, w = u.wrap[i];
                  const validate = () => g.caNewSsValidateField(id, i);
                  return (
                    <div key={i} className="wf-zf-field">
                      <label htmlFor={fid}>{f.label}</label>
                      <div className={'wf-zf-input-wrap' + (w.valid ? ' is-valid' : '') + (w.invalid ? ' is-invalid' : '')} id={fid + '-wrap'}>
                        <input {...tcCaseFieldProps(f)} data-tc-store="ss_val_" id={fid} defaultValue={u.vals[i]} placeholder={f.ph || ''} ref={(el) => { if (el) el.onchange = validate; }} onBlur={validate} />
                        <span className="wf-zf-icon">&#10003;</span>
                      </div>
                      <div className="wf-zf-hint" id={fid + '-hint'} style={w.hint ? { display: w.hint } : undefined}>{f.hint}</div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div id={id + '-info-err'} className="wf-slide-err" style={{ display: u.infoErrOn ? 'block' : 'none', marginTop: '16px' }} key={'ie' + (u.infoErrN || 0)} dangerouslySetInnerHTML={H(u.infoErr)} />
            <div className="wf-ss-submit-area" style={{ marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <button type="button" className="wf-ss-autofill-btn tc-assist" onClick={() => g.caNewSsAutoFillFields(id)}>&#9889; Auto-fill Details</button>
              <button type="button" className="wf-nav-btn primary" id={id + '-create-btn'} disabled={u.createBusy} onClick={() => g.caNewSsCreateListing(id)}>
                {u.createBusy ? <><span className="wf-ss-uploading-dot"></span> Creating Transaction...</> : (u.createLabel === 'update' ? <>Update &amp; Open Checklist &rarr;</> : <>Create Transaction &amp; Open Checklist &rarr;</>)}
              </button>
            </div>
          </div>
          <div className="wf-ss-stage" id={id + '-stage-1'} style={{ display: u.stage === 1 ? 'block' : 'none' }}>
            <div className="wf-ss-part">
              <div className="wf-ss-part-title">2. Brokerage Compliance Checklist &mdash; The Agency</div>
              <p className="wf-ss-checklist-sub">Drag each signed document from the sidebar <strong>Documents</strong> panel into its checklist slot. Rows marked Pending are uploaded later in the file.</p>
              <div className="wf-ss-checklist-table">
                {checklist.map((item) => {
                  const sl = u.slot[item.key];
                  return (
                    <div key={item.key} className={'wf-ss-row' + (item.type === 'pending' ? ' pending' : '')} id={id + '-row-' + item.key} data-slot={item.key}>
                      <div style={{ width: '100%' }}>
                        <div className="wf-ss-row-main">
                          <div className="wf-ss-doc-name">{item.title}</div>
                          <div className="wf-ss-doc-status">{badgeOf(item)}</div>
                          {item.type === 'toggle' ? (
                            <div className="wf-ss-doc-action">
                              <label className="wf-toggle-switch">
                                <input type="checkbox" id={id + '-toggle-' + item.key} onChange={() => g.caNewSsToggle(id, item.key)} />
                                <span className="wf-toggle-slider"></span>
                              </label>
                            </div>
                          ) : null}
                          {item.type === 'pending' ? <div className="wf-ss-doc-action"><span className="wf-ss-pending-note">{item.pendingText || 'Pending'}</span></div> : null}
                        </div>
                        {item.type === 'attach' ? (
                          <div id={id + '-slot-container-' + item.key} style={{ marginTop: '6px' }} key={'s' + sl.n}>
                            {sl.doc ? attached(item.key, sl) : zone(item)}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div id={id + '-err'} className="wf-slide-err" style={{ display: u.errOn ? 'block' : 'none', marginTop: '16px' }} key={'er' + (u.errN || 0)} dangerouslySetInnerHTML={H(u.err)} />
            <div className="wf-ss-submit-area" style={{ marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button type="button" className="wf-deck-prev wf-ss-prev-btn" onClick={() => g.caNewSsSwitchTab(id, 0)}>&larr; Review Details</button>
                <button type="button" className="wf-ss-autofill-btn tc-assist" onClick={() => g.caNewSsAutoFillChecklist(id)}>&#9889; Auto-fill Checklist</button>
              </div>
              <button type="button" className="wf-nav-btn primary" id={id + '-submit-btn'} disabled={u.submitted ? true : undefined} style={u.submitHidden ? { display: 'none' } : undefined} onClick={() => g.caNewSsSubmit(id)}>Submit File for Compliance Review &rarr;</button>
            </div>
            <div id={id + '-success-banner'} className="wf-ss-success-banner" style={{ display: u.success ? 'block' : 'none', marginTop: '16px' }}>
              &#10003; File submitted to The Agency compliance. Pending items are uploaded as the transaction moves forward.
            </div>
          </div>
          <div id={id + '-toast'} className={'wf-ss-toast' + (t.err ? ' wf-ss-shake' : '')} key={'t' + t.n}
            style={{ display: t.shown ? 'flex' : 'none', borderLeftColor: t.n ? (t.err ? '#ef4444' : '#4ade80') : undefined }}>
            {t.n ? <><span className="wf-ss-toast-icon" dangerouslySetInnerHTML={H(t.err ? '&#9888;' : '&#9993;')} /><div className="wf-ss-toast-text" dangerouslySetInnerHTML={H(t.html)} /></> : null}
          </div>
        </div>
      </div>
    );
  };
}

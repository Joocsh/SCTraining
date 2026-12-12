/* ══════════════════════════════════════════════════════════
   California buyer case: the apps inside the steps (assets/js/tc-ca-new-case.js):
   zipForm (launch pad, the RPA in its full-screen modal, sent through
   DocuSign), SkySlope (transaction details, the compliance checklist the
   sidebar documents are dragged into) and the county parcel search.
   Their state on screen is a view model on the step's node (B.zf, B.ss).
   ══════════════════════════════════════════════════════════ */
import { DOCS, ZF_LAUNCHPAD, ZF_SECTIONS, SS_FIELDS, SS_CHECKLIST, SS_SLOT_DOC_MAP, APN_PARCELS } from './data.js';
import { tcCaseFieldValue } from '../actions.js';

export function appsPart(X) {
  const { E, A } = X;
  const byId = (id) => document.getElementById(id);
  const draw = () => E.draw();
  const scr = () => X.screen;

  /* ── the validators of the RPA and SkySlope fields ── */
  const zfNum = (v) => parseFloat(String(v || '').replace(/[^0-9.]/g, ''));
  const zfMoney = (n) => (v) => Math.abs(zfNum(v) - n) < 0.5;
  const zfDays = (n) => (v) => zfNum(v) === n;
  const lc = (v) => (v || '').toLowerCase();
  const ZF_VALID = {
    buyer1: (v) => lc(v).indexOf('nilanthi') > -1 && lc(v).indexOf('mahaarachchi') > -1,
    buyer2: (v) => lc(v).indexOf('senaka') > -1 && lc(v).indexOf('mahaarachchi') > -1,
    address: (v) => /1634\s+benedict/i.test(v || ''),
    city: (v) => lc(v).indexOf('beverly hills') > -1 || lc(v).indexOf('los angeles') > -1,
    county: (v) => /los angeles/i.test(v || ''),
    zip: (v) => String(v || '').replace(/\D/g, '') === '90210',
    apn: (v) => String(v || '').replace(/\D/g, '') === '4356007010',
    price: zfMoney(3695000),
    deposit: zfMoney(110850),
    loan: zfMoney(2956000),
    rate: (v) => zfNum(v) === 7,
    coe: zfDays(30),
    expires: (v) => X.toDate(v) === '2026-02-02',
    c_loan: zfDays(21),
    c_appr: zfDays(14),
    c_inv: zfDays(12),
    c_docs: zfDays(7),
    c_prelim: zfDays(7),
    comp: (v) => zfNum(v) === 2.5,
    escrow_holder: (v) => v === 'seller',
    warranty: (v) => v === 'waived',
    nhd: (v) => v === 'seller'
  };
  const SS_VALID = {
    ss_address: (v) => /1634\s+benedict/i.test(v || ''),
    ss_apn: (v) => String(v || '').replace(/\D/g, '') === '4356007010',
    ss_price: (v) => Math.abs(X.toMoney(v) - 3695000) < 0.5,
    ss_accept: (v) => X.toDate(v) === '2026-02-02',
    ss_coe: (v) => X.toDate(v) === '2026-03-04',
    ss_escrow: (v) => lc(v).indexOf('2064') > -1 && lc(v).indexOf('next door') > -1,
    ss_side: (v) => /buyer/i.test(v || '')
  };
  X.ZF_SECTIONS = ZF_SECTIONS.map((s) => ({ title: s.title, fields: s.fields.map((f) => ({ ...f, validate: ZF_VALID[f.id] })) }));
  X.SS_FIELDS = SS_FIELDS.map((f) => ({ ...f, validate: SS_VALID[f.id] }));

  /* ══════════ zipForm ══════════ */
  X.ZF_APPS = {};
  /* the full-screen RPA moves to <body> the first time it opens after a render; the copy in the step stays until then */
  X.zfDoc = { B: null, gen: 0 };
  X.zfMoved = (S) => !!S && X.zfDoc.B === S;
  X.zfNode = (id, onSubmit) => {
    X.ZF_APPS[id] = { sections: X.ZF_SECTIONS, onSubmit };
    const st = X.run();
    const submitted = !!st['zf_submitted_' + id];
    const lpDone = !!st['zf_lp_' + id];
    const vals = {}, wrap = {};
    X.ZF_SECTIONS.forEach((sec, s) => sec.fields.forEach((f, i) => {
      const fid = id + '-' + s + '-' + i;
      const val = tcCaseFieldValue(f, f.kind === 'date' ? X.toDate(st['zf_val_' + fid]) : st['zf_val_' + fid]);
      vals[fid] = val;
      wrap[fid] = val && f.validate(val) ? ' is-valid' : '';
    }));
    const ff = {};
    return { t: 'zf', id, lp: ZF_LAUNCHPAD.map((it, i) => !!st['zf_lp_sel_' + id + '_' + i]), vals, ffVals: ff,
      ui: { lpDone, lpErr: null, formShown: lpDone, formEnter: false, submitted, statusDone: submitted, submitHidden: submitted,
        submitDisabled: true, progress: false, success: submitted, docOpen: false, closeInline: false, modal: false, tab: 'template',
        wrap, hint: {}, flash: {} } };
  };
  const zfOf = (id) => {
    const S = scr();
    /* the copy getElementById finds: the one in the step unless it was moved to <body> */
    if (S && S.zf && S.zf.id === id && !X.zfMoved(S) && byId(id)) return S.zf;
    return X.zfDoc.B ? X.zfDoc.B.zf : (S && S.zf) || null;
  };
  X.caNewZfLpAutoFill = (id) => {
    ZF_LAUNCHPAD.forEach((item, i) => {
      const cb = byId(id + '-lp-cb-' + i);
      if (cb) cb.checked = item.ok;
    });
  };
  X.caNewZfLpChange = (id) => {
    const Z = scr() && scr().zf;
    if (Z && Z.id === id && Z.ui.lpErr) { Z.ui.lpErr.shown = false; draw(); }
  };
  X.caNewZfLpSubmit = (id) => {
    const Z = scr() && scr().zf;
    const wrongPicks = [];
    ZF_LAUNCHPAD.forEach((item, i) => {
      const cb = byId(id + '-lp-cb-' + i);
      const isChecked = cb && cb.checked;
      X.run()['zf_lp_sel_' + id + '_' + i] = isChecked;
      if (isChecked && !item.ok) wrongPicks.push(item.label);
      if (!isChecked && item.ok) wrongPicks.push(item.label + ' (missing)');
    });
    if (wrongPicks.length > 0) {
      if (Z) {
        Z.ui.lpErr = { shown: true, html: '<strong>&#9888; Not quite:</strong> ' + wrongPicks.length + ' selection' + (wrongPicks.length === 1 ? ' is' : 's are') + ' off. ' +
          'Think about which forms a buyer signs with an offer on a trust-owned home, and which ones belong to the seller or come later.' };
        draw();
        const errEl = byId(id + '-lp-err');
        if (errEl) errEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      return;
    }
    X.run()['zf_lp_' + id] = true;
    if (Z) { Z.ui.lpDone = true; Z.ui.formShown = true; Z.ui.formEnter = true; draw(); }
  };

  /* the template modal is never opened in this case (the RPA opens directly) */
  X.caNewZfOpenModal = () => {};
  X.caNewZfCloseModal = (id) => {
    const Z = zfOf(id);
    if (Z) Z.ui.modal = false;
    document.body.style.overflow = '';
    draw();
  };
  X.caNewZfSwitchModalTab = (id, tab) => {
    const Z = zfOf(id);
    if (!Z) return;
    Z.ui.tab = tab === 'template' ? 'template' : 'fastfill';
    draw();
  };
  X.caNewZfApplyFromModal = () => {};

  X.caNewZfOpenDocFullscreen = (id, autoFill) => {
    const S = scr();
    if (S && S.zf && S.zf.id === id && !X.zfMoved(S) && byId(id + '-doc-modal')) {
      X.zfDoc.B = S;
      X.zfDoc.gen++;
      A.layerMove('zfo:' + id + '-doc-modal', X.DESC);
    } else if (!X.zfDoc.B) return;
    const Z = X.zfDoc.B.zf;
    draw();
    if (autoFill) X.caNewZfAutoFill(id);
    Z.ui.closeInline = true;
    Z.ui.docOpen = true;
    document.body.style.overflow = 'hidden';
    draw();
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
    if (document.activeElement && typeof document.activeElement.blur === 'function') document.activeElement.blur();
  };
  X.caNewZfCloseDocFullscreen = (id) => {
    const Z = zfOf(id);
    if (!Z || !byId(id + '-doc-modal')) return;
    Z.ui.docOpen = false;
    document.body.style.overflow = '';
    draw();
  };
  X.caNewZfAutoFill = (id) => {
    const app = X.ZF_APPS[id];
    const Z = zfOf(id);
    if (!app) return;
    app.sections.forEach((sec, secIdx) => {
      sec.fields.forEach((f, fIdx) => {
        const fid = id + '-' + secIdx + '-' + fIdx;
        const el = byId(fid);
        if (el) {
          if (!el.value || el.value.trim() === '') el.value = tcCaseFieldValue(f, f.auto);
          X.caNewZfValidateField(id, secIdx, fIdx);
        }
        if (Z && byId(fid + '-wrap')) {
          Z.ui.flash[fid] = true;
          setTimeout(() => { Z.ui.flash[fid] = false; draw(); }, 1400);
        }
      });
    });
    if (Z) Z.ui.modal = false;
    draw();
  };
  X.caNewZfValidateField = (id, secIdx, fIdx) => {
    const app = X.ZF_APPS[id];
    if (!app) return false;
    const Z = zfOf(id);
    const f = app.sections[secIdx].fields[fIdx];
    const fid = id + '-' + secIdx + '-' + fIdx;
    const el = byId(fid);
    if (!el || !byId(fid + '-wrap') || !Z) return false;
    const val = el.value.trim();
    X.run()['zf_val_' + fid] = el.value;
    if (!val) {
      Z.ui.wrap[fid] = '';
      if (byId(fid + '-hint')) Z.ui.hint[fid] = 'none';
      updateCounters(Z);
      draw();
      return false;
    }
    const ok = f.validate(val);
    Z.ui.wrap[fid] = ok ? ' is-valid' : ' is-invalid';
    if (byId(fid + '-hint')) Z.ui.hint[fid] = ok ? 'none' : 'block';
    updateCounters(Z);
    draw();
    return ok;
  };
  const updateCounters = (Z) => {
    let total = 0, valid = 0;
    X.ZF_SECTIONS.forEach((sec, s) => sec.fields.forEach((f, i) => {
      total++;
      if (Z.ui.wrap[Z.id + '-' + s + '-' + i] === ' is-valid') valid++;
    }));
    Z.ui.submitDisabled = valid < total;
  };
  X.caNewZfUpdateCounters = (id) => { const Z = zfOf(id); if (Z) { updateCounters(Z); draw(); } };
  X.caNewZfSubmit = (id) => {
    const Z = zfOf(id);
    if (Z) { Z.ui.submitDisabled = true; Z.ui.progress = true; draw(); }
    setTimeout(() => {
      if (Z) { Z.ui.progress = false; Z.ui.success = true; Z.ui.submitHidden = true; Z.ui.statusDone = true; }
      const st = X.run();
      if (!st['zf_graded_' + id]) { st['zf_graded_' + id] = 1; X.record(true); }
      st['zf_submitted_' + id] = true;
      st['zf_applied_' + id] = true;
      X.caNewZfCloseDocFullscreen(id);
      const S = scr();
      if (S && S.zf && S.zf.id === id && byId(id + '-apply-card')) S.zf.ui.submitted = true;
      draw();
      const app = X.ZF_APPS[id];
      if (app && typeof app.onSubmit === 'function') app.onSubmit();
      X.caNewRefresh();
    }, 1500);
  };

  /* ══════════ SkySlope ══════════ */
  X.SS_STATE = {};
  E.g.SS_STATE = E.g.caNewSsState = X.SS_STATE;
  X.SS_APPS = {};
  const requiredSlots = () => SS_CHECKLIST.filter((c) => c.type === 'attach').map((c) => c.key);
  X.ssDocInfo = (docKey) => { const d = DOCS[docKey]; return d ? { id: docKey, name: d[1], meta: d[2], file: d[0] } : null; };
  const isCreated = (id) => { const st = X.run(); return !!st['ss_created_' + id] || !!X.SS_STATE[id + '_created'] || !!st['ss_submitted_' + id]; };
  X.ssNode = (id) => {
    X.SS_APPS[id] = { fields: X.SS_FIELDS, checklist: SS_CHECKLIST };
    const st = X.run();
    const submitted = !!st['ss_submitted_' + id];
    const created = !!st['ss_created_' + id] || !!X.SS_STATE[id + '_created'] || submitted;
    const stage = (E.g._caNewSsStage !== undefined && E.g._caNewSsStage !== null) ? E.g._caNewSsStage : (created ? 1 : 0);
    const vals = X.SS_FIELDS.map((f, i) => {
      const fid = id + '-f-' + i;
      return tcCaseFieldValue(f, f.kind === 'date' ? X.toDate(st['ss_val_' + fid]) : st['ss_val_' + fid]);
    });
    const slots = {};
    SS_CHECKLIST.forEach((it) => {
      if (it.type !== 'attach') return;
      slots[it.key] = { attached: !!X.SS_STATE[id + '_' + it.key], doc: X.SS_STATE[id + '_doc_' + it.key] || null, snap: false, shake: false, over: false, v: 0 };
    });
    return { t: 'ss', id, vals,
      ui: { created, titleCreated: created, statusCreated: created, submitted, stage, tabLocked: !created, createLabel: created ? 1 : 0, creating: false,
        wrap: {}, hint: {}, infoErr: null, err: null, submitHidden: submitted, submitDisabled: submitted, success: submitted, slots,
        toast: null } };
  };
  const ssOf = (id) => { const S = scr(); return S && S.ss && S.ss.id === id ? S.ss : null; };
  X.ssClearDragOver = () => {
    const S = ssOf('bc-ss');
    if (S) Object.keys(S.ui.slots).forEach((k) => { S.ui.slots[k].over = false; });
  };
  X.caNewSsDragOver = (ev) => {
    if (ev) { ev.preventDefault(); if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'copy'; }
  };
  X.caNewSsDragEnter = (ev, id, slotKey) => {
    if (ev) ev.preventDefault();
    const S = ssOf(id);
    if (S && S.ui.slots[slotKey]) { S.ui.slots[slotKey].over = true; draw(); }
  };
  X.caNewSsDragLeave = (ev, id, slotKey) => {
    const S = ssOf(id);
    if (S && S.ui.slots[slotKey]) { S.ui.slots[slotKey].over = false; draw(); }
  };
  X.caNewSsDrop = (ev, id, slotKey) => {
    if (!ev) return;
    ev.preventDefault();
    let docKey = '';
    if (ev.dataTransfer) docKey = ev.dataTransfer.getData('application/x-doc-key') || ev.dataTransfer.getData('text/plain') || '';
    const S = ssOf(id);
    if (S && S.ui.slots[slotKey]) { S.ui.slots[slotKey].over = false; draw(); }
    if (docKey) X.caNewSsAssign(id, slotKey, docKey);
  };
  X.caNewSsAssign = (id, slotKey, docKey) => {
    const S = ssOf(id);
    const correct = SS_SLOT_DOC_MAP[slotKey];
    if (!correct || docKey !== correct) {
      if (S && S.ui.slots[slotKey] && byId(id + '-drop-' + slotKey)) {
        const sl = S.ui.slots[slotKey];
        sl.shake = true;
        setTimeout(() => { sl.shake = false; draw(); }, 500);
      }
      X.caNewSsToast("⚠️ That document doesn't belong in this slot. Check which compliance document is needed here.", true);
      return;
    }
    const info = X.ssDocInfo(docKey);
    X.SS_STATE[id + '_' + slotKey] = true;
    X.SS_STATE[id + '_doc_' + slotKey] = docKey;
    if (S && S.ui.slots[slotKey]) {
      const sl = S.ui.slots[slotKey];
      sl.attached = true; sl.doc = docKey; sl.snap = true; sl.shake = false; sl.over = false; sl.v++;
    }
    X.caNewSsMarkSidebarDocAssigned(docKey, true);
    X.caNewSsToast('&#10003; Attached: ' + (info ? info.name : docKey) + ' assigned to compliance checklist.', false);
    if (S && S.ui.err) S.ui.err.shown = false;
    draw();
  };
  X.caNewSsDetach = (id, slotKey) => {
    const S = ssOf(id);
    const docKey = X.SS_STATE[id + '_doc_' + slotKey];
    delete X.SS_STATE[id + '_' + slotKey];
    delete X.SS_STATE[id + '_doc_' + slotKey];
    if (S && S.ui.slots[slotKey]) {
      const sl = S.ui.slots[slotKey];
      sl.attached = false; sl.doc = null; sl.snap = false; sl.shake = false; sl.over = false; sl.v++;
    }
    if (docKey) X.caNewSsMarkSidebarDocAssigned(docKey, false);
    draw();
  };
  X.caNewSsAssignPrompt = (id, slotKey) => {
    const target = SS_SLOT_DOC_MAP[slotKey];
    if (target) X.caNewSsAssign(id, slotKey, target);
  };
  X.caNewSsToast = (msg, isErr) => {
    const S = ssOf('bc-ss');
    if (!S || !byId('bc-ss-toast')) return;
    S.ui.toast = { err: !!isErr, html: msg, shown: true, n: ((S.ui.toast && S.ui.toast.n) || 0) + 1 };
    draw();
    if (E.g._ssToastTimer) clearTimeout(E.g._ssToastTimer);
    E.g._ssToastTimer = setTimeout(() => { if (S.ui.toast) { S.ui.toast.shown = false; draw(); } }, 4500);
  };
  X.caNewSsValidateField = (id, fIdx) => {
    const app = X.SS_APPS[id];
    const S = ssOf(id);
    if (!app) return false;
    const f = app.fields[fIdx];
    const fid = id + '-f-' + fIdx;
    const el = byId(fid);
    if (!el || !byId(fid + '-wrap') || !S) return false;
    const val = el.value.trim();
    X.run()['ss_val_' + fid] = el.value;
    if (!val) {
      S.ui.wrap[fIdx] = '';
      S.ui.hint[fIdx] = 'none';
      draw();
      return false;
    }
    const ok = f.validate(val);
    S.ui.wrap[fIdx] = ok ? ' is-valid' : ' is-invalid';
    S.ui.hint[fIdx] = ok ? 'none' : 'block';
    draw();
    return ok;
  };
  X.caNewSsAutoFillFields = (id) => {
    const app = X.SS_APPS[id];
    if (!app) return;
    app.fields.forEach((f, i) => {
      const el = byId(id + '-f-' + i);
      if (el) { el.value = tcCaseFieldValue(f, f.auto); X.caNewSsValidateField(id, i); }
    });
    const S = ssOf(id);
    if (S && S.ui.infoErr) { S.ui.infoErr.shown = false; draw(); }
  };
  X.caNewSsAutoFillChecklist = (id) => {
    requiredSlots().forEach((slot) => { if (!X.SS_STATE[id + '_' + slot]) X.caNewSsAssign(id, slot, slot); });
    const S = ssOf(id);
    if (S && S.ui.err) { S.ui.err.shown = false; draw(); }
  };
  const showErr = (S, which, html) => {
    S.ui[which] = { shown: true, html };
    draw();
    const el = byId(S.id + (which === 'infoErr' ? '-info-err' : '-err'));
    if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  X.caNewSsSwitchTab = (id, stageIdx) => {
    const S = ssOf(id);
    if (stageIdx === 1 && !isCreated(id)) {
      if (S) showErr(S, 'infoErr', '<strong>&#9888; Transaction not created yet:</strong> Complete the details below and click &ldquo;Create Transaction &amp; Open Checklist&rdquo;.');
      return;
    }
    E.g._caNewSsStage = stageIdx;
    if (!S) return;
    S.ui.stage = stageIdx;
    if (stageIdx === 1 && S.ui.err) S.ui.err.shown = false;
    draw();
  };
  X.caNewSsCreateListing = (id, isSilent) => {
    const app = X.SS_APPS[id];
    const S = ssOf(id);
    if (!app) return false;
    for (let i = 0; i < app.fields.length; i++) {
      if (!X.caNewSsValidateField(id, i)) {
        if (S) showErr(S, 'infoErr', '<strong>&#9888; Incomplete details:</strong> Complete every field correctly before creating the transaction.');
        return false;
      }
    }
    if (S && S.ui.infoErr) S.ui.infoErr.shown = false;
    const finish = () => {
      const st = X.run();
      st['ss_created_' + id] = true;
      X.SS_STATE[id + '_created'] = true;
      if (S) {
        S.ui.titleCreated = true;
        if (!st['ss_submitted_' + id]) S.ui.statusCreated = true;
        S.ui.tabLocked = false;
        S.ui.creating = false;
        S.ui.createLabel = 1;
      }
      draw();
      X.caNewSsSwitchTab(id, 1);
      if (!isSilent) X.caNewSsToast('✓ Transaction created for 1634 Benedict Canyon Dr. Opening the compliance checklist...', false);
    };
    if (isSilent || X.SS_STATE[id + '_created']) finish();
    else {
      if (S) { S.ui.creating = true; draw(); }
      X.caNewSsToast('⏳ Creating the SkySlope transaction...', false);
      setTimeout(finish, 1200);
    }
    return true;
  };
  X.caNewSsSubmit = (id) => {
    const app = X.SS_APPS[id];
    const S = ssOf(id);
    if (!app) return;
    for (let i = 0; i < app.fields.length; i++) {
      if (!X.caNewSsValidateField(id, i)) {
        X.caNewSsSwitchTab(id, 0);
        if (S) showErr(S, 'infoErr', '<strong>&#9888; Incomplete details:</strong> Complete every field correctly.');
        return;
      }
    }
    const missing = [];
    requiredSlots().forEach((slot) => {
      if (!X.SS_STATE[id + '_' + slot]) {
        const item = SS_CHECKLIST.find((c) => c.key === slot);
        missing.push(item ? item.title : slot.toUpperCase());
      }
    });
    if (missing.length > 0) {
      if (S) showErr(S, 'err', '<strong>&#9888; Missing Documents (' + missing.length + '):</strong> The following documents must be attached from the sidebar Documents panel before submitting:<br>' +
        missing.map((d) => '&bull; ' + d).join('<br>'));
      return;
    }
    if (S && S.ui.err) S.ui.err.shown = false;
    const st = X.run();
    requiredSlots().forEach((slot) => { st['ss_checklist_' + slot] = 'attached'; });
    st['ss_submitted_' + id] = true;
    if (S) { S.ui.submitted = true; S.ui.submitHidden = true; S.ui.success = true; }
    draw();
    if (!st['ss_graded_' + id]) { st['ss_graded_' + id] = 1; X.record(true); }
    X.caNewRefresh();
  };

  /* ══════════ Los Angeles County assessor parcel search ══════════ */
  X.apnPicked = () => { const i = X.run()['apn_sel']; return i === undefined ? null : APN_PARCELS[i] || null; };
  X.apnResults = () => {
    const q = String(X.run()['apn_q'] || '').trim();
    if (!q) return { k: 'empty' };
    if (q.toLowerCase().indexOf('benedict') === -1) return { k: 'none', q };
    return { k: 'list', q, sel: X.run()['apn_sel'], picked: X.apnPicked() };
  };
  X.caNewApnSearch = () => {
    const inp = byId('bc-apn-q');
    X.run()['apn_q'] = inp ? inp.value : '';
    const S = scr();
    if (S && S.apn) { S.apn.res = X.apnResults(); S.apn.v++; draw(); }
  };
  X.caNewApnPick = (i) => {
    X.run()['apn_sel'] = i;
    const S = scr();
    if (S && S.apn) { S.apn.res = X.apnResults(); S.apn.v++; }
    draw();
    X.caNewRefresh();
  };
  X.caNewApnAutoFill = () => {
    const addr = APN_PARCELS[0].addr.split(',')[0];
    X.run()['apn_q'] = addr;
    const inp = byId('bc-apn-q');
    if (inp) inp.value = addr;
    X.caNewApnPick(0);
  };
  X.apnErr = (house) => {
    const p = X.apnPicked();
    if (!p) return 'Search the county records and select the parcel that matches the address.';
    if (p !== APN_PARCELS[0]) return 'The parcel you selected is not ' + house + '. Compare the house number and the city, then select the right one.';
    return 'Some rows do not match the county record. Fix the red rows.';
  };
}

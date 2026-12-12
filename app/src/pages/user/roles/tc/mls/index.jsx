/* ══════════════════════════════════════════════════════════
   Transaction Coordinator: the MLS Practice panel (#panel-mls) of
   roles/transaction-coordinator.html, "the shared engine ported from
   Listing Coordinator", with what assets/js/rein-va-form.js and
   rein-va-features.js added for the REIN Virginia form.

   The contract with the page (../actions.js):
     mlsActions(E, A)   E.mls, and A.mlsInit (the panel's onOpen),
                        A.mlsHandleBack, A.mlsSelectState, A.mlsSelectProp,
                        A.mlsShowPropDetail (the "Practice the … MLS entry"
                        links), …
     E.mls.view         the plain page's mlsView ('states' | 'props' |
                        'detail' | 'form'); Tax Records reads it
     MlsPanel({E, A})   the whole panel
     mlsListen(E, A)    the document listener rein-va-features.js added at
                        load (the "Up to N" limits); returns its cleanup

   The form keeps its values in the page, as the plain page did: inputs are
   uncontrolled, saved by id to localStorage ('mls_form_' + state_listing,
   'mls_editor_' + state_listing) and put back by id when the form opens.

   Fixed here and on the plain page:
   · photos added to one listing no longer show up in the next one, and a
     selection of more than 25 photos stops at 25;
   · "# of Rooms" (Texas, New York) now sets how many room cards there are
     (before, it did nothing, and + Add Room after it numbered a card twice);
     the cards come back when a saved form opens;
   · the character counters of Agent Remarks (Virginia) and Inclusions
     (California) count, and a saved form's counters show its text;
   · the auto-save is added to the form once, not again on every opening.
   ══════════════════════════════════════════════════════════ */
import { useEffect, useRef } from 'react';
import { cx } from '../../engine.jsx';
import { MLS_STATES, MLS_PROPS, REQUIRED, AUCTION } from './data.js';
import { PropGrid, Detail, Sidebar, FormBody, formSections, anchorId } from './views.jsx';

const ROOMS_MAX = 40;
const byId = (id) => document.getElementById(id);
const TITLES = { ca: 'MLS Practice: California', tx: 'MLS Practice: Texas', ny: 'MLS Practice: New York', va: 'MLS Practice: Virginia' };

/* what a fresh form starts with (the plain page drew the form's markup anew) */
function resetForm(M) {
  Object.assign(M, {
    tog: {}, hid: {}, cnt: {}, cntMax: {}, flash: {}, rooms: 4, photos: [], photoInfo: '', result: null, reveal: false,
    adu: false, mktgCnt: '0 / 4000', edCount: '0 characters', edSaved: false, copyLabel: 'Copy text'
  });
}

export function mlsActions(E, A) {
  if (!E.mls) {
    E.mls = {
      key: 'va', view: 'states', shown: null,
      title: 'MLS Practice', badgeShow: false, badgeText: 'Residential · New Listing', saved: false,
      grid: null, detail: null, propId: '', beginHover: false,
      form: null, formCls: false, v: 0, spy: null, seq: 0, pseq: 0
    };
    resetForm(E.mls);
  }
  const M = E.mls;
  const draw = () => E.draw();
  const bump = () => { M.v++; draw(); };
  const show = (view) => { M.view = view; M.shown = view; };
  /* a timer of this form only (the plain page's timers held the element they changed) */
  const later = (fn, ms) => { const n = M.form && M.form.n; setTimeout(() => { if ((M.form && M.form.n) === n) fn(); }, ms); };

  A.mlsInit = () => {
    show('states');
    M.title = 'MLS Practice';
    M.badgeShow = false;
    draw();
  };

  A.mlsHandleBack = () => {
    if (M.view === 'form') {
      A.mlsShowPropDetail((M.propId || '').replace(M.key + '_', ''));
    } else if (M.view === 'detail') {
      show('props');
      M.title = MLS_STATES[M.key].name + ': Select Property';
      M.badgeShow = false;
      draw();
    } else if (M.view === 'props') {
      show('states');
      M.title = 'MLS Practice';
      draw();
    } else {
      A.closePanel('mls');
    }
  };

  A.mlsSelectState = (key) => {
    if (!MLS_STATES[key]) return;
    M.key = key;
    show('props');
    M.title = MLS_STATES[key].name + ': Select Property';
    M.grid = key;
    draw();
  };

  A.mlsShowPropDetail = (id) => {
    M.propId = M.key + '_' + id;
    M.detail = { key: M.key, id };
    M.title = MLS_STATES[M.key].name + ': Property Briefing';
    M.badgeShow = false;
    show('detail');
    draw();
  };
  A.mlsBeginHover = (on) => { M.beginHover = on; draw(); };

  A.mlsSelectProp = (id) => {
    M.propId = M.key + '_' + id;
    show('form');
    const prop = (MLS_PROPS[M.key] || []).find((p) => p.id === id);
    const key = M.key === 'ca' || M.key === 'tx' || M.key === 'ny' ? M.key : 'va';
    M.badgeShow = true;
    M.title = TITLES[key];
    M.badgeText = key === 'ca' ? (prop ? 'SFR · ' + prop.addr : 'SFR · New Listing') : (prop ? 'Residential · ' + prop.addr : 'Residential · New Listing');
    /* the form is drawn anew (the plain page set its innerHTML), then what was saved goes back in */
    resetForm(M);
    M.form = { key, id, n: ++M.seq };
    M.formCls = true;
    M.spy = formSections(key)[0];
    bump();
    restore();
    /* the plain page read the scroller's position here (its scroll spy ran once), so a position
       that no longer fits the new form is clamped now and its scroll event comes at the same time */
    const sc = document.querySelector('.rein-content');
    if (sc) void sc.scrollTop;
  };

  /* ── localStorage auto-save ── */
  A.mlsSaveForm = () => {
    if (!M.propId) return;
    const form = byId('mls-form');
    if (!form) return;
    const data = {};
    form.querySelectorAll('input,select,textarea').forEach((el) => { if (el.id) data[el.id] = el.value; });
    form.querySelectorAll('[data-ms-id]').forEach((el) => { data[el.dataset.msId] = el.dataset.selected || ''; });
    localStorage.setItem('mls_form_' + M.propId, JSON.stringify(data));
    M.saved = true;
    draw();
    setTimeout(() => { M.saved = false; draw(); }, 1000);
  };
  /* a restored text's counter (what its oninput would have shown) */
  function recount(el) {
    if (el.id === 'caf-mktg-remarks') { M.mktgCnt = el.value.length + ' / 4000'; return; }
    const k = el.id.replace(/^vf-/, '');
    if (el.id.startsWith('vf-') && M.cntMax[k] != null) M.cnt[k] = M.cntMax[k] - el.value.length;
  }
  function restore() {
    if (!M.propId) return;
    const saved = localStorage.getItem('mls_form_' + M.propId);
    if (!saved) return;
    try {
      const data = JSON.parse(saved);
      /* the room cards first, so their fields are there to fill */
      if (data['vf-num-rooms'] && byId('rein-rooms-list')) { M.rooms = roomCount(data['vf-num-rooms']); bump(); }
      Object.entries(data).forEach(([id, val]) => {
        const el = byId(id);
        if (el && val !== undefined) {
          el.value = val;
          if (el.type === 'hidden') M.hid[id] = val;
          if (el.tagName === 'TEXTAREA') recount(el);
        }
      });
    } catch (e) { /* as it was */ }
    const edSaved = localStorage.getItem('mls_editor_' + M.propId);
    const edBody = byId('va-editor-body');
    if (edBody && edSaved) {
      edBody.innerHTML = edSaved;
      M.edCount = (edBody.innerText || '').length + ' characters';
    }
    bump();
  }
  /* the form's own input/change listeners (mlsAttachAutoSave), and # of Rooms */
  let saveTimer;
  A.mlsFormInput = () => { clearTimeout(saveTimer); saveTimer = setTimeout(A.mlsSaveForm, 600); };
  A.mlsFormChange = (e) => {
    if (e.target && e.target.id === 'vf-num-rooms') A.vaRoomsChange(e.target);
    clearTimeout(saveTimer); saveTimer = setTimeout(A.mlsSaveForm, 300);
  };

  /* ── the sidebar and the scroll spy ── */
  A.mlsSpy = () => {
    const scroller = document.querySelector('.rein-content');
    if (!scroller || !M.form) return;
    const list = formSections(M.form.key);
    let active = list[0];
    list.forEach((s) => { const el = byId(anchorId(M.form.key, s)); if (el && el.offsetTop - 40 <= scroller.scrollTop) active = s; });
    if (active !== M.spy) { M.spy = active; draw(); }
  };
  A.mlsScrollTo = (s) => {
    const el = M.form && byId(anchorId(M.form.key, s));
    const scroller = document.querySelector('.rein-content');
    if (el && scroller) scroller.scrollTo({ top: el.offsetTop - 12, behavior: 'smooth' });
  };

  /* ── fields ── */
  A.vaToggle = (id, val) => {
    byId('vf-' + id + '-val').value = val;
    M.hid['vf-' + id + '-val'] = val;
    M.tog[id] = val;
    bump();
  };
  A.vaCountChars = (id, max) => {
    const el = byId('vf-' + id);
    if (el && byId('vf-' + id + '-cnt')) { M.cnt[id] = max - el.value.length; bump(); }
  };
  A.caMktgCount = (value) => { M.mktgCnt = value.length + ' / 4000'; bump(); };
  A.caAduShow = (on) => { M.adu = on; bump(); };

  /* ── rooms (Texas and New York) ── */
  const roomCount = (v) => Math.min(ROOMS_MAX, Math.max(1, parseInt(v) || 4));
  A.vaRoomsChange = (el) => {
    if (!byId('rein-rooms-list')) return;
    M.rooms = roomCount(el.value);
    el.value = M.rooms;
    bump();
  };
  A.vaAddRoom = () => {
    if (M.rooms >= ROOMS_MAX) return;
    M.rooms++;
    byId('vf-num-rooms').value = M.rooms;
    bump();
  };

  /* ── the editor ── */
  A.vaEdCmd = (cmd) => {
    byId('va-editor-body').focus();
    document.execCommand(cmd, false, null);
    A.vaEdSave();
  };
  A.vaEdClear = () => {
    if (confirm('Clear the editor content?')) {
      byId('va-editor-body').innerHTML = '';
      A.vaEdSave();
    }
  };
  A.vaEdCopy = () => {
    const text = byId('va-editor-body').innerText || '';
    navigator.clipboard.writeText(text).then(() => {
      M.copyLabel = 'Copied!'; bump();
      later(() => { M.copyLabel = 'Copy text'; bump(); }, 1500);
    });
  };
  A.vaEdSave = () => {
    const body = byId('va-editor-body');
    if (!body) return;
    M.edCount = (body.innerText || '').length + ' characters';
    localStorage.setItem('mls_editor_' + (M.propId || 'draft'), body.innerHTML);
    M.edSaved = true;
    bump();
    later(() => { M.edSaved = false; bump(); }, 1200);
  };

  /* ── photos ── */
  function photosDrawn() {
    M.photoInfo = M.photos.length + ' photo' + (M.photos.length !== 1 ? 's' : '') + ' · ' + (25 - M.photos.length) + ' remaining';
    bump();
  }
  A.vaPhotosPick = () => byId('va-photo-input').click();
  A.vaPhotosAdd = (files) => {
    if (!byId('va-photo-grid')) return;
    const n = M.form && M.form.n;
    Array.from(files).slice(0, Math.max(0, 25 - M.photos.length)).forEach((f) => {
      if (M.photos.length >= 25) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        if ((M.form && M.form.n) !== n) return;
        M.photos.push({ name: f.name, src: e.target.result, n: ++M.pseq });
        photosDrawn();
      };
      reader.readAsDataURL(f);
    });
  };
  A.vaPhotosDrop = (e) => { e.preventDefault(); A.vaPhotosAdd(e.dataTransfer.files); };
  A.vaPhotosRemove = (i) => { M.photos.splice(i, 1); photosDrawn(); };

  /* ── Validate Listing: Texas and New York (vaValidate) ── */
  A.vaValidate = () => {
    const required = {
      'vf-status': 'Status', 'vf-contract-date': 'Listing Contract Date',
      'vf-list-type': 'List Type', 'vf-ownership': 'Ownership',
      'vf-bedrooms': '# Bedrooms', 'vf-full-baths': '# Full Baths',
      'vf-stories': '# Stories', 'vf-fireplaces': '# Fireplaces',
      'vf-year-built': 'Appx. Year Built', 'vf-owner-name': 'Owners Name',
      'vf-cic-name': 'CIC/Condo Assoc. Legal Name', 'vf-cic-mgmt': 'CIC/Condo Assoc. Mgmt. Info',
      'vf-hoa-name': 'CIC/HOA/POA Legal Name', 'vf-hoa-mgmt': 'CIC/HOA/POA Mgmt. Info',
      'vf-sewer': 'Type Sewer', 'vf-water': 'Type Water', 'vf-water-heater': 'Water Heater',
      'vf-condo-level': 'Condo Level', 'vf-ext-siding': 'Exterior Siding',
      'vf-parking': 'Parking', 'vf-heating': 'Heating', 'vf-cooling': 'Cooling',
      'vf-foundation': 'Foundation Type', 'vf-pool': 'Pool', 'vf-fence': 'Fence Description',
      'vf-waterfront': 'Waterfront', 'vf-photo-code': 'Photo Code',
      'vf-seller-finance': 'Seller Finance Options', 'vf-appx-taxes': 'Appx. Taxes',
      'vf-mo-cic-fees': 'Mo. CIC/Condo Fees', 'vf-num-rooms': '# of Rooms',
      'vf-list-price': 'List Price'
    };
    const missing = [];
    Object.entries(required).forEach(([id, label]) => {
      const el = byId(id);
      if (el && el.classList.contains('rein-ms')) { if (!el.querySelector('input:checked')) missing.push(label); return; }
      if (!el || !el.value || el.value.trim() === '' || el.value === '0') missing.push(label);
    });
    /* required on the REIN Virginia form only */
    [['vf-roof', 'Roof'], ['vf-flooring', 'Flooring'], ['vf-style', 'Style']].forEach(([id, label]) => {
      const el = byId(id);
      if (el && !el.querySelector('input:checked')) missing.push(label);
    });
    ['vf-disclosures', 'vf-appliances', 'vf-agency-approved'].forEach((id) => {
      const el = byId(id);
      if (el && !el.querySelector('input:checked')) missing.push(id.replace('vf-', '').replace(/-/g, ' '));
    });
    const remarks = byId('vf-public-remarks');
    if (!remarks || remarks.value.trim().length < 30) missing.push('Public Remarks');
    if (!byId('va-result')) { alert(missing.length ? 'Missing: ' + missing.join(', ') : 'Listing ready to submit!'); return; }
    M.result = { va: false, missing };
    bump();
  };
  A.vaRevealRemarks = () => { M.reveal = true; bump(); };

  /* ── Validate Listing: REIN Virginia (reinValidate) ── */
  const filled = (id) => {
    const el = byId('vf-' + id);
    if (!el) return true;
    if (el.classList.contains('rein-ms')) return !!el.querySelector('input:checked');
    return String(el.value || '').trim() !== '';
  };
  const picked = (id, value) => {
    const el = byId('vf-' + id);
    if (!el) return false;
    if (el.classList.contains('rein-ms')) return !!el.querySelector('input[value="' + value + '"]:checked');
    return el.value === value;
  };
  A.reinValidate = () => {
    let need = REQUIRED.slice();
    if (picked('list-type', 'Auction')) need = need.concat(AUCTION);
    if (picked('seller-conc', 'Y')) need.push(['seller-conc-desc', 'Seller Concessions Description']);
    let missing = need.filter((r) => !filled(r[0])).map((r) => r[1]);
    /* description is only required with concessions, so drop it when blank */
    if (!picked('seller-conc', 'Y')) missing = missing.filter((m) => m !== 'Seller Concessions Description');
    if (!byId('va-result')) return;
    M.result = { va: true, missing };
    bump();
  };

  /* the "Up to N" limits (rein-va-features.js): the hint says so for a moment */
  A.mlsLimitHint = (groupId, max) => {
    M.flash[groupId] = max;
    bump();
    later(() => { delete M.flash[groupId]; bump(); }, 1800);
  };
}

/* rein-va-features.js: enforce the "Up to N" limits printed on the form */
export function mlsListen(E, A) {
  const onChange = (e) => {
    const box = e.target;
    if (!box || box.type !== 'checkbox' || !box.checked) return;
    const group = box.closest && box.closest('.rein-ms[data-max]');
    if (!group) return;
    const max = parseInt(group.getAttribute('data-max'), 10);
    if (!max) return;
    if (max === 1) {
      /* single choice fields behave like radio buttons */
      group.querySelectorAll('input:checked').forEach((o) => { if (o !== box) o.checked = false; });
      return;
    }
    if (group.querySelectorAll('input:checked').length > max) {
      box.checked = false;
      const field = group.closest('.lc-field');
      if (field && field.querySelector('.hint')) A.mlsLimitHint(group.id, max);
    }
  };
  document.addEventListener('change', onChange);
  return () => document.removeEventListener('change', onChange);
}

const STATE_CARDS = [['va', 'VA', 'REIN MLS'], ['tx', 'TX', 'HAR / TREC'], ['ca', 'CA', 'CRMLS'], ['ny', 'NY', 'UNYREIS']];

export function MlsPanel({ E, A }) {
  const M = E.mls;
  const formRef = useRef(null);
  /* mlsAttachAutoSave, once: the form element stays, its sections change */
  useEffect(() => {
    const form = formRef.current;
    const onInput = () => A.mlsFormInput();
    const onChange = (e) => A.mlsFormChange(e);
    form.addEventListener('input', onInput);
    form.addEventListener('change', onChange);
    return () => { form.removeEventListener('input', onInput); form.removeEventListener('change', onChange); };
  }, [A]);
  const vis = (view) => ({ display: M.shown === view ? undefined : 'none' });
  return (
    <div className={cx('lc-panel', A.isOpen('mls') && 'open')} id="panel-mls">
      <div className="lc-panel-header">
        <button className="lc-panel-back" id="mls-back-btn" onClick={() => A.mlsHandleBack()}>Back</button>
        <span className="lc-panel-title" id="mls-panel-title">{M.title}</span>
        <span id="mls-save-indicator" style={{ fontSize: '12px', color: 'var(--v-muted)', marginLeft: '12px', display: M.saved ? undefined : 'none' }}>Saved</span>
        <span className="lc-comp-badge" id="mls-comp-badge" style={{ marginLeft: 'auto', display: M.badgeShow ? undefined : 'none' }}>{M.badgeText}</span>
      </div>

      {/* VIEW 1: State selection */}
      <div id="mls-view-states" style={vis('states')}>
        <div className="mls-picker-wrap">
          <p className="mls-picker-lead">Select the MLS market you want to practice in.</p>
          <div className="mls-state-grid">
            {STATE_CARDS.map(([k, abbr, mls]) => (
              <button key={k} className={cx('mls-state-card', 'st-' + k, k === 'ca' && 'active')} onClick={() => A.mlsSelectState(k)}>
                <span className="mls-state-abbr">{abbr}</span>
                <span className="mls-state-name">{MLS_STATES[k].name}</span>
                <span className="mls-state-mls">{mls}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* VIEW 2: Property selection */}
      <div id="mls-view-props" style={vis('props')}>
        <div className="mls-picker-wrap" style={{ textAlign: 'left' }}>
          <p className="mls-picker-lead" id="mls-props-lead">Choose a listing to practice entering into the MLS.</p>
          <div className="mls-prop-grid" id="mls-prop-grid">{M.grid ? <PropGrid A={A} stateKey={M.grid} /> : null}</div>
        </div>
      </div>

      {/* VIEW 3: Property briefing (docs + start) */}
      <div id="mls-view-detail" style={vis('detail')}>
        <div className="mls-picker-wrap" id="mls-detail-body">{M.detail ? <Detail A={A} M={M} /> : null}</div>
      </div>

      {/* VIEW 4: The form */}
      <div id="mls-view-form" style={vis('form')}>
        <div className="rein-layout">
          <div className="lc-callout-warn rein-warn-banner"><strong>Training only:</strong> this form does not connect to any live MLS.</div>
          <div className="rein-cols">
            <aside className="rein-sidebar" id="rein-sidebar"><Sidebar A={A} M={M} /></aside>
            <main className="rein-content" onScroll={() => A.mlsSpy()}>
              <form id="mls-form" ref={formRef} onSubmit={(e) => e.preventDefault()} className={cx('lc-mls-form', M.formCls && 'lc-rein-form')}>
                {M.form ? <FormBody key={M.form.n} A={A} M={M} v={M.v} /> : null}
              </form>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}

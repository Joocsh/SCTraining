/* ══════════════════════════════════════════════════════════
   Listing Coordinator: MLS Practice (the markets, their listings, the
   listing briefing and the MLS form of each market), as
   roles/listing-coordinator.html drew it. Its store is E.lc.mls; the
   form drawn now is E.lc.f (a new one each time a form is drawn, as the
   plain file wrote the form's markup again).
   ══════════════════════════════════════════════════════════ */
import { memo, useEffect, useLayoutEffect, useReducer, useRef } from 'react';
import { flushSync } from 'react-dom';
import { cx } from './engine.jsx';
import { MLS_STATES, MLS_PROPS, PROP_IMAGES, PROP_DOCS, VA_SECTIONS, VA_SECTION_LABELS, CA_SECTIONS, CA_SECTION_LABELS, REIN_REQUIRED, REIN_AUCTION } from './listing-data.js';
import { ReinGuide, ReinAgent, ReinLocation, ReinProperty, ReinFeatures, ReinRooms, ReinMarketing, ReinFinancial, VaRooms, Editor, Photos } from './listing-fields.jsx';
import { VaStatus, VaProperty, VaFeatures, TxAgent, TxLocation, TxMarketing, TxFinancial, NyAgent, NyLocation, NyMarketing, NyFinancial } from './listing-form-txny.jsx';
import { CaAddress, CaLocation, CaStructure, CaLand, CaInterior, CaExterior, CaRemarks, CaParking, CaCommunity, CaAdu } from './listing-form-ca.jsx';

export const newMls = () => ({ view: null, key: 'va', title: 'MLS Practice', badge: false, badgeText: 'Residential · New Listing', saved: false,
  propsV: 0, detailId: null, detailV: 0, kind: null, formV: 0, wrapped: false, propId: '', spy: null, spyDraw: null });

/* a form drawn: what its handlers changed in place on the plain page */
function newForm(E) {
  const f = { toggles: {}, counts: {}, result: null, reveal: false, adu: false, mktg: 0, grid: false, rooms: E.lc.roomCount, added: [],
    edCount: '0 characters', edSaved: false, copyLabel: 'Copy text', draw: () => {} };
  f.cnt = (id, max) => (id in f.counts ? f.counts[id] : max);
  return f;
}

const SECTIONS = (kind) => (kind === 'ca' ? CA_SECTIONS : VA_SECTIONS);

export function mlsActions(E, A, h) {
  const M = E.lc.mls;
  const draw = () => E.draw();

  h.mlsInit = () => { M.view = 'states'; M.title = 'MLS Practice'; M.badge = false; draw(); };
  h.mlsShowView = (view) => { M.view = view; };
  h.mlsHandleBack = () => {
    if (M.view === 'form') h.mlsShowPropDetail((M.propId || '').replace(M.key + '_', ''));
    else if (M.view === 'detail') { M.view = 'props'; M.title = MLS_STATES[M.key].name + ' — Select Property'; M.badge = false; draw(); }
    else if (M.view === 'props') { M.view = 'states'; M.title = 'MLS Practice'; draw(); }
    else A.closePanel('mls');
  };
  h.mlsSelectState = (key) => {
    if (!MLS_STATES[key]) return;
    M.key = key; M.view = 'props';
    M.title = MLS_STATES[key].name + ' — Select Property';
    M.propsV++;
    draw();
  };
  h.mlsShowPropDetail = (id) => {
    M.propId = M.key + '_' + id;
    M.title = MLS_STATES[M.key].name + ' — Property Briefing';
    M.badge = false;
    M.detailId = id; M.detailV++;
    M.view = 'detail';
    draw();
  };
  h.mlsSelectProp = (id) => {
    M.propId = M.key + '_' + id;
    M.view = 'form';
    const prop = (MLS_PROPS[M.key] || []).find((p) => p.id === id);
    M.badge = true;
    const name = { ca: 'California', tx: 'Texas', ny: 'New York' }[M.key] || 'Virginia';
    M.title = 'MLS Practice — ' + name;
    M.badgeText = M.key === 'ca' ? (prop ? 'SFR · ' + prop.addr : 'SFR · New Listing') : (prop ? 'Residential · ' + prop.addr : 'Residential · New Listing');
    /* mlsRenderVA / mlsRenderTX / mlsRenderNY / mlsRenderCA: the layout wrapped into columns once, the form written again */
    M.kind = { ca: 'ca', tx: 'tx', ny: 'ny' }[M.key] || 'va';
    M.wrapped = true;
    M.formV++;
    E.lc.f = newForm(E);
    M.spy = SECTIONS(M.kind)[0];
    draw();
    setTimeout(attachAutoSave, 300);
  };

  /* the form's handlers */
  const f = () => E.lc.f;
  h.f = f;
  h.photos = () => E.lc.photos;
  h.vaToggle = (id, val) => {
    document.getElementById('vf-' + id + '-val').value = val;
    f().toggles[id] = val; f().draw();
  };
  h.vaCountChars = (id, max) => {
    const el = document.getElementById('vf-' + id);
    const cnt = document.getElementById('vf-' + id + '-cnt');
    if (el && cnt) { f().counts[id] = max - el.value.length; f().draw(); }
  };
  h.caMktgCount = (n) => { f().mktg = n; f().draw(); };
  h.caAduShow = (on) => { f().adu = on; f().draw(); };
  h.vaRevealRemarks = () => { f().reveal = true; f().draw(); };
  h.vaAddRoom = () => {
    E.lc.roomCount++;
    document.getElementById('vf-num-rooms').value = E.lc.roomCount;
    f().added.push(E.lc.roomCount); f().draw();
  };
  h.vaEdCmd = (cmd) => {
    document.getElementById('va-editor-body').focus();
    document.execCommand(cmd, false, null);
    h.vaEdSave();
  };
  h.vaEdClear = () => {
    if (window.confirm('Clear the editor content?')) {
      document.getElementById('va-editor-body').innerHTML = '';
      h.vaEdSave();
    }
  };
  h.vaEdCopy = () => {
    const body = document.getElementById('va-editor-body');
    const text = body.innerText || '';
    navigator.clipboard.writeText(text).then(() => {
      if (!document.querySelector('.va-ed-copy')) return;
      const form = f();
      form.copyLabel = 'Copied!'; form.draw();
      setTimeout(() => { form.copyLabel = 'Copy text'; form.draw(); }, 1500);
    });
  };
  h.vaEdSave = () => {
    const body = document.getElementById('va-editor-body');
    if (!body) return;
    const text = body.innerText || '';
    const form = f();
    form.edCount = text.length + ' characters';
    localStorage.setItem('mls_editor_' + (M.propId || 'draft'), body.innerHTML);
    form.edSaved = true; form.draw();
    setTimeout(() => { form.edSaved = false; form.draw(); }, 1200);
  };
  h.vaPhotosAdd = (files) => {
    if (!document.getElementById('va-photo-grid')) return;
    Array.from(files).forEach((file) => {
      if (E.lc.photos.length >= 25) return;
      const reader = new FileReader();
      reader.onload = (e) => { E.lc.photos.push({ name: file.name, src: e.target.result }); h.vaPhotosRenderGrid(); };
      reader.readAsDataURL(file);
    });
  };
  h.vaPhotosDrop = (e) => { e.preventDefault(); h.vaPhotosAdd(e.dataTransfer.files); };
  h.vaPhotosRenderGrid = () => { if (!document.getElementById('va-photo-grid')) return; f().grid = true; f().draw(); };
  h.vaPhotosRemove = (i) => { E.lc.photos.splice(i, 1); h.vaPhotosRenderGrid(); };
  h.vaValidate = () => { f().result = { rein: false, missing: vaMissing() }; f().draw(); };
  h.reinValidate = () => { f().result = { rein: true, missing: reinMissing() }; f().draw(); };

  /* the sidebar's sections */
  const scrollToSec = (prefix, s) => {
    const el = document.getElementById(prefix + '-sec-' + s);
    const scroller = document.querySelector('.rein-content');
    if (el && scroller) scroller.scrollTo({ top: el.offsetTop - 12, behavior: 'smooth' });
  };
  h.vaScrollTo = (s) => scrollToSec('va', s);
  h.genScrollTo = (key, s) => scrollToSec(key, s);
  h.caScrollTo = (s) => scrollToSec('ca', s);

  /* the save: mlsAttachAutoSave added two more listeners to the form each time a form was drawn */
  function attachAutoSave() {
    const form = document.getElementById('mls-form');
    if (!form) return;
    let saveTimer;
    form.addEventListener('input', () => { clearTimeout(saveTimer); saveTimer = setTimeout(save, 600); });
    form.addEventListener('change', () => { clearTimeout(saveTimer); saveTimer = setTimeout(save, 300); });
  }
  function save() {
    if (!M.propId) return;
    const form = document.getElementById('mls-form');
    if (!form) return;
    const data = {};
    form.querySelectorAll('input,select,textarea').forEach((el) => { if (el.id) data[el.id] = el.value; });
    form.querySelectorAll('[data-ms-id]').forEach((el) => { data[el.dataset.msId] = el.dataset.selected || ''; });
    localStorage.setItem('mls_form_' + M.propId, JSON.stringify(data));
    M.saved = true; draw();
    setTimeout(() => { M.saved = false; draw(); }, 1000);
  }
  return h;
}

/* reinValidate (rein-va-form.js) and vaValidate: they read the form */
function reinMissing() {
  const filled = (id) => {
    const el = document.getElementById('vf-' + id);
    if (!el) return true;
    if (el.classList.contains('rein-ms')) return !!el.querySelector('input:checked');
    return String(el.value || '').trim() !== '';
  };
  const picked = (id, value) => {
    const el = document.getElementById('vf-' + id);
    if (!el) return false;
    if (el.classList.contains('rein-ms')) return !!el.querySelector('input[value="' + value + '"]:checked');
    return el.value === value;
  };
  let need = REIN_REQUIRED.slice();
  if (picked('list-type', 'Auction')) need = need.concat(REIN_AUCTION);
  if (picked('seller-conc', 'Y')) need.push(['seller-conc-desc', 'Seller Concessions Description']);
  let missing = need.filter((r) => !filled(r[0])).map((r) => r[1]);
  if (!picked('seller-conc', 'Y')) missing = missing.filter((m) => m !== 'Seller Concessions Description');
  return missing;
}
const VA_REQUIRED = {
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
function vaMissing() {
  const missing = [];
  Object.entries(VA_REQUIRED).forEach(([id, label]) => {
    const el = document.getElementById(id);
    if (el && el.classList.contains('rein-ms')) { if (!el.querySelector('input:checked')) missing.push(label); return; }
    if (!el || !el.value || el.value.trim() === '' || el.value === '0') missing.push(label);
  });
  [['vf-roof', 'Roof'], ['vf-flooring', 'Flooring'], ['vf-style', 'Style']].forEach(([id, label]) => {
    const el = document.getElementById(id);
    if (el && !el.querySelector('input:checked')) missing.push(label);
  });
  ['vf-disclosures', 'vf-appliances', 'vf-agency-approved'].forEach((id) => {
    const el = document.getElementById(id);
    if (el && !el.querySelector('input:checked')) missing.push(id.replace('vf-', '').replace(/-/g, ' '));
  });
  const remarks = document.getElementById('vf-public-remarks');
  if (!remarks || remarks.value.trim().length < 30) missing.push('Public Remarks');
  return missing;
}

/* rein-va-features.js: the "Up to N" limits printed on the form (a listener on the document) */
export function useFeatureLimits() {
  useEffect(() => {
    const onChange = (e) => {
      const box = e.target;
      if (!box || box.type !== 'checkbox' || !box.checked) return;
      const group = box.closest && box.closest('.rein-ms[data-max]');
      if (!group) return;
      const max = parseInt(group.getAttribute('data-max'), 10);
      if (!max) return;
      if (max === 1) {
        group.querySelectorAll('input:checked').forEach((o) => { if (o !== box) o.checked = false; });
        return;
      }
      if (group.querySelectorAll('input:checked').length > max) {
        box.checked = false;
        const field = group.closest('.lc-field');
        const hint = field && field.querySelector('.hint');
        if (hint) {
          hint.textContent = 'Up to ' + max + ' only';
          hint.style.color = '#d2452f';
          setTimeout(() => { hint.textContent = 'Up to ' + max; hint.style.color = ''; }, 1800);
        }
      }
    };
    document.addEventListener('change', onChange);
    return () => document.removeEventListener('change', onChange);
  }, []);
}

/* ── the form: written again each time (keyed by formV), its own parts redrawn through f.draw ── */
const anchors = (prefix, parts) => parts.map(([s, el]) => <div key={s} className="rein-section-anchor" id={prefix + '-sec-' + s}>{el}</div>);
const FormBody = memo(function FormBody({ E, h, kind }) {
  const [, bump] = useReducer((x) => x + 1, 0);
  const f = E.lc.f;
  const live = useRef(true);
  f.draw = () => { if (!live.current) return; try { flushSync(bump); } catch (e) { bump(); } };
  useLayoutEffect(() => {
    live.current = true;
    /* vaInitRooms (not on the California form) */
    let numEl = null;
    const onRooms = (e) => { E.lc.roomCount = parseInt(e.target.value) || 4; };
    if (kind !== 'ca') { numEl = document.getElementById('vf-num-rooms'); if (numEl) numEl.addEventListener('change', onRooms); }
    /* mlsRestoreForm */
    const id = E.lc.mls.propId;
    const saved = id ? localStorage.getItem('mls_form_' + id) : null;
    if (saved) {
      try {
        Object.entries(JSON.parse(saved)).forEach(([k, val]) => { const el = document.getElementById(k); if (el && val !== undefined) el.value = val; });
      } catch (e) { /* */ }
      const edSaved = localStorage.getItem('mls_editor_' + id);
      const edBody = document.getElementById('va-editor-body');
      if (edBody && edSaved) {
        edBody.innerHTML = edSaved;
        if (document.getElementById('va-editor-charcount')) { f.edCount = (edBody.innerText || '').length + ' characters'; bump(); }
      }
    }
    return () => { live.current = false; if (numEl) numEl.removeEventListener('change', onRooms); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  if (kind === 'va') {
    return anchors('va', [
      ['status', <><ReinGuide /><VaStatus h={h} /></>], ['agent', <ReinAgent h={h} />], ['location', <ReinLocation h={h} />],
      ['property', <ReinProperty h={h} />], ['features', <ReinFeatures h={h} />], ['rooms', <ReinRooms h={h} />],
      ['marketing', <ReinMarketing h={h} />], ['financial', <ReinFinancial h={h} />],
      ['editor', <Editor h={h} mls="REIN MLS" tip="Highlight unique features: views, recent updates, low HOA" />],
      ['photos', <Photos h={h} title="REIN MLS Photo Requirements" last="Maximum 25 photos per listing in REIN" />]
    ]);
  }
  if (kind === 'tx' || kind === 'ny') {
    const tx = kind === 'tx';
    return anchors(kind, [
      ['status', <VaStatus h={h} />], ['agent', tx ? <TxAgent h={h} /> : <NyAgent h={h} />], ['location', tx ? <TxLocation h={h} /> : <NyLocation h={h} />],
      ['property', <VaProperty h={h} />], ['features', <VaFeatures h={h} />], ['rooms', <VaRooms h={h} />],
      ['marketing', tx ? <TxMarketing h={h} /> : <NyMarketing h={h} />], ['financial', tx ? <TxFinancial h={h} /> : <NyFinancial h={h} />],
      ['editor', <Editor h={h} mls={tx ? 'HAR MLS' : 'NYSAMLS/UNYREIS'} tip="Highlight unique features: schools, community amenities, recent updates" />],
      ['photos', <Photos h={h} title={tx ? 'HAR MLS Photo Requirements' : 'NYSAMLS/UNYREIS Photo Requirements'} last="Maximum 25 photos per listing" />]
    ]);
  }
  return anchors('ca', [
    ['address', <CaAddress h={h} />], ['location', <CaLocation h={h} />], ['structure', <CaStructure h={h} />], ['land', <CaLand h={h} />],
    ['interior', <CaInterior h={h} />], ['exterior', <CaExterior h={h} />], ['remarks', <CaRemarks h={h} />], ['parking', <CaParking h={h} />],
    ['community', <CaCommunity h={h} />], ['adu', <CaAdu h={h} />]
  ]);
}, () => true);

/* the sidebar: its active section follows the form's scroll (the scroll spy) */
function Sidebar({ E, h }) {
  const [, bump] = useReducer((x) => x + 1, 0);
  const M = E.lc.mls;
  M.spyDraw = bump;
  if (!M.kind) return <aside className="rein-sidebar" id="rein-sidebar"></aside>;
  const ca = M.kind === 'ca';
  const go = (s) => (ca ? h.caScrollTo(s) : M.kind === 'va' ? h.vaScrollTo(s) : h.genScrollTo(M.kind, s));
  return (
    <aside className="rein-sidebar" id="rein-sidebar">
      <div className="rein-sidebar-head">{ca ? 'CRMLS — SFR' : 'Residential'}</div>
      {SECTIONS(M.kind).map((s) => (
        <button key={M.formV + s} type="button" className={cx('rein-sidebar-item', M.spy === s && 'active')} id={'rein-nav-' + s} onClick={() => go(s)}>
          {ca ? CA_SECTION_LABELS[s] : VA_SECTION_LABELS[s]}{!ca && (s === 'status' || s === 'property') ? <span className="rein-sidebar-badge">1</span> : null}
        </button>
      ))}
    </aside>
  );
}

export function MlsPanel({ E, A, h }) {
  const M = E.lc.mls;
  const content = useRef(null);
  useEffect(() => {
    const scroller = content.current;
    if (!scroller || !M.wrapped) return undefined;
    const spy = () => {
      if (!M.kind) return;
      const scrollTop = scroller.scrollTop;
      const secs = SECTIONS(M.kind);
      let active = secs[0];
      secs.forEach((s) => { const el = document.getElementById(M.kind + '-sec-' + s); if (el && el.offsetTop - 40 <= scrollTop) active = s; });
      if (active !== M.spy) { M.spy = active; if (M.spyDraw) M.spyDraw(); }
    };
    scroller.addEventListener('scroll', spy, { passive: true });
    return () => scroller.removeEventListener('scroll', spy);
  }, [M.wrapped]);   // eslint-disable-line react-hooks/exhaustive-deps
  const shown = (v) => ({ display: M.view === v ? '' : 'none' });
  const warn = <div className="lc-callout-warn rein-warn-banner"><strong>Training only:</strong>{' this form does not connect to any live MLS.'}</div>;
  const side = <Sidebar E={E} h={h} />;
  const main = (
    <main className="rein-content" ref={content}>
      <form id="mls-form" onSubmit={(event) => { event.preventDefault(); }} className={M.wrapped ? 'lc-mls-form lc-rein-form' : 'lc-mls-form'}>
        {M.kind ? <FormBody key={M.formV} E={E} h={h} kind={M.kind} /> : null}
      </form>
    </main>
  );
  const prop = M.detailId ? (MLS_PROPS[M.key] || []).find((p) => p.id === M.detailId) : null;
  return (
    <div className={cx('lc-panel', A.isOpen('mls') && 'open')} id="panel-mls">
      <div className="lc-panel-header"><button className="lc-panel-back" id="mls-back-btn" onClick={() => h.mlsHandleBack()}>Back</button>{' '}
        <span className="lc-panel-title" id="mls-panel-title">{M.title}</span>{' '}
        <span id="mls-save-indicator" style={{ fontSize: '12px', color: 'var(--v-muted)', marginLeft: '12px', display: M.saved ? '' : 'none' }}>Saved</span>{' '}
        <span className="lc-comp-badge" id="mls-comp-badge" style={{ marginLeft: 'auto', display: M.badge ? '' : 'none' }}>{M.badgeText}</span></div>
      <div id="mls-view-states" style={shown('states')}>
        <div className="mls-picker-wrap">
          <p className="mls-picker-lead">Select the MLS market you want to practice in.</p>
          <div className="mls-state-grid"><button className="mls-state-card st-va" onClick={() => h.mlsSelectState('va')}>{' '}<span className="mls-state-abbr">VA</span>{' '}<span className="mls-state-name">Virginia</span>{' '}<span className="mls-state-mls">REIN MLS</span>{' '}</button>{' '}<button className="mls-state-card st-tx" onClick={() => h.mlsSelectState('tx')}>{' '}<span className="mls-state-abbr">TX</span>{' '}<span className="mls-state-name">Texas</span>{' '}<span className="mls-state-mls">HAR / TREC</span>{' '}</button>{' '}<button className="mls-state-card st-ca active" onClick={() => h.mlsSelectState('ca')}>{' '}<span className="mls-state-abbr">CA</span>{' '}<span className="mls-state-name">California</span>{' '}<span className="mls-state-mls">CRMLS</span>{' '}</button>{' '}<button className="mls-state-card st-ny" onClick={() => h.mlsSelectState('ny')}>{' '}<span className="mls-state-abbr">NY</span>{' '}<span className="mls-state-name">New York</span>{' '}<span className="mls-state-mls">UNYREIS</span>{' '}</button></div>
        </div>
      </div>
      <div id="mls-view-props" style={shown('props')}>
        <div className="mls-picker-wrap">
          <p className="mls-picker-lead" id="mls-props-lead">Choose a listing to practice entering into the MLS.</p>
          <div className="mls-prop-grid" id="mls-prop-grid" key={M.propsV}>
            {M.propsV ? (MLS_PROPS[M.key] || []).map((p) => (
              <div key={p.id} className={'mls-prop-card' + (p.active ? '' : ' inactive')} style={PROP_IMAGES[p.id] ? { backgroundImage: "url('" + PROP_IMAGES[p.id] + "')" } : undefined}
                onClick={p.active ? () => h.mlsShowPropDetail(p.id) : undefined}>
                <div className="mls-prop-inner">
                  <div className="mls-prop-addr">{p.addr}</div>
                  <div className="mls-prop-city">{p.city}</div>
                  <div className="mls-prop-type">{p.type}</div>
                  <div className="mls-prop-price">{p.price}</div>
                </div>
              </div>
            )) : null}
          </div>
        </div>
      </div>
      <div id="mls-view-detail" style={shown('detail')}>
        <div className="mls-picker-wrap" id="mls-detail-body">
          {M.detailV ? <Briefing key={M.detailV} h={h} id={M.detailId} prop={prop} docs={PROP_DOCS[M.detailId] || []} /> : null}
        </div>
      </div>
      <div id="mls-view-form" style={shown('form')}>
        <div className="rein-layout">
          {warn}
          {M.wrapped ? <div className="rein-cols">{side}{main}</div> : <>{side}{main}</>}
        </div>
      </div>
    </div>
  );
}

/* mlsShowPropDetail: the listing briefing */
function Briefing({ h, id, prop, docs }) {
  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '32px 0 40px' }}>
      <div style={{ marginBottom: '28px' }}>
        <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '.8px', textTransform: 'uppercase', color: '#8fa3b8', marginBottom: '6px' }}>{prop ? prop.city : ''}</div>
        <div style={{ fontSize: '24px', fontWeight: '900', color: '#0a2647', lineHeight: '1.2', marginBottom: '4px' }}>{prop ? prop.addr : id}</div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '8px' }}><span style={{ fontSize: '12px', fontWeight: '600', color: '#8fa3b8' }}>{prop ? prop.type : ''}</span>{' '}<span style={{ fontSize: '12px', fontWeight: '700', color: '#0a2647' }}>{prop ? prop.price : ''}</span></div>
      </div>
      <div style={{ width: '40px', height: '2px', background: '#17c3d4', marginBottom: '24px', borderRadius: '2px' }}></div>
      {docs.length > 0 ? (
        <div style={{ marginBottom: '28px' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '.8px', color: '#8fa3b8', marginBottom: '4px' }}>Reference Documents</div>
          <div style={{ background: '#fff', border: '1.5px solid #e8eef5', borderRadius: '14px', padding: '0 20px' }}>
            {docs.map((d, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 0', borderBottom: '1px solid #f0f4f8' }}>
                <div style={{ flexShrink: '0', width: '40px', height: '40px', borderRadius: '10px', background: '#f4f8fb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0fa6b6" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg></div>
                <div style={{ flex: '1', minWidth: '0' }}>
                  <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#0a2647', lineHeight: '1.3' }}>{d.label}</div>
                  <div style={{ fontSize: '12px', color: '#8fa3b8', marginTop: '3px', lineHeight: '1.5' }}>{d.sub}</div>
                </div>{' '}
                <a href={d.file} download style={{ flexShrink: '0', fontSize: '12.5px', fontWeight: '700', color: '#0fa6b6', textDecoration: 'none', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '5px' }}>{' '}<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>{' Download '}</a>
              </div>
            ))}
          </div>
        </div>
      ) : null}
      {docs.length === 0 ? <p style={{ color: '#8fa3b8', fontSize: '13px' }}>No additional documents for this property.</p> : null}
      <p style={{ fontSize: '13px', color: '#8fa3b8', lineHeight: '1.7', margin: '0 0 24px' }}>{' Download the documents above before you start. The MLS form will open blank. Fill it in using the documents as your reference. '}</p>{' '}
      <button type="button" onClick={() => h.mlsSelectProp(id)} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#0a2647', color: '#fff', fontWeight: '700', fontSize: '14px', border: 'none', borderRadius: '10px', padding: '13px 28px', cursor: 'pointer', letterSpacing: '.1px', transition: 'opacity .15s' }}
        onMouseOver={(event) => { event.currentTarget.style.opacity = '.85'; }} onMouseOut={(event) => { event.currentTarget.style.opacity = '1'; }}>{' Begin MLS Entry '}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>{' '}</button>
    </div>
  );
}

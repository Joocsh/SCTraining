/* ══════════════════════════════════════════════════════════
   MLS Practice: the field helpers of roles/transaction-coordinator.html
   (vaf, cafPR, caRadio, caCheck) and the pieces every state's form shares
   (the Editor, the Photos and the Rooms of Texas and New York).

   Every form section is a function of one context, c:
     c.A        the page's actions
     c.M        E.mls, the panel's part of the store
     c.left(id, max)   what a character counter shows ("Characters remaining")
   The form keeps its values in the page itself, as the plain page did:
   inputs are uncontrolled, saved and restored by id (mlsSaveForm).
   ══════════════════════════════════════════════════════════ */
import { Fragment } from 'react';
import { cx } from '../../engine.jsx';

const ENT = { '&amp;': '&', '&mdash;': '—', '&middot;': '·', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
/* a label as the HTML parser read it */
export const dec = (s) => String(s == null ? '' : s).replace(/&(amp|mdash|middot|lt|gt|quot|#39);/g, (m) => ENT[m]);

const Star = ({ req }) => (req ? <>{' '}<span style={{ color: '#d2452f' }}>*</span></> : null);

/* vaf(id, label, val, req, type, opts, hint); x carries what rein-va-form.js
   added to vaf's markup: x.max (maxlength), x.auto (read-only, filled in by
   REIN) and x.dataMax (the "Up to N" limit of a multiselect, data-max) */
export function vaf(c, id, label, val, req, type, opts, hint, x = {}) {
  const M = c.M;
  let input;
  if (type === 'select') {
    const list = opts || [];
    input = (
      <select id={'vf-' + id} className="lc-rein-input" defaultValue={list.includes(val) ? val : undefined} maxLength={x.max || undefined}>
        {list.map((o, i) => <option key={i}>{o}</option>)}
      </select>
    );
  } else if (type === 'multiselect') {
    const selected = Array.isArray(val) ? val : (val ? [val] : []);
    input = (
      <div className="rein-ms" id={'vf-' + id} data-max={x.dataMax != null ? String(x.dataMax) : undefined}>
        {(opts || []).map((o, i) => <label className="rein-ms-opt" key={i}><input type="checkbox" value={o} defaultChecked={selected.includes(o)} />{' ' + o}</label>)}
      </div>
    );
  } else if (type === 'toggle') {
    const isYes = val === 'Yes' || val === true;
    const on = (M.tog[id] || (isYes ? 'Yes' : 'No'));
    input = (
      <div className="rein-toggle" id={'vf-' + id}>
        <button type="button" className={cx('rein-toggle-btn', on === 'Yes' && 'active')} onClick={() => c.A.vaToggle(id, 'Yes')}>Yes</button>
        <button type="button" className={cx('rein-toggle-btn', on === 'No' && 'active')} onClick={() => c.A.vaToggle(id, 'No')}>No</button>
        {/* (a hidden input's value is its attribute: React sets it on every drawing, so it is kept in the store) */}
        <input type="hidden" id={'vf-' + id + '-val'} defaultValue={M.hid['vf-' + id + '-val'] || (isYes ? 'Yes' : 'No')} />
      </div>
    );
  } else if (type === 'textarea') {
    /* (fixed on both pages: the counter counts, from the limit the hint names) */
    const max = hint && hint.includes('char') ? (hint.match(/\d+/g) || ['']).pop() : '';
    input = (
      <>
        <textarea id={'vf-' + id} className="lc-rein-textarea" placeholder={val || ''} defaultValue={val || ''} maxLength={x.max || undefined}
          onInput={max ? () => c.A.vaCountChars(id, +max) : undefined}></textarea>
        {hint && hint.includes('char') ? <div className="rein-charcount" id={'vf-' + id + '-cnt'}>Characters remaining: {max ? c.left(id, +max) : ''}</div> : null}
      </>
    );
  } else {
    input = (
      <input type={type || 'text'} id={'vf-' + id} className="lc-rein-input" defaultValue={val || ''} placeholder="" maxLength={x.max || undefined}
        readOnly={x.auto || undefined} tabIndex={x.auto ? -1 : undefined} style={x.auto ? { background: '#eef2f6' } : undefined} />
    );
  }
  const flash = M.flash['vf-' + id];
  return (
    <div className="lc-field" key={id}>
      <label>{dec(label)}<Star req={req} /></label>
      {input}
      {hint ? <span className="hint" style={{ fontSize: '11px', color: flash ? '#d2452f' : 'var(--v-muted)' }}>{flash ? 'Up to ' + flash + ' only' : hint}</span> : null}
    </div>
  );
}

/* ── CA field helpers ── */
export function caRadio(c, id, label, opts, val, req) {
  return (
    <div className="lc-field" key={id}>
      <label>{dec(label)}<Star req={req} /></label>
      <div className="ca-radio-group">
        {opts.map((o, i) => <label className="ca-radio-opt" key={i}><input type="radio" name={'caf-' + id} value={o} defaultChecked={o === val} />{' ' + o}</label>)}
      </div>
    </div>
  );
}
export function caCheck(c, id, label, opts) {
  return (
    <div className="lc-field lc-field-full" key={id}>
      <label>{dec(label)}</label>
      <div className="rein-ms" id={'caf-' + id}>
        {opts.map((o, i) => <label className="rein-ms-opt" key={i}><input type="checkbox" name={'caf-' + id} value={o} />{' ' + o}</label>)}
      </div>
    </div>
  );
}
export function cafPR(c, id, label, val, pr, req) {
  return (
    <div className="lc-field" key={id}>
      <label>{dec(label)}<Star req={req} /></label>
      <input type="text" id={'caf-' + id} className="lc-rein-input" defaultValue={val || ''} />{' '}
      {pr ? <div className="ca-pub-rec">Public Record: <span className="ca-pub-rec-val">{pr}</span></div> : null}
    </div>
  );
}

/* the result of Validate Listing (reinValidate / vaValidate) */
const CODE = { background: 'rgba(0,0,0,.06)', padding: '1px 5px', borderRadius: '4px', fontSize: '12px' };
export function Result({ r }) {
  if (!r) return null;
  if (r.missing.length) {
    return (
      <div className="lc-validate-result warn">
        <strong>{r.missing.length + (r.va ? ' required field(s) still empty:' : ' field(s) still needed:')}</strong><br />
        {r.missing.map((m, i) => <Fragment key={i}>{i ? ' ' : ''}<code style={CODE}>{m}</code></Fragment>)}
      </div>
    );
  }
  return r.va
    ? <div className="lc-validate-result ok"><strong>Every required field on the Data Input is filled in.</strong> Check each value against the document before you submit.</div>
    : <div className="lc-validate-result ok"><strong>Listing is complete and ready to submit.</strong> All required REIN MLS fields are filled in.</div>;
}

/* ── Editor (vaEditor / txEditor / nyEditor: they differ in two tips) ── */
const MUTED = { fontSize: '13px', color: 'var(--v-muted)', margin: '0 0 14px' };
const TIPS_BOX = { marginTop: '16px', padding: '14px 16px', background: 'var(--v-bg)', borderRadius: '10px', border: '1px solid var(--v-line)' };
const TIPS_HEAD = { fontSize: '12.5px', fontWeight: '700', color: 'var(--v-navy)', margin: '0 0 6px' };
const TIPS_LIST = { fontSize: '12.5px', color: 'var(--v-muted)', margin: '0', paddingLeft: '18px', lineHeight: '1.7' };
export function Editor({ c, mls, highlight }) {
  const M = c.M, A = c.A;
  return (
    <fieldset>
      <legend>Editor</legend>
      <p style={MUTED}>Compose your listing description here. Drafts are auto-saved to local storage.</p>
      <div className="va-editor-toolbar">
        <button type="button" className="va-ed-btn" onClick={() => A.vaEdCmd('bold')} title="Bold"><strong>B</strong></button>
        <button type="button" className="va-ed-btn" onClick={() => A.vaEdCmd('italic')} title="Italic"><em>I</em></button>
        <button type="button" className="va-ed-btn" onClick={() => A.vaEdCmd('underline')} title="Underline"><u>U</u></button>
        <span className="va-ed-sep"></span>
        <button type="button" className="va-ed-btn" onClick={() => A.vaEdCmd('insertUnorderedList')} title="Bullet list">&#8226; List</button>
        <button type="button" className="va-ed-btn" onClick={() => A.vaEdCmd('insertOrderedList')} title="Numbered list">1. List</button>
        <span className="va-ed-sep"></span>
        <button type="button" className="va-ed-btn" onClick={() => A.vaEdClear()} title="Clear">Clear</button>
        <button type="button" className="va-ed-btn va-ed-copy" onClick={() => A.vaEdCopy()} title="Copy text">{M.copyLabel}</button>
      </div>
      <div id="va-editor-body" className="va-editor-body" contentEditable="true" suppressContentEditableWarning onInput={() => A.vaEdSave()} placeholder="Start writing your listing description…"></div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '8px' }}>
        <span id="va-editor-charcount" style={{ fontSize: '12px', color: 'var(--v-muted)' }}>{M.edCount}</span>
        <span id="va-editor-saved" style={{ fontSize: '12px', color: 'var(--v-cyan-d)', display: M.edSaved ? undefined : 'none' }}>Saved ✓</span>
      </div>
      <div style={TIPS_BOX}>
        <p style={TIPS_HEAD}>Public Remarks Tips</p>
        <ul style={TIPS_LIST}>
          <li>No contact information (phone, email, agent name)</li>
          <li>Avoid Fair Housing-sensitive language (families, race, religion, etc.)</li>
          <li>{'Maximum 2,500 characters in ' + mls}</li>
          <li>{'Highlight unique features: ' + highlight}</li>
          <li>Close with a clear call to action</li>
        </ul>
      </div>
    </fieldset>
  );
}

/* ── Photos (vaPhotos / txPhotos / nyPhotos: they differ in the requirements) ── */
export function Photos({ c, title, last }) {
  const M = c.M, A = c.A;
  return (
    <fieldset>
      <legend>Photos</legend>
      <p style={MUTED}>Organize and review listing photos. In the live MLS you would upload photos directly from this screen.</p>
      <div className="va-photo-drop" id="va-photo-drop" onClick={() => A.vaPhotosPick()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => A.vaPhotosDrop(e)}>
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--v-muted)' }}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>
        <p style={{ margin: '10px 0 4px', fontWeight: '700', color: 'var(--v-navy)', fontSize: '14px' }}>Drag photos here or click to select</p>
        <p style={{ margin: '0', fontSize: '12.5px', color: 'var(--v-muted)' }}>JPG, PNG · Maximum 25 photos · First photo will be the main listing image</p>
        <input type="file" id="va-photo-input" accept="image/*" multiple style={{ display: 'none' }} onChange={(e) => A.vaPhotosAdd(e.currentTarget.files)} />
      </div>
      <div id="va-photo-grid" className="va-photo-grid">
        {M.photos.map((p, i) => (
          <div className="va-photo-thumb" title={p.name} key={p.n}>
            <img src={p.src} alt={p.name} />
            {i === 0 ? <span className="va-photo-main-badge">Main</span> : null}
            <button type="button" className="va-photo-remove" onClick={() => A.vaPhotosRemove(i)}>×</button>
          </div>
        ))}
      </div>
      <div id="va-photo-info" style={{ marginTop: '12px', fontSize: '12.5px', color: 'var(--v-muted)' }}>{M.photoInfo}</div>
      <div style={{ ...TIPS_BOX, marginTop: '20px' }}>
        <p style={TIPS_HEAD}>{title}</p>
        <ul style={TIPS_LIST}>
          <li>Minimum 1 exterior photo required to activate the listing</li>
          <li>Minimum recommended resolution: 1024 × 768 px</li>
          <li>No text, logos, watermarks, or contact information</li>
          <li>Photos must accurately represent the property at time of listing</li>
          <li>{last}</li>
        </ul>
      </div>
    </fieldset>
  );
}

/* ── Rooms of Texas and New York (vaRooms; the cards follow # of Rooms) ── */
const ROOM_TYPES = ['Bedroom', 'Bathroom', 'Full Bath', 'Half Bath', 'Kitchen', 'Living Room', 'Dining Room', 'Family Room', 'Great Room', 'Den', 'Office', 'Laundry', 'Utility', 'Foyer', 'Garage', 'Other'];
const ROOM_LEVELS = ['Basement', 'Lower', 'Main', 'Upper'];
export function Rooms({ c }) {
  const cards = [];
  for (let i = 1; i <= c.M.rooms; i++) {
    cards.push(
      <div className="rein-room-card" id={'room-card-' + i} key={i}>
        <div className="rein-room-num">{i}</div>
        <div className="lc-form-grid" style={{ flex: '1' }}>
          <div className="lc-field">
            <label>Type</label>
            <select id={'vf-room' + i + '-type'} className="lc-rein-input">
              <option value="">Select...</option>
              {ROOM_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="lc-field">
            <label>Level</label>
            <select id={'vf-room' + i + '-level'} className="lc-rein-input">
              <option value="">Select...</option>
              {ROOM_LEVELS.map((l) => <option key={l}>{l}</option>)}
            </select>
          </div>
          <div className="lc-field">
            <label>Dimensions</label>
            <input type="text" id={'vf-room' + i + '-dims'} className="lc-rein-input" placeholder="e.g. 12x14" />
          </div>
        </div>
      </div>
    );
  }
  return (
    <fieldset>
      <legend>Rooms</legend>
      {vaf(c, 'num-rooms', '# of Rooms', '4', true, 'number')}
      <div id="rein-rooms-list">{cards}</div>
      <button type="button" className="lc-mls-btn outline" style={{ marginTop: '12px' }} onClick={() => c.A.vaAddRoom()}>+ Add Room</button>
    </fieldset>
  );
}

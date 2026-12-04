/* ══════════════════════════════════════════════════════════
   MLS Entry Basics (was mls.html): one listing form per state, seeded
   from a real file with blanks to complete, then "Validate listing"
   scores the entry. Opens once the Introduction is finished (pages.txt:
   intro). #tx, #ca, #va, #ny in the address open that state.
   ══════════════════════════════════════════════════════════ */
import { Fragment, useState } from 'react';
import GuidePage from '../guides/parts.jsx';
import * as gen from './mls.gen.jsx';
import css from './mls.css?raw';
import { MLS } from './mls-data.js';
import { currentUser, setModeScore } from '../../../lib/core.js';

const REQUIRED = ['status', 'price', 'type', 'street', 'city', 'st', 'zip', 'county', 'beds', 'bathsF', 'sqft', 'year', 'remarks'];
const DEMO = { beds: '4', bathsF: '3', bathsH: '1', sqft: '2450', lot: '6,000 sqft', year: '2019', garage: '2 / Attached', stories: '2', hoafee: '95' };

/* one field: a select when it has options, else an input; blanks ask to be completed */
function F({ id, label, val, hint = '', blank = false, opts = null }) {
  return (
    <div className="field ">
      <label>{label}{blank ? <>{' '}<span className="hint">(complete this)</span></> : null}</label>
      {opts
        ? <select id={'f-' + id} defaultValue={opts.includes(val) ? val : undefined}>{opts.map((o) => <option key={o}>{o}</option>)}</select>
        : <input id={'f-' + id} defaultValue={val} placeholder={blank ? '— enter from listing —' : ''} />}
      {hint ? <span className="hint">{hint}</span> : null}
    </div>
  );
}

/* what the form holds for one state; a new state starts it over, as the plain page rebuilt it */
function ListingForm({ k }) {
  const d = MLS[k], f = d.fields, B = (id) => d.blanks.includes(id);
  const field = (id) => document.getElementById('f-' + id);
  const [sample, setSample] = useState(false);
  const [result, setResult] = useState(null);
  const val = (id) => { const el = field(id); return ((el && el.value) || '').trim(); };

  function validate() {
    let filled = 0;
    const missing = [];
    REQUIRED.forEach((id) => { if (val(id)) filled++; else missing.push(id); });
    const warn = [];
    const price = val('price');
    if (price && !/^\d+$/.test(price)) warn.push('List Price should be whole dollars with no commas or $ sign.');
    const rem = val('remarks');
    if (rem && rem.length < 40) warn.push('Public remarks look short — aim for a few descriptive sentences.');
    setResult({ pct: Math.round(filled / REQUIRED.length * 100), missing, warn });
    const me = currentUser();
    if (me) setModeScore(me.id, 'general', 'mls', filled, REQUIRED.length);
  }
  /* demo values for the blanks still empty, then validate */
  function fill() {
    d.blanks.forEach((id) => {
      if (id === 'remarks') { field('remarks').value = d.sampleRemarks; return; }
      const el = field(id);
      if (el && !el.value && DEMO[id] !== undefined) el.value = DEMO[id];
    });
    validate();
  }

  const ok = result && result.pct === 100 && !result.warn.length;
  return (
    <>
      <div className="scorebar"><span className="chip">{d.flag + ' · ' + d.state}</span><span className="chip">{d.form}</span>{' '}
        <span className="chip" id="ms-comp">{'Completeness: ' + (result ? result.pct + '%' : '—')}</span></div>
      <fieldset><legend>Listing Status &amp; Price</legend><div className="form-grid">
        <F id="status" label="Status" val={f.status} opts={['Active', 'Coming Soon', 'Pending', 'Under Contract']} />
        <F id="price" label="List Price ($)" val={f.price} hint="Whole dollars, no commas" blank={B('price')} />
        <F id="terms" label="Acceptable Terms" val={f.terms} />
        <F id="type" label="Property Type" val={f.type} />
      </div></fieldset>
      <fieldset><legend>Location</legend><div className="form-grid">
        <div className="field full"><label>Street Address</label><input id="f-street" defaultValue={f.street} /></div>
        <F id="city" label="City" val={f.city} />
        <F id="st" label="State" val={f.st} />
        <F id="zip" label="Zip" val={f.zip} />
        <F id="county" label="County" val={f.county} />
        <F id="subdivision" label="Subdivision / Community" val={f.subdivision} />
        <F id="parcel" label="Parcel / Legal / Tax ID" val={f.parcel} />
        <F id="schools" label="School District" val={f.schools} />
      </div></fieldset>
      <fieldset><legend>Property Details</legend><div className="form-grid">
        <F id="beds" label="Bedrooms" val={f.beds} blank={B('beds')} />
        <F id="bathsF" label="Full Baths" val={f.bathsF} blank={B('bathsF')} />
        <F id="bathsH" label="Half Baths" val={f.bathsH} blank={B('bathsH')} />
        <F id="sqft" label="Living Area (sqft)" val={f.sqft} blank={B('sqft')} />
        <F id="lot" label="Lot Size" val={f.lot} blank={B('lot')} />
        <F id="year" label="Year Built" val={f.year} blank={B('year')} />
        <F id="garage" label="Garage" val={f.garage} blank={B('garage')} />
        <F id="stories" label="Stories" val={f.stories} blank={B('stories')} />
        <F id="hoa" label="HOA?" val={f.hoa} opts={['Yes', 'No']} />
        <F id="hoafee" label="HOA Fee ($/mo)" val={f.hoafee} hint="Enter 0 if none" blank={B('hoafee')} />
      </div></fieldset>
      <fieldset><legend>Transaction Parties (training reference)</legend><div className="form-grid">
        <F id="seller" label="Seller" val={f.seller} />
        <F id="buyers" label="Buyer(s) under contract" val={f.buyers} />
      </div></fieldset>
      <fieldset><legend>Public Remarks</legend>
        <p className="small muted">Write a compelling listing description (no fair-housing-sensitive language, no contact info in public remarks).</p>
        <textarea className="answer" id="f-remarks" placeholder="Describe the home's best features..." defaultValue={f.remarks}></textarea>
        <div style={{ marginTop: '10px' }}><button type="button" className="btn sm outline" onClick={() => setSample(true)}>Reveal a sample description</button></div>
        <div id="ms-sample" className="reveal">{sample ? <>
          <div className="prompt"><span className="lbl">SAMPLE PUBLIC REMARKS</span>{d.sampleRemarks}</div>
          <p className="small muted">{'Tip: ask Claude — "Write MLS public remarks for this ' + d.state + ' listing in under 400 characters, highlighting [features]. Avoid fair-housing-sensitive language."'}</p>
        </> : null}</div>
      </fieldset>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '8px' }}>
        <button type="button" className="btn" onClick={validate}>Validate listing</button>
        <button type="button" className="btn outline" onClick={fill}>Auto-fill blanks (demo)</button>
      </div><div id="ms-result" style={{ marginTop: '12px' }}>{result ? (
        <div className={'callout ' + (ok ? '' : 'warn')}>
          <b>{result.pct + '% of required fields complete.'}</b>
          {result.missing.length ? <><br />{'Still needed: '}{result.missing.map((m, i) => <Fragment key={m}>{i ? ' ' : ''}<span className="kbd">{m}</span></Fragment>)}</> : null}
          {result.warn.length ? <><br />{result.warn.map((w, i) => <Fragment key={i}>{i ? <br /> : null}{w}</Fragment>)}</> : null}
          {ok ? <><br />Listing is ready to submit. Nicely done!</> : null}
        </div>) : null}</div>
    </>
  );
}

export default function Mls() {
  const [k, setK] = useState(() => { const h = window.location.hash.replace('#', ''); return MLS[h] ? h : 'tx'; });
  /* every tab click draws a blank form, the open state's tab too (as the plain page did) */
  const [round, setRound] = useState(0);
  const pick = (key) => { setK(key); setRound((r) => r + 1); };
  const slots = {
    'ms-tabs': { children: Object.entries(MLS).map(([key, d]) => (
      <button key={key} type="button" className={'tab' + (key === k ? ' active' : '')} onClick={() => pick(key)}>{d.state}</button>
    )) },
    'ms-form': { 'data-k': k, onSubmit: (e) => e.preventDefault(), children: <ListingForm key={k + round} k={k} /> }
  };
  return <GuidePage gen={gen} css={css} slots={slots} />;
}

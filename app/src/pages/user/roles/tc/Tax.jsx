/* ══════════════════════════════════════════════════════════
   Transaction Coordinator: Tax Records (#panel-tax) and the "Practice the
   X MLS entry" links of the reference library (tcGoMLSVA/TX/CA/NY).
   taxSearch wrote #tax-result anew each time (T.v keys it). The values of
   a record are plain text (the page put them in its HTML as they were).

   Fixed here and on the plain page:
   · "Back to Listing" reopens the MLS form at once: before, closing Tax
     Records brought the start screen back before the form opened, and the
     start screen hid it;
   · an address with no record is shown as typed, not read as HTML.
   ══════════════════════════════════════════════════════════ */
import { cx } from '../engine.jsx';
import { TAX_RECORDS } from './data.js';

const NB = ' · ';
const byId = (id) => document.getElementById(id);

export function taxActions(E, A) {
  const T = E.tc.tax;
  if (T.btn === undefined) T.btn = 'none';
  const draw = () => E.draw();
  /* PANEL_ON_OPEN.tax */
  A.taxOnOpen = () => {
    T.fromMls = !!E.mls && E.mls.view === 'form';
    T.btn = T.fromMls ? '' : 'none';
    draw();
  };
  A.taxBackToMls = () => {
    A.closePanel('tax');
    A.showPanelOnly('mls');
  };
  A.taxFill = (addr, state) => {
    byId('tax-address-input').value = addr;
    byId('tax-state-sel').value = state;
    A.taxSearch();
  };
  A.taxSearch = () => {
    const addr = (byId('tax-address-input').value || '').trim();
    T.v++;
    if (!addr) { T.snap = { empty: true }; draw(); return; }
    const low = addr.toLowerCase();
    const key = (low.includes('maplehurst') || addr.includes('4232')) ? 'maplehurst'
      : (low.includes('edinburgh') || addr.includes('139')) ? 'edinburgh'
        : (low.includes('mcdonough') || addr.includes('2931')) ? 'mcdonough'
          : (low.includes('braintree') || addr.includes('15 braintree')) ? 'braintree' : null;
    T.snap = key ? { key } : { miss: addr };
    T.btn = T.fromMls ? '' : 'none';
    draw();
  };
  /* the reference library's links to a state's MLS entry */
  const goMls = (st, fn, id) => {
    A.openPanel('mls');
    setTimeout(() => {
      A.mlsSelectState(st);
      setTimeout(() => A[fn](id), 100);
    }, 150);
  };
  A.tcGoMLSVA = () => goMls('va', 'mlsSelectProp', 'maplehurst');
  A.tcGoMLSTX = () => goMls('tx', 'mlsSelectProp', 'mcdonough');
  A.tcGoMLSCA = () => goMls('ca', 'mlsShowPropDetail', 'edinburgh');
  A.tcGoMLSNY = () => goMls('ny', 'mlsSelectProp', 'braintree');
}

const Chips = ({ A }) => (
  <>
    <button className="tax-chip" onClick={() => A.taxFill('4232 Maplehurst Road', 'va')}><span className="tax-chip-state">VA</span> 4232 Maplehurst Road</button>{' '}
    <button className="tax-chip" onClick={() => A.taxFill('139 S Edinburgh Ave', 'ca')}><span className="tax-chip-state">CA</span> 139 S Edinburgh Ave</button>{' '}
    <button className="tax-chip" onClick={() => A.taxFill('2931 McDonough Way', 'tx')}><span className="tax-chip-state">TX</span> 2931 McDonough Way</button>{' '}
    <button className="tax-chip" onClick={() => A.taxFill('15 Braintree Crescent', 'ny')}><span className="tax-chip-state">NY</span> 15 Braintree Crescent</button>
  </>
);

const Row = ({ l, v, vs }) => (
  <div className="tax-record-row"><span className="tax-record-lbl">{l}</span><span className="tax-record-val" style={vs}>{v}</span></div>
);
const Section = ({ title, wide, children }) => (
  <div className="tax-record-section" style={wide ? { gridColumn: '1/-1' } : undefined}>
    <div className="tax-record-section-title">{title}</div>
    {children}
  </div>
);
const NONE = { fontSize: '12.5px', color: 'var(--v-muted)' };

function Extra({ rec, x }) {
  return (
    <>
      <Section title="Legal Description" wide>
        <div style={{ fontSize: '12.5px', color: 'var(--v-ink)', lineHeight: '1.6', padding: '4px 0' }}>{x.legal}</div>
        {x.owner ? <Row l="Owner of Record" v={x.owner} /> : null}
        {x.sellingFirm ? <Row l="Selling Firm" v={x.sellingFirm} /> : null}
        {x.listingFirm ? <Row l="Listing Firm" v={x.listingFirm} /> : null}
        {x.sellingAgent ? <Row l="Selling Agent" v={x.sellingAgent} /> : null}
        {x.listingAgent ? <Row l="Listing Agent" v={x.listingAgent} /> : null}
      </Section>
      <Section title="Location &amp; Jurisdiction">
        <Row l="County" v={x.county} />
        <Row l="City" v={x.city} />
        <Row l="Zip / Tract" v={x.zip + ' ' + NB + ' Census ' + x.censusTract} />
        <Row l="Council District" v={x.councilDistrict} />
        <Row l="Zoning" v={rec.zoning || '—'} />
        <Row l="Flood Zone" v={x.floodZone} />
        <Row l="Seismic Zone" v={x.seismicZone} />
        <Row l="Fire District" v={x.fireDistrict} />
      </Section>
      <Section title="Schools">
        <Row l="District" v={x.schoolDistrict} />
        <Row l="Elementary" v={x.elementarySchool} />
        <Row l="Middle" v={x.middleSchool} />
        <Row l="High School" v={x.highSchool} />
      </Section>
      <Section title="Lot Details">
        <Row l="Dimensions" v={x.lotDim} />
        <Row l="Sq. Ft." v={x.lotSF} />
        <Row l="Acreage" v={x.lotAcres} />
        <Row l="Units on Lot" v={x.units} />
      </Section>
      <Section title="Interior &amp; Systems">
        <Row l="Fireplaces" v={x.fireplaces} />
        <Row l="Pool / Spa" v={x.pool + ' / ' + x.spa} />
        <Row l="A/C" v={x.ac} />
        <Row l="Heat" v={x.heat} />
        <Row l="Laundry" v={x.laundry} />
      </Section>
      <Section title="Utilities">
        <Row l="Electric / Gas" v={x.utilities} />
        <Row l="Water" v={x.water} />
        <Row l="Internet" v={x.internet} />
        {x.mud ? <Row l="MUD" v={x.mud} /> : null}
      </Section>
      <Section title="HOA / Fees">
        <Row l="HOA" v={x.hoa} />
        <Row l="Mello-Roos" v={x.melloRoos} />
        <Row l="Senior Community" v={x.seniorCommunity} />
      </Section>
      <Section title="Complete Sale History" wide>
        {x.saleHistory && !x.saleHistory.length
          ? <p style={NONE}>No sale history in the case file.</p>
          : x.saleHistory
            ? x.saleHistory.map((s, i) => (
              <div key={i} className="tax-record-row" style={{ flexDirection: 'column', gap: '2px', alignItems: 'flex-start', padding: '8px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                  <span className="tax-record-lbl">{s.date}</span>{' '}
                  <span className="tax-record-val" style={{ fontWeight: '700' }}>{s.price}</span>
                </div>{' '}
                <div style={{ fontSize: '11.5px', color: 'var(--v-muted)' }}>{s.buyer + ' ← ' + s.seller + ' ' + NB + ' Doc #' + s.docNo}</div>
              </div>
            ))
            : <Row l="Last Sale" v={rec.lastSale + ' — ' + rec.lastPrice} />}
      </Section>
      <Section title="Permit History" wide>
        {x.permitHistory && x.permitHistory.length
          ? x.permitHistory.map((p, i) => (
            <div key={i} className="tax-record-row">
              <span className="tax-record-lbl">{p.date + ' · ' + p.type}</span>{' '}
              <span className="tax-record-val" style={{ fontSize: '11.5px' }}>{p.permit + ' '}<span style={{ color: '#2e7d32', fontWeight: '700' }}>{p.status}</span></span>
            </div>
          ))
          : <p style={NONE}>No permit history on file.</p>}
      </Section>
    </>
  );
}

function Record({ rec }) {
  const x = rec.extra || null;
  return (
    <div className="tax-record-card">
      <div className="tax-record-header">
        <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '.7px', textTransform: 'uppercase', color: '#8fa3b8', marginBottom: '6px' }}>Public Tax Record</div>
        <div className="tax-record-addr">{rec.addr}</div>
        <div className="tax-record-sub">{rec.city + ' ' + NB + ' APN ' + rec.parcel + (rec.subdivision ? ' ' + NB + ' ' + rec.subdivision : '')}</div>
      </div>
      <div className="tax-record-body">
        <Section title="Structure">
          <Row l="Type" v={rec.type} />
          <Row l="Style" v={rec.style} />
          <Row l="Year Built" v={rec.year} />
          <Row l="Living Area" v={rec.sqft + ' sqft'} />
          <Row l="Lot Size" v={rec.lot} />
          <Row l="Stories" v={rec.stories} />
          {rec.zoning ? <Row l="Zoning" v={rec.zoning} /> : null}
        </Section>
        <Section title="Materials &amp; Features">
          <Row l="Bedrooms / Baths" v={rec.bedrooms + ' bd / ' + rec.baths + ' ba'} />
          <Row l="Garage" v={rec.garage} />
          <Row l="Exterior" v={rec.exterior} />
          <Row l="Foundation" v={rec.foundation} />
          <Row l="Roof" v={rec.roof} />
          <Row l="Floors" v={rec.floors} />
        </Section>
        <Section title={'Assessment ' + rec.taxYear}>
          <Row l="Land" v={rec.assessedLand} />
          <Row l="Improvements" v={rec.assessedImpr} />
          <Row l="Total Assessed" v={rec.assessedTotal} />
          <Row l="Annual Taxes" v={rec.taxes} />
        </Section>
        <Section title="Last Sale">
          <Row l="Date" v={rec.lastSale} />
          <Row l="Price" v={rec.lastPrice} />
        </Section>
        {x ? <Extra rec={rec} x={x} /> : null}
      </div>
      <div className="tax-record-footer">{'Source: county assessor / public records ' + NB + ' Training purposes only'}</div>
    </div>
  );
}

function Result({ A, snap }) {
  if (!snap) return null;
  if (snap.empty) return <p style={{ fontSize: '13.5px', color: '#8fa3b8', marginTop: '8px' }}>Enter an address above to look up the record.</p>;
  if (snap.miss != null) {
    return (
      <>
        <div style={{ background: '#fff', border: '1.5px solid #e8eef5', borderRadius: '14px', padding: '20px 22px', marginBottom: '16px' }}>
          <div style={{ fontSize: '12px', fontWeight: '700', letterSpacing: '.5px', textTransform: 'uppercase', color: '#8fa3b8', marginBottom: '10px' }}>Training records available for</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <Chips A={A} />
          </div>
        </div>{' '}
        <div className="tax-record-card" style={{ opacity: '.4' }}>
          <div className="tax-record-header"><div className="tax-record-addr">{snap.miss}</div><div className="tax-record-sub">No training record on file for this address</div></div>
        </div>
      </>
    );
  }
  return <Record rec={TAX_RECORDS[snap.key]} />;
}

export function TaxPanel({ E, A }) {
  const T = E.tc.tax;
  return (
    <div className={cx('lc-panel', A.isOpen('tax') && 'open')} id="panel-tax">
      <div className="lc-panel-header">
        <button className="lc-panel-back" onClick={() => A.closePanel('tax')}>Back</button>
        {' '}<span className="lc-panel-title">Tax Records</span>
        {' '}<button className="lc-mls-btn outline" id="tax-back-to-mls-btn" style={{ marginLeft: 'auto', display: T.btn || undefined, padding: '6px 14px', fontSize: '13px' }} onClick={A.taxBackToMls}>Back to Listing &rarr;</button>
      </div>
      {' '}<div className="lc-panel-body" style={{ maxWidth: '780px', margin: '0 auto', padding: '32px 24px 80px' }}>
        <p style={{ fontSize: '13px', color: '#8fa3b8', margin: '0 0 20px', lineHeight: '1.6' }}>Look up public tax records for any practice property. Pull building details, dimensions, assessed value, and permit history to use as reference while filling in the MLS form.</p>
        {' '}<div className="tax-search-bar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          {' '}<input type="text" id="tax-address-input" className="tax-search-input" placeholder="Type a property address" onKeyDown={(e) => { if (e.key === 'Enter') A.taxSearch(); }} />
          {' '}<select id="tax-state-sel" className="tax-state-sel">
            <option value="va">Virginia</option>
            <option value="tx">Texas</option>
            <option value="ca">California</option>
            <option value="ny">New York</option>
          </select>
          {' '}<button type="button" className="tax-search-btn" onClick={A.taxSearch}>Search</button>
        </div>
        {' '}<div className="tax-chips">
          <span style={{ fontSize: '11.5px', fontWeight: '600', color: '#b0c0cf', alignSelf: 'center' }}>Quick access</span>
          {' '}<button className="tax-chip" onClick={() => A.taxFill('4232 Maplehurst Road', 'va')}>
            {' '}<span className="tax-chip-state">VA</span>
            {' 4232 Maplehurst Road '}
          </button>
          {' '}<button className="tax-chip" onClick={() => A.taxFill('139 S Edinburgh Ave', 'ca')}>
            {' '}<span className="tax-chip-state">CA</span>
            {' 139 S Edinburgh Ave '}
          </button>
          {' '}<button className="tax-chip" onClick={() => A.taxFill('2931 McDonough Way', 'tx')}>
            {' '}<span className="tax-chip-state">TX</span>
            {' 2931 McDonough Way '}
          </button>
          {' '}<button className="tax-chip" onClick={() => A.taxFill('15 Braintree Crescent', 'ny')}>
            {' '}<span className="tax-chip-state">NY</span>
            {' 15 Braintree Crescent '}
          </button>
        </div>
        {' '}<div id="tax-result" style={{ marginTop: '28px' }}><Result key={T.v} A={A} snap={T.snap} /></div>
      </div>
    </div>
  );
}

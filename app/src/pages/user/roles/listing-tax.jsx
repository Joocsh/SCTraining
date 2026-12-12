/* ══════════════════════════════════════════════════════════
   Listing Coordinator: Tax Records (taxSearch of roles/listing-coordinator.html).
   The search reads the address box; the record found is drawn again on
   each search (E.lc.tax.v).
   ══════════════════════════════════════════════════════════ */
import { Fragment } from 'react';
import { cx } from './engine.jsx';
import { TAX_RECORDS } from './listing-tax-data.js';

const DOT = '  ·  ';

export function taxActions(E, A, h) {
  const T = E.lc.tax;
  h.taxFill = (addr, state) => {
    document.getElementById('tax-address-input').value = addr;
    document.getElementById('tax-state-sel').value = state;
    h.taxSearch();
  };
  h.taxSearch = () => {
    const addr = (document.getElementById('tax-address-input').value || '').trim();
    T.addr = addr;
    if (addr) {
      const low = addr.toLowerCase();
      const isMaplehurst = low.includes('maplehurst') || addr.includes('4232');
      const isEdinburgh = low.includes('edinburgh') || addr.includes('139');
      const isMcdonough = low.includes('mcdonough') || addr.includes('2931');
      const isBraintree = low.includes('braintree') || addr.includes('15 braintree');
      T.key = isMaplehurst ? 'maplehurst' : isEdinburgh ? 'edinburgh' : isMcdonough ? 'mcdonough' : isBraintree ? 'braintree' : null;
    }
    T.v++;
    E.draw();
  };
  /* taxBackToMls: its button never shows in the shell (openPanel no longer marked a visit from the MLS form) */
  h.taxBackToMls = () => { A.closePanel('tax'); setTimeout(() => A.show('mls'), 50); };
  return h;
}

const Row = ({ lbl, children }) => <div className="tax-record-row"><span className="tax-record-lbl">{lbl}</span><span className="tax-record-val">{children}</span></div>;

function Extra({ rec, x }) {
  let saleRows;
  if (x.saleHistory && !x.saleHistory.length) saleRows = <p style={{ fontSize: '12.5px', color: 'var(--v-muted)' }}>No sale history in the case file.</p>;
  else if (x.saleHistory) {
    saleRows = x.saleHistory.map((s, i) => (
      <div key={i} className="tax-record-row" style={{ flexDirection: 'column', gap: '2px', alignItems: 'flex-start', padding: '8px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
          <span className="tax-record-lbl">{s.date}</span>{' '}
          <span className="tax-record-val" style={{ fontWeight: '700' }}>{s.price}</span>
        </div>
        <div style={{ fontSize: '11.5px', color: 'var(--v-muted)' }}>{s.buyer + ' ← ' + s.seller + DOT + 'Doc #' + s.docNo}</div>
      </div>
    ));
  } else saleRows = <Row lbl="Last Sale">{rec.lastSale + ' — ' + rec.lastPrice}</Row>;
  const permitRows = x.permitHistory ? x.permitHistory.map((p, i) => (
    <div key={i} className="tax-record-row">
      <span className="tax-record-lbl">{p.date + ' · ' + p.type}</span>{' '}
      <span className="tax-record-val" style={{ fontSize: '11.5px' }}>{p.permit + ' '}<span style={{ color: '#2e7d32', fontWeight: '700' }}>{p.status}</span></span>
    </div>
  )) : null;
  return (
    <>
      <div className="tax-record-section" style={{ gridColumn: '1/-1' }}>
        <div className="tax-record-section-title">Legal Description</div>
        <div style={{ fontSize: '12.5px', color: 'var(--v-ink)', lineHeight: '1.6', padding: '4px 0' }}>{x.legal}</div>
        {x.owner ? <Row lbl="Owner of Record">{x.owner}</Row> : null}
        {x.sellingFirm ? <Row lbl="Selling Firm">{x.sellingFirm}</Row> : null}
        {x.listingFirm ? <Row lbl="Listing Firm">{x.listingFirm}</Row> : null}
        {x.sellingAgent ? <Row lbl="Selling Agent">{x.sellingAgent}</Row> : null}
        {x.listingAgent ? <Row lbl="Listing Agent">{x.listingAgent}</Row> : null}
      </div>
      <div className="tax-record-section">
        <div className="tax-record-section-title">Location &amp; Jurisdiction</div>
        <Row lbl="County">{x.county}</Row>
        <Row lbl="City">{x.city}</Row>
        <Row lbl="Zip / Tract">{x.zip + DOT + 'Census ' + x.censusTract}</Row>
        <Row lbl="Council District">{x.councilDistrict}</Row>
        <Row lbl="Zoning">{rec.zoning || '—'}</Row>
        <Row lbl="Flood Zone">{x.floodZone}</Row>
        <Row lbl="Seismic Zone">{x.seismicZone}</Row>
        <Row lbl="Fire District">{x.fireDistrict}</Row>
      </div>
      <div className="tax-record-section">
        <div className="tax-record-section-title">Schools</div>
        <Row lbl="District">{x.schoolDistrict}</Row>
        <Row lbl="Elementary">{x.elementarySchool}</Row>
        <Row lbl="Middle">{x.middleSchool}</Row>
        <Row lbl="High School">{x.highSchool}</Row>
      </div>
      <div className="tax-record-section">
        <div className="tax-record-section-title">Lot Details</div>
        <Row lbl="Dimensions">{x.lotDim}</Row>
        <Row lbl="Sq. Ft.">{x.lotSF + ' sq. ft.'}</Row>
        <Row lbl="Acreage">{x.lotAcres + ' acres'}</Row>
        <Row lbl="Units on Lot">{x.units}</Row>
      </div>
      <div className="tax-record-section">
        <div className="tax-record-section-title">Interior &amp; Systems</div>
        <Row lbl="Fireplaces">{x.fireplaces}</Row>
        <Row lbl="Pool / Spa">{x.pool + ' / ' + x.spa}</Row>
        <Row lbl="A/C">{x.ac}</Row>
        <Row lbl="Heat">{x.heat}</Row>
        <Row lbl="Laundry">{x.laundry}</Row>
      </div>
      <div className="tax-record-section">
        <div className="tax-record-section-title">Utilities</div>
        <Row lbl="Electric / Gas">{x.utilities}</Row>
        <Row lbl="Water">{x.water}</Row>
        <Row lbl="Internet">{x.internet}</Row>
        {x.mud ? <Row lbl="MUD">{x.mud}</Row> : null}
      </div>
      <div className="tax-record-section">
        <div className="tax-record-section-title">HOA / Fees</div>
        <Row lbl="HOA">{x.hoa}</Row>
        <Row lbl="Mello-Roos">{x.melloRoos}</Row>
        <Row lbl="Senior Community">{x.seniorCommunity}</Row>
      </div>
      <div className="tax-record-section" style={{ gridColumn: '1/-1' }}>
        <div className="tax-record-section-title">Complete Sale History</div>
        {saleRows}
      </div>
      <div className="tax-record-section" style={{ gridColumn: '1/-1' }}>
        <div className="tax-record-section-title">Permit History (LADBS)</div>
        {permitRows}
      </div>
    </>
  );
}

function TaxResult({ T }) {
  if (!T.addr) return <p style={{ color: 'var(--v-muted)' }}>Enter a property address to search.</p>;
  const rec = T.key ? TAX_RECORDS[T.key] : null;
  if (!rec) {
    /* (the plain page wrote the typed address in as markup; here it shows as typed) */
    return (
      <>
        <div className="lc-callout-warn" style={{ marginBottom: '16px', fontSize: '13px' }}>
          <strong>Training mode:</strong>{' Full record data is available for '}<strong>4232 Maplehurst Road</strong>{' (VA), '}<strong>139 S Edinburgh Ave</strong>{' (CA), '}
          <strong>2931 McDonough Way</strong>{' (TX), and '}<strong>15 Braintree Crescent</strong>{' (NY). For other properties, use the official county portals below.'}</div>
        <div className="tax-record-card" style={{ opacity: '.5' }}>
          <div className="tax-record-header"><div className="tax-record-addr">{T.addr}</div><div className="tax-record-sub">No training record on file</div></div>
        </div>
      </>
    );
  }
  const x = rec.extra || null;
  return (
    <div className="tax-record-card">
      <div className="tax-record-header">
        <div className="tax-record-addr">{rec.addr}</div>
        <div className="tax-record-sub">{rec.city + DOT + 'APN: ' + rec.parcel + (rec.subdivision ? DOT + rec.subdivision : '')}</div>
      </div>
      <div className="tax-record-body">
        <div className="tax-record-section">
          <div className="tax-record-section-title">Structure</div>
          <Row lbl="Type">{rec.type}</Row>
          <Row lbl="Style">{rec.style}</Row>
          <Row lbl="Year Built">{rec.year}</Row>
          <Row lbl="Living Area">{rec.sqft + ' sq. ft.'}</Row>
          <Row lbl="Lot Size">{rec.lot}</Row>
          <Row lbl="Stories">{rec.stories}</Row>
          {rec.zoning ? <Row lbl="Zoning">{rec.zoning}</Row> : null}
        </div>
        <div className="tax-record-section">
          <div className="tax-record-section-title">Materials &amp; Features</div>
          <Row lbl="Floor Type">{rec.floors}</Row>
          <Row lbl="Exterior">{rec.exterior}</Row>
          <Row lbl="Foundation">{rec.foundation}</Row>
          <Row lbl="Roof">{rec.roof}</Row>
          <Row lbl="Bedrooms / Baths">{rec.bedrooms + ' bd / ' + rec.baths + ' ba'}</Row>
          <Row lbl="Garage">{rec.garage}</Row>
        </div>
        <div className="tax-record-section">
          <div className="tax-record-section-title">Last Sale</div>
          <Row lbl="Date">{rec.lastSale}</Row>
          <Row lbl="Price">{rec.lastPrice}</Row>
        </div>
        <div className="tax-record-section">
          <div className="tax-record-section-title">{'Assessment ' + rec.taxYear}</div>
          <Row lbl="Land Value">{rec.assessedLand}</Row>
          <Row lbl="Improvements">{rec.assessedImpr}</Row>
          <Row lbl="Total Assessed">{rec.assessedTotal}</Row>
          <Row lbl="Annual Taxes">{rec.taxes}</Row>
        </div>
        {x ? <Extra rec={rec} x={x} /> : null}
      </div>
      <div className="tax-record-footer">Source: Los Angeles County Assessor / LADBS public records · Training purposes only</div>
    </div>
  );
}

const CHIPS = [['4232 Maplehurst Road', 'va', 'VA'], ['139 S Edinburgh Ave', 'ca', 'CA'], ['2931 McDonough Way', 'tx', 'TX'], ['15 Braintree Crescent', 'ny', 'NY']];

export function TaxPanel({ E, A, h }) {
  const T = E.lc.tax;
  return (
    <div className={cx('lc-panel', A.isOpen('tax') && 'open')} id="panel-tax">
      <div className="lc-panel-header"><button className="lc-panel-back" onClick={() => A.closePanel('tax')}>Back</button>{' '}<span className="lc-panel-title">Tax Records</span>{' '}
        <button className="lc-mls-btn outline" id="tax-back-to-mls-btn" style={{ marginLeft: 'auto', display: 'none', padding: '6px 14px', fontSize: '13px' }} onClick={() => h.taxBackToMls()}>Back to Listing →</button></div>
      <div className="lc-panel-body" style={{ maxWidth: '780px', margin: '0 auto', padding: '32px 24px 80px' }}>
        <p style={{ fontSize: '13px', color: '#8fa3b8', margin: '0 0 20px', lineHeight: '1.6' }}>Look up public tax records for any practice property. Pull building details, dimensions, assessed value, and permit history to use as reference while filling in the MLS form.</p>
        <div className="tax-search-bar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>{' '}
          <input type="text" id="tax-address-input" className="tax-search-input" placeholder="Type a property address" onKeyDown={(event) => { if (event.key === 'Enter') h.taxSearch(); }} />{' '}
          <select id="tax-state-sel" className="tax-state-sel"><option value="va">Virginia</option><option value="tx">Texas</option><option value="ca">California</option><option value="ny">New York</option></select>{' '}
          <button type="button" className="tax-search-btn" onClick={() => h.taxSearch()}>Search</button></div>
        <div className="tax-chips"><span style={{ fontSize: '11.5px', fontWeight: '600', color: '#b0c0cf', alignSelf: 'center' }}>Quick access</span>
          {CHIPS.map(([addr, st, ab]) => (
            <Fragment key={st}>{' '}<button className="tax-chip" onClick={() => h.taxFill(addr, st)}>{' '}<span className="tax-chip-state">{ab}</span>{' ' + addr + ' '}</button></Fragment>
          ))}</div>
        <div id="tax-result" style={{ marginTop: '28px' }}>{T.v ? <TaxResult key={T.v} T={T} /> : null}</div>
      </div>
    </div>
  );
}

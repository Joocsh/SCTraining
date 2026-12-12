/* ══════════════════════════════════════════════════════════
   The Listing Coordinator MLS forms: their field helpers and the parts
   drawn from code rather than one template (roles/listing-coordinator.html
   vaf / caRadio / caCheck / cafPR, the room cards, the editor and photos;
   assets/js/rein-va-form.js and rein-va-features.js for the Virginia form).

   h is the page's handlers; h.f() the form drawn now (its toggles, counters,
   validation result, photos grid: what the plain file changed in place).
   ══════════════════════════════════════════════════════════ */
import { Fragment, useLayoutEffect, useRef } from 'react';
import { FEATURE_GROUPS, ROOM_ROWS } from './listing-data.js';

const STAR = <span style={{ color: '#d2452f' }}>*</span>;
const Label = ({ text, req }) => <label>{req ? text + ' ' : text}{req ? STAR : null}</label>;

/* vaf(id, label, val, req, type, opts, hint); x: what rein-va-form.js wrote into its markup
   (maxLength, auto: filled in by REIN, dataMax: "Up to N", taMax: the textarea's maxlength) */
export function vaf(h, id, label, val, req, type, opts, hint, x = {}) {
  const hintEl = hint ? <span className="hint" style={{ fontSize: '11px', color: 'var(--v-muted)' }}>{hint}</span> : null;
  const own = { id: 'vf-' + id, className: 'lc-rein-input' };
  if (x.maxLength) own.maxLength = String(x.maxLength);
  if (x.auto) { own.readOnly = true; own.tabIndex = -1; own.style = { background: '#eef2f6' }; }
  let input;
  if (type === 'select') {
    const list = opts || [];
    input = <select {...own} defaultValue={list.indexOf(val) > -1 ? val : undefined}>{list.map((o, i) => <option key={i}>{o}</option>)}</select>;
  } else if (type === 'multiselect') {
    const selected = Array.isArray(val) ? val : (val ? [val] : []);
    input = (
      <div className="rein-ms" id={'vf-' + id} data-max={x.dataMax === undefined ? undefined : String(x.dataMax)}>
        {(opts || []).map((o) => <label key={o} className="rein-ms-opt"><input type="checkbox" value={o} defaultChecked={selected.includes(o)} />{' ' + o}</label>)}
      </div>
    );
  } else if (type === 'toggle') {
    const isYes = val === 'Yes' || val === true;
    const on = h.f().toggles[id] || (isYes ? 'Yes' : 'No');
    input = (
      <div className="rein-toggle" id={'vf-' + id}>
        <button type="button" className={'rein-toggle-btn' + (on === 'Yes' ? ' active' : '')} onClick={() => h.vaToggle(id, 'Yes')}>Yes</button>{' '}
        <button type="button" className={'rein-toggle-btn' + (on === 'No' ? ' active' : '')} onClick={() => h.vaToggle(id, 'No')}>No</button>{' '}
        <Hidden id={'vf-' + id + '-val'} value={isYes ? 'Yes' : 'No'} />
      </div>
    );
  } else if (type === 'textarea') {
    const m = hint && hint.includes('char') ? (hint.match(/\d+/) || [''])[0] : null;
    input = (
      <>
        <textarea id={'vf-' + id} className="lc-rein-textarea" maxLength={x.taMax ? String(x.taMax) : undefined} placeholder={val || ''} defaultValue={val || ''}></textarea>
        {m !== null ? <div className="rein-charcount" id={'vf-' + id + '-cnt'}>{'Characters remaining: ' + m}</div> : null}
      </>
    );
  } else {
    input = <input type={type || 'text'} {...own} defaultValue={val || ''} placeholder="" />;
  }
  return <div className="lc-field"><Label text={label} req={req} />{input}{hintEl}</div>;
}

/* ── California ── */
export function caRadio(h, id, label, opts, val, req) {
  return (
    <div className="lc-field"><Label text={label} req={req} /><div className="ca-radio-group">
      {opts.map((o) => <label key={o} className="ca-radio-opt"><input type="radio" name={'caf-' + id} value={o} defaultChecked={o === val} />{' ' + o}</label>)}
    </div></div>
  );
}
export function caCheck(h, id, label, opts) {
  return (
    <div className="lc-field lc-field-full"><label>{label}</label><div className="rein-ms" id={'caf-' + id}>
      {opts.map((o) => <label key={o} className="rein-ms-opt"><input type="checkbox" name={'caf-' + id} value={o} />{' ' + o}</label>)}
    </div></div>
  );
}
export function cafPR(h, id, label, val, pr, req) {
  return (
    <div className="lc-field"><Label text={label} req={req} /><input type="text" id={'caf-' + id} className="lc-rein-input" defaultValue={val || ''} />{' '}
      {pr ? <div className="ca-pub-rec">Public Record: <span className="ca-pub-rec-val">{pr}</span></div> : null}</div>
  );
}

/* ── the REIN (Virginia) form: rein-va-form.js and rein-va-features.js ── */
const fld = (h, id, label, req, type, opts, hint, max, auto) =>
  vaf(h, id, label, '', req, type || 'text', opts || null, hint || (auto ? 'Fills in automatically in REIN' : (max ? max + ' characters' : '')), { maxLength: max, auto });
const ms = (h, id, label, req, opts, maxPick) =>
  vaf(h, id, label, '', req, 'multiselect', opts, maxPick ? 'Up to ' + maxPick : 'Check one', { dataMax: maxPick || 1 });
const yn = (h, id, label, req) => fld(h, id, label, req, 'select', ['', 'Y', 'N']);
const Box = ({ title, children }) => <fieldset><legend>{title}</legend><div className="lc-form-grid">{children}</div></fieldset>;
const wide = (inner) => <div className="lc-field full">{inner}</div>;

export function ReinGuide() {
  return (
    <div className="lc-callout-info" style={{ marginBottom: '16px', fontSize: '13.5px', lineHeight: '1.6' }}>
      <strong>How to fill this in:</strong>{' copy each field exactly as it appears on the Residential Property Data Input. If the document writes '}<b>N/A</b>
      {', enter N/A. If the document leaves a field blank, leave it blank. Fields marked '}<b>*</b>{' are required on the form, and fields the form marks with '}<b>!</b>
      {' fill in automatically in REIN.'}
    </div>
  );
}

export function ReinAgent({ h }) {
  return (
    <>
      <Box title="Listing">
        {fld(h, 'mls-num', 'MLS #', false, 'text', null, 'Assigned by REIN after the listing is entered', 0, true)}
        {fld(h, 'input-date', 'Input Date', false, 'date')}
      </Box>
      <Box title="Agent">
        {fld(h, 'agent-id', 'List Agent REIN ID #', true, 'text', null, '', 6)}
        {fld(h, 'agent-officeid', 'List Office I.D.', false, 'text', null, '', 0, true)}
        {fld(h, 'agent-other', 'List Agent Other Ph. # & Description', false, 'text', null, '', 20)}
        {fld(h, 'agent-fax', 'Fax # Office or Agent Number', false, 'text', null, '', 12)}
        {fld(h, 'agent2-id', '2nd List Agent REIN ID #', false, 'text', null, '', 6)}
        {fld(h, 'agent2-name', '2nd List Agent Name', false, 'text', null, '', 0, true)}
        {fld(h, 'agent2-phone', '2nd List Agent Phone #', false, 'text', null, '', 0, true)}
        {wide(fld(h, 'display-email', 'Listing Display Email Address', false, 'text', null, 'Leave blank to use the REIN primary email', 80))}
      </Box>
      <Box title="Showing & Access">
        {ms(h, 'lockbox', 'Lock Box Type', true, ['CBAR Lockbox', 'HUD Key', 'None', 'Other Approved Lockbox', 'REIN Lockbox', 'VA Key', 'VPAR Lockbox', 'Williamsburg'])}
        {yn(h, 'vacant', 'Vacant', false)}
        {wide(fld(h, 'showing', 'Showing Instructions', true, 'text', null, '', 100))}
      </Box>
      <fieldset><legend>Agent Remarks</legend>{vaf(h, 'agent-remarks', 'Agent Remarks', '', false, 'textarea', null, 'Up to 500 characters', { taMax: 500 })}</fieldset>
    </>
  );
}

export function ReinLocation({ h }) {
  return (
    <Box title="Location">
      {fld(h, 'street-num', 'Street Number', true, 'text', null, '', 6)}
      {fld(h, 'dir-prefix', 'Dir Prefix', false, 'text', null, '', 2)}
      {fld(h, 'street-name', 'Street Name', true, 'text', null, '', 21)}
      {fld(h, 'street-type', 'Street Type', true, 'select', ['', 'Alley', 'Avenue', 'Boulevard', 'Circle', 'Court', 'Crescent', 'Drive', 'Highway', 'Lane', 'Landing', 'Parkway', 'Place', 'Road', 'Square', 'Street', 'Terrace', 'Trail', 'Way'])}
      {fld(h, 'dir-suffix', 'Dir Suffix', false, 'text', null, '', 2)}
      {fld(h, 'unit-num', 'Unit Number', false, 'text', null, '', 4)}
      {fld(h, 'state', 'State', true, 'text', null, '', 2)}
      {fld(h, 'area', 'Area', true, 'text', null, '', 3)}
      {fld(h, 'city-county', 'County/City', true, 'select', ['', 'Chesapeake VA', 'Norfolk VA', 'Portsmouth VA', 'Suffolk VA', 'Virginia Beach VA', 'Hampton VA', 'Newport News VA', 'Isle of Wight VA', 'Currituck NC'])}
      {fld(h, 'city', 'City', true, 'select', ['', 'Chesapeake', 'Norfolk', 'Portsmouth', 'Suffolk', 'Virginia Beach', 'Hampton', 'Newport News'])}
      {fld(h, 'zip', 'Zip Code', true, 'text', null, '', 5)}
      {fld(h, 'zip4', 'Zip Code +4', false, 'text', null, '', 4)}
      {fld(h, 'pin', 'Property Identification Number', true, 'text', null, '', 20)}
      {fld(h, 'subdivision', 'Subdivision Name', true, 'text', null, 'From the REIN subdivision list (reinmls.com)', 20)}
      {fld(h, 'division', 'Division', false, 'text', null, '', 0, true)}
      {fld(h, 'neighborhood', 'Neighborhood Name', false, 'text', null, '', 20)}
      {wide(fld(h, 'legal-desc', 'Legal Description', true, 'text', null, '', 40))}
      {fld(h, 'high-school', 'Senior High School', true, 'text')}
      {fld(h, 'middle-school', 'Middle School', true, 'text')}
      {fld(h, 'elem-school', 'Elementary School', true, 'text')}
      {fld(h, 'other-schools', 'Other Public Schools', false, 'text', null, '', 18)}
      {ms(h, 'crash', 'Crash', true, ['APZ 1', 'APZ 2', 'Clear', 'None'])}
      {ms(h, 'noise', 'Noise', true, ['-65', '65-70', '70-75', '75+', 'N/A'])}
    </Box>
  );
}

export function ReinProperty({ h }) {
  return (
    <>
      <Box title="Listing Details">
        {ms(h, 'prop-subtype', 'Property Sub Type', true, ['Attached', 'Detached'])}
        {fld(h, 'list-price', 'List Price', true, 'number', null, '', 10)}
        {fld(h, 'list-date', 'List Date', true, 'date')}
        {fld(h, 'expiry-date', 'Expire Date', true, 'date')}
        {ms(h, 'list-type', 'List Type', true, ['Auction', 'Bank', 'Building Package', 'Building Soon', 'FSBO Sale', 'HUD Sale', 'Independent Contractor EA', 'Independent Contractor ER', 'Limited Service EA', 'Limited Service ER', 'Standard Agency EA', 'Standard Agency ER', 'VA Sale'])}
        {ms(h, 'ownership', 'Ownership', true, ['Business Only', 'Co-Op', 'Condo', 'Leasehold', 'Simple', 'Timeshare'])}
        {fld(h, 'zoning', 'Zoning', false, 'text', null, '', 8)}
        {fld(h, 'sqft', 'Appx. Sq. Ft. of Liv. Area', true, 'number')}
      </Box>
      <Box title="Property Details">
        {fld(h, 'bedrooms', '#Bedrooms', true, 'number')}
        {fld(h, 'full-baths', '#Full Baths', true, 'number')}
        {fld(h, 'half-baths', '#Half Baths', true, 'number')}
        {fld(h, 'stories', '#Stories', true, 'text', null, '', 3)}
        {fld(h, 'fireplaces', '#Fireplaces', true, 'number')}
        {fld(h, 'garage-sqft', 'Garage Sqft', false, 'number')}
        {fld(h, 'year-built', 'Appx. Year Built', true, 'number')}
        {yn(h, 'new-const', 'New Const.', true)}
        {yn(h, 'master-model', 'Master Model', true)}
        {fld(h, 'model-name', 'Model Name', false, 'text')}
        {yn(h, 'first-flr-bed', 'First Floor Bedroom and First Floor Full Bath', true)}
        {fld(h, 'beds-ensuites', '#Bedrooms w/en suite', false, 'number')}
      </Box>
      <Box title="Owner">
        {fld(h, 'owner-name', "Owner's Name", true, 'text', null, '', 35)}
        {fld(h, 'owner-name2', "Owner's Name 2", false, 'text', null, '', 35)}
        {fld(h, 'owner-phone', "Owner's Phone", false, 'text', null, '', 12)}
      </Box>
      <Box title="Lot">
        {fld(h, 'lot-frontage', 'Appx. Lot Frontage', false, 'text', null, '', 4)}
        {fld(h, 'lot-depth', 'Appx. Lot Depth', false, 'text', null, '', 4)}
        {fld(h, 'acres', 'Appx. # Acres', false, 'text', null, '', 7)}
        {fld(h, 'lot-dims', 'Appx. Lot Dimensions', false, 'text', null, '', 20)}
      </Box>
      <Box title="Associations">
        {wide(fld(h, 'cic-name', 'CIC/Condo Assoc. Legal Name', true, 'text'))}
        {wide(fld(h, 'cic-mgmt', 'CIC/Condo Assoc. Mgmt. Co. and Contact Information', true, 'text'))}
        {wide(fld(h, 'hoa-name', 'CIC/HOA/POA Name', true, 'text'))}
        {wide(fld(h, 'hoa-mgmt', 'CIC/HOA/POA Assoc. Mgmt. Co. and Contact Information', true, 'text'))}
      </Box>
      <Box title="Utilities">
        {ms(h, 'sewer', 'Type Sewer', true, ['Call', 'City/County', 'None', 'Other', 'Septic', 'Septic on Waiver'])}
        {ms(h, 'water', 'Type Water', true, ['Call', 'City/County', 'None', 'Other', 'Private', 'Well'])}
        {ms(h, 'water-heater', 'Water Heater', true, ['Electric', 'Gas', 'None', 'Oil', 'Other', 'Solar'])}
        {fld(h, 'condo-level', 'Condo Level', false, 'text', null, '', 2)}
      </Box>
      <Box title="Disclosures">
        {vaf(h, 'disclosures', 'Disclosures', '', true, 'multiselect', ['55+ Community (ACTIV)', 'Additional Attachment(s) (ADD)', 'Assisted Living (ASLIV)', 'Bank Repossessed (REO)', 'Board Approval (BDAP)', 'Call LA for other Disclosure / Restrictions (CALL)', 'Common Interest Community (CIC)', 'Contract Owner (CON)', 'Court Approval (COURT)', 'Deed Restrictions/Covenants (DEDRS)', 'Defective Drywall (DRY)', 'DPOR Disclosure Statement (DPOR)', 'Environmental Restrictions (ENVRS)', 'ESIGN-NO (NOESN)', 'Estate (EST)', 'Excluded Party Call LA (EXCL)', 'Exempt Disclosure/Disclaimer (EXMPT)', 'FIRPTA (FIRPTA)', 'Government Owned (GOVT)', 'Historical District (HIST)', 'Lis Pendens (LISPEN)', 'Meth Lab Discl Req (METH)', 'None (NONE)', 'Occupancy Permit (OP)', 'Owner Agent (O/A)', 'Pending Building or Zoning Violations (ZONE)', 'Pet on Premises (PET)', 'Related to Seller (REL)', 'Relocation (RELO)', 'Resale Certif Req (RSLC)', '62+ Community (SEN)', 'Short/Comp Sale (COMP)', 'Special Tax Rate (TAX)', 'Special Warranty Deed (SPDED)'], 'As applicable')}
      </Box>
    </>
  );
}

export function ReinFeatures({ h }) {
  return FEATURE_GROUPS.map((g) => (
    <fieldset key={g[0]}><legend>{g[0]}</legend><div className="lc-form-grid">
      {g[1].map((f) => <Fragment key={f[0]}>{vaf(h, f[0], f[1], '', f[2], 'multiselect', f[4], f[3] ? 'Up to ' + f[3] : 'As applicable', { dataMax: f[3] })}</Fragment>)}
    </div></fieldset>
  ));
}

export function ReinRooms({ h }) {
  return (
    <fieldset><legend>Rooms / Units</legend><div className="lc-form-grid">
      {vaf(h, 'num-rooms', '# Rooms', '', true, 'number')}
      {vaf(h, 'util-level', 'Util. Level', '', false, 'text', null, '1 character')}
      {ROOM_ROWS.map((r) => (
        <Fragment key={r[0]}>
          {vaf(h, 'room-' + r[0] + '-dims', 'Appx. ' + r[1] + ' Dimen.', '', false, 'text', null, '7 characters')}
          {vaf(h, 'room-' + r[0] + '-level', 'Level', '', false, 'text', null, '1 character')}
        </Fragment>
      ))}
    </div></fieldset>
  );
}

export function ReinMarketing({ h }) {
  return (
    <fieldset><legend>Marketing</legend>
      <div className="lc-field"><label>Public Remarks</label>
        <textarea className="lc-rein-textarea" id="vf-public-remarks" maxLength="1000" style={{ minHeight: '140px' }} onInput={() => h.vaCountChars('public-remarks', 1000)}></textarea>
        <div className="rein-charcount" id="vf-public-remarks-cnt">{'Characters remaining: ' + h.f().cnt('public-remarks', 1000)}</div></div>
      <div className="lc-form-grid" style={{ marginTop: '12px' }}>
        {wide(fld(h, 'directions', 'Directions', false, 'text', null, '', 60))}
        {ms(h, 'photo-code', 'Photo Code', true, ['Exterior Plus Extra Photos (Photographer Fees Apply)', 'Take Exterior Photo Only (REIN Fee Applies)', 'Land, Commercial Listing - No Photo Required', 'Listing Agent/Office Uploads Own Photo(s)'])}
        {ms(h, 'web-exclude', 'Web Exclude', false, ['Exclude Address', 'Exclude AVM', 'Exclude Blogging', 'Exclude Listing'], 3)}
        {wide(fld(h, 'tour-branded', 'Virtual Tour Branded', false, 'text'))}
        {wide(fld(h, 'tour-nonbranded', 'Virtual Tour Non Branded', false, 'text'))}
        {wide(fld(h, 'tour-3d', 'Virtual Tour 3D Non Branded', false, 'text'))}
        {wide(fld(h, 'drone-video', 'Aerial Drone Video Non Branded', false, 'text'))}
      </div></fieldset>
  );
}

export function ReinFinancial({ h }) {
  return (
    <>
      <Box title="Financial">
        {ms(h, 'seller-finance', 'Seller Finance Options', true, ['Assumption', 'Buy Option', 'Lease/Purchase', 'Non-Qualifying', 'None', 'Owner Financing', 'Owner Second', 'Trade', 'VHDA'], 4)}
        {vaf(h, 'agency-approved', 'Agency Approved (required for condo)', '', false, 'multiselect', ['All', 'Fannie Mae', 'FHA', 'Freddie Mac', 'None', 'Other', 'VA'], 'As applicable')}
        {yn(h, 'seller-conc', 'Seller Concessions', false)}
        {fld(h, 'seller-concessions', 'Amount Seller Concessions ($)', false, 'number', null, 'Expressed in dollars')}
        {wide(fld(h, 'seller-conc-desc', 'Seller Concessions Description', true, 'text', null, 'Required when Seller Concessions is Y'))}
        {fld(h, 'mortgage-bal', 'Appx. Mortgage Balance', false, 'text', null, '', 8)}
        {fld(h, 'mortgage-pmt', 'Appx. Mortgage Pmt.', false, 'text', null, '', 5)}
        {fld(h, 'payment-incl', 'Payment Incl. (T=Tax, I=Ins)', false, 'text', null, '', 2)}
        {fld(h, 'interest-rate', 'Interest Rate', false, 'text', null, '', 6)}
        {fld(h, 'loan-type', 'Loan Type', false, 'text', null, '', 6)}
        {fld(h, 'years-remaining', 'Years Remaining', false, 'text', null, '', 2)}
        {fld(h, 'min-cash', 'Minimum Cash on Assumpt.', false, 'text', null, '', 8)}
        {fld(h, 'appx-taxes', 'Appx. Taxes', true, 'text', null, '', 5)}
        {yn(h, 'has-hoa', 'CIC/HOA/POA', true)}
        {fld(h, 'mo-hoapoa-fees', 'Mo. CIC/HOA/POA Fees', true, 'text', null, '', 4)}
        {fld(h, 'mo-cic-fees', 'Mo. CIC/Condo Fees', true, 'text', null, '', 4)}
        {yn(h, 'release-liab', 'Release of Liab.', false)}
        {yn(h, 'sub-of-elig', 'Sub. of Elig.', false)}
        {fld(h, 'possession', 'Possession', true, 'text', null, '', 30)}
      </Box>
      <fieldset><legend>Auction</legend><p style={{ fontSize: '13px', color: 'var(--v-muted)', margin: '0 0 10px' }}>All fields required for Auction type listings.</p><div className="lc-form-grid">
        {fld(h, 'auction-site', 'Auction Website', false, 'text', null, '', 35)}
        {fld(h, 'auction-date', 'Auction Date', false, 'date')}
        {ms(h, 'auction-bid', 'Auction Bid Type', false, ['Live', 'Online'])}
        {yn(h, 'auction-early', 'Auction Early Offers', false)}
        {ms(h, 'auction-type', 'Auction Type', false, ['Absolute Bid', 'Disclosure Reserve Bid', 'Reserve Bid', 'Seller Confirmation'])}
        {ms(h, 'auction-value', 'Auction List Price Value', false, ['Assessed Value', 'Minimum Opening Bid', 'Other', 'Value Range'])}
        {fld(h, 'auction-premium', 'Auction Buyer Premium', false, 'text', null, '', 10)}
        {vaf(h, 'auction-req', 'Action Req. to Rep Bidder', '', false, 'multiselect', ['Attend-Onsite', 'Call Auctioneer', 'Complete Broker Reg Form', 'Deposit', 'Other-See Remarks', 'Register Online', 'Review bid package'], 'As applicable')}
        {fld(h, 'auction-explain', 'Auction Explanation Type', false, 'text')}
      </div></fieldset>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '20px' }}>
        <button type="button" className="lc-mls-btn primary" onClick={() => h.reinValidate()}>Validate Listing</button>
      </div><div id="va-result" style={{ marginTop: '14px' }}><ValidateResult h={h} /></div>
    </>
  );
}

/* what reinValidate / vaValidate wrote into #va-result */
const CODE = { background: 'rgba(0,0,0,.06)', padding: '1px 5px', borderRadius: '4px', fontSize: '12px' };
export function ValidateResult({ h }) {
  const r = h.f().result;
  if (!r) return null;
  if (r.missing.length) {
    return (
      <div className="lc-validate-result warn"><strong>{r.missing.length + (r.rein ? ' required field(s) still empty:' : ' field(s) still needed:')}</strong><br />
        {r.missing.map((m, i) => <Fragment key={i}>{i ? ' ' : null}<code style={CODE}>{m}</code></Fragment>)}</div>
    );
  }
  return r.rein
    ? <div className="lc-validate-result ok"><strong>Every required field on the Data Input is filled in.</strong>{' Check each value against the document before you submit.'}</div>
    : <div className="lc-validate-result ok"><strong>Listing is complete and ready to submit.</strong>{' All required REIN MLS fields are filled in.'}</div>;
}

/* ── Texas / New York: vaRooms, its cards drawn for vaRoomCount and the ones "+ Add Room" appends ── */
const ROOM_TYPES = ['Bedroom', 'Bathroom', 'Full Bath', 'Half Bath', 'Kitchen', 'Living Room', 'Dining Room', 'Family Room', 'Great Room', 'Den', 'Office', 'Laundry', 'Utility', 'Foyer', 'Garage', 'Other'];
const ROOM_LEVELS = ['Basement', 'Lower', 'Main', 'Upper'];
/* a hidden value the page sets itself (vaToggle, the restore): given once, when it is drawn
   (React would put a hidden input's defaultValue back each time the form is drawn again) */
function Hidden({ id, value }) {
  const ref = useRef(null);
  useLayoutEffect(() => { ref.current.value = value; }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  return <input type="hidden" id={id} ref={ref} />;
}

function RoomCard({ i }) {
  return (
    <div className="rein-room-card" id={'room-card-' + i}>
      <div className="rein-room-num">{i}</div>
      <div className="lc-form-grid" style={{ flex: '1' }}>
        <div className="lc-field"><label>Type</label>{' '}
          <select id={'vf-room' + i + '-type'} className="lc-rein-input"><option value="">— select —</option>{ROOM_TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
        <div className="lc-field"><label>Level</label>{' '}
          <select id={'vf-room' + i + '-level'} className="lc-rein-input"><option value="">— select —</option>{ROOM_LEVELS.map((l) => <option key={l}>{l}</option>)}</select></div>
        <div className="lc-field"><label>Dimensions</label>{' '}
          <input type="text" id={'vf-room' + i + '-dims'} className="lc-rein-input" placeholder="e.g. 12x14" /></div>
      </div>
    </div>
  );
}
export function VaRooms({ h }) {
  const n = h.f().rooms;
  const cards = [];
  for (let i = 1; i <= n; i++) cards.push(<RoomCard key={i} i={i} />);
  /* an added room takes the page's room count as its number (vaAddRoom), whatever the list shows */
  h.f().added.forEach((i, k) => cards.push(<RoomCard key={'a' + k} i={i} />));
  return (
    <fieldset><legend>Rooms</legend>
      {vaf(h, 'num-rooms', '# of Rooms', '4', true, 'number')}
      <div id="rein-rooms-list">{cards}</div>{' '}
      <button type="button" className="lc-mls-btn outline" style={{ marginTop: '12px' }} onClick={() => h.vaAddRoom()}>+ Add Room</button>
    </fieldset>
  );
}

/* ── the description editor (vaEditor / txEditor / nyEditor) ── */
export function Editor({ h, mls, tip }) {
  const f = h.f();
  return (
    <fieldset><legend>Editor</legend>
      <p style={{ fontSize: '13px', color: 'var(--v-muted)', margin: '0 0 14px' }}>Compose your listing description here. Drafts are auto-saved to local storage.</p>
      <div className="va-editor-toolbar">
        <button type="button" className="va-ed-btn" onClick={() => h.vaEdCmd('bold')} title="Bold"><strong>B</strong></button>{' '}
        <button type="button" className="va-ed-btn" onClick={() => h.vaEdCmd('italic')} title="Italic"><em>I</em></button>{' '}
        <button type="button" className="va-ed-btn" onClick={() => h.vaEdCmd('underline')} title="Underline"><u>U</u></button>{' '}
        <span className="va-ed-sep"></span>{' '}
        <button type="button" className="va-ed-btn" onClick={() => h.vaEdCmd('insertUnorderedList')} title="Bullet list">• List</button>{' '}
        <button type="button" className="va-ed-btn" onClick={() => h.vaEdCmd('insertOrderedList')} title="Numbered list">1. List</button>{' '}
        <span className="va-ed-sep"></span>{' '}
        <button type="button" className="va-ed-btn" onClick={() => h.vaEdClear()} title="Clear">Clear</button>{' '}
        <button type="button" className="va-ed-btn va-ed-copy" onClick={() => h.vaEdCopy()} title="Copy text">{f.copyLabel}</button>
      </div>
      <div id="va-editor-body" className="va-editor-body" contentEditable="true" suppressContentEditableWarning onInput={() => h.vaEdSave()} placeholder="Start writing your listing description…"></div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '8px' }}>
        <span id="va-editor-charcount" style={{ fontSize: '12px', color: 'var(--v-muted)' }}>{f.edCount}</span>{' '}
        <span id="va-editor-saved" style={{ fontSize: '12px', color: 'var(--v-cyan-d)', display: f.edSaved ? undefined : 'none' }}>Saved ✓</span>
      </div>
      <div style={{ marginTop: '16px', padding: '14px 16px', background: 'var(--v-bg)', borderRadius: '10px', border: '1px solid var(--v-line)' }}>
        <p style={{ fontSize: '12.5px', fontWeight: '700', color: 'var(--v-navy)', margin: '0 0 6px' }}>Public Remarks Tips</p>
        <ul style={{ fontSize: '12.5px', color: 'var(--v-muted)', margin: '0', paddingLeft: '18px', lineHeight: '1.7' }}>
          <li>No contact information (phone, email, agent name)</li>
          <li>Avoid Fair Housing-sensitive language (families, race, religion, etc.)</li>
          <li>{'Maximum 2,500 characters in ' + mls}</li>
          <li>{tip}</li>
          <li>Close with a clear call to action</li>
        </ul>
      </div>
    </fieldset>
  );
}

/* ── the photos (vaPhotos / txPhotos / nyPhotos): the grid stays empty on a new form until a photo is added or removed ── */
export function Photos({ h, title, last }) {
  const f = h.f(), list = h.photos();
  return (
    <fieldset><legend>Photos</legend>
      <p style={{ fontSize: '13px', color: 'var(--v-muted)', margin: '0 0 14px' }}>Organize and review listing photos. In the live MLS you would upload photos directly from this screen.</p>
      <div className="va-photo-drop" id="va-photo-drop" onClick={() => document.getElementById('va-photo-input').click()} onDragOver={(event) => { event.preventDefault(); }} onDrop={(event) => h.vaPhotosDrop(event)}>
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--v-muted)' }}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>{' '}
        <p style={{ margin: '10px 0 4px', fontWeight: '700', color: 'var(--v-navy)', fontSize: '14px' }}>Drag photos here or click to select</p>
        <p style={{ margin: '0', fontSize: '12.5px', color: 'var(--v-muted)' }}>JPG, PNG · Maximum 25 photos · First photo will be the main listing image</p>{' '}
        <input type="file" id="va-photo-input" accept="image/*" multiple style={{ display: 'none' }} onChange={(event) => h.vaPhotosAdd(event.currentTarget.files)} />
      </div>
      <div id="va-photo-grid" className="va-photo-grid">
        {f.grid ? list.map((p, i) => (
          <div key={i} className="va-photo-thumb" title={p.name}>
            <img src={p.src} alt={p.name} />{' '}
            {i === 0 ? <><span className="va-photo-main-badge">Main</span>{' '}</> : null}
            <button type="button" className="va-photo-remove" onClick={() => h.vaPhotosRemove(i)}>×</button>
          </div>
        )) : null}
      </div>
      <div id="va-photo-info" style={{ marginTop: '12px', fontSize: '12.5px', color: 'var(--v-muted)' }}>
        {f.grid ? list.length + ' photo' + (list.length !== 1 ? 's' : '') + ' · ' + (25 - list.length) + ' remaining' : null}
      </div>
      <div style={{ marginTop: '20px', padding: '14px 16px', background: 'var(--v-bg)', borderRadius: '10px', border: '1px solid var(--v-line)' }}>
        <p style={{ fontSize: '12.5px', fontWeight: '700', color: 'var(--v-navy)', margin: '0 0 6px' }}>{title}</p>
        <ul style={{ fontSize: '12.5px', color: 'var(--v-muted)', margin: '0', paddingLeft: '18px', lineHeight: '1.7' }}>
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

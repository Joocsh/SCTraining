/* ══════════════════════════════════════════════════════════
   REIN MLS (Virginia): what assets/js/rein-va-form.js and
   rein-va-features.js drew. Mirrors the REIN "Residential Property Data
   Input & Features" form (07/01/2025): field names, option lists,
   required marks (*), auto filled fields (!) and character limits are the
   ones printed on that form. The feature groups, room rows and required
   fields are in data.js.
   ══════════════════════════════════════════════════════════ */
import { vaf, dec, Result } from './fields.jsx';
import { FEATURE_GROUPS, ROOM_ROWS } from './data.js';

/* one field: id, label, required, type, options, hint, max characters, auto filled */
function fld(c, id, label, req, type, opts, hint, max, auto) {
  return vaf(c, id, label, '', req, type || 'text', opts || null, hint || (auto ? 'Fills in automatically in REIN' : (max ? max + ' characters' : '')), { max, auto });
}
function ms(c, id, label, req, opts, maxPick) {
  return vaf(c, id, label, '', req, 'multiselect', opts, maxPick ? 'Up to ' + maxPick : 'Check one', { dataMax: maxPick || 1 });
}
function yn(c, id, label, req) {
  return fld(c, id, label, req, 'select', ['', 'Y', 'N']);
}
function box(title, ...inner) {
  return <fieldset><legend>{dec(title)}</legend><div className="lc-form-grid">{inner}</div></fieldset>;
}
const wide = (inner) => <div className="lc-field full" key={'w' + inner.key}>{inner}</div>;

export const reinGuide = () => (
  <div className="lc-callout-info" style={{ marginBottom: '16px', fontSize: '13.5px', lineHeight: '1.6' }}>
    <strong>How to fill this in:</strong> copy each field exactly as it appears on the Residential Property Data Input. If the document writes <b>N/A</b>, enter N/A. If the document leaves a field blank, leave it blank. Fields marked <b>*</b> are required on the form, and fields the form marks with <b>!</b> fill in automatically in REIN.
  </div>
);

/* ── Page 1: Agent ── */
export const reinAgent = (c) => (
  <>
    {box('Listing',
      fld(c, 'mls-num', 'MLS #', false, 'text', null, 'Assigned by REIN after the listing is entered', 0, true),
      fld(c, 'input-date', 'Input Date', false, 'date'))}
    {box('Agent',
      fld(c, 'agent-id', 'List Agent REIN ID #', true, 'text', null, '', 6),
      fld(c, 'agent-officeid', 'List Office I.D.', false, 'text', null, '', 0, true),
      fld(c, 'agent-other', 'List Agent Other Ph. # & Description', false, 'text', null, '', 20),
      fld(c, 'agent-fax', 'Fax # Office or Agent Number', false, 'text', null, '', 12),
      fld(c, 'agent2-id', '2nd List Agent REIN ID #', false, 'text', null, '', 6),
      fld(c, 'agent2-name', '2nd List Agent Name', false, 'text', null, '', 0, true),
      fld(c, 'agent2-phone', '2nd List Agent Phone #', false, 'text', null, '', 0, true),
      wide(fld(c, 'display-email', 'Listing Display Email Address', false, 'text', null, 'Leave blank to use the REIN primary email', 80)))}
    {box('Showing &amp; Access',
      ms(c, 'lockbox', 'Lock Box Type', true, ['CBAR Lockbox', 'HUD Key', 'None', 'Other Approved Lockbox', 'REIN Lockbox', 'VA Key', 'VPAR Lockbox', 'Williamsburg']),
      yn(c, 'vacant', 'Vacant', false),
      wide(fld(c, 'showing', 'Showing Instructions', true, 'text', null, '', 100)))}
    <fieldset><legend>Agent Remarks</legend>
      {vaf(c, 'agent-remarks', 'Agent Remarks', '', false, 'textarea', null, 'Up to 500 characters', { max: 500 })}
    </fieldset>
  </>
);

/* ── Page 1: Location ── */
export const reinLocation = (c) => box('Location',
  fld(c, 'street-num', 'Street Number', true, 'text', null, '', 6),
  fld(c, 'dir-prefix', 'Dir Prefix', false, 'text', null, '', 2),
  fld(c, 'street-name', 'Street Name', true, 'text', null, '', 21),
  fld(c, 'street-type', 'Street Type', true, 'select', ['', 'Alley', 'Avenue', 'Boulevard', 'Circle', 'Court', 'Crescent', 'Drive', 'Highway', 'Lane', 'Landing', 'Parkway', 'Place', 'Road', 'Square', 'Street', 'Terrace', 'Trail', 'Way']),
  fld(c, 'dir-suffix', 'Dir Suffix', false, 'text', null, '', 2),
  fld(c, 'unit-num', 'Unit Number', false, 'text', null, '', 4),
  fld(c, 'state', 'State', true, 'text', null, '', 2),
  fld(c, 'area', 'Area', true, 'text', null, '', 3),
  fld(c, 'city-county', 'County/City', true, 'select', ['', 'Chesapeake VA', 'Norfolk VA', 'Portsmouth VA', 'Suffolk VA', 'Virginia Beach VA', 'Hampton VA', 'Newport News VA', 'Isle of Wight VA', 'Currituck NC']),
  fld(c, 'city', 'City', true, 'select', ['', 'Chesapeake', 'Norfolk', 'Portsmouth', 'Suffolk', 'Virginia Beach', 'Hampton', 'Newport News']),
  fld(c, 'zip', 'Zip Code', true, 'text', null, '', 5),
  fld(c, 'zip4', 'Zip Code +4', false, 'text', null, '', 4),
  fld(c, 'pin', 'Property Identification Number', true, 'text', null, '', 20),
  fld(c, 'subdivision', 'Subdivision Name', true, 'text', null, 'From the REIN subdivision list (reinmls.com)', 20),
  fld(c, 'division', 'Division', false, 'text', null, '', 0, true),
  fld(c, 'neighborhood', 'Neighborhood Name', false, 'text', null, '', 20),
  wide(fld(c, 'legal-desc', 'Legal Description', true, 'text', null, '', 40)),
  fld(c, 'high-school', 'Senior High School', true, 'text'),
  fld(c, 'middle-school', 'Middle School', true, 'text'),
  fld(c, 'elem-school', 'Elementary School', true, 'text'),
  fld(c, 'other-schools', 'Other Public Schools', false, 'text', null, '', 18),
  ms(c, 'crash', 'Crash', true, ['APZ 1', 'APZ 2', 'Clear', 'None']),
  ms(c, 'noise', 'Noise', true, ['-65', '65-70', '70-75', '75+', 'N/A']));

/* ── Page 2: Property Information ── */
export const reinProperty = (c) => (
  <>
    {box('Listing Details',
      ms(c, 'prop-subtype', 'Property Sub Type', true, ['Attached', 'Detached']),
      fld(c, 'list-price', 'List Price', true, 'number', null, '', 10),
      fld(c, 'list-date', 'List Date', true, 'date'),
      fld(c, 'expiry-date', 'Expire Date', true, 'date'),
      ms(c, 'list-type', 'List Type', true, ['Auction', 'Bank', 'Building Package', 'Building Soon', 'FSBO Sale', 'HUD Sale', 'Independent Contractor EA', 'Independent Contractor ER', 'Limited Service EA', 'Limited Service ER', 'Standard Agency EA', 'Standard Agency ER', 'VA Sale']),
      ms(c, 'ownership', 'Ownership', true, ['Business Only', 'Co-Op', 'Condo', 'Leasehold', 'Simple', 'Timeshare']),
      fld(c, 'zoning', 'Zoning', false, 'text', null, '', 8),
      fld(c, 'sqft', 'Appx. Sq. Ft. of Liv. Area', true, 'number'))}
    {box('Property Details',
      fld(c, 'bedrooms', '#Bedrooms', true, 'number'),
      fld(c, 'full-baths', '#Full Baths', true, 'number'),
      fld(c, 'half-baths', '#Half Baths', true, 'number'),
      fld(c, 'stories', '#Stories', true, 'text', null, '', 3),
      fld(c, 'fireplaces', '#Fireplaces', true, 'number'),
      fld(c, 'garage-sqft', 'Garage Sqft', false, 'number'),
      fld(c, 'year-built', 'Appx. Year Built', true, 'number'),
      yn(c, 'new-const', 'New Const.', true),
      yn(c, 'master-model', 'Master Model', true),
      fld(c, 'model-name', 'Model Name', false, 'text'),
      yn(c, 'first-flr-bed', 'First Floor Bedroom and First Floor Full Bath', true),
      fld(c, 'beds-ensuites', '#Bedrooms w/en suite', false, 'number'))}
    {box('Owner',
      fld(c, 'owner-name', "Owner's Name", true, 'text', null, '', 35),
      fld(c, 'owner-name2', "Owner's Name 2", false, 'text', null, '', 35),
      fld(c, 'owner-phone', "Owner's Phone", false, 'text', null, '', 12))}
    {box('Lot',
      fld(c, 'lot-frontage', 'Appx. Lot Frontage', false, 'text', null, '', 4),
      fld(c, 'lot-depth', 'Appx. Lot Depth', false, 'text', null, '', 4),
      fld(c, 'acres', 'Appx. # Acres', false, 'text', null, '', 7),
      fld(c, 'lot-dims', 'Appx. Lot Dimensions', false, 'text', null, '', 20))}
    {box('Associations',
      wide(fld(c, 'cic-name', 'CIC/Condo Assoc. Legal Name', true, 'text')),
      wide(fld(c, 'cic-mgmt', 'CIC/Condo Assoc. Mgmt. Co. and Contact Information', true, 'text')),
      wide(fld(c, 'hoa-name', 'CIC/HOA/POA Name', true, 'text')),
      wide(fld(c, 'hoa-mgmt', 'CIC/HOA/POA Assoc. Mgmt. Co. and Contact Information', true, 'text')))}
    {box('Utilities',
      ms(c, 'sewer', 'Type Sewer', true, ['Call', 'City/County', 'None', 'Other', 'Septic', 'Septic on Waiver']),
      ms(c, 'water', 'Type Water', true, ['Call', 'City/County', 'None', 'Other', 'Private', 'Well']),
      ms(c, 'water-heater', 'Water Heater', true, ['Electric', 'Gas', 'None', 'Oil', 'Other', 'Solar']),
      fld(c, 'condo-level', 'Condo Level', false, 'text', null, '', 2))}
    {box('Disclosures',
      vaf(c, 'disclosures', 'Disclosures', '', true, 'multiselect', ['55+ Community (ACTIV)', 'Additional Attachment(s) (ADD)', 'Assisted Living (ASLIV)', 'Bank Repossessed (REO)', 'Board Approval (BDAP)', 'Call LA for other Disclosure / Restrictions (CALL)', 'Common Interest Community (CIC)', 'Contract Owner (CON)', 'Court Approval (COURT)', 'Deed Restrictions/Covenants (DEDRS)', 'Defective Drywall (DRY)', 'DPOR Disclosure Statement (DPOR)', 'Environmental Restrictions (ENVRS)', 'ESIGN-NO (NOESN)', 'Estate (EST)', 'Excluded Party Call LA (EXCL)', 'Exempt Disclosure/Disclaimer (EXMPT)', 'FIRPTA (FIRPTA)', 'Government Owned (GOVT)', 'Historical District (HIST)', 'Lis Pendens (LISPEN)', 'Meth Lab Discl Req (METH)', 'None (NONE)', 'Occupancy Permit (OP)', 'Owner Agent (O/A)', 'Pending Building or Zoning Violations (ZONE)', 'Pet on Premises (PET)', 'Related to Seller (REL)', 'Relocation (RELO)', 'Resale Certif Req (RSLC)', '62+ Community (SEN)', 'Short/Comp Sale (COMP)', 'Special Tax Rate (TAX)', 'Special Warranty Deed (SPDED)'], 'As applicable'))}
  </>
);

/* ── Pages 3 and 4: Features ── */
export const reinFeatures = (c) => (
  <>
    {FEATURE_GROUPS.map((g) => (
      <fieldset key={g[0]}><legend>{g[0]}</legend><div className="lc-form-grid">
        {g[1].map((f) => vaf(c, f[0], f[1], '', f[2], 'multiselect', f[4], f[3] ? 'Up to ' + f[3] : 'As applicable', { dataMax: f[3] }))}
      </div></fieldset>
    ))}
  </>
);

/* ── Page 4: Rooms / Units ── */
export const reinRooms = (c) => (
  <fieldset><legend>Rooms / Units</legend><div className="lc-form-grid">
    {vaf(c, 'num-rooms', '# Rooms', '', true, 'number')}
    {vaf(c, 'util-level', 'Util. Level', '', false, 'text', null, '1 character')}
    {ROOM_ROWS.map((r) => [
      vaf(c, 'room-' + r[0] + '-dims', 'Appx. ' + r[1] + ' Dimen.', '', false, 'text', null, '7 characters'),
      vaf(c, 'room-' + r[0] + '-level', 'Level', '', false, 'text', null, '1 character')
    ])}
  </div></fieldset>
);

/* ── Page 4: Marketing ── */
export const reinMarketing = (c) => (
  <fieldset><legend>Marketing</legend>
    <div className="lc-field"><label>Public Remarks</label>
      <textarea className="lc-rein-textarea" id="vf-public-remarks" maxLength="1000" style={{ minHeight: '140px' }} onInput={() => c.A.vaCountChars('public-remarks', 1000)}></textarea>
      <div className="rein-charcount" id="vf-public-remarks-cnt">Characters remaining: {c.left('public-remarks', 1000)}</div></div>
    <div className="lc-form-grid" style={{ marginTop: '12px' }}>
      {wide(fld(c, 'directions', 'Directions', false, 'text', null, '', 60))}
      {ms(c, 'photo-code', 'Photo Code', true, ['Exterior Plus Extra Photos (Photographer Fees Apply)', 'Take Exterior Photo Only (REIN Fee Applies)', 'Land, Commercial Listing - No Photo Required', 'Listing Agent/Office Uploads Own Photo(s)'])}
      {ms(c, 'web-exclude', 'Web Exclude', false, ['Exclude Address', 'Exclude AVM', 'Exclude Blogging', 'Exclude Listing'], 3)}
      {wide(fld(c, 'tour-branded', 'Virtual Tour Branded', false, 'text'))}
      {wide(fld(c, 'tour-nonbranded', 'Virtual Tour Non Branded', false, 'text'))}
      {wide(fld(c, 'tour-3d', 'Virtual Tour 3D Non Branded', false, 'text'))}
      {wide(fld(c, 'drone-video', 'Aerial Drone Video Non Branded', false, 'text'))}
    </div></fieldset>
);

/* ── Page 5: Financial and Auction ── */
export const reinFinancial = (c) => (
  <>
    {box('Financial',
      ms(c, 'seller-finance', 'Seller Finance Options', true, ['Assumption', 'Buy Option', 'Lease/Purchase', 'Non-Qualifying', 'None', 'Owner Financing', 'Owner Second', 'Trade', 'VHDA'], 4),
      vaf(c, 'agency-approved', 'Agency Approved (required for condo)', '', false, 'multiselect', ['All', 'Fannie Mae', 'FHA', 'Freddie Mac', 'None', 'Other', 'VA'], 'As applicable'),
      yn(c, 'seller-conc', 'Seller Concessions', false),
      fld(c, 'seller-concessions', 'Amount Seller Concessions ($)', false, 'number', null, 'Expressed in dollars'),
      wide(fld(c, 'seller-conc-desc', 'Seller Concessions Description', true, 'text', null, 'Required when Seller Concessions is Y')),
      fld(c, 'mortgage-bal', 'Appx. Mortgage Balance', false, 'text', null, '', 8),
      fld(c, 'mortgage-pmt', 'Appx. Mortgage Pmt.', false, 'text', null, '', 5),
      fld(c, 'payment-incl', 'Payment Incl. (T=Tax, I=Ins)', false, 'text', null, '', 2),
      fld(c, 'interest-rate', 'Interest Rate', false, 'text', null, '', 6),
      fld(c, 'loan-type', 'Loan Type', false, 'text', null, '', 6),
      fld(c, 'years-remaining', 'Years Remaining', false, 'text', null, '', 2),
      fld(c, 'min-cash', 'Minimum Cash on Assumpt.', false, 'text', null, '', 8),
      fld(c, 'appx-taxes', 'Appx. Taxes', true, 'text', null, '', 5),
      yn(c, 'has-hoa', 'CIC/HOA/POA', true),
      fld(c, 'mo-hoapoa-fees', 'Mo. CIC/HOA/POA Fees', true, 'text', null, '', 4),
      fld(c, 'mo-cic-fees', 'Mo. CIC/Condo Fees', true, 'text', null, '', 4),
      yn(c, 'release-liab', 'Release of Liab.', false),
      yn(c, 'sub-of-elig', 'Sub. of Elig.', false),
      fld(c, 'possession', 'Possession', true, 'text', null, '', 30))}
    <fieldset><legend>Auction</legend><p style={{ fontSize: '13px', color: 'var(--v-muted)', margin: '0 0 10px' }}>All fields required for Auction type listings.</p><div className="lc-form-grid">
      {fld(c, 'auction-site', 'Auction Website', false, 'text', null, '', 35)}
      {fld(c, 'auction-date', 'Auction Date', false, 'date')}
      {ms(c, 'auction-bid', 'Auction Bid Type', false, ['Live', 'Online'])}
      {yn(c, 'auction-early', 'Auction Early Offers', false)}
      {ms(c, 'auction-type', 'Auction Type', false, ['Absolute Bid', 'Disclosure Reserve Bid', 'Reserve Bid', 'Seller Confirmation'])}
      {ms(c, 'auction-value', 'Auction List Price Value', false, ['Assessed Value', 'Minimum Opening Bid', 'Other', 'Value Range'])}
      {fld(c, 'auction-premium', 'Auction Buyer Premium', false, 'text', null, '', 10)}
      {vaf(c, 'auction-req', 'Action Req. to Rep Bidder', '', false, 'multiselect', ['Attend-Onsite', 'Call Auctioneer', 'Complete Broker Reg Form', 'Deposit', 'Other-See Remarks', 'Register Online', 'Review bid package'], 'As applicable')}
      {fld(c, 'auction-explain', 'Auction Explanation Type', false, 'text')}
    </div></fieldset>
    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '20px' }}>
      <button type="button" className="lc-mls-btn primary" onClick={() => c.A.reinValidate()}>Validate Listing</button>
    </div><div id="va-result" style={{ marginTop: '14px' }}><Result r={c.M.result} /></div>
  </>
);

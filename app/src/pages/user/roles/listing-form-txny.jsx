/* The Listing Coordinator Texas and New York MLS form sections (vaStatus, vaProperty, vaFeatures, tx* and ny*),
   of roles/listing-coordinator.html. Generated once by dev/convert/listing.py; edit this file. */
import { vaf, ValidateResult } from './listing-fields.jsx';

export function VaStatus({ h }) {
  return (
    <fieldset>
      <legend>Listing Status</legend>
      <div className="lc-form-grid">
        {vaf(h, 'status', 'Status', 'Active', true, 'select', ['Active', 'Coming Soon', 'Pending', 'Under Contract', 'Withdrawn', 'Expired', 'Closed'])}
      </div>
    </fieldset>
  );
}

export function VaProperty({ h }) {
  return (
  <>
      <fieldset>
        <legend>Listing Details</legend>
        <div className="lc-form-grid">
          {vaf(h, 'prop-type', 'Type', 'Attached', true, 'select', ['Attached', 'Detached', 'Manufactured', 'Townhouse', 'Condo', 'Semi-Detached'])}
          {vaf(h, 'list-price', 'List Price ($)', '', false, 'number', null, 'Whole dollars, no commas')}
          {vaf(h, 'coming-soon-date', 'Coming Soon Start Date', '', false, 'date')}
          {vaf(h, 'contract-date', 'Listing Contract Date', '', true, 'date')}
          {vaf(h, 'net-price', 'Net Price', '', false, 'number')}
          {vaf(h, 'expiry-date', 'Expiry Date', '', false, 'date')}
          {vaf(h, 'list-type', 'List Type', '', true, 'select', ['', 'Standard Agency EA', 'Building Soon', 'FSBO Sale', 'HUD Sale', 'Independent Contractor EA', 'Exclusive Agency', 'Open Listing'])}
          {vaf(h, 'ownership', 'Ownership', '', true, 'select', ['', 'Condo', 'Fee Simple', 'Life Estate', 'Leasehold', 'Co-op', 'Land Trust'])}
          {vaf(h, 'zoning', 'Zoning', 'A1B', false, 'text')}
        </div>
      </fieldset>
      <fieldset>
        <legend>Property Details</legend>
        <div className="lc-form-grid">
          {vaf(h, 'bedrooms', '# Bedrooms', '', true, 'number')}
          {vaf(h, 'full-baths', '# Full Baths', '', true, 'number')}
          {vaf(h, 'stories', '# Stories', '', true, 'number')}
          {vaf(h, 'fireplaces', '# Fireplaces', '', true, 'number')}
          {vaf(h, 'year-built', 'Appx. Year Built', '', true, 'number')}
          {vaf(h, 'new-const', 'New Construction', 'No', true, 'toggle')}
          {vaf(h, 'model-name', 'Model Name', '', false, 'text')}
          {vaf(h, 'first-flr-bed', 'First Flr Bed & Full Bath YN', 'No', true, 'toggle')}
          {vaf(h, 'beds-ensuites', '# Beds w/ Ensuites', '', false, 'number')}
        </div>
      </fieldset>
      <fieldset>
        <legend>Owner Information</legend>
        <div className="lc-form-grid">
          {vaf(h, 'owner-name', 'Owners Name', '', true, 'text')}
          {vaf(h, 'owner-name2', 'Owner\'s Name 2', '', false, 'text')}
          {vaf(h, 'owner-phone', 'Owners Phone', '', false, 'text')}
        </div>
      </fieldset>
      <fieldset>
        <legend>Lot Information</legend>
        <div className="lc-form-grid">
          {vaf(h, 'lot-frontage', 'Appx. Lot Frontage', '', false, 'text')}
          {vaf(h, 'lot-depth', 'Appx. Lot Depth', '', false, 'text')}
          {vaf(h, 'acres', 'Approx. # Acres', '', false, 'text')}
          {vaf(h, 'lot-dims', 'Appx. Lot Dimensions', '', false, 'text')}
        </div>
      </fieldset>
      <fieldset>
        <legend>CIC / HOA / Condo Association</legend>
        <div className="lc-form-grid">
          <div className="lc-field full">
            {vaf(h, 'cic-name', 'CIC/Condo Assoc. Legal Name', '', true, 'text')}
          </div>
          <div className="lc-field full">
            {vaf(h, 'cic-mgmt', 'CIC/Condo Assoc. Mgmt. Co. and Contact Information', '', true, 'text')}
          </div>
          <div className="lc-field full">
            {vaf(h, 'hoa-name', 'CIC/HOA/POA Assoc. Legal Name', '', true, 'text')}
          </div>
          <div className="lc-field full">
            {vaf(h, 'hoa-mgmt', 'CIC/HOA/POA Assoc. Mgmt. Co. and Contact Information', '', true, 'text')}
          </div>
          {vaf(h, 'condo-level', 'Condo Level', '', true, 'number')}
        </div>
      </fieldset>
      <fieldset>
        <legend>{'Utilities & Compliance'}</legend>
        <div className="lc-form-grid">
          {vaf(h, 'sewer', 'Type Sewer', '', true, 'select', ['', 'City/County', 'Septic', 'Community', 'None', 'Other'])}
          {vaf(h, 'water', 'Type Water', '', true, 'select', ['', 'City/County', 'Well', 'Community', 'None', 'Other'])}
          {vaf(h, 'water-heater', 'Water Heater', '', true, 'select', ['', 'Electric', 'Gas', 'Propane', 'Tankless', 'Solar', 'Other'])}
          {vaf(h, 'contingencies', 'Contingencies', '', false, 'text')}
          {vaf(h, 'disclosures', 'Disclosures', '', true, 'multiselect', ['Assisted Living', 'Bank Repo', 'Board Approval', 'Call for Others', 'Common Interest Community', 'Disclosure Statement', 'Freddie Mac', 'Historic District', 'In Foreclosure', 'Lead Based Paint', 'None', 'Owner Licensed Realtor', 'POA/HOA Req Docs', 'Probate Listing', 'Resale Certif Req', 'Short Sale Approval Req', 'Trust'])}
        </div>
      </fieldset>
  </>
  );
}

export function VaFeatures({ h }) {
  return (
  <>
      <fieldset>
        <legend>{'Rooms & Interior'}</legend>
        <div className="lc-form-grid">
          {vaf(h, 'other-rooms', 'Other Rooms', '', false, 'multiselect', ['1st Floor BR', '1st Floor Full Bath', 'Attic', 'Bonus Room', 'Breakfast Area', 'Den', 'Exercise Room', 'Foyer', 'Game Room', 'Hobby Room', 'Laundry', 'Library', 'Loft', 'Media Room', 'Mud Room', 'Office', 'Porch', 'Study', 'Sun Room', 'Utility Closet', 'Workshop'])}
          {vaf(h, 'interior', 'Interior Features', '', false, 'multiselect', ['Bay/Bow Window', 'Cathedral Ceiling', 'Ceiling Fan(s)', 'Crown Molding', 'Fireplace Gas Propane', 'Fireplace Wood', 'Granite/Marble', 'Hardwood Floors', 'Jetted Tub', 'Pull Down Stairs', 'Recessed Lights', 'Separate Dining Room', 'Separate Family Room', 'Skylights', 'Two Primary Suites', 'Vaulted Ceiling', 'Walk-in Closet(s)', 'Wet Bar'])}
          {vaf(h, 'appliances', 'Appliances', '', true, 'multiselect', ['Dishwasher', 'Disposal', 'Dryer', 'Ice Maker', 'Microwave', 'Range-electric', 'Range-gas', 'Refrigerator', 'Trash Compactor', 'Washer'])}
        </div>
      </fieldset>
      <fieldset>
        <legend>{'Exterior & Lot'}</legend>
        <div className="lc-form-grid">
          {vaf(h, 'ext-features', 'Exterior Features', '', false, 'text')}
          {vaf(h, 'cic-amenities', 'CIC/CONDO/POA Amenities', '', false, 'multiselect', ['Boat Ramp', 'Boat Slip', 'Clubhouse', 'Exercise Rm', 'Gas', 'Golf Course', 'Laundry', 'Marina', 'Park', 'Playground', 'Pool', 'Sewer', 'Storage', 'Tennis', 'Trash Pickup', 'Water'])}
          {vaf(h, 'pool', 'Pool', '', true, 'select', ['', 'No Pool', 'Above Ground Pool', 'Community Pool', 'In Ground Pool'])}
          {vaf(h, 'fence', 'Fence Description', '', true, 'select', ['', 'None', 'Back Yard', 'Decorative', 'Front Yard', 'Full', 'Picket', 'Privacy', 'Split Rail', 'Wood'])}
          {vaf(h, 'waterfront', 'Waterfront', '', true, 'select', ['', 'Not Waterfront', 'Bay Front', 'Bay View', 'Creek Front', 'Lake Front', 'Lake View', 'Ocean Front', 'Ocean View', 'River Front', 'River View', 'Sound Front', 'Sound View'])}
          {vaf(h, 'view-desc', 'View Description', '', false, 'text')}
          {vaf(h, 'equipment', 'Equipment', '', false, 'multiselect', ['Central Vacuum', 'Generator', 'Hot Tub', 'Intercom', 'Irrigation System', 'Security System', 'Solar Panels'])}
        </div>
      </fieldset>
      <fieldset>
        <legend>{'Systems & Structure'}</legend>
        <div className="lc-form-grid">
          {vaf(h, 'parking', 'Parking', '', true, 'select', ['', '1 Car Garage', '2 Car Garage', '3 Car Garage', 'Assigned/Reserved', 'Carport', 'Driveway', 'Garage Door Opener', 'Off Street', 'On Street', 'Tandem'])}
          {vaf(h, 'heating', 'Heating', '', true, 'select', ['', 'Baseboard', 'Electric', 'Forced Air-Electric', 'Forced Air-Gas', 'Geo Thermal', 'Heat Pump', 'Hot Water', 'None', 'Radiant', 'Solar', 'Steam', 'Zoned'])}
          {vaf(h, 'cooling', 'Cooling', '', true, 'select', ['', 'Attic Fan', 'Ceiling Fan(s)', 'Central Air', 'None', 'Wall Unit', 'Window Unit', 'Zoned'])}
          {vaf(h, 'add-structures', 'Additional Structures (Residential)', '', false, 'multiselect', ['ADU', 'Barn', 'Carriage House', 'Det. Workshop', 'Garage Apartment', 'Guest House', 'Pool House', 'Storage Shed'])}
          {vaf(h, 'ext-siding', 'Exterior Siding', '', true, 'select', ['', 'Aluminum', 'Brick', 'Cedar', 'Concrete', 'Log', 'Fiber Cement', 'Metal', 'Shingle', 'Stone', 'Stucco', 'Vinyl', 'Wood'])}
          {vaf(h, 'foundation', 'Foundation Type', '', true, 'select', ['', 'Basement', 'Crawl Space', 'Pilings', 'Poured Concrete', 'Slab', 'Other'])}
          {vaf(h, 'unit-desc', 'Unit Description', '', false, 'text')}
          {vaf(h, 'miscellaneous', 'Miscellaneous', '', false, 'text')}
          {vaf(h, 'sustainable', 'Sustainable', '', false, 'text')}
          {vaf(h, 'green-cert', 'Green Certifications', '', false, 'text')}
        </div>
      </fieldset>
  </>
  );
}

export function TxAgent({ h }) {
  return (
  <>
      <fieldset>
        <legend>Listing Agent</legend>
        <div className="lc-form-grid">
          {vaf(h, 'agent-id', 'List Agent HAR/TREC ID #', '', true, 'text', null, 'Search by agent name or HAR ID')}
          {vaf(h, 'agent-name', 'Name', '', false, 'text')}
          {vaf(h, 'agent-office', 'Office Name', '', false, 'text')}
          {vaf(h, 'agent-email', 'Email', '', false, 'text')}
          {vaf(h, 'agent-officeid', 'Office ID', '', false, 'text')}
          {vaf(h, 'agent-email-ov', 'Email Override', '', false, 'text')}
          {vaf(h, 'agent-headoffice', 'Head Office ID', '', false, 'text')}
          {vaf(h, 'agent-direct', 'Direct Phone', '', false, 'text')}
          {vaf(h, 'agent-offphone', 'Office Phone', '', false, 'text')}
          {vaf(h, 'agent-other', 'Other Phone', '', false, 'text')}
          {vaf(h, 'agent-fax', 'Office Fax', '', false, 'text')}
          {vaf(h, 'agent-fax-ov', 'Fax Override', '', false, 'text')}
        </div>
      </fieldset>
      <fieldset>
        <legend>2nd Listing Agent (optional)</legend>
        <div className="lc-form-grid">
          {vaf(h, 'agent2-id', '2nd List Agent HAR/TREC ID #', '', false, 'text', null, 'Search by agent name or HAR ID')}
          {vaf(h, 'agent2-name', 'Name', '', false, 'text')}
          {vaf(h, 'agent2-office', 'Office Name', '', false, 'text')}
          {vaf(h, 'agent2-email', 'Email', '', false, 'text')}
          {vaf(h, 'agent2-officeid', 'Office ID', '', false, 'text')}
          {vaf(h, 'agent2-direct', 'Direct Phone', '', false, 'text')}
          {vaf(h, 'agent2-offphone', 'Office Phone', '', false, 'text')}
        </div>
      </fieldset>
      <fieldset>
        <legend>{'Showing & Access'}</legend>
        <div className="lc-form-grid">
          {vaf(h, 'lockbox', 'Lock Box Type', '', true, 'multiselect', ['Supra Lockbox', 'Sentrilock', 'Combo Lockbox', 'None', 'Other'], null)}
          {vaf(h, 'showing', 'Showing Instructions', '', false, 'text')}
          {vaf(h, 'vacant', 'Vacant?', 'No', true, 'toggle')}
        </div>
      </fieldset>
      <fieldset>
        <legend>Agent Remarks (not visible to public)</legend>
        {vaf(h, 'agent-remarks', 'Agent Remarks', '', false, 'textarea', null, 'Visible to agents only in MLS')}
      </fieldset>
  </>
  );
}

export function TxLocation({ h }) {
  return (
  <>
      <fieldset>
        <legend>Step 1 — Enter the Address of the Property</legend>
        <div className="lc-form-grid">
          {vaf(h, 'street-num', 'Street #', '2931', true, 'text')}
          {vaf(h, 'dir-prefix', 'Dir Prefix', '', false, 'select', ['', 'E', 'N', 'NE', 'NW', 'S', 'SE', 'SW', 'W'])}
          {vaf(h, 'street-name', 'Street Name', 'McDonough', true, 'text')}
          {vaf(h, 'street-type', 'Street Type', 'Way', true, 'select', ['', 'Avenue', 'Boulevard', 'Circle', 'Court', 'Drive', 'Lane', 'Loop', 'Place', 'Road', 'Street', 'Trail', 'Way'])}
          {vaf(h, 'dir-suffix', 'Dir Suffix', '', false, 'select', ['', 'E', 'N', 'NE', 'NW', 'S', 'SE', 'SW', 'W'])}
          {vaf(h, 'unit-num', 'Unit #', '', false, 'text')}
          {vaf(h, 'state', 'State', 'TX', true, 'select', ['TX'])}
          {vaf(h, 'county', 'County', 'Fort Bend', true, 'select', ['', 'Fort Bend', 'Harris', 'Brazoria', 'Montgomery', 'Waller'])}
          {vaf(h, 'city', 'City', 'Katy', true, 'select', ['', 'Katy', 'Houston', 'Richmond', 'Sugar Land', 'Fulshear'])}
          {vaf(h, 'zip', 'Zip Code', '77494', true, 'text')}
          {vaf(h, 'zip4', 'Zip Code + 4', '', false, 'text')}
        </div>
      </fieldset>
      <fieldset>
        <legend>Step 2 — Location on Map</legend>
        <div style={{ background: '#f1f5f9', borderRadius: '10px', padding: '16px', fontSize: '13.5px', color: 'var(--v-muted)', textAlign: 'center' }}>{' In the live HAR MLS, you would use the map to pin the exact property location. In this training form, the address fields above are used to verify your input. '}</div>
      </fieldset>
      <fieldset>
        <legend>{'Step 3 — Subdivision & Schools'}</legend>
        <div className="lc-form-grid">
          {vaf(h, 'subdivision', 'Subdivision Name', 'Tamarron Sec 9', true, 'select', ['', 'Tamarron Sec 9', 'Cinco Ranch', 'Cross Creek Ranch', 'Elyson', 'Grand Lakes', 'Katy Manor', 'Firethorne', 'Jordan Ranch', 'Pine Mill Ranch'])}
          {vaf(h, 'neighborhood', 'Neighborhood Name', '', false, 'text')}
          {vaf(h, 'mud', 'Municipal Utility District (MUD)', 'Fort Bend MUD 182', true, 'select', ['', 'Fort Bend MUD 182', 'None', 'Other MUD'])}
          <div className="lc-field full">
            {vaf(h, 'legal-desc', 'Legal Description', 'Lot 11, Block 1, Tamarron Sec 9', false, 'text')}
          </div>
          {vaf(h, 'middle-school', 'Middle School', '', true, 'select', ['', 'Beckendorff Junior High', 'Haskett Junior High', 'Woodcreek Junior High'])}
          {vaf(h, 'elem-school', 'Elementary School', '', true, 'select', ['', 'Woodcreek Elementary', 'Wolman Elementary', 'Tamarron Elementary'])}
          {vaf(h, 'other-schools', 'Other Public Schools', 'Lamar Consolidated ISD', false, 'text')}
        </div>
      </fieldset>
  </>
  );
}

export function TxMarketing({ h }) {
  return (
  <>
      <fieldset><legend>Public Remarks</legend><p style={{ fontSize: '13px', color: 'var(--v-muted)', margin: '0 0 10px' }}>Visible to the public. No contact information. No Fair Housing-sensitive language.</p>{' '}<textarea className="lc-rein-textarea" id="vf-public-remarks" style={{ minHeight: '160px' }} onInput={(event) => { h.vaCountChars('public-remarks',2500); }} placeholder="Describe the property…"></textarea>{' '}<div className="rein-charcount" id="vf-public-remarks-cnt">{'Characters remaining: ' + h.f().cnt('public-remarks', 2500)}</div></fieldset>
      <fieldset>
        <legend>{'Agent Directions & Access'}</legend>
        <div className="lc-form-grid">
          {vaf(h, 'directions', 'Directions', '', false, 'text', null, 'Driving directions from a landmark')}
          {vaf(h, 'photo-code', 'Photo Code', '', true, 'select', ['', 'Listing Agent/Office Uploads Own Photos (LO)', 'Exterior plus extra photos (photographer fee applies)', 'Take Exterior photo Only', 'Land/Commercial Listing - No Photo Required'])}
        </div>
      </fieldset>
      <fieldset>
        <legend>{'Virtual Tours & Media Links'}</legend>
        <div className="lc-form-grid">
          {vaf(h, 'tour-branded', 'Virtual Tour Branded', '', false, 'text', null, 'URL — branded with agent name/logo')}
          {vaf(h, 'tour-nonbranded', 'Virtual Tour Non Branded', '', false, 'text', null, 'URL — no agent branding (required for MLS display)')}
          {vaf(h, 'tour-3d', 'Virtual Tour 3D Non Branded', '', false, 'text', null, 'URL — Matterport or similar 3D tour')}
          {vaf(h, 'drone-video', 'Aerial Drone Video Non Branded', '', false, 'text', null, 'URL — drone footage, no branding')}
        </div>
      </fieldset>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '20px' }}><button type="button" className="lc-mls-btn primary" onClick={(event) => { h.vaValidate(); }}>Validate Listing</button>{' '}<button type="button" className="lc-mls-btn outline" onClick={(event) => { h.vaRevealRemarks(); }}>Reveal Sample Remarks</button></div>
      <div id="va-result" style={{ marginTop: '14px' }}><ValidateResult h={h} /></div>
      <div className={h.f().reveal ? 'lc-reveal-box show' : 'lc-reveal-box'} id="va-sample-box">
        <div className="lc-reveal-lbl">Sample public remarks — HAR, Katy TX</div>
        <div>Welcome to 2931 McDonough Way in the master-planned Tamarron community of Katy! This home offers a functional open floor plan with an island kitchen and a spacious primary suite. Zoned to Lamar Consolidated ISD, with resort-style community amenities including lakes and trails, and easy access to the Grand Parkway. HOA and Fort Bend MUD 182 apply, buyer to verify all fees. Schedule your private showing today!</div>
      </div>
  </>
  );
}

export function TxFinancial({ h }) {
  return (
  <>
      <fieldset>
        <legend>{'Financing & Concessions'}</legend>
        <div className="lc-form-grid">
          {vaf(h, 'seller-finance', 'Seller Finance Options', '', true, 'select', ['', 'None', 'Assumable', 'Lease Purchase', 'Owner Finance', 'Subject to Existing Mortgage'])}
          {vaf(h, 'agency-approved', 'Agency Approved', '', true, 'multiselect', ['None', 'All', 'Fannie Mae', 'FHA', 'Freddie Mac', 'Other', 'VA'])}
        </div>
        <div className="lc-callout-warn" style={{ margin: '14px 0 6px', fontSize: '13px' }}>{' Seller Concession fields may not be used to offer compensation to any buyer\'s agent. Broker commissions are fully negotiable and not set by law or MLS. '}</div>
        <div className="lc-form-grid">
          {vaf(h, 'seller-concessions', 'Amount Seller Concessions $ (Expressed in Dollars)', '', false, 'number')}
          <div className="lc-field"><label>Seller Concessions Description</label>{' '}<textarea className="lc-rein-textarea" id="vf-seller-conc-desc" style={{ minHeight: '70px' }} onInput={(event) => { h.vaCountChars('seller-conc-desc',200); }} placeholder="Describe concessions (optional)"></textarea>{' '}<div className="rein-charcount" id="vf-seller-conc-desc-cnt">{'Characters remaining: ' + h.f().cnt('seller-conc-desc', 200)}</div></div>
        </div>
      </fieldset>
      <fieldset>
        <legend>Mortgage Information</legend>
        <div className="lc-form-grid">
          {vaf(h, 'mortgage-pmt', 'Appx. Mortgage Pmt.', '', false, 'number')}
          {vaf(h, 'mortgage-bal', 'Appx. Mortgage Balance', '', false, 'number')}
          {vaf(h, 'payment-incl', 'Payment Incl.', '', false, 'text')}
          {vaf(h, 'interest-rate', 'Interest Rate', '', false, 'text')}
          {vaf(h, 'loan-type', 'Loan Type', '', false, 'text')}
          {vaf(h, 'years-remaining', 'Years Remaining', '', false, 'number')}
          {vaf(h, 'min-cash', 'Minimum Cash on Assumpt.', '', false, 'number')}
          {vaf(h, 'appx-taxes', 'Appx. Taxes', '', true, 'number')}
        </div>
      </fieldset>
      <fieldset>
        <legend>HOA / MUD Fees</legend>
        <div className="lc-form-grid">
          {vaf(h, 'has-hoa', 'Mandatory HOA', 'Yes', true, 'toggle')}
          {vaf(h, 'mo-cic-fees', 'Annual HOA Fee', '1300', true, 'number')}
          {vaf(h, 'mo-hoapoa-fees', 'MUD Tax Rate', '', true, 'number')}
          {vaf(h, 'sub-of-fig', 'Sub. of Fig.', 'No', false, 'toggle')}
          {vaf(h, 'release-liab', 'Release of Liab.', 'No', false, 'toggle')}
          {vaf(h, 'possession', 'Possession', '', true, 'text')}
        </div>
      </fieldset>
  </>
  );
}

export function NyAgent({ h }) {
  return (
  <>
      <fieldset>
        <legend>Listing Agent</legend>
        <div className="lc-form-grid">
          {vaf(h, 'agent-id', 'List Agent NYSAMLS/UNYREIS ID #', '', true, 'text', null, 'Search by agent name or MLS ID')}
          {vaf(h, 'agent-name', 'Name', '', false, 'text')}
          {vaf(h, 'agent-office', 'Office Name', '', false, 'text')}
          {vaf(h, 'agent-email', 'Email', '', false, 'text')}
          {vaf(h, 'agent-officeid', 'Office ID', '', false, 'text')}
          {vaf(h, 'agent-email-ov', 'Email Override', '', false, 'text')}
          {vaf(h, 'agent-headoffice', 'Head Office ID', '', false, 'text')}
          {vaf(h, 'agent-direct', 'Direct Phone', '', false, 'text')}
          {vaf(h, 'agent-offphone', 'Office Phone', '', false, 'text')}
          {vaf(h, 'agent-other', 'Other Phone', '', false, 'text')}
          {vaf(h, 'agent-fax', 'Office Fax', '', false, 'text')}
          {vaf(h, 'agent-fax-ov', 'Fax Override', '', false, 'text')}
        </div>
      </fieldset>
      <fieldset>
        <legend>2nd Listing Agent (optional)</legend>
        <div className="lc-form-grid">
          {vaf(h, 'agent2-id', '2nd List Agent NYSAMLS/UNYREIS ID #', '', false, 'text', null, 'Search by agent name or MLS ID')}
          {vaf(h, 'agent2-name', 'Name', '', false, 'text')}
          {vaf(h, 'agent2-office', 'Office Name', '', false, 'text')}
          {vaf(h, 'agent2-email', 'Email', '', false, 'text')}
          {vaf(h, 'agent2-officeid', 'Office ID', '', false, 'text')}
          {vaf(h, 'agent2-direct', 'Direct Phone', '', false, 'text')}
          {vaf(h, 'agent2-offphone', 'Office Phone', '', false, 'text')}
        </div>
      </fieldset>
      <fieldset>
        <legend>{'Showing & Access'}</legend>
        <div className="lc-form-grid">
          {vaf(h, 'lockbox', 'Lock Box Type', '', true, 'multiselect', ['Supra Lockbox', 'Combo Lockbox', 'None', 'Other'], null)}
          {vaf(h, 'showing', 'Showing Instructions', '', false, 'text')}
          {vaf(h, 'vacant', 'Vacant?', 'No', true, 'toggle')}
        </div>
      </fieldset>
      <fieldset>
        <legend>Agent Remarks (not visible to public)</legend>
        {vaf(h, 'agent-remarks', 'Agent Remarks', '', false, 'textarea', null, 'Visible to agents only in MLS')}
      </fieldset>
  </>
  );
}

export function NyLocation({ h }) {
  return (
  <>
      <fieldset>
        <legend>Step 1 — Enter the Address of the Property</legend>
        <div className="lc-form-grid">
          {vaf(h, 'street-num', 'Street #', '15', true, 'text')}
          {vaf(h, 'dir-prefix', 'Dir Prefix', '', false, 'select', ['', 'E', 'N', 'NE', 'NW', 'S', 'SE', 'SW', 'W'])}
          {vaf(h, 'street-name', 'Street Name', 'Braintree', true, 'text')}
          {vaf(h, 'street-type', 'Street Type', 'Crescent', true, 'select', ['', 'Avenue', 'Circle', 'Court', 'Crescent', 'Drive', 'Lane', 'Place', 'Road', 'Street', 'Way'])}
          {vaf(h, 'dir-suffix', 'Dir Suffix', '', false, 'select', ['', 'E', 'N', 'NE', 'NW', 'S', 'SE', 'SW', 'W'])}
          {vaf(h, 'unit-num', 'Unit #', '', false, 'text')}
          {vaf(h, 'state', 'State', 'NY', true, 'select', ['NY'])}
          {vaf(h, 'county', 'County', 'Monroe', true, 'select', ['', 'Monroe', 'Ontario', 'Wayne', 'Livingston'])}
          {vaf(h, 'city', 'City', 'Penfield', true, 'select', ['', 'Penfield', 'Rochester', 'Webster', 'Fairport', 'Pittsford'])}
          {vaf(h, 'zip', 'Zip Code', '14526', true, 'text')}
          {vaf(h, 'zip4', 'Zip Code + 4', '', false, 'text')}
        </div>
      </fieldset>
      <fieldset>
        <legend>Step 2 — Location on Map</legend>
        <div style={{ background: '#f1f5f9', borderRadius: '10px', padding: '16px', fontSize: '13.5px', color: 'var(--v-muted)', textAlign: 'center' }}>{' In the live NYSAMLS/UNYREIS system, you would use the map to pin the exact property location. In this training form, the address fields above are used to verify your input. '}</div>
      </fieldset>
      <fieldset>
        <legend>{'Step 3 — Subdivision & Schools'}</legend>
        <div className="lc-form-grid">
          {vaf(h, 'subdivision', 'Subdivision Name', 'Beacon Hills Townhouses', true, 'select', ['', 'Beacon Hills Townhouses', 'Cobblestone Creek', 'Fieldstone', 'Salt Point', 'Shadow Pines'])}
          {vaf(h, 'neighborhood', 'Neighborhood Name', '', false, 'text')}
          {vaf(h, 'tax-parcel', 'Tax Parcel ID', '264200-109-050-0003-036-000-000B', true, 'text')}
          <div className="lc-field full">
            {vaf(h, 'legal-desc', 'Legal Description', '', false, 'text')}
          </div>
          {vaf(h, 'middle-school', 'Middle School', '', true, 'select', ['', 'Bay Trail Middle School', 'Schroeder High School'])}
          {vaf(h, 'elem-school', 'Elementary School', '', true, 'select', ['', 'Cobblestone Elementary', 'Harris Hill Elementary', 'Scribner Road Elementary'])}
          {vaf(h, 'other-schools', 'Other Public Schools', 'Webster Central School District', false, 'text')}
        </div>
      </fieldset>
  </>
  );
}

export function NyMarketing({ h }) {
  return (
  <>
      <fieldset><legend>Public Remarks</legend><p style={{ fontSize: '13px', color: 'var(--v-muted)', margin: '0 0 10px' }}>Visible to the public. No contact information. No Fair Housing-sensitive language.</p>{' '}<textarea className="lc-rein-textarea" id="vf-public-remarks" style={{ minHeight: '160px' }} onInput={(event) => { h.vaCountChars('public-remarks',2500); }} placeholder="Describe the property…"></textarea>{' '}<div className="rein-charcount" id="vf-public-remarks-cnt">{'Characters remaining: ' + h.f().cnt('public-remarks', 2500)}</div></fieldset>
      <fieldset>
        <legend>{'Agent Directions & Access'}</legend>
        <div className="lc-form-grid">
          {vaf(h, 'directions', 'Directions', '', false, 'text', null, 'Driving directions from a landmark')}
          {vaf(h, 'photo-code', 'Photo Code', '', true, 'select', ['', 'Listing Agent/Office Uploads Own Photos (LO)', 'Exterior plus extra photos (photographer fee applies)', 'Take Exterior photo Only', 'Land/Commercial Listing - No Photo Required'])}
        </div>
      </fieldset>
      <fieldset>
        <legend>{'Virtual Tours & Media Links'}</legend>
        <div className="lc-form-grid">
          {vaf(h, 'tour-branded', 'Virtual Tour Branded', '', false, 'text', null, 'URL — branded with agent name/logo')}
          {vaf(h, 'tour-nonbranded', 'Virtual Tour Non Branded', '', false, 'text', null, 'URL — no agent branding (required for MLS display)')}
          {vaf(h, 'tour-3d', 'Virtual Tour 3D Non Branded', '', false, 'text', null, 'URL — Matterport or similar 3D tour')}
          {vaf(h, 'drone-video', 'Aerial Drone Video Non Branded', '', false, 'text', null, 'URL — drone footage, no branding')}
        </div>
      </fieldset>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '20px' }}><button type="button" className="lc-mls-btn primary" onClick={(event) => { h.vaValidate(); }}>Validate Listing</button>{' '}<button type="button" className="lc-mls-btn outline" onClick={(event) => { h.vaRevealRemarks(); }}>Reveal Sample Remarks</button></div>
      <div id="va-result" style={{ marginTop: '14px' }}><ValidateResult h={h} /></div>
      <div className={h.f().reveal ? 'lc-reveal-box show' : 'lc-reveal-box'} id="va-sample-box">
        <div className="lc-reveal-lbl">Sample public remarks — Penfield, NY</div>
        <div>Charming move-in-ready townhouse in sought-after Beacon Hills, Penfield! Two bedrooms, an updated half bath on the main level, and a bright open layout. Low-maintenance living with HOA-managed exterior and grounds, zoned to Webster Central School District. Estate sale, sold as-is. Delayed negotiations, please include proof of funds or lender pre-approval with all offers.</div>
      </div>
  </>
  );
}

export function NyFinancial({ h }) {
  return (
  <>
      <fieldset>
        <legend>{'Financing & Concessions'}</legend>
        <div className="lc-form-grid">
          {vaf(h, 'seller-finance', 'Seller Finance Options', '', true, 'select', ['', 'None', 'Assumable', 'Lease Purchase', 'Owner Finance', 'Subject to Existing Mortgage'])}
          {vaf(h, 'agency-approved', 'Agency Approved', '', true, 'multiselect', ['None', 'All', 'Fannie Mae', 'FHA', 'Freddie Mac', 'Other', 'VA'])}
        </div>
        <div className="lc-callout-warn" style={{ margin: '14px 0 6px', fontSize: '13px' }}>{' Seller Concession fields may not be used to offer compensation to any buyer\'s agent. Broker commissions are fully negotiable and not set by law or MLS. '}</div>
        <div className="lc-form-grid">
          {vaf(h, 'seller-concessions', 'Amount Seller Concessions $ (Expressed in Dollars)', '', false, 'number')}
          <div className="lc-field"><label>Seller Concessions Description</label>{' '}<textarea className="lc-rein-textarea" id="vf-seller-conc-desc" style={{ minHeight: '70px' }} onInput={(event) => { h.vaCountChars('seller-conc-desc',200); }} placeholder="Describe concessions (optional)"></textarea>{' '}<div className="rein-charcount" id="vf-seller-conc-desc-cnt">{'Characters remaining: ' + h.f().cnt('seller-conc-desc', 200)}</div></div>
        </div>
      </fieldset>
      <fieldset>
        <legend>Mortgage Information</legend>
        <div className="lc-form-grid">
          {vaf(h, 'mortgage-pmt', 'Appx. Mortgage Pmt.', '', false, 'number')}
          {vaf(h, 'mortgage-bal', 'Appx. Mortgage Balance', '', false, 'number')}
          {vaf(h, 'payment-incl', 'Payment Incl.', '', false, 'text')}
          {vaf(h, 'interest-rate', 'Interest Rate', '', false, 'text')}
          {vaf(h, 'loan-type', 'Loan Type', '', false, 'text')}
          {vaf(h, 'years-remaining', 'Years Remaining', '', false, 'number')}
          {vaf(h, 'min-cash', 'Minimum Cash on Assumpt.', '', false, 'number')}
          {vaf(h, 'appx-taxes', 'Appx. Taxes', '', true, 'number')}
        </div>
      </fieldset>
      <fieldset>
        <legend>HOA Fees</legend>
        <div className="lc-form-grid">
          {vaf(h, 'has-hoa', 'HOA', 'Yes', true, 'toggle')}
          {vaf(h, 'mo-cic-fees', 'Mo. HOA Fees', '328', true, 'number')}
          {vaf(h, 'mo-hoapoa-fees', 'Special Assessments', '', true, 'number')}
          {vaf(h, 'sub-of-fig', 'Sub. of Fig.', 'No', false, 'toggle')}
          {vaf(h, 'release-liab', 'Release of Liab.', 'No', false, 'toggle')}
          {vaf(h, 'possession', 'Possession', '', true, 'text')}
        </div>
      </fieldset>
  </>
  );
}

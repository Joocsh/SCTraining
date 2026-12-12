/* The Listing Coordinator case of California: 139 S Edinburgh Ave, Beverly Grove: its eight steps (caStep0 to caStep7
   of roles/listing-coordinator.html). Generated once by dev/convert/listing.py; edit this file. */
import { EmailStep } from './engine.jsx';
import { wfNav, wfField, wfSelect, wfTextarea, FinalScore } from './listing-wf.jsx';

export function CaStep0({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 1 — Client Email</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' An email has arrived from the listing agent. Read it carefully — all details here are what you will need to complete the Listing Data Input Form and eventually the MLS entry. '}</p>
      <div className="wf-email">
        <div className="wf-email-header">
          <div className="wf-email-subject">Listing Coordination Needed — 139 S Edinburgh Ave, Beverly Grove</div>
          <div className="wf-email-meta">
            <div className="wf-email-row"><span className="wf-email-row-lbl">From:</span>{' Ben Belack <bba@theagencyre.com>'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">To:</span>{' Listing Coordinator'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">Date:</span>{' July 10, 2026 — 9:14 AM'}</div>
          </div>
        </div>
        <div className="wf-email-body">
          <p>Hi,</p>
          <p>I need your help coordinating the listing for a new property I'm taking on. I met with my client Garry A. Randall (Trustee of The Randall Trust) yesterday and we've agreed to move forward. Here's everything you'll need:</p>
          <p><strong>Property:</strong></p>
          <ul>
            <li>Address: 139 S Edinburgh Ave, Los Angeles, CA 90048</li>
            <li>Neighborhood: Beverly Grove</li>
            <li>APN: 5511-023-009</li>
            <li>Type: Single Family Residential — Spanish Style, 2 stories, built 1939</li>
            <li>Living Area: 2,386 sq ft | Lot: 6,751 sq ft (50 ft × 135 ft)</li>
            <li>Bedrooms: 4 | Bathrooms: 3 (2 full / 1 three-quarter)</li>
            <li>Garage: 2-car detached (non-conforming)</li>
            <li>Pool: No | Spa: No | Fireplaces: 2</li>
            <li>HOA: None | Mello-Roos: No</li>
          </ul>
          <p><strong>Listing Terms:</strong></p>
          <ul>
            <li>List Price: $3,995,000</li>
            <li>Listing Type: Exclusive Right to Sell</li>
            <li>On Market Date: July 17, 2026</li>
            <li>Expiration Date: October 17, 2026</li>
            <li>Total Commission: 5% (2.5% co-op to buyer's agent)</li>
          </ul>
          <p><strong>{'Recent Updates (from permits & seller disclosure):'}</strong></p>
          <ul>
            <li>Kitchen remodel — finaled June 2021 (LADBS-2021-KT-44821)</li>
            <li>Roof replacement (clay tile) — finaled September 2019</li>
            <li>Electrical panel upgrade 200A — finaled March 2017</li>
            <li>3rd bathroom addition — finaled November 2008</li>
          </ul>
          <p><strong>Seller preferences:</strong></p>
          <ul>
            <li>Property is currently vacant — easy to show, lockbox OK</li>
            <li>Preferred close: 30 to 45 days from acceptance</li>
            <li>No known material defects; SPQ has been completed</li>
            <li>Possession at close of escrow</li>
          </ul>
          <p>Please prepare the Residential Data Input Form and send it back to me for review. The seller and I will sign and return it. Once that's back, we can proceed to the MLS entry.</p>
          <p>Let me know if you have any questions.</p>
          <div className="wf-sig">{' Ben Belack | The Agency, Beverly Hills'}<br />{' DRE #01900787 | (424) 233-0922 | bba@theagencyre.com '}</div>
        </div>
      </div>
      {wfNav(h, false)}
    </div>
  );
}

export function CaStep1({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 2 — Residential Data Input Form</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Complete the REIN Residential Data Input Form using the agent email and tax records as your reference. Leave no required field blank. '}</p>
      <div className="wf-form-section">
        <h4>Listing Information</h4>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-list-type', 'Listing Type', ['Exclusive Right to Sell', 'Exclusive Agency', 'Open Listing'])}
          {wfField(h, 'wf-list-price', 'List Price', 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-on-market', 'On Market Date', 'date', '', '', false)}
          {wfField(h, 'wf-exp-date', 'Expiration Date', 'date', '', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-mls-area', 'MLS Area / Zone', 'text', 'e.g. C19', '', false)}
          {wfField(h, 'wf-commission', 'Total Commission %', 'text', 'e.g. 5%', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-cobroke', 'Co-op (Buyer Agent) %', 'text', 'e.g. 2.5%', '', false)}
          {wfSelect(h, 'wf-possession', 'Possession', ['At Close of Escrow', 'Negotiable', 'Tenant Occupied', 'Seller Needs Time'])}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Property Location</h4>
        <div className="wf-form-row cols3">
          {wfField(h, 'wf-st-no', 'Street No.', 'text', '', '', false)}
          {wfSelect(h, 'wf-st-dir', 'Direction', ['N', 'S', 'E', 'W', 'NE', 'NW', 'SE', 'SW'])}
          {wfField(h, 'wf-st-name', 'Street Name', 'text', '', '', false)}
        </div>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-st-sfx', 'Suffix', ['Ave', 'Blvd', 'Ct', 'Dr', 'Ln', 'Pl', 'Rd', 'St', 'Way'])}
          {wfField(h, 'wf-unit', 'Unit / Apt', 'text', '', '', false)}
        </div>
        <div className="wf-form-row cols3">
          {wfField(h, 'wf-city', 'City', 'text', '', '', false)}
          {wfField(h, 'wf-state', 'State', 'text', 'CA', '', false)}
          {wfField(h, 'wf-zip', 'Zip Code', 'text', '', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-county', 'County', 'text', '', '', false)}
          {wfField(h, 'wf-subdivision', 'Subdivision / Tract', 'text', '', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-apn', 'APN / Parcel No.', 'text', 'XXXX-XXX-XXX', '', false)}
          {wfField(h, 'wf-cross-st', 'Nearest Cross Street', 'text', '', '', false)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Property Information</h4>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-prop-type', 'Property Type', ['Single Family Residential', 'Condominium', 'Townhome', 'Multi-Family', 'Land'])}
          {wfSelect(h, 'wf-prop-style', 'Architectural Style', ['Spanish', 'Traditional', 'Contemporary', 'Craftsman', 'Tudor', 'Modern', 'Ranch', 'Cape Cod', 'Mediterranean', 'Victorian', 'Colonial', 'Mid-Century Modern', 'Other'])}
        </div>
        <div className="wf-form-row cols3">
          {wfField(h, 'wf-yr-built', 'Year Built', 'text', 'YYYY', '', false)}
          {wfSelect(h, 'wf-new-const', 'New Construction', ['No', 'Yes'])}
          {wfField(h, 'wf-stories', 'Number of Stories', 'text', '', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-living-area', 'Living Area (sq ft)', 'text', '', '', false)}
          {wfSelect(h, 'wf-sqft-src', 'Sq Ft Source', ['Assessor', 'Appraiser', 'Owner', 'Plans', 'Estimated'])}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-lot-sf', 'Lot Size (sq ft)', 'text', '', '', false)}
          {wfField(h, 'wf-lot-dim', 'Lot Dimensions', 'text', 'W × D', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-zoning', 'Zoning', 'text', '', '', false)}
          {wfSelect(h, 'wf-occupancy', 'Occupancy Status', ['Vacant', 'Owner Occupied', 'Tenant Occupied'])}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Room Information</h4>
        <div className="wf-form-row cols3">
          {wfField(h, 'wf-beds', 'Bedrooms', 'number', '', '', false)}
          {wfField(h, 'wf-baths-full', 'Full Baths', 'number', '', '', false)}
          {wfField(h, 'wf-baths-34', '3/4 Baths', 'number', '', '', false)}
        </div>
        <div className="wf-form-row cols3">
          {wfField(h, 'wf-baths-half', 'Half Baths', 'number', '', '', false)}
          {wfField(h, 'wf-total-rooms', 'Total Rooms', 'number', '', '', false)}
          {wfField(h, 'wf-fireplaces', 'Fireplaces', 'number', '', '', false)}
        </div>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-fam-rm', 'Family Room', ['Yes', 'No'])}
          {wfSelect(h, 'wf-dining', 'Formal Dining Room', ['Yes', 'No', 'Combo/Great Room'])}
        </div>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-office', 'Office / Den', ['Yes', 'No'])}
          {wfSelect(h, 'wf-laundry', 'Laundry Location', ['In Unit', 'Hookups Only', 'In Garage', 'Laundry Room', 'Community Facility', 'None'])}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Interior Features</h4>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-flooring', 'Primary Flooring', ['Hardwood', 'Tile', 'Carpet', 'Vinyl/LVP', 'Concrete', 'Mixed'])}
          {wfSelect(h, 'wf-ac', 'Cooling', ['Central Air', 'Window/Wall Units', 'Ductless Mini-Split', 'None'])}
        </div>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-heat', 'Heating', ['Central Forced Air / Gas', 'Electric', 'Radiant', 'Wall Furnace', 'None'])}
          {wfSelect(h, 'wf-water-htr', 'Water Heater', ['Gas', 'Electric', 'Tankless Gas', 'Tankless Electric', 'Solar', 'Unknown'])}
        </div>
        <div className="wf-form-row cols1">
          {wfTextarea(h, 'wf-appliances', 'Appliances (list included items)', 'e.g. Refrigerator, Range, Dishwasher, Microwave...', 2)}
        </div>
        <div className="wf-form-row cols1">
          {wfTextarea(h, 'wf-kitchen', 'Kitchen Features', 'e.g. Remodeled, Quartz counters, Center island...', 2)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>{'Exterior & Structure'}</h4>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-exterior', 'Exterior Material', ['Stucco', 'Wood Siding', 'Brick', 'Vinyl', 'Fiber Cement', 'Stone', 'Mixed'])}
          {wfSelect(h, 'wf-roof', 'Roof Material', ['Clay Tile', 'Concrete Tile', 'Composition Shingle', 'Flat/Built-Up', 'Metal', 'Wood Shake', 'Spanish Tile'])}
        </div>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-foundation', 'Foundation', ['Raised / Combination', 'Slab', 'Pier & Beam', 'Basement', 'Mixed'])}
          {wfSelect(h, 'wf-pool', 'Pool', ['None', 'Private', 'Community', 'Private & Community'])}
        </div>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-spa', 'Spa / Jacuzzi', ['None', 'Private', 'Community'])}
          {wfSelect(h, 'wf-fence', 'Fencing', ['None', 'Wood', 'Wrought Iron', 'Block/Masonry', 'Privacy', 'Partial'])}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>{'Garage & Parking'}</h4>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-garage-type', 'Garage Type', ['Attached', 'Detached', 'None', 'Carport', 'Tandem'])}
          {wfField(h, 'wf-garage-spaces', 'Garage Spaces', 'number', '', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-covered-spaces', 'Total Covered Spaces', 'number', '', '', false)}
          {wfSelect(h, 'wf-garage-door', 'Garage Door Opener', ['Yes', 'No'])}
        </div>
        <div className="wf-form-row cols1">
          {wfTextarea(h, 'wf-parking-notes', 'Additional Parking Notes', 'e.g. Street parking, non-conforming structure, etc.', 2)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>{'Utilities & Site'}</h4>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-water', 'Water Source', ['Public / LADWP', 'Well', 'Other'])}
          {wfSelect(h, 'wf-sewer', 'Sewer / Sanitation', ['Public Sewer', 'Septic', 'Unknown'])}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-electric', 'Electric Provider', 'text', 'e.g. LADWP', '', false)}
          {wfField(h, 'wf-gas', 'Gas Provider', 'text', 'e.g. SoCalGas', '', false)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>{'Financial & HOA'}</h4>
        <div className="wf-form-row">
          {wfField(h, 'wf-ann-taxes', 'Annual Taxes', 'text', '$0.00', '', false)}
          {wfField(h, 'wf-tax-year', 'Tax Year', 'text', 'YYYY', '', false)}
        </div>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-hoa', 'HOA', ['No', 'Yes'])}
          {wfField(h, 'wf-hoa-fee', 'HOA Monthly Fee', 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-mello-roos', 'Mello-Roos / Special Assessments', ['No', 'Yes'])}
          {wfSelect(h, 'wf-senior', 'Senior Community', ['No', 'Yes'])}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Showing Instructions</h4>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-key-type', 'Key / Access Type', ['Supra Lockbox', 'Combo Lockbox', 'Appointment Only', 'Call Listing Agent', 'Go Direct'])}
          {wfSelect(h, 'wf-pets', 'Pets on Premises', ['No', 'Yes — Dog', 'Yes — Cat', 'Yes — Other'])}
        </div>
        <div className="wf-form-row cols1">
          {wfTextarea(h, 'wf-show-inst', 'Showing Instructions / Access Notes', 'e.g. Property is vacant. Lockbox on front door. Please leave lights off.', 2)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Remarks</h4>
        <div className="wf-form-row cols1">
          {wfTextarea(h, 'wf-pub-remarks', 'Public Remarks (500 character max)', 'Describe the property for buyers — highlight key features and recent updates.', 5)}
        </div>
        <div className="wf-form-row cols1">
          {wfTextarea(h, 'wf-agent-remarks', 'Agent / Private Remarks', 'Notes for cooperating agents only.', 3)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Listing Agent</h4>
        <div className="wf-form-row">
          {wfField(h, 'wf-agent-name', 'Agent Name', 'text', '', '', false)}
          {wfField(h, 'wf-agent-lic', 'DRE License #', 'text', 'XXXXXXXX', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-agent-phone', 'Agent Phone', 'tel', '(XXX) XXX-XXXX', '', false)}
          {wfField(h, 'wf-agent-email', 'Agent Email', 'email', '', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-firm', 'Brokerage / Firm', 'text', '', '', false)}
          {wfField(h, 'wf-firm-phone', 'Firm Phone', 'tel', '', '', false)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Seller Information (Internal — Not for MLS)</h4>
        <div className="wf-form-row">
          {wfField(h, 'wf-seller-name', 'Seller Name(s)', 'text', 'Trust / Entity or Individual', '', false)}
          {wfField(h, 'wf-seller-phone', 'Seller Phone', 'tel', '', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-seller-email', 'Seller Email', 'email', '', '', false)}
          {wfField(h, 'wf-seller-addr', 'Seller Mailing Address (if different)', 'text', '', '', false)}
        </div>
      </div>
      {wfNav(h, true)}
    </div>
  );
}

export function CaStep2({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 3 — Email to Agent</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Compose a professional email to Ben Belack with the completed Residential Data Input Form attached. Be clear, concise, and confirm the next steps. '}</p>
      <div className="wf-compose">
        <div className="wf-compose-header">
          <div className="wf-compose-field"><span className="wf-compose-lbl">To:</span>{' '}<input type="text" defaultValue="Ben Belack <bba@theagencyre.com>" readOnly /></div>
          <div className="wf-compose-field"><span className="wf-compose-lbl">Subject:</span>{' '}<input type="text" id="wf-email-subj" placeholder="Enter subject line..." defaultValue="RE: 139 S Edinburgh Ave — Residential Data Input Form Completed" /></div>
        </div>
        <div className="wf-compose-body">
          <EmailStep id="wf-email-body" role="listing" scenario="listing-ca-agent-email" prompt={'Data Input Form confirmation email to agent, 139 S Edinburgh Ave'} placeholder={'Compose your email here...\n\nReference: the completed REIN Residential Data Input Form for 139 S Edinburgh Ave is attached. Confirm any details and indicate what you need next.'} maxScore={5} />
        </div>
      </div>
      <div className="lc-callout-info" style={{ marginBottom: '16px' }}><strong>Reminder:</strong>{' Your email should reference the property address, confirm you have completed the Data Input Form, note any items that require the agent\'s clarification, and request their review and signatures to proceed. '}</div>
      {wfNav(h, true)}
    </div>
  );
}

export function CaStep3({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 4 — Signed Document Received</div>
      <div className="wf-signed-banner">{' ✓ Both signatures received — document is fully executed. '}</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Ben Belack and Garry A. Randall (Trustee) have reviewed and signed the Residential Data Input Form. The document is now fully executed. Review the signed version below before proceeding to the MLS entry. '}</p>
      <div className="wf-email">
        <div className="wf-email-header">
          <div className="wf-email-subject">SIGNED: 139 S Edinburgh Ave — Residential Data Input Form</div>
          <div className="wf-email-meta">
            <div className="wf-email-row"><span className="wf-email-row-lbl">From:</span>{' Ben Belack <bba@theagencyre.com>'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">To:</span>{' Listing Coordinator'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">Date:</span>{' July 11, 2026 — 2:48 PM'}</div>
          </div>
        </div>
        <div className="wf-email-body">
          <p>Hi,</p>
          <p>Attached is the signed Residential Data Input Form for 139 S Edinburgh Ave. Elena and I have both reviewed and signed. Everything looks correct — please go ahead and proceed with the MLS entry on CRMLS.</p>
          <p>A few notes from the seller:</p>
          <ul>
            <li>She'd prefer we list the dining room chandelier as excluded from sale</li>
            <li>She confirms no pest issues; clearance on file from 2024</li>
            <li>Seller will accept showing requests via agent; no need for 24-hour notice</li>
          </ul>
          <p>Thanks — let me know once it's live.</p>
          <div className="wf-sig">{' Ben Belack | The Agency, Beverly Hills'}<br />{' DRE #01900787 | (424) 233-0922 '}</div>
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Execution — Signatures</h4>
        <div className="wf-form-row">
          <div className="wf-field"><label>Listing Agent Signature</label>{' '}<div className="wf-sig-line"><span className="wf-sig-stamp">Ben Belack</span>{' '}<span style={{ fontSize: '12px', color: 'var(--v-muted)', marginLeft: '12px' }}>Signed Jul 11, 2026</span></div></div>
          <div className="wf-field"><label>Seller / Trustee Signature</label>{' '}<div className="wf-sig-line"><span className="wf-sig-stamp">Garry A. Randall, Trustee</span>{' '}<span style={{ fontSize: '12px', color: 'var(--v-muted)', marginLeft: '12px' }}>Signed Jul 11, 2026</span></div></div>
        </div>
        <div className="wf-form-row">
          <div className="wf-field"><label>Property Address</label>{' '}<input type="text" defaultValue="139 S Edinburgh Ave, Los Angeles, CA 90048" readOnly /></div>
          <div className="wf-field"><label>List Price</label>{' '}<input type="text" defaultValue="$3,995,000" readOnly /></div>
        </div>
        <div className="wf-form-row cols3">
          <div className="wf-field"><label>List Date</label>{' '}<input type="text" defaultValue="July 17, 2026" readOnly /></div>
          <div className="wf-field"><label>Expiration</label>{' '}<input type="text" defaultValue="October 17, 2026" readOnly /></div>
          <div className="wf-field"><label>Commission</label>{' '}<input type="text" defaultValue="5% (2.5% co-op)" readOnly /></div>
        </div>
      </div>
      {wfNav(h, true)}
    </div>
  );
}

export function CaStep4({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 5 — Enter Listing in MLS</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' The signed listing agreement is in place. It\'s time to enter the property on CRMLS. Use the tax record and signed Data Input Form as your reference — the MLS form should be filled in entirely from that information. '}</p>
      <div className="wf-form-section" style={{ textAlign: 'center' }}><h4>Launch CRMLS Entry</h4><p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 18px' }}>{' Click below to open the CA MLS Practice panel pre-loaded for 139 S Edinburgh Ave. Complete the full form before returning here. '}</p>{' '}<button className="wf-redirect-btn" onClick={(event) => { h.wfGoMLS(); }}>Open CRMLS — 139 S Edinburgh Ave →</button>{' '}<p style={{ fontSize: '12px', color: 'var(--v-muted)', margin: '0' }}>{' You can return to this workflow at any time using the Case Simulator button in the navigation. '}</p></div>
      <div className="lc-callout-info"><strong>What to do:</strong>{' Fill in all required fields in the CRMLS MLS form. Use the Tax Record tool to look up property details. When done, come back here and click Continue. '}</div>
      {wfNav(h, true)}
    </div>
  );
}

export function CaStep5({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 6 — Buyer Offer Received</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' An offer has arrived on 139 S Edinburgh Ave. Review it carefully — you will use these details to prepare the Net Sheet for the seller. '}</p>
      <div className="wf-email">
        <div className="wf-email-header">
          <div className="wf-email-subject">Offer Submitted — 139 S Edinburgh Ave, Beverly Grove</div>
          <div className="wf-email-meta">
            <div className="wf-email-row"><span className="wf-email-row-lbl">From:</span>{' Sofia Reyes <sreyes@pacificcoastrealty.com>'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">To:</span>{' Ben Belack <bba@theagencyre.com>'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">CC:</span>{' Listing Coordinator'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">Date:</span>{' July 22, 2026 — 4:31 PM'}</div>
          </div>
        </div>
        <div className="wf-email-body">
          <p>David,</p>
          <p>Please find below the terms of the offer my clients are submitting for 139 S Edinburgh Ave:</p>
          <p><strong>Buyers:</strong>{' James & Yuki Nakamura'}</p>
          <p><strong>Offer Terms:</strong></p>
          <ul>
            <li>{'Offer Price: '}<strong>$3,150,000</strong></li>
            <li>Earnest Money Deposit (EMD): $75,000 (to be deposited within 3 business days of acceptance)</li>
            <li>Down Payment: 20% ($630,000)</li>
            <li>Loan Amount: $2,520,000 — Conventional, 30-year fixed</li>
            <li>Close of Escrow: 30 days from acceptance (target: August 22, 2026)</li>
          </ul>
          <p><strong>Contingencies:</strong></p>
          <ul>
            <li>Inspection Contingency: 17 days from acceptance</li>
            <li>Loan Contingency: 21 days from acceptance</li>
            <li>Appraisal Contingency: 17 days from acceptance</li>
          </ul>
          <p><strong>Additional Terms:</strong></p>
          <ul>
            <li>Buyers request all kitchen appliances remain</li>
            <li>Dining room chandelier: buyers agree to exclusion</li>
            <li>Possession: at close of escrow</li>
            <li>Offer expires: July 24, 2026 at 5:00 PM</li>
            <li>Property to be sold AS-IS subject to inspection rights</li>
          </ul>
          <p>Please present to your client and advise. We are eager to move forward and our buyers are well-qualified — pre-approval attached.</p>
          <div className="wf-sig">{' Sofia Reyes | Pacific Coast Realty'}<br />{' DRE #02081294 | (323) 555-0247 | sreyes@pacificcoastrealty.com '}</div>
        </div>
      </div>
      {wfNav(h, true)}
    </div>
  );
}

export function CaStep6({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 7 — Seller Net Sheet</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Prepare the Estimated Seller Net Sheet based on the buyer\'s offer. This document will be sent to the seller so they can evaluate the offer. Fill in all fields using the offer details from the previous step. '}</p>
      <div className="wf-form-section">
        <h4>Offer Information</h4>
        <div className="wf-form-row">
          {wfField(h, 'ns-prop-addr', 'Property Address', 'text', '', '', false)}
          {wfField(h, 'ns-offer-price', 'Offer Price', 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'ns-coe-date', 'Target Close of Escrow', 'date', '', '', false)}
          {wfField(h, 'ns-emd', 'Earnest Money Deposit', 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row cols3">
          {wfField(h, 'ns-down-pct', 'Down Payment %', 'text', '0%', '', false)}
          {wfField(h, 'ns-down-amt', 'Down Payment Amount', 'text', '$0.00', '', false)}
          {wfSelect(h, 'ns-loan-type', 'Loan Type', ['Conventional', 'FHA', 'VA', 'Jumbo', 'Cash', 'Other'])}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'ns-loan-amt', 'Loan Amount', 'text', '$0.00', '', false)}
          {wfField(h, 'ns-offer-exp', 'Offer Expiration', 'text', '', '', false)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Seller Closing Costs</h4>
        <div className="wf-form-row">
          {wfField(h, 'ns-escrow-fee', 'Escrow Fee (Seller Portion)', 'text', '$0.00', '', false)}
          {wfField(h, 'ns-title-ins', 'Title Insurance (CLTA Policy)', 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'ns-county-tax', 'County Transfer Tax ($1.10 / $1,000)', 'text', '$0.00', '', false)}
          {wfField(h, 'ns-city-tax', 'City Transfer Tax ($4.50 / $1,000)', 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'ns-nhd', 'Natural Hazard Disclosure (NHD) Report', 'text', '$0.00', '', false)}
          {wfField(h, 'ns-home-warranty', 'Home Warranty (if offered by seller)', 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'ns-pest', 'Pest Inspection / Clearance (if agreed)', 'text', '$0.00', '', false)}
          {wfField(h, 'ns-hoa-transfer', 'HOA Transfer Fee', 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'ns-hoa-docs', 'HOA Document Prep Fee', 'text', '$0.00', '', false)}
          {wfField(h, 'ns-recording', 'Recording Fees', 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'ns-buyer-credit', 'Buyer Credit / Concessions', 'text', '$0.00', '', false)}
          {wfField(h, 'ns-repair-credit', 'Repair Credit (if negotiated)', 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row cols1">
          {wfTextarea(h, 'ns-other-costs', 'Other Costs (describe)', 'Additional seller costs not listed above...', 2)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Agent Commission</h4>
        <div className="wf-form-row">
          {wfField(h, 'ns-list-comm-pct', 'Listing Agent Commission %', 'text', '0%', '', false)}
          {wfField(h, 'ns-list-comm-amt', 'Listing Agent Commission $', 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'ns-ba-comm-pct', "Buyer's Agent Commission %", 'text', '0%', '', false)}
          {wfField(h, 'ns-ba-comm-amt', "Buyer's Agent Commission $", 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'ns-total-comm', 'Total Commission $', 'text', '$0.00', '', false)}
          <div className="wf-field"></div>
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Mortgage Payoff (Seller's Loan)</h4>
        <div className="wf-form-row">
          {wfField(h, 'ns-loan-balance', 'Estimated Loan Balance', 'text', '$0.00', '', false)}
          {wfField(h, 'ns-accrued-int', 'Accrued Interest (estimated)', 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'ns-reconveyance', 'Reconveyance / Lien Release Fee', 'text', '$0.00', '', false)}
          {wfField(h, 'ns-demand-fee', 'Demand / Payoff Statement Fee', 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'ns-payoff-total', 'Total Payoff Estimate', 'text', '$0.00', '', false)}
          <div className="wf-field"></div>
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Prorations (at Close of Escrow)</h4>
        <div className="wf-form-row">
          {wfField(h, 'ns-prop-tax-pro', 'Property Tax Proration', 'text', '$0.00', '', false)}
          {wfField(h, 'ns-hoa-pro', 'HOA Dues Proration', 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'ns-rent-pro', 'Rental Income Proration (if applicable)', 'text', '$0.00', '', false)}
          <div className="wf-field"></div>
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Contingency Timeline</h4>
        <div className="wf-form-row cols3">
          {wfField(h, 'ns-insp-days', 'Inspection Contingency (days)', 'number', '', '', false)}
          {wfField(h, 'ns-loan-days', 'Loan Contingency (days)', 'number', '', '', false)}
          {wfField(h, 'ns-appr-days', 'Appraisal Contingency (days)', 'number', '', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'ns-insp-date', 'Inspection Removal Date', 'date', '', '', false)}
          {wfField(h, 'ns-loan-date', 'Loan/Appraisal Removal Date', 'date', '', '', false)}
        </div>
      </div>
      <div className="wf-net-total">
        <h4>Estimated Net to Seller</h4>
        <div className="wf-net-row"><span>Offer Price</span><input type="text" id="ns-sum-price" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.3)', color: '#fff', fontSize: '13px', width: '120px', textAlign: 'right', outline: 'none', fontFamily: 'inherit' }} /></div>
        <div className="wf-net-row"><span>(-) Total Closing Costs</span><input type="text" id="ns-sum-costs" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.3)', color: '#fff', fontSize: '13px', width: '120px', textAlign: 'right', outline: 'none', fontFamily: 'inherit' }} /></div>
        <div className="wf-net-row"><span>(-) Total Commission</span><input type="text" id="ns-sum-comm" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.3)', color: '#fff', fontSize: '13px', width: '120px', textAlign: 'right', outline: 'none', fontFamily: 'inherit' }} /></div>
        <div className="wf-net-row"><span>(-) Mortgage Payoff</span><input type="text" id="ns-sum-payoff" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.3)', color: '#fff', fontSize: '13px', width: '120px', textAlign: 'right', outline: 'none', fontFamily: 'inherit' }} /></div>
        <div className="wf-net-row big"><span>= Estimated Net to Seller</span><input type="text" id="ns-sum-net" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.5)', color: '#fff', fontSize: '16px', width: '140px', textAlign: 'right', outline: 'none', fontFamily: 'inherit', fontWeight: '800' }} /></div>
        <p style={{ fontSize: '11.5px', color: 'rgba(255,255,255,.55)', margin: '12px 0 0' }}>This is an estimate only. Actual figures will vary. Prepared by listing coordinator; not a guarantee of proceeds.</p>
      </div>
      {wfNav(h, true)}
    </div>
  );
}

export function CaStep7({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 8 — Send Net Sheet to Seller</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Compose a professional email to Garry A. Randall presenting the net sheet and a summary of the offer. Then review the workflow validation to confirm you completed all steps correctly. '}</p>
      <div className="wf-compose">
        <div className="wf-compose-header">
          <div className="wf-compose-field"><span className="wf-compose-lbl">To:</span>{' '}<input type="text" defaultValue="Garry A. Randall <grandall@email.com>" readOnly /></div>
          <div className="wf-compose-field"><span className="wf-compose-lbl">CC:</span>{' '}<input type="text" defaultValue="Ben Belack <bba@theagencyre.com>" readOnly /></div>
          <div className="wf-compose-field"><span className="wf-compose-lbl">Subject:</span>{' '}<input type="text" id="wf-seller-subj" defaultValue="Offer Review: 139 S Edinburgh Ave — Estimated Net Sheet Enclosed" /></div>
        </div>
        <div className="wf-compose-body">
          <EmailStep id="wf-seller-body" role="listing" scenario="listing-ca-offer-summary" prompt={'Offer/net sheet summary email, 139 S Edinburgh Ave'} placeholder={'Compose your email to the seller here...\n\nInclude: offer price, key terms, your estimated net proceeds, and a recommendation or summary for the agent to review with the seller.'} maxScore={5} />
        </div>
      </div>
      <div className="wf-score-card">
        <div className="wf-score-header">Workflow Validation — 139 S Edinburgh Ave</div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Reviewed agent email and extracted all property details</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Completed REIN Residential Data Input Form (all sections)</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Sent completed form to listing agent via professional email</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Received and reviewed fully executed (signed) document</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Entered property into CRMLS (MLS Practice panel)</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Reviewed buyer offer from Sofia Reyes / Pacific Coast Realty</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Prepared Estimated Seller Net Sheet with all cost fields</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Composed and sent net sheet email to seller and listing agent</span></div>
      </div>
      <FinalScore h={h} />
      <div className="lc-result" style={{ marginTop: '16px' }}>
        <div className="lc-result-pct" style={{ fontSize: '36px' }}>✓</div>
        <p><strong>Full Listing Workflow Complete.</strong></p>
        <p style={{ fontSize: '13.5px', color: 'var(--v-muted)' }}>{' You guided 139 S Edinburgh Ave through every stage of the listing coordination process — from first contact with the agent through buyer offer and net sheet delivery to the seller. This is the core of what a listing coordinator does on a real California transaction. '}</p>
        <div className="lc-result-actions"><button className="lc-result-btn primary" onClick={(event) => { h.wfRestart(); }}>Restart Workflow</button>{' '}<button className="lc-result-btn outline" onClick={(event) => { h.wfReset(); }}>Back to Scenarios</button></div>
      </div>
    </div>
  );
}

export const CA_STEPS = [CaStep0, CaStep1, CaStep2, CaStep3, CaStep4, CaStep5, CaStep6, CaStep7];

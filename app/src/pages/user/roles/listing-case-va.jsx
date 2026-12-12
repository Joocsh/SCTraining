/* The Listing Coordinator case of Virginia: 4232 Maplehurst Road, Virginia Beach: its eight steps (valStep0 to valStep7
   of roles/listing-coordinator.html). Generated once by dev/convert/listing.py; edit this file. */
import { EmailStep } from './engine.jsx';
import { wfNav, wfField, wfSelect, wfDocBtn, FinalScore, ValPriceDecision } from './listing-wf.jsx';

export function ValStep0({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 1: Client Email</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' An email has arrived from the listing agent. Read it carefully, this is what you will need for the REIN Residential Data Input Form. '}</p>
      <div className="wf-email">
        <div className="wf-email-header">
          <div className="wf-email-subject">Listing Coordination Needed, 4232 Maplehurst Road, Virginia Beach</div>
          <div className="wf-email-meta">
            <div className="wf-email-row"><span className="wf-email-row-lbl">From:</span>{' Shannon Paschall <shannon@atcoastalrealty.com>'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">To:</span>{' Listing Coordinator'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">Date:</span>{' December 3, 2025 — 10:40 AM'}</div>
          </div>
        </div>
        <div className="wf-email-body">
          <p>Hi,</p>
          <p>New listing for Jemal Tamem. Here's what you need:</p>
          <ul>
            <li><strong>Property:</strong>{' 4232 Maplehurst Road, Virginia Beach, VA 23462 (Timberlake Sec 5, Block A, Lot 15)'}</li>
            <li><strong>Seller:</strong>{' Jemal Tamem'}</li>
            <li><strong>List Price:</strong>{' $299,900'}</li>
            <li><strong>Listing Type:</strong>{' Exclusive Right to Sell, REIN MLS'}</li>
            <li><strong>On Market:</strong>{' December 10, 2025 | '}<strong>Expiration:</strong>{' June 10, 2026'}</li>
            <li><strong>Commission:</strong>{' 6% total, 3% co-op to buyer\'s agent'}</li>
            <li><strong>HOA:</strong>{' None'}</li>
          </ul>
          <p>Property is vacant, lockbox is fine. Please prepare the Residential Data Input Form so we can get this Active before the weekend.</p>
          <div className="wf-sig">{' Shannon Paschall | AtCoastal Realty'}<br />{' (757) 418-1495 | shannon@atcoastalrealty.com '}</div>
        </div>
      </div>
      {wfNav(h, false)}
    </div>
  );
}

export function ValStep1({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 2: Residential Data Input Form</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Complete the REIN Residential Data Input Form using the agent email as your reference. '}</p>
      <div className="wf-form-section">
        <h4>Listing Information</h4>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-va-list-type', 'Listing Type', ['Exclusive Right to Sell', 'Exclusive Agency', 'Open Listing'])}
          {wfField(h, 'wf-va-list-price', 'List Price', 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-va-on-market', 'On Market Date', 'date', '', '', false)}
          {wfField(h, 'wf-va-exp-date', 'Expiration Date', 'date', '', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-va-commission', 'Total Commission %', 'text', 'e.g. 6%', '', false)}
          {wfField(h, 'wf-va-cobroke', 'Co-op (Buyer Agent) %', 'text', 'e.g. 3%', '', false)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Property Location</h4>
        <div className="wf-form-row cols3">
          {wfField(h, 'wf-va-street', 'Street Address', 'text', '', '', false)}
          {wfField(h, 'wf-va-city', 'City', 'text', '', '', false)}
          {wfField(h, 'wf-va-zip', 'Zip Code', 'text', '', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-va-subdiv', 'Subdivision', 'text', '', '', false)}
          {wfField(h, 'wf-va-lotblk', 'Lot / Block', 'text', '', '', false)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Property Information</h4>
        <div className="wf-form-row cols3">
          {wfField(h, 'wf-va-beds', 'Bedrooms', 'number', '', '', false)}
          {wfField(h, 'wf-va-baths', 'Bathrooms', 'number', '', '', false)}
          {wfField(h, 'wf-va-garage', 'Garage Spaces', 'number', '', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-va-sqft', 'Living Area (sq ft)', 'text', '', '', false)}
          {wfSelect(h, 'wf-va-hoa', 'HOA', ['Yes', 'No'])}
        </div>
      </div>
      {wfNav(h, true)}
    </div>
  );
}

export function ValStep2({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 3: Email to Agent</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Compose a professional email to Shannon Paschall with the completed Data Input Form attached. '}</p>
      <div className="wf-compose">
        <div className="wf-compose-header">
          <div className="wf-compose-field"><span className="wf-compose-lbl">To:</span>{' '}<input type="text" defaultValue="Shannon Paschall <shannon@atcoastalrealty.com>" readOnly /></div>
          <div className="wf-compose-field"><span className="wf-compose-lbl">Subject:</span>{' '}<input type="text" id="wf-va-email-subj" defaultValue="RE: 4232 Maplehurst Road, Data Input Form Completed" /></div>
        </div>
        <div className="wf-compose-body">
          <EmailStep id="wf-va-email-body" role="listing" scenario="listing-va-agent-email" prompt={'Data Input Form confirmation email to agent, Virginia listing'} placeholder={'Compose your email here...\n\nConfirm the Data Input Form is complete and request the agent and seller\'s signatures to proceed.'} maxScore={5} />
        </div>
      </div>
      {wfNav(h, true)}
    </div>
  );
}

export function ValStep3({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 4: Signed Document Received</div>
      <div className="wf-signed-banner">✓ Both signatures received, listing agreement is fully executed.</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Shannon Paschall and Jemal Tamem have signed the listing agreement. Review the key terms before proceeding to MLS entry. '}</p>
      <div className="wf-form-section">
        <h4>Execution</h4>
        <div className="wf-form-row">
          {wfField(h, 'wf-va-addr-confirm', 'Property Address', 'text', '', '4232 Maplehurst Road, Virginia Beach, VA 23462', true)}
          {wfField(h, 'wf-va-price-confirm', 'List Price', 'text', '', '$299,900', true)}
        </div>
        <div className="wf-form-row cols3">
          {wfField(h, 'wf-va-list-confirm', 'List Date', 'text', '', 'December 10, 2025', true)}
          {wfField(h, 'wf-va-exp-confirm', 'Expiration', 'text', '', 'June 10, 2026', true)}
          {wfField(h, 'wf-va-comm-confirm', 'Commission', 'text', '', '6% (3% co-op)', true)}
        </div>
      </div>
      {wfNav(h, true)}
    </div>
  );
}

export function ValStep4({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 5: Enter Listing in MLS</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' The signed listing agreement is in place. Enter the property on REIN MLS, using the signed Data Input Form as your reference. '}</p>
      <div className="wf-form-section" style={{ textAlign: 'center' }}><h4>Launch REIN MLS Entry</h4><p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 18px' }}>{' Click below to open the VA MLS Practice panel pre-loaded for 4232 Maplehurst Road. Complete the full form before returning here. '}</p>{' '}<button className="wf-redirect-btn" onClick={(event) => { h.wfGoMLSVA(); }}>Open REIN MLS, 4232 Maplehurst Road →</button>{' '}<p style={{ fontSize: '12px', color: 'var(--v-muted)', margin: '0' }}>{' You can return to this workflow at any time using the Case Simulator button in the navigation. '}</p></div>
      {wfNav(h, true)}
    </div>
  );
}

export function ValStep5({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 6: Buyer Offer Received</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' An offer has arrived on 4232 Maplehurst Road. Review it carefully, you\'ll use these terms to prepare the net sheet. '}</p>
      <div className="wf-email">
        <div className="wf-email-header">
          <div className="wf-email-subject">Offer Submitted, 4232 Maplehurst Road</div>
          <div className="wf-email-meta">
            <div className="wf-email-row"><span className="wf-email-row-lbl">From:</span>{' Bobbi Wood <bwood@bhhsrwtowne.com>'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">To:</span>{' Shannon Paschall'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">CC:</span>{' Listing Coordinator'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">Date:</span>{' January 14, 2026 — 1:39 PM'}</div>
          </div>
        </div>
        <div className="wf-email-body">
          <p>Shannon,</p>
          <p>My client Diane Nwaonicha is submitting an offer on Maplehurst Road:</p>
          <ul>
            <li>{'Offer Price: '}<strong>$285,000</strong></li>
            <li>Financing: FHA, $14,250 down, $269,750 loan</li>
            <li>Earnest Money: $1,000, held by BHHS RW Towne Realty</li>
            <li>Settlement Date: February 11, 2026</li>
          </ul>
          <p>Well-qualified buyer, please present.</p>
          <div className="wf-sig">Bobbi Wood | BHHS RW Towne Realty</div>
        </div>
      </div>
      <div className="wf-doc-list">{wfDocBtn(h, '../assets/docs/tc-va/ratified-contract.pdf', 'View the actual ratified contract')}</div>
      <ValPriceDecision h={h} />
      {wfNav(h, true)}
    </div>
  );
}

export function ValStep6({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 7: Seller Net Sheet</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Prepare the estimated seller net sheet from the offer terms above. '}</p>
      <div className="wf-form-section">
        <h4>Offer Information</h4>
        <div className="wf-form-row">
          {wfField(h, 'ns-va-offer-price', 'Offer Price', 'text', '$0.00', '', false)}
          {wfField(h, 'ns-va-coe', 'Settlement Date', 'date', '', '', false)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Seller Closing Costs (Virginia)</h4>
        <div className="wf-form-row">
          {wfField(h, 'ns-va-grantor-tax', "Grantor's Tax ($1 per $1,000, customary seller cost in VA)", 'text', '$0.00', '', false)}
          {wfField(h, 'ns-va-settlement', 'Settlement / Attorney Fee (seller portion)', 'text', '$0.00', '', false)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>{'Commission & Payoff'}</h4>
        <div className="wf-form-row">
          {wfField(h, 'ns-va-comm', 'Total Commission (6%)', 'text', '$0.00', '', false)}
          {wfField(h, 'ns-va-payoff', "Seller's Mortgage Payoff (estimated)", 'text', '$0.00', '', false)}
        </div>
      </div>
      <div className="wf-net-total">
        <h4>Estimated Net to Seller</h4>
        <div className="wf-net-row"><span>Offer Price</span><input type="text" id="ns-va-sum-price" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.3)', color: '#fff', fontSize: '13px', width: '120px', textAlign: 'right', outline: 'none', fontFamily: 'inherit' }} /></div>
        <div className="wf-net-row"><span>(-) Total Closing Costs</span><input type="text" id="ns-va-sum-costs" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.3)', color: '#fff', fontSize: '13px', width: '120px', textAlign: 'right', outline: 'none', fontFamily: 'inherit' }} /></div>
        <div className="wf-net-row"><span>(-) Total Commission</span><input type="text" id="ns-va-sum-comm" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.3)', color: '#fff', fontSize: '13px', width: '120px', textAlign: 'right', outline: 'none', fontFamily: 'inherit' }} /></div>
        <div className="wf-net-row"><span>(-) Mortgage Payoff</span><input type="text" id="ns-va-sum-payoff" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.3)', color: '#fff', fontSize: '13px', width: '120px', textAlign: 'right', outline: 'none', fontFamily: 'inherit' }} /></div>
        <div className="wf-net-row big"><span>= Estimated Net to Seller</span><input type="text" id="ns-va-sum-net" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.5)', color: '#fff', fontSize: '16px', width: '140px', textAlign: 'right', outline: 'none', fontFamily: 'inherit', fontWeight: '800' }} /></div>
      </div>
      {wfNav(h, true)}
    </div>
  );
}

export function ValStep7({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 8: Send Net Sheet to Seller</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Compose the email to Jemal Tamem, then review the workflow validation below. '}</p>
      <div className="wf-compose">
        <div className="wf-compose-header">
          <div className="wf-compose-field"><span className="wf-compose-lbl">To:</span>{' '}<input type="text" defaultValue="Jemal Tamem" readOnly /></div>
          <div className="wf-compose-field"><span className="wf-compose-lbl">CC:</span>{' '}<input type="text" defaultValue="Shannon Paschall" readOnly /></div>
          <div className="wf-compose-field"><span className="wf-compose-lbl">Subject:</span>{' '}<input type="text" id="wf-va-seller-subj" defaultValue="Offer Review: 4232 Maplehurst Road, Estimated Net Sheet Enclosed" /></div>
        </div>
        <div className="wf-compose-body">
          <EmailStep id="wf-va-seller-body" role="listing" scenario="listing-va-offer-summary" prompt={'Offer/net sheet summary email, Virginia listing'} placeholder={'Include the offer price, key terms, and estimated net proceeds.'} maxScore={5} />
        </div>
      </div>
      <div className="wf-score-card">
        <div className="wf-score-header">Workflow Validation, 4232 Maplehurst Road</div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Reviewed agent email and extracted all property details</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Completed the REIN Residential Data Input Form</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Sent the completed form to the listing agent</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Received and reviewed the fully executed listing agreement</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Entered the property on REIN MLS</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Reviewed the buyer offer from BHHS RW Towne Realty</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Prepared the estimated seller net sheet</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Sent the net sheet email to the seller and agent</span></div>
      </div>
      <FinalScore h={h} />
      <div className="lc-result" style={{ marginTop: '16px' }}>
        <div className="lc-result-pct" style={{ fontSize: '36px' }}>✓</div>
        <p><strong>Full Listing Workflow Complete.</strong></p>
        <p style={{ fontSize: '13.5px', color: 'var(--v-muted)' }}>{' You guided 4232 Maplehurst Road through every stage of listing coordination, from first contact through buyer offer and net sheet delivery. '}</p>
        <div className="lc-result-actions"><button className="lc-result-btn primary" onClick={(event) => { h.wfRestart(); }}>Restart Workflow</button>{' '}<button className="lc-result-btn outline" onClick={(event) => { h.wfReset(); }}>Back to Scenarios</button></div>
      </div>
    </div>
  );
}

export const VA_STEPS = [ValStep0, ValStep1, ValStep2, ValStep3, ValStep4, ValStep5, ValStep6, ValStep7];

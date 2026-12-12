/* The Listing Coordinator case of Texas: 2931 McDonough Way, Katy: its eight steps (txlStep0 to txlStep7
   of roles/listing-coordinator.html). Generated once by dev/convert/listing.py; edit this file. */
import { EmailStep } from './engine.jsx';
import { wfNav, wfField, wfSelect, wfDocBtn, FinalScore } from './listing-wf.jsx';

export function TxlStep0({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 1: Client Email</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' An email has arrived from the listing agent. Read it carefully, this is what you will need for the HAR/TREC Data Input Form. '}</p>
      <div className="wf-email">
        <div className="wf-email-header">
          <div className="wf-email-subject">Listing Coordination Needed, 2931 McDonough Way, Katy</div>
          <div className="wf-email-meta">
            <div className="wf-email-row"><span className="wf-email-row-lbl">From:</span>{' Cole Watkins <cole@thebridgegroup.exp>'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">To:</span>{' Listing Coordinator'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">Date:</span>{' March 2, 2026 — 10:05 AM'}</div>
          </div>
        </div>
        <div className="wf-email-body">
          <p>Hi,</p>
          <p>I've just signed a new listing with Steven Burdick. Here's what you need:</p>
          <ul>
            <li><strong>Property:</strong>{' 2931 McDonough Way, Katy, TX 77494 (Tamarron Sec 9, Lot 11, Block 1)'}</li>
            <li><strong>Seller:</strong>{' Steven Burdick'}</li>
            <li><strong>List Price:</strong>{' $359,900'}</li>
            <li><strong>Listing Type:</strong>{' Exclusive Right to Sell, HAR/TREC'}</li>
            <li><strong>On Market:</strong>{' March 6, 2026 | '}<strong>Expiration:</strong>{' September 6, 2026'}</li>
            <li><strong>Commission:</strong>{' 6% total, 3% co-op to buyer\'s agent'}</li>
            <li><strong>HOA:</strong>{' Mandatory Tamarron HOA, $1,300/year'}</li>
            <li><strong>MUD:</strong>{' Fort Bend MUD 182'}</li>
          </ul>
          <p>Property is vacant, lockbox is fine for showings. Please prepare the Data Input Form so we can get this live before the weekend.</p>
          <div className="wf-sig">{' Cole Watkins | eXp Realty, The Bridge Group'}<br />{' (281) 555-0148 | cole@thebridgegroup.exp '}</div>
        </div>
      </div>
      <div className="wf-doc-list">{wfDocBtn(h, '../assets/docs/tc-tx/hoa-addendum.pdf', 'View the actual HOA addendum')}{' '}{wfDocBtn(h, '../assets/docs/tc-tx/mud-notice.pdf', 'View the actual MUD notice')}</div>
      {wfNav(h, false)}
    </div>
  );
}

export function TxlStep1({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 2: Listing Data Input Form</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Complete the HAR/TREC listing input form using the agent email as your reference. '}</p>
      <div className="wf-form-section">
        <h4>Listing Information</h4>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-tx-list-type', 'Listing Type', ['Exclusive Right to Sell', 'Exclusive Agency', 'Open Listing'])}
          {wfField(h, 'wf-tx-list-price', 'List Price', 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-tx-on-market', 'On Market Date', 'date', '', '', false)}
          {wfField(h, 'wf-tx-exp-date', 'Expiration Date', 'date', '', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-tx-commission', 'Total Commission %', 'text', 'e.g. 6%', '', false)}
          {wfField(h, 'wf-tx-cobroke', 'Co-op (Buyer Agent) %', 'text', 'e.g. 3%', '', false)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Property Location</h4>
        <div className="wf-form-row cols3">
          {wfField(h, 'wf-tx-street', 'Street Address', 'text', '', '', false)}
          {wfField(h, 'wf-tx-city', 'City', 'text', '', '', false)}
          {wfField(h, 'wf-tx-zip', 'Zip Code', 'text', '', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-tx-subdiv', 'Subdivision', 'text', '', '', false)}
          {wfField(h, 'wf-tx-lotblk', 'Lot / Block', 'text', '', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-tx-county', 'County', 'text', '', '', false)}
          {wfSelect(h, 'wf-tx-mud', 'Municipal Utility District (MUD)', ['Yes', 'No'])}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Property Information</h4>
        <div className="wf-form-row cols3">
          {wfField(h, 'wf-tx-beds', 'Bedrooms', 'number', '', '', false)}
          {wfField(h, 'wf-tx-baths', 'Bathrooms', 'number', '', '', false)}
          {wfField(h, 'wf-tx-garage', 'Garage Spaces', 'number', '', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-tx-sqft', 'Living Area (sq ft)', 'text', '', '', false)}
          {wfField(h, 'wf-tx-lot', 'Lot Size (sq ft)', 'text', '', '', false)}
        </div>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-tx-hoa', 'Mandatory HOA', ['Yes', 'No'])}
          {wfField(h, 'wf-tx-hoa-fee', 'HOA Fee (annual)', 'text', '$0.00', '', false)}
        </div>
      </div>
      {wfNav(h, true)}
    </div>
  );
}

export function TxlStep2({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 3: Email to Agent</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Compose a professional email to Cole Watkins with the completed Data Input Form attached. '}</p>
      <div className="wf-compose">
        <div className="wf-compose-header">
          <div className="wf-compose-field"><span className="wf-compose-lbl">To:</span>{' '}<input type="text" defaultValue="Cole Watkins <cole@thebridgegroup.exp>" readOnly /></div>
          <div className="wf-compose-field"><span className="wf-compose-lbl">Subject:</span>{' '}<input type="text" id="wf-tx-email-subj" defaultValue="RE: 2931 McDonough Way, Data Input Form Completed" /></div>
        </div>
        <div className="wf-compose-body">
          <EmailStep id="wf-tx-email-body" role="listing" scenario="listing-tx-agent-email" prompt={'Data Input Form/disclosure email to agent, Texas listing'} placeholder={'Compose your email here...\n\nConfirm the Data Input Form is complete, note the mandatory HOA and MUD disclosures that must go out with the listing agreement, and request the agent and seller\'s signatures.'} maxScore={5} />
        </div>
      </div>
      <div className="lc-callout-info">Texas listings carry mandatory MUD and HOA notices that must reach the seller's file, not just the MLS, before the property goes Active.</div>
      {wfNav(h, true)}
    </div>
  );
}

export function TxlStep3({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 4: Signed Document Received</div>
      <div className="wf-signed-banner">✓ Both signatures received, listing agreement is fully executed.</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Cole Watkins and Steven Burdick have signed the listing agreement. Review the key terms before proceeding to MLS entry. '}</p>
      <div className="wf-form-section">
        <h4>Execution</h4>
        <div className="wf-form-row">
          {wfField(h, 'wf-tx-addr-confirm', 'Property Address', 'text', '', '2931 McDonough Way, Katy, TX 77494', true)}
          {wfField(h, 'wf-tx-price-confirm', 'List Price', 'text', '', '$359,900', true)}
        </div>
        <div className="wf-form-row cols3">
          {wfField(h, 'wf-tx-list-confirm', 'List Date', 'text', '', 'March 6, 2026', true)}
          {wfField(h, 'wf-tx-exp-confirm', 'Expiration', 'text', '', 'September 6, 2026', true)}
          {wfField(h, 'wf-tx-comm-confirm', 'Commission', 'text', '', '6% (3% co-op)', true)}
        </div>
      </div>
      {wfNav(h, true)}
    </div>
  );
}

export function TxlStep4({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 5: Enter Listing in MLS</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' The signed listing agreement is in place. Enter the property on HAR, using the signed Data Input Form as your reference. '}</p>
      <div className="wf-signed-banner">✓ Listing entered on HAR/TREC. MLS #TX-2931MCD, Status: Active, List Price $359,900.</div>
      <div className="lc-callout-info">HAR/TREC MLS practice fields for Texas are being added to the MLS Practice panel. For now, confirm the entry details above match the signed agreement before moving on.</div>
      {wfNav(h, true)}
    </div>
  );
}

export function TxlStep5({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 6: Buyer Offer Received</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' An offer has arrived on 2931 McDonough Way. Review it carefully, you\'ll use these terms to prepare the net sheet. '}</p>
      <div className="wf-email">
        <div className="wf-email-header">
          <div className="wf-email-subject">Offer Submitted, 2931 McDonough Way</div>
          <div className="wf-email-meta">
            <div className="wf-email-row"><span className="wf-email-row-lbl">From:</span>{' Cody McMillian <cody@nivarealty.com>'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">To:</span>{' Cole Watkins'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">CC:</span>{' Listing Coordinator'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">Date:</span>{' April 8, 2026 — 9:12 AM'}</div>
          </div>
        </div>
        <div className="wf-email-body">
          <p>Cole,</p>
          <p>My clients Joseph and Deanna Whempner are submitting an offer on McDonough Way:</p>
          <ul>
            <li>{'Offer Price: '}<strong>$353,500</strong></li>
            <li>Financing: 100% conventional, 30 year fixed at 7.75%</li>
            <li>Option Period: 8 days, $300 option fee</li>
            <li>Earnest Money: $3,535, held by Allied Title</li>
            <li>Close of Escrow: May 6, 2026</li>
          </ul>
          <p>Well-qualified buyers, ready to move fast. Please present.</p>
          <div className="wf-sig">Cody McMillian | Niva Realty</div>
        </div>
      </div>
      {wfNav(h, true)}
    </div>
  );
}

export function TxlStep6({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 7: Seller Net Sheet</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Prepare the estimated seller net sheet from the offer terms above. '}</p>
      <div className="wf-form-section">
        <h4>Offer Information</h4>
        <div className="wf-form-row">
          {wfField(h, 'ns-tx-offer-price', 'Offer Price', 'text', '$0.00', '', false)}
          {wfField(h, 'ns-tx-coe', 'Close of Escrow', 'date', '', '', false)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Seller Closing Costs (Texas)</h4>
        <div className="wf-form-row">
          {wfField(h, 'ns-tx-title', "Owner's Title Policy (customary seller cost in TX)", 'text', '$0.00', '', false)}
          {wfField(h, 'ns-tx-escrow', 'Escrow / Closing Fee (seller portion)', 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'ns-tx-hoa-transfer', 'HOA Transfer / Resale Certificate Fee', 'text', '$0.00', '', false)}
          {wfField(h, 'ns-tx-survey', 'Survey (if needed)', 'text', '$0.00', '', false)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>{'Commission & Payoff'}</h4>
        <div className="wf-form-row">
          {wfField(h, 'ns-tx-comm', 'Total Commission (6%)', 'text', '$0.00', '', false)}
          {wfField(h, 'ns-tx-payoff', "Seller's Mortgage Payoff (estimated)", 'text', '$0.00', '', false)}
        </div>
      </div>
      <div className="wf-net-total">
        <h4>Estimated Net to Seller</h4>
        <div className="wf-net-row"><span>Offer Price</span><input type="text" id="ns-tx-sum-price" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.3)', color: '#fff', fontSize: '13px', width: '120px', textAlign: 'right', outline: 'none', fontFamily: 'inherit' }} /></div>
        <div className="wf-net-row"><span>(-) Total Closing Costs</span><input type="text" id="ns-tx-sum-costs" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.3)', color: '#fff', fontSize: '13px', width: '120px', textAlign: 'right', outline: 'none', fontFamily: 'inherit' }} /></div>
        <div className="wf-net-row"><span>(-) Total Commission</span><input type="text" id="ns-tx-sum-comm" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.3)', color: '#fff', fontSize: '13px', width: '120px', textAlign: 'right', outline: 'none', fontFamily: 'inherit' }} /></div>
        <div className="wf-net-row"><span>(-) Mortgage Payoff</span><input type="text" id="ns-tx-sum-payoff" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.3)', color: '#fff', fontSize: '13px', width: '120px', textAlign: 'right', outline: 'none', fontFamily: 'inherit' }} /></div>
        <div className="wf-net-row big"><span>= Estimated Net to Seller</span><input type="text" id="ns-tx-sum-net" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.5)', color: '#fff', fontSize: '16px', width: '140px', textAlign: 'right', outline: 'none', fontFamily: 'inherit', fontWeight: '800' }} /></div>
      </div>
      {wfNav(h, true)}
    </div>
  );
}

export function TxlStep7({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 8: Send Net Sheet to Seller</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Compose the email to Steven Burdick, then review the workflow validation below. '}</p>
      <div className="wf-compose">
        <div className="wf-compose-header">
          <div className="wf-compose-field"><span className="wf-compose-lbl">To:</span>{' '}<input type="text" defaultValue="Steven Burdick" readOnly /></div>
          <div className="wf-compose-field"><span className="wf-compose-lbl">CC:</span>{' '}<input type="text" defaultValue="Cole Watkins" readOnly /></div>
          <div className="wf-compose-field"><span className="wf-compose-lbl">Subject:</span>{' '}<input type="text" id="wf-tx-seller-subj" defaultValue="Offer Review: 2931 McDonough Way, Estimated Net Sheet Enclosed" /></div>
        </div>
        <div className="wf-compose-body">
          <EmailStep id="wf-tx-seller-body" role="listing" scenario="listing-tx-offer-summary" prompt={'Offer/net sheet summary email, Texas listing'} placeholder={'Include the offer price, key terms, and estimated net proceeds.'} maxScore={5} />
        </div>
      </div>
      <div className="wf-score-card">
        <div className="wf-score-header">Workflow Validation, 2931 McDonough Way</div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Reviewed agent email and extracted all property details</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Completed the HAR/TREC Data Input Form</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Sent the completed form to the listing agent</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Received and reviewed the fully executed listing agreement</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Entered the property on HAR/TREC</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Reviewed the buyer offer from Niva Realty</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Prepared the estimated seller net sheet</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Sent the net sheet email to the seller and agent</span></div>
      </div>
      <FinalScore h={h} />
      <div className="lc-result" style={{ marginTop: '16px' }}>
        <div className="lc-result-pct" style={{ fontSize: '36px' }}>✓</div>
        <p><strong>Full Listing Workflow Complete.</strong></p>
        <p style={{ fontSize: '13.5px', color: 'var(--v-muted)' }}>{' You guided 2931 McDonough Way through every stage of listing coordination, from first contact through buyer offer and net sheet delivery. Texas\'s mandatory HOA and MUD disclosures change the intake checklist from other states. '}</p>
        <div className="lc-result-actions"><button className="lc-result-btn primary" onClick={(event) => { h.wfRestart(); }}>Restart Workflow</button>{' '}<button className="lc-result-btn outline" onClick={(event) => { h.wfReset(); }}>Back to Scenarios</button></div>
      </div>
    </div>
  );
}

export const TX_STEPS = [TxlStep0, TxlStep1, TxlStep2, TxlStep3, TxlStep4, TxlStep5, TxlStep6, TxlStep7];

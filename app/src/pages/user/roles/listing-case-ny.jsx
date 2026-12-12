/* The Listing Coordinator case of New York: 15 Braintree Crescent, Penfield: its eight steps (nylStep0 to nylStep7
   of roles/listing-coordinator.html). Generated once by dev/convert/listing.py; edit this file. */
import { EmailStep } from './engine.jsx';
import { wfNav, wfField, wfSelect, wfDocBtn, FinalScore } from './listing-wf.jsx';

export function NylStep0({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 1: Client Email</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' An email has arrived from the listing agent. Read it carefully, this is what you will need for the UNYREIS listing data form. '}</p>
      <div className="wf-email">
        <div className="wf-email-header">
          <div className="wf-email-subject">Listing Coordination Needed, 15 Braintree Crescent, Penfield</div>
          <div className="wf-email-meta">
            <div className="wf-email-row"><span className="wf-email-row-lbl">From:</span>{' Brian M. Timmons <btimmons@remaxrealtygroup.com>'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">To:</span>{' Listing Coordinator'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">Date:</span>{' January 20, 2026 — 11:00 AM'}</div>
          </div>
        </div>
        <div className="wf-email-body">
          <p>Hi,</p>
          <p>New estate listing, here's what you need:</p>
          <ul>
            <li><strong>Property:</strong>{' 15 Braintree Crescent, Penfield, NY 14526 (Beacon Hills HOA)'}</li>
            <li><strong>Seller:</strong>{' Estate of Adele Elizabeth Shepard (Executrix Catherine A. Shepard)'}</li>
            <li><strong>List Price:</strong>{' $179,900'}</li>
            <li><strong>Listing Type:</strong>{' Exclusive Right to Sell'}</li>
            <li><strong>Commission:</strong>{' 6% total, 3% co-op to buyer\'s agent'}</li>
            <li><strong>HOA:</strong>{' Beacon Hills, $328/month'}</li>
          </ul>
          <p>It's an estate sale, so we're selling as-is. Please prepare the listing data form so we can get this Active quickly.</p>
          <div className="wf-sig">{' Brian M. Timmons | RE/MAX Realty Group'}<br />{' (585) 719-3500 | btimmons@remaxrealtygroup.com '}</div>
        </div>
      </div>
      {wfNav(h, false)}
    </div>
  );
}

export function NylStep1({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 2: Listing Data Input Form</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Complete the listing data form using the agent email as your reference. Estate sales carry extra care on the seller name field. '}</p>
      <div className="wf-form-section">
        <h4>Listing Information</h4>
        <div className="wf-form-row">
          {wfSelect(h, 'wf-ny-list-type', 'Listing Type', ['Exclusive Right to Sell', 'Exclusive Agency', 'Open Listing'])}
          {wfField(h, 'wf-ny-list-price', 'List Price', 'text', '$0.00', '', false)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-ny-commission', 'Total Commission %', 'text', 'e.g. 6%', '', false)}
          {wfField(h, 'wf-ny-cobroke', 'Co-op (Buyer Agent) %', 'text', 'e.g. 3%', '', false)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Property Location</h4>
        <div className="wf-form-row cols3">
          {wfField(h, 'wf-ny-street', 'Street Address', 'text', '', '', false)}
          {wfField(h, 'wf-ny-city', 'City', 'text', '', '', false)}
          {wfField(h, 'wf-ny-zip', 'Zip Code', 'text', '', '', false)}
        </div>
        {wfSelect(h, 'wf-ny-condition', 'Sale Condition', ['Standard', 'As-Is / Estate Sale', 'Short Sale'])}
      </div>
      <div className="wf-form-section">
        <h4>Seller Information (Internal, Not for MLS)</h4>
        <div className="wf-form-row cols1">
          {wfField(h, 'wf-ny-seller', 'Seller of Record', 'text', 'Estate name and executor', '', false)}
        </div>
      </div>
      {wfNav(h, true)}
    </div>
  );
}

export function NylStep2({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 3: Email to Agent</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Compose a professional email to Brian Timmons with the completed listing data form attached. '}</p>
      <div className="wf-compose">
        <div className="wf-compose-header">
          <div className="wf-compose-field"><span className="wf-compose-lbl">To:</span>{' '}<input type="text" defaultValue="Brian M. Timmons <btimmons@remaxrealtygroup.com>" readOnly /></div>
          <div className="wf-compose-field"><span className="wf-compose-lbl">Subject:</span>{' '}<input type="text" id="wf-ny-email-subj" defaultValue="RE: 15 Braintree Crescent, Listing Data Form Completed" /></div>
        </div>
        <div className="wf-compose-body">
          <EmailStep id="wf-ny-email-body" role="listing" scenario="listing-ny-agent-email" prompt={'Listing data form/estate confirmation email, New York listing'} placeholder={'Compose your email here...\n\nConfirm the listing data form is complete and note that estate listings need the executor\'s confirmed appointment on file before going to contract.'} maxScore={5} />
        </div>
      </div>
      <div className="lc-callout-warn">The seller here is an estate. The listing agreement can be signed by the executrix, but confirm her appointment is documented in the file before the listing goes Active.</div>
      {wfNav(h, true)}
    </div>
  );
}

export function NylStep3({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 4: Signed Document Received</div>
      <div className="wf-signed-banner">✓ Listing agreement signed by Catherine A. Shepard, Executrix.</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Brian Timmons and Catherine Shepard have signed the listing agreement. Review the key terms before proceeding to MLS entry. '}</p>
      <div className="wf-form-section">
        <h4>Execution</h4>
        <div className="wf-form-row">
          {wfField(h, 'wf-ny-addr-confirm', 'Property Address', 'text', '', '15 Braintree Crescent, Penfield, NY 14526', true)}
          {wfField(h, 'wf-ny-price-confirm', 'List Price', 'text', '', '$179,900', true)}
        </div>
        <div className="wf-form-row">
          {wfField(h, 'wf-ny-seller-confirm', 'Seller of Record', 'text', '', 'Estate of Adele Elizabeth Shepard, Catherine A. Shepard, Executrix', true)}
          {wfField(h, 'wf-ny-comm-confirm', 'Commission', 'text', '', '6% (3% co-op)', true)}
        </div>
      </div>
      {wfNav(h, true)}
    </div>
  );
}

export function NylStep4({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 5: Enter Listing in MLS</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' The signed listing agreement is in place. Enter the property in the MLS, using the signed data form as your reference. '}</p>
      <div className="wf-signed-banner">✓ Listing entered. MLS #NY-15BRA, Status: Active, List Price $179,900.</div>
      <div className="lc-callout-info">A full interactive MLS practice panel for New York is being added. For now, confirm the entry details above match the signed agreement before moving on.</div>
      {wfNav(h, true)}
    </div>
  );
}

export function NylStep5({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 6: Buyer Offer Received</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' A bidding war broke out on Braintree Crescent. Review the accepted terms below, you\'ll use these to prepare the net sheet. '}</p>
      <div className="wf-email">
        <div className="wf-email-header">
          <div className="wf-email-subject">Offer Accepted, 15 Braintree Crescent</div>
          <div className="wf-email-meta">
            <div className="wf-email-row"><span className="wf-email-row-lbl">From:</span>{' Sherri Salvato <ssalvato@sothebysrealty.com>'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">To:</span>{' Brian Timmons'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">CC:</span>{' Listing Coordinator'}</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">Date:</span>{' February 24, 2026 — 11:20 AM'}</div>
          </div>
        </div>
        <div className="wf-email-body">
          <p>Brian,</p>
          <p>My client Olivia Pitton's offer was accepted via the escalation clause:</p>
          <ul>
            <li>{'Accepted Price: '}<strong>$230,000</strong>{' (escalated from a $179,900 list, $5,000 escalating factor, $260,000 cap)'}</li>
            <li>Terms: all cash, no mortgage contingency</li>
            <li>Deposit: $50,000, held by RE/MAX at ESL Bank as Escrow Agent</li>
            <li>Closing: on or before March 26, 2026</li>
          </ul>
          <div className="wf-sig">Sherri Salvato | High Falls Sotheby's International Realty</div>
        </div>
      </div>
      <div className="wf-doc-list">{wfDocBtn(h, '../assets/docs/tc-ny/escalation-clause.pdf', 'View the actual escalation clause')}</div>
      {wfNav(h, true)}
    </div>
  );
}

export function NylStep6({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 7: Seller Net Sheet</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Prepare the estimated net sheet for the estate from the accepted terms above. '}</p>
      <div className="wf-form-section">
        <h4>Offer Information</h4>
        <div className="wf-form-row">
          {wfField(h, 'ns-ny-offer-price', 'Accepted Price', 'text', '$0.00', '', false)}
          {wfField(h, 'ns-ny-coe', 'Closing Date', 'date', '', '', false)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Seller Closing Costs (New York)</h4>
        <div className="wf-form-row">
          {wfField(h, 'ns-ny-transfer-tax', 'NYS Transfer Tax ($2 per $500, customary seller cost)', 'text', '$0.00', '', false)}
          {wfField(h, 'ns-ny-attorney', "Seller's Attorney Fee", 'text', '$0.00', '', false)}
        </div>
      </div>
      <div className="wf-form-section">
        <h4>{'Commission & Payoff'}</h4>
        <div className="wf-form-row">
          {wfField(h, 'ns-ny-comm', 'Total Commission (6%)', 'text', '$0.00', '', false)}
          {wfField(h, 'ns-ny-payoff', "Estate's Mortgage Payoff (if any)", 'text', '$0.00', '', false)}
        </div>
      </div>
      <div className="wf-net-total">
        <h4>Estimated Net to Estate</h4>
        <div className="wf-net-row"><span>Accepted Price</span><input type="text" id="ns-ny-sum-price" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.3)', color: '#fff', fontSize: '13px', width: '120px', textAlign: 'right', outline: 'none', fontFamily: 'inherit' }} /></div>
        <div className="wf-net-row"><span>(-) Total Closing Costs</span><input type="text" id="ns-ny-sum-costs" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.3)', color: '#fff', fontSize: '13px', width: '120px', textAlign: 'right', outline: 'none', fontFamily: 'inherit' }} /></div>
        <div className="wf-net-row"><span>(-) Total Commission</span><input type="text" id="ns-ny-sum-comm" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.3)', color: '#fff', fontSize: '13px', width: '120px', textAlign: 'right', outline: 'none', fontFamily: 'inherit' }} /></div>
        <div className="wf-net-row"><span>(-) Mortgage Payoff</span><input type="text" id="ns-ny-sum-payoff" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.3)', color: '#fff', fontSize: '13px', width: '120px', textAlign: 'right', outline: 'none', fontFamily: 'inherit' }} /></div>
        <div className="wf-net-row big"><span>= Estimated Net to Estate</span><input type="text" id="ns-ny-sum-net" placeholder="$0.00" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,.5)', color: '#fff', fontSize: '16px', width: '140px', textAlign: 'right', outline: 'none', fontFamily: 'inherit', fontWeight: '800' }} /></div>
      </div>
      {wfNav(h, true)}
    </div>
  );
}

export function NylStep7({ h }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 8: Send Net Sheet to Seller</div>
      <p style={{ fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' }}>{' Compose the email to Catherine Shepard, then review the workflow validation below. '}</p>
      <div className="wf-compose">
        <div className="wf-compose-header">
          <div className="wf-compose-field"><span className="wf-compose-lbl">To:</span>{' '}<input type="text" defaultValue="Catherine A. Shepard, Executrix" readOnly /></div>
          <div className="wf-compose-field"><span className="wf-compose-lbl">CC:</span>{' '}<input type="text" defaultValue="Brian Timmons" readOnly /></div>
          <div className="wf-compose-field"><span className="wf-compose-lbl">Subject:</span>{' '}<input type="text" id="wf-ny-seller-subj" defaultValue="Offer Review: 15 Braintree Crescent, Estimated Net Sheet Enclosed" /></div>
        </div>
        <div className="wf-compose-body">
          <EmailStep id="wf-ny-seller-body" role="listing" scenario="listing-ny-offer-summary" prompt={'Offer/net proceeds summary email to estate, New York listing'} placeholder={'Include the accepted price, key terms, and estimated net proceeds to the estate.'} maxScore={5} />
        </div>
      </div>
      <div className="wf-score-card">
        <div className="wf-score-header">Workflow Validation, 15 Braintree Crescent</div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Reviewed agent email and extracted all property details</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Completed the listing data form, flagging the estate seller of record</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Sent the completed form to the listing agent</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Received and reviewed the fully executed listing agreement</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Entered the property in the MLS</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Reviewed the accepted escalation-clause offer</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Prepared the estimated net sheet for the estate</span></div>
        <div className="wf-score-row"><div className="wf-score-dot done"></div><span>Sent the net sheet email to the executrix and agent</span></div>
      </div>
      <FinalScore h={h} />
      <div className="lc-result" style={{ marginTop: '16px' }}>
        <div className="lc-result-pct" style={{ fontSize: '36px' }}>✓</div>
        <p><strong>Full Listing Workflow Complete.</strong></p>
        <p style={{ fontSize: '13.5px', color: 'var(--v-muted)' }}>{' You guided 15 Braintree Crescent through every stage of listing coordination, from first contact through a bidding war and net sheet delivery to the estate. '}</p>
        <div className="lc-result-actions"><button className="lc-result-btn primary" onClick={(event) => { h.wfRestart(); }}>Restart Workflow</button>{' '}<button className="lc-result-btn outline" onClick={(event) => { h.wfReset(); }}>Back to Scenarios</button></div>
      </div>
    </div>
  );
}

export const NY_STEPS = [NylStep0, NylStep1, NylStep2, NylStep3, NylStep4, NylStep5, NylStep6, NylStep7];

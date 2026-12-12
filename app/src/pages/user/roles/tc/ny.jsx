/* ══════════════════════════════════════════════════════════
   CASE SIMULATOR: Transaction Coordinator, New York
   Real case: 15 Braintree Crescent, Penfield, NY (nyStep0-7 of the plain page).
   The steps were written from the page's templates by a script (the text
   is verbatim).
   ══════════════════════════════════════════════════════════ */
import { WfDecision, EmailStep } from '../engine.jsx';
import { WfNav, WfField, WfDocBtn, WfEval } from './parts.jsx';

/* nyExecutorDecision: wfDecision('wf-executor-decision', …) after Step 6 is drawn */
const EXECUTOR = [
      "The listing agent calls two weeks before closing and asks if the file can move to closing on schedule even though the court paperwork confirming Catherine Shepard's executor appointment hasn't been formally filed yet, since everyone is confident it will go through. What do you say?",
      [
        { t: "No. Only a legally appointed and confirmed executor can convey estate property, closing can't happen until that appointment is on file, regardless of how confident everyone is.", ok: true },
        { t: 'That should be fine, we can close and just add the paperwork to the file once it comes through.', ok: false },
        { t: "Tell them it's the attorneys' problem to sort out, not something the file needs to track before closing.", ok: false }
      ],
      "An estate can only convey title through a properly appointed executor. Closing before that appointment is formally confirmed risks a defective deed and a title claim later, no amount of confidence from the parties substitutes for the actual court paperwork being in hand."
];

function NyStep0({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 1: Accepted Offer</div>
      {' '}<p style={{ fontSize: "13.5px", color: "var(--v-muted)", margin: "0 0 16px" }}>This estate sale drew multiple offers and an escalation clause. Read the acceptance email below for the full picture.</p>
      {' '}<div className="wf-email">
        <div className="wf-email-header">
          <div className="wf-email-subject">Accepted! 15 Braintree Crescent, Penfield</div>
          {' '}<div className="wf-email-meta">
            <div className="wf-email-row">
              <span className="wf-email-row-lbl">From:</span>
              {" Brian M. Timmons <btimmons@remaxrealtygroup.com>"}
            </div>
            {' '}<div className="wf-email-row">
              <span className="wf-email-row-lbl">To:</span>
              {" Transaction Coordinator"}
            </div>
            {' '}<div className="wf-email-row">
              <span className="wf-email-row-lbl">Date:</span>
              {" February 24, 2026 — 11:20 AM"}
            </div>
          </div>
        </div>
        {' '}<div className="wf-email-body">
          <p>Hi,</p>
          {' '}<p>Braintree Crescent had a real bidding war. Here's where it landed:</p>
          {' '}<ul>
            <li>
              <strong>Property:</strong>
              {" 15 Braintree Crescent, Penfield, NY 14526 (Beacon Hills HOA, monthly fee $328)"}
            </li>
            {' '}<li>
              <strong>Seller:</strong>
              {" Estate of Adele Elizabeth Shepard (Executrix Catherine A. Shepard)"}
            </li>
            {' '}<li>
              <strong>Buyer:</strong>
              {" Olivia Pitton"}
            </li>
            {' '}<li>
              <strong>List Price:</strong>
              {" $179,900"}
            </li>
            {' '}<li>
              <strong>Accepted Price:</strong>
              {" $230,000, via escalation clause ($5,000 escalating factor, $260,000 cap)"}
            </li>
            {' '}<li>
              <strong>Terms:</strong>
              {" All cash, no mortgage contingency, proof of funds already provided"}
            </li>
            {' '}<li>
              <strong>Deposit:</strong>
              {" $50,000, personal check, held by RE/MAX Realty Group at ESL Bank as Escrow Agent"}
            </li>
            {' '}<li>
              <strong>Attorney Approval Period:</strong>
              {" 3 days from acceptance"}
            </li>
            {' '}<li>
              <strong>Closing Date:</strong>
              {" on or before March 26, 2026"}
            </li>
            {' '}<li>
              <strong>Buyer's Brokerage:</strong>
              {" High Falls Sotheby's International Realty (Agent: Sherri Salvato)"}
            </li>
            {' '}<li>
              <strong>Listing Brokerage:</strong>
              {" RE/MAX Realty Group (Agent: Brian M. Timmons)"}
            </li>
          </ul>
          {' '}<p>It's an estate sale, so keep an eye on the executor paperwork. Let's get the file into attorney review.</p>
          {' '}<div className="wf-sig">
            Brian M. Timmons | RE/MAX Realty Group<br />
            {" (585) 719-3500 | btimmons@remaxrealtygroup.com"}
          </div>
        </div>
      </div>
      {' '}<div className="wf-doc-list">
        <WfDocBtn A={A} url="../assets/docs/tc-ny/purchase-contract.pdf" label={"View the actual purchase contract"} />
        {' '}<WfDocBtn A={A} url="../assets/docs/tc-ny/escalation-clause.pdf" label={"View the actual escalation clause"} />
      </div>
      {' '}<WfNav A={A} />
    </div>
  );
}

function NyStep1({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 2: Attorney Review</div>
      {' '}<p style={{ fontSize: "13.5px", color: "var(--v-muted)", margin: "0 0 16px" }}>New York deals run on attorney review, not just agent negotiation. The 3 day clock started at acceptance. Confirm both attorneys sign off.</p>
      {' '}<div className="wf-form-section">
        <h4>Attorney Approval</h4>
        {' '}<WfField id="wf-ny-batty" label={"Buyer's Attorney"} val={"Heather CM Rogers, Harris Beach Murtha Cullina PLLC, approved 2/25/2026"} ro />
        {' '}<WfField id="wf-ny-satty" label={"Seller's Attorney"} val={"Steven J. Pheterson, Esq., Pheterson Spatorico LLP, approved 2/26/2026"} ro />
      </div>
      {' '}<div className="lc-callout-warn">Seller's counsel conditioned approval on Catherine Shepard's formal appointment as Executrix, which was held up while the witnesses to the will were located. That condition has since been resolved, but it's worth tracking closely on an estate file.</div>
      {' '}<div className="wf-doc-list">
        <WfDocBtn A={A} url="../assets/docs/tc-ny/buyer-attorney-approval.pdf" label={"View the actual buyer attorney approval letter"} />
        {' '}<WfDocBtn A={A} url="../assets/docs/tc-ny/seller-attorney-approval.pdf" label={"View the actual seller attorney approval letter"} />
      </div>
      {' '}<WfNav A={A} prev />
    </div>
  );
}

function NyStep2({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 3: Distribute to All Parties</div>
      {' '}<p style={{ fontSize: "13.5px", color: "var(--v-muted)", margin: "0 0 16px" }}>The approved contract needs to reach everyone on this file today.</p>
      {' '}<div className="wf-form-section">
        <h4>Distribution List</h4>
        {' '}<WfField id="wf-ny-p1" label={"Buyer's Attorney"} val={"Heather CM Rogers, Harris Beach Murtha Cullina PLLC"} ro />
        {' '}<WfField id="wf-ny-p2" label={"Seller's Attorney"} val={"Steven J. Pheterson, Esq., Pheterson Spatorico LLP"} ro />
        {' '}<WfField id="wf-ny-p3" label={"Buyer's Agent"} val={"Sherri Salvato, High Falls Sotheby&#39;s International Realty"} ro />
        {' '}<WfField id="wf-ny-p4" label={"Listing Agent"} val={"Brian M. Timmons, RE/MAX Realty Group"} ro />
        {' '}<WfField id="wf-ny-p5" label={"HOA Management"} val={"Beacon Hills HOA, monthly fee $328"} />
      </div>
      {' '}<div className="lc-callout-info">Escrow on this file is being held by the listing brokerage (RE/MAX at ESL Bank), not an attorney. That's a variant worth flagging, most New York deals route escrow through the attorneys instead.</div>
      {' '}<WfNav A={A} prev />
    </div>
  );
}

function NyStep3({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 4: Deposit Confirmation</div>
      {' '}<p style={{ fontSize: "13.5px", color: "var(--v-muted)", margin: "0 0 16px" }}>Confirm the $50,000 deposit is in escrow, and flag the commission overage instruction from seller's counsel.</p>
      {' '}<div className="wf-signed-banner">&#10003; $50,000 deposit check confirmed received by RE/MAX Realty Group, held at ESL Bank as Escrow Agent</div>
      {' '}<div className="wf-form-section">
        <h4>Deposit Record</h4>
        {' '}<WfField id="wf-ny-dep-amt" label={"Amount"} val={"$50,000.00, personal check #2806"} ro />
        {' '}<WfField id="wf-ny-dep-held" label={"Held By"} val={"RE/MAX Realty Group at ESL Bank, Escrow Agent"} ro />
        {' '}<WfField id="wf-ny-comm" label={"Commission Due at Closing"} val={"$6,900 (3% of $230,000) to High Falls Sotheby&#39;s International Realty"} ro />
      </div>
      {' '}<div className="wf-doc-list">
        <WfDocBtn A={A} url="../assets/docs/tc-ny/deposit-check.pdf" label={"View the actual deposit check"} />
        {' '}<WfDocBtn A={A} url="../assets/docs/tc-ny/commission-invoice.pdf" label={"View the actual commission invoice"} />
      </div>
      {' '}<div className="lc-callout-warn">Seller's counsel instructed that since the $50,000 deposit exceeds the $6,900 commission, the overage has to be wired to his firm at least 7 days before closing for the seller's net proceeds. That timing needs to be on the closing checklist.</div>
      {' '}<WfNav A={A} prev />
    </div>
  );
}

function NyStep4({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 5: Inspection Waiver</div>
      {' '}<p style={{ fontSize: "13.5px", color: "var(--v-muted)", margin: "0 0 16px" }}>Unlike the other files in this simulator, no inspection was performed here. Review the waiver before moving on.</p>
      {' '}<div className="wf-form-section">
        <h4>Inspection Status</h4>
        {' '}<WfField id="wf-ny-insp" label={"Property Inspection"} val={"Waived by buyer, signed 2/24/2026"} ro />
        {' '}<WfField id="wf-ny-pcds" label={"Property Condition Disclosure Statement"} val={"Checked not applicable, exempt (estate sale)"} ro />
      </div>
      {' '}<div className="wf-doc-list"><WfDocBtn A={A} url="../assets/docs/tc-ny/inspection-waiver.pdf" label={"View the actual inspection waiver"} /></div>
      {' '}<div className="lc-callout-warn">The buyer is taking the property, fireplace, and appliances entirely as is, with no inspection contingency to fall back on. Make sure that's clearly reflected in the file so nothing is assumed later.</div>
      {' '}<WfNav A={A} prev />
    </div>
  );
}

function NyStep5({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 6: Executor &amp; Closing Logistics</div>
      {' '}<p style={{ fontSize: "13.5px", color: "var(--v-muted)", margin: "0 0 16px" }}>The estate's executor appointment is the one open item standing between this file and closing. Review it, then make a call on the question below.</p>
      {' '}<div className="wf-form-section">
        <h4>Executor Status</h4>
        {' '}<p style={{ fontSize: "13px", color: "var(--v-ink)", lineHeight: "1.7", margin: "0" }}>Catherine A. Shepard is acting as Executrix of the Estate of Adele Elizabeth Shepard. Her formal appointment was briefly delayed while the witnesses to the will were located, a real risk on any estate closing. That condition has since been resolved and her appointment is confirmed.</p>
      </div>
      {' '}<WfDecision E={E} id="wf-executor-decision" q={EXECUTOR[0]} choices={EXECUTOR[1]} fb={EXECUTOR[2]} />
      {' '}<WfNav A={A} prev />
    </div>
  );
}

function NyStep6({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 7: Closing Preparation</div>
      {' '}<p style={{ fontSize: "13.5px", color: "var(--v-muted)", margin: "0 0 16px" }}>Closing is set for on or before March 26, 2026. Work backward from that date.</p>
      {' '}<div className="wf-form-section">
        <h4>Closing Checklist</h4>
        {' '}<WfField id="wf-ny-executor" label={"Executor Appointment"} val={"Confirmed and on file"} ro />
        {' '}<WfField id="wf-ny-overage" label={"Deposit Overage Wire"} val={"Wired to Pheterson Spatorico LLP at least 7 days before closing"} ro />
        {' '}<WfField id="wf-ny-hoa-est" label={"HOA Estoppel"} val={"Confirm Beacon Hills HOA dues are current before closing"} />
        {' '}<WfField id="wf-ny-wire" label={"Wire Instructions"} val={"Verify by phone on a known number before either side sends any funds"} ro />
      </div>
      {' '}<div className="lc-callout-warn">Reminder: wire-instruction fraud is the single biggest risk this close to closing. Never trust a changed wire instruction that arrives by email alone, confirm by phone on a number you already had on file.</div>
      {' '}<WfNav A={A} prev />
    </div>
  );
}

function NyStep7({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 8: Post-Closing Wrap-Up</div>
      {' '}<p style={{ fontSize: "13.5px", color: "var(--v-muted)", margin: "0 0 16px" }}>Compose the closing wrap-up note, then review the workflow validation below.</p>
      {' '}<div className="wf-compose">
        <div className="wf-compose-header">
          <div className="wf-compose-field">
            <span className="wf-compose-lbl">To:</span>
            {' '}<input type="text" defaultValue="Brian M. Timmons, Sherri Salvato, both attorneys" readOnly />
          </div>
          {' '}<div className="wf-compose-field">
            <span className="wf-compose-lbl">Subject:</span>
            {' '}<input type="text" id="wf-ny-close-subj" defaultValue="Closed: 15 Braintree Crescent" />
          </div>
        </div>
        {' '}<div className="wf-compose-body"><EmailStep id="wf-ny-close-body" role="tc" scenario="tc-ny-post-closing" prompt={"Post-closing confirmation email, New York contract"} placeholder={"Confirm the file closed on or before March 26, 2026, and that all documents are archived."} maxScore={5} /></div>
      </div>
      {' '}<div className="wf-score-card">
        <div className="wf-score-header">Workflow Validation: 15 Braintree Crescent</div>
        {' '}<div className="wf-score-row">
          <div className="wf-score-dot done"></div>
          <span>Reviewed the accepted offer and confirmed all key facts</span>
        </div>
        {' '}<div className="wf-score-row">
          <div className="wf-score-dot done"></div>
          <span>Tracked the 3 day attorney approval period to completion</span>
        </div>
        {' '}<div className="wf-score-row">
          <div className="wf-score-dot done"></div>
          <span>Distributed the file to both attorneys, both agents, and the HOA</span>
        </div>
        {' '}<div className="wf-score-row">
          <div className="wf-score-dot done"></div>
          <span>Confirmed the $50,000 deposit and flagged the commission overage wiring instruction</span>
        </div>
        {' '}<div className="wf-score-row">
          <div className="wf-score-dot done"></div>
          <span>Reviewed the inspection waiver and as-is terms</span>
        </div>
        {' '}<div className="wf-score-row">
          <div className="wf-score-dot done"></div>
          <span>Tracked the executor appointment and handled the follow-up call correctly</span>
        </div>
        {' '}<div className="wf-score-row">
          <div className="wf-score-dot done"></div>
          <span>Prepared closing: executor confirmation, overage wire, HOA estoppel, wire verification</span>
        </div>
        {' '}<div className="wf-score-row">
          <div className="wf-score-dot done"></div>
          <span>Sent the post-closing wrap-up and archived the file</span>
        </div>
      </div>
      {' '}<WfEval E={E} />
      {' '}<div className="lc-result" style={{ marginTop: "16px" }}>
        <div className="lc-result-pct" style={{ fontSize: "36px" }}>&#10003;</div>
        {' '}<p><strong>Full Transaction Workflow Complete.</strong></p>
        {' '}<p style={{ fontSize: "13.5px", color: "var(--v-muted)" }}>You guided 15 Braintree Crescent from a multiple-offer bidding war through closing: attorney review, an as-is inspection waiver, and a real estate-sale executor complication. New York's attorney review process changes the shape of the whole file.</p>
        {' '}<div className="lc-result-actions">
          <button className="lc-result-btn primary" onClick={A.wfRestart}>Restart Workflow</button>
          {' '}<button className="lc-result-btn outline" onClick={A.wfReset}>Back to Scenarios</button>
        </div>
      </div>
    </div>
  );
}

export const NY = {
  key: 'ny', type: 'workflow', tag: 'New York · Real Case', title: '15 Braintree Crescent: Full Transaction Workflow',
  desc: 'A real Penfield, NY estate sale from accepted offer through closing: a bidding war escalation clause, attorney review, and a delayed executor appointment.',
  stepCount: 8,
  wfLabels: ['Accepted Offer', 'Attorney Review', 'Distribute to Parties', 'Deposit Confirmation', 'Inspection Waiver', 'Executor & Closing Logistics', 'Closing Prep', 'Post-Closing'],
  wfSteps: [NyStep0, NyStep1, NyStep2, NyStep3, NyStep4, NyStep5, NyStep6, NyStep7],
  wfAfterRender: { 7: (E, A) => A.wfRenderFinalScore('wf-eval-container', 'tc', 'ny', 4) }
};

/* ══════════════════════════════════════════════════════════
   CASE SIMULATOR: Transaction Coordinator, Texas
   Real case: 2931 McDonough Way, Katy, TX (txStep0-7 of the plain page).
   The steps were written from the page's templates by a script (the text
   is verbatim).
   ══════════════════════════════════════════════════════════ */
import { WfDecision, EmailStep } from '../engine.jsx';
import { WfNav, WfField, WfDocBtn, WfEval } from './parts.jsx';

/* txRentBackDecision: wfDecision('wf-rentback-decision', …) after Step 6 is drawn */
const RENTBACK = [
      "The buyer's agent asks if the seller can just start paying rent and stay in the home informally after closing, without any paperwork, since everyone already agrees on the terms. What do you say?",
      [
        { t: 'No. A seller occupying the property after closing needs a signed Temporary Lease or post-closing occupancy addendum in place before closing, not a verbal arrangement.', ok: true },
        { t: "Sure, since the buyer's agent already confirmed everyone is fine with it, a written form isn't necessary.", ok: false },
        { t: 'Tell them documenting the rent-back is the title company\'s job, not something this file needs to track.', ok: false }
      ],
      "A seller staying in a home after the buyer takes title changes the buyer's insurance, liability, and possession rights. Texas practice calls for a written Temporary Lease/Rent-Back addendum (with a daily rate, security deposit, and a hard move-out date) signed before closing, exactly like the $115 per day lease through May 24 already drafted for this file."
];

function TxStep0({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 1: Executed Contract</div>
      {' '}<p style={{ fontSize: "13.5px", color: "var(--v-muted)", margin: "0 0 16px" }}>A new file just landed from the listing agent. Read it carefully, Texas contracts run on an Option Period clock that starts the moment this is executed.</p>
      {' '}<div className="wf-email">
        <div className="wf-email-header">
          <div className="wf-email-subject">Executed! 2931 McDonough Way, Katy TX</div>
          {' '}<div className="wf-email-meta">
            <div className="wf-email-row">
              <span className="wf-email-row-lbl">From:</span>
              {" Cole Watkins <cole@thebridgegroup.exp>"}
            </div>
            {' '}<div className="wf-email-row">
              <span className="wf-email-row-lbl">To:</span>
              {" Transaction Coordinator"}
            </div>
            {' '}<div className="wf-email-row">
              <span className="wf-email-row-lbl">Date:</span>
              {" April 8, 2026 — 9:12 AM"}
            </div>
          </div>
        </div>
        {' '}<div className="wf-email-body">
          <p>Hi,</p>
          {' '}<p>We're executed on McDonough Way. Here's the file:</p>
          {' '}<ul>
            <li>
              <strong>Property:</strong>
              {" 2931 McDonough Way, Katy, TX 77494 (Tamarron Sec 9, Lot 11, Block 1)"}
            </li>
            {' '}<li>
              <strong>Seller:</strong>
              {" Steven Burdick"}
            </li>
            {' '}<li>
              <strong>Buyers:</strong>
              {" Joseph & Deanna Whempner"}
            </li>
            {' '}<li>
              <strong>Purchase Price:</strong>
              {" $353,500 (100% financed, conventional 30 year at 7.75%)"}
            </li>
            {' '}<li>
              <strong>Option Period:</strong>
              {" 8 days, $300 option fee"}
            </li>
            {' '}<li>
              <strong>Earnest Money Deposit:</strong>
              {" $3,535, held by Allied Title"}
            </li>
            {' '}<li>
              <strong>Effective Date:</strong>
              {" April 8, 2026"}
            </li>
            {' '}<li>
              <strong>Closing Date:</strong>
              {" May 6, 2026"}
            </li>
            {' '}<li>
              <strong>Buyer's Brokerage:</strong>
              {" Niva Realty (Agent: Cody McMillian)"}
            </li>
            {' '}<li>
              <strong>Listing Brokerage:</strong>
              {" eXp Realty, The Bridge Group (Agent: Cole Watkins)"}
            </li>
          </ul>
          {' '}<p>Option fee and EMD both need to reach Allied Title fast, the option clock is already running. Can you get the file distributed and confirm both are in?</p>
          {' '}<div className="wf-sig">
            Cole Watkins | eXp Realty, The Bridge Group<br />
            {" (281) 555-0148 | cole@thebridgegroup.exp"}
          </div>
        </div>
      </div>
      {' '}<div className="wf-doc-list"><WfDocBtn A={A} url="../assets/docs/tc-tx/executed-contract.pdf" label={"View the actual executed contract"} /></div>
      {' '}<WfNav A={A} />
    </div>
  );
}

function TxStep1({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 2: Welcome Email</div>
      {' '}<p style={{ fontSize: "13.5px", color: "var(--v-muted)", margin: "0 0 16px" }}>Texas buyers need to understand the Option Period immediately, it's their only real window to walk away for any reason. Draft the welcome email below.</p>
      {' '}<div className="wf-compose">
        <div className="wf-compose-header">
          <div className="wf-compose-field">
            <span className="wf-compose-lbl">To:</span>
            {' '}<input type="text" defaultValue={"Joseph & Deanna Whempner <whempners@email.com>"} readOnly />
          </div>
          {' '}<div className="wf-compose-field">
            <span className="wf-compose-lbl">CC:</span>
            {' '}<input type="text" defaultValue="Cody McMillian <cody@nivarealty.com>" readOnly />
          </div>
          {' '}<div className="wf-compose-field">
            <span className="wf-compose-lbl">Subject:</span>
            {' '}<input type="text" id="wf-tx-welcome-subj" defaultValue="Congratulations on 2931 McDonough Way" />
          </div>
        </div>
        {' '}<div className="wf-compose-body"><EmailStep id="wf-tx-welcome-body" role="tc" scenario="tc-tx-welcome-email" prompt={"Welcome/detail email, Texas contract"} placeholder={"Compose the welcome email here...\n\nInclude: the 8 day Option Period (ends April 16), the $300 option fee and $3,535 EMD due to Allied Title, and closing set for May 6, 2026."} maxScore={5} /></div>
      </div>
      {' '}<div className="lc-callout-info">In Texas, the Option Period is the buyer's unrestricted right to terminate. Getting this deadline in front of the buyer on day one is one of the most important things a TC does on any Texas file.</div>
      {' '}<WfNav A={A} prev />
    </div>
  );
}

function TxStep2({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 3: Distribute to All Parties</div>
      {' '}<p style={{ fontSize: "13.5px", color: "var(--v-muted)", margin: "0 0 16px" }}>The executed contract needs to reach everyone on this file today. Confirm each recipient below.</p>
      {' '}<div className="wf-form-section">
        <h4>Distribution List</h4>
        {' '}<WfField id="wf-tx-p1" label={"Title Company (Escrow Officer)"} val={"Rebecca Cyr, Allied Title, rcyr@alliedtitle.com"} ro />
        {' '}<WfField id="wf-tx-p2" label={"Buyer's Agent"} val={"Cody McMillian, Niva Realty"} ro />
        {' '}<WfField id="wf-tx-p3" label={"Listing Agent"} val={"Cole Watkins, eXp Realty (The Bridge Group)"} ro />
        {' '}<WfField id="wf-tx-p4" label={"HOA Management"} val={"Tamarron HOA, mandatory, $1,300 per year"} ro />
        {' '}<WfField id="wf-tx-p5" label={"Lender"} placeholder={"Enter the lender contact once received from the buyer agent"} />
      </div>
      {' '}<div className="wf-doc-list">
        <WfDocBtn A={A} url="../assets/docs/tc-tx/mud-notice.pdf" label={"View the actual MUD notice (Fort Bend MUD 182)"} />
        {' '}<WfDocBtn A={A} url="../assets/docs/tc-tx/hoa-addendum.pdf" label={"View the actual HOA addendum"} />
      </div>
      {' '}<div className="lc-callout-info">This property sits in Fort Bend MUD 182 and carries a mandatory Tamarron HOA. Both notices have to be in the buyer's hands, that's a statutory requirement in Texas, not just good practice.</div>
      {' '}<WfNav A={A} prev />
    </div>
  );
}

function TxStep3({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 4: Option Fee &amp; EMD</div>
      {' '}<p style={{ fontSize: "13.5px", color: "var(--v-muted)", margin: "0 0 16px" }}>Two separate payments need to be confirmed and logged before the Option Period clock runs out.</p>
      {' '}<div className="wf-signed-banner">&#10003; $300 option fee and $3,535 EMD both confirmed received by Allied Title</div>
      {' '}<div className="wf-form-section">
        <h4>Funds Record</h4>
        {' '}<WfField id="wf-tx-opt" label={"Option Fee"} val={"$300.00, paid directly to seller Steven Burdick"} ro />
        {' '}<WfField id="wf-tx-emd" label={"Earnest Money Deposit"} val={"$3,535.00, held by Allied Title"} ro />
        {' '}<WfField id="wf-tx-financing" label={"Financing"} val={"100% financed, conventional 30 year at 7.75%"} />
      </div>
      {' '}<div className="wf-doc-list"><WfDocBtn A={A} url="../assets/docs/tc-tx/tpf-addendum.pdf" label={"View the actual Third Party Financing addendum"} /></div>
      {' '}<div className="wf-compose">
        <div className="wf-compose-header">
          <div className="wf-compose-field">
            <span className="wf-compose-lbl">To:</span>
            {' '}<input type="text" defaultValue="Rebecca Cyr, Cole Watkins, Cody McMillian" readOnly />
          </div>
          {' '}<div className="wf-compose-field">
            <span className="wf-compose-lbl">Subject:</span>
            {' '}<input type="text" id="wf-tx-funds-subj" defaultValue="Funds Confirmed: 2931 McDonough Way" />
          </div>
        </div>
        {' '}<div className="wf-compose-body"><EmailStep id="wf-tx-funds-body" role="tc" scenario="tc-tx-funds-confirmation" prompt={"Option fee and EMD confirmation email, Texas contract"} placeholder={"Confirm both the option fee and EMD are in, and note the financing addendum deadline for all parties' files."} maxScore={5} /></div>
      </div>
      {' '}<WfNav A={A} prev />
    </div>
  );
}

function TxStep4({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 5: Option Period Review</div>
      {' '}<p style={{ fontSize: "13.5px", color: "var(--v-muted)", margin: "0 0 16px" }}>The buyer's inspector has been through the house during the Option Period. Compare the findings against the seller's disclosure below.</p>
      {' '}<div className="wf-form-section">
        <h4>Inspection Ordered</h4>
        {' '}<WfField id="wf-tx-insp" label={"Home Inspection"} val={"Lone Star Home Inspections, scheduled day 3 of the Option Period"} ro />
      </div>
      {' '}<div className="wf-email">
        <div className="wf-email-header"><div className="wf-email-subject">Seller's Disclosure &amp; Inspection Notes: 2931 McDonough Way</div></div>
        {' '}<div className="wf-email-body">
          <p>
            <strong>Seller's Disclosure (Steven Burdick):</strong>
            {" only one defect disclosed, a broken A/C unit mounted on the garage wall."}
          </p>
          {' '}<p>
            <strong>Buyer's Inspection:</strong>
            {" confirms the garage wall A/C unit is non-functional, and also flags a new item not on the disclosure, standing water pooling in the backyard after rain, likely a grading or drainage issue."}
          </p>
        </div>
      </div>
      {' '}<div className="wf-doc-list"><WfDocBtn A={A} url="../assets/docs/tc-tx/sellers-disclosure.pdf" label={"View the actual seller's disclosure"} /></div>
      {' '}<div className="lc-callout-warn">The backyard drainage issue wasn't disclosed because the seller may not have known about it. Expect the buyer's agent to raise it before the Option Period ends, that's the next step.</div>
      {' '}<WfNav A={A} prev />
    </div>
  );
}

function TxStep5({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 6: Repair &amp; Rent-Back</div>
      {' '}<p style={{ fontSize: "13.5px", color: "var(--v-muted)", margin: "0 0 16px" }}>Two real threads come together here: a repair request and a request from the seller to stay in the home past closing. Review both, then make a call on the question below.</p>
      {' '}<div className="wf-form-section">
        <h4>Repair Resolution</h4>
        {' '}<p style={{ fontSize: "13px", color: "var(--v-ink)", lineHeight: "1.7", margin: "0" }}>
          <strong>Repair:</strong>
          {" seller Steven Burdick agrees, in writing, to repair the backyard standing water drainage issue before closing, at his own expense. The broken garage A/C unit was already disclosed, and the buyers chose not to pursue it further."}<br />
          <br />
          {' '}<strong>Rent-back request:</strong>
          {" Burdick's next home isn't ready until late May. He's asked to lease the property back from the Whempners after closing, at $115 per day, through May 24, 2026 (18 days past the May 6 closing)."}
        </p>
      </div>
      {' '}<div className="wf-doc-list"><WfDocBtn A={A} url="../assets/docs/tc-tx/temp-lease.pdf" label={"View the actual temporary lease (seller's rent-back)"} /></div>
      {' '}<WfDecision E={E} id="wf-rentback-decision" q={RENTBACK[0]} choices={RENTBACK[1]} fb={RENTBACK[2]} />
      {' '}<WfNav A={A} prev />
    </div>
  );
}

function TxStep6({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 7: Closing Preparation</div>
      {' '}<p style={{ fontSize: "13.5px", color: "var(--v-muted)", margin: "0 0 16px" }}>Closing is May 6, 2026. Work backward from that date.</p>
      {' '}<div className="wf-form-section">
        <h4>Closing Checklist</h4>
        {' '}<WfField id="wf-tx-repair" label={"Drainage Repair"} val={"Completed by seller's contractor, confirm before final walkthrough"} ro />
        {' '}<WfField id="wf-tx-lease" label={"Rent-Back Lease"} val={"Signed, $115 per day through May 24, 2026"} ro />
        {' '}<WfField id="wf-tx-cd" label={"Closing Disclosure Deadline"} val={"Must reach buyers 3 business days before May 6 closing"} ro />
        {' '}<WfField id="wf-tx-walkthrough" label={"Final Walkthrough"} val={"Schedule within 24 to 48 hours of May 6"} />
        {' '}<WfField id="wf-tx-wire" label={"Wire Instructions"} val={"Verify by phone on a known number before buyers send any funds to Allied Title"} ro />
      </div>
      {' '}<div className="lc-callout-warn">Reminder: wire-instruction fraud is the single biggest risk this close to closing. Never trust a changed wire instruction that arrives by email alone, confirm by phone on a number you already had on file.</div>
      {' '}<WfNav A={A} prev />
    </div>
  );
}

function TxStep7({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 8: Post-Closing Wrap-Up</div>
      {' '}<p style={{ fontSize: "13.5px", color: "var(--v-muted)", margin: "0 0 16px" }}>Compose the closing wrap-up note, then review the workflow validation below.</p>
      {' '}<div className="wf-compose">
        <div className="wf-compose-header">
          <div className="wf-compose-field">
            <span className="wf-compose-lbl">To:</span>
            {' '}<input type="text" defaultValue="Cole Watkins, Cody McMillian, Rebecca Cyr" readOnly />
          </div>
          {' '}<div className="wf-compose-field">
            <span className="wf-compose-lbl">Subject:</span>
            {' '}<input type="text" id="wf-tx-close-subj" defaultValue="Closed: 2931 McDonough Way" />
          </div>
        </div>
        {' '}<div className="wf-compose-body"><EmailStep id="wf-tx-close-body" role="tc" scenario="tc-tx-post-closing" prompt={"Post-closing confirmation email, Texas contract"} placeholder={"Confirm the file closed on May 6, 2026, note the active rent-back lease through May 24, and confirm all documents are archived."} maxScore={5} /></div>
      </div>
      {' '}<div className="wf-score-card">
        <div className="wf-score-header">Workflow Validation: 2931 McDonough Way</div>
        {' '}<div className="wf-score-row">
          <div className="wf-score-dot done"></div>
          <span>Reviewed the executed contract and confirmed all key facts</span>
        </div>
        {' '}<div className="wf-score-row">
          <div className="wf-score-dot done"></div>
          <span>Sent the buyer welcome email explaining the Option Period</span>
        </div>
        {' '}<div className="wf-score-row">
          <div className="wf-score-dot done"></div>
          <span>Distributed the file to title, both agents, and the HOA</span>
        </div>
        {' '}<div className="wf-score-row">
          <div className="wf-score-dot done"></div>
          <span>Confirmed the option fee and EMD and circulated the financing addendum</span>
        </div>
        {' '}<div className="wf-score-row">
          <div className="wf-score-dot done"></div>
          <span>Reviewed the seller's disclosure against real inspection findings</span>
        </div>
        {' '}<div className="wf-score-row">
          <div className="wf-score-dot done"></div>
          <span>Resolved the drainage repair and handled the rent-back request correctly</span>
        </div>
        {' '}<div className="wf-score-row">
          <div className="wf-score-dot done"></div>
          <span>Prepared closing: repair confirmation, Closing Disclosure timing, walkthrough, wire verification</span>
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
        {' '}<p style={{ fontSize: "13.5px", color: "var(--v-muted)" }}>You guided 2931 McDonough Way from executed contract through closing: the Option Period, a real repair and rent-back negotiation, and closing day. Texas files move fast, and the Option Period clock is what makes them different from every other state.</p>
        {' '}<div className="lc-result-actions">
          <button className="lc-result-btn primary" onClick={A.wfRestart}>Restart Workflow</button>
          {' '}<button className="lc-result-btn outline" onClick={A.wfReset}>Back to Scenarios</button>
        </div>
      </div>
    </div>
  );
}


export const TX = {
  key: 'tx', type: 'workflow', tag: 'Texas · Real Case', title: '2931 McDonough Way: Full Transaction Workflow',
  desc: 'A real Katy, TX purchase from executed contract through closing: the Option Period, a seller rent-back, and closing day.',
  stepCount: 8,
  wfLabels: ['Executed Contract', 'Welcome Email', 'Distribute to Parties', 'Option Fee & EMD', 'Option Period Review', 'Repair & Rent-Back', 'Closing Prep', 'Post-Closing'],
  wfSteps: [TxStep0, TxStep1, TxStep2, TxStep3, TxStep4, TxStep5, TxStep6, TxStep7],
  wfAfterRender: { 7: (E, A) => A.wfRenderFinalScore('wf-eval-container', 'tc', 'tx', 4) }
};

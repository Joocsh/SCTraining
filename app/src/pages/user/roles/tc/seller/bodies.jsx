/* ══════════════════════════════════════════════════════════
   The case's email bodies and signatures (the HTML strings of
   tc-ca-seller-case.js, as JSX). Generated once from the plain file;
   edit directly from now on.
   ══════════════════════════════════════════════════════════ */
/* eslint-disable react/no-unescaped-entities */
const SigBen = (
  <>
    <div className="wf-sig">
      <div className="wf-sig-valediction">Best,</div>
      <div className="wf-sig-card">
        <div className="wf-sig-primary">
          <div className="wf-sig-brand-block">
            <div className="wf-sig-broker-emblem" style={{ background: "#111" }}><span className="wf-sig-emblem-initials">TA</span></div>
            <div className="wf-sig-brand-title">THE AGENCY</div>
            <div className="wf-sig-brand-sub">Beverly Hills</div>
          </div>
          <div className="wf-sig-divider-v"></div>
          <div className="wf-sig-agent-details">
            <div className="wf-sig-name-row">
              <span className="wf-sig-agent-name">Ben Belack</span>
              <span className="wf-sig-badge-dre">DRE #01900787</span>
            </div>
            <div className="wf-sig-title">Listing Agent &middot; with Emily Cavan</div>
            <div className="wf-sig-brokerage-line">The Agency &middot; Broker DRE #01904054</div>
            <div className="wf-sig-contact-grid">
              <div className="wf-sig-contact-item">
                <strong>Mobile:</strong>
                {" (310) 497-6789"}
              </div>
              <div className="wf-sig-contact-item">
                <strong>Email:</strong>
                {" bbelack@theagencyre.com"}
              </div>
              <div className="wf-sig-contact-item">
                <strong>Office:</strong>
                {" 331 Foothill Road, Suite 100, Beverly Hills, CA 90210"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </>
);
const SigEmily = (
  <>
    <div className="wf-sig">
      <div className="wf-sig-valediction">Best,</div>
      <div className="wf-sig-card">
        <div className="wf-sig-primary">
          <div className="wf-sig-brand-block">
            <div className="wf-sig-broker-emblem" style={{ background: "#111" }}><span className="wf-sig-emblem-initials">TA</span></div>
            <div className="wf-sig-brand-title">THE AGENCY</div>
            <div className="wf-sig-brand-sub">Beverly Hills</div>
          </div>
          <div className="wf-sig-divider-v"></div>
          <div className="wf-sig-agent-details">
            <div className="wf-sig-name-row">
              <span className="wf-sig-agent-name">Emily Cavan</span>
              <span className="wf-sig-badge-dre">DRE #02225812</span>
            </div>
            <div className="wf-sig-title">Listing Agent &middot; with Ben Belack</div>
            <div className="wf-sig-brokerage-line">The Agency &middot; Broker DRE #01904054</div>
            <div className="wf-sig-contact-grid">
              <div className="wf-sig-contact-item">
                <strong>Email:</strong>
                {" emily.cavan@theagencyre.com"}
              </div>
              <div className="wf-sig-contact-item">
                <strong>Showings:</strong>
                {" Bbshowings@theagencyre.com"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </>
);
const SigCraig = (
  <>
    <p style={{ marginTop: "14px" }}>
      Craig Strong<br />
      Compass &middot; Toluca Lake<br />
      10154 Riverside Drive, Toluca Lake, CA 91602<br />
      (818) 987-9700 &middot; DRE #01450987
    </p>
  </>
);
const SigPatsy = (
  <>
    <p style={{ marginTop: "14px" }}>
      Patsy Addy<br />
      Senior Escrow Officer / Manager &middot; Closed Escrow, Inc.<br />
      331 Foothill Rd., Ste 150, Beverly Hills, CA 90210<br />
      Tel (424) 203-1296 &middot; Fax (424) 389-7040<br />
      <span style={{ fontSize: "11.5px", color: "#64748b" }}>We will never change wiring instructions by email. Always call to verify.</span>
    </p>
  </>
);
const SigRay = (
  <>
    <p style={{ marginTop: "14px" }}>
      Ray<br />
      <span style={{ fontSize: "12.5px", color: "#64748b" }}>
        Raymond Philips &middot; (323) 555-0164<br />
        Sent from my iPhone
      </span>
    </p>
  </>
);

/* mail id: the body inside .wf-email-body (before the attachments) */
export const BODY = {
  h1_ben_intro: (
    <>
      <p>Hi Maria,</p>
      <p>
        {"New listing: "}<strong>8638 Hollywood Blvd, Los Angeles 90069</strong>
        {", one minute above the Sunset Strip. The owner is "}<strong>Raymond Philips</strong>
        .
      </p>
      <ul>
        <li>Contemporary, 3 bed / 3 bath, about 1,957 sq ft, built in 1958, panoramic city views</li>
        <li>
          {"Separate "}<strong>guest apartment</strong>
          {" (1 bed, 1 bath and a den)"}
        </li>
        <li>{"We are listing at "}<strong>$2,198,000</strong></li>
      </ul>
      <p>Emily and I meet Raymond tomorrow to sign the listing. Photos and staging take a few weeks, so we will go live on the MLS around Thanksgiving.</p>
      <p>Please open the listing file today: find the APN, and tell me what you still need from me before the RLA.</p>
      {SigBen}
    </>
  ),
  h1_ben_info: (
    <>
      <ul>
        <li>
          <strong>Raymond Philips:</strong>
          {" raymond.philips@email.com · (323) 555-0164. He prefers email."}
        </li>
        <li>
          <strong>Loan:</strong>
          {" serviced by "}<strong>Shellpoint Mortgage</strong>
          .
        </li>
        <li>
          <strong>Occupancy:</strong>
          {" vacant and staged. Showings by email request only to Bbshowings@theagencyre.com with the client’s name. No calls or texts."}
        </li>
        <li>
          <strong>Guest apartment:</strong>
          {" not rented."}
        </li>
      </ul>
      <p>Good call on the NHD. Raymond has to order it within 5 days of signing.</p>
      {SigBen}
    </>
  ),
  h2_ben_terms: (
    <>
      <p>Morning Maria, here are the RLA terms. Raymond signs in DocuSign this afternoon.</p>
      <ul>
        <li>
          <strong>Seller:</strong>
          {" Raymond Philips (as on title)"}
        </li>
        <li>
          <strong>Listing period:</strong>
          {" 10/22/2025 to 04/21/2026. Also add our standard Additional Term: the listing expires 6 months from the date it goes Active on the MLS."}
        </li>
        <li>
          <strong>List price:</strong>
          {" $2,198,000"}
        </li>
        <li>
          <strong>Our compensation:</strong>
          {" 2.5% (our side only), plus 1% more if the buyer comes in unrepresented. 180-day continuation."}
        </li>
        <li>
          <strong>MLS:</strong>
          {" TheMLS.com as primary, plus CLAW"}
        </li>
        <li>
          {"Raymond is OK with the MLS saying he will "}<strong>consider concessions</strong>
          , with no amount stated
        </li>
        <li>
          <strong>NHD:</strong>
          {" seller orders and pays within 5 days"}
        </li>
        <li>{"He wants us to "}<strong>present buyer letters</strong></li>
      </ul>
      <p>The usual listing package goes with it.</p>
      {SigBen}
    </>
  ),
  h2_ben_signed: (
    <>
      <p>Raymond signed the whole package at 3:12 PM. Please set up the listing in SkySlope so compliance can review it before we go live.</p>
      {SigBen}
    </>
  ),
  h2_emily_live: (
    <>
      <p>Hi team,</p>
      <p>
        {"8638 Hollywood Blvd is "}<strong>Active</strong>
        {" as of this morning: "}<strong>MLS# 25620067</strong>
        {" on TheMLS.com and CLAW."}
      </p>
      <p>Showing instructions: no calls or texts; all requests by email to Bbshowings@theagencyre.com with the client&rsquo;s name for our registry.</p>
      {SigEmily}
    </>
  ),
  h2_ben_expire: (
    <>
      <p>
        {"We went live this morning. For SkySlope: "}<strong>which expiration date did you put on the calendar?</strong>
        {" The RLA says 04/21/2026, and our Additional Term says six months from going Active."}
      </p>
      {SigBen}
    </>
  ),
  h2_ben_expire_ok: (
    <>
      <p>Good catch, thank you. I will ask Raymond whether he wants an amendment to 05/20/2026. Keep 04/21 until then.</p>
      {SigBen}
    </>
  ),
  h3_craig_offer: (
    <>
      <p>Hi Ben, Emily and Maria,</p>
      <p>
        {"Please present the attached offer on 8638 Hollywood Blvd from "}<strong>844 LLC, an Arizona LLC</strong>
        {" (Puneet Mehta, Member):"}
      </p>
      <ul>
        <li>
          <strong>$2,000,000 all cash</strong>
          , proof of funds to follow
        </li>
        <li>{"Deposit of 3%: "}<strong>$60,000</strong></li>
        <li>{"Close of escrow on "}<strong>February 6, 2026</strong></li>
      </ul>
      <p>My buyer loves the views and can move fast.</p>
      {SigCraig}
    </>
  ),
  h3_raymond_q: (
    <>
      <p>Hi Maria,</p>
      <p>Ben sent me the offer. It is below asking, but it is cash and fast. Honestly, should I just take the $2M? What would you do?</p>
      {SigRay}
    </>
  ),
  h3_raymond_take: (
    <>
      <p>That makes sense, thank you. I will talk it through with Ben and Emily at 4 and let you know.</p>
      {SigRay}
    </>
  ),
  h3_ben_sco1: (
    <>
      <p>
        {"Raymond wants to counter. Please prepare "}<strong>SCO No. 1</strong>
        {" with "}<strong>Addendum No. 1</strong>
        :
      </p>
      <ol>
        <li>{"Purchase price "}<strong>$2,085,000</strong></li>
        <li>
          {"Deposit of 3% must be in escrow "}<strong>before</strong>
          {" we grant access to the buyer"}
        </li>
        <li>
          {"Seller pays the buyer’s broker "}<strong>2.0%</strong>
          {" of the final price, out of proceeds"}
        </li>
        <li>
          {"Buyer delivers proof of funds for the full price within "}<strong>24 hours</strong>
          {" of acceptance"}
        </li>
        <li>{"The potted plants belong to the stager and are "}<strong>excluded</strong></li>
        <li>
          {"Escrow with "}<strong>Closed Escrow</strong>
          {" (Patsy Addy); title with "}<strong>Fidelity National Title</strong>
        </li>
        <li>WFA and SBSA incorporated; liquidated damages and arbitration initialed by both</li>
      </ol>
      <p>Make it expire Tuesday 1/27 at 12:00 PM.</p>
      {SigBen}
    </>
  ),
  h3_craig_bco: (
    <>
      <p>
        {"My buyer countered with "}<strong>Buyer Counter Offer No. 1</strong>
        :
      </p>
      <ol>
        <li>{"Purchase price "}<strong>$2,050,000</strong></li>
        <li>{"Buyer’s agent commission to be "}<strong>2.5%</strong></li>
      </ol>
      <p>It expires tomorrow at 1:00 PM.</p>
      {SigCraig}
    </>
  ),
  h3_ben_sco2: (
    <>
      <p>
        {"Raymond went over the buyer’s counter with Emily and me. Please prepare "}<strong>SCO No. 2</strong>
        :
      </p>
      <ol>
        <li>{"He accepts the price of "}<strong>$2,050,000</strong></li>
        <li>
          {"He keeps the buyer’s broker at "}<strong>2.0%</strong>
          , not the 2.5% in BCO No. 1
        </li>
        <li>
          {"He will "}<strong>not</strong>
          {" pay for a home warranty"}
        </li>
        <li>
          {"The deposit stays at "}<strong>3%</strong>
          {" of the new price"}
        </li>
      </ol>
      <p>
        {"Send it with an "}<strong>Extension of Time Amendment No. 1</strong>
        {": close of escrow moves to "}<strong>February 12, 2026</strong>
        , and the investigation contingency is still removed by February 6, when informational access ends.
      </p>
      {SigBen}
    </>
  ),
  h3_craig_accept: (
    <>
      <p>
        {"We have a deal. My buyer signed "}<strong>SCO No. 2</strong>
        {" at "}<strong>$2,050,000</strong>
        .
      </p>
      <p>
        {"He also signed Raymond’s "}<strong>Extension of Time Amendment No. 1</strong>
        :
      </p>
      <ul>
        <li>{"Close of escrow moves to "}<strong>February 12, 2026</strong></li>
        <li>
          {"The investigation contingency is removed by "}<strong>February 6</strong>
          , when informational access ends
        </li>
      </ul>
      <p>Deposit goes out tomorrow morning.</p>
      {SigCraig}
    </>
  ),
  h4_patsy_open: (
    <>
      <p>
        {"Thank you, Maria. Escrow "}<strong>004274-PA</strong>
        {" is open. Title is "}<strong>Fidelity National Title</strong>
        {" (Cesar Hernandez); I ordered the preliminary report."}
      </p>
      <p>
        {"Since our office shares ownership ties with The Agency, the seller and buyer will get our "}<strong>Affiliated Business Arrangement disclosure</strong>
        {" with the opening package. I will also need Raymond’s Statement of Information and Shellpoint loan number for the payoff."}
      </p>
      {SigPatsy}
    </>
  ),
  h4_patsy_emd: (
    <>
      <p>
        {"The earnest money deposit arrived by wire this morning. The receipt is attached. Note that the funds came from "}<strong>Coopable Inc. for the benefit of 844 LLC</strong>
        .
      </p>
      {SigPatsy}
    </>
  ),
  h4_raymond_frr: (
    <>
      <p>
        {"Maria, Craig’s package has a “Federal Reporting Requirement” addendum. "}<strong>Do I have to report something to the government?</strong>
        {" Is something wrong with this buyer?"}
      </p>
      {SigRay}
    </>
  ),
  h4_raymond_frr_ok: (
    <>
      <p>Got it, that makes me feel better. Thanks for explaining.</p>
      {SigRay}
    </>
  ),
  h5_ben_disc: (
    <>
      <p>
        {"Maria, Raymond just signed the "}<strong>full seller disclosure package</strong>
        {" in DocuSign. Please get it to Craig tonight. Their inspector was at the house today, and they will want the SPQ and the NHD before they write a repair request."}
      </p>
      {SigBen}
    </>
  ),
  h5_craig_disc: (
    <>
      <p>Received, thank you. I am sending them to Puneet for signature tonight.</p>
      {SigCraig}
    </>
  ),
  h6_craig_access: (
    <>
      <p>Hi Maria,</p>
      <p>
        {"Our inspector (Home-Front) could not finish yesterday: the "}<strong>gas is off</strong>
        {", there is "}<strong>no thermostat</strong>
        {" to run the heat, and the "}<strong>garage and water heater closet are locked</strong>
        . Can the seller get these handled so we can finish before 2/6?
      </p>
      {SigCraig}
    </>
  ),
  h6_raymond_access: (
    <>
      <p>Thanks Maria. SoCalGas can come Monday morning and my handyman will put in a thermostat the same day. I will leave the garage remote and the closet key in the lockbox tonight.</p>
      {SigRay}
    </>
  ),
  h6_craig_rr1: (
    <>
      <p>
        {"Attached is "}<strong>Request for Repair No. 1</strong>
        :
      </p>
      <ol>
        <li>
          {"Seller repairs all items marked “Major Concerns” in the home inspection, "}<strong>or credits $50,000</strong>
          {" at closing"}
        </li>
        <li>Seller installs a thermostat, activates gas service and gives access to the garage so we can finish the inspections</li>
      </ol>
      {SigCraig}
    </>
  ),
  h6_raymond_q: (
    <>
      <p>Maria, I just want this closed. Should I just give them the $50K and agree to everything? What do you think?</p>
      {SigRay}
    </>
  ),
  h6_raymond_rrq_ok: (
    <>
      <p>OK, that makes sense. I will wait for Ben and Emily&rsquo;s call.</p>
      {SigRay}
    </>
  ),
  h6_craig_crb: (
    <>
      <p>
        Puneet accepted the seller&rsquo;s response to RR No. 2 (<strong>$15,000 credit plus the 17 repairs in Addendum No. 1</strong>
        {") and signed "}<strong>CR-B No. 1</strong>
        . Contingencies are removed.
      </p>
      {SigCraig}
    </>
  ),
  h6_raymond_repairs: (
    <>
      <p>Got it. My handyman starts Saturday and should be done by Tuesday. I will send you the receipts.</p>
      {SigRay}
    </>
  ),
  h7_patsy_prelim: (
    <>
      <p>Hi Maria,</p>
      <p>The preliminary report from Fidelity National Title (Cesar Hernandez, file 1500-2601863-CH) is attached. A few items need the seller before we can insure:</p>
      <ul>
        <li>The deed of trust to pay off</li>
        <li>Unsecured property tax liens recorded against the taxpayer</li>
        <li>{"Two recorded judgments against a "}<strong>similar name</strong></li>
      </ul>
      <p>Please review it and help me get what we need from Raymond.</p>
      {SigPatsy}
    </>
  ),
  h7_raymond_si: (
    <>
      <p>Done: the Statement of Information is in the portal, and I sent Patsy the Shellpoint loan number. Those records are definitely not me.</p>
      {SigRay}
    </>
  ),
  h7_ingrid_ac: (
    <>
      <p>Hi Maria,</p>
      <p>
        {"In the SkySlope audit for 8638 Hollywood Blvd, section 2B of the RPA confirms "}<strong>dual agency on every line</strong>
        {": The Agency and Compass are both marked as representing buyer and seller. That is not what happened. Please get a "}<strong>Confirmation of Real Estate Agency Relationships (AC)</strong>
        {" signed by both sides before closing."}
      </p>
      <p>
        Ingrid Mejia<br />
        Transaction Compliance &middot; The Agency
      </p>
    </>
  ),
  h7_craig_ac: (
    <>
      <p>Good catch, thank you. That was our template. Puneet signed the AC for the LLC this morning; it is attached.</p>
      {SigCraig}
    </>
  ),
  h7_phish: (
    <>
      <p>Maria, I got this from escrow. Is it OK to fill out? I want my money on time.</p>
      {SigRay}
      <div style={{ marginTop: "14px", padding: "14px 16px", border: "1px solid #e2e8f0", borderLeft: "4px solid #94a3b8", borderRadius: "8px", background: "#f8fafc", fontSize: "13px", color: "#334155" }}>
        <div style={{ fontSize: "12px", color: "#64748b", marginBottom: "8px" }}>
          ---------- Forwarded message ----------<br />
          {"From: "}<strong>Patsy Addy</strong>
          {" <patsy.addy@closedescrow-docs.com>"}<br />
          Date: Tue, Feb 10, 2026 at 3:58 PM<br />
          Subject: Action required: seller proceeds (004274-PA)
        </div>
        <p>Dear Seller,</p>
        <p>
          {"To release your proceeds on the closing date, please confirm your bank name, routing number and account number through our secure form today. Files without this information will be "}<strong>delayed</strong>
          .
        </p>
        <p>We are in closing meetings all afternoon, so please do not call. Simply reply with your details.</p>
        <p>Patsy Addy, Escrow Officer</p>
      </div>
    </>
  ),
  h7_patsy_wire: (
    <>
      <p>
        {"Thank you, Maria. That email did "}<strong>not</strong>
        {" come from us. Raymond, I will call you now to take your proceeds instructions by phone. I have reported the lookalike domain."}
      </p>
      {SigPatsy}
    </>
  ),
  h8_patsy_closed: (
    <>
      <p>
        {"Congratulations everyone: the grant deed for "}<strong>8638 Hollywood Blvd</strong>
        {" recorded today."}
      </p>
      <ul>
        <li>9:00 AM: buyer&rsquo;s final walk-through; Verification of Property Condition signed</li>
        <li>LADWP Certificate of Compliance filed after the low-flow retrofit</li>
        <li>Shellpoint paid off; FIRPTA handled through us as qualified substitute</li>
        <li>
          {"We are holding "}<strong>$5,000 for brush clearance</strong>
          {" until the City confirms it"}
        </li>
      </ul>
      <p>The final seller&rsquo;s statement will follow once all disbursements clear.</p>
      {SigPatsy}
    </>
  ),
  h8_patsy_stmt: (
    <>
      <p>Hi Maria,</p>
      <p>
        {"Attached is Raymond’s "}<strong>final settlement statement</strong>
        {" and the commission disbursement for The Agency."}
      </p>
      {SigPatsy}
    </>
  ),
  h8_raymond_wrap: (
    <>
      <p>Thank you, Maria. You kept me informed the whole way and caught that email scam. This was painless.</p>
      {SigRay}
    </>
  ),
};

/* mail id: who sent it and the card options of mcard(id, from, body, o) */
export const CARD = {
  h1_ben_intro: {"from": "ben", "o": {}},
  h1_ben_info: {"from": "ben", "o": {}},
  h2_ben_terms: {"from": "ben", "o": {}},
  h2_ben_signed: {"from": "ben", "o": {"attach": ["rla", "mlsa", "sa", "bca"]}},
  h2_emily_live: {"from": "emily", "o": {"to": "To: Ben Belack, <strong>Maria Rodriguez</strong>", "attach": ["mls"]}},
  h2_ben_expire: {"from": "ben", "o": {}},
  h2_ben_expire_ok: {"from": "ben", "o": {}},
  h3_craig_offer: {"from": "craig", "o": {"to": "To: Ben Belack, Emily Cavan &middot; CC: <strong>Maria Rodriguez</strong>", "attach": ["rpa", "frr", "compass"]}},
  h3_raymond_q: {"from": "raymond", "o": {}},
  h3_raymond_take: {"from": "raymond", "o": {"to": "To: <strong>Maria Rodriguez</strong> &middot; CC: Ben Belack, Emily Cavan"}},
  h3_ben_sco1: {"from": "ben", "o": {}},
  h3_craig_bco: {"from": "craig", "o": {"to": "To: Ben Belack, Emily Cavan &middot; CC: <strong>Maria Rodriguez</strong>", "attach": ["bco1"]}},
  h3_ben_sco2: {"from": "ben", "o": {"to": "To: <strong>Maria Rodriguez</strong> &middot; CC: Emily Cavan"}},
  h3_craig_accept: {"from": "craig", "o": {"to": "To: Ben Belack, Emily Cavan &middot; CC: <strong>Maria Rodriguez</strong>", "attach": ["sco2", "eta"]}},
  h4_patsy_open: {"from": "patsy", "o": {"to": "To: <strong>Maria Rodriguez</strong> &middot; CC: Ben Belack, Craig Strong", "attach": ["escrow", "escrowAck"]}},
  h4_patsy_emd: {"from": "patsy", "o": {"to": "To: <strong>Maria Rodriguez</strong> &middot; CC: Ben Belack, Craig Strong", "attach": ["emd"]}},
  h4_raymond_frr: {"from": "raymond", "o": {}},
  h4_raymond_frr_ok: {"from": "raymond", "o": {"to": "To: <strong>Maria Rodriguez</strong> &middot; CC: Ben Belack"}},
  h5_ben_disc: {"from": "ben", "o": {"attach": ["tds", "spq", "nhd", "nhdStmt", "fhds", "lpd"]}},
  h5_craig_disc: {"from": "craig", "o": {"to": "To: <strong>Maria Rodriguez</strong> &middot; CC: Ben Belack"}},
  h6_craig_access: {"from": "craig", "o": {"to": "To: <strong>Maria Rodriguez</strong> &middot; CC: Ben Belack"}},
  h6_raymond_access: {"from": "raymond", "o": {}},
  h6_craig_rr1: {"from": "craig", "o": {"to": "To: Ben Belack, Emily Cavan &middot; CC: <strong>Maria Rodriguez</strong>", "attach": ["rr1", "inspect"]}},
  h6_raymond_q: {"from": "raymond", "o": {}},
  h6_raymond_rrq_ok: {"from": "raymond", "o": {"to": "To: <strong>Maria Rodriguez</strong> &middot; CC: Ben Belack, Emily Cavan"}},
  h6_craig_crb: {"from": "craig", "o": {"to": "To: Ben Belack, Emily Cavan &middot; CC: <strong>Maria Rodriguez</strong>", "attach": ["rr2", "crb"]}},
  h6_raymond_repairs: {"from": "raymond", "o": {}},
  h7_patsy_prelim: {"from": "patsy", "o": {"attach": ["prelim"]}},
  h7_raymond_si: {"from": "raymond", "o": {"to": "To: <strong>Maria Rodriguez</strong> &middot; CC: Patsy Addy, Ben Belack"}},
  h7_ingrid_ac: {"from": "ingrid", "o": {"attach": ["rpa", "ac"]}},
  h7_craig_ac: {"from": "craig", "o": {"to": "To: <strong>Maria Rodriguez</strong> &middot; CC: Ben Belack", "attach": ["ac"]}},
  h7_phish: {"from": "raymond", "o": {}},
  h7_patsy_wire: {"from": "patsy", "o": {"to": "To: <strong>Maria Rodriguez</strong>, Raymond Philips &middot; CC: Ben Belack"}},
  h8_patsy_closed: {"from": "patsy", "o": {"to": "To: Ben Belack, Craig Strong &middot; CC: <strong>Maria Rodriguez</strong>", "attach": ["vp", "coc", "qs"]}},
  h8_patsy_stmt: {"from": "patsy", "o": {"attach": ["sellerStmt", "cda", "commission"]}},
  h8_raymond_wrap: {"from": "raymond", "o": {"to": "To: <strong>Maria Rodriguez</strong> &middot; CC: Ben Belack, Emily Cavan"}},
};

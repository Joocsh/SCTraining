/* The mentor's hints of the Virginia case (assets/js/tc-va-case.js), verbatim:
   TASK_HINTS (the 3 tiers of a task on screen, with the simulated tasks
   joined after the real ones, as the plain file did) and STEP_HINTS. */
/* eslint-disable no-var */

var TASK_HINTS = {
  'va-sheet': {
    title: 'File Sheet from the Signed Contract',
    l1: 'Copy each term of the deal from the signed pages of the ratified contract, not from an email summary.',
    l2: 'The REIN agreement starts on PDF page 2. Look at line 2 for the buyers, ¶2 for the deposit and escrow agent, ¶3 for price and financing, ¶8 for settlement and ¶13 for the repair cap.',
    l3: '<div class="wf-task-hint-kicker">Values in the file:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>Ratified:</strong> <span class="wf-task-hint-chip">02/22/2026</span></li>' +
          '<li><strong>Buyers:</strong> Sergio P Malonzo, Jr. and Jasmin Malonzo</li>' +
          '<li><strong>Price:</strong> <span class="wf-task-hint-chip">$285,000</span>, FHA ($267,500 loan, $17,500 down)</li>' +
          '<li><strong>Deposit:</strong> $500 with BHHS RW Towne Realty</li>' +
          '<li><strong>Settlement:</strong> on or before 03/17/2026</li>' +
          '<li><strong>Repair cap:</strong> 1% of the price, $2,850</li>' +
        '</ul>'
  },
  'va-dates': {
    title: 'Contract Calendar',
    l1: 'Put every contract deadline on the calendar, counted from ratification.',
    l2: 'Ratification was Sunday, Feb 22, so day 1 is Monday, Feb 23. Days are calendar days; business days skip weekends and federal holidays.',
    l3: '<div class="wf-task-hint-kicker">Deadlines:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>Deposit (2 business days):</strong> <span class="wf-task-hint-chip">Tue, Feb 24</span></li>' +
          '<li><strong>Loan application, WDI and moisture reports, PICRA (7 days):</strong> <span class="wf-task-hint-chip">Sun, Mar 1</span></li>' +
          '<li><strong>Settlement:</strong> Tue, Mar 17 &middot; <strong>with the 10 day extension:</strong> Fri, Mar 27</li>' +
        '</ul>'
  },
  'va-p-intake': {
    title: 'What the File Still Needs',
    l1: 'Find out what the listing file is missing before you start working it.',
    l2: 'Think about signatures (the seller contact), the payoff (his lender), access (inspections, appraisal, walk through) and the association. Sensitive numbers never travel by email.',
    l3: '<div class="wf-task-hint-kicker">Pick these:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><span class="wf-task-hint-chip">&#10003; Seller contact</span> <span class="wf-task-hint-chip">&#10003; Mortgage holder</span> <span class="wf-task-hint-chip">&#10003; Access</span> <span class="wf-task-hint-chip">&#10003; HOA and manager</span></li>' +
          '<li><span style="color:#dc2626">&#10007; Not:</span> SSN by email, the buyers&rsquo; bank statements, a seller ordered inspection</li>' +
        '</ul>'
  },
  'va-intake': {
    title: 'Writing: Ask Shannon for the Missing Items',
    l1: 'Ask Shannon, internally, for the four items the file needs.',
    l2: 'Shannon in To. Keep Jemal and the buyer side off this one.',
    l3: '<div class="wf-task-hint-kicker">Structure:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>Subject:</strong> <span class="wf-task-hint-chip">4232 Maplehurst Road file: a few items I need</span></li>' +
          '<li>Seller contact, mortgage holder, access, HOA and manager</li>' +
        '</ul>'
  },
  'seller': {
    title: 'Writing: Seller Summary for Jemal',
    l1: 'Give the seller a plain language summary on day one: what was agreed, what happens next and what he has to do.',
    l2: 'Write to Jemal and copy Shannon. Keep the buyer side off it. Use the facts from the file sheet and the items to convey.',
    l3: '<div class="wf-task-hint-kicker">Cover these points:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>To:</strong> <span class="wf-task-hint-chip">Jemal O Tamem</span> &middot; <strong>CC:</strong> Shannon Paschall</li>' +
          '<li>$285,000 with FHA financing, settlement on or before Tue, Mar 17</li>' +
          '<li>$500 deposit held by BHHS RW Towne Realty</li>' +
          '<li>Reports and any repair request due Sun, Mar 1: keep the home accessible</li>' +
          '<li>What conveys, and utilities on through the walk through (¶13D)</li>' +
        '</ul>'
  },
  'va-p-dist': {
    title: 'Who Gets the Ratified Contract',
    l1: 'Send the contract to everyone who needs it to do their part, and only to them.',
    l2: 'Check ¶23 for how notices reach the buyers, the CIC-1 for who is copied at title, and ¶6A for the lender. Look at the date on the Pest Heroes reports.',
    l3: '<div class="wf-task-hint-kicker">Recipients:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><span class="wf-task-hint-chip">&#10003; Karen Archbell</span> <span class="wf-task-hint-chip">&#10003; Joel Gueli</span> <span class="wf-task-hint-chip">&#10003; Brad Watts</span> <span class="wf-task-hint-chip">&#10003; Shannon Paschall</span></li>' +
          '<li><span style="color:#dc2626">&#10007; Not:</span> the buyers directly, or Pest Heroes</li>' +
        '</ul>'
  },
  'dist': {
    title: 'Writing: Distribute the Contract',
    l1: 'Send the ratified contract to the selling agent, title and the lender, with the dates that matter to each of them.',
    l2: 'Karen, Joel and Brad in the recipients, Shannon copied. The buyers get their copy through Karen.',
    l3: '<div class="wf-task-hint-kicker">Key data:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>Subject:</strong> <span class="wf-task-hint-chip">Ratified contract: 4232 Maplehurst Road (02/22/2026)</span></li>' +
          '<li>Loan application and reports by Mar 1, settlement Mar 17</li>' +
          '<li>Ask everyone to confirm receipt</li>' +
        '</ul>'
  },
  'va-emd': {
    title: 'Log the Deposit',
    l1: 'Check what arrived against the contract and Addendum #1 before you report the deposit as received.',
    l2: 'Open the check and Addendum #1. ¶5A says when the escrow agent has to deposit it.',
    l3: '<div class="wf-task-hint-kicker">Values in the file:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>Amount:</strong> $500.00 &middot; <strong>Payable to:</strong> BHHS RW Towne Realty</li>' +
          '<li><strong>Check date:</strong> 02/23/2026 (on time, due Tue, Feb 24)</li>' +
          '<li><strong>Deposited by:</strong> 5 business banking days after receipt</li>' +
        '</ul>'
  },
  'emd': {
    title: 'Writing: Deposit Confirmation',
    l1: 'Confirm to title, the lender and the selling agent that the deposit is with the escrow agent, and share Addendum #1.',
    l2: 'Joel, Brad and Karen in the recipients, Shannon copied. Attach the check and Addendum #1.',
    l3: '<div class="wf-task-hint-kicker">Key data:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li>$500 personal check dated 02/23/2026, held by BHHS RW Towne Realty</li>' +
          '<li>Addendum #1 changed the form of payment to personal check (buyers 02/23, seller 02/24)</li>' +
        '</ul>'
  },
  'va-add1': {
    title: 'Writing: Ask Karen for the Amendment',
    l1: 'Get the change in the form of payment in writing before the deposit is reported as received.',
    l2: '¶2 says Other (Earnest). Karen sent a personal check. The buyers sign through Karen; copy Shannon.',
    l3: '<div class="wf-task-hint-kicker">Key data:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>To:</strong> <span class="wf-task-hint-chip">Karen Archbell</span> &middot; <strong>CC:</strong> Shannon Paschall</li>' +
          '<li>Ask for an addendum changing the form of payment to personal check</li>' +
          '<li>Deposit still due at BHHS RW Towne Realty by Tue, Feb 24</li>' +
        '</ul>'
  },
  'va-app15': {
    title: 'Writing: Share the Appendix 15 Answer',
    l1: 'Give the buyers&rsquo; side the association manager&rsquo;s written answer.',
    l2: 'Karen in To, Shannon and Diana copied. Attach the PMA emails.',
    l3: '<div class="wf-task-hint-kicker">Key data:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li>Appendix 15 said violations were unknown</li>' +
          '<li>David Lukus, Mar 4: placeholder left in by mistake; visual inspection of the front found no issues</li>' +
        '</ul>'
  },
  'va-reports': {
    title: 'Writing: Reports to the Settlement Agent',
    l1: 'Make sure the settlement agent has this contract&rsquo;s WDI and moisture reports by Sun, Mar 1 (¶13B).',
    l2: 'Joel in To, Karen and Shannon copied. Attach the Eliminator reports and the invoice.',
    l3: '<div class="wf-task-hint-kicker">Key data:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li>Eliminator, 02/24/2026: no visible wood destroying insects, no treatment; moisture N/A, slab</li>' +
          '<li>$90.00 invoice for the settlement statement</li>' +
          '<li>The Pest Heroes reports from 01/19/2026 do not apply</li>' +
        '</ul>'
  },
  'va-repairs-q': {
    title: 'Reply: Jemal Asks About the Repairs',
    l1: 'The seller asks for negotiation advice. The TC stays neutral, connects him with Shannon and gives the deadline.',
    l2: 'Pick the template that sends the decision to Shannon, then fill in when the negotiation period ends.',
    l3: '<div class="wf-task-hint-kicker">Recommended:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>Template:</strong> &ldquo;Connect him with Shannon; give the timing&rdquo;</li>' +
          '<li><strong>Bracket:</strong> <span class="wf-task-hint-chip">Monday, March 2 at 11:59 PM</span></li>' +
        '</ul>'
  },
  'va-hoa': {
    title: 'Check the Resale Certificate',
    l1: 'Confirm when the buyers received the certificate, how long they can cancel and what the seller owes the association.',
    l2: 'The CIC-2 shows the receipt date. Appendix 4 of the certificate shows the assessment and the balance.',
    l3: '<div class="wf-task-hint-kicker">Values in the file:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>Received:</strong> 02/23/2026 &middot; <strong>cancel until:</strong> Thu, Feb 26, 11:59 PM</li>' +
          '<li><strong>Assessment:</strong> $53.80 a month &middot; <strong>balance 01/20/2026:</strong> $56.36</li>' +
        '</ul>'
  },
  'va-p-picra': {
    title: "Review the Buyers' PICRA",
    l1: 'Decide which statements about the repair request are true under the PICRA form and ¶13.',
    l2: 'Compare the delivery date to the Mar 1 deadline. Read what the PICRA form says about the reports, waived items and the repair cap, and what the WDI report found.',
    l3: '<div class="wf-task-hint-kicker">True statements:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><span class="wf-task-hint-chip">&#10003; On time</span> <span class="wf-task-hint-chip">&#10003; Full reports go with it</span> <span class="wf-task-hint-chip">&#10003; Items left off are waived</span></li>' +
          '<li><span style="color:#dc2626">&#10007; Not true:</span> all 15 repairs owed, termite treatment required, agreed repairs count against the cap</li>' +
        '</ul>'
  },
  'va-picra': {
    title: 'Update the File Sheet after the PICRA',
    l1: 'Record the new deal terms from the ratified PICRA.',
    l2: 'Open the seller counter and the ratified PICRA with the Removal Acceptance Date.',
    l3: '<div class="wf-task-hint-kicker">Values in the file:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>Price:</strong> $290,000 &middot; <strong>credit:</strong> $5,000 &middot; <strong>repairs:</strong> none, as is</li>' +
          '<li><strong>Removal Acceptance Date:</strong> 03/06/2026 &middot; <strong>appraisal at least:</strong> $290,000</li>' +
        '</ul>'
  },
  'va-fin': {
    title: 'Keep the Dates Straight',
    l1: 'Track the appraisal, the FHA value, the automatic extension and the new settlement date.',
    l2: '¶6A gives the buyers 3 days after PICRA removal (Mar 6) to authorize the appraisal. ¶8 caps the automatic extension at 10 days. The addendum signed Mar 27 sets the new date.',
    l3: '<div class="wf-task-hint-kicker">Values in the file:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>Appraisal authorized by:</strong> Mon, Mar 9 &middot; <strong>FHA value:</strong> $290,000</li>' +
          '<li><strong>Extension reaches:</strong> Fri, Mar 27 &middot; <strong>new settlement:</strong> 03/30/2026</li>' +
        '</ul>'
  },
  'va-alta': {
    title: 'Audit the ALTA',
    l1: 'Find each figure on the settlement statement and confirm it matches what you papered.',
    l2: 'Look at the sale price, the seller credit, the deposit, the commission section, the down payment credit and both balance lines.',
    l3: '<div class="wf-task-hint-kicker">Values in the file:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li>$290,000 &middot; credit $5,000 &middot; deposit $500</li>' +
          '<li>AtCoastal $5,800 &middot; BHHS RW Towne $7,250 &middot; FHLBank Atlanta $17,500</li>' +
          '<li>Seller net $171,729.53 &middot; buyers due $500.00</li>' +
        '</ul>'
  },
  'va-cda': {
    title: 'Match the CDA to the ALTA',
    l1: "Tie AtCoastal Realty's commission disbursement authorization to the settlement statement.",
    l2: 'Open the CDA signed by Jon McAchran and the ALTA side by side.',
    l3: '<div class="wf-task-hint-kicker">Values in the file:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>Commission:</strong> $5,800 (2% of $290,000)</li>' +
          '<li><strong>Transaction fee:</strong> $595 (LA Admin Fee on the ALTA)</li>' +
          '<li><strong>Net pay:</strong> $6,261.63 to Shannon Paschall, Inc.</li>' +
        '</ul>'
  },
  'close': {
    title: 'Writing: Post Closing Wrap Up',
    l1: 'Confirm the settlement and the CDA amounts to Shannon and close the file.',
    l2: 'Write to Shannon and copy Diana. The CDA is internal: keep the buyer side off it.',
    l3: '<div class="wf-task-hint-kicker">Cover these points:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li>Settled 03/30/2026 at $290,000</li>' +
          '<li>CDA: $5,800 commission, $595 fee, $6,261.63 net</li>' +
          '<li>The full file is archived</li>' +
        '</ul>'
  }
};

var VA_SIM_TASK_HINTS = {
  'va-joel-seller': {
    title: 'Email: what the settlement agent needs from Jemal',
    l1: 'Get the seller to give RW Towne Title what it needs to order his payoff and pay his proceeds, without putting anything sensitive in email.',
    l2: 'Read Joel&rsquo;s file opening email. He lists the seller information sheet, the VHDA loan number(s) with a payoff authorization, and the resale certificate (PMA sends that one).',
    l3: '<div class="wf-task-hint-kicker">Requirements:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>To:</strong> <span class="wf-task-hint-chip">Jemal O Tamem</span></li>' +
          '<li><strong>CC:</strong> <span class="wf-task-hint-chip">Joel C. Gueli, Shannon Paschall</span>. <em style="color:#dc2626">Not Karen or Brad.</em></li>' +
          '<li><strong>Body:</strong> who Joel is (file 22026-67041), the seller information sheet, VHDA loan number(s) and payoff authorization, sensitive details by phone only.</li>' +
        '</ul>'
  },
  'va-elim-access': {
    title: 'Reply: access for the WDI and moisture inspection',
    l1: 'Confirm the buyers&rsquo; inspection without handing out access yourself.',
    l2: 'Access on this listing goes through Shannon&rsquo;s showing system and lockbox (her reply in Ratified Contract). The buyers need the reports by Mar 1 under ¶13B.',
    l3: '<div class="wf-task-hint-kicker">Recommended reply:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>Template:</strong> &ldquo;Confirm through Shannon&rdquo;</li>' +
          '<li><strong>Bracket:</strong> replace [Day and time] with <span class="wf-task-hint-chip">Tuesday, February 24 at 10:00 AM</span></li>' +
          '<li><strong>CC:</strong> Shannon and Karen</li>' +
        '</ul>'
  },
  'va-picra-seller': {
    title: 'Email: the buyers&rsquo; repair request to Jemal',
    l1: 'Tell the seller what arrived and how much time there is, and leave the decision to him and Shannon.',
    l2: 'Open the PICRA (delivered Feb 25). The 5 day negotiation period runs through Mon, Mar 2. The WDI report is clean.',
    l3: '<div class="wf-task-hint-kicker">Requirements:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>To:</strong> <span class="wf-task-hint-chip">Jemal O Tamem</span> &middot; <strong>CC:</strong> <span class="wf-task-hint-chip">Shannon Paschall</span></li>' +
          '<li><strong>Attach:</strong> the PICRA and the reports</li>' +
          '<li><strong>Body:</strong> 15 items, a request and not an obligation, deadline <span class="wf-task-hint-chip">Monday, March 2</span>, Shannon will call. No advice on what to accept.</li>' +
        '</ul>'
  },
  'va-lender-picra': {
    title: 'Email: ratified PICRA and PAA-1 to the lender',
    l1: 'Get the new price and credit to the lender and the settlement agent the day they become binding.',
    l2: 'Use the ratified PICRA and the PAA-1 the buyers signed on Mar 6. ¶6A gives the buyers 3 days after PICRA removal to authorize the appraisal.',
    l3: '<div class="wf-task-hint-kicker">Key facts:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>To:</strong> Brad Watts &middot; <strong>CC:</strong> Joel, Karen, Shannon</li>' +
          '<li><span class="wf-task-hint-chip">$290,000</span> price, <span class="wf-task-hint-chip">$5,000</span> credit toward closing costs, prepaids and lender approved expenses, no repairs</li>' +
          '<li>Appraisal at least $290,000; Removal Acceptance <span class="wf-task-hint-chip">03/06/2026</span>; appraisal authorized by <span class="wf-task-hint-chip">Mon, Mar 9</span></li>' +
        '</ul>'
  },
  'va-fha-jemal': {
    title: 'Email: seller signatures for the lender',
    l1: 'Get Jemal to sign the FHA Amendatory Clause and the Real Estate Certification so the loan can clear.',
    l2: 'Read Lauren&rsquo;s Mar 25 email. The buyers signed the clause on Mar 11. Settlement is moving to Mar 30 by addendum.',
    l3: '<div class="wf-task-hint-kicker">Requirements:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>To:</strong> <span class="wf-task-hint-chip">Jemal O Tamem</span> &middot; <strong>CC:</strong> <span class="wf-task-hint-chip">Shannon Paschall</span></li>' +
          '<li><strong>Body:</strong> what each form does in plain words, that it is the last lender item from the seller side, and ask him to sign right away.</li>' +
        '</ul>'
  },
  'va-wire-jemal': {
    title: 'Email: wire fraud alert to Jemal',
    l1: 'Stop the seller from sending his bank details to a fake title company and send him to the real one by phone.',
    l2: 'Compare the sender&rsquo;s domain with Joel&rsquo;s real address. Note the urgency and the &ldquo;do not call.&rdquo;',
    l3: '<div class="wf-task-hint-kicker">Requirements:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>To:</strong> Jemal &middot; <strong>CC:</strong> the real <span class="wf-task-hint-chip">joel.gueli@rwtownetitle.com</span> and Shannon</li>' +
          '<li><em style="color:#dc2626">Never write to rwtownetitle-closing.com.</em></li>' +
          '<li><strong>Body:</strong> do not reply or send anything, the red flags, call Joel at a number he already has.</li>' +
        '</ul>'
  },
  'va-jemal-wrap': {
    title: 'Email: final numbers to Jemal',
    l1: 'Congratulate the seller, confirm settlement and recording, and give him his numbers and his after-closing list.',
    l2: 'Use the ALTA dated 03/30/2026 and Joel&rsquo;s Mar 31 email.',
    l3: '<div class="wf-task-hint-kicker">Numbers from the ALTA:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li>Price <span class="wf-task-hint-chip">$290,000.00</span>, seller credit <span class="wf-task-hint-chip">$5,000.00</span></li>' +
          '<li>VHDA payoffs <span class="wf-task-hint-chip">$97,149.98</span></li>' +
          '<li>AtCoastal $5,800.00, BHHS RW Towne $7,250.00, LA admin fee $595.00</li>' +
          '<li>Net proceeds <span class="wf-task-hint-chip">$171,729.53</span></li>' +
          '<li><strong>After closing:</strong> keep the ALTA, 1099-S, insurance, utilities, HOA autopay. Copy Shannon only.</li>' +
        '</ul>'
  },
  'va-hoa-forward': {
    title: 'Email: late HOA update to the settlement agent',
    l1: 'Get the post-settlement PMA update to the person who can reconcile it.',
    l2: 'The order (PMA-A08954) was placed 03/20, on payment hold until 03/30, and prepared 04/02.',
    l3: '<div class="wf-task-hint-kicker">Requirements:</div>' +
        '<ul class="wf-task-hint-list">' +
          '<li><strong>To:</strong> <span class="wf-task-hint-chip">Joel C. Gueli</span> &middot; <strong>CC:</strong> Shannon, Diana</li>' +
          '<li><strong>Attach:</strong> the update and the paid order</li>' +
          '<li><strong>Body:</strong> why it is late, and ask him to compare it with the dues on the 03/30 ALTA.</li>' +
        '</ul>'
  }
};

Object.keys(VA_SIM_TASK_HINTS).forEach(function (k) { TASK_HINTS[k] = VA_SIM_TASK_HINTS[k]; });

var STEP_HINTS = {
  0: [
    "Work from the signed pages. The agreement starts on PDF page 2; the pre approval letter is page 1.",
    "Ratified 02/22/2026; Sergio P Malonzo, Jr. and Jasmin Malonzo; $285,000 FHA; $500 deposit with BHHS RW Towne Realty; settlement by 03/17/2026; repair cap 1%, $2,850.",
    "Count every deadline from 02/22: deposit Tue, Feb 24; loan application, reports and PICRA Sun, Mar 1; settlement Mar 17, or Mar 27 at the latest with the extension. The $272,181 on the letter is the base loan plus the financed FHA premium."
  ],
  1: [
    "Jemal needs plain language: price, settlement date, deposit, access for inspections, what conveys and utilities.",
    "The contract goes to Karen, Joel at RW Towne Title and Brad at Archer Mortgage, with me copied.",
    "Never send it straight to the buyers: notices go through Karen (¶23). Pest Heroes has no role in this sale."
  ],
  2: [
    "Compare the form of payment in ¶2 with what Karen sent.",
    "A change to the deposit needs a signed amendment. Addendum #1 switched it to personal check.",
    "$500, payable to BHHS RW Towne Realty, check dated 02/23, on time; the escrow agent deposits it within 5 business banking days of receipt."
  ],
  3: [
    "The CIC-2 shows when the buyers received the certificate. Virginia gives them 3 days to cancel after that.",
    "Received 02/23/2026, so they can cancel until 11:59 PM Thu, Feb 26. Appendix 4: $53.80 a month, $56.36 balance as of 01/20/2026.",
    "Unknown is not an answer: get the association manager to say it in writing. The contract's $50.00 fee is out of date."
  ],
  4: [
    "Compare the PICRA delivery date with the Mar 1 deadline.",
    "The PICRA is only a request. Full reports go with it, items left off are waived, and agreed repairs are outside the ¶13 cap.",
    "The WDI report is clean, so no treatment is owed. The Pest Heroes reports from Jan 19 predate this contract and do not count."
  ],
  5: [
    "Watch the negotiation period: it ends Mon, Mar 2 at 11:59 PM unless an addendum extends it.",
    "An unsigned addendum is not a deal. Hold the first PAA-1 until the buyers sign.",
    "Ratified PICRA: $290,000, $5,000 credit, no repairs, Removal Acceptance Date 03/06/2026, appraisal at least $290,000."
  ],
  6: [
    "The automatic extension in ¶8 only covers loan processing or title defects, for 10 days.",
    "If Mar 17 will not happen, get a signed addendum with a new date. Check every date on third party orders like PMA's.",
    "Appraisal authorized by Mon, Mar 9; FHA value $290,000; extension reaches Fri, Mar 27; new settlement 03/30/2026. An order on payment hold is not being worked."
  ],
  7: [
    "Put the ALTA next to the ratified PICRA, the PAA-1 and the resale certificate.",
    "$290,000; credit $5,000; deposit $500; AtCoastal $5,800; BHHS RW Towne $7,250; FHLBank Atlanta $17,500; seller net $171,729.53; buyers due $500.",
    "HOA dues at $53.80 are right. CDA: $5,800 (2%), $595 fee, $6,261.63 net to Shannon Paschall, Inc."
  ]
};

export { TASK_HINTS, STEP_HINTS };

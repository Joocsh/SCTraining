/* GENERATED from assets/js/tc-va-case.js (caNewStep0 to caNewStep3) by a capture script: the
   strings are verbatim. A step returns the frame step() made; the parts it
   is made of (V.inbox, V.form, V.decision ...) are nodes that print as a token
   inside the HTML strings, and html.jsx draws them where the token is. Edit freely. */
import { TC_FIRST, TC_SIGN, SHANNON_SIG, KAREN_SIG, BRAD_SIG, JOEL_SIG, DIANA_SIG, JEMAL_SIG, toMe, STEP_TITLES } from './data.js';
import { timeline, ulist, D_MAR1 } from './side.js';

/* eslint-disable no-unused-vars */
export function stepsA(V) {
  function caNewStep0() {
    var contractMail = V.inbox('va1_shannon_contract', 'shannon',
      '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p>We are ratified on <strong>4232 Maplehurst Road</strong>. Jemal signed today, so the package is complete. Here is what is in the PDF:</p>' +
      '<ul>' +
        '<li>PDF page 1: Archer Mortgage pre approval letter, dated February 21, 2026</li>' +
        '<li>PDF pages 2 to 17: REIN Standard Purchase Agreement, signed by the buyers and Karen Archbell on 02/21 and by the seller on 02/22</li>' +
        '<li>PDF pages 18 to 25: disclosures, the resale certificate request (CIC-1) and the Property Inspection Contingency Addendum</li>' +
        '<li>PDF pages 26 to 29: a moisture report and a WDI report from Pest Heroes</li>' +
      '</ul>' +
      '<p>Please open the file today. Build the file sheet from the signed pages, not from my email.</p>' + SHANNON_SIG,
      { attach: ['contract'] });

    var sheet = V.form('va-sheet', 'Build the file sheet', 'Open the ratified purchase agreement and copy each term from the signed pages. The agreement starts on PDF page 2.', [
      { label: 'Ratification date', hint: 'PDF p.2', kind: 'date', ans: '2026-02-22', ph: 'mm/dd/yyyy', show: '02/22/2026 (ratification box, line 41)' },
      { label: 'Buyers', hint: 'line 2', kind: 'text', ans: ['malonzo'], ph: 'Full names', show: 'Sergio P Malonzo, Jr. and Jasmin Malonzo' },
      { label: 'Purchase price', hint: '¶3', kind: 'money', ans: 285000, ph: '$', show: '$285,000' },
      { label: 'Loan type', hint: '¶3', kind: 'text', ans: ['fha'], ph: 'Conventional, FHA, VA...', show: 'FHA, $267,500 loan and $17,500 down' },
      { label: 'Deposit', hint: '¶2', kind: 'money', ans: 500, ph: '$', show: '$500.00' },
      { label: 'Escrow agent', hint: '¶2', kind: 'text', ans: ['rwtowne', 'bhhs', 'berkshire'], ph: 'Who holds the deposit', show: 'BHHS RW Towne Realty' },
      { label: 'Settlement date', hint: '¶8, PDF p.5', kind: 'date', ans: '2026-03-17', ph: 'mm/dd/yyyy', show: 'On or before 03/17/2026' },
      { label: 'Repair cap', hint: '¶13, PDF p.8', kind: 'text', ans: ['1%', '2850', '2,850'], ph: '% or $', show: '1% of the price, $2,850' }
    ]);

    var jasmin = V.decision('va-d-jasmin',
      'The pre approval letter is addressed only to Jasmin Malonzo. The contract names two buyers, Sergio P Malonzo, Jr. and Jasmin Malonzo. What do you do?',
      [
        { t: 'Ask Brad Watts at Archer Mortgage to confirm who is on the loan application, since ¶6A gives the buyers 7 days to apply. Note the answer in the file.', ok: true },
        { t: 'Nothing. A pre approval for one buyer covers both.', ok: false },
        { t: 'Ask Karen to take Sergio off the contract so it matches the letter.', ok: false }
      ],
      'A pre approval is not a loan commitment, and a missing borrower can change the approval. In this file the FHA Amendatory Clause signed Mar 11 lists both Jasmin Malonzo and Sergio P Malonzo Jr as borrowers, and so does the ALTA. Until you see that, confirm it with the lender instead of assuming.');
    var preapproval = V.decision('va-d-preapproval',
      'The pre approval letter on PDF page 1 shows a $272,181 loan, but ¶3 of the contract finances $267,500. What do you do with that difference?',
      [
        { t: 'Nothing is wrong. Line 38 lets the FHA upfront mortgage insurance be financed: $267,500 plus 1.75% is $272,181. Note it and move on.', ok: true },
        { t: "Ask the buyer's agent for a corrected contract, because the loan amounts have to match exactly.", ok: false },
        { t: "Change the file sheet to a $272,181 loan, since the lender's letter overrides the contract.", ok: false }
      ],
      "The contract states the base loan. The lender's figure adds the financed FHA upfront premium (1.75% of $267,500 is $4,681). Knowing why two numbers differ keeps you from sending a false alarm to four people on day one.");

    var ratdate = V.decision('va-d-ratdate',
      'Line 1 of the agreement says it is made 02/19/2026, the buyers signed on 02/21 and the ratification box says 02/22/2026. Which date do the deadlines count from?',
      [
        { t: '02/22/2026. ¶2 defines ratification as the final written acceptance by buyer and seller, and every timeframe runs from it.', ok: true },
        { t: '02/19/2026, because that is the date the agreement was made.', ok: false },
        { t: 'Whichever date gives the buyers more time.', ok: false }
      ],
      'Counting from 02/19 or 02/21 would put every deadline early, and you could end up telling the seller a contingency had expired when it had not.');

    var dates = V.form('va-dates', 'Put the deadlines on the calendar', 'Count from ratification on Sunday, Feb 22. Day 1 is Monday, Feb 23.', [
      { label: 'Deposit at the escrow agent', hint: '2 business days, ¶2', kind: 'select', ans: '2026-02-24', show: 'Tue, Feb 24',
        options: [['2026-02-23', 'Mon, Feb 23'], ['2026-02-24', 'Tue, Feb 24'], ['2026-02-25', 'Wed, Feb 25'], ['2026-02-26', 'Thu, Feb 26']] },
      { label: 'Loan application at Archer Mortgage', hint: '7 days, ¶6A', kind: 'select', ans: '2026-03-01', show: 'Sun, Mar 1', options: D_MAR1 },
      { label: 'WDI and moisture reports to settlement agent', hint: '7 days, ¶13B', kind: 'select', ans: '2026-03-01', show: 'Sun, Mar 1', options: D_MAR1 },
      { label: 'Inspection reports and PICRA to Listing Firm', hint: '7 days, PAA-7 ¶2A', kind: 'select', ans: '2026-03-01', show: 'Sun, Mar 1', options: D_MAR1 },
      { label: 'Settlement', hint: '¶8', kind: 'select', ans: '2026-03-17', show: 'Tue, Mar 17',
        options: [['2026-03-10', 'Tue, Mar 10'], ['2026-03-17', 'Tue, Mar 17'], ['2026-03-20', 'Fri, Mar 20'], ['2026-03-24', 'Tue, Mar 24']] },
      { label: 'Latest settlement with the 10 day extension', hint: 'loan or title only, ¶8', kind: 'select', ans: '2026-03-27', show: 'Fri, Mar 27',
        options: [['2026-03-24', 'Tue, Mar 24'], ['2026-03-27', 'Fri, Mar 27'], ['2026-03-31', 'Tue, Mar 31'], ['2026-04-01', 'Wed, Apr 1']] }
    ]);
    var dayRule = '<div class="lc-callout-info" style="margin-bottom:16px">In REIN contracts a <strong>day</strong> is any calendar day, a <strong>business day</strong> is Monday to Friday except federal holidays, and a timeframe starts at 12:00 a.m. after the event that triggers it.</div>';

    /* simulated: intake questions to Shannon (not in the real file) */
    var intakePick = V.picker('va-p-intake', 'What do you still need from Shannon?',
      'The contract gives you the deal. Pick what the listing file is still missing before you start working it.', [
        { t: 'Jemal&rsquo;s preferred contact for signatures', sub: 'Email or phone', ok: true },
        { t: 'Who holds Jemal&rsquo;s mortgage', sub: 'For the payoff at settlement', ok: true },
        { t: 'How the buyers&rsquo; side gets access', sub: 'Inspections, appraisal, walk through', ok: true },
        { t: 'The HOA and its management company', sub: 'Resale certificate and dues', ok: true },
        { t: 'Jemal&rsquo;s Social Security number', sub: 'By email', ok: false },
        { t: 'The buyers&rsquo; bank statements', sub: 'Lender file', ok: false },
        { t: 'A home inspection ordered by the seller', sub: 'Buyer side', ok: false }
      ], 'You need the seller&rsquo;s contact, his lender for the payoff, how access works and who manages the association. Never ask for a Social Security number by email: the settlement agent collects it securely. The buyers&rsquo; finances belong to their lender, and the inspection is the buyers&rsquo; to order.');
    var intakeTask = V.mailTask('va-intake', 'Email Shannon',
      'Ask Shannon for the items you picked. This one is internal: write to Shannon only.', 'va1_sent_intake');
    V.compose({
      key: 'va-intake', scenario: 'tc-va-intake', prompt: 'Ask the listing agent for the missing listing file items, 4232 Maplehurst Road VA',
      to: 'Shannon Paschall <shannon@shannonsellsva.com>', subj: '4232 Maplehurst Road file: a few items I need',
      inst: 'Ask for the seller&rsquo;s preferred contact, his mortgage holder, access instructions and the HOA management company.',
      rules: {
        need: [['shannon', 'to', 'This question is for Shannon, the listing agent.']],
        never: [['jemal', 'Keep the seller off this one: it is an internal checklist between you and Shannon.'], ['karen', 'This is an internal checklist. Keep the buyer side off it.']]
      },
      ans: "Hi Shannon,\n\nI opened the file for 4232 Maplehurst Road (ratified 02/22/2026, $285,000 FHA, settlement by 03/17). Before I start working it I need:\n\n1. Jemal's preferred contact for signatures\n2. Who holds his mortgage, for the payoff at settlement\n3. How the buyers' side gets access for the inspections, appraisal and walk through\n4. The HOA and its management company, for the resale certificate and dues\n\nThanks,\n" + TC_SIGN
    });
    var intakeReply = V.inbox('va1_shannon_intake', 'shannon',
      '<ul>' +
        '<li><strong>Jemal O Tamem:</strong> ojemal69@yahoo.com. He prefers email.</li>' +
        '<li><strong>Loan:</strong> VHDA. Joel Gueli at RW Towne Title will order the payoff.</li>' +
        '<li><strong>Access:</strong> lockbox on the front door. Karen schedules everything through me.</li>' +
        '<li><strong>HOA:</strong> Timberlake Community Association, managed by PMA. The resale certificate (PMA-A08775) was prepared on 01/20, and the CIC-1 tells PMA where to send it.</li>' +
      '</ul>' + SHANNON_SIG);

    var summary = V.card('File sheet ready', 'The deal and its clock, from the signed pages.',
      timeline([
        ['Feb 21, 2026', 'Buyers and Karen Archbell sign the REIN agreement. Archer Mortgage pre approval letter dated the same day.'],
        ['Feb 22, 2026', 'Jemal O Tamem signs: ratified. Clocks start Monday, Feb 23.'],
        ['Feb 24', '$500 deposit due at BHHS RW Towne Realty.'],
        ['Mar 1', 'Loan application, WDI and moisture reports, inspection reports and any PICRA due.'],
        ['Mar 17', 'Settlement, or no later than Mar 27 with the 10 day extension (loan processing or title only).']
      ]));

    var main = V.deck(1, [
      { label: 'Shannon&rsquo;s Email', body: contractMail, ok: () => V.readOk('va1_shannon_contract'), err: 'Open Shannon&rsquo;s email in Mail first.' },
      { label: 'File Sheet', body: sheet, ok: () => V.formOk('va-sheet'), check: () => { V.caNewCheck('va-sheet'); },
        err: 'Some terms do not match the signed contract. Fix the red rows.' },
      { label: 'Pre-Approval', body: jasmin + preapproval, ok: () => V.decOk('va-d-jasmin') && V.decOk('va-d-preapproval'),
        err: 'Answer both decision points about the pre approval letter.' },
      { label: 'Ratification', body: ratdate, ok: () => V.decOk('va-d-ratdate'), err: 'Answer the decision point first.' },
      { label: 'Deadlines', body: dayRule + dates, ok: () => V.formOk('va-dates'), check: () => { V.caNewCheck('va-dates'); },
        err: 'Some deadlines are off. Count again from Monday, Feb 23.' },
      { label: 'Two RW Townes', body: V.simDec('va-d-escrowagent'), ok: () => V.decOk('va-d-escrowagent'), err: 'Answer Shannon&rsquo;s question first.' },
      { label: 'Missing Info', body: intakePick, ok: () => V.pickOk('va-p-intake'), err: 'Pick what is missing, then press Next. If a pick is wrong, use Try again.' },
      { label: 'Email Shannon', body: intakeTask + intakeReply, ok: () => V.replyOk('va-intake', 'va1_shannon_intake'), err: V.replyErr('Shannon') },
      { label: 'File Summary', body: summary }
    ], 'Continue to Step 2: Seller & Parties');

    return V.step(1, STEP_TITLES[1], 'Sun, Feb 22, 2026',
      'You coordinate the <strong>listing side</strong> for Shannon Paschall. Every fact you use from here on comes from the signed pages, not from an email summary.',
      main, V.side([['Legal', 'Timberlake Sec 5, Bk A, Lot 15'], ['Listing agent', 'Shannon Paschall'], ['Selling agent', 'Karen Archbell'], ['Lender', 'Archer Mortgage']],
        V.sideDocs(1, ['contract']), V.sideContacts(1)), true);
  }

  function caNewStep1() {
    var next = V.inbox('va2_shannon_next', 'shannon',
      '<p>Good morning ' + TC_FIRST + ',</p>' +
      '<p>Two things for today on Maplehurst:</p>' +
      '<ol>' +
        '<li>Send Jemal a plain language summary: what we agreed, what happens next and what he has to do. Copy me.</li>' +
        '<li>Get the ratified contract to everyone who needs it to do their part, and only to them.</li>' +
      '</ol>' +
      '<p>The items to convey list is attached for Jemal.</p>' + SHANNON_SIG,
      { attach: ['convey', 'contract'] });

    var needs = V.card('What the seller needs to hear', 'Plain language. The seller does not read contracts for a living.',
      ulist([
        '$285,000 with FHA financing, settlement on or before <b>Tue, Mar 17</b>',
        '$500 deposit held by BHHS RW Towne Realty',
        'The buyers have until Sun, Mar 1 to deliver inspection reports and any repair request, so keep the home accessible',
        'What conveys: electric range, 1 refrigerator, dishwasher, 1 disposal, blinds and hardware, all smoke alarms and ceiling fans, 1 trash and 1 recycling container',
        'Utilities stay on through the walk through (¶13D)'
      ]));
    var sellerTask = V.mailTask('seller', 'Email Jemal',
      'Write the seller summary in Mail. Copy Shannon. Your supervisor grades this email.', 'va2_sent_seller');
    V.compose({
      key: 'seller', scenario: 'tc-va-seller-detail', prompt: 'Seller detail email, 4232 Maplehurst Road VA (ratified 02/22/2026)',
      to: 'Jemal O Tamem <ojemal69@yahoo.com>', cc: 'Shannon Paschall <shannon@shannonsellsva.com>',
      subj: 'You are under contract: 4232 Maplehurst Road', attach: ['contract', 'convey'],
      inst: 'Cover the price and settlement date, the deposit, access for inspections, what conveys and keeping utilities on.',
      rules: {
        need: [['jemal', 'to', 'This summary is for the seller: Jemal goes in To.'], ['shannon', 'any', 'Copy Shannon, the listing agent.']],
        never: [['karen', 'This is a client email. Keep the buyer side off it.'], ['buyers', 'This is a client email. Keep the buyer side off it.']]
      },
      ans: "Hi Jemal,\n\nCongratulations: 4232 Maplehurst Road is under contract. The contract was ratified on Sunday, February 22, 2026, and a copy is attached. Here is what was agreed and what comes next:\n\n• Price: $285,000, with FHA financing\n• Settlement: on or before Tuesday, March 17\n• Deposit: $500, held by BHHS RW Towne Realty\n• Inspections: the buyers have until Sunday, March 1 to deliver their inspection reports and any repair request, so please keep the home easy to access\n• What conveys: electric range, 1 refrigerator, dishwasher, 1 disposal, blinds and hardware, all smoke alarms and ceiling fans, 1 trash and 1 recycling container (list attached)\n• Utilities: please keep them on through the buyers' walk through\n\nI will keep you posted at each step. Let me know if you have any questions.\n\nBest,\n" + TC_SIGN
    });
    var sellerReply = V.inbox('va2_jemal_ok', 'jemal',
      '<p>Thank you for the clear summary. I will keep the home easy to access for the inspections and leave the utilities on through the walk through.</p>' + JEMAL_SIG,
      { to: 'To: ' + toMe() + ' &middot; CC: Shannon Paschall' });

    var distPick = V.picker('va-p-dist', 'Who gets the ratified contract?', 'Select every party that should receive it today.', [
      { t: 'Karen Archbell', sub: 'Selling agent, BHHS RW Towne Realty', ok: true },
      { t: 'Joel Gueli', sub: 'RW Towne Title, copied on the CIC-1 (PDF page 19)', ok: true },
      { t: 'Brad Watts', sub: 'Archer Mortgage, the lender named in ¶6A', ok: true },
      { t: 'Shannon Paschall', sub: 'Listing agent, AtCoastal Realty (copy)', ok: true },
      { t: 'Sergio and Jasmin Malonzo', sub: 'The buyers, directly', ok: false },
      { t: 'Pest Heroes', sub: 'Reports on PDF pages 26 to 29', ok: false }
    ], 'Notices for the buyers go through the Selling Firm (¶23), so Karen gets their copy. The Pest Heroes reports are dated Jan 19, 2026, before this contract, and Pest Heroes has no role in this sale.');

    var distTask = V.mailTask('dist', 'Send the ratified contract',
      'Send it to the parties you picked, with the dates that matter to each of them. Copy Shannon.', 'va2_sent_dist');
    V.compose({
      key: 'dist', scenario: 'tc-va-distribute-contract', prompt: 'Distribute ratified contract email, 4232 Maplehurst Road VA',
      to: 'Karen Archbell <karen@karenarchbell.com>, Joel Gueli <joel.gueli@rwtownetitle.com>, Brad Watts <brad@archermortgagellc.com>',
      cc: 'Shannon Paschall <shannon@shannonsellsva.com>', subj: 'Ratified contract: 4232 Maplehurst Road (02/22/2026)', attach: ['contract'],
      inst: 'Attach the contract, give each party the dates that matter to them (loan application and reports by Mar 1, settlement Mar 17) and ask everyone to confirm receipt.',
      rules: {
        need: [['karen', 'any', 'Karen, the selling agent, needs the contract.'], ['joel', 'any', 'Joel at RW Towne Title needs the contract.'], ['brad', 'any', 'Brad at Archer Mortgage needs the contract.'], ['shannon', 'any', 'Copy Shannon.']],
        never: [['buyers', 'Notices for the buyers go through the Selling Firm (¶23). Karen gets their copy.'], ['jemal', 'Jemal already has his summary. This email is for the other parties.']]
      },
      ans: "Hello all,\n\nAttached is the ratified contract for 4232 Maplehurst Road, Virginia Beach, VA 23462, ratified 02/22/2026. Seller: Jemal O Tamem. Buyers: Sergio P Malonzo, Jr. and Jasmin Malonzo. Price: $285,000, FHA.\n\nThe dates that matter to each of you:\n• Karen: inspection reports and any PICRA to the Listing Firm by Sunday, March 1\n• Brad: loan application by Sunday, March 1 (¶6A)\n• Joel: WDI and moisture reports to the settlement agent by March 1, and settlement on or before Tuesday, March 17\n\nPlease confirm you received it.\n\nThank you,\n" + TC_SIGN
    });
    var distReply = V.inbox('va2_karen_dist', 'karen',
      '<p>Received, thank you. Anything for Sergio and Jasmin can come through me, as ¶23 says.</p>' + KAREN_SIG,
      { to: 'To: ' + toMe() + ' &middot; CC: Joel Gueli, Brad Watts, Shannon Paschall' });

    var main = V.deck(2, [
      { label: 'Shannon&rsquo;s Email', body: next, ok: () => V.readOk('va2_shannon_next'), err: 'Open Shannon&rsquo;s email in Mail first.' },
      { label: 'Seller Email', body: needs + sellerTask + sellerReply, ok: () => V.replyOk('seller', 'va2_jemal_ok'), err: V.replyErr('Jemal') },
      { label: 'Who Gets It', body: distPick, ok: () => V.pickOk('va-p-dist'), err: 'Pick the recipients, then press Next. If a pick is wrong, use Try again.' },
      { label: 'Distribute', body: distTask + distReply, ok: () => V.replyOk('dist', 'va2_karen_dist'), err: V.replyErr('Karen') },
      { label: 'Title Opens', body: V.simInbox('va2_joel_open') + V.when('va2joel', () => V.readOk('va2_joel_open'), V.simCompose('va-joel-seller')),
        ok: () => V.simReplyOk('va-joel-seller'),
        err: () => V.readOk('va2_joel_open') ? V.replyErr('Jemal') : 'Open Joel&rsquo;s email in Mail first.' },
      { label: 'Lender', body: V.simInbox('va2_brad_app') + V.when('va2brad', () => V.readOk('va2_brad_app'), V.simDec('va-d-buyerdirect')),
        ok: () => V.readOk('va2_brad_app') && V.decOk('va-d-buyerdirect'),
        err: () => V.readOk('va2_brad_app') ? 'Answer the decision point first.' : 'Open Brad&rsquo;s email in Mail first.' }
    ], 'Continue to Step 3: Escrow & Deposit');

    return V.step(2, STEP_TITLES[2], 'Mon, Feb 23, 2026',
      'The seller gets a clear summary on day one: what was agreed, what happens next and what the seller has to do. Then the contract goes to everyone who needs it to do their part, and only to them.',
      main, V.side([['Settlement', 'Tue, Mar 17'], ['Deposit', '$500'], ['Reports due', 'Sun, Mar 1']], V.sideDocs(2, ['contract', 'convey']), V.sideContacts(2)), true,
      { text: 'Inspection reports and any PICRA due to the Listing Firm.', days: 'Sun, Mar 1' });
  }

  function caNewStep2() {
    var checkMail = V.inbox('va3_karen_check', 'karen',
      '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p>Here is a photo of the buyers&rsquo; earnest money check for 4232 Maplehurst Road.</p>' + KAREN_SIG,
      { to: 'To: ' + toMe() + ' &middot; CC: Shannon Paschall', attach: ['check'] });

    var form1 = V.decision('va-d-emdform',
      "¶2 says the deposit is paid by 'other: Earnest'. On Monday the buyer's agent sends a photo of a personal check. What do you do?",
      [
        { t: 'Get the change in writing: an amendment switching the form of payment to personal check, then confirm BHHS RW Towne Realty has the check by Tuesday.', ok: true },
        { t: 'Accept it. The amount is right, so the form of payment does not matter.', ok: false },
        { t: 'Reject the check and tell the buyers they are in breach.', ok: false }
      ],
      'A deposit paid differently than the contract says invites a breach argument later. In this file Addendum #1 changed the form of payment from Other Earnest to personal check. The buyers and Karen signed it on 02/23, Shannon and the seller on 02/24.');

    /* simulated: the TC asks Karen for the amendment; the signatures and dates are the real ones */
    var askTask = V.mailTask('va-add1', 'Ask Karen for the amendment',
      'The form of payment changed, so the change has to be in writing. Ask Karen for an addendum. Copy Shannon.', 'va3_sent_add1');
    V.compose({
      key: 'va-add1', scenario: 'tc-va-add1-request', prompt: 'Ask the buyer agent for an addendum changing the EMD form of payment, 4232 Maplehurst Road VA',
      to: 'Karen Archbell <karen@karenarchbell.com>', cc: 'Shannon Paschall <shannon@shannonsellsva.com>',
      subj: 'Deposit form of payment: 4232 Maplehurst Road', attach: ['check', 'contract'],
      inst: 'Thank her for the check, point out that ¶2 says Other (Earnest), and ask for an addendum changing it to personal check. The deposit is still due at BHHS RW Towne Realty by Tuesday, Feb 24.',
      rules: {
        need: [['karen', 'to', 'The buyers sign through their agent: Karen goes in To.'], ['shannon', 'any', 'Copy Shannon.']],
        never: [['buyers', 'The buyers are represented. Everything goes through Karen.'], ['jemal', 'Jemal signs once the buyers have. Keep this between the agents for now.']]
      },
      ans: "Hi Karen,\n\nThank you for the photo of the deposit check for 4232 Maplehurst Road. ¶2 of the contract says the deposit is paid by Other (Earnest), so we need the change in writing. Could you send an addendum changing the form of payment to personal check, signed by Sergio and Jasmin? Shannon and Jemal will sign it right after.\n\nThe deposit is still due at BHHS RW Towne Realty by Tuesday, February 24.\n\nThank you,\n" + TC_SIGN
    });
    var askReply = V.inbox('va3_karen_add1', 'karen',
      '<p>Good catch, thank you. <strong>Addendum #1</strong> is attached: it changes the form of payment to personal check. Sergio, Jasmin and I signed it today. It is ready for Shannon and Jemal.</p>' + KAREN_SIG,
      { to: 'To: ' + toMe() + ' &middot; CC: Shannon Paschall', attach: ['add1'] });

    var add1Mail = V.inbox('va3_shannon_add1', 'shannon',
      '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p><strong>Addendum #1</strong> is fully signed. The buyers and Karen signed on 02/23, and Jemal and I signed today. It changes the form of payment for the deposit from Other (Earnest) to personal check.</p>' +
      '<p>Please log the deposit and let everyone know.</p>' + SHANNON_SIG,
      { attach: ['add1', 'check'] });
    var emdForm = V.form('va-emd', 'Log the deposit', 'Use the check and Addendum #1.', [
      { label: 'Amount', kind: 'money', ans: 500, ph: '$', show: '$500.00' },
      { label: 'Payable to', kind: 'text', ans: ['rwtowne', 'bhhs', 'berkshire'], ph: 'Escrow agent', show: 'BHHS RW Towne Realty' },
      { label: 'Check date', kind: 'date', ans: '2026-02-23', ph: 'mm/dd/yyyy', show: '02/23/2026' },
      { label: 'On time?', hint: 'due Tue, Feb 24', kind: 'select', ans: 'yes', show: 'Yes, the check is dated Mon, Feb 23', options: [['yes', 'Yes'], ['no', 'No']] },
      { label: 'Escrow agent deposits it by', hint: '¶5A', kind: 'select', ans: '5', show: '5 business banking days after receipt',
        options: [['0', 'The same day'], ['5', '5 business banking days after receipt'], ['s', 'At settlement']] }
    ]);

    var emdTask = V.mailTask('emd', 'Confirm the deposit',
      'Tell title, the lender and Karen that the deposit is in, and share Addendum #1. Copy Shannon.', 'va3_sent_emd');
    V.compose({
      key: 'emd', scenario: 'tc-va-emd-confirmation', prompt: 'EMD confirmation email, 4232 Maplehurst Road VA ($500 personal check, Addendum #1)',
      to: 'Joel Gueli <joel.gueli@rwtownetitle.com>, Brad Watts <brad@archermortgagellc.com>, Karen Archbell <karen@karenarchbell.com>',
      cc: 'Shannon Paschall <shannon@shannonsellsva.com>', subj: 'Deposit received: 4232 Maplehurst Road', attach: ['check', 'add1'],
      inst: 'Confirm the $500 deposit (check dated 02/23/2026) is with BHHS RW Towne Realty and share Addendum #1.',
      rules: {
        need: [['joel', 'any', 'Title needs the deposit confirmation: add Joel.'], ['brad', 'any', 'The lender needs it too: add Brad.'], ['karen', 'any', 'Add Karen, the selling agent.'], ['shannon', 'any', 'Copy Shannon.']],
        never: [['buyers', 'The buyers are represented. Karen gets their copy.']]
      },
      ans: "Hello all,\n\nConfirming the earnest money deposit for 4232 Maplehurst Road: $500 by personal check #0001 dated 02/23/2026, payable to BHHS RW Towne Realty, the escrow agent under ¶2. The deposit was due by Tuesday, February 24, so it is on time.\n\nAddendum #1 changes the form of payment from Other (Earnest) to personal check. It is fully signed (the buyers and Karen on 02/23, Jemal and Shannon on 02/24). The addendum and a copy of the check are attached.\n\nThank you,\n" + TC_SIGN
    });
    var emdReply = V.inbox('va3_joel_emd', 'joel',
      '<p>Thank you. The deposit details and Addendum #1 are in our file.</p>' + JOEL_SIG,
      { to: 'To: ' + toMe() + ' &middot; CC: Brad Watts, Karen Archbell, Shannon Paschall' });

    var main = V.deck(3, [
      { label: 'Karen&rsquo;s Email', body: checkMail, ok: () => V.readOk('va3_karen_check'), err: 'Open Karen&rsquo;s email in Mail first.' },
      { label: 'Form of Payment', body: form1, ok: () => V.decOk('va-d-emdform'), err: 'Answer the decision point first.' },
      { label: 'Amendment', body: askTask + askReply, ok: () => V.replyOk('va-add1', 'va3_karen_add1'), err: V.replyErr('Karen') },
      { label: 'Log the Deposit', body: add1Mail + V.when('va3emd', () => V.readOk('va3_shannon_add1'), emdForm + V.simDec('va-d-emddeposit')),
        ok: () => V.formOk('va-emd') && V.decOk('va-d-emddeposit'), check: () => { if (V.readOk('va3_shannon_add1')) V.caNewCheck('va-emd'); },
        err: () => {
          if (!V.readOk('va3_shannon_add1')) return 'Open Shannon&rsquo;s email in Mail first.';
          return V.formOk('va-emd') ? 'Answer the decision point about the deposit.' : 'Some entries do not match the check and Addendum #1.';
        } },
      { label: 'Confirm Deposit', body: emdTask + emdReply, ok: () => V.replyOk('emd', 'va3_joel_emd'), err: V.replyErr('Joel') },
      { label: 'If It Falls Apart', body: V.simDec('va-d-emdrelease'), ok: () => V.decOk('va-d-emdrelease'), err: 'Answer the decision point first.' }
    ], 'Continue to Step 4: HOA & Disclosures');

    return V.step(3, STEP_TITLES[3], 'Mon, Feb 23 – Tue, Feb 24, 2026',
      'The deposit is due at <strong>BHHS RW Towne Realty</strong> by Tuesday, Feb 24. Check what arrives against the contract before you report it as received.',
      main, V.side([['Deposit', '$500'], ['Due', 'Tue, Feb 24'], ['Held by', 'BHHS RW Towne']], V.sideDocs(3, ['check', 'add1', 'contract']), V.sideContacts(3)), true,
      { text: 'Deposit due at the escrow agent (2 business days, ¶2).', days: 'Tue, Feb 24' });
  }

  function caNewStep3() {
    var story = V.card('What happened', '',
      timeline([
        ['Jan 20', 'PMA prepares resale certificate <b>PMA-A08775</b> for Timberlake Community Association on behalf of the seller.'],
        ['Feb 22', 'The <b>CIC-1</b> in the contract tells PMA to email the certificate to the buyers, to Karen Archbell and to Joel Gueli at RW Towne Title.'],
        ['Feb 23', "The buyers' side receives the certificate. The buyers and Karen sign the <b>CIC-2</b> on Mar 3."],
        ['Mar 3', "Diana Martinez, Shannon's operations manager, writes to PMA about Appendix 15."],
        ['Mar 4', 'David Lukus, association manager, replies in writing.']
      ]));
    var cicMail = V.inbox('va4_karen_cic2', 'karen',
      '<p>Hi Shannon and ' + TC_FIRST + ',</p>' +
      '<p>Attached is the <strong>CIC-2</strong> the buyers and I signed today, acknowledging receipt of the resale certificate for Timberlake Community Association. A copy of the certificate is attached too.</p>' + KAREN_SIG,
      { to: 'To: Shannon Paschall, ' + toMe(), attach: ['cic2', 'hoa'] });

    var hoaForm = V.form('va-hoa', 'Check the certificate', 'Open the certificate and the CIC-2.', [
      { label: 'Receipt date on the CIC-2', kind: 'date', ans: '2026-02-23', ph: 'mm/dd/yyyy', show: '02/23/2026' },
      { label: 'Buyers can cancel until 11:59 PM on', hint: '3 days', kind: 'select', ans: '2026-02-26', show: 'Thu, Feb 26',
        options: [['2026-02-25', 'Wed, Feb 25'], ['2026-02-26', 'Thu, Feb 26'], ['2026-02-27', 'Fri, Feb 27'], ['2026-03-02', 'Mon, Mar 2']] },
      { label: 'Monthly assessment', hint: 'Appendix 4', kind: 'money', ans: 53.80, ph: '$', show: '$53.80, due the 1st of each month' },
      { label: "Seller's balance as of 01/20/2026", hint: 'Appendix 4', kind: 'money', ans: 56.36, ph: '$', show: '$56.36 total balance' }
    ]);
    var feeFlag = '<div class="lc-callout-warn" style="margin-top:16px">The contract lists HOA fees of <b>$50.00</b> a month (¶14A). The certificate shows <b>$53.80</b>. Flag it now so the closing figures use the current amount.</div>';

    var app15 = V.decision('va-d-app15',
      "Appendix 15 says: 'At this time, it is unknown whether or not there are any alterations to the unit that violate the association.' What do you do?",
      [
        { t: "Ask the association manager in writing for a definitive answer on violations, then keep the reply in the file and share it with the buyer's agent.", ok: true },
        { t: 'Ignore it. Every certificate has boilerplate.', ok: false },
        { t: 'Tell the buyers there are no violations, since the seller would have mentioned them.', ok: false }
      ],
      'Unknown is not an answer a buyer can rely on. Here David Lukus replied on Mar 4 that the line was a placeholder left in by mistake and that a visual inspection of the front found no issues. That email now protects everyone.');
    var dianaMail = V.inbox('va4_diana_app15', 'diana',
      '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p>I wrote to PMA yesterday about Appendix 15 of the resale certificate. <strong>David Lukus</strong>, the association manager, answered in writing today: the line was a placeholder left in by mistake, and a visual inspection of the front found no issues.</p>' +
      '<p>Both emails are attached. Please keep them in the file and share the reply with Karen.</p>' + DIANA_SIG,
      { attach: ['hoamail'] });

    /* simulated: the TC shares PMA's answer with the buyers' side */
    var shareTask = V.mailTask('va-app15', 'Share the answer with Karen',
      'Send David Lukus&rsquo;s written answer to the buyers&rsquo; agent so the buyers have it in writing. Copy Shannon and Diana.', 'va4_sent_app15');
    V.compose({
      key: 'va-app15', scenario: 'tc-va-app15-share', prompt: 'Share the HOA manager answer on Appendix 15 with the buyer agent, 4232 Maplehurst Road VA',
      to: 'Karen Archbell <karen@karenarchbell.com>', cc: 'Shannon Paschall <shannon@shannonsellsva.com>, Diana Martinez <diana@shannonsellsva.com>',
      subj: 'Appendix 15 answer from PMA: 4232 Maplehurst Road', attach: ['hoamail', 'hoa'],
      inst: 'Explain what Appendix 15 said, what David Lukus answered on Mar 4, and attach his reply.',
      rules: {
        need: [['karen', 'to', 'The buyers get it through their agent: Karen goes in To.'], ['shannon', 'any', 'Copy Shannon.'], ['diana', 'any', 'Copy Diana, who asked PMA.']],
        never: [['buyers', 'The buyers are represented. Send it to Karen.']]
      },
      ans: "Hi Karen,\n\nAppendix 15 of the Timberlake Community Association resale certificate (PMA-A08775) said it was unknown whether there were any alterations to the unit that violate the association. We asked PMA for a definitive answer.\n\nDavid Lukus, the association manager, replied in writing on March 4: the line was a placeholder left in by mistake, and a visual inspection of the front found no issues. His reply is attached for Sergio and Jasmin.\n\nThank you,\n" + TC_SIGN
    });
    var shareReply = V.inbox('va4_karen_app15', 'karen',
      '<p>Thank you, that is helpful. I shared David Lukus&rsquo;s reply with Sergio and Jasmin.</p>' + KAREN_SIG,
      { to: 'To: ' + toMe() + ' &middot; CC: Shannon Paschall, Diana Martinez' });

    var main = V.deck(4, [
      { label: 'The Association', body: story + V.simInbox('va4_pma_delivery'), ok: () => V.readOk('va4_pma_delivery'), err: 'Open PMA&rsquo;s email in Mail first.' },
      { label: 'Certificate Check', body: cicMail + V.when('va4cic', () => V.readOk('va4_karen_cic2'), hoaForm + feeFlag + V.simDec('va-d-cic2date')),
        ok: () => V.formOk('va-hoa') && V.decOk('va-d-cic2date'), check: () => { if (V.readOk('va4_karen_cic2')) V.caNewCheck('va-hoa'); },
        err: () => {
          if (!V.readOk('va4_karen_cic2')) return 'Open Karen&rsquo;s email in Mail first.';
          return V.formOk('va-hoa') ? 'Answer Karen&rsquo;s question about the CIC-2 date.' : 'Some entries do not match the certificate and the CIC-2.';
        } },
      { label: 'Cancellation Right', body: V.simDec('va-d-poaa-end'), ok: () => V.decOk('va-d-poaa-end'), err: 'Answer the decision point first.' },
      { label: 'Appendix 15', body: app15 + V.when('va4app15', () => V.decOk('va-d-app15'), dianaMail),
        ok: () => V.decOk('va-d-app15') && V.readOk('va4_diana_app15'),
        err: () => V.decOk('va-d-app15') ? 'Open Diana&rsquo;s email in Mail.' : 'Answer the decision point first.' },
      { label: 'Share with Karen', body: shareTask + shareReply, ok: () => V.replyOk('va-app15', 'va4_karen_app15'), err: V.replyErr('Karen') }
    ], 'Continue to Step 5: Inspections');

    return V.step(4, STEP_TITLES[4], 'Mon, Feb 23 – Wed, Mar 4, 2026',
      '4232 Maplehurst is in <strong>Timberlake Community Association</strong>, managed by Property Management Associates (PMA). Virginia gives the buyers 3 days to cancel after they receive the resale certificate, so the delivery date matters.',
      main, V.side([['Association', 'Timberlake Community Assn'], ['Manager', 'PMA · David Lukus'], ['Phone', '757-646-6247'], ['Order', 'PMA-A08775']],
        V.sideDocs(4, ['hoa', 'cic2', 'hoamail', 'contract']), V.sideContacts(4)), true);
  }

  return [caNewStep0, caNewStep1, caNewStep2, caNewStep3];
}

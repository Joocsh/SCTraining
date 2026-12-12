/* GENERATED from assets/js/tc-va-case.js (caNewStep4 to caNewStep7) by a capture script: the
   strings are verbatim. A step returns the frame step() made; the parts it
   is made of (V.inbox, V.form, V.decision ...) are nodes that print as a token
   inside the HTML strings, and html.jsx draws them where the token is. Edit freely. */
import { TC_FIRST, TC_SIGN, SHANNON_SIG, KAREN_SIG, BRAD_SIG, JOEL_SIG, DIANA_SIG, JEMAL_SIG, toMe, STEP_TITLES } from './data.js';
import { timeline, ulist, D_MAR1 } from './side.js';

/* eslint-disable no-unused-vars */
export function stepsB(V) {
  function caNewStep4() {
    var picraMail = V.inbox('va5_karen_picra', 'karen',
      '<p>Hi Shannon and ' + TC_FIRST + ',</p>' +
      '<p>Attached is the buyers&rsquo; <strong>PICRA (PAA-7A)</strong> with a complete copy of the reports:</p>' +
      '<ul>' +
        '<li>Home inspection, Keff/Spec LLC (John Keffer), 02/22/2026</li>' +
        '<li>WDI and moisture reports, Eliminator Termite Pest &amp; Moisture Control (Eric Trotter), 02/24/2026, with the invoice</li>' +
      '</ul>' +
      '<p>The buyers are asking for 15 repairs, each by a licensed contractor.</p>' + KAREN_SIG,
      { to: 'To: Shannon Paschall, ' + toMe(), attach: ['picra', 'inspection', 'wdi', 'moisture', 'invoice'] });

    var cameBack = V.card('What came back', '',
      timeline([
        ['Feb 22', '<b>Home inspection</b>, Keff/Spec LLC (John Keffer), 10:00 AM with the buyers and their agent. Townhome built in 1977, 60 page report.'],
        ['Feb 24', '<b>WDI and moisture</b>, Eliminator Termite Pest &amp; Moisture Control (Eric Trotter). No visible wood destroying insects, no treatment recommended. Moisture report marked N/A: foundation slab. One $90.00 invoice for both.'],
        ['Feb 25', "<b>Buyers' PICRA</b> (PAA-7A): 15 repairs, each assigned to a licensed roofing, plumbing, electrical or HVAC contractor."]
      ]) +
      '<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700;font-size:13px;color:var(--v-cyan-d)">See the 15 requested repairs</summary>' +
      '<ul style="margin:8px 0 0;padding-left:18px;font-size:12.5px;line-height:1.6;color:var(--v-ink)">' +
        '<li><b>Roofing:</b> evaluate roof deck staining for leaks; replace missing and loose soffits front and rear; secure loose rake board wrap on the left side</li>' +
        '<li><b>Plumbing:</b> loose toilets in hall and primary bath; missing stop valves at primary and half bath sinks; dripping front hose bib; leaking shower and tub controls; broken gate valve handle in the utility room; loose shower arm in the primary bath; kitchen sprayer; seized disposal and missing dishwasher hose clamp</li>' +
        '<li><b>Electrical:</b> primary bedroom ceiling fan light has no power; GFCI protection within six feet of the kitchen sink; shorted GFCI outlet in the hall bath</li>' +
        '<li><b>HVAC:</b> clean, evaluate and repair the system</li>' +
      '</ul></details>');

    var picraPick = V.picker('va-p-picra', "Review the buyers' PICRA", 'Select every statement that is true.', [
      { t: 'It arrived on time: Feb 25 is before the Mar 1 deadline.', ok: true },
      { t: 'A complete copy of the inspection reports has to go with it.', ok: true },
      { t: 'Inspection items the buyers left off the list are waived.', ok: true },
      { t: 'The seller now has to make all 15 repairs.', ok: false },
      { t: 'The WDI report requires termite treatment before closing.', ok: false },
      { t: 'Agreed PICRA repairs count against the 1% repair cap.', ok: false }
    ], 'A PICRA is only a request until both sides sign it. The PICRA form itself says agreed repair items are not included in the ¶13 cap, and the clean WDI report means no treatment is owed under ¶13B.');

    var oldReports = V.chat('va-d-oldreports',
      'Pages 26 to 29 of the ratified contract PDF hold a moisture report and a WDI report from Pest Heroes, both dated Jan 19, 2026, a month before this offer was written. Do those count for this sale?',
      [
        { t: 'No. ¶13B requires the buyers to obtain reports within 7 days of this ratification. Make sure the Eliminator reports from Feb 24 reach the settlement agent by Mar 1.', ok: true },
        { t: 'Yes, a clean report is a clean report.', ok: false },
        { t: 'Yes, as long as they are less than 90 days old.', ok: false }
      ],
      '¶13B has BUYER checked to obtain the reports after ratification. The Pest Heroes reports predate this contract and their buyer signature lines are blank. The buyers ordered their own from Eliminator on Feb 24, which is what the contract asks for.', 'karen');

    /* simulated: the TC makes sure the settlement agent has the WDI and moisture reports by Mar 1 (¶13B) */
    var titleTask = V.mailTask('va-reports', 'Send the reports to settlement',
      '¶13B needs the WDI and moisture reports at the settlement agent by Sun, Mar 1. Send the Eliminator reports and the invoice to Joel. Copy Karen and Shannon.', 'va5_sent_reports');
    V.compose({
      key: 'va-reports', scenario: 'tc-va-reports-settlement', prompt: 'Deliver the WDI and moisture reports to the settlement agent, 4232 Maplehurst Road VA',
      to: 'Joel Gueli <joel.gueli@rwtownetitle.com>', cc: 'Karen Archbell <karen@karenarchbell.com>, Shannon Paschall <shannon@shannonsellsva.com>',
      subj: 'WDI and moisture reports: 4232 Maplehurst Road', attach: ['wdi', 'moisture', 'invoice'],
      inst: 'Say what the Eliminator reports found, that the Pest Heroes reports in the contract PDF do not apply, and that the $90.00 invoice needs to go on the settlement statement.',
      rules: {
        need: [['joel', 'to', 'The reports go to the settlement agent: Joel goes in To.'], ['karen', 'any', 'Copy Karen: the buyers ordered the reports.'], ['shannon', 'any', 'Copy Shannon.']],
        never: [['buyers', 'The buyers are represented. Copy Karen instead.']]
      },
      ans: "Hi Joel,\n\nFor 4232 Maplehurst Road (file 22026-67041), attached are the WDI report (NPMA-33) and the moisture report from Eliminator Termite Pest & Moisture Control, both dated 02/24/2026, with their $90.00 invoice:\n\n• WDI: no visible wood destroying insects, no treatment recommended\n• Moisture: N/A, foundation slab\n\nThese are the reports for this contract under ¶13B. Please disregard the Pest Heroes reports from 01/19/2026 on pages 26 to 29 of the contract PDF. Please add the $90.00 invoice to the settlement statement.\n\nThank you,\n" + TC_SIGN
    });
    var titleReply = V.inbox('va5_joel_reports', 'joel',
      '<p>Received, thank you. The Eliminator reports and the $90.00 invoice are in our file for settlement.</p>' + JOEL_SIG,
      { to: 'To: ' + toMe() + ' &middot; CC: Karen Archbell, Shannon Paschall' });

    var main = V.deck(5, [
      { label: 'The Reports', body: picraMail + V.when('va5came', () => V.readOk('va5_karen_picra'), cameBack),
        ok: () => V.readOk('va5_karen_picra'), err: 'Open Karen&rsquo;s email in Mail first.' },
      { label: 'PICRA Review', body: picraPick, ok: () => V.pickOk('va-p-picra'), err: 'Pick the true statements, then press Next. If a pick is wrong, use Try again.' },
      { label: 'Old Reports', body: oldReports, ok: () => V.decOk('va-d-oldreports'), err: 'Answer Karen&rsquo;s question first.' },
      { label: 'Reports to Title', body: titleTask + titleReply, ok: () => V.replyOk('va-reports', 'va5_joel_reports'), err: V.replyErr('Joel') }
    ], 'Continue to Step 6: Repairs');

    return V.step(5, STEP_TITLES[5], 'Sun, Feb 22 – Wed, Feb 25, 2026',
      'The buyers moved fast: the home inspection happened the day of ratification and the WDI and moisture inspection two days later. On Feb 25 Karen delivers the buyers&rsquo; repair request.',
      main, V.side([['Home inspector', 'Keff/Spec LLC'], ['WDI and moisture', 'Eliminator'], ['PICRA delivered', 'Wed, Feb 25'], ['Negotiation ends', 'Mon, Mar 2']],
        V.sideDocs(5, ['inspection', 'wdi', 'moisture', 'invoice', 'picra', 'contract']), V.sideContacts(5)), true,
      { text: 'Inspection reports and any PICRA due to the Listing Firm.', days: 'Sun, Mar 1' });
  }

  function caNewStep5() {
    /* simulated: the seller asks the TC for negotiation advice */
    var jemalAsk = V.inbox('va6_jemal_q', 'jemal',
      '<p>Hi ' + TC_FIRST + ',</p><p>I saw the buyers&rsquo; list of 15 repairs. Should I just agree to all of them so the deal does not fall apart? What would you do?</p>' + JEMAL_SIG);
    var jemalPick = V.replyPick({
      key: 'va-repairs-q', sentId: 'va6_sent_repairs_q', replyId: 'va6_jemal_q_ok', title: 'Answer Jemal',
      prompt: 'Answer a seller who asks whether to agree to all the PICRA repairs, 4232 Maplehurst Road VA',
      to: 'Jemal O Tamem <ojemal69@yahoo.com>', cc: 'Shannon Paschall <shannon@shannonsellsva.com>', subj: 'Re: The repair list',
      inst: 'Jemal wants to know whether to agree to the repairs. Choose the reply that fits a TC, then complete it.',
      rules: { need: [['jemal', 'to', 'You are answering Jemal.'], ['shannon', 'any', 'Copy Shannon: the negotiation is hers.']], never: [['karen', 'Keep the buyer side off your client email.']], subj: ['repair', 'maplehurst', '4232', 'picra'] },
      choices: [
        { ok: true, label: 'Connect him with Shannon; give the timing',
          preview: 'How to answer is his decision with Shannon; you give the deadline.',
          body: "Hi Jemal,\n\nI understand you want to keep the deal together. How to answer the buyers' request is a negotiation decision for you and Shannon, and I have asked her to call you today. What I can tell you is the timing: the negotiation period on the PICRA runs until [date and time the negotiation period ends].\n\nBest,\n" + TC_SIGN },
        { ok: false, label: 'Agree to all 15',
          preview: 'It keeps the buyers happy.',
          fb: 'Recommending what to agree to is negotiation advice. That is Shannon&rsquo;s job, not the TC&rsquo;s.',
          body: "Hi Jemal,\n\nI would agree to all 15. It keeps the buyers happy and the deal on track.\n\nBest,\n" + TC_SIGN },
        { ok: false, label: 'Refuse everything',
          preview: 'Buyers usually back down.',
          fb: 'Suggesting a strategy is negotiation advice. The TC connects the seller with his agent and gives the deadlines.',
          body: "Hi Jemal,\n\nRefuse all of them. Buyers usually back down.\n\nBest,\n" + TC_SIGN },
        { ok: false, label: 'Ignore it until settlement',
          preview: 'The request does not matter until closing.',
          fb: 'That is wrong: the PICRA has a negotiation period, and when it ends without agreement either side may be able to terminate.',
          body: "Hi Jemal,\n\nYou can ignore the list for now. It only matters at settlement.\n\nBest,\n" + TC_SIGN }
      ],
      ans: "Hi Jemal,\n\nI understand you want to keep the deal together. How to answer the buyers' request is a negotiation decision for you and Shannon, and I have asked her to call you today. What I can tell you is the timing: the negotiation period on the PICRA runs until Monday, March 2 at 11:59 PM.\n\nBest,\n" + TC_SIGN,
      replyFrom: 'jemal', replyBody: '<p>That makes sense. I will talk it through with Shannon.</p>' + JEMAL_SIG, replyOpts: { to: 'To: ' + toMe() + ' &middot; CC: Shannon Paschall' }
    });

    var counterMail = V.inbox('va6_shannon_counter', 'shannon',
      '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p>Jemal and I went over the buyers&rsquo; PICRA. He will not do repairs. Instead he countered, signed by me on 02/28 and by Jemal today:</p>' +
      '<ul>' +
        '<li><strong>No repairs</strong>: the home is sold as is</li>' +
        '<li>Price raised to <strong>$290,000</strong></li>' +
        '<li>Seller credit of <strong>$5,000</strong> toward closing costs, prepaids and lender approved expenses</li>' +
        '<li>Subject to an appraisal of at least $290,000</li>' +
      '</ul>' +
      '<p>Jemal and I also signed the PAA-1 for the new price. The buyers have not signed it yet.</p>' + SHANNON_SIG,
      { attach: ['counter', 'paa1u'] });

    var extendDec = V.decision('va-d-extend',
      'It is Monday, Mar 2. The counter is still being discussed and the negotiation period ends tonight. What do you do?',
      [
        { t: 'Get a written addendum extending the negotiation period, signed by buyers and seller before 11:59 PM.', ok: true },
        { t: 'Nothing. While the parties are still talking, the deadline pauses.', ok: false },
        { t: 'Tell Karen on the phone that the seller will wait a few more days.', ok: false }
      ],
      'When the period ends the buyers get one Additional Day to terminate, and after that either side may terminate (PAA-7 ¶2B). In this file the seller signed Addendum #2 on Mar 3, the Additional Day, so for one day the extension was not fully signed. Chase every signature before 11:59 PM.');
    var add2Mail = V.inbox('va6_shannon_add2', 'shannon',
      '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p>The buyers, Karen and I signed <strong>Addendum #2</strong> yesterday, and Jemal signed it today. It extends the negotiation period five days, until March 6, 2026.</p>' + SHANNON_SIG,
      { attach: ['add2'] });

    var bradMail = V.inbox('va6_brad_paa1', 'brad',
      '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p>Can you send me the price addendum for 4232 Maplehurst Road so I can update the loan file?</p>' + BRAD_SIG);
    var paaDec = V.decision('va-d-paa1',
      'Open the first PAA-1 in the Documents tab: it has the seller and Shannon signatures but no buyer signatures. Brad Watts asks for the price addendum on Mar 2. What do you send?',
      [
        { t: 'Nothing yet. Tell Brad the buyers have not signed, and send the fully signed PAA-1 and ratified PICRA once they do.', ok: true },
        { t: 'The copy you have. The seller agreed, so the new price is final.', ok: false },
        { t: 'The copy you have, and ask the lender to order the appraisal at $290,000 right away.', ok: false }
      ],
      'An addendum binds the parties only once buyer and seller both sign. The buyers signed the PAA-1 and initialed the counter on Mar 6. Check the header too: the buyer line reads "Sergio and Jasmin Malonzo" and "Jasmin Molonzo", a typo worth flagging to Karen.');

    var ratifiedMail = V.inbox('va6_karen_ratified', 'karen',
      '<p>Hi Shannon and ' + TC_FIRST + ',</p>' +
      '<p>The buyers initialed the counter today: <strong>Removal Acceptance Date 03/06/2026</strong>, verified by me. They also signed the PAA-1 for the new price and credit. Both are attached.</p>' + KAREN_SIG,
      { to: 'To: Shannon Paschall, ' + toMe(), attach: ['picraok', 'paa1'] });
    var trail = V.card('The paper trail', '',
      timeline([
        ['Feb 25', 'Buyers deliver the PICRA. The 5 day negotiation period runs through <b>Mon, Mar 2</b>.'],
        ['Mar 1', 'Seller counter, signed by Shannon (Feb 28) and the seller (Mar 1): <b>no repairs</b>, sold as is; price raised to <b>$290,000</b>; seller credit of <b>$5,000</b> toward closing costs, prepaids and lender approved expenses; subject to an appraisal of at least $290,000.'],
        ['Mar 2', '<b>Addendum #2</b> extends the negotiation period five days, until March 6, 2026. The buyers, Karen and Shannon sign on Mar 2. The seller signs on <b>Mar 3</b>.'],
        ['Mar 6', 'Buyers initial the counter. <b>Removal Acceptance Date 03/06/2026</b>, verified by Karen Archbell. Buyers sign the PAA-1 for the new price and credit.']
      ]));
    var picraForm = V.form('va-picra', 'Update the file sheet', 'Use the ratified PICRA and the PAA-1.', [
      { label: 'New purchase price', kind: 'money', ans: 290000, ph: '$', show: '$290,000' },
      { label: 'Seller credit', kind: 'money', ans: 5000, ph: '$', show: '$5,000 toward closing costs and prepaids' },
      { label: 'Repairs the seller will make', kind: 'select', ans: 'none', show: 'None, sold as is',
        options: [['all', 'All 15'], ['some', 'Roof and plumbing only'], ['none', 'None, sold as is']] },
      { label: 'Removal Acceptance Date', kind: 'date', ans: '2026-03-06', ph: 'mm/dd/yyyy', show: '03/06/2026' },
      { label: 'Appraisal must come in at least at', kind: 'money', ans: 290000, ph: '$', show: '$290,000' }
    ]);
    var readClose = '<div class="lc-callout-info" style="margin-top:16px">Read the counter closely: the price goes up $5,000 and the seller credits $5,000 back toward the buyers&rsquo; closing costs, prepaids and lender approved expenses, instead of making any of the 15 repairs. If the property does not appraise at or above $290,000, the appraisal contingency still applies.</div>';

    var main = V.deck(6, [
      { label: 'Seller Question', body: jemalAsk + V.when('va6q', () => V.readOk('va6_jemal_q'), jemalPick),
        ok: () => V.replyOk('va-repairs-q', 'va6_jemal_q_ok'),
        err: () => V.readOk('va6_jemal_q') ? V.replyErr('Jemal') : 'Open Jemal&rsquo;s email in Mail first.' },
      { label: 'Seller Counter', body: counterMail, ok: () => V.readOk('va6_shannon_counter'), err: 'Open Shannon&rsquo;s email in Mail first.' },
      { label: 'Negotiation Period', body: extendDec + V.when('va6add2', () => V.decOk('va-d-extend'), add2Mail),
        ok: () => V.decOk('va-d-extend') && V.readOk('va6_shannon_add2'),
        err: () => V.decOk('va-d-extend') ? 'Open Shannon&rsquo;s email about Addendum #2 in Mail.' : 'Answer the decision point first.' },
      { label: 'Price Addendum', body: bradMail + V.when('va6paa', () => V.readOk('va6_brad_paa1'), paaDec),
        ok: () => V.decOk('va-d-paa1'),
        err: () => V.readOk('va6_brad_paa1') ? 'Answer the decision point first.' : 'Open Brad&rsquo;s email in Mail first.' },
      { label: 'Ratified PICRA', body: ratifiedMail + V.when('va6rat', () => V.readOk('va6_karen_ratified'), trail + picraForm + readClose),
        ok: () => V.formOk('va-picra'), check: () => { if (V.readOk('va6_karen_ratified')) V.caNewCheck('va-picra'); },
        err: () => V.readOk('va6_karen_ratified') ? 'Some entries do not match the ratified PICRA.' : 'Open Karen&rsquo;s email in Mail first.' }
    ], 'Continue to Step 7: Pre-Closing');

    return V.step(6, STEP_TITLES[6], 'Wed, Feb 25 – Fri, Mar 6, 2026',
      'The seller will not do repairs. Instead of a flat no, the seller counters with a different price. Follow the paper and keep the negotiation period alive.',
      main, V.side([['PICRA delivered', 'Wed, Feb 25'], ['Period ends', 'Mon, Mar 2'], ['Selling agent', 'Karen Archbell'], ['Listing agent', 'Shannon Paschall']],
        V.sideDocs(6, ['counter', 'paa1u', 'add2', 'picraok', 'paa1', 'picra', 'contract']), V.sideContacts(6)), true,
      { text: 'PICRA negotiation period ends at 11:59 PM.', days: 'Mon, Mar 2' });
  }

  function caNewStep6() {
    var fhaMail = V.inbox('va7_brad_fha', 'brad',
      '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p>Thank you for the ratified PICRA and the signed PAA-1. The loan and the appraisal now run at <strong>$290,000</strong>.</p>' +
      '<p>The buyers signed the <strong>FHA Amendatory Clause</strong> today at $290,000 (loan 202602916, FHA case 544-4490289-703). Jemal needs to sign it too, along with the Real Estate Certification.</p>' + BRAD_SIG,
      { to: 'To: ' + toMe() + ' &middot; CC: Karen Archbell, Shannon Paschall', attach: ['fha'] });

    var closingDec = V.decision('va-d-closing',
      'It is Monday, Mar 16, and settlement is not going to happen on Mar 17. What is the right move?',
      [
        { t: 'Tell both agents now and get a signed addendum with a new settlement date. The 10 day extension only covers loan processing or title defects, and it ends Mar 27.', ok: true },
        { t: 'Nothing. The contract extends itself for as long as the loan needs.', ok: false },
        { t: 'Ask title to move the closing on their calendar. That is enough.', ok: false }
      ],
      'In this file the extension was signed on Mar 27, the last day the automatic extension reached. It worked, but push for the signature days earlier: if the date had slipped past Mar 27 without an addendum, the party not at fault could have terminated (¶8).');

    var pmaMail = V.inbox('va7_shannon_pma', 'shannon',
      '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p>I ordered a <strong>financial update</strong> of the resale package from PMA so title has current HOA figures. The order confirmation for <strong>PMA-A08954</strong> is attached. Status: <strong>Payment Hold</strong>, balance due $70.66, estimated delivery 03/25.</p>' +
      '<p>Please check the order details.</p>' + SHANNON_SIG,
      { attach: ['hoaupdate'] });
    var pmaDate = V.decision('va-d-pmadate',
      'The PMA order confirmation lists the settlement date as 3/20/2026. What do you do?',
      [
        { t: 'Write to PMA with the real settlement date so the financial update and closing figures are dated correctly.', ok: true },
        { t: 'Nothing. PMA only needs the address.', ok: false },
        { t: 'Move the closing to Mar 20 to match PMA.', ok: false }
      ],
      'The contract said Mar 17 and the addendum moved it to Mar 30. Neither is Mar 20. A wrong date on a third party order is how dues end up prorated to the wrong day.');
    var payHold = V.decision('va-d-payhold',
      'The Mar 20 PMA order still shows Payment Hold on Mar 27, and closing is Mar 30. What do you do?',
      [
        { t: 'Get the $70.66 paid now and confirm the new delivery date with PMA, so the updated figures reach title before closing.', ok: true },
        { t: 'Nothing. PMA will send it when it is ready.', ok: false },
        { t: 'Cancel the order, since title already has the January certificate.', ok: false }
      ],
      'An order on hold is not being worked. In this file the fee was only paid on Mar 30 at 8:11 AM ($72.77 with the card surcharge), the delivery estimate moved to 04/02 and the update is dated 4/2/26, three days after closing.');

    var extendMail = V.inbox('va7_karen_extend', 'karen',
      '<p>Hi Shannon and ' + TC_FIRST + ',</p>' +
      '<p>The buyers, Jemal, Shannon and I all signed the <strong>addendum</strong> today. Closing moves from March 17 to <strong>March 30, 2026</strong>.</p>' + KAREN_SIG,
      { to: 'To: Shannon Paschall, ' + toMe(), attach: ['extend'] });
    var story = V.card('What happened', '',
      timeline([
        ['Mar 6', 'Send Archer Mortgage the ratified PICRA and the PAA-1 so the loan and appraisal run at $290,000.'],
        ['Mar 11', 'Buyers sign the <b>FHA Amendatory Clause</b> at $290,000 (loan 202602916, FHA case 544-4490289-703).'],
        ['Mar 17', 'The original settlement date passes without a closing.'],
        ['Mar 20', 'Shannon orders a <b>financial update</b> of the resale package from PMA (order PMA-A08954). Status: <b>Payment Hold</b>, balance due $70.66, estimated delivery 03/25.'],
        ['Mar 26', 'The seller signs the clause, and buyers, seller, Shannon and Karen sign the Real Estate Certification.'],
        ['Mar 27', '<b>Addendum</b> moves closing from March 17 to <b>March 30, 2026</b>. Buyers, Karen, Shannon and the seller all sign that day.']
      ]));
    var finForm = V.form('va-fin', 'Keep the dates straight', 'Use ¶6A, ¶8, the FHA Amendatory Clause and the addendum.', [
      { label: 'Buyers authorize the appraisal by', hint: '3 days after PICRA removal, ¶6A', kind: 'select', ans: '2026-03-09', show: 'Mon, Mar 9',
        options: [['2026-03-06', 'Fri, Mar 6'], ['2026-03-09', 'Mon, Mar 9'], ['2026-03-13', 'Fri, Mar 13'], ['2026-03-16', 'Mon, Mar 16']] },
      { label: 'Appraised value the FHA clause requires', kind: 'money', ans: 290000, ph: '$', show: '$290,000' },
      { label: 'Last day the automatic extension reaches', hint: '¶8', kind: 'select', ans: '2026-03-27', show: 'Fri, Mar 27',
        options: [['2026-03-20', 'Fri, Mar 20'], ['2026-03-24', 'Tue, Mar 24'], ['2026-03-27', 'Fri, Mar 27'], ['2026-03-31', 'Tue, Mar 31']] },
      { label: 'New settlement date', kind: 'date', ans: '2026-03-30', ph: 'mm/dd/yyyy', show: '03/30/2026' }
    ]);

    var main = V.deck(7, [
      { label: 'Lender Update', body: fhaMail, ok: () => V.readOk('va7_brad_fha'), err: 'Open Brad&rsquo;s email in Mail first.' },
      { label: 'Settlement Date', body: closingDec, ok: () => V.decOk('va-d-closing'), err: 'Answer the decision point first.' },
      { label: 'HOA Update', body: pmaMail + V.when('va7pma', () => V.readOk('va7_shannon_pma'), pmaDate + payHold),
        ok: () => V.decOk('va-d-pmadate') && V.decOk('va-d-payhold'),
        err: () => V.readOk('va7_shannon_pma') ? 'Answer both decision points about the PMA order.' : 'Open Shannon&rsquo;s email in Mail first.' },
      { label: 'Extension', body: extendMail + V.when('va7ext', () => V.readOk('va7_karen_extend'), story + finForm),
        ok: () => V.formOk('va-fin'), check: () => { if (V.readOk('va7_karen_extend')) V.caNewCheck('va-fin'); },
        err: () => V.readOk('va7_karen_extend') ? 'Some dates are off. Check ¶6A, ¶8 and the addendum.' : 'Open Karen&rsquo;s email in Mail first.' }
    ], 'Continue to Step 8: Closing');

    return V.step(7, STEP_TITLES[7], 'Fri, Mar 6 – Fri, Mar 27, 2026',
      'A higher price means the lender, the appraisal and the FHA paperwork all have to catch up, and the Mar 17 settlement date starts to look tight.',
      main, V.side([['Lender', 'Archer Mortgage'], ['Loan officer', 'Brad Watts'], ['PICRA removed', 'Fri, Mar 6'], ['Settlement', 'Tue, Mar 17']],
        V.sideDocs(7, ['paa1u', 'paa1', 'picraok', 'fha', 'hoaupdate', 'hoapaid', 'hoaupd', 'extend', 'contract']), V.sideContacts(7)), true,
      { text: 'Settlement date in the contract (¶8).', days: 'Tue, Mar 17' });
  }

  function caNewStep7() {
    var walkMail = V.inbox('va8_karen_walk', 'karen',
      '<p>Hi Shannon and ' + TC_FIRST + ',</p>' +
      '<p>Sergio and Jasmin did the walk through and signed the report at <strong>11:22 AM</strong>. Copy attached.</p>' + KAREN_SIG,
      { to: 'To: Shannon Paschall, ' + toMe(), attach: ['walk'] });
    var walkBanner = '<div class="wf-signed-banner" style="margin-top:14px">&#10003; Walk through signed by both buyers at 11:22 AM: stove, refrigerator, plumbing and water heater checked; property in substantially the same condition, no repairs necessary.</div>';

    var altaMail = V.inbox('va8_joel_alta', 'joel',
      '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p>Attached is the <strong>ALTA settlement statement</strong> for today&rsquo;s settlement of 4232 Maplehurst Road, RW Towne Title file 22026-67041. Please review it before anyone signs.</p>' + JOEL_SIG,
      { to: 'To: ' + toMe() + ' &middot; CC: Shannon Paschall', attach: ['alta'] });
    var altaForm = V.form('va-alta', 'Audit the ALTA settlement statement', 'Find each figure on the statement and confirm it matches what you papered.', [
      { label: 'Sale price', kind: 'money', ans: 290000, ph: '$', show: '$290,000.00' },
      { label: 'Seller credit to the buyers', kind: 'money', ans: 5000, ph: '$', show: '$5,000.00' },
      { label: 'Deposit credited to the buyers', kind: 'money', ans: 500, ph: '$', show: '$500.00' },
      { label: 'Compensation to AtCoastal Realty', kind: 'money', ans: 5800, ph: '$', show: '$5,800.00' },
      { label: 'Seller paid compensation to BHHS RW Towne', hint: 'Commission section', kind: 'money', ans: 7250, ph: '$', show: '$7,250.00' },
      { label: 'Who funded the $17,500 down payment credit', kind: 'text', ans: ['fhlbank', 'fhlb', 'atlanta'], ph: 'Name on the ALTA', show: 'FHLBank Atlanta, $17,500.00' },
      { label: "Seller's net proceeds", hint: 'Balance Due TO', kind: 'money', ans: 171729.53, ph: '$', show: '$171,729.53' },
      { label: "Buyers' cash due at closing", hint: 'Balance Due FROM', kind: 'money', ans: 500, ph: '$', show: '$500.00' }
    ]);
    var duesDec = V.decision('va-d-hoadues',
      'The ALTA charges HOA dues at $53.80 a month, but the contract says $50.00. Do you ask title to change it?',
      [
        { t: 'No. The resale certificate shows the current assessment is $53.80. The contract figure was out of date.', ok: true },
        { t: 'Yes. The contract controls every number on the statement.', ok: false },
        { t: 'Yes, and ask the seller to refund the difference.', ok: false }
      ],
      'Title charges what the association actually bills. $53.80 matches Appendix 4 of the certificate and the March dues line, which is why you flagged the difference back in Step 4.');

    var cdaMail = V.inbox('va8_diana_cda', 'diana',
      '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p>Jon McAchran, our principal broker, signed the <strong>commission disbursement authorization</strong> for 4232 Maplehurst Road today. Please match it to the ALTA before we file it.</p>' + DIANA_SIG,
      { attach: ['cda', 'alta'] });
    var cdaForm = V.form('va-cda', 'Match the CDA to the ALTA', "AtCoastal Realty's commission disbursement authorization, signed Apr 1 by principal broker Jon McAchran.", [
      { label: 'Listing commission', kind: 'money', ans: 5800, ph: '$', show: '$5,800.00' },
      { label: 'Commission as a % of $290,000', kind: 'money', ans: 2, ph: '%', show: '2%' },
      { label: 'Transaction fee charged to the seller', kind: 'money', ans: 595, ph: '$', show: '$595.00 (LA Admin Fee on the ALTA)' },
      { label: 'Net pay due to the agent', kind: 'money', ans: 6261.63, ph: '$', show: '$6,261.63 to Shannon Paschall, Inc.' }
    ]);

    var closeTask = V.mailTask('close', 'Send Shannon the wrap up',
      'Confirm the settlement and the CDA amounts and close the file. Copy Diana.', 'va8_sent_close');
    V.compose({
      key: 'close', scenario: 'tc-va-post-closing', prompt: 'Post closing confirmation email, 4232 Maplehurst Road VA (settled 03/30/2026)',
      to: 'Shannon Paschall <shannon@shannonsellsva.com>', cc: 'Diana Martinez <diana@shannonsellsva.com>',
      subj: 'Closed: 4232 Maplehurst Road (03/30/2026)', attach: ['alta', 'cda'],
      inst: 'Confirm settlement on 03/30/2026 at $290,000, the CDA amounts, and that the full file is archived.',
      rules: {
        need: [['shannon', 'to', 'The wrap up goes to Shannon.'], ['diana', 'any', 'Copy Diana, who handles the CDA.']],
        never: [['karen', 'The CDA is internal to AtCoastal Realty. Keep the buyer side off this email.'], ['buyers', 'The CDA is internal to AtCoastal Realty. Keep the buyer side off this email.']]
      },
      ans: "Hi Shannon,\n\n4232 Maplehurst Road settled on Monday, March 30, 2026 at RW Towne Title (file 22026-67041) for $290,000, with a $5,000 seller credit.\n\nI matched the CDA Jon signed on April 1 to the ALTA:\n• Listing commission: $5,800 (2% of $290,000)\n• Transaction fee charged to the seller: $595 (LA Admin Fee on the ALTA)\n• Net pay due to Shannon Paschall, Inc.: $6,261.63\n\nThe ALTA and the CDA are attached, and the full file is archived.\n\nBest,\n" + TC_SIGN
    });
    var closeReply = V.inbox('va8_shannon_close', 'shannon',
      '<p>Thank you, ' + TC_FIRST + '. You kept this file on track from ratification to settlement.</p>' + SHANNON_SIG,
      { to: 'To: ' + toMe() + ' &middot; CC: Diana Martinez' });

    var evalBox = V.card('Workflow Validation: 4232 Maplehurst Road', 'Listing side, from ratification to settlement.',
      '<div style="margin-bottom:14px;font-size:13.5px;color:var(--v-ink);line-height:1.6;">You took 4232 Maplehurst Road from ratification on Feb 22 to settlement on Mar 30: deadlines, a deposit change, the HOA certificate, an as is counter, a closing date extension and the final numbers.' +
        '<ul style="margin:8px 0 14px;padding-left:22px;">' +
          '<li>Built the file sheet from the signed contract and confirmed both borrowers with the lender</li>' +
          '<li>Calendared every deadline from the 02/22/2026 ratification</li>' +
          '<li>Sent the seller a plain language summary</li>' +
          '<li>Distributed the contract to the right parties only</li>' +
          '<li>Papered the change to a personal check and logged the $500 deposit</li>' +
          '<li>Checked the HOA certificate, the cancellation window and Appendix 15</li>' +
          '<li>Reviewed the reports and the buyers&rsquo; PICRA</li>' +
          '<li>Kept the negotiation alive, held the unsigned PAA-1 and logged $290,000 with a $5,000 credit</li>' +
          '<li>Handled the appraisal, the FHA clause, the PMA date and the move to Mar 30</li>' +
          '<li>Audited the ALTA before signing</li>' +
          '<li>Matched the CDA and archived the file</li>' +
        '</ul></div>' + V.evalNode());

    var main = V.deck(8, [
      { label: 'Walk Through', body: walkMail + V.when('va8walk', () => V.readOk('va8_karen_walk'), walkBanner),
        ok: () => V.readOk('va8_karen_walk'), err: 'Open Karen&rsquo;s email in Mail first.' },
      { label: 'ALTA Audit', body: altaMail + V.when('va8alta', () => V.readOk('va8_joel_alta'), altaForm),
        ok: () => V.formOk('va-alta'), check: () => { if (V.readOk('va8_joel_alta')) V.caNewCheck('va-alta'); },
        err: () => V.readOk('va8_joel_alta') ? 'Some figures do not match the ALTA.' : 'Open Joel&rsquo;s email in Mail first.' },
      { label: 'HOA Dues', body: duesDec, ok: () => V.decOk('va-d-hoadues'), err: 'Answer the decision point first.' },
      { label: 'Commission', body: cdaMail + V.when('va8cda', () => V.readOk('va8_diana_cda'), cdaForm),
        ok: () => V.formOk('va-cda'), check: () => { if (V.readOk('va8_diana_cda')) V.caNewCheck('va-cda'); },
        err: () => V.readOk('va8_diana_cda') ? 'Some figures do not match the CDA and the ALTA.' : 'Open Diana&rsquo;s email in Mail first.' },
      { label: 'Wrap-up', body: closeTask + closeReply +
          V.banner('va8done', () => V.replyOk('close', 'va8_shannon_close'), '<strong>Transaction complete:</strong> settled and archived.') +
          V.when('va8eval', () => V.replyOk('close', 'va8_shannon_close'), '<div style="margin-top:18px;">' + evalBox + '</div>' +
          '<div class="tc-finish-bar">' +
            '<div class="tc-finish-text"><strong>Full transaction workflow complete.</strong><span>Go back to the case list to pick another case, or run this one again from the start.</span></div>' +
            '<div class="tc-finish-actions">' +
              '<button type="button" class="tc-finish-btn ghost" onclick="wfRestartCase()">&#8635; Restart case</button>' +
              '<button type="button" class="tc-finish-btn primary" onclick="wfReset()">Exit simulator &rarr;</button>' +
            '</div>' +
          '</div>'),
        ok: () => V.replyOk('close', 'va8_shannon_close'), err: V.replyErr('Shannon') }
    ], null);

    return V.step(8, STEP_TITLES[8], 'Mon, Mar 30 – Wed, Apr 1, 2026',
      'Walk through signed at 11:22 AM and settlement at <strong>RW Towne Title LLC</strong> (file 22026-67041, escrow officer Joel C. Gueli). Before anyone signs, check the numbers against the file. Then tie the brokerage paperwork to the settlement statement and close the file.',
      main, V.side([['Settled', 'Mon, Mar 30'], ['Loan', '$283,970 FHA'], ['VHDA payoffs', '$97,149.98'], ['Home warranty', '$700, buyer'], ['WDI invoice', '$90, buyer'], ['Broker', 'Jon McAchran']],
        V.sideDocs(8, ['walk', 'alta', 'cda', 'paa1', 'hoa']), V.sideContacts(8)), true);
  }

  return [caNewStep4, caNewStep5, caNewStep6, caNewStep7];
}

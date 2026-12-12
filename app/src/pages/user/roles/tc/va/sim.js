/* The simulated content of the Virginia case (assets/js/tc-va-case.js), verbatim:
   the emails, compose tasks and decisions that fill the gaps the real file
   leaves, and the email registry (TC_EMAILS), built fresh at each install
   (em() fills each email in, as the plain file did when install() ran). */
/* eslint-disable no-var */
import { TC_NAME, TC_FIRST, TC_SIGN, SHANNON_SIG, KAREN_SIG, BRAD_SIG, JOEL_SIG, DIANA_SIG, JEMAL_SIG, MEGAN_SIG, LAUREN_SIG, PMA_SIG, ELIM_SIG, toMe, em } from './data.js';

var VA_SIM_EMAILS = [
  /* ── Phase 2 · Seller & parties ── */
  { id: 'va2_joel_open', step: 2, from: 'joel',
    subject: 'File opened: 4232 Maplehurst Road (22026-67041)', snip: 'We opened settlement file 22026-67041 and ordered title. A few items from the seller side.', time: 'Feb 23 · 1:05 PM',
    html: '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p>Thank you for the ratified contract. RW Towne Title opened settlement file <strong>22026-67041</strong> for 4232 Maplehurst Road and ordered the title search today. Settlement is set for <strong>Tue, Mar 17</strong> per ¶8.</p>' +
      '<p>From the seller side I need:</p>' +
      '<ul>' +
        '<li>Jemal&rsquo;s <strong>seller information sheet</strong> (forwarding address and how he wants his proceeds). He can call our office for anything sensitive. Please do not send ID numbers by email.</li>' +
        '<li>His <strong>VHDA</strong> loan number(s) and a signed payoff authorization, so we can order the payoff</li>' +
        '<li>The resale certificate, once PMA sends it</li>' +
      '</ul>' +
      '<p>The $500 deposit stays with BHHS RW Towne Realty as escrow agent until settlement, when it is credited to the buyers.</p>' + JOEL_SIG,
    opts: { to: 'To: ' + toMe() + ' &middot; CC: Shannon Paschall', attach: ['contract'] } },
  { id: 'va2_sent_jemal_info', step: 2, from: 'tc', folder: 'sent', composeKey: 'va-joel-seller',
    subject: 'What the settlement agent needs from you: 4232 Maplehurst Road', snip: '', time: 'Feb 23 · 1:40 PM' },
  { id: 'va2_jemal_info', step: 2, from: 'jemal', arrival: 'reply', afterKey: 'va-joel-seller',
    subject: 'Re: What the settlement agent needs from you: 4232 Maplehurst Road', snip: 'I will call Joel tomorrow with my VHDA information.', time: 'Feb 23 · 4:15 PM',
    html: '<p>Thanks for laying it out. I will call Joel tomorrow morning with my VHDA loan information and sign the payoff authorization he sends. I did not want to put that in an email anyway.</p>' + JEMAL_SIG,
    opts: { to: 'To: ' + toMe() + ' &middot; CC: Joel C. Gueli, Shannon Paschall' } },
  { id: 'va2_brad_app', step: 2, from: 'brad',
    subject: 'Re: Ratified contract: 4232 Maplehurst Road', snip: 'Application appointment is set for Thursday with both Jasmin and Sergio.', time: 'Feb 24 · 10:20 AM',
    html: '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p>Got the ratified contract, thank you. The buyers&rsquo; full loan application is set for <strong>Thursday, Feb 26</strong>, inside the 7 days in ¶6A. <strong>Both Jasmin Malonzo and Sergio P Malonzo Jr.</strong> will be on the application; the pre approval letter only showed Jasmin because she started the file.</p>' +
      '<p>I will hold the appraisal order until the inspection contingency is resolved, as the buyers asked. My processor, <strong>Lauren Pike</strong>, will send status updates from here.</p>' + BRAD_SIG,
    opts: { to: 'To: ' + toMe() + ' &middot; CC: Karen Archbell, Shannon Paschall' } },

  /* ── Phase 4 · HOA & disclosures ── */
  { id: 'va4_pma_delivery', step: 4, from: 'pma',
    subject: 'Resale certificate delivered: PMA-A08775, 4232 Maplehurst Road', snip: 'Per the CIC-1, the certificate was emailed today to the buyers, Karen Archbell and RW Towne Title.', time: 'Feb 23 · 3:45 PM',
    html: '<p>Hello,</p>' +
      '<p>As instructed on the CIC-1, the resale certificate for <strong>4232 Maplehurst Road</strong> (Timberlake Community Association, order <strong>PMA-A08775</strong>, prepared 01/20/2026) was emailed today to:</p>' +
      '<ul><li>Sergio P Malonzo Jr. and Jasmin Malonzo</li><li>Karen Archbell, BHHS RW Towne Realty</li><li>Joel Gueli, RW Towne Title LLC</li></ul>' +
      '<p>The current assessment is $53.80 a month, due the 1st. For a financial update closer to settlement, place an update order through our portal at least 10 business days ahead.</p>' + PMA_SIG,
    opts: { to: 'To: ' + toMe() + ', Shannon Paschall', attach: ['hoa'] } },

  /* ── Phase 5 · Inspections ── */
  { id: 'va5_elim_schedule', step: 5, from: 'elim',
    subject: 'WDI and moisture inspection: 4232 Maplehurst Road', snip: 'The buyers ordered a WDI and moisture inspection. Can we get in Tuesday at 10:00 AM?', time: 'Feb 23 · 9:10 AM',
    html: '<p>Good morning,</p>' +
      '<p>The buyers&rsquo; agent, Karen Archbell, ordered a <strong>WDI (NPMA-33) and moisture inspection</strong> for 4232 Maplehurst Road. Eric Trotter can be there <strong>Tuesday, Feb 24 at 10:00 AM</strong>. It takes about an hour.</p>' +
      '<p>Please confirm access and let us know of any pets or alarm. We need every room, the utility room and the exterior.</p>' + ELIM_SIG,
    opts: { to: 'To: ' + toMe() + ' &middot; CC: Karen Archbell' } },
  { id: 'va5_sent_elim_access', step: 5, from: 'tc', folder: 'sent', composeKey: 'va-elim-access',
    subject: 'Re: WDI and moisture inspection: 4232 Maplehurst Road', snip: '', time: 'Feb 23 · 9:30 AM' },
  { id: 'va5_elim_confirm', step: 5, from: 'elim', arrival: 'reply', afterKey: 'va-elim-access',
    subject: 'Re: WDI and moisture inspection: 4232 Maplehurst Road', snip: 'Confirmed for Tuesday at 10:00 AM. Reports go to Karen the same day.', time: 'Feb 23 · 10:05 AM',
    html: '<p>Thank you. Confirmed for <strong>Tuesday, Feb 24 at 10:00 AM</strong> through Shannon&rsquo;s showing system. Eric will send the WDI and moisture reports and the invoice to Karen the same day, with a copy to you.</p>' + ELIM_SIG,
    opts: { to: 'To: ' + toMe() + ' &middot; CC: Shannon Paschall, Karen Archbell' } },
  { id: 'va5_elim_reports', step: 5, from: 'elim',
    subject: 'Reports: 4232 Maplehurst Road (WDI and moisture)', snip: 'No visible wood destroying insects. Moisture: N/A, slab. Invoice $90.00.', time: 'Feb 24 · 4:15 PM',
    html: '<p>Hello,</p>' +
      '<p>Attached are today&rsquo;s reports for 4232 Maplehurst Road, inspected by Eric Trotter:</p>' +
      '<ul>' +
        '<li><strong>WDI (NPMA-33):</strong> no visible evidence of wood destroying insects; no treatment recommended</li>' +
        '<li><strong>Moisture:</strong> marked <strong>N/A: foundation slab</strong></li>' +
        '<li><strong>Invoice:</strong> $90.00 for both, ordered by the buyers&rsquo; side</li>' +
      '</ul>' + ELIM_SIG,
    opts: { to: 'To: Karen Archbell &middot; CC: ' + toMe(), attach: ['wdi', 'moisture', 'invoice'] } },
  { id: 'va5_sent_picra_seller', step: 5, from: 'tc', folder: 'sent', composeKey: 'va-picra-seller',
    subject: "The buyers' repair request: 4232 Maplehurst Road", snip: '', time: 'Feb 25 · 5:30 PM' },
  { id: 'va5_jemal_picra', step: 5, from: 'jemal', arrival: 'reply', afterKey: 'va-picra-seller',
    subject: "Re: The buyers' repair request: 4232 Maplehurst Road", snip: 'Got it. I will read the reports tonight and talk to Shannon.', time: 'Feb 25 · 8:10 PM',
    html: '<p>Got it, thank you. Fifteen items is more than I expected. I will read the reports tonight and talk to Shannon before Monday.</p>' + JEMAL_SIG,
    opts: { to: 'To: ' + toMe() + ' &middot; CC: Shannon Paschall' } },

  /* ── Phase 6 · Repairs ── */
  { id: 'va6_sent_lender_picra', step: 6, from: 'tc', folder: 'sent', composeKey: 'va-lender-picra',
    subject: 'Ratified PICRA and PAA-1: 4232 Maplehurst Road ($290,000)', snip: '', time: 'Mar 6 · 5:15 PM' },
  { id: 'va6_brad_picra', step: 6, from: 'brad', arrival: 'reply', afterKey: 'va-lender-picra',
    subject: 'Re: Ratified PICRA and PAA-1: 4232 Maplehurst Road ($290,000)', snip: 'Updating the loan to $290,000. New FHA Amendatory Clause coming.', time: 'Mar 6 · 6:00 PM',
    html: '<p>Thank you, this is exactly what underwriting needs. We are updating the file to <strong>$290,000</strong> with the <strong>$5,000 seller credit</strong>, and I will send a new <strong>FHA Amendatory Clause</strong> at $290,000 for signatures. The appraisal goes out as soon as the buyers authorize it (by Monday, Mar 9).</p>' + BRAD_SIG,
    opts: { to: 'To: ' + toMe() + ' &middot; CC: Joel C. Gueli, Karen Archbell, Shannon Paschall' } },

  /* ── Phase 7 · Pre-closing ── */
  { id: 'va7_lauren_appraisal', step: 7, from: 'lauren',
    subject: 'Appraisal received: 4232 Maplehurst Road (loan 202602916)', snip: 'The appraisal supports the $290,000 price. No FHA required repairs.', time: 'Mar 13 · 2:40 PM',
    html: '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p>The FHA appraisal for 4232 Maplehurst Road (FHA case 544-4490289-703) came back today. It <strong>supports the $290,000 contract price</strong> and lists <strong>no FHA required repairs</strong>. The file is now in underwriting.</p>' + LAUREN_SIG,
    opts: { to: 'To: ' + toMe() + ', Karen Archbell &middot; CC: Brad Watts' } },
  { id: 'va7_brad_timing', step: 7, from: 'brad',
    subject: 'Settlement timing: 4232 Maplehurst Road', snip: 'Underwriting still has conditions. We will not be ready for Tuesday, Mar 17.', time: 'Mar 16 · 9:30 AM',
    html: '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p>Heads up: underwriting issued conditions on Friday and we are still clearing them. We will <strong>not</strong> have a clear to close for <strong>Tuesday, Mar 17</strong>. This is loan processing, so the ¶8 extension applies, but I would rather see a new date in writing than run against it.</p>' + BRAD_SIG,
    opts: { to: 'To: ' + toMe() + ', Karen Archbell &middot; CC: Joel C. Gueli, Shannon Paschall' } },
  { id: 'va7_joel_hoa', step: 7, from: 'joel',
    subject: 'HOA figures for settlement: 4232 Maplehurst Road', snip: 'The certificate is from January. Can the listing side order a financial update from PMA?', time: 'Mar 19 · 11:15 AM',
    html: '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p>The resale certificate we have was prepared on <strong>01/20/2026</strong>. To prorate dues and collect any balance at settlement I need current figures. Could the listing side order a <strong>financial update</strong> from PMA? Please give them the correct settlement date when you order.</p>' + JOEL_SIG,
    opts: { to: 'To: ' + toMe() + ' &middot; CC: Shannon Paschall', attach: ['hoa'] } },
  { id: 'va7_lauren_ctc', step: 7, from: 'lauren',
    subject: 'Final approval: 4232 Maplehurst Road (loan 202602916)', snip: 'Approved. We need the seller to sign the FHA Amendatory Clause and the Real Estate Certification.', time: 'Mar 25 · 10:00 AM',
    html: '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p>Good news: the loan has <strong>final approval</strong>. The Closing Disclosure went to the buyers electronically this morning and they acknowledged it.</p>' +
      '<p>Two items from the seller side before we can release a clear to close:</p>' +
      '<ul><li>The <strong>FHA Amendatory Clause</strong> at $290,000, signed by the seller (the buyers signed on Mar 11)</li><li>The <strong>Real Estate Certification</strong>, signed by buyers, seller and both agents</li></ul>' + LAUREN_SIG,
    opts: { to: 'To: ' + toMe() + ', Karen Archbell &middot; CC: Brad Watts', attach: ['fha'] } },
  { id: 'va7_sent_fha_jemal', step: 7, from: 'tc', folder: 'sent', composeKey: 'va-fha-jemal',
    subject: 'Two lender forms to sign: 4232 Maplehurst Road', snip: '', time: 'Mar 25 · 10:45 AM' },
  { id: 'va7_jemal_fha', step: 7, from: 'jemal', arrival: 'reply', afterKey: 'va-fha-jemal',
    subject: 'Re: Two lender forms to sign: 4232 Maplehurst Road', snip: 'Both are signed and back to Shannon.', time: 'Mar 26 · 3:20 PM',
    html: '<p>Signed both today, the FHA clause and the certification, and sent them back to Shannon. Let me know if anything else is missing.</p>' + JEMAL_SIG,
    opts: { to: 'To: ' + toMe() + ' &middot; CC: Shannon Paschall', attach: ['fha'] } },
  { id: 'va7_megan_schedule', step: 7, from: 'megan',
    subject: 'Settlement scheduled: 4232 Maplehurst Road, Mon Mar 30', snip: 'Buyers at 1:00 PM, seller at 2:30 PM. We need the signed extension today.', time: 'Mar 27 · 10:30 AM',
    html: '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p>Settlement for file 22026-67041 is scheduled at our office on <strong>Monday, Mar 30</strong>: buyers at <strong>1:00 PM</strong> (after their walk through), seller at <strong>2:30 PM</strong>.</p>' +
      '<ul><li>The VHDA payoff is ordered and good through Mar 31</li><li>We still need the HOA financial update from PMA</li><li>We need the <strong>signed addendum moving settlement to Mar 30</strong>. Today is the last day the ¶8 extension reaches.</li></ul>' + MEGAN_SIG,
    opts: { to: 'To: ' + toMe() + ', Karen Archbell &middot; CC: Joel C. Gueli' } },
  { id: 'va7_jemal_phish', step: 7, from: 'jemal',
    subject: 'FW: Proceeds wire form: 22026-67041', snip: 'Title wants my bank details today for the proceeds. Is this OK to send?', time: 'Mar 27 · 6:40 PM',
    html: '<p>Hi, I got this from the title company. Is it OK to send them my bank details? I want my money Monday.</p>' + JEMAL_SIG +
      '<div style="margin-top:14px;padding:14px 16px;border:1px solid #e2e8f0;border-left:4px solid #94a3b8;border-radius:8px;background:#f8fafc;font-size:13px;color:#334155;">' +
        '<div style="font-size:12px;color:#64748b;margin-bottom:8px;">---------- Forwarded message ----------<br>From: <strong>Joel Gueli</strong> &lt;joel.gueli@rwtownetitle-closing.com&gt;<br>Date: Fri, Mar 27, 2026 at 6:12 PM<br>Subject: Proceeds wire form: 22026-67041</div>' +
        '<p>Dear Seller,</p><p>Settlement for 4232 Maplehurst Road is Monday. To wire your proceeds that day, reply tonight with your bank name, routing number and account number. Files without wire details will be <strong>delayed</strong>.</p>' +
        '<p>I am out of the office until Monday, so please do not call. Just reply to this email.</p><p>Joel Gueli, RW Towne Title</p>' +
      '</div>',
    opts: { to: 'To: ' + toMe() + ' &middot; CC: Shannon Paschall' } },
  { id: 'va7_sent_wire', step: 7, from: 'tc', folder: 'sent', composeKey: 'va-wire-jemal',
    subject: 'Do not send your bank details: 4232 Maplehurst Road', snip: '', time: 'Mar 27 · 7:00 PM' },
  { id: 'va7_joel_wire', step: 7, from: 'joel', arrival: 'reply', afterKey: 'va-wire-jemal',
    subject: 'Re: Do not send your bank details: 4232 Maplehurst Road', snip: 'That email is not from us. I will take Jemal’s instructions by phone.', time: 'Mar 27 · 7:35 PM',
    html: '<p>Thank you for catching this. That email did <strong>not</strong> come from RW Towne Title; our domain is rwtownetitle.com. Jemal, I will call you Monday morning at the number in our file to take your proceeds instructions by phone. We never change or collect wire instructions by email.</p>' + JOEL_SIG,
    opts: { to: 'To: ' + toMe() + ', Jemal O Tamem &middot; CC: Shannon Paschall' } },

  /* ── Phase 8 · Closing ── */
  { id: 'va8_brad_funded', step: 8, from: 'brad',
    subject: 'Funded: 4232 Maplehurst Road (loan 202602916)', snip: 'The loan funded and the wire went to RW Towne Title.', time: 'Mar 30 · 3:10 PM',
    html: '<p>The buyers signed and the loan <strong>funded</strong>. Our wire went to RW Towne Title this afternoon. Congratulations to everyone on getting this one across the line.</p>' + BRAD_SIG,
    opts: { to: 'To: ' + toMe() + ', Karen Archbell, Joel C. Gueli &middot; CC: Shannon Paschall' } },
  { id: 'va8_joel_recorded', step: 8, from: 'joel',
    subject: 'Recorded and disbursed: 4232 Maplehurst Road (22026-67041)', snip: 'The deed recorded today. VHDA payoffs, proceeds and commissions are disbursed.', time: 'Mar 31 · 2:00 PM',
    html: '<p>Hi ' + TC_FIRST + ',</p>' +
      '<p>The deed for 4232 Maplehurst Road <strong>recorded today</strong> in the Clerk&rsquo;s Office of the Circuit Court of the City of Virginia Beach. Disbursements went out per the ALTA dated 03/30/2026:</p>' +
      '<ul>' +
        '<li>VHDA payoffs: <strong>$97,149.98</strong></li>' +
        '<li>Seller proceeds: <strong>$171,729.53</strong>, wired per the instructions Jemal gave me by phone</li>' +
        '<li>AtCoastal Realty: $5,800.00 compensation and the $595.00 LA admin fee</li>' +
        '<li>BHHS RW Towne Realty: $7,250.00</li>' +
      '</ul>' +
      '<p>The HOA financial update from PMA has not arrived yet. If it changes anything, I will handle it with both sides.</p>' + JOEL_SIG,
    opts: { to: 'To: ' + toMe() + ', Karen Archbell &middot; CC: Shannon Paschall', attach: ['alta'] } },
  { id: 'va8_sent_jemal_wrap', step: 8, from: 'tc', folder: 'sent', composeKey: 'va-jemal-wrap',
    subject: 'Closed: 4232 Maplehurst Road, your final numbers', snip: '', time: 'Mar 31 · 4:00 PM' },
  { id: 'va8_jemal_wrap', step: 8, from: 'jemal', arrival: 'reply', afterKey: 'va-jemal-wrap',
    subject: 'Re: Closed: 4232 Maplehurst Road, your final numbers', snip: 'The money is in my account. Thank you for catching that fake email.', time: 'Mar 31 · 6:20 PM',
    html: '<p>The proceeds are in my account. Thank you for walking me through every step, and for catching that fake title email. I would have sent my bank details.</p>' + JEMAL_SIG,
    opts: { to: 'To: ' + toMe() + ' &middot; CC: Shannon Paschall' } },
  { id: 'va8_pma_update', step: 8, from: 'pma',
    subject: 'Financial update: PMA-A08954, 4232 Maplehurst Road', snip: 'Your financial update order is complete. The update is attached.', time: 'Apr 2 · 9:30 AM',
    html: '<p>Hello,</p>' +
      '<p>Financial update order <strong>PMA-A08954</strong> for 4232 Maplehurst Road (Timberlake Community Association) is complete. The update, prepared 04/02/2026, is attached. Payment for the order was received on 03/30/2026.</p>' + PMA_SIG,
    opts: { to: 'To: Shannon Paschall &middot; CC: ' + toMe(), attach: ['hoaupd', 'hoapaid'] } },
  { id: 'va8_sent_hoa_forward', step: 8, from: 'tc', folder: 'sent', composeKey: 'va-hoa-forward',
    subject: 'HOA financial update received after settlement: 4232 Maplehurst Road', snip: '', time: 'Apr 2 · 10:00 AM' },
  { id: 'va8_joel_update', step: 8, from: 'joel', arrival: 'reply', afterKey: 'va-hoa-forward',
    subject: 'Re: HOA financial update received after settlement: 4232 Maplehurst Road', snip: 'Thank you. I will compare it with the dues we collected and close our file.', time: 'Apr 2 · 11:00 AM',
    html: '<p>Thank you. I will compare the update with the dues and balance we collected on the ALTA. If anything differs I will settle it with PMA and both sides, and then close file 22026-67041.</p>' + JOEL_SIG,
    opts: { to: 'To: ' + toMe() + ' &middot; CC: Shannon Paschall, Diana Martinez' } }
];
function vaSimMail(id) {
  for (var i = 0; i < VA_SIM_EMAILS.length; i++) if (VA_SIM_EMAILS[i].id === id) return VA_SIM_EMAILS[i];
  return null;
}

var VA_SIM_COMPOSE = [
  { kind: 'compose', step: 2, key: 'va-joel-seller', replyId: 'va2_jemal_info',
    task: { title: 'Tell Jemal what title needs', sub: 'Ask the seller for what Joel listed. Copy Joel and Shannon. Nothing sensitive by email.', sentId: 'va2_sent_jemal_info' },
    compose: {
      key: 'va-joel-seller', scenario: 'tc-va-title-seller-items', prompt: 'Ask the seller for the settlement agent items (seller sheet, VHDA payoff), 4232 Maplehurst Road VA',
      to: 'Jemal O Tamem <ojemal69@yahoo.com>', cc: 'Joel C. Gueli <joel.gueli@rwtownetitle.com>, Shannon Paschall <shannon@shannonsellsva.com>',
      subj: 'What the settlement agent needs from you: 4232 Maplehurst Road',
      inst: 'Introduce Joel Gueli at RW Towne Title, then ask for the seller information sheet and the VHDA loan number(s) with a payoff authorization. Tell him to give anything sensitive to Joel by phone, never by email.',
      rules: {
        need: [['jemal', 'to', 'These items come from the seller: Jemal goes in To.'], ['joel', 'any', 'Copy Joel: he is the one collecting them.'], ['shannon', 'any', 'Copy Shannon.']],
        never: [['karen', 'The seller&rsquo;s loan and proceeds are private. Keep the buyers&rsquo; agent off this email.'], ['brad', 'The buyers&rsquo; lender has no role in the seller&rsquo;s payoff.']],
        subj: ['maplehurst', '4232', 'settlement', 'title']
      },
      ans: "Hi Jemal,\n\nJoel Gueli at RW Towne Title is our settlement agent (file 22026-67041). He has ordered title and will handle your payoff and proceeds at settlement on Tuesday, March 17. He needs two things from you:\n\n1. The seller information sheet (forwarding address and how you want your proceeds)\n2. Your VHDA loan number(s) and the payoff authorization he will send you to sign\n\nPlease give anything sensitive, like ID numbers or bank details, to Joel by phone, never by email. I have copied Joel and Shannon.\n\nBest,\n" + TC_SIGN
    } },

  { kind: 'replyPick', step: 5, key: 'va-elim-access', replyId: 'va5_elim_confirm',
    task: { title: 'Answer Eliminator', sentId: 'va5_sent_elim_access' },
    compose: {
      key: 'va-elim-access', scenario: 'tc-va-wdi-access', prompt: 'Confirm access for the buyers WDI and moisture inspection, 4232 Maplehurst Road VA',
      to: 'Eliminator Scheduling <schedule@eliminatorpest.example>', cc: 'Shannon Paschall <shannon@shannonsellsva.com>, Karen Archbell <karen@karenarchbell.com>',
      subj: 'Re: WDI and moisture inspection: 4232 Maplehurst Road',
      inst: 'Access on this listing runs through Shannon. Choose the reply that confirms the appointment without giving away access, then complete it.',
      rules: {
        need: [['elim', 'to', 'You are answering Eliminator.'], ['shannon', 'any', 'Copy Shannon: access runs through her.'], ['karen', 'any', 'Copy Karen: her buyers ordered it.']],
        subj: ['maplehurst', '4232', 'wdi', 'inspection']
      },
      choices: [
        { ok: true, label: 'Confirm through Shannon',
          preview: 'Book it through the showing system and tell the seller.',
          body: "Hello,\n\n[Day and time] works. Access is through Shannon Paschall's showing system and lockbox, so please book it there; I have copied Shannon. I will let the seller know. No pets or alarm. Please send the reports and invoice to Karen Archbell, with a copy to me, so they reach the settlement agent before the March 1 deadline.\n\nThanks,\n" + TC_SIGN },
        { ok: false, label: 'Email the lockbox code',
          preview: 'Fastest: send the code so Eric can let himself in.',
          fb: 'Never send a lockbox code by email. Access on this listing goes through Shannon&rsquo;s showing system, which logs who enters the home.',
          body: "Hello,\n\nTuesday works. The lockbox code is 1234, Eric can let himself in.\n\nThanks,\n" + TC_SIGN },
        { ok: false, label: 'Ask the seller to let him in',
          preview: 'Have Jemal meet Eric at the house.',
          fb: 'The buyers&rsquo; inspectors should not deal with the seller directly, and the seller does not need to be there. Use the listing agent&rsquo;s access process.',
          body: "Hello,\n\nPlease call the seller, Jemal, and he will meet Eric at the house.\n\nThanks,\n" + TC_SIGN },
        { ok: false, label: 'Push it to next week',
          preview: 'The seller is busy; try after March 1.',
          fb: 'The buyers have 7 days from ratification (until Mar 1) to get these reports under ¶13B. Blocking access would put the seller in the way of the contract.',
          body: "Hello,\n\nThis week is busy. Can we do it after March 1?\n\nThanks,\n" + TC_SIGN }
      ],
      ans: "Hello,\n\nTuesday, February 24 at 10:00 AM works. Access is through Shannon Paschall's showing system and lockbox, so please book it there; I have copied Shannon. I will let the seller know. No pets or alarm. Please send the reports and invoice to Karen Archbell, with a copy to me, so they reach the settlement agent before the March 1 deadline.\n\nThanks,\n" + TC_SIGN
    } },

  { kind: 'compose', step: 5, key: 'va-picra-seller', replyId: 'va5_jemal_picra',
    task: { title: 'Send Jemal the repair request', sub: 'Share the PICRA and the reports, explain the timeline and leave the decision to Jemal and Shannon. Copy Shannon.', sentId: 'va5_sent_picra_seller' },
    compose: {
      key: 'va-picra-seller', scenario: 'tc-va-picra-seller', prompt: 'Send the seller the buyers PICRA and explain the negotiation timeline, 4232 Maplehurst Road VA',
      to: 'Jemal O Tamem <ojemal69@yahoo.com>', cc: 'Shannon Paschall <shannon@shannonsellsva.com>',
      subj: "The buyers' repair request: 4232 Maplehurst Road", attach: ['picra', 'inspection', 'wdi', 'moisture'],
      inst: 'Say what arrived (15 items, delivered Feb 25 with the reports), that it is a request and not an obligation, that the negotiation period runs through Monday, Mar 2, and that Shannon will review his options with him. Do not tell him what to agree to.',
      rules: {
        need: [['jemal', 'to', 'This goes to the seller.'], ['shannon', 'any', 'Copy Shannon: the negotiation is hers to advise on.']],
        never: [['karen', 'Your client email stays on your side. Keep the buyers&rsquo; agent off it.']],
        subj: ['maplehurst', '4232', 'repair', 'picra']
      },
      ans: "Hi Jemal,\n\nThe buyers' agent delivered their repair request (PICRA) today, Wednesday, February 25, with a complete copy of the inspection reports. Both are attached.\n\n• It lists 15 items (roofing, plumbing, electrical and HVAC), each to be done by a licensed contractor\n• It is a request, not an obligation. You can agree, counter or decline\n• The negotiation period runs through Monday, March 2. Anything agreed has to be signed by then or extended in writing\n• The WDI report found no wood destroying insects\n\nShannon will call you to go over your options before you decide.\n\nBest,\n" + TC_SIGN
    } },

  { kind: 'compose', step: 6, key: 'va-lender-picra', replyId: 'va6_brad_picra',
    task: { title: 'Update the lender', sub: 'The PICRA is ratified and the PAA-1 is fully signed. Send both to Brad and copy the settlement agent and both agents.', sentId: 'va6_sent_lender_picra' },
    compose: {
      key: 'va-lender-picra', scenario: 'tc-va-lender-picra', prompt: 'Send the ratified PICRA and fully signed PAA-1 to the lender and settlement agent, 4232 Maplehurst Road VA',
      to: 'Brad Watts <brad@archermortgagellc.com>', cc: 'Joel C. Gueli <joel.gueli@rwtownetitle.com>, Karen Archbell <karen@karenarchbell.com>, Shannon Paschall <shannon@shannonsellsva.com>',
      subj: 'Ratified PICRA and PAA-1: 4232 Maplehurst Road ($290,000)', attach: ['picraok', 'paa1'],
      inst: 'Give the new terms: price $290,000, $5,000 seller credit toward closing costs, prepaids and lender approved expenses, no repairs, appraisal at least $290,000, Removal Acceptance Date 03/06/2026, and the Mar 9 appraisal authorization date.',
      rules: {
        need: [['brad', 'to', 'The loan has to catch up: Brad goes in To.'], ['joel', 'any', 'Copy Joel: the settlement figures change too.'], ['karen', 'any', 'Copy Karen.'], ['shannon', 'any', 'Copy Shannon.']],
        never: [['jemal', 'The lender works through the agents and you. Keep the seller off this one.']],
        subj: ['maplehurst', '4232', 'picra', 'paa']
      },
      ans: "Hi Brad,\n\nNow that the buyers have signed, here are the ratified PICRA and the fully signed PAA-1 for 4232 Maplehurst Road:\n\n• Purchase price: $290,000\n• Seller credit: $5,000 toward closing costs, prepaids and lender approved expenses\n• No repairs: sold as is\n• Appraisal must come in at $290,000 or more\n• Removal Acceptance Date: 03/06/2026, so the buyers authorize the appraisal by Monday, March 9\n\nJoel, please update the settlement figures. Settlement is still on or before March 17.\n\nThanks,\n" + TC_SIGN
    } },

  { kind: 'compose', step: 7, key: 'va-fha-jemal', replyId: 'va7_jemal_fha',
    task: { title: 'Get the seller signatures', sub: 'The lender needs Jemal on two forms before clear to close. Copy Shannon.', sentId: 'va7_sent_fha_jemal' },
    compose: {
      key: 'va-fha-jemal', scenario: 'tc-va-fha-seller', prompt: 'Ask the seller to sign the FHA Amendatory Clause and Real Estate Certification, 4232 Maplehurst Road VA',
      to: 'Jemal O Tamem <ojemal69@yahoo.com>', cc: 'Shannon Paschall <shannon@shannonsellsva.com>',
      subj: 'Two lender forms to sign: 4232 Maplehurst Road', attach: ['fha'],
      inst: 'Explain in plain words what each form is, that the lender cannot clear the loan without them, and ask him to sign right away. Mention the new settlement date being papered for Mar 30.',
      rules: {
        need: [['jemal', 'to', 'The seller signs: Jemal goes in To.'], ['shannon', 'any', 'Copy Shannon.']],
        never: [['karen', 'Keep the buyer side off your client email.']],
        subj: ['maplehurst', '4232', 'fha', 'sign']
      },
      ans: "Hi Jemal,\n\nThe buyers' loan has final approval. Before the lender can clear it to close, they need your signature on two short forms:\n\n1. FHA Amendatory Clause: confirms the price is $290,000 and that the buyers are protected if the appraisal had come in lower. The buyers signed it on March 11.\n2. Real Estate Certification: buyers, seller and both agents confirm the contract terms are complete and true.\n\nPlease sign both today or tomorrow. Settlement is being moved to Monday, March 30 by addendum, and these signatures are the last lender item from our side.\n\nThank you,\n" + TC_SIGN
    } },

  { kind: 'compose', step: 7, key: 'va-wire-jemal', replyId: 'va7_joel_wire',
    task: { title: 'Stop Jemal', sub: 'Warn the seller right away and bring in the real settlement agent and Shannon.', sentId: 'va7_sent_wire' },
    compose: {
      key: 'va-wire-jemal', scenario: 'tc-va-wire-fraud', prompt: 'Warn the seller about a proceeds wire fraud email, 4232 Maplehurst Road VA',
      to: 'Jemal O Tamem <ojemal69@yahoo.com>', cc: 'Joel C. Gueli <joel.gueli@rwtownetitle.com>, Shannon Paschall <shannon@shannonsellsva.com>',
      subj: 'Do not send your bank details: 4232 Maplehurst Road',
      inst: 'Tell him not to reply or send anything, name the red flags, and tell him to give proceeds instructions to Joel by phone using the number he already has, not one from that email. Copy the real Joel.',
      rules: {
        need: [['jemal', 'to', 'Jemal is about to send his bank details: he goes in To.'], ['joel', 'any', 'The real settlement agent has to know: copy Joel at rwtownetitle.com.'], ['shannon', 'any', 'Copy Shannon.']],
        never: [['fake', 'Never write back to the fake address, not even to complain.'], ['karen', 'This is about the seller&rsquo;s money. Keep the buyer side off it.']],
        subj: ['maplehurst', '4232', 'bank', 'wire', 'fraud']
      },
      ans: "Jemal,\n\nPlease do NOT reply to that email or send any bank information. It is a fraud attempt:\n\n• It comes from rwtownetitle-closing.com, not RW Towne Title's real address (rwtownetitle.com)\n• It rushes you and tells you not to call\n• Settlement agents never collect wire instructions by email\n\nCall Joel Gueli at the RW Towne Title number you already have from Shannon or your settlement papers, not any number in that email, and give him your proceeds instructions by phone. I have copied the real Joel and Shannon.\n\n" + TC_SIGN
    } },

  { kind: 'compose', step: 8, key: 'va-jemal-wrap', replyId: 'va8_jemal_wrap',
    task: { title: 'Send Jemal his final numbers', sub: 'Congratulate him, walk through the ALTA and list what happens after settlement. Copy Shannon.', sentId: 'va8_sent_jemal_wrap' },
    compose: {
      key: 'va-jemal-wrap', scenario: 'tc-va-seller-wrapup', prompt: 'Send the seller the post-settlement wrap-up with final numbers, 4232 Maplehurst Road VA',
      to: 'Jemal O Tamem <ojemal69@yahoo.com>', cc: 'Shannon Paschall <shannon@shannonsellsva.com>',
      subj: 'Closed: 4232 Maplehurst Road, your final numbers', attach: ['alta'],
      inst: 'Confirm settlement on Mar 30 and recording, give the key ALTA lines and the net proceeds, and list the after-closing items: keep the ALTA for taxes, the 1099-S from the settlement agent, insurance, utilities and HOA autopay.',
      rules: {
        need: [['jemal', 'to', 'This goes to the seller.'], ['shannon', 'any', 'Copy Shannon.']],
        never: [['karen', 'The seller&rsquo;s numbers are private. Leave the buyer side off.'], ['brad', 'The buyers&rsquo; lender does not get the seller&rsquo;s numbers.']],
        subj: ['maplehurst', '4232', 'closed', 'final']
      },
      ans: "Hi Jemal,\n\nCongratulations: 4232 Maplehurst Road settled on Monday, March 30, 2026, and the deed recorded on March 31.\n\nYour ALTA settlement statement is attached. The main lines:\n• Sale price: $290,000.00\n• Seller credit to the buyers: $5,000.00\n• VHDA payoffs: $97,149.98\n• Compensation: AtCoastal Realty $5,800.00 and BHHS RW Towne Realty $7,250.00, plus the $595.00 LA admin fee\n• Your net proceeds: $171,729.53, wired per the instructions you gave Joel by phone\n\nAfter settlement:\n• Keep the ALTA with your tax records. RW Towne Title reports the sale to the IRS on Form 1099-S\n• Cancel your homeowner's insurance now that the deed has recorded, and close your utility accounts\n• Stop any automatic HOA payment to PMA. Their financial update is still on its way, and Joel will handle any difference\n\nThank you for trusting Shannon and our team.\n\nBest,\n" + TC_SIGN
    } },

  { kind: 'compose', step: 8, key: 'va-hoa-forward', replyId: 'va8_joel_update',
    task: { title: 'Send the update to title', sub: 'The PMA update arrived after settlement. Get it to the settlement agent. Copy Shannon and Diana.', sentId: 'va8_sent_hoa_forward' },
    compose: {
      key: 'va-hoa-forward', scenario: 'tc-va-hoa-update-postclose', prompt: 'Forward the post-settlement HOA financial update to the settlement agent, 4232 Maplehurst Road VA',
      to: 'Joel C. Gueli <joel.gueli@rwtownetitle.com>', cc: 'Shannon Paschall <shannon@shannonsellsva.com>, Diana Martinez <diana@shannonsellsva.com>',
      subj: 'HOA financial update received after settlement: 4232 Maplehurst Road', attach: ['hoaupd', 'hoapaid'],
      inst: 'Explain why it is late (order placed 03/20, on payment hold until the $72.77 was paid on 03/30, prepared 04/02), attach it and ask Joel to compare it with the dues and balance on the ALTA and handle any difference.',
      rules: {
        need: [['joel', 'to', 'The settlement agent reconciles HOA figures: Joel goes in To.'], ['shannon', 'any', 'Copy Shannon.'], ['diana', 'any', 'Copy Diana for the file.']],
        subj: ['maplehurst', '4232', 'hoa', 'update']
      },
      ans: "Hi Joel,\n\nPMA's financial update for 4232 Maplehurst Road (order PMA-A08954) arrived this morning. It is dated 04/02/2026: the order was placed on 03/20, sat on payment hold until the $72.77 was paid on 03/30, and was only prepared after settlement.\n\nBoth the update and the paid order are attached. Could you compare it with the HOA dues and any balance collected on the 03/30 ALTA and let us know if anything needs to be adjusted between the parties?\n\nThanks,\n" + TC_SIGN
    } }
];
/* builds the replyPick() argument for a 'replyPick' item */
function vaSimReplyPickArgs(key) {
  for (var i = 0; i < VA_SIM_COMPOSE.length; i++) {
    var c = VA_SIM_COMPOSE[i];
    if (c.key !== key) continue;
    var r = vaSimMail(c.replyId) || {};
    var o = {};
    Object.keys(c.compose).forEach(function (k) { o[k] = c.compose[k]; });
    o.title = c.task.title; o.sub = c.task.sub; o.sentId = c.task.sentId;
    o.replyId = c.replyId; o.replyFrom = r.from; o.replyBody = r.html; o.replyOpts = r.opts || {};
    return o;
  }
  return null;
}

var VA_SIM_DECISIONS = [
  { id: 'va-d-escrowagent', step: 1, mode: 'chat', who: 'shannon',
    q: '¶2 names BHHS RW Towne Realty as escrow agent, and the CIC-1 sends a copy to Joel Gueli at RW Towne Title. Are those the same thing?',
    choices: [
      { t: 'No. BHHS RW Towne Realty is the escrow agent that holds the $500 deposit. RW Towne Title LLC is the settlement agent that runs settlement, prepares the ALTA, records and disburses. The deposit is credited to the buyers at settlement.', ok: true },
      { t: 'Yes. They share a name, so they are one company and one role.', ok: false },
      { t: 'No, and the deposit has to move to the title company the day after ratification.', ok: false },
      { t: 'It does not matter who holds what until closing.', ok: false }
    ],
    fb: 'Two roles, two companies. The escrow agent keeps the deposit under the contract and Virginia escrow rules; the settlement agent closes the file. On the ALTA the $500 shows up as a credit to the buyers, and you will audit that line in Closing.' },

  { id: 'va-d-buyerdirect', step: 2, mode: 'decision',
    q: 'Jasmin Malonzo found your email on the contract and writes to you directly: can she come by this weekend to measure for curtains? What do you do?',
    choices: [
      { t: 'Thank her briefly and loop in Karen: requests from the buyers go through their agent, and Karen sets any visit up with Shannon.', ok: true },
      { t: 'Give her the lockbox details so she can go whenever is convenient.', ok: false },
      { t: 'Ignore the email. Buyers should not write to the listing side.', ok: false },
      { t: 'Call Jemal and have him let her in.', ok: false }
    ],
    fb: 'The buyers are represented, and ¶23 sends notices for them through the Selling Firm. Stay courteous, never give access yourself, and hand it to Karen so the visit is scheduled through Shannon.' },

  { id: 'va-d-emddeposit', step: 3, mode: 'decision',
    q: 'Karen asks if her office can hold the $500 check in the file until the inspection contingency is resolved, in case the buyers walk away. What is the answer?',
    choices: [
      { t: 'No. Under ¶5A the escrow agent deposits it within 5 business banking days after receipt, which is also what Virginia escrow rules expect of a broker.', ok: true },
      { t: 'Yes. Holding a deposit check is normal until contingencies clear.', ok: false },
      { t: 'Yes, as long as the seller agrees by phone.', ok: false },
      { t: 'No. It has to be deposited the same day it is received.', ok: false }
    ],
    fb: 'An undeposited check is not protection for anyone. ¶5A and the Virginia escrow rules call for deposit within 5 business banking days after receipt, so log the deposit date, not just the check date.' },

  { id: 'va-d-emdrelease', step: 3, mode: 'decision',
    q: 'Suppose the buyers terminated under the inspection contingency. Can BHHS RW Towne Realty release the $500 to them because Karen asks?',
    choices: [
      { t: 'Only with a written release signed by buyer and seller, a court order, or as Virginia law otherwise allows after notice to both parties. Never on one side’s request alone.', ok: true },
      { t: 'Yes. The buyers paid it, so their agent can ask for it back.', ok: false },
      { t: 'No. A deposit always goes to the seller when a contract ends.', ok: false },
      { t: 'Yes, if the listing agent does not object within 24 hours.', ok: false }
    ],
    fb: 'Deposit disputes are a common source of complaints. The safe default is a written release signed by both parties. Your job is to make sure the paperwork exists, not to decide who gets the money.' },

  { id: 'va-d-cic2date', step: 4, mode: 'decision',
    q: 'The buyers and Karen signed the CIC-2 on Mar 3, but it records receipt of the certificate on 02/23/2026. Karen asks whether the 3 day cancellation window started on Mar 3. What do you say?',
    choices: [
      { t: 'No. The clock runs from receipt, 02/23, so the window closed at 11:59 PM on Thu, Feb 26. The Mar 3 signature only acknowledges it.', ok: true },
      { t: 'Yes. Nothing counts until the buyers sign the CIC-2.', ok: false },
      { t: 'The window never started, because the certificate is from January.', ok: false },
      { t: 'It started on ratification, Feb 22.', ok: false }
    ],
    fb: 'The Virginia Property Owners&rsquo; Association Act ties the cancellation right to delivery of the certificate. PMA delivered it electronically on Feb 23, the date the CIC-2 records. A late signature on the receipt does not reopen the window.' },

  { id: 'va-d-poaa-end', step: 4, mode: 'decision',
    q: 'For your notes: if PMA had sent the certificate late, say on Mar 10 by email, how long would the buyers have to cancel?',
    choices: [
      { t: 'Three days after they received it (six days after the postmark if it had been mailed), and in any case the right ends at settlement.', ok: true },
      { t: 'Until settlement, no matter when it arrived.', ok: false },
      { t: 'Thirty days from receipt.', ok: false },
      { t: 'They would have no right to cancel once the contract is ratified.', ok: false }
    ],
    fb: 'That is why the delivery date matters to the listing side: a late certificate reopens a short cancellation right, and settlement ends it. Calendar the window the day the certificate goes out.' },

  { id: 'va-d-slab', step: 5, mode: 'decision',
    q: 'The Eliminator moisture report is marked "N/A: foundation slab." Jemal asks if that means something is wrong. What do you tell him?',
    choices: [
      { t: 'Nothing is wrong: the townhome sits on a slab, so there is no crawl space to test. Keep the report in the file; it still had to be delivered under ¶13B.', ok: true },
      { t: 'It means the inspection failed and must be redone before settlement.', ok: false },
      { t: 'It means moisture was found and the seller must treat it.', ok: false },
      { t: 'Remove it from the file, since it has no findings.', ok: false }
    ],
    fb: 'Read the code before you raise an alarm. A moisture inspection looks at crawl space framing; a slab has none. A clean WDI and an N/A moisture report mean no treatment is owed.' },

  { id: 'va-d-wdiinvoice', step: 5, mode: 'decision',
    q: 'Eliminator sent a $90.00 invoice for the WDI and moisture inspection. Who pays it?',
    choices: [
      { t: 'The buyers. ¶13B has them obtain the reports, and the $90 is charged to them on the ALTA.', ok: true },
      { t: 'The seller, because the inspection was done on his property.', ok: false },
      { t: 'AtCoastal Realty, as a listing expense.', ok: false },
      { t: 'Split 50/50 by custom.', ok: false }
    ],
    fb: 'Whoever the contract makes responsible for the report pays for it. You will see the $90 on the buyers&rsquo; side of the ALTA in Closing.' },

  { id: 'va-d-fhaconcession', step: 6, mode: 'decision',
    q: 'The counter raises the price to $290,000 and gives a $5,000 seller credit. Is the credit a problem on an FHA loan?',
    choices: [
      { t: 'No. FHA allows seller concessions up to 6% of the price ($17,400 here). $5,000 is within that, as long as it only pays closing costs, prepaids and lender approved expenses.', ok: true },
      { t: 'Yes. FHA does not allow any seller credit.', ok: false },
      { t: 'No, and any part the buyers do not use is paid to them in cash.', ok: false },
      { t: 'Yes, unless the seller pays the credit before settlement.', ok: false }
    ],
    fb: 'That is why the counter limits the credit to closing costs, prepaids and lender approved expenses. A credit can never be cash back to an FHA borrower, so Brad needs the exact wording.' },

  { id: 'va-d-cd', step: 7, mode: 'decision',
    q: 'The buyers received and acknowledged their Closing Disclosure electronically on Wed, Mar 25. Settlement is Mon, Mar 30. Is that enough time?',
    choices: [
      { t: 'Yes. Buyers must receive the CD at least 3 business days before settlement, and for this rule every day but Sunday and federal holidays counts: Thu 26, Fri 27, Sat 28. Monday works.', ok: true },
      { t: 'No. It has to be 7 calendar days.', ok: false },
      { t: 'No. Saturdays never count, so the earliest date is Tue, Mar 31.', ok: false },
      { t: 'The timing only matters for cash buyers.', ok: false }
    ],
    fb: 'The 3 business day waiting period is the lender&rsquo;s rule, but a TC who knows it can tell when a settlement date is realistic. A big change to the loan after the CD can restart the clock.' },

  { id: 'va-d-wire', step: 7, mode: 'decision',
    q: 'Jemal forwards an email from "Joel Gueli" at rwtownetitle-closing.com asking for his bank details tonight and saying not to call. Is it OK to send?',
    choices: [
      { t: 'No. Tell him not to reply or send anything, point out the lookalike domain and the pressure, and have him call Joel at the number he already has. Copy the real Joel.', ok: true },
      { t: 'Yes. The file number matches, so it is legitimate.', ok: false },
      { t: 'Reply to the sender and ask for proof they work at RW Towne Title.', ok: false },
      { t: 'Tell him to send it, but only the account number.', ok: false }
    ],
    fb: 'Real file details do not make an email real: fraudsters read the same emails you do. The red flags are the domain, the urgency and "do not call." Verify by phone with a number you already trust.' },

  { id: 'va-d-wetsettle', step: 8, mode: 'decision',
    q: 'Monday evening Jemal writes: "I signed at 2:30 and the money is not in my account yet. Is something wrong?" What do you tell him?',
    choices: [
      { t: 'Nothing is wrong. Under Virginia’s wet settlement rules Joel records the deed and disburses after settlement, generally within two business days. I will let you know as soon as he confirms.', ok: true },
      { t: 'Proceeds always arrive the same afternoon. Call your bank.', ok: false },
      { t: 'Ask the buyers’ lender to send the money directly.', ok: false },
      { t: 'Proceeds take 30 days in Virginia.', ok: false }
    ],
    fb: 'Set expectations with facts. Joel confirmed recording and disbursement on Mar 31: VHDA payoffs, the $171,729.53 to Jemal and both commissions.' },

  { id: 'va-d-postupdate', step: 8, mode: 'decision',
    q: 'PMA’s financial update arrives on Apr 2, three days after settlement. What do you do with it?',
    choices: [
      { t: 'Send it to Joel with Shannon and Diana copied, and ask him to compare it with the HOA dues and balance on the ALTA. The settlement agent handles any difference.', ok: true },
      { t: 'Nothing. The file is closed.', ok: false },
      { t: 'Send it to the buyers and ask them to pay any difference.', ok: false },
      { t: 'Ask PMA to change the date on it to before settlement.', ok: false }
    ],
    fb: 'An order on payment hold is how this happened: the $72.77 was only paid on Mar 30. Late paperwork still goes to the settlement agent so the books close clean, and the lesson goes in your notes for the next file.' }
];

/* TC_EMAILS: onReadRefresh is the case's caNewRefresh */
function makeEmails(onReadRefresh) {
var TC_EMAILS = [
  /* ── Step 1 · Ratified contract ── */
  em({ id: 'va1_shannon_contract', step: 1, from: 'shannon',
    subject: 'Ratified: 4232 Maplehurst Road', snip: 'We are ratified. The full package is attached. Please open the file.', time: 'Feb 22 · 6:00 PM' }),
  /* simulated: intake email to Shannon and her answer */
  em({ id: 'va1_sent_intake', step: 1, from: 'tc', folder: 'sent', composeKey: 'va-intake',
    subject: '4232 Maplehurst Road file: a few items I need', snip: '', time: 'Feb 22 · 7:30 PM' }),
  em({ id: 'va1_shannon_intake', step: 1, from: 'shannon', arrival: 'reply', afterKey: 'va-intake', onRead: onReadRefresh,
    subject: 'Re: 4232 Maplehurst Road file', snip: 'Here is everything. Jemal prefers email; the loan is with VHDA.', time: 'Feb 22 · 8:05 PM' }),

  /* ── Step 2 · Seller & parties ── */
  em({ id: 'va2_shannon_next', step: 2, from: 'shannon',
    subject: 'Next steps: 4232 Maplehurst Road', snip: 'Please send Jemal his summary today and get the contract to everyone who needs it.', time: 'Feb 23 · 8:30 AM' }),
  em({ id: 'va2_sent_seller', step: 2, from: 'tc', folder: 'sent', composeKey: 'seller',
    subject: 'You are under contract: 4232 Maplehurst Road', snip: '', time: 'Feb 23 · 9:15 AM' }),
  em({ id: 'va2_jemal_ok', step: 2, from: 'jemal', arrival: 'reply', afterKey: 'seller', onRead: onReadRefresh,
    subject: 'Re: You are under contract: 4232 Maplehurst Road', snip: 'Thank you. I will keep the home easy to access and the utilities on.', time: 'Feb 23 · 10:40 AM' }),
  em({ id: 'va2_sent_dist', step: 2, from: 'tc', folder: 'sent', composeKey: 'dist',
    subject: 'Ratified contract: 4232 Maplehurst Road (02/22/2026)', snip: '', time: 'Feb 23 · 11:00 AM' }),
  em({ id: 'va2_karen_dist', step: 2, from: 'karen', arrival: 'reply', afterKey: 'dist', onRead: onReadRefresh,
    subject: 'Re: Ratified contract: 4232 Maplehurst Road', snip: 'Received, thank you. Anything for the buyers can come through me.', time: 'Feb 23 · 11:45 AM' }),

  /* ── Step 3 · Escrow & deposit ── */
  em({ id: 'va3_karen_check', step: 3, from: 'karen',
    subject: 'Deposit: 4232 Maplehurst Road', snip: 'Here is a photo of the buyers’ $500 deposit check.', time: 'Feb 23 · 1:20 PM' }),
  em({ id: 'va3_sent_add1', step: 3, from: 'tc', folder: 'sent', composeKey: 'va-add1',
    subject: 'Deposit form of payment: 4232 Maplehurst Road', snip: '', time: 'Feb 23 · 1:45 PM' }),
  em({ id: 'va3_karen_add1', step: 3, from: 'karen', arrival: 'reply', afterKey: 'va-add1', onRead: onReadRefresh,
    subject: 'Re: Deposit form of payment: 4232 Maplehurst Road', snip: 'Addendum #1 attached, signed by the buyers and me today.', time: 'Feb 23 · 4:10 PM' }),
  em({ id: 'va3_shannon_add1', step: 3, from: 'shannon',
    subject: 'Signed: Addendum #1 (deposit), 4232 Maplehurst Road', snip: 'Addendum #1 is fully signed. Jemal and I signed it today.', time: 'Feb 24 · 4:30 PM' }),
  em({ id: 'va3_sent_emd', step: 3, from: 'tc', folder: 'sent', composeKey: 'emd',
    subject: 'Deposit received: 4232 Maplehurst Road', snip: '', time: 'Feb 24 · 5:00 PM' }),
  em({ id: 'va3_joel_emd', step: 3, from: 'joel', arrival: 'reply', afterKey: 'emd', onRead: onReadRefresh,
    subject: 'Re: Deposit received: 4232 Maplehurst Road', snip: 'Thank you. The deposit details and Addendum #1 are in our file.', time: 'Feb 24 · 5:40 PM' }),

  /* ── Step 4 · HOA & disclosures ── */
  em({ id: 'va4_karen_cic2', step: 4, from: 'karen',
    subject: 'CIC-2 signed: 4232 Maplehurst Road', snip: 'The buyers signed the resale certificate receipt. Copies attached.', time: 'Mar 3 · 10:15 AM' }),
  em({ id: 'va4_diana_app15', step: 4, from: 'diana',
    subject: 'FW: Appendix 15, 4232 Maplehurst Road', snip: 'PMA answered my question about Appendix 15. Please keep it in the file.', time: 'Mar 4 · 2:10 PM' }),
  em({ id: 'va4_sent_app15', step: 4, from: 'tc', folder: 'sent', composeKey: 'va-app15',
    subject: 'Appendix 15 answer from PMA: 4232 Maplehurst Road', snip: '', time: 'Mar 4 · 2:40 PM' }),
  em({ id: 'va4_karen_app15', step: 4, from: 'karen', arrival: 'reply', afterKey: 'va-app15', onRead: onReadRefresh,
    subject: 'Re: Appendix 15 answer from PMA', snip: 'Thank you. I shared the reply with Sergio and Jasmin.', time: 'Mar 4 · 3:30 PM' }),

  /* ── Step 5 · Inspections ── */
  em({ id: 'va5_karen_picra', step: 5, from: 'karen',
    subject: 'Buyers’ PICRA: 4232 Maplehurst Road', snip: 'Attached is the buyers’ repair request with a complete copy of the reports.', time: 'Feb 25 · 3:30 PM' }),
  em({ id: 'va5_sent_reports', step: 5, from: 'tc', folder: 'sent', composeKey: 'va-reports',
    subject: 'WDI and moisture reports: 4232 Maplehurst Road', snip: '', time: 'Feb 25 · 4:30 PM' }),
  em({ id: 'va5_joel_reports', step: 5, from: 'joel', arrival: 'reply', afterKey: 'va-reports', onRead: onReadRefresh,
    subject: 'Re: WDI and moisture reports: 4232 Maplehurst Road', snip: 'Received. The reports and the $90.00 invoice are in our file.', time: 'Feb 25 · 5:00 PM' }),

  /* ── Step 6 · Repairs ── */
  em({ id: 'va6_jemal_q', step: 6, from: 'jemal', replyKey: 'va-repairs-q',
    subject: 'The repair list', snip: 'Should I just agree to all 15 repairs so the deal does not fall apart?', time: 'Feb 26 · 9:00 AM' }),
  em({ id: 'va6_sent_repairs_q', step: 6, from: 'tc', folder: 'sent', composeKey: 'va-repairs-q',
    subject: 'Re: The repair list', snip: '', time: 'Feb 26 · 9:30 AM' }),
  em({ id: 'va6_jemal_q_ok', step: 6, from: 'jemal', arrival: 'reply', afterKey: 'va-repairs-q', onRead: onReadRefresh,
    subject: 'Re: The repair list', snip: 'That makes sense. I will talk it through with Shannon.', time: 'Feb 26 · 10:15 AM' }),
  em({ id: 'va6_shannon_counter', step: 6, from: 'shannon',
    subject: 'Seller counter: 4232 Maplehurst Road', snip: 'Jemal signed the counter: no repairs, $290,000 and a $5,000 credit.', time: 'Mar 1 · 7:45 PM' }),
  em({ id: 'va6_brad_paa1', step: 6, from: 'brad',
    subject: 'Price addendum: 4232 Maplehurst Road', snip: 'Can you send me the price addendum for the file?', time: 'Mar 2 · 2:00 PM' }),
  em({ id: 'va6_shannon_add2', step: 6, from: 'shannon',
    subject: 'Signed: Addendum #2 (negotiation period), 4232 Maplehurst Road', snip: 'Jemal signed Addendum #2 today. The period now runs until March 6.', time: 'Mar 3 · 1:00 PM' }),
  em({ id: 'va6_karen_ratified', step: 6, from: 'karen',
    subject: 'Ratified PICRA: 4232 Maplehurst Road', snip: 'The buyers initialed the counter and signed the PAA-1 today.', time: 'Mar 6 · 4:00 PM' }),

  /* ── Step 7 · Pre-closing ── */
  em({ id: 'va7_brad_fha', step: 7, from: 'brad',
    subject: 'FHA Amendatory Clause: 4232 Maplehurst Road', snip: 'The buyers signed the FHA Amendatory Clause at $290,000.', time: 'Mar 11 · 3:00 PM' }),
  em({ id: 'va7_shannon_pma', step: 7, from: 'shannon',
    subject: 'HOA financial update ordered: 4232 Maplehurst Road', snip: 'I ordered the update of the resale package from PMA. Confirmation attached.', time: 'Mar 20 · 11:00 AM' }),
  em({ id: 'va7_karen_extend', step: 7, from: 'karen',
    subject: 'Signed: closing date extension, 4232 Maplehurst Road', snip: 'Everyone signed the addendum today. Closing moves to March 30, 2026.', time: 'Mar 27 · 5:00 PM' }),

  /* ── Step 8 · Closing ── */
  em({ id: 'va8_karen_walk', step: 8, from: 'karen',
    subject: 'Walk through signed: 4232 Maplehurst Road', snip: 'The buyers signed the walk through report at 11:22 AM.', time: 'Mar 30 · 11:40 AM' }),
  em({ id: 'va8_joel_alta', step: 8, from: 'joel',
    subject: 'ALTA settlement statement: 4232 Maplehurst Road (22026-67041)', snip: 'The ALTA for today’s settlement is attached for your review.', time: 'Mar 30 · 12:30 PM' }),
  em({ id: 'va8_diana_cda', step: 8, from: 'diana',
    subject: 'CDA signed: 4232 Maplehurst Road', snip: 'Jon signed the commission disbursement authorization today.', time: 'Apr 1 · 10:00 AM' }),
  em({ id: 'va8_sent_close', step: 8, from: 'tc', folder: 'sent', composeKey: 'close',
    subject: 'Closed: 4232 Maplehurst Road (03/30/2026)', snip: '', time: 'Apr 2 · 2:00 PM' }),
  em({ id: 'va8_shannon_close', step: 8, from: 'shannon', arrival: 'reply', afterKey: 'close', onRead: onReadRefresh,
    subject: 'Re: Closed: 4232 Maplehurst Road (03/30/2026)', snip: 'Thank you for keeping this file on track from ratification to settlement.', time: 'Apr 2 · 2:30 PM' })
];
VA_SIM_EMAILS.forEach(function (e) {
  if (e.step > 4) return;
  var o = {};
  Object.keys(e).forEach(function (k) { if (k !== 'html' && k !== 'opts') o[k] = e[k]; });
  if (o.arrival === 'reply') o.onRead = onReadRefresh;
  TC_EMAILS.push(em(o));
});
  return TC_EMAILS;
}

export { VA_SIM_EMAILS, vaSimMail, VA_SIM_COMPOSE, vaSimReplyPickArgs, VA_SIM_DECISIONS, makeEmails };
/* (TC_NAME, KAREN_SIG, … are read by the strings above) */
void TC_NAME; void TC_FIRST; void TC_SIGN; void SHANNON_SIG; void KAREN_SIG; void BRAD_SIG; void JOEL_SIG; void DIANA_SIG; void JEMAL_SIG; void MEGAN_SIG; void LAUREN_SIG; void PMA_SIG; void ELIM_SIG; void toMe;

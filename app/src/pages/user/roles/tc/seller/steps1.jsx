/* ══════════════════════════════════════════════════════════
   The case's steps 1 to 4 (tc-ca-seller-case.js caNewStep0 to caNewStep3): the
   plain builders, string for string; the HTML they joined with + is
   joined with cat().
   ══════════════════════════════════════════════════════════ */
import { cat } from './widgets.jsx';
import { STEP_TITLES, ZF_SECTIONS, SS_FIELDS, SS_CHECKLIST } from './data.js';

export function steps1(C) {
  const g = C.g, run = C.run;
  const { inbox, form, picker, mailTask, compose, card, timeline, deck, step, side, sideDocs, sideContacts,
    when, banner, replyPick, zipformsApp, skyslopeApp, readOk, formOk, pickOk, replyOk, replyErr, apnPicked, apnErr } = C;
  const caNewCheck = (id) => g.caNewCheck(id);
  const caNewApnLookupCard = () => C.apnCard();
  void [inbox, form, picker, mailTask, compose, card, timeline, deck, step, side, sideDocs, sideContacts, when, banner, replyPick,
    zipformsApp, skyslopeApp, readOk, formOk, pickOk, replyOk, replyErr, apnPicked, apnErr, caNewCheck, caNewApnLookupCard, run];

  function caNewStep0() {
    var intro = inbox('h1_ben_intro');

    var fileForm = form('hs-file', 'Set up the listing file', 'APN, owner, jurisdiction and year built come from the parcel record. The list price comes from Ben&rsquo;s email.', [
      { label: 'APN', ans: ['5559-025-014', '5559025014'], show: '5559-025-014', ph: '0000-000-000' },
      { label: 'Owner of record', kind: 'select', ans: 'individual', show: 'Raymond Philips, as an individual (PHILIPS RAYMOND)', options: [['individual', 'Raymond Philips, as an individual'], ['trust', 'A trust'], ['llc', 'An LLC']] },
      { label: 'City with jurisdiction', kind: 'select', ans: 'la', show: 'City of Los Angeles (Hollywood Hills West)', options: [['la', 'City of Los Angeles'], ['weho', 'West Hollywood'], ['bh', 'Beverly Hills']] },
      { label: 'Year built', ans: ['1958'], show: '1958', ph: 'Year' },
      { label: 'List price', hint: 'from Ben', kind: 'money', ans: 2198000, show: '$2,198,000', ph: '$' }
    ]);

    var discPlan = picker('hs-p-disc-plan', 'What will the seller have to complete?',
      'Start the disclosure plan now so nothing waits for an offer. Pick what the seller side prepares.', [
        { t: 'Transfer Disclosure Statement (TDS)', sub: 'Seller', ok: true },
        { t: 'Seller Property Questionnaire (SPQ)', sub: 'Seller', ok: true },
        { t: 'Natural Hazard Disclosure report', sub: 'Seller orders and pays', ok: true },
        { t: 'Lead-based paint disclosure', sub: 'Built before 1978', ok: true },
        { t: 'Agent Visual Inspection (AVID)', sub: 'Listing agent', ok: true },
        { t: "Buyer's Investigation Advisory (BIA)", sub: 'Buyer side', ok: false },
        { t: 'Buyer Representation Agreement (BRBC)', sub: 'Buyer side', ok: false },
        { t: 'Home inspection report', sub: 'Ordered by the buyer', ok: false }
      ], 'The seller side owes the TDS, SPQ, the NHD report, the lead-based paint disclosure (the house is from 1958) and the listing agent&rsquo;s AVID. The BIA and BRBC belong to the buyer side, and the home inspection is the buyer&rsquo;s investigation.');

    var missingPick = picker('hs-p-missing', 'What do you still need from Ben?',
      'Pick what the file is missing before the RLA and the MLS input.', [
        { t: 'Raymond&rsquo;s email and phone', sub: 'For DocuSign', ok: true },
        { t: 'Who services his mortgage', sub: 'For the payoff at closing', ok: true },
        { t: 'Occupancy and showing instructions', sub: 'Vacant? Lockbox?', ok: true },
        { t: 'Whether the guest apartment is rented', sub: 'Tenants change the sale', ok: true },
        { t: 'Raymond&rsquo;s Social Security number', sub: 'By email', ok: false },
        { t: 'The buyer&rsquo;s pre-approval letter', sub: 'No buyer yet', ok: false },
        { t: 'The buyer&rsquo;s agent commission split', sub: 'Negotiated in the offer', ok: false },
        { t: 'The home inspection report', sub: 'Buyer orders it', ok: false }
      ], 'You need the seller&rsquo;s contacts, the loan servicer for the payoff, how showings work, and whether anyone lives in the guest apartment (a tenant affects possession and disclosures). Never ask for a Social Security number by email: escrow collects it securely.');

    var infoTask = mailTask('hs-intake-info', 'Email Ben',
      'Ask Ben for the items you picked. This one is internal: write to Ben only.', 'h1_sent_info');
    compose({
      key: 'hs-intake-info', prompt: 'Ask Ben for the missing listing file items',
      to: 'Ben Belack <bbelack@theagencyre.com>', subj: '8638 Hollywood Blvd listing file: a few items before the RLA',
      inst: 'Ask for the seller&rsquo;s contacts, the mortgage servicer, occupancy and showing instructions, and whether the guest apartment is rented.',
      rules: {
        need: [['ben', 'to', 'This question is for Ben, the listing agent.']],
        never: [['raymond', 'Keep the seller off this one: it is an internal checklist between you and Ben.']]
      },
      ans: "Hi Ben,\n\nI opened the listing file for 8638 Hollywood Blvd (APN 5559-025-014, owner of record Raymond Philips, built 1958). Before the RLA and the MLS input I need:\n\n1. Raymond's email and cell for DocuSign\n2. Who services his mortgage, for the payoff later\n3. Occupancy and showing instructions\n4. Whether the guest apartment is rented\n\nI'll also line up the NHD report, since the seller orders it.\n\nThanks,\nMaria Rodriguez\nTransaction Coordinator, The Agency"
    });
    var infoReply = inbox('h1_ben_info');

    var summary = card('Listing file ready', 'Everything you need for the RLA.',
      timeline([
        ['Oct 21, 2025', 'Listing file opened: 8638 Hollywood Blvd, APN 5559-025-014, owner Raymond Philips, City of Los Angeles.'],
        ['Oct 21, 2025', 'Seller contacts, Shellpoint loan, vacant with showings by email, guest apartment not rented.']
      ]));

    var main = deck(1, [
      { label: 'Ben&rsquo;s Email', body: intro, ok: function () { return readOk('h1_ben_intro'); }, err: 'Open Ben&rsquo;s email in Mail first.' },
      { label: 'File Setup', body: cat(caNewApnLookupCard(), when('hsapn', function () { return !!apnPicked(); }, fileForm)), ok: function () { return formOk('hs-file'); }, check: function () { caNewCheck('hs-file'); },
        err: function () { return apnErr('8638 Hollywood Blvd'); } },
      { label: 'Missing Info', body: missingPick, ok: function () { return pickOk('hs-p-missing'); }, err: 'Pick what is missing, then press Next. If a pick is wrong, use Try again.' },
      { label: 'Email Ben', body: cat(infoTask, infoReply), ok: function () { return replyOk('hs-intake-info', 'h1_ben_info'); }, err: replyErr('Ben') },
      { label: 'File Summary', body: summary }
    ], 'Continue to Step 2: Listing Agreement');

    return step(1, STEP_TITLES[1], 'Tue, Oct 21, 2025',
      'Ben Belack and Emily Cavan have a new listing. Open the file, find the parcel and collect what you need before the listing agreement.',
      main, side([['Stage', 'New listing'], ['List price', '$2,198,000']], sideDocs(1, ['mls']), sideContacts(1)), true);
  }

  /* ════════════════ Step 2 · Listing agreement & MLS launch ════════════════ */
  function caNewStep1() {
    var terms = inbox('h2_ben_terms');

    var zf = zipformsApp('hs-zf', ZF_SECTIONS, function () { g.tcMailScheduleReply('h2_ben_signed', 5000); });
    var signed = inbox('h2_ben_signed');
    var ss = skyslopeApp('hs-ss', SS_FIELDS, SS_CHECKLIST);
    var live = inbox('h2_emily_live');
    var expireAsk = inbox('h2_ben_expire');
    var expirePick = replyPick({
      key: 'hs-expire', sentId: 'h2_sent_expire', replyId: 'h2_ben_expire_ok', title: 'Answer Ben',
      prompt: 'Explain which listing expiration date to calendar', to: 'Ben Belack <bbelack@theagencyre.com>', cc: 'Emily Cavan <emily.cavan@theagencyre.com>', subj: 'Re: Listing dates in SkySlope',
      inst: 'The listing went Active on Nov 20, 2025. Choose the reply that handles the two dates correctly.',
      rules: { need: [['ben', 'to', 'Ben asked: answer Ben.']], never: [['raymond', 'Raise the conflict with Ben first; he talks to Raymond about an amendment.']], subj: ['listing', 'date', 'hollywood', '8638', 'skyslope'] },
      choices: [
        { ok: true, label: 'Firm date + flag the conflict',
          preview: 'Calendar 04/21/2026 and propose an amendment.',
          body: "Hi Ben,\n\nI calendared 04/21/2026, the firm end date in the RLA. Six months from going Active would be [date six months after Nov 20, 2025], so the two terms don't match. If Raymond wants the later date, we need a signed amendment to the listing period; until then I am keeping 04/21/2026 in SkySlope.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
        { ok: false, label: 'Use 05/20/2026',
          preview: 'Additional Terms always override the form.',
          fb: 'When the form and the Additional Terms conflict, the TC does not pick one. Calendar the firm date and get the conflict fixed in writing.',
          body: "Hi Ben,\n\nI calendared 05/20/2026. The Additional Terms override the dates in the form.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
        { ok: false, label: 'No end date needed',
          preview: 'California listings can run until sold.',
          fb: 'A California listing must have a definite end date.',
          body: "Hi Ben,\n\nWe don't need an end date; the listing runs until it sells.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
        { ok: false, label: 'I changed SkySlope myself',
          preview: 'Update the listing period to 05/20/2026.',
          fb: 'Only a signed amendment changes the listing period. The TC cannot change contract dates on their own.',
          body: "Hi Ben,\n\nI changed the listing period in SkySlope to 05/20/2026 so it matches the MLS.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" }
      ],
      ans: "Hi Ben,\n\nI calendared 04/21/2026, the firm end date in the RLA. Six months from going Active would be 05/20/2026, so the two terms don't match. If Raymond wants the later date, we need a signed amendment to the listing period; until then I am keeping 04/21/2026 in SkySlope.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency",
      replyFrom: 'ben', /* replyBody: in bodies.jsx */ replyBody: null, replyOpts: {}
    });
    var expire = cat(expireAsk, when('h2exp', function () { return readOk('h2_ben_expire'); }, expirePick));

    var main = deck(2, [
      { label: 'Ben&rsquo;s Terms', body: terms, ok: function () { return readOk('h2_ben_terms'); }, err: 'Open Ben&rsquo;s email in Mail first.' },
      { label: 'Write the RLA', app: true, body: cat(zf, signed), ok: function () { return readOk('h2_ben_signed'); }, err: 'Pick the listing package in zipForm, complete the RLA, send it, and read Ben&rsquo;s update.' },
      { label: 'SkySlope', app: true, body: ss, ok: function () { return !!run()['ss_submitted_hs-ss']; }, err: 'Create the listing file, attach the signed documents and submit it for compliance review.' },
      { label: 'MLS Launch', body: cat(live, when('h2dec', function () { return readOk('h2_emily_live'); }, expire)), ok: function () { return replyOk('hs-expire', 'h2_ben_expire_ok'); }, err: 'Read Emily&rsquo;s and Ben&rsquo;s emails and answer Ben in Mail.' }
    ], 'Continue to Step 3: Offers');

    return step(2, STEP_TITLES[2], 'Wed, Oct 22 – Thu, Nov 20, 2025',
      'Prepare the listing agreement in zipForm, set up the compliance file and calendar the listing once it goes live.',
      main, side([['RLA', 'Oct 22, 2025'], ['Live on MLS', 'Nov 20, 2025']], sideDocs(2, ['rla', 'bca', 'mlsa', 'sa', 'ad', 'prbs', 'dia', 'fhda', 'ccpa', 'aba', 'lad', 'mls']), sideContacts(2)), true);
  }

  /* ════════════════ Step 3 · Offer & counter offers ════════════════ */
  function caNewStep2() {
    var offer = inbox('h3_craig_offer');
    var offerForm = form('hs-offer', 'Review the offer', 'Open the RPA and pull the terms Ben needs for the seller.', [
      { label: 'Buyer', ans: ['844 llc'], show: '844 LLC, an Arizona LLC (Puneet Mehta, Member)', ph: 'Buyer' },
      { label: 'Price', kind: 'money', ans: 2000000, show: '$2,000,000', ph: '$' },
      { label: 'Financing', kind: 'select', ans: 'cash', show: 'All cash', options: [['cash', 'All cash'], ['conv', 'Conventional loan'], ['fha', 'FHA']] },
      { label: 'Initial deposit', kind: 'money', ans: 60000, show: '$60,000 (3%)', ph: '$' },
      { label: 'Close of escrow', kind: 'date', ans: '2026-02-06', show: '02/06/2026', ph: 'mm/dd/yyyy' },
      { label: 'Agency confirmation (RPA ¶2B)', kind: 'select', ans: 'wrong', show: 'Wrong: dual agency is checked on every line. The Agency represents only the seller and Compass only the buyer.', options: [['ok', 'Correct as written'], ['wrong', 'Wrong: it confirms dual agency on every line']] }
    ]);
    var ask = inbox('h3_raymond_q');
    var askTask = mailTask('hs-take-reply', 'Answer Raymond',
      'Reply in Mail. Pick the template that fits your role, complete it and send it.', 'h3_sent_take');
    compose({
      key: 'hs-take-reply', prompt: 'Answer the seller who asks whether to accept the offer',
      to: 'Raymond Philips <raymond.philips@email.com>', cc: 'Ben Belack <bbelack@theagencyre.com>, Emily Cavan <emily.cavan@theagencyre.com>',
      subj: 'Re: The offer', inst: 'Raymond is asking for your opinion on the price. Choose the reply that fits a TC, then complete it.',
      rules: {
        need: [['raymond', 'to', 'You are answering Raymond: he goes in To.'], ['ben', 'any', 'Copy Ben so he can follow up with Raymond.']],
        never: [['craig', 'This is between you, the seller and his agents. Keep the buyer&rsquo;s agent off it.']],
        subj: ['offer', 'hollywood', '8638']
      },
      choices: [
        { ok: true, label: 'Connect him with Ben and Emily',
          preview: 'That decision is his with his agents; you set up the call and handle the paperwork.',
          body: "Hi Ray,\n\nThat is a great question, and it is one for you to decide with Ben and Emily. They can walk you through the offer, the cash terms and your options, and I have asked them to call you [day and time of the call].\n\nOnce you decide, I will prepare the paperwork and keep every deadline on track.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
        { ok: false, label: 'Tell him to take it',
          preview: 'Cash offers this close to asking are rare at this price.',
          fb: 'Telling a seller to accept an offer is pricing and negotiation advice. That belongs to his licensed agents, Ben and Emily, not to the TC.',
          body: "Hi Ray,\n\nCash offers this close to asking are rare at this price. I would take it and close fast.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
        { ok: false, label: 'Tell him to counter at $2.1M',
          preview: 'Buyers usually come up, so ask for more.',
          fb: 'Suggesting a counter price is negotiation strategy. The TC stays neutral and sends the seller to his agents.',
          body: "Hi Ray,\n\nI would counter at $2.1M. Buyers almost always come up.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
        { ok: false, label: 'Offer to ask Craig how high the buyer can go',
          preview: 'Find out the buyer\u2019s limit before deciding.',
          fb: 'Negotiating with the buyer&rsquo;s agent is Ben and Emily&rsquo;s job, and a TC probing the other side can hurt the seller&rsquo;s position.',
          body: "Hi Ray,\n\nLet me call Craig and find out how high his buyer can go before you decide.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" }
      ],
      ans: "Hi Ray,\n\nThat is a great question, and it is one for you to decide with Ben and Emily. They can walk you through the offer, the cash terms and your options, and I have asked them to call you today at 4:00 PM.\n\nOnce you decide, I will prepare the paperwork and keep every deadline on track.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency"
    });
    var askReply = inbox('h3_raymond_take');

    var sco1Email = inbox('h3_ben_sco1');
    var sco1Form = form('hs-sco1', 'Prepare SCO No. 1 and Addendum No. 1', 'Fill in the counter exactly as Ben described it.', [
      { label: 'Counter price', kind: 'money', ans: 2085000, show: '$2,085,000', ph: '$' },
      { label: 'Seller pays buyer&rsquo;s broker', ans: ['2.0', '2%', '2 %'], show: '2.0% of the final price', ph: '%' },
      { label: 'Deposit timing', kind: 'select', ans: 'before', show: '3% in escrow before access is granted', options: [['before', 'In escrow before access is granted'], ['3days', 'Standard 3 business days only'], ['close', 'At close of escrow']] },
      { label: 'Proof of funds', kind: 'select', ans: '24h', show: 'Within 24 hours of acceptance', options: [['24h', 'Within 24 hours of acceptance'], ['3d', 'Within 3 days'], ['none', 'Not required']] },
      { label: 'Excluded items', ans: ['potted plant', 'plants'], show: 'Potted plants (staging company)', ph: 'Item' },
      { label: 'Escrow company', ans: ['closed escrow'], show: 'Closed Escrow (Patsy Addy)', ph: 'Company' },
      { label: 'SCO expires', kind: 'date', ans: '2026-01-27', show: '01/27/2026 at 12:00 PM', ph: 'mm/dd/yyyy' }
    ]);

    var bco = inbox('h3_craig_bco');
    var sco2Email = inbox('h3_ben_sco2');
    var sco2Form = form('hs-sco2', 'Prepare SCO No. 2 and ETA No. 1', 'Fill in the second counter and the extension exactly as Ben described them.', [
      { label: 'Price', kind: 'money', ans: 2050000, show: '$2,050,000', ph: '$' },
      { label: 'Seller pays buyer&rsquo;s broker', ans: ['2.0', '2%', '2 %'], show: '2.0% (not the 2.5% the buyer asked for)', ph: '%' },
      { label: 'Home warranty', kind: 'select', ans: 'none', show: 'Seller will not pay for a home warranty', options: [['none', 'Seller will not pay for a home warranty'], ['seller', 'Seller pays up to $500'], ['split', 'Split 50/50']] },
      { label: 'Deposit at 3% of the new price', kind: 'money', ans: 61500, show: '$61,500', ph: '$' },
      { label: 'New close of escrow (ETA No. 1)', kind: 'date', ans: '2026-02-12', show: '02/12/2026', ph: 'mm/dd/yyyy' }
    ]);
    var accepted = inbox('h3_craig_accept');

    var main = deck(3, [
      { label: 'The Offer', body: cat(offer, when('h3offer', function () { return readOk('h3_craig_offer'); }, offerForm)),
        ok: function () { return formOk('hs-offer'); }, check: function () { if (readOk('h3_craig_offer')) caNewCheck('hs-offer'); },
        err: function () { return readOk('h3_craig_offer') ? 'Some terms do not match the RPA. Look closely at section 2B too.' : 'Open Craig&rsquo;s email in Mail first.'; } },
      { label: 'Seller Question', body: cat(ask, when('h3take', function () { return readOk('h3_raymond_q'); }, cat(askTask, askReply))), ok: function () { return replyOk('hs-take-reply', 'h3_raymond_take'); },
        err: function () { return readOk('h3_raymond_q') ? replyErr('Raymond') : 'Open Raymond&rsquo;s email in Mail first.'; } },
      { label: 'SCO No. 1', body: cat(sco1Email, when('h3sco1', function () { return readOk('h3_ben_sco1'); }, sco1Form)),
        ok: function () { return formOk('hs-sco1'); }, check: function () { if (readOk('h3_ben_sco1')) caNewCheck('hs-sco1'); },
        err: function () { return readOk('h3_ben_sco1') ? 'Some counter terms do not match Ben&rsquo;s instructions.' : 'Open Ben&rsquo;s email in Mail first.'; } },
      { label: 'SCO No. 2', body: cat(bco, when('h3sco2e', function () { return readOk('h3_craig_bco'); }, sco2Email), when('h3sco2', function () { return readOk('h3_ben_sco2'); }, sco2Form)),
        ok: function () { return formOk('hs-sco2'); }, check: function () { if (readOk('h3_ben_sco2')) caNewCheck('hs-sco2'); },
        err: function () {
          if (!readOk('h3_craig_bco')) return 'Open Craig&rsquo;s email in Mail first.';
          if (!readOk('h3_ben_sco2')) return 'Open Ben&rsquo;s email with the SCO No. 2 terms.';
          return 'Some terms do not match Ben&rsquo;s instructions.';
        } },
      { label: 'Acceptance', body: accepted, ok: function () { return readOk('h3_craig_accept'); }, err: 'Open Craig&rsquo;s email in Mail first.' }
    ], 'Continue to Step 4: Escrow');

    return step(3, STEP_TITLES[3], 'Fri, Jan 23 – Wed, Jan 28, 2026',
      'An all-cash offer arrived after 64 days on the market. Review it, keep the seller&rsquo;s decisions with his agents and prepare the counter offers until there is a deal.',
      main, side([['Offer', '$2,000,000 cash'], ['Accepted', '$2,050,000 · Jan 28']], sideDocs(3, ['rpa', 'sco1', 'bco1', 'sco2', 'eta', 'frr', 'compass', 'bia', 'bhia', 'wfa', 'sbsa', 'mls']), sideContacts(3)), true);
  }

  /* ════════════════ Step 4 · Escrow & deposit ════════════════ */
  function caNewStep3() {
    var dates = form('hs-dates', 'Build the contract calendar', 'Acceptance was January 28. SCO No. 2 says the deposit must be in escrow before access is granted, and ETA No. 1 changed two dates.', [
      { label: 'Acceptance', kind: 'date', ans: '2026-01-28', show: '01/28/2026', ph: 'mm/dd/yyyy' },
      { label: 'Deposit due (3 business days)', kind: 'date', ans: '2026-02-02', show: '02/02/2026 (Thu 29, Fri 30, Mon 2), and before any access', ph: 'mm/dd/yyyy' },
      { label: 'Investigation contingency removed by', kind: 'date', ans: '2026-02-06', show: '02/06/2026 (ETA No. 1)', ph: 'mm/dd/yyyy' },
      { label: 'Close of escrow', kind: 'date', ans: '2026-02-12', show: '02/12/2026 (ETA No. 1, was 02/06)', ph: 'mm/dd/yyyy' }
    ]);

    var escrowTask = mailTask('hs-escrow-open', 'Open escrow with Patsy',
      'Send the executed contract package to Closed Escrow. Copy Ben and the buyer&rsquo;s agent.', 'h4_sent_escrow');
    compose({
      key: 'hs-escrow-open', prompt: 'Open escrow with Closed Escrow for 8638 Hollywood Blvd',
      to: 'Patsy Addy <patsy@closedescrow.com>', cc: 'Ben Belack <bbelack@theagencyre.com>, Craig Strong <craig.strong@compass.com>',
      subj: 'Escrow opening: 8638 Hollywood Blvd (Philips / 844 LLC)', attach: ['rpa', 'sco1', 'bco1', 'sco2', 'eta'],
      inst: 'Include the parties, the final price, the deposit, the dates from ETA No. 1, the seller&rsquo;s loan to pay off, and the two commissions.',
      rules: {
        need: [['patsy', 'to', 'Escrow is opened with the escrow officer: Patsy goes in To.'], ['ben', 'any', 'Copy Ben.'], ['craig', 'any', 'Copy Craig, the buyer&rsquo;s agent.']],
        never: [['raymond', 'Escrow contacts the seller directly with its own forms. Keep him off the opening email.']]
      },
      ans: "Hi Patsy,\n\nPlease open escrow for 8638 Hollywood Blvd, Los Angeles, CA 90069 (APN 5559-025-014). The fully executed package is attached (RPA, SCO No. 1, BCO No. 1, SCO No. 2 with Addendum No. 1, and ETA No. 1):\n\n• Seller: Raymond Philips\n• Buyer: 844 LLC, an Arizona LLC (Puneet Mehta, Member)\n• Price: $2,050,000, all cash\n• Deposit: $61,500 (3%), due by 2/2 and before any access\n• Investigation contingency removed by 2/6; close of escrow 2/12/2026\n• Title: Fidelity National Title\n• Seller's loan: Shellpoint Mortgage (payoff needed)\n• Commissions: The Agency 2.5%; seller pays Compass 2.0%\n\nPlease send me the escrow number and your opening package.\n\nThank you,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency"
    });
    var opened = inbox('h4_patsy_open');

    var emd = inbox('h4_patsy_emd');
    var emdForm = form('hs-emd', 'Log the deposit', 'Open the receipt and record it in the file.', [
      { label: 'Amount received', kind: 'money', ans: 61500, show: '$61,500.00', ph: '$' },
      { label: 'That is', kind: 'select', ans: '3', show: 'Exactly 3% of $2,050,000', options: [['3', '3% of the final price'], ['short', 'Less than the contract requires'], ['orig', '3% of the original offer']] },
      { label: 'Received from', kind: 'select', ans: 'coopable', show: 'Coopable Inc. FBO 844 LLC', options: [['coopable', 'Coopable Inc., for the benefit of 844 LLC'], ['puneet', 'Puneet Mehta personally'], ['compass', 'Compass']] },
      { label: 'Date received', kind: 'date', ans: '2026-01-29', show: '01/29/2026', ph: 'mm/dd/yyyy' },
      { label: 'On time?', kind: 'select', ans: 'yes', show: 'Yes: before the 2/2 deadline and before access', options: [['yes', 'Yes'], ['no', 'No']] }
    ]);
    var frrAsk = inbox('h4_raymond_frr');
    var frrPick = replyPick({
      key: 'hs-frr', sentId: 'h4_sent_frr', replyId: 'h4_raymond_frr_ok', title: 'Answer Raymond',
      prompt: 'Explain the federal reporting addendum to the seller', to: 'Raymond Philips <raymond.philips@email.com>', cc: 'Ben Belack <bbelack@theagencyre.com>', subj: 'Re: What is this federal reporting form?',
      inst: 'Explain the facts. Legal or tax questions go to his attorney or CPA.',
      rules: { need: [['raymond', 'to', 'You are answering Raymond.'], ['ben', 'any', 'Copy Ben.']], never: [['craig', 'Keep the buyer side off your client email.']], subj: ['federal', 'report', 'frr', 'hollywood', '8638'] },
      choices: [
        { ok: true, label: 'Explain it; refer legal questions',
          preview: 'Cash purchase by an LLC; escrow handles the report.',
          body: "Hi Ray,\n\nNothing is wrong. The buyer is [type of buyer and how it is paying], and for purchases like this federal rules may require the closing agent to report the transfer and the buyer's beneficial owners. The addendum just asks both sides to cooperate; escrow collects the buyer's information. For any legal or tax question, your attorney or CPA is the right person.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
        { ok: false, label: 'It is about FIRPTA',
          preview: 'It replaces the foreign-seller affidavit.',
          fb: 'FIRPTA is a separate withholding question about the seller. The FRR-PA is about federal reporting on the buyer.',
          body: "Hi Ray,\n\nIt is the FIRPTA form, because the IRS thinks you might be a foreign seller.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
        { ok: false, label: 'Ignore it',
          preview: 'It only matters when there is a loan.',
          fb: 'It is the opposite: the reporting targets purchases without a loan by entities, like this one.',
          body: "Hi Ray,\n\nIgnore it, it only matters when there is a loan.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
        { ok: false, label: 'You will owe more tax',
          preview: 'The report adds a federal tax.',
          fb: 'That is not true, and tax questions are for his CPA, not the TC.',
          body: "Hi Ray,\n\nIt means you will owe an extra federal tax on the sale.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" }
      ],
      ans: "Hi Ray,\n\nNothing is wrong. The buyer is an LLC paying all cash, and for purchases like this federal rules may require the closing agent to report the transfer and the buyer's beneficial owners. The addendum just asks both sides to cooperate; escrow collects the buyer's information. For any legal or tax question, your attorney or CPA is the right person.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency",
      replyFrom: 'raymond', /* replyBody: in bodies.jsx */ replyBody: null, replyOpts: { to: 'To: <strong>Maria Rodriguez</strong> &middot; CC: Ben Belack' }
    });
    var frrDec = cat(frrAsk, when('h4frr', function () { return readOk('h4_raymond_frr'); }, frrPick));

    var main = deck(4, [
      { label: 'Calendar', body: dates, ok: function () { return formOk('hs-dates'); }, check: function () { caNewCheck('hs-dates'); }, err: 'Some dates are off. Check SCO No. 2 and ETA No. 1.' },
      { label: 'Open Escrow', body: cat(escrowTask, opened), ok: function () { return replyOk('hs-escrow-open', 'h4_patsy_open'); }, err: replyErr('Patsy') },
      { label: 'Deposit', body: cat(emd, when('h4emd', function () { return readOk('h4_patsy_emd'); }, emdForm)),
        ok: function () { return formOk('hs-emd'); }, check: function () { if (readOk('h4_patsy_emd')) caNewCheck('hs-emd'); },
        err: function () { return readOk('h4_patsy_emd') ? 'Check the receipt again.' : 'Open Patsy&rsquo;s email in Mail first.'; } },
      { label: 'LLC Buyer', body: frrDec, ok: function () { return replyOk('hs-frr', 'h4_raymond_frr_ok'); }, err: 'Read Raymond&rsquo;s email and answer him in Mail.' }
    ], 'Continue to Step 5: Seller Disclosures');

    return step(4, STEP_TITLES[4], 'Wed, Jan 28 – Thu, Jan 29, 2026',
      'The contract is accepted. Build the calendar, open escrow, confirm the deposit and understand what the LLC buyer means for the file.',
      main, side([['Accepted', 'Jan 28, 2026'], ['Deposit due', 'Mon, Feb 2']], sideDocs(4, ['rpa', 'sco1', 'bco1', 'sco2', 'eta', 'frr', 'emd', 'escrow', 'escrowAck', 'aba']), sideContacts(4)), true,
      { text: 'Close of escrow, moved by ETA No. 1.', days: 'Thu, Feb 12' });
  }

  return [caNewStep0, caNewStep1, caNewStep2, caNewStep3];
}

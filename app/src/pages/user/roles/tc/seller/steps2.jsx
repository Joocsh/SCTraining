/* ══════════════════════════════════════════════════════════
   The case's steps 5 to 8 (tc-ca-seller-case.js caNewStep4 to caNewStep7): the
   plain builders, string for string; the HTML they joined with + is
   joined with cat().
   ══════════════════════════════════════════════════════════ */
import { cat } from './widgets.jsx';
import { WfEval } from '../parts.jsx';
import { STEP_TITLES } from './data.js';

export function steps2(C) {
  const g = C.g, run = C.run;
  const { inbox, form, picker, mailTask, compose, card, timeline, deck, step, side, sideDocs, sideContacts,
    when, banner, replyPick, zipformsApp, skyslopeApp, readOk, formOk, pickOk, replyOk, replyErr, apnPicked, apnErr } = C;
  const caNewCheck = (id) => g.caNewCheck(id);
  const caNewApnLookupCard = () => C.apnCard();
  void [inbox, form, picker, mailTask, compose, card, timeline, deck, step, side, sideDocs, sideContacts, when, banner, replyPick,
    zipformsApp, skyslopeApp, readOk, formOk, pickOk, replyOk, replyErr, apnPicked, apnErr, caNewCheck, caNewApnLookupCard, run];

  /* ════════════════ Step 5 · Seller disclosures ════════════════ */
  function caNewStep4() {
    var ask = inbox('h5_ben_disc');
    var pkg = picker('hs-p-pkg', 'What goes in the package?', 'Pick the documents the seller side delivers to the buyer for this sale.', [
      { t: 'TDS and SPQ', sub: 'Seller', ok: true },
      { t: 'Natural Hazard Disclosure report and statement', sub: 'Disclosure Source', ok: true },
      { t: 'Fire Hardening & Defensible Space (FHDS)', sub: 'Very High FHSZ', ok: true },
      { t: 'Lead-based paint disclosure (LPD)', sub: 'Built 1958', ok: true },
      { t: 'Earthquake and hazards booklets', sub: 'Statutory', ok: true },
      { t: 'WCMD and SFLS advisories', sub: 'C.A.R.', ok: true },
      { t: 'Listing agent AVID', sub: 'The Agency', ok: true },
      { t: 'HOA documents', sub: 'Common interest', ok: false },
      { t: 'Trust Advisory', sub: 'Seller is a trust', ok: false },
      { t: "Buyer's Investigation Advisory", sub: 'Buyer side', ok: false }
    ], 'Raymond owns the house as an individual, so there is no Trust Advisory, and there is no HOA. The NHD puts the house in a Very High Fire Hazard Severity Zone, which triggers the FHDS, and the 1958 construction requires the lead-based paint disclosure. The BIA is the buyer broker&rsquo;s form.');
    var flags = picker('hs-p-flags', 'What should Ben point out to the buyer side?', 'Read the SPQ and the NHD statement. Pick the items worth highlighting.', [
      { t: 'Very High Fire Hazard Severity Zone (local)', sub: 'NHD', ok: true },
      { t: 'Earthquake landslide zone', sub: 'NHD', ok: true },
      { t: 'Interior painted around November 2025', sub: 'SPQ 7.D', ok: true },
      { t: 'Weed clearance every summer', sub: 'SPQ 17.G', ok: true },
      { t: 'Insurance claim in the last 5 years', sub: 'SPQ 6.H', ok: false },
      { t: 'Solar lease to assume', sub: 'Leased items', ok: false },
      { t: 'Seller bought less than 18 months ago', sub: 'SPQ', ok: false }
    ], 'The hazard zones and the recent paint (which can hide wall conditions) are exactly what a buyer&rsquo;s inspector will look at, and brush clearance is a yearly duty in a fire zone. The SPQ answers No to insurance claims and there is no solar lease.');
    var discTask = mailTask('hs-disc', 'Deliver the package to Craig',
      'Send the signed seller disclosures to the buyer&rsquo;s agent. Copy Ben. Communication with the buyer goes through Craig.', 'h5_sent_disc');
    compose({
      key: 'hs-disc', prompt: 'Deliver the seller disclosure package to the buyer agent',
      to: 'Craig Strong <craig.strong@compass.com>', cc: 'Ben Belack <bbelack@theagencyre.com>',
      subj: 'Seller disclosures: 8638 Hollywood Blvd', attach: ['tds', 'spq', 'nhd', 'nhdStmt', 'fhds', 'lpd', 'earthquake', 'hazards', 'wcmd', 'sfls', 'avidLA'],
      inst: 'List what is attached and ask for the buyer&rsquo;s signatures.',
      rules: {
        need: [['craig', 'to', 'Disclosures go to the buyer&rsquo;s agent: Craig in To.'], ['ben', 'any', 'Copy Ben.']],
        never: [['puneet', 'Do not contact the buyer directly: he is represented. Everything goes through Craig.'], ['raymond', 'The seller already signed. Keep this between the agents.']]
      },
      ans: "Hi Craig,\n\nAttached is the seller disclosure package for 8638 Hollywood Blvd, signed by Raymond:\n\n• TDS and SPQ\n• Natural Hazard Disclosure report and statement\n• Fire Hardening & Defensible Space disclosure (Very High Fire Hazard Severity Zone)\n• Lead-based paint disclosure (built 1958)\n• Earthquake and environmental hazards booklets, WCMD and SFLS\n• Listing agent AVID\n\nPlease have 844 LLC sign the receipts and return them to me.\n\nThank you,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency"
    });
    var reply = inbox('h5_craig_disc');

    var main = deck(5, [
      { label: 'Ben&rsquo;s Request', body: ask, ok: function () { return readOk('h5_ben_disc'); }, err: 'Open Ben&rsquo;s email in Mail first.' },
      { label: 'Package', body: pkg, ok: function () { return pickOk('hs-p-pkg'); }, err: 'Pick the package. If a pick is wrong, use Try again.' },
      { label: 'Flags', body: flags, ok: function () { return pickOk('hs-p-flags'); }, err: 'Pick the items. If a pick is wrong, use Try again.' },
      { label: 'Delivery', body: cat(discTask, reply), ok: function () { return replyOk('hs-disc', 'h5_craig_disc'); }, err: replyErr('Craig') }
    ], 'Continue to Step 6: Inspections');

    return step(5, STEP_TITLES[5], 'Thu, Jan 29, 2026',
      'Put together the seller disclosure package, spot what the buyer will focus on and deliver it the same night.',
      main, side([['Inspection', 'Thu, Jan 29 (done)'], ['Investigation ends', 'Fri, Feb 6']], sideDocs(5, ['tds', 'spq', 'nhd', 'nhdStmt', 'nhdInv', 'fhds', 'lpd', 'earthquake', 'hazards', 'wcmd', 'sfls', 'wfda', 'avidLA']), sideContacts(5)), true);
  }

  /* ════════════════ Step 6 · Inspections & repair negotiation ════════════════ */
  function caNewStep5() {
    var accessEmail = inbox('h6_craig_access');
    var accessTask = mailTask('hs-access', 'Ask Raymond for the access items',
      'Logistics are part of your job. Ask the seller to restore gas, install a thermostat and give access to the garage. Copy Ben.', 'h6_sent_access');
    compose({
      key: 'hs-access', prompt: 'Coordinate inspection access items with the seller',
      to: 'Raymond Philips <raymond.philips@email.com>', cc: 'Ben Belack <bbelack@theagencyre.com>',
      subj: 'Access items for the buyer’s inspection: 8638 Hollywood Blvd',
      inst: 'Explain what is needed and why the date matters (investigation ends 2/6). Stay factual.',
      rules: {
        need: [['raymond', 'to', 'The seller controls the utilities and the keys: Raymond in To.'], ['ben', 'any', 'Copy Ben.']],
        never: [['puneet', 'Do not contact the buyer directly.']]
      },
      ans: "Hi Ray,\n\nThe buyer's inspector could not finish yesterday. To complete the inspection before the investigation deadline on Friday 2/6, we need:\n\n1. Gas service turned back on (SoCalGas)\n2. A working thermostat so the heating can be tested\n3. Access to the garage and the water heater closet\n\nCould you let me know when SoCalGas can come and how we can get the garage key or remote to the lockbox?\n\nThank you,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency"
    });
    var accessReply = inbox('h6_raymond_access');

    var rr1 = inbox('h6_craig_rr1');
    var ask = inbox('h6_raymond_q');
    var askDec = replyPick({
      key: 'hs-rr-reply', sentId: 'h6_sent_rrq', replyId: 'h6_raymond_rrq_ok', title: 'Answer Raymond',
      prompt: 'Answer a seller who asks whether to agree to a repair credit', to: 'Raymond Philips <raymond.philips@email.com>', cc: 'Ben Belack <bbelack@theagencyre.com>, Emily Cavan <emily.cavan@theagencyre.com>', subj: 'Re: Should I just give them the $50K?',
      inst: 'Raymond wants to know whether to give the credit. Choose the reply that fits a TC.',
      rules: { need: [['raymond', 'to', 'You are answering Raymond.'], ['ben', 'any', 'Copy Ben: the negotiation is his and Emily&rsquo;s.']], never: [['craig', 'Keep the buyer side off your client email.']], subj: ['50', 'repair', 'hollywood', '8638', 'credit'] },
      choices: [
        { ok: true, label: 'Connect him; give the timing',
          preview: 'The negotiation is with Ben and Emily; you give the deadline.',
          body: "Hi Ray,\n\nI understand you want this done. How to answer the request is a negotiation decision for you with Ben and Emily, and I have asked them to call you today. What I can tell you is the timing: the buyer's investigation contingency runs until [investigation deadline].\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
        { ok: false, label: 'Give them the $50K',
          preview: 'It is reasonable for a house this age.',
          fb: 'Recommending how much to give is negotiation advice. That is Ben and Emily&rsquo;s job.',
          body: "Hi Ray,\n\nYes, $50K is reasonable for a house this age. Agree to it.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
        { ok: false, label: 'Offer $15K',
          preview: 'They will take it.',
          fb: 'Suggesting a counter is negotiation strategy. The TC connects the seller with his agents.',
          body: "Hi Ray,\n\nOffer $15K. They will take it.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
        { ok: false, label: 'Ignore it; it is cash',
          preview: 'A cash buyer cannot cancel.',
          fb: 'That is wrong: a cash buyer can still cancel under the investigation contingency.',
          body: "Hi Ray,\n\nIgnore it. They can't cancel because it is a cash deal.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" }
      ],
      ans: "Hi Ray,\n\nI understand you want this done. How to answer the request is a negotiation decision for you with Ben and Emily, and I have asked them to call you today. What I can tell you is the timing: the buyer's investigation contingency runs until Friday, February 6.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency",
      replyFrom: 'raymond', /* replyBody: in bodies.jsx */ replyBody: null, replyOpts: { to: 'To: <strong>Maria Rodriguez</strong> &middot; CC: Ben Belack, Emily Cavan' }
    });

    var negotiation = card('How the negotiation went', 'Recorded in the file.', timeline([
      ['Jan 30', 'RR No. 1: repair the major concerns or credit $50,000, plus gas, thermostat and garage access.'],
      ['Feb 3', 'Seller response: $15,000 credit and the access items, conditioned on contingency removal (expires Feb 4, 11:59 PM).'],
      ['Feb 4', 'Buyer rejects it and sends RR No. 2 asking for a $40,000 credit.'],
      ['Feb 5', 'Seller response: $15,000 credit plus Addendum No. 1 with 17 specific repairs, conditioned on contingency removal.'],
      ['Feb 6', 'Buyer accepts and signs CR-B No. 1.']
    ]));
    var crb = inbox('h6_craig_crb');
    var rrForm = form('hs-rr', 'Record the outcome', 'Use the signed RR forms.', [
      { label: 'RR No. 1: credit asked', kind: 'money', ans: 50000, show: '$50,000 (or repair the major concerns)', ph: '$' },
      { label: 'RR No. 2: credit asked', kind: 'money', ans: 40000, show: '$40,000', ph: '$' },
      { label: 'Final seller credit', kind: 'money', ans: 15000, show: '$15,000', ph: '$' },
      { label: 'Repairs in Addendum No. 1', ans: ['17'], show: '17 items', ph: 'Number' },
      { label: 'Contingency removal signed', kind: 'date', ans: '2026-02-06', show: '02/06/2026', ph: 'mm/dd/yyyy' },
      { label: 'On time under ETA No. 1?', kind: 'select', ans: 'yes', show: 'Yes: the deadline was 02/06/2026', options: [['yes', 'Yes'], ['no', 'No']] }
    ]);
    var repairTask = mailTask('hs-repairs', 'Line up the repairs with Raymond',
      'The 17 repairs must be done before the buyer&rsquo;s final walk-through on Feb 12 at 9:00 AM. Tell Raymond what is due and what proof you need. Copy Ben.', 'h6_sent_repairs');
    compose({
      key: 'hs-repairs', prompt: 'Coordinate the agreed repairs with the seller',
      to: 'Raymond Philips <raymond.philips@email.com>', cc: 'Ben Belack <bbelack@theagencyre.com>',
      subj: 'Repairs due before the walk-through: 8638 Hollywood Blvd', attach: ['rr2'],
      inst: 'Give the deadline (walk-through 2/12, 9:00 AM), the list is in the attached addendum, and ask for receipts or invoices.',
      rules: { need: [['raymond', 'to', 'The seller is responsible for the repairs: Raymond in To.'], ['ben', 'any', 'Copy Ben.']] },
      ans: "Hi Ray,\n\nThe buyer accepted your response: a $15,000 credit plus the 17 repairs listed in Addendum No. 1 (attached). The buyer's final walk-through is Thursday 2/12 at 9:00 AM, the day we close, so everything must be finished before then.\n\nPlease have the work done in a good, workmanlike manner and send me the receipts or invoices so I can give copies to the buyer's agent.\n\nThank you,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency"
    });
    var repairReply = inbox('h6_raymond_repairs');

    var main = deck(6, [
      { label: 'Access', body: cat(accessEmail, when('h6acc', function () { return readOk('h6_craig_access'); }, cat(accessTask, accessReply))),
        ok: function () { return replyOk('hs-access', 'h6_raymond_access'); }, err: function () { return readOk('h6_craig_access') ? replyErr('Raymond') : 'Open Craig&rsquo;s email in Mail first.'; } },
      { label: 'RR No. 1', body: cat(rr1, ask, when('h6dec', function () { return readOk('h6_raymond_q'); }, askDec)),
        ok: function () { return readOk('h6_craig_rr1') && replyOk('hs-rr-reply', 'h6_raymond_rrq_ok'); }, err: 'Read the request and Raymond&rsquo;s question, then answer him.' },
      { label: 'Agreement', body: cat(negotiation, crb, when('h6rr', function () { return readOk('h6_craig_crb'); }, rrForm)),
        ok: function () { return formOk('hs-rr'); }, check: function () { if (readOk('h6_craig_crb')) caNewCheck('hs-rr'); },
        err: function () { return readOk('h6_craig_crb') ? 'Some entries do not match the signed forms.' : 'Open Craig&rsquo;s email in Mail first.'; } },
      { label: 'Repairs', body: cat(repairTask, repairReply), ok: function () { return replyOk('hs-repairs', 'h6_raymond_repairs'); }, err: replyErr('Raymond') }
    ], 'Continue to Step 7: Pre-Closing');

    return step(6, STEP_TITLES[6], 'Fri, Jan 30 – Fri, Feb 6, 2026',
      'The buyer&rsquo;s inspection starts a repair negotiation. Handle the access logistics, keep the seller&rsquo;s decisions with his agents and record the agreement.',
      main, side([['Asked', '$50,000 → $40,000'], ['Agreed', '$15,000 + 17 repairs']], sideDocs(6, ['inspect', 'rr1', 'rr2', 'crb', 'avidBA', 'avidLA']), sideContacts(6)), true,
      { text: 'Investigation contingency must be removed (ETA No. 1).', days: 'Fri, Feb 6' });
  }

  /* ════════════════ Step 7 · Title, payoff & pre-closing ════════════════ */
  function caNewStep6() {
    var prelim = inbox('h7_patsy_prelim');
    var prelimForm = form('hs-prelim', 'Review the preliminary report', 'Open the prelim and record what matters for closing.', [
      { label: 'Title is vested in', kind: 'select', ans: 'single', show: 'Raymond Philips, a single man', options: [['single', 'Raymond Philips, a single man'], ['trust', 'The Philips Family Trust'], ['llc', 'Philips Holdings LLC']] },
      { label: 'Deed of trust to pay off (original amount)', kind: 'money', ans: 1162000, show: '$1,162,000 (recorded April 12, 2021)', ph: '$' },
      { label: 'Unsecured tax lien from 2019', kind: 'money', ans: 928.51, show: '$928.51', ph: '$' },
      { label: 'Judgments are recorded against', kind: 'select', ans: 'similar', show: '"Raymond Phillips" and "Raymond C Phillips" (two L’s)', options: [['similar', 'A similar name: Raymond Phillips (two L’s)'], ['exact', 'Raymond Philips exactly'], ['buyer', 'The buyer']] },
      { label: 'What clears them', kind: 'select', ans: 'si', show: 'The seller’s Statement of Information', options: [['si', 'The seller’s Statement of Information'], ['pay', 'Paying them from proceeds'], ['ignore', 'Nothing: they are not his']] }
    ]);
    var siTask = mailTask('hs-si', 'Ask Raymond for what title needs',
      'Ask for the Statement of Information and explain the payoff and tax items. Copy Patsy and Ben.', 'h7_sent_si');
    compose({
      key: 'hs-si', prompt: 'Ask the seller for title clearance items',
      to: 'Raymond Philips <raymond.philips@email.com>', cc: 'Patsy Addy <patsy@closedescrow.com>, Ben Belack <bbelack@theagencyre.com>',
      subj: 'Title items to clear: 8638 Hollywood Blvd',
      inst: 'Be discreet: say the judgments are under a similar name and the Statement of Information lets title rule them out. Do not describe what the judgments are about.',
      rules: {
        need: [['raymond', 'to', 'These items need the seller: Raymond in To.'], ['patsy', 'any', 'Copy Patsy: escrow collects the Statement of Information.'], ['ben', 'any', 'Copy Ben.']],
        never: [['craig', 'Title matters about the seller are private. Keep the buyer side off this email.']]
      },
      ans: "Hi Ray,\n\nThe preliminary title report came in. To insure the sale, title needs a few things from you:\n\n1. Your Statement of Information in the escrow portal. There are recorded items under a similar name (\"Phillips\" with two L's); your SI lets title confirm they are not you.\n2. Your Shellpoint loan number so Patsy can order the payoff.\n3. Two small unsecured property tax liens will be paid from your proceeds at closing.\n\nPlease let me know if you have any questions.\n\nThank you,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency"
    });
    var siReply = inbox('h7_raymond_si');

    var preclose = picker('hs-p-preclose', 'Build the pre-closing list', 'Pick what has to be done before this file can record.', [
      { t: 'Shellpoint payoff demand', sub: 'Deed of trust', ok: true },
      { t: 'Seller&rsquo;s Statement of Information', sub: 'Similar-name judgments', ok: true },
      { t: 'Unsecured tax liens paid through escrow', sub: 'Prelim', ok: true },
      { t: 'LADWP Certificate of Compliance (low-flow retrofit)', sub: 'City of LA', ok: true },
      { t: 'City 9A report', sub: 'LA Building & Safety', ok: true },
      { t: 'FIRPTA affidavit through the qualified substitute', sub: 'Escrow', ok: true },
      { t: 'The 17 repairs before the walk-through', sub: 'Addendum No. 1', ok: true },
      { t: 'HOA payoff demand', sub: 'Common interest', ok: false },
      { t: 'Buyer&rsquo;s loan documents', sub: 'Lender', ok: false },
      { t: 'Appraisal', sub: 'Lender', ok: false }
    ], 'The seller side has to clear the payoff, the title requirements, the unpaid tax liens, the City of LA items (retrofit certificate and 9A report), FIRPTA and the agreed repairs. It is an all-cash purchase with no HOA, so there are no loan documents, no appraisal and no HOA demand.');

    var audit = inbox('h7_ingrid_ac');
    var acTask = mailTask('hs-ac', 'Send the AC to Craig',
      'Ask the buyer&rsquo;s agent to have his client sign the AC. Raymond signs it through DocuSign. Copy Ben.', 'h7_sent_ac');
    compose({
      key: 'hs-ac', prompt: 'Correct the agency confirmation with the buyer agent',
      to: 'Craig Strong <craig.strong@compass.com>', cc: 'Ben Belack <bbelack@theagencyre.com>',
      subj: 'Agency confirmation (AC) for signature: 8638 Hollywood Blvd', attach: ['ac'],
      inst: 'Explain the error in RPA 2B, what the AC confirms, and that it must be signed before closing on 2/12.',
      rules: { need: [['craig', 'to', 'The buyer signs through his agent: Craig in To.'], ['ben', 'any', 'Copy Ben.']], never: [['puneet', 'The buyer is represented. Go through Craig.']] },
      ans: "Hi Craig,\n\nOur compliance review caught that section 2B of the RPA confirms dual agency on every line. The correct relationships are:\n\n• The Agency (Ben Belack / Emily Cavan): seller's broker only\n• Compass (Craig Strong): buyer's broker only\n\nAttached is a Confirmation of Real Estate Agency Relationships (AC) with those relationships. Raymond is signing it today. Could you have Puneet sign for 844 LLC before we close on 2/12?\n\nThank you,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency"
    });
    var acReply = inbox('h7_craig_ac');

    var phish = inbox('h7_phish');
    var wireTask = mailTask('hs-wire', 'Stop Raymond',
      'Warn the seller right away and bring in escrow and Ben.', 'h7_sent_wire');
    compose({
      key: 'hs-wire', prompt: 'Warn the seller about a proceeds wire fraud email',
      to: 'Raymond Philips <raymond.philips@email.com>', cc: 'Patsy Addy <patsy@closedescrow.com>, Ben Belack <bbelack@theagencyre.com>',
      subj: 'Do not send your bank details: 8638 Hollywood Blvd',
      inst: 'Tell him not to reply or send anything, name the red flags, and tell him to give his proceeds instructions to Patsy by phone at the number he already has.',
      rules: { need: [['raymond', 'to', 'Raymond is about to send his bank details: he goes in To.'], ['patsy', 'any', 'Escrow must know about the fake email: add the real Patsy.'], ['ben', 'any', 'Copy Ben.']] },
      ans: "Ray,\n\nPlease do NOT reply to that email or send any bank information. It is a fraud attempt:\n\n• It comes from closedescrow-docs.com, not Closed Escrow's real address\n• It rushes you and tells you not to call\n• Escrow never collects bank details by email reply\n\nPlease call Patsy at (424) 203-1296, the number from your escrow papers, and give her your proceeds instructions by phone. I have copied Patsy and Ben.\n\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency"
    });
    var wireReply = inbox('h7_patsy_wire');

    var main = deck(7, [
      { label: 'Title Report', body: cat(prelim, when('h7prelim', function () { return readOk('h7_patsy_prelim'); }, prelimForm)),
        ok: function () { return formOk('hs-prelim'); }, check: function () { if (readOk('h7_patsy_prelim')) caNewCheck('hs-prelim'); },
        err: function () { return readOk('h7_patsy_prelim') ? 'Some answers do not match the preliminary report.' : 'Open Patsy&rsquo;s email in Mail first.'; } },
      { label: 'Seller Items', body: cat(siTask, siReply), ok: function () { return replyOk('hs-si', 'h7_raymond_si'); }, err: replyErr('Raymond') },
      { label: 'Pre-Closing List', body: preclose, ok: function () { return pickOk('hs-p-preclose'); }, err: 'Pick the pre-closing items. If a pick is wrong, use Try again.' },
      { label: 'Agency Fix', body: cat(audit, when('h7ac', function () { return readOk('h7_ingrid_ac'); }, cat(acTask, acReply))),
        ok: function () { return replyOk('hs-ac', 'h7_craig_ac'); }, err: function () { return readOk('h7_ingrid_ac') ? replyErr('Craig') : 'Open Ingrid&rsquo;s email in Mail first.'; } },
      { label: 'Wire Fraud', body: cat(phish, when('h7wire', function () { return readOk('h7_phish'); }, cat(wireTask, wireReply))),
        ok: function () { return replyOk('hs-wire', 'h7_patsy_wire'); }, err: function () { return readOk('h7_phish') ? replyErr('Patsy') : 'Open Raymond&rsquo;s email in Mail first.'; } }
    ], 'Continue to Step 8: Closing');

    return step(7, STEP_TITLES[7], 'Fri, Feb 6 – Tue, Feb 10, 2026',
      'Clear title, line up the payoff and city items, correct the agency confirmation and protect the seller&rsquo;s proceeds.',
      main, side([['Contingencies', 'Removed Feb 6'], ['Walk-through', 'Thu, Feb 12 · 9:00 AM']], sideDocs(7, ['prelim', 'prelimRcpt', 'city', 'coc', 'cocCover', 'retrofit', 'qs', 'ac', 'rpa', 'escrow']), sideContacts(7)), true,
      { text: 'Close of escrow.', days: 'Thu, Feb 12' });
  }

  /* ════════════════ Step 8 · Closing & seller statement ════════════════ */
  function caNewStep7() {
    var closed = inbox('h8_patsy_closed');
    var stmt = inbox('h8_patsy_stmt');
    var stmtForm = form('hs-stmt', "Reconcile the seller's statement", 'Compare the statement with the contract, the RR and the counters.', [
      { label: 'Total consideration', kind: 'money', ans: 2050000, show: '$2,050,000.00', ph: '$' },
      { label: 'Shellpoint total payoff', kind: 'money', ans: 1087879.42, show: '$1,087,879.42', ph: '$' },
      { label: 'Seller credit', kind: 'money', ans: 15000, show: '$15,000.00 (RR No. 2)', ph: '$' },
      { label: 'Commission to The Agency', kind: 'money', ans: 51250, show: '$51,250.00 (2.5%)', ph: '$' },
      { label: 'Commission to Compass', kind: 'money', ans: 41000, show: '$41,000.00 (2.0%)', ph: '$' },
      { label: 'Why is Compass 2.0%?', kind: 'select', ans: 'sco2', show: 'SCO No. 2 kept 2.0%, not the 2.5% the buyer asked for in BCO No. 1', options: [['sco2', 'SCO No. 2 kept it at 2.0%'], ['rla', 'The RLA sets it'], ['error', 'Escrow made a mistake']] },
      { label: 'Held for brush clearance', kind: 'money', ans: 5000, show: '$5,000.00', ph: '$' },
      { label: 'Net proceeds', kind: 'money', ans: 825098.47, show: '$825,098.47', ph: '$' }
    ]);
    var wrapTask = mailTask('hs-wrapup', 'Send Raymond his final numbers',
      'Congratulate him, confirm the net proceeds and list what happens after closing. Copy Ben and Emily.', 'h8_sent_wrap');
    compose({
      key: 'hs-wrapup', prompt: 'Send the seller the post-closing wrap-up',
      to: 'Raymond Philips <raymond.philips@email.com>', cc: 'Ben Belack <bbelack@theagencyre.com>, Emily Cavan <emily.cavan@theagencyre.com>',
      subj: 'Closed: 8638 Hollywood Blvd, your final numbers', attach: ['sellerStmt'],
      inst: 'Confirm the net proceeds and the holdback, and remind him about taxes, utilities and insurance.',
      rules: { need: [['raymond', 'to', 'This goes to the seller.'], ['ben', 'any', 'Copy Ben.'], ['emily', 'any', 'Copy Emily.']], never: [['craig', 'The seller&rsquo;s numbers are private. Leave the buyer side off.']] },
      ans: "Hi Ray,\n\nCongratulations: 8638 Hollywood Blvd closed and recorded on Thursday, February 12, 2026.\n\nYour final settlement statement is attached:\n• Sale price: $2,050,000\n• Shellpoint payoff: $1,087,879.42\n• Seller credit: $15,000\n• Commissions: The Agency $51,250 (2.5%) and Compass $41,000 (2.0%)\n• Net proceeds: $825,098.47\n\nAfter closing:\n• Escrow is holding $5,000 for brush clearance and will release it once the City confirms it.\n• Keep the statement for your taxes; escrow reports the sale on Form 1099-S.\n• You can cancel utilities and your homeowner's insurance now that the buyer has possession.\n\nIt was a pleasure working with you.\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency"
    });
    var wrapReply = inbox('h8_raymond_wrap');
    var evalBox = card('Workflow Validation & Performance Assessment', 'Seller-side transaction, from listing to recording.',
      <>
        <div style={{ marginBottom: '14px', fontSize: '13.5px', color: 'var(--v-ink)', lineHeight: 1.6 }}>You coordinated Ben and Emily&rsquo;s listing of 8638 Hollywood Blvd from the listing agreement to recording:
          <ul style={{ margin: '8px 0 14px', paddingLeft: '22px' }}>
            <li>Set up the listing file, found the parcel and planned the disclosures</li>
            <li>Prepared the RLA in zipForm and caught the conflicting expiration terms</li>
            <li>Reviewed an all-cash LLC offer, caught the wrong agency boxes and prepared two counter offers</li>
            <li>Opened escrow, confirmed the deposit and understood the federal reporting addendum</li>
            <li>Delivered the seller disclosures and coordinated the inspection logistics</li>
            <li>Recorded a two-round repair negotiation while keeping the seller&rsquo;s decisions with his agents</li>
            <li>Cleared title (similar-name judgments), corrected the agency confirmation and stopped a proceeds scam</li>
            <li>Reconciled the seller&rsquo;s final statement</li>
          </ul></div><WfEval E={C.E} />
      </>);

    var main = deck(8, [
      { label: 'Closing Day', body: closed, ok: function () { return readOk('h8_patsy_closed'); }, err: 'Open Patsy&rsquo;s email in Mail first.' },
      { label: 'Seller Statement', body: cat(stmt, when('h8stmt', function () { return readOk('h8_patsy_stmt'); }, stmtForm)),
        ok: function () { return formOk('hs-stmt'); }, check: function () { if (readOk('h8_patsy_stmt')) caNewCheck('hs-stmt'); },
        err: function () { return readOk('h8_patsy_stmt') ? 'Some figures do not match the statement.' : 'Open Patsy&rsquo;s email in Mail first.'; } },
      { label: 'Wrap-up', body: cat(wrapTask, wrapReply,
          banner('h8done', function () { return replyOk('hs-wrapup', 'h8_raymond_wrap'); }, '<strong>Transaction complete:</strong> listing closed and archived.'),
          when('h8eval', function () { return replyOk('hs-wrapup', 'h8_raymond_wrap'); }, <>
            <div style={{ marginTop: '18px' }}>{evalBox}</div>
            <div className="tc-finish-bar">
              <div className="tc-finish-text"><strong>You finished the seller-side case.</strong><span>Go back to the case list to pick another case, or run this one again from the start.</span></div>
              <div className="tc-finish-actions">
                <button type="button" className="tc-finish-btn ghost" onClick={() => C.A.wfRestartCase()}>&#8635; Restart case</button>
                <button type="button" className="tc-finish-btn primary" onClick={() => C.A.wfReset()}>Exit simulator &rarr;</button>
              </div>
            </div>
          </>)),
        ok: function () { return replyOk('hs-wrapup', 'h8_raymond_wrap'); }, err: replyErr('Raymond') }
    ], null);

    return step(8, STEP_TITLES[8], 'Thu, Feb 12 – Tue, Feb 17, 2026',
      'The deed recorded. Reconcile the seller&rsquo;s statement and close the loop with Raymond.',
      main, side([['Status', 'Recorded Feb 12, 2026'], ['Net proceeds', '$825,098.47']], sideDocs(8, ['sellerStmt', 'cda', 'commission', 'vp', 'coc', 'qs', 'closingPkg', 'sco2', 'rr2']), sideContacts(8)), true);
  }

  return [caNewStep4, caNewStep5, caNewStep6, caNewStep7];
}

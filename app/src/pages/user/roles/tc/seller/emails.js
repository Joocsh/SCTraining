/* ══════════════════════════════════════════════════════════
   The case's emails (TC_EMAILS of tc-ca-seller-case.js). The functions
   in them read the case (C), so the list is made with the case.
   ══════════════════════════════════════════════════════════ */
import { CONTACTS } from './data.js';

export function makeEmails(C) {
  const g = C.g;
  function onRead() { if (typeof g.caNewRefresh === 'function') g.caNewRefresh(); }
  function em(o) {
    var c = CONTACTS[o.from] || {};
    o.senderKey = o.from;
    o.senderName = o.senderName || (o.from === 'tc' ? 'You (Maria, TC)' : (c.label || c.name));
    o.avatarInitials = c.initials;
    o.avatarBg = c.color;
    o.stepIdx = o.step - 1;
    o.stepNum = o.step;
    o.folder = o.folder || 'inbox';
    /* inbox mail only exists once it is delivered: slots when their phase
       is on screen, replies a few seconds after the email they answer */
    if (o.folder === 'inbox') o.slot = true;
    return o;
  }
  return [
    /* ── Step 1 · New listing ── */
    em({ id: 'h1_ben_intro', step: 1, from: 'ben', replyKey: 'hs-intake-info', replyWhen: function () { return C.pickOk('hs-p-missing'); },
      subject: 'New listing: 8638 Hollywood Blvd (Raymond Philips)',
      snip: 'Emily and I are signing Raymond tomorrow. Please open the listing file today.', time: 'Oct 21 · 4:10 PM' }),
    em({ id: 'h1_sent_info', step: 1, from: 'tc', folder: 'sent', composeKey: 'hs-intake-info',
      subject: '8638 Hollywood Blvd listing file: a few items before the RLA', snip: '', time: 'Oct 21 · 4:50 PM' }),
    em({ id: 'h1_ben_info', step: 1, from: 'ben', arrival: 'reply', afterKey: 'hs-intake-info', onRead: onRead,
      subject: 'Re: 8638 Hollywood Blvd listing file', snip: 'Here is everything. Loan is with Shellpoint; the house is vacant and staged.', time: 'Oct 21 · 5:15 PM' }),

    /* ── Step 2 · Listing agreement & MLS launch ── */
    em({ id: 'h2_ben_terms', step: 2, from: 'ben',
      subject: 'RLA terms: 8638 Hollywood Blvd (signing today)', snip: 'Here are the terms for the RLA. Raymond signs in DocuSign this afternoon.', time: 'Oct 22 · 8:30 AM' }),
    em({ id: 'h2_ben_signed', step: 2, from: 'ben', arrival: 'reply', onRead: onRead,
      waitWhen: function () { return !!C.run()['zf_submitted_hs-zf']; },
      waitText: 'Listing package sent to Raymond through DocuSign&hellip;',
      subject: 'Signed: 8638 Hollywood Blvd listing package', snip: 'Raymond signed everything. Please set up SkySlope.', time: 'Oct 22 · 3:20 PM' }),
    em({ id: 'h2_emily_live', step: 2, from: 'emily',
      subject: 'We are LIVE: 8638 Hollywood Blvd (MLS# 25620067)', snip: 'Active on TheMLS and CLAW as of this morning. Showing instructions inside.', time: 'Nov 20 · 10:05 AM' }),
    em({ id: 'h2_ben_expire', step: 2, from: 'ben', replyKey: 'hs-expire',
      subject: 'Listing dates in SkySlope', snip: 'We went live today. Which expiration date did you calendar?', time: 'Nov 20 · 11:30 AM' }),
    em({ id: 'h2_sent_expire', step: 2, from: 'tc', folder: 'sent', composeKey: 'hs-expire', subject: 'Re: Listing dates in SkySlope', snip: '', time: 'Nov 20 · 11:50 AM' }),
    em({ id: 'h2_ben_expire_ok', step: 2, from: 'ben', arrival: 'reply', afterKey: 'hs-expire', onRead: onRead,
      subject: 'Re: Listing dates in SkySlope', snip: 'Good catch. I will ask Raymond about an amendment.', time: 'Nov 20 · 12:15 PM' }),

    /* ── Step 3 · Offer & counter offers ── */
    em({ id: 'h3_craig_offer', step: 3, from: 'craig',
      subject: 'Offer: 8638 Hollywood Blvd (844 LLC, all cash)', snip: 'Attached is my buyer’s all-cash offer at $2,000,000 with a fast close.', time: 'Jan 23 · 6:40 PM' }),
    em({ id: 'h3_raymond_q', step: 3, from: 'raymond', replyKey: 'hs-take-reply',
      subject: 'The offer', snip: 'Ben sent me the offer. Honestly, should I just take the $2M?', time: 'Jan 24 · 9:15 AM' }),
    em({ id: 'h3_sent_take', step: 3, from: 'tc', folder: 'sent', composeKey: 'hs-take-reply',
      subject: 'Re: The offer', snip: '', time: 'Jan 24 · 9:40 AM' }),
    em({ id: 'h3_raymond_take', step: 3, from: 'raymond', arrival: 'reply', afterKey: 'hs-take-reply', onRead: onRead,
      subject: 'Re: The offer', snip: 'Makes sense. I will talk it through with Ben and Emily.', time: 'Jan 24 · 10:05 AM' }),
    em({ id: 'h3_ben_sco1', step: 3, from: 'ben',
      subject: 'SCO No. 1 terms: 8638 Hollywood Blvd', snip: 'Raymond wants to counter. Please prepare SCO No. 1 with Addendum No. 1.', time: 'Jan 25 · 6:30 PM' }),
    em({ id: 'h3_craig_bco', step: 3, from: 'craig',
      subject: 'Buyer Counter Offer No. 1: 8638 Hollywood Blvd', snip: 'My buyer countered at $2,050,000. Details inside.', time: 'Jan 26 · 2:10 PM' }),
    em({ id: 'h3_ben_sco2', step: 3, from: 'ben',
      subject: 'SCO No. 2 and ETA No. 1: 8638 Hollywood Blvd', snip: 'Raymond takes $2,050,000 but not the 2.5%. Please prepare SCO No. 2 and the extension.', time: 'Jan 27 · 8:45 AM' }),
    em({ id: 'h3_craig_accept', step: 3, from: 'craig',
      subject: 'ACCEPTED: SCO No. 2 and ETA No. 1 signed', snip: 'We have a deal at $2,050,000. The extension is signed too.', time: 'Jan 28 · 2:15 PM' }),

    /* ── Step 4 · Escrow & deposit ── */
    em({ id: 'h4_sent_escrow', step: 4, from: 'tc', folder: 'sent', composeKey: 'hs-escrow-open',
      subject: 'Escrow opening: 8638 Hollywood Blvd (Philips / 844 LLC)', snip: '', time: 'Jan 28 · 3:30 PM' }),
    em({ id: 'h4_patsy_open', step: 4, from: 'patsy', arrival: 'reply', afterKey: 'hs-escrow-open', onRead: onRead,
      subject: 'Re: Escrow opening: 8638 Hollywood Blvd', snip: 'Escrow 004274-PA is open. Title is Fidelity National Title.', time: 'Jan 28 · 4:05 PM' }),
    em({ id: 'h4_patsy_emd', step: 4, from: 'patsy',
      subject: 'Deposit received: 004274-PA', snip: 'The earnest money came in by wire this morning. Receipt attached.', time: 'Jan 29 · 11:20 AM' }),
    em({ id: 'h4_raymond_frr', step: 4, from: 'raymond', replyKey: 'hs-frr',
      subject: 'What is this federal reporting form?', snip: 'Do I have to report something to the government?', time: 'Jan 29 · 2:00 PM' }),
    em({ id: 'h4_sent_frr', step: 4, from: 'tc', folder: 'sent', composeKey: 'hs-frr', subject: 'Re: What is this federal reporting form?', snip: '', time: 'Jan 29 · 2:25 PM' }),
    em({ id: 'h4_raymond_frr_ok', step: 4, from: 'raymond', arrival: 'reply', afterKey: 'hs-frr', onRead: onRead,
      subject: 'Re: What is this federal reporting form?', snip: 'Got it, that makes me feel better.', time: 'Jan 29 · 3:00 PM' }),

    /* ── Step 5 · Seller disclosures ── */
    em({ id: 'h5_ben_disc', step: 5, from: 'ben', replyKey: 'hs-disc',
      subject: 'Disclosure package to Compass tonight', snip: 'Raymond just signed the disclosures. Please get the full package to Craig tonight.', time: 'Jan 29 · 7:10 PM' }),
    em({ id: 'h5_sent_disc', step: 5, from: 'tc', folder: 'sent', composeKey: 'hs-disc',
      subject: 'Seller disclosures: 8638 Hollywood Blvd', snip: '', time: 'Jan 29 · 7:40 PM' }),
    em({ id: 'h5_craig_disc', step: 5, from: 'craig', arrival: 'reply', afterKey: 'hs-disc', onRead: onRead,
      subject: 'Re: Seller disclosures: 8638 Hollywood Blvd', snip: 'Received. We will send them for signature tonight.', time: 'Jan 29 · 8:05 PM' }),

    /* ── Step 6 · Inspections & repair negotiation ── */
    em({ id: 'h6_craig_access', step: 6, from: 'craig', replyKey: 'hs-access',
      subject: 'Inspection: gas is off, garage locked', snip: 'Our inspector could not finish yesterday. We need gas, a thermostat and the garage.', time: 'Jan 30 · 9:15 AM' }),
    em({ id: 'h6_sent_access', step: 6, from: 'tc', folder: 'sent', composeKey: 'hs-access',
      subject: 'Access items for the buyer’s inspection: 8638 Hollywood Blvd', snip: '', time: 'Jan 30 · 9:40 AM' }),
    em({ id: 'h6_raymond_access', step: 6, from: 'raymond', arrival: 'reply', afterKey: 'hs-access', onRead: onRead,
      subject: 'Re: Access items for the buyer’s inspection', snip: 'SoCalGas can come Monday. I will leave the garage remote in the lockbox.', time: 'Jan 30 · 11:00 AM' }),
    em({ id: 'h6_craig_rr1', step: 6, from: 'craig',
      subject: 'Request for Repair No. 1: 8638 Hollywood Blvd', snip: 'Repair all major concerns or a $50,000 credit, plus gas, thermostat and garage.', time: 'Jan 30 · 5:20 PM' }),
    em({ id: 'h6_raymond_q', step: 6, from: 'raymond', replyKey: 'hs-rr-reply',
      subject: 'Should I just give them the $50K?', snip: 'I want this closed. Should I just agree to everything?', time: 'Feb 1 · 11:00 AM' }),
    em({ id: 'h6_sent_rrq', step: 6, from: 'tc', folder: 'sent', composeKey: 'hs-rr-reply', subject: 'Re: Should I just give them the $50K?', snip: '', time: 'Feb 1 · 11:20 AM' }),
    em({ id: 'h6_raymond_rrq_ok', step: 6, from: 'raymond', arrival: 'reply', afterKey: 'hs-rr-reply', onRead: onRead,
      subject: 'Re: Should I just give them the $50K?', snip: 'OK, I will wait for Ben and Emily.', time: 'Feb 1 · 11:45 AM' }),
    em({ id: 'h6_craig_crb', step: 6, from: 'craig',
      subject: 'RR No. 2 accepted and CR-B No. 1 signed', snip: 'My buyer accepted the $15,000 and the repair addendum and removed contingencies.', time: 'Feb 6 · 10:15 AM' }),
    em({ id: 'h6_sent_repairs', step: 6, from: 'tc', folder: 'sent', composeKey: 'hs-repairs',
      subject: 'Repairs due before the walk-through: 8638 Hollywood Blvd', snip: '', time: 'Feb 6 · 11:00 AM' }),
    em({ id: 'h6_raymond_repairs', step: 6, from: 'raymond', arrival: 'reply', afterKey: 'hs-repairs', onRead: onRead,
      subject: 'Re: Repairs due before the walk-through', snip: 'My handyman starts Saturday. I will send receipts.', time: 'Feb 6 · 1:20 PM' }),

    /* ── Step 7 · Title, payoff & pre-closing ── */
    em({ id: 'h7_patsy_prelim', step: 7, from: 'patsy',
      subject: 'Preliminary report: 8638 Hollywood Blvd (004274-PA)', snip: 'Prelim attached. A few items we need to clear with the seller.', time: 'Feb 6 · 1:30 PM' }),
    em({ id: 'h7_sent_si', step: 7, from: 'tc', folder: 'sent', composeKey: 'hs-si',
      subject: 'Title items to clear: 8638 Hollywood Blvd', snip: '', time: 'Feb 6 · 2:15 PM' }),
    em({ id: 'h7_raymond_si', step: 7, from: 'raymond', arrival: 'reply', afterKey: 'hs-si', onRead: onRead,
      subject: 'Re: Title items to clear: 8638 Hollywood Blvd', snip: 'Statement of Information is done. Those judgments are not me.', time: 'Feb 6 · 5:00 PM' }),
    em({ id: 'h7_ingrid_ac', step: 7, from: 'ingrid',
      subject: 'SkySlope audit: agency confirmation on 8638 Hollywood Blvd', snip: 'The RPA confirms dual agency on every line. We need it corrected.', time: 'Feb 9 · 8:45 AM' }),
    em({ id: 'h7_sent_ac', step: 7, from: 'tc', folder: 'sent', composeKey: 'hs-ac',
      subject: 'Agency confirmation (AC) for signature: 8638 Hollywood Blvd', snip: '', time: 'Feb 9 · 9:05 AM' }),
    em({ id: 'h7_craig_ac', step: 7, from: 'craig', arrival: 'reply', afterKey: 'hs-ac', onRead: onRead,
      subject: 'Re: Agency confirmation (AC) for signature', snip: 'Good catch. Puneet signed the AC for the LLC this morning.', time: 'Feb 10 · 10:30 AM' }),
    em({ id: 'h7_phish', step: 7, from: 'raymond',
      subject: 'FW: Action required: seller proceeds (004274-PA)', snip: 'Escrow wants my bank details for the proceeds. Is this OK to fill out?', time: 'Feb 10 · 4:12 PM' }),
    em({ id: 'h7_sent_wire', step: 7, from: 'tc', folder: 'sent', composeKey: 'hs-wire',
      subject: 'Do not send your bank details: 8638 Hollywood Blvd', snip: '', time: 'Feb 10 · 4:25 PM' }),
    em({ id: 'h7_patsy_wire', step: 7, from: 'patsy', arrival: 'reply', afterKey: 'hs-wire', onRead: onRead,
      subject: 'Re: Do not send your bank details: 8638 Hollywood Blvd', snip: 'That did not come from us. I will take Raymond’s instructions by phone.', time: 'Feb 10 · 4:50 PM' }),

    /* ── Step 8 · Closing & reconciliation ── */
    em({ id: 'h8_patsy_closed', step: 8, from: 'patsy',
      subject: 'RECORDED: 8638 Hollywood Blvd has closed (004274-PA)', snip: 'The deed recorded today. Congratulations to everyone.', time: 'Feb 12 · 3:45 PM' }),
    em({ id: 'h8_patsy_stmt', step: 8, from: 'patsy',
      subject: 'Seller’s final settlement statement: 004274-PA', snip: 'Final statement and commission disbursement attached.', time: 'Feb 17 · 11:00 AM' }),
    em({ id: 'h8_sent_wrap', step: 8, from: 'tc', folder: 'sent', composeKey: 'hs-wrapup',
      subject: 'Closed: 8638 Hollywood Blvd, your final numbers', snip: '', time: 'Feb 17 · 2:00 PM' }),
    em({ id: 'h8_raymond_wrap', step: 8, from: 'raymond', arrival: 'reply', afterKey: 'hs-wrapup', onRead: onRead,
      subject: 'Re: Closed: 8638 Hollywood Blvd, your final numbers', snip: 'Thank you, Maria. This was painless.', time: 'Feb 17 · 3:10 PM' })
  ];
}

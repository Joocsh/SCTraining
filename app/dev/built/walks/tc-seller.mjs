/* The Transaction Coordinator's California seller case (8638 Hollywood Blvd)
   from start to end (see ../walk.mjs): the hub, Case Simulator, California,
   the Hollywood card and every step — wrong turns first (Next too early,
   wrong forms, wrong picks, every check of the send button, wrong
   templates), Mail (read, side by side, drafts, replies, the contact
   suggestions), zipForm and SkySlope (a wrong document dragged, then the
   right ones), the sidebar, the documents, Ask Ben, the notepad, Reset
   Case, exit and start again; seller-exit leaves from the finish bar. */
export const page = '/roles/transaction-coordinator.html';
const f = (sel, value) => ({ do: 'fill .*' + sel + '[ .\\[]', value });
const p = (sel, v) => 'pick .*' + sel + '[ .\\[].*=' + v + '$';
const drag = (doc, slot) => '^drag [^\u21d2]*data-doc=' + doc + ' [^\u21d2]*\u21d2 [^\u21d2]*#hs-ss-drop-' + slot + '\\.wf-ss-dropzone \\[';
const EXPIRE = "Hi Ben,\n\nI calendared 04/21/2026, the firm end date in the RLA. Six months from going Active would be 05/20/2026, so the two terms don't match. If Raymond wants the later date, we need a signed amendment to the listing period; until then I am keeping 04/21/2026 in SkySlope.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency";
const TAKE = "Hi Ray,\n\nThat is a great question, and it is one for you to decide with Ben and Emily. They can walk you through the offer, the cash terms and your options, and I have asked them to call you today at 4:00 PM.\n\nOnce you decide, I will prepare the paperwork and keep every deadline on track.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency";
const BODY = (who, what) => 'Hi ' + who + ',\n\n' + what + '\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency';
const mail = (key, to, cc, subj, body) => [f('#wf-' + key + '-to', to), f('#wf-' + key + '-cc', cc), f('#wf-' + key + '-subj', subj), f('#wf-' + key + '-body', body), 'wf-' + key + '-body-btn'];
const RAY = 'Raymond Philips <raymond.philips@email.com>', BEN = 'Ben Belack <bbelack@theagencyre.com>', EMILY = 'Emily Cavan <emily.cavan@theagencyre.com>';
const PATSY = 'Patsy Addy <patsy@closedescrow.com>', CRAIG = 'Craig Strong <craig.strong@compass.com>';
const BEN_INFO = "Hi Ben,\n\nI opened the listing file for 8638 Hollywood Blvd (APN 5559-025-014, owner of record Raymond Philips, built 1958). Before the RLA and the MLS input I need:\n\n1. Raymond's email and cell for DocuSign\n2. Who services his mortgage, for the payoff later\n3. Occupancy and showing instructions\n4. Whether the guest apartment is rented\n\nThanks,\nMaria Rodriguez\nTransaction Coordinator, The Agency";
const steps = [
  { wait: 600 }, 'rh-cta', 'mls-state-card.st-ca', 'wf-card-cta-btn', { wait: 1000 },
  'tc-mail-notice-btn', { wait: 500 }, 'tc-mail-close', 'tc-mail-receipt-btn', { wait: 300 },
  'tc-mail-dock-link', 'tc-mail-close', 'tc-mail-receipt-btn', 'tc-mail-dock-close',
  'bc-s1-p0-next', { wait: 300 },
  /* file setup: Next too early, a street with no parcels, the wrong parcel, a wrong form, then right */
  'bc-s1-p1-next',
  f('#hs-apn-q', 'Sunset Blvd'), 'tc-apn-search>button.mh-btn',
  f('#hs-apn-q', '8638 Hollywood'), 'tc-apn-pick.*§2', 'tc-apn-pick.*Select$',
  f('#hs-file-0', '5559-025-013'), p('#hs-file-1', 'trust'), p('#hs-file-2', 'weho'), f('#hs-file-3', '1962'), f('#hs-file-4', '2198000'),
  'bc-s1-p1-next', '#hs-file-show',
  f('#hs-file-0', '5559-025-014'), p('#hs-file-1', 'individual'), p('#hs-file-2', 'la'), f('#hs-file-3', '1958'),
  'bc-s1-p1-next', { wait: 300 },
  /* missing info: a wrong pick, try again, then right */
  'mh-chip.*email and phone', 'mh-chip.*Social Security', 'bc-s1-p2-next', 'mh-btn.*Try again',
  'mh-chip.*Social Security', 'mh-chip.*services his mortgage', 'mh-chip.*Occupancy', 'mh-chip.*guest apartment',
  'bc-s1-p2-next', { wait: 300 },
  /* email Ben: every check of the send button, a draft kept and continued, the contact suggestions */
  'mh-btn.*Write email in Mail', { wait: 300 }, 'wf-hs-intake-info-body-btn',
  f('#wf-hs-intake-info-to', 'Raymond Philips <raymond.philips@email.com>'), 'wf-hs-intake-info-body-btn',
  'tc-mail-discard', 'tc-mail-close', 'mh-btn.*Write email in Mail', 'tc-mail-discard', 'tc-mail-folder.*Draft', { wait: 300 },
  f('#wf-hs-intake-info-to', 'Ben'), { wait: 300 }, 'wf-contact-option.*Ben Belack',
  f('#wf-hs-intake-info-cc', 'Raymond Philips'), { wait: 300 }, 'wf-hs-intake-info-body-btn',
  f('#wf-hs-intake-info-cc', ''), 'wf-hs-intake-info-body-btn',
  f('#wf-hs-intake-info-subj', 'A few items'), 'wf-hs-intake-info-body-btn',
  f('#wf-hs-intake-info-subj', '8638 Hollywood Blvd listing file: a few items before the RLA'), 'wf-hs-intake-info-body-btn',
  f('#wf-hs-intake-info-body', 'Hi Ben, a few items please.'), 'wf-hs-intake-info-body-btn',
  f('#wf-hs-intake-info-body', BEN_INFO), 'wf-hs-intake-info-body-btn', { wait: 4500 },
  'tc-mail-toast-open', 'tc-mail-folder.*Sent', 'tc-mail-item.*To: Ben', 'tc-mail-folder.*Inbox', 'tc-mail-close',
  /* the side panel, the step's documents, Ask Ben and the notepad */
  'tc-rail-btn.*data-tab=facts', 'tc-rail-btn.*data-tab=contacts', 'tc-rail-btn.*data-tab=inbox',
  'tc-rail-toggle-btn', 'tc-rail-toggle-btn', 'tc-rail-btn.*data-tab=docs', { wait: 300 },
  'wf-hint-fab', { wait: 300 }, 'wf-hint-btn-0', 'wf-hint-btn-2', 'wf-hint-btn-0', 'wf-hint-panel-close',
  'wf-notes-fab', f('#wf-notes-textarea', 'APN 5559-025-014'), 'wf-notes-panel-close', 'tc-step-docs-chip',
  'tc-doc-item.mh-doc.*data-doc=mls', { wait: 500 }, 'wf-doc-modal-max', 'wf-doc-modal-close',
  'bc-s1-p3-next', 'wf-nav-btn.primary.*Continue to Step 2', { wait: 600 },
  /* ── Step 2: the RLA in zipForm ── */
  'tc-mail-notice-btn', { wait: 300 }, 'tc-mail-close', 'bc-s2-p0-next', { wait: 300 },
  'hs-zf-lp-btn', 'hs-zf-lp-cb-0', 'hs-zf-lp-cb-1', 'hs-zf-lp-cb-2', 'hs-zf-lp-cb-3', 'hs-zf-lp-cb-4', 'hs-zf-lp-cb-5',
  'hs-zf-lp-cb-6', 'hs-zf-lp-cb-7', 'hs-zf-lp-cb-8', 'hs-zf-lp-cb-9\\b', 'hs-zf-lp-btn', 'hs-zf-lp-cb-9\\b', 'hs-zf-lp-btn', { wait: 300 },
  'zf-apply-card-btn.primary', { wait: 300 },
  f('#hs-zf-0-0', 'Raymond Phillips'), f('#hs-zf-0-1', '8638 Hollywood Blvd'), f('#hs-zf-0-2', 'West Hollywood'), f('#hs-zf-0-3', 'Los Angeles'),
  f('#hs-zf-0-4', '90069'), f('#hs-zf-0-5', '5559-025-014'), { wait: 300 },
  f('#hs-zf-0-0', 'Raymond Philips'), f('#hs-zf-0-2', 'Los Angeles'),
  f('#hs-zf-1-0', '10/22/2025'), f('#hs-zf-1-1', '04/21/2026'), f('#hs-zf-1-2', '2198000'),
  f('#hs-zf-2-0', '2.5'), f('#hs-zf-2-1', '1'), f('#hs-zf-2-2', '180'),
  p('#hs-zf-3-0', 'crmls'), p('#hs-zf-3-0', 'themls_claw'), p('#hs-zf-3-1', 'mls'), p('#hs-zf-3-2', 'seller5'), p('#hs-zf-3-3', 'present'),
  'hs-zf-submit-btn', { wait: 1700 }, { wait: 5500 },
  'zf-apply-card-btn.secondary', { wait: 300 }, 'hs-zf-doc-close-btn', 'tc-mail-toast-open', 'tc-mail-close', 'bc-s2-p1-next', { wait: 300 },
  /* ── SkySlope ── */
  'hs-ss-tab-1', 'hs-ss-create-btn',
  f('#hs-ss-f-0', '8638 Hollywood Blvd, Los Angeles, CA 90069'), f('#hs-ss-f-1', '5559-025-014'), f('#hs-ss-f-2', 'Raymond Phillips'),
  f('#hs-ss-f-3', '2198000'), f('#hs-ss-f-4', '10/22/2025'), f('#hs-ss-f-5', '04/21/2026'), f('#hs-ss-f-6', 'Seller side (listing)'),
  'hs-ss-create-btn', f('#hs-ss-f-2', 'Raymond Philips'), 'hs-ss-create-btn', { wait: 1500 },
  drag('lad', 'rla'), { wait: 600 }, drag('rla', 'rla'), drag('bca', 'bca'), drag('mlsa', 'mlsa'), drag('sa', 'sa'), { wait: 300 },
  'hs-ss-submit-btn', 'wf-ss-detach-btn', 'hs-ss-tab-0', 'hs-ss-tab-1',
  'hs-ss-drop-ad.*wf-ss-link-btn', 'hs-ss-drop-prbs.*wf-ss-link-btn', 'hs-ss-drop-dia.*wf-ss-link-btn', 'hs-ss-drop-fhda.*wf-ss-link-btn',
  'hs-ss-drop-ccpa.*wf-ss-link-btn', 'hs-ss-drop-aba.*wf-ss-link-btn', 'hs-ss-drop-lad.*wf-ss-link-btn', 'hs-ss-drop-rla.*wf-ss-link-btn',
  { wait: 4600 }, 'hs-ss-submit-btn', { wait: 300 }, 'bc-s2-p2-next', { wait: 300 },
  /* MLS launch: a wrong template, the right one with its [brackets] left, then complete */
  'tc-mail-notice-btn', 'tc-mail-close', 'tc-mail-notice-btn', 'tc-mail-close',
  'mh-btn.*Write email in Mail', { wait: 300 }, 'wf-hs-expire-body-btn',
  p('#wf-hs-expire-tpl', '0'), 'wf-hs-expire-body-btn', p('#wf-hs-expire-tpl', '3'),
  f('#wf-hs-expire-to', 'Ben Belack <bbelack@theagencyre.com>'), f('#wf-hs-expire-cc', 'Emily Cavan <emily.cavan@theagencyre.com>'),
  f('#wf-hs-expire-subj', 'Re: Listing dates in SkySlope'), 'wf-hs-expire-body-btn',
  f('#wf-hs-expire-body', EXPIRE), 'wf-hs-expire-body-btn', { wait: 4500 },
  'tc-mail-toast-open', 'tc-mail-close', 'wf-nav-btn.primary.*Continue to Step 3', { wait: 600 },
  /* ── Step 3: the offer, the seller's question, two counters ── */
  'tc-mail-notice-btn', 'tc-mail-close',
  f('#hs-offer-0', '844 LLC'), f('#hs-offer-1', '2000000'), p('#hs-offer-2', 'cash'), f('#hs-offer-3', '60000'),
  f('#hs-offer-4', '02/06/2026'), p('#hs-offer-5', 'ok'), 'bc-s3-p0-next', '#hs-offer-show', p('#hs-offer-5', 'wrong'), 'bc-s3-p0-next', { wait: 300 },
  'tc-mail-notice-btn', 'tc-mail-close', 'mh-btn.*Write email in Mail', { wait: 300 },
  p('#wf-hs-take-reply-tpl', '0'), 'wf-hs-take-reply-body-btn', p('#wf-hs-take-reply-tpl', '2'),
  f('#wf-hs-take-reply-to', 'Raymond Philips <raymond.philips@email.com>'), f('#wf-hs-take-reply-cc', 'Ben Belack <bbelack@theagencyre.com>, Emily Cavan <emily.cavan@theagencyre.com>'),
  f('#wf-hs-take-reply-subj', 'Re: The offer'), f('#wf-hs-take-reply-body', TAKE), 'wf-hs-take-reply-body-btn', { wait: 4500 },
  'tc-mail-toast-open', 'tc-mail-close', 'bc-s3-p1-next', { wait: 300 },
  'tc-mail-notice-btn', 'tc-mail-close',
  f('#hs-sco1-0', '2085000'), f('#hs-sco1-1', '2.0'), p('#hs-sco1-2', 'before'), p('#hs-sco1-3', '24h'), f('#hs-sco1-4', 'Potted plants'),
  f('#hs-sco1-5', 'Closed Escrow'), f('#hs-sco1-6', '01/27/2026'), 'bc-s3-p2-next', { wait: 300 },
  'tc-mail-notice-btn', 'tc-mail-close', 'bc-s3-p3-next', 'tc-mail-notice-btn', 'tc-mail-close',
  f('#hs-sco2-0', '2050000'), f('#hs-sco2-1', '2.5'), p('#hs-sco2-2', 'none'), f('#hs-sco2-3', '61500'), f('#hs-sco2-4', '02/12/2026'),
  'bc-s3-p3-next', f('#hs-sco2-1', '2.0'), 'bc-s3-p3-next', { wait: 300 },
  'tc-mail-notice-btn', 'tc-mail-close', 'wf-nav-btn.primary.*Continue to Step 4', { wait: 600 },
  /* ── Step 4: the calendar, escrow, the deposit, the LLC buyer ── */
  f('#hs-dates-0', '01/28/2026'), f('#hs-dates-1', '01/31/2026'), f('#hs-dates-2', '02/06/2026'), f('#hs-dates-3', '02/06/2026'),
  'bc-s4-p0-next', f('#hs-dates-1', '02/02/2026'), f('#hs-dates-3', '02/12/2026'), 'bc-s4-p0-next', { wait: 300 },
  'mh-btn.*Write email in Mail', { wait: 300 },
  ...mail('hs-escrow-open', PATSY, BEN + ', ' + RAY, 'Escrow opening: 8638 Hollywood Blvd (Philips / 844 LLC)', BODY('Patsy', 'Please open escrow for 8638 Hollywood Blvd. The executed RPA, both counters and ETA No. 1 are attached.')),
  'mh-attach-chip.*Residential Purchase', { wait: 300 }, 'wf-doc-modal-close',
  f('#wf-hs-escrow-open-cc', BEN + ', ' + CRAIG), 'wf-hs-escrow-open-body-btn', { wait: 4500 },
  'tc-mail-toast-open', 'tc-mail-close', 'bc-s4-p1-next', { wait: 300 },
  'tc-mail-notice-btn', 'tc-mail-close',
  f('#hs-emd-0', '61500'), p('#hs-emd-1', '3'), p('#hs-emd-2', 'puneet'), f('#hs-emd-3', '01/29/2026'), p('#hs-emd-4', 'yes'),
  'bc-s4-p2-next', p('#hs-emd-2', 'coopable'), 'bc-s4-p2-next', { wait: 300 },
  'tc-mail-notice-btn', 'tc-mail-close', 'mh-btn.*Write email in Mail', { wait: 300 },
  p('#wf-hs-frr-tpl', '0'), 'wf-hs-frr-body-btn', p('#wf-hs-frr-tpl', '2'), 'wf-hs-frr-body-btn',
  ...mail('hs-frr', RAY, BEN, 'Re: What is this federal reporting form?', BODY('Ray', 'Nothing is wrong. The buyer is an LLC paying all cash, so escrow may report the transfer. Your attorney or CPA can answer legal or tax questions.')),
  { wait: 4500 }, 'tc-mail-toast-open', 'tc-mail-close', 'wf-nav-btn.primary.*Continue to Step 5', { wait: 600 },
  /* ── Step 5: the disclosure package ── */
  'tc-mail-notice-btn', 'tc-mail-close', 'bc-s5-p0-next', { wait: 300 },
  'mh-chip.*TDS and SPQ', 'mh-chip.*HOA documents', 'bc-s5-p1-next', 'mh-btn.*Try again', 'mh-chip.*HOA documents',
  'mh-chip.*Natural Hazard', 'mh-chip.*FHDS', 'mh-chip.*Lead-based', 'mh-chip.*Earthquake and hazards', 'mh-chip.*WCMD', 'mh-chip.*Listing agent AVID',
  'bc-s5-p1-next', { wait: 300 },
  'mh-chip.*Very High Fire', 'mh-chip.*landslide', 'mh-chip.*Interior painted', 'mh-chip.*Weed clearance', 'bc-s5-p2-next', { wait: 300 },
  'mh-btn.*Write email in Mail', { wait: 300 },
  ...mail('hs-disc', CRAIG, BEN, 'Seller disclosures: 8638 Hollywood Blvd', BODY('Craig', 'The seller disclosure package for 8638 Hollywood Blvd is attached. Please have your buyer sign and return it.')),
  { wait: 4500 }, 'tc-mail-toast-open', 'tc-mail-close', 'wf-nav-btn.primary.*Continue to Step 6', { wait: 600 },
  /* ── Step 6: access, two repair requests, the agreement, the repairs ── */
  'tc-mail-notice-btn', 'tc-mail-close', 'mh-btn.*Write email in Mail', { wait: 300 },
  ...mail('hs-access', RAY, BEN, 'Access items for the buyer inspection: 8638 Hollywood Blvd', BODY('Ray', 'The inspector needs the gas turned on, a working thermostat and garage access before Friday 2/6.')),
  { wait: 4500 }, 'tc-mail-toast-open', 'tc-mail-close', 'bc-s6-p0-next', { wait: 300 },
  'tc-mail-notice-btn', 'tc-mail-close', 'tc-mail-notice-btn', 'tc-mail-close', 'mh-btn.*Write email in Mail', { wait: 300 },
  p('#wf-hs-rr-reply-tpl', '0'), 'wf-hs-rr-reply-body-btn', p('#wf-hs-rr-reply-tpl', '3'),
  ...mail('hs-rr-reply', RAY, BEN + ', ' + EMILY, 'Re: Should I just give them the $50K?', BODY('Ray', 'That decision is yours with Ben and Emily; they will call you today. Your response is due before the contingency deadline.')),
  { wait: 4500 }, 'tc-mail-toast-open', 'tc-mail-close', 'bc-s6-p1-next', { wait: 300 },
  'tc-mail-notice-btn', 'tc-mail-close',
  f('#hs-rr-0', '50000'), f('#hs-rr-1', '40000'), f('#hs-rr-2', '40000'), f('#hs-rr-3', '17'), f('#hs-rr-4', '02/06/2026'), p('#hs-rr-5', 'yes'),
  'bc-s6-p2-next', '#hs-rr-show', f('#hs-rr-2', '15000'), 'bc-s6-p2-next', { wait: 300 },
  'mh-btn.*Write email in Mail', { wait: 300 },
  ...mail('hs-repairs', RAY, BEN, 'Repairs due before the walk-through: 8638 Hollywood Blvd', BODY('Ray', 'The 17 repairs in Addendum No. 1 must be done before the walk-through on 2/12 at 9:00 AM. Please send receipts.')),
  { wait: 4500 }, 'tc-mail-toast-open', 'tc-mail-close', 'wf-nav-btn.primary.*Continue to Step 7', { wait: 600 },
  /* ── Step 7: title, the seller's items, pre-closing, the agency fix, wire fraud ── */
  'tc-mail-notice-btn', 'tc-mail-close',
  p('#hs-prelim-0', 'single'), f('#hs-prelim-1', '1162000'), f('#hs-prelim-2', '928.51'), p('#hs-prelim-3', 'exact'), p('#hs-prelim-4', 'si'),
  'bc-s7-p0-next', p('#hs-prelim-3', 'similar'), 'bc-s7-p0-next', { wait: 300 },
  'mh-btn.*Write email in Mail', { wait: 300 },
  ...mail('hs-si', RAY, PATSY + ', ' + CRAIG, 'Title items to clear: 8638 Hollywood Blvd', BODY('Ray', 'Title needs your Statement of Information and the payoff details for Shellpoint before we can close.')),
  f('#wf-hs-si-cc', PATSY + ', ' + BEN), 'wf-hs-si-body-btn',
  { wait: 4500 }, 'tc-mail-toast-open', 'tc-mail-close', 'bc-s7-p1-next', { wait: 300 },
  'mh-chip.*Shellpoint payoff', 'mh-chip.*Statement of Information', 'mh-chip.*Unsecured tax liens', 'mh-chip.*LADWP', 'mh-chip.*City 9A',
  'mh-chip.*FIRPTA', 'mh-chip.*17 repairs', 'mh-chip.*Appraisal', 'bc-s7-p2-next', 'mh-btn.*Try again', 'mh-chip.*Appraisal', 'bc-s7-p2-next', { wait: 300 },
  'tc-mail-notice-btn', 'tc-mail-close', 'mh-btn.*Write email in Mail', { wait: 300 },
  ...mail('hs-ac', CRAIG, BEN, 'Agency confirmation (AC) for signature: 8638 Hollywood Blvd', BODY('Craig', 'The corrected agency confirmation is attached. Please have your buyer sign it so the file shows the right agency.')),
  { wait: 4500 }, 'tc-mail-toast-open', 'tc-mail-close', 'bc-s7-p3-next', { wait: 300 },
  'tc-mail-notice-btn', 'tc-mail-close', 'mh-btn.*Write email in Mail', { wait: 300 },
  ...mail('hs-wire', RAY, PATSY + ', ' + BEN, 'Do not send your bank details: 8638 Hollywood Blvd', BODY('Ray', 'Please do not reply to that email: it is a fake domain. Escrow will confirm wire instructions by phone only.')),
  { wait: 4500 }, 'tc-mail-toast-open', 'tc-mail-close', 'wf-nav-btn.primary.*Continue to Step 8', { wait: 600 },
  /* ── Step 8: closing, the seller's statement, the wrap-up ── */
  'tc-mail-notice-btn', 'tc-mail-close', 'bc-s8-p0-next', { wait: 300 }, 'tc-mail-notice-btn', 'tc-mail-close',
  f('#hs-stmt-0', '2050000'), f('#hs-stmt-1', '1087879.42'), f('#hs-stmt-2', '15000'), f('#hs-stmt-3', '51250'), f('#hs-stmt-4', '51250'),
  p('#hs-stmt-5', 'sco2'), f('#hs-stmt-6', '5000'), f('#hs-stmt-7', '825098.47'), 'bc-s8-p1-next', f('#hs-stmt-4', '41000'), 'bc-s8-p1-next', { wait: 300 },
  'mh-btn.*Write email in Mail', { wait: 300 },
  ...mail('hs-wrapup', RAY, BEN + ', ' + EMILY, 'Closed: 8638 Hollywood Blvd, your final numbers', BODY('Ray', 'Congratulations: the sale recorded on 2/12. Your net proceeds are $825,098.47; escrow holds $5,000 for brush clearance.')),
  { wait: 4500 }, 'tc-mail-toast-open', 'tc-mail-close', { wait: 600 },
  /* earlier steps from the pipeline, and back */
  'wf-pipe-step.*title=Step 3', { wait: 300 }, 'wf-pipe-step.*title=Step 8', { wait: 300 },
  'wf-hint-fab', 'wf-hint-panel-close',
  /* restart from the finish bar, reset the case, exit, start again */
  'tc-finish-btn.ghost', { wait: 600 }, 'title=Reset case to beginning', { wait: 600 },
  'tc-mail-notice-btn', 'tc-mail-close', 'tc-header-back-btn', { wait: 600 }, 'wf-card-cta-btn', { wait: 1000 },
  'tc-mail-notice-btn', 'tc-mail-close'
];

/* the same case to its end, then out through the finish bar's "Exit simulator" and in again */
const exit = [...steps.slice(0, steps.indexOf('wf-pipe-step.*title=Step 3')),
  'tc-finish-btn.primary', { wait: 600 }, 'wf-card-cta-btn', { wait: 1000 }, 'tc-mail-notice-btn', 'tc-mail-close'];

export const walks = { seller: steps, 'seller-exit': exit };

/* The Transaction Coordinator's California buyer case (1634 Benedict Canyon Dr) from start to end (see ../walk.mjs). */
export const page = '/roles/transaction-coordinator.html';

const next = (label) => 'wf-deck-next.*Next: ' + label;
const fill = (id, value) => ({ do: 'fill .*#' + id + '[. ]', value });
const pick = (id, v) => 'pick .*select#' + id + '[. ].*=' + v + '$';
const chip = (id, text) => '#' + id + '>div.mh-chips[^>]*>button.mh-chip[^ ]* \\[type=button\\] ' + text;

const F_bc_brbc = [fill('bc-brbc-0', 'The Agency'), fill('bc-brbc-1', '01/20/2026'), fill('bc-brbc-2', '02/19/2026'), pick('bc-brbc-3', 'exclusive'), fill('bc-brbc-4', 'Los Angeles County'), fill('bc-brbc-5', '2.500% of the acquisition price'), pick('bc-brbc-6', 'credit'), pick('bc-brbc-7', '90')];

const F_bc_apn = [fill('bc-apn-0', '4356-007-010'), pick('bc-apn-1', 'trust'), pick('bc-apn-2', 'la')];

const F_bc_zf = [
  fill('bc-zf-0-0', "Nilanthi Melony Mahaarachchi"),
  fill('bc-zf-0-1', "Senaka Mahaarachchi"),
  fill('bc-zf-0-2', "1634 Benedict Canyon Dr"),
  fill('bc-zf-0-3', "Beverly Hills"),
  fill('bc-zf-0-4', "Los Angeles"),
  fill('bc-zf-0-5', "90210"),
  fill('bc-zf-0-6', "4356-007-010"),
  fill('bc-zf-1-0', "$3,695,000.00"),
  fill('bc-zf-1-1', "$110,850.00"),
  fill('bc-zf-1-2', "$2,956,000.00"),
  fill('bc-zf-1-3', "7.000"),
  fill('bc-zf-1-4', "30"),
  fill('bc-zf-1-5', "02/02/2026"),
  fill('bc-zf-2-0', "21"),
  fill('bc-zf-2-1', "14"),
  fill('bc-zf-2-2', "12"),
  fill('bc-zf-2-3', "7"),
  fill('bc-zf-2-4', "7"),
  fill('bc-zf-3-0', "2.500"),
  pick('bc-zf-3-1', 'seller'),
  pick('bc-zf-3-2', 'waived'),
  pick('bc-zf-3-3', 'seller')
];
const tpl = (key, v) => 'pick .*select#wf-' + key + '-tpl[. ].*=' + v + '$';
const lp = (i) => 'input#bc-zf-lp-cb-' + i + ' ';

const F_bc_dates = [fill('bc-dates-0', '02/02/2026'), fill('bc-dates-1', '02/05/2026'), fill('bc-dates-2', '02/09/2026'), fill('bc-dates-3', '02/17/2026'), fill('bc-dates-4', '02/17/2026'), fill('bc-dates-5', '02/23/2026'), fill('bc-dates-6', '03/04/2026')];
const F_bc_emd = [fill('bc-emd-0', '$110,850.00'), fill('bc-emd-1', '400131'), fill('bc-emd-2', '2064-AS'), pick('bc-emd-3', 'melony'), pick('bc-emd-4', 'yes')];

const F_bc_ss = [fill('bc-ss-f-0', '1634 Benedict Canyon Dr, Beverly Hills, CA 90210'), fill('bc-ss-f-1', '4356-007-010'), fill('bc-ss-f-2', '$3,695,000'), fill('bc-ss-f-3', '02/02/2026'), fill('bc-ss-f-4', '03/04/2026'), fill('bc-ss-f-5', 'Next Door Escrow · 2064-AS'), fill('bc-ss-f-6', 'Buyer side')];

const drag = (doc, slot) => 'drag .*data-doc=' + doc + ' .*⇒ [^⇒]*>div#bc-ss-drop-' + slot + '\\.wf-ss-dropzone \\[data-slot';
const SLOTS = ['brbc', 'aba', 'lad', 'rpa', 'ad', 'prbs', 'bia', 'bhia', 'wfa', 'ta', 'frr', 'emd'];

const F_bc_rr = [fill('bc-rr-1', '$165,700.00'), fill('bc-rr-2', 'Mr. Speedy Plumber'), pick('bc-rr-3', 'cleanout'), pick('bc-rr-4', 'removal'), pick('bc-rr-5', '3day'), fill('bc-rr-0', '02/12/2026')];
const F_bc_crb = [fill('bc-crb-0', 'No. 2'), pick('bc-crb-1', 'all'), fill('bc-crb-3', '$95,000.00'), fill('bc-crb-2', '02/19/2026')];

const F_bc_prelim = [pick('bc-prelim-0', 'trustee'), pick('bc-prelim-1', '2'), fill('bc-prelim-2', '$3,090,000'), pick('bc-prelim-3', 'cert'), pick('bc-prelim-4', 'tbd')];
const after = (key) => [...mail(key), { wait: 4000 }, 'tc-mail-toast-open', 'tc-mail-close'];

const MAIL = {
  "bc-intake-info": { to: "Ben Belack <ben.belack@theagencyre.com>", cc: "", subj: "Mahaarachchi buyer file: a few items I need",
    body: "Hi Ben,\n\nThanks, I opened the Mahaarachchi buyer file and reviewed the Buyer Representation and Broker Compensation Agreement (exclusive, 01/20/2026 to 02/19/2026, Los Angeles County, 2.5%). I sent the Disclosure Regarding Real Estate Agency Relationship for signature.\n\nFor the file I need:\n1. Melony's and Senaka's emails and cell numbers for DocuSign and escrow\n2. Their full legal names and how they plan to take title\n\nThanks,\nMaria Rodriguez\nTransaction Coordinator, The Agency" },
  "bc-melony-reply": { to: "Melony Mahaarachchi <melony.mahaarachchi@email.com>", cc: "Ben Belack <ben.belack@theagencyre.com>", subj: "Re: Quick question before they answer", choice: "Loop in Ben", wrong: "Drop the appraisal contingency",
    body: "Hi Melony,\n\nI understand, you really want this house. Price and contingency strategy are questions for Ben, and I have copied him so he can call you this evening. What I can tell you is the timing: your offer is open until Monday at 10:00 AM.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
  "bc-escrow-open": { to: "Alicia Smith <alicia@nextdoorescrow.com>", cc: "Ben Belack <ben.belack@theagencyre.com>, Jonathan Adams <jonathan.adams@carolwoodre.com>", subj: "Escrow opening: 1634 Benedict Canyon Dr (Mahaarachchi / Cheringal Trust)", attach: ["rpa"],
    body: "Hi Alicia,\n\nPlease open escrow for the attached fully executed RPA:\n\n• Property: 1634 Benedict Canyon Dr, Beverly Hills, CA 90210 (APN 4356-007-010)\n• Buyers: Nilanthi Melony Mahaarachchi and Senaka Mahaarachchi\n• Seller: Michael Cheringal, Trustee of The Michael Cheringal Separate Property Trust dated December 18, 2024\n• Price: $3,695,000\n• Initial deposit: $110,850 by wire, due Thursday 2/5 (3 business days after acceptance on 2/2)\n• Loan: $2,956,000 conventional, JPMorgan Chase (Ryan Cho)\n• Close of escrow: Wednesday 3/4/2026\n• Title: Chicago Title\n\nPlease send me the escrow number, your opening package and the wiring instructions process for the buyers. Buyer contact information to follow through your secure portal.\n\nThank you,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
  "bc-lender": { to: "Ryan Cho <ryan.cho@chase.com>", cc: "Alicia Smith <alicia@nextdoorescrow.com>, Ben Belack <ben.belack@theagencyre.com>", subj: "Executed contract for Chase: 1634 Benedict Canyon Dr (Mahaarachchi)", attach: ["rpa"],
    body: "Hi Ryan,\n\nMelony and Senaka Mahaarachchi are in contract on 1634 Benedict Canyon Dr, Beverly Hills, CA 90210 (APN 4356-007-010). The fully executed RPA is attached.\n\n• Price: $3,695,000; loan $2,956,000 (80%), conventional, rate not to exceed 7.000%\n• Escrow: Next Door Escrow, Alicia Smith, escrow 2064-AS (copied here)\n• Title: Chicago Title, order FBSC2601151\n• Appraisal contingency: Tuesday 2/17\n• Loan contingency: Monday 2/23\n• Close of escrow: Wednesday 3/4/2026\n\nPlease let me know when the appraisal is ordered and send the loan documents to Alicia.\n\nThank you,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
  "bc-wire-reply": { to: "Melony Mahaarachchi <melony.mahaarachchi@email.com>", cc: "Ben Belack <ben.belack@theagencyre.com>", subj: "Re: Wiring the deposit this morning", choice: "Verify by phone with Alicia", wrong: "Confirm the account",
    body: "Hi Melony,\n\nI can't confirm wiring details by email. Please call Alicia at Next Door Escrow at (714) 264-7964, the number in her opening letter, and verify the instructions with her before you send anything. The deposit of $110,850 is due by Thursday, February 5.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
  "bc-tds": { to: "Ben Belack <ben.belack@theagencyre.com>", cc: "", subj: "Re: Is the TDS just a courtesy?", choice: "It was required", wrong: "Yes, trusts are exempt",
    body: "Hi Ben,\n\nNot quite. Under the Trust Advisory (TA 1A(2)), a trustee still owes a TDS when the trustee is a natural person, the trust is revocable and the trustee is a former owner or occupant. Michael bought the house in 2021 and put it in his own trust in December 2024, so the TDS was required, not a courtesy. The buyers can rely on it as a statutory disclosure.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
  "bc-disc-summary": { to: "Ben Belack <ben.belack@theagencyre.com>", cc: "", subj: "Seller disclosures received: 1634 Benedict Canyon Dr",
    body: "Hi Ben,\n\nCarolwood delivered the full disclosure package today (Friday 2/6). I have everything in the file.\n\nOne note: Jonathan said the trust was exempt from the TDS, but Michael owned the home before putting it in his trust, so the TDS is required under the Trust Advisory.\n\nReview of seller documents runs to Wednesday 2/11 (5 days after delivery); investigation contingency ends 2/17. I will send the buyers the DocuSign envelope for their signatures once you are ready to go over the disclosures with them.\n\nThanks,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
  "bc-disc-buyers": { to: "Melony Mahaarachchi <melony.mahaarachchi@email.com>, Senaka Mahaarachchi <senaka.mahaarachchi@email.com>", cc: "Ben Belack <ben.belack@theagencyre.com>", subj: "Seller disclosures to review and sign: 1634 Benedict Canyon Dr", attach: ["discPkg"],
    body: "Hi Melony and Senaka,\n\nThe seller's disclosure package for 1634 Benedict Canyon Dr is in a DocuSign envelope for both of you: the TDS and SPQ, the Natural Hazard Disclosure report, the lead-based paint disclosure, the hazard booklets and advisories, the listing agent's AVID and the historical reports from 2021.\n\nPlease read everything carefully. Ben will go over it with you tonight, so bring your questions to that call.\n\nYour review period for the seller documents runs to Wednesday 2/11, so please sign the receipts after your call with Ben.\n\nThank you,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
  "bc-access": { to: "Jonathan Adams <jonathan.adams@carolwoodre.com>", cc: "Ben Belack <ben.belack@theagencyre.com>", subj: "Inspection access: 1634 Benedict Canyon Dr",
    body: "Hi Jonathan,\n\nThe buyers' inspections for 1634 Benedict Canyon Dr. Could you approve access for:\n\n• Mon 2/9, 10:00 AM: sewer line scope\n• Mon 2/9, 1:00 PM: chimney\n• Tue 2/10, 9:00 AM: drainage and foundation\n• Tue 2/10, 1:00 PM: pool and spa\n• Wed 2/11, 10:00 AM: geotechnical review\n\nPlease confirm lockbox access and that gas, water and power are on. Let me know if the seller has any restrictions.\n\nThank you,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
  "bc-vendor-reply": { to: "Melony Mahaarachchi <melony.mahaarachchi@email.com>", cc: "Ben Belack <ben.belack@theagencyre.com>", subj: "Re: Can you pick the geologist for us?", choice: "Send options; they choose", wrong: "Book the office&rsquo;s usual firm",
    body: "Hi Melony,\n\nI can't choose the inspector for you, but I will send you and Ben a list of licensed geotechnical firms tonight. Once you pick one, I will schedule it and set up access with the listing agent. The investigation period ends Tuesday, February 17.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
  "bc-crb-reply": { to: "Melony Mahaarachchi <melony.mahaarachchi@email.com>", cc: "Ben Belack <ben.belack@theagencyre.com>", subj: "Re: Signing the contingency removal?", choice: "Explain the effect; connect them", wrong: "Tell her to sign",
    body: "Hi Melony,\n\nHere is what it means: once every contingency is removed, your $110,850 deposit could be at risk if the loan or the appraisal falls through. Whether to sign is your decision with Ben. I have asked him to call you tonight, and I am checking with Ryan where the loan and appraisal stand. The seller's response expires on Thursday, February 19.\n\nBest,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
  "bc-rr-deliver": { to: "Jonathan Adams <jonathan.adams@carolwoodre.com>, Alicia Smith <alicia@nextdoorescrow.com>", cc: "Ben Belack <ben.belack@theagencyre.com>", subj: "Executed RR No. 1, Addendum No. 1 and CR-B No. 2: 1634 Benedict Canyon Dr", attach: ["rr","crb"],
    body: "Hi Jonathan and Alicia,\n\nAttached are the fully executed documents for 1634 Benedict Canyon Dr (escrow 2064-AS):\n\n• RR No. 1 with the seller's response: $95,000 credit to the buyers at close\n• Addendum No. 1: Mr. Speedy Plumber to hydro-jet and scope the main sewer line and install a clean-out for the guest house line, with invoices and sign-offs, before final verification; photos come down now that contingencies are removed\n• CR-B No. 2: the buyers removed all contingencies, signed 2/19/2026\n\nAlicia, please amend the instructions for the $95,000 seller credit.\n\nThank you,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
  "bc-ins": { to: "Melony Mahaarachchi <melony.mahaarachchi@email.com>, Senaka Mahaarachchi <senaka.mahaarachchi@email.com>", cc: "Ben Belack <ben.belack@theagencyre.com>, Ryan Cho <ryan.cho@chase.com>", subj: "Insurance needed for Chase: 1634 Benedict Canyon Dr",
    body: "Hi Melony and Senaka,\n\nChase needs proof of homeowners insurance that covers fire before it can clear your loan to close. Because 1634 Benedict Canyon Dr is in a Very High Fire Hazard Severity Zone, the Aegis quote excludes fire, so Ryan needs:\n\n• A California FAIR Plan fire policy, and\n• The Aegis wrap policy for everything else,\nboth naming JPMorgan Chase as mortgagee.\n\nPlease have your insurance broker send the binders to Ryan Cho and to Alicia at Next Door Escrow by Friday 2/27 so we keep the 3/4 closing.\n\nBen, Ryan also noted that Chase can only apply seller credits up to the buyers' actual allowable closing costs (about $87,000 on the current estimate), so not all of the $95,000 may be usable.\n\nThank you,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
  "bc-sig": { to: "Senaka Mahaarachchi <senaka.mahaarachchi@email.com>, Melony Mahaarachchi <melony.mahaarachchi@email.com>", cc: "Ben Belack <ben.belack@theagencyre.com>", subj: "Signatures needed: 1634 Benedict Canyon Dr",
    body: "Hi Senaka and Melony,\n\nOur compliance review found two items that need your signatures before closing on Wednesday 3/4:\n\n1. Senaka: the Seller Property Questionnaire text overflow addendum (Melony signed it on 2/17)\n2. Both of you: the AVID envelope in DocuSign (Ben's and Jonathan's visual inspection disclosures)\n\nBoth envelopes are in your inboxes from DocuSign. Let me know if you can't find them and I'll resend.\n\nThank you,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
  "bc-vp": { to: "Jonathan Adams <jonathan.adams@carolwoodre.com>", cc: "Ben Belack <ben.belack@theagencyre.com>", subj: "Final verification of property condition: 1634 Benedict Canyon Dr",
    body: "Hi Jonathan,\n\nWe would like to schedule the buyers' final verification of property condition for 1634 Benedict Canyon Dr on Tuesday 3/3 at 10:00 AM, the day before closing.\n\nBefore then, please send the Mr. Speedy invoices and the sewer video for the work in Addendum No. 1 (hydro-jetting the main line and the new guest house clean-out), and confirm that gas, water and power will stay on.\n\nThank you,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
  "bc-wire-alert": { to: "Melony Mahaarachchi <melony.mahaarachchi@email.com>, Senaka Mahaarachchi <senaka.mahaarachchi@email.com>", cc: "Alicia Smith <alicia@nextdoorescrow.com>, Ben Belack <ben.belack@theagencyre.com>", subj: "STOP: do not wire funds: 1634 Benedict Canyon Dr",
    body: "Melony and Senaka,\n\nPlease DO NOT send any money based on that email. It is a fraud attempt:\n\n• It comes from nextdoor-escrows.com, not Next Door Escrow's real address (nextdoorescrow.com)\n• It changes the bank and asks you not to call\n• Next Door Escrow never changes wiring instructions by email\n\nBefore you wire your closing funds, call Alicia at (714) 264-7964, the same number you used for the deposit, and verify the instructions by phone. I have copied Alicia and Ben.\n\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
  "bc-comm-q": { to: "Alicia Smith <alicia@nextdoorescrow.com>", cc: "Ben Belack <ben.belack@theagencyre.com>", subj: "Commission wire question: 1634 Benedict Canyon Dr (2064-AS)",
    body: "Hi Alicia,\n\nThank you for the final statement. One question on escrow 2064-AS before I log the commission:\n\n• Compensation instructions (2/10): $92,375.00 to The Agency (2.5% of $3,695,000)\n• Outgoing wire (3/10): $91,975.00\n\nThat is a $400.00 difference. Could you send the breakdown for the deduction, or a correction if it was not intended?\n\nThank you,\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
  "bc-wrapup": { to: "Melony Mahaarachchi <melony.mahaarachchi@email.com>, Senaka Mahaarachchi <senaka.mahaarachchi@email.com>", cc: "Ben Belack <ben.belack@theagencyre.com>", subj: "Welcome home: 1634 Benedict Canyon Dr",
    body: "Dear Melony and Senaka,\n\nCongratulations: 1634 Benedict Canyon Dr is officially yours! The deed recorded on Wednesday, March 4, 2026.\n\nA few things after closing:\n• Supplemental property tax bill: the county will reassess the home at the new price and send a supplemental bill (see the SPT notice you signed). It is not paid through your loan impounds.\n• Insurance: keep both the California FAIR Plan and the Aegis wrap policy active, and watch the renewal dates.\n• Home warranty: the seller did not pay for one, but the First American plan you ordered through escrow covers you for one year from closing.\n• Brush clearance: the home is in a Very High Fire Hazard Severity Zone; LAFD inspects every year.\n• Please sign the AVID envelope in DocuSign if you haven't yet. It is the last item for our file.\n\nYour final closing statement and all signed documents are archived in our file. Ask me anytime if you need a copy.\n\nIt was a pleasure working with you.\nMaria Rodriguez\nTransaction Coordinator for Ben Belack, The Agency" },
};

/* write one email in Mail's compose: the fields, then Send */
const mail = (key) => {
  const c = MAIL[key], f = (k) => 'wf-' + key + '-' + k;
  return [fill(f('to'), c.to), ...(c.cc ? [fill(f('cc'), c.cc)] : []), fill(f('subj'), c.subj), fill(f('body'), c.body), 'button#wf-' + key + '-body-btn'];
};

export const walks = {
  canew: [
    { wait: 600 },
    'rh-cta', 'mls-state-card.st-ca', 'wf-card-cta-btn.*§2',
    /* step 1: the email in Mail (its attachment), then the agreement form */
    'tc-mail-notice-btn', 'tc-mail-attach-chip', 'wf-doc-modal-max', 'wf-doc-modal-close', 'tc-mail-close',
    next('Agreement'), next('Intake'),
    fill('bc-brbc-0', 'Compass'), 'mh-link.*Show what the file says', next('Intake'),
    ...[0, 3, 4, 5, 6, 7, 1, 2].map((i) => F_bc_brbc[i]), next('Intake'),
    chip('bc-p-intake', 'Affiliated'), chip('bc-p-intake', 'Buyer Representation'), next('Missing'),
    'bc-p-intake>div.mh-actions>button.mh-btn.*Try again', chip('bc-p-intake', 'Affiliated'), chip('bc-p-intake', 'Disclosure Regarding'), next('Missing'),
    chip('bc-p-missing', 'Buyers. emails'), chip('bc-p-missing', 'Full legal names'), next('Email Ben'),
    /* Next before the email is sent, then Mail's compose */
    next('File Summary'), 'Write email in Mail', 'Send & Submit',
    fill('wf-bc-intake-info-to', 'Ben'), 'wf-contact-option.*Ben Belack', fill('wf-bc-intake-info-cc', 'Melony Mahaarachchi <melony.mahaarachchi@email.com>'), 'Send & Submit',
    fill('wf-bc-intake-info-cc', ''), ...mail('bc-intake-info'),
    'View in Sent', 'tc-mail-close', { wait: 4000 }, 'tc-mail-toast-open', 'tc-mail-close',
    'tc-mail-receipt-btn.*View side by side', next('File Summary'), 'tc-mail-dock-close',
    'tc-rail-btn.*data-tab=docs', 'tc-rail-btn.*data-tab=contacts', 'tc-rail-btn.*data-tab=facts', 'tc-rail-btn.*data-tab=inbox',
    'Continue to Step 2',
    /* step 2: a locked pill, Ben's terms, then the county search (no match, the wrong parcel, the right one) */
    'bc-s2-pill-2', 'tc-mail-notice-btn', 'tc-mail-backdrop', next('Find the APN'), next('Write the RPA'),
    fill('bc-apn-q', 'Sunset Blvd'), fill('bc-apn-q', 'Benedict Canyon'), 'tc-apn-pick.*§2', next('Write the RPA'),
    'tc-apn-pick [^§]*$', fill('bc-apn-0', '4356-008-022'), next('Write the RPA'),
    ...F_bc_apn, next('Write the RPA'),
    /* zipForm: the forms for the offer (the RLA is wrong), then the RPA in its window */
    'bc-zf-lp-btn', lp(0), lp(10), 'bc-zf-lp-btn',
    lp(10), lp(1), lp(2), lp(3), lp(4), lp(5), lp(6), lp(7), lp(8), lp(9), 'bc-zf-lp-btn',
    'zf-apply-card-btn.primary.*Open RPA', fill('bc-zf-0-0', 'Melony Mahaarachchi'), 'bc-zf-doc-close-btn',
    'zf-apply-card-btn.primary.*Open RPA', ...F_bc_zf, 'bc-zf-submit-btn', { wait: 2000 }, 'zf-apply-card-btn.secondary.*View RPA', 'bc-zf-doc-close-btn', { wait: 4000 },
    'tc-mail-toast-x', 'tc-mail-notice-btn', 'tc-mail-close', next('Buyer Question'), 'tc-mail-notice-btn', 'tc-mail-close',
    'Write email in Mail', tpl('bc-melony-reply', 2), 'button#wf-bc-melony-reply-body-btn', tpl('bc-melony-reply', 1), ...mail('bc-melony-reply'),
    { wait: 4000 }, 'tc-mail-toast-open', 'tc-mail-close', 'Continue to Step 3',
    /* step 3: the contract calendar (one date off, then right), then escrow with the RPA attached */
    'tc-mail-notice-btn', 'tc-mail-close', ...F_bc_dates.slice(0, 6), fill('bc-dates-6', '03/03/2026'), next('Open Escrow'),
    'tc-rail-btn.*data-tab=facts', 'tc-rail-btn.*data-tab=facts', fill('bc-dates-6', '03/04/2026'), next('Open Escrow'), 'Write email in Mail',
    'mh-attach-chip.*Residential Purchase', 'wf-doc-modal-close', ...mail('bc-escrow-open'), { wait: 4000 }, 'tc-mail-toast-open', 'tc-mail-close',
    next('Lender'), 'Write email in Mail', ...mail('bc-lender'), { wait: 4000 }, 'tc-mail-toast-x', 'tc-mail-notice-btn', 'tc-mail-close', next('Wire Check'),
    'tc-mail-notice-btn', 'tc-mail-close', 'Write email in Mail',
    /* a draft saved and opened again */
    tpl('bc-wire-reply', 3), fill('wf-bc-wire-reply-subj', 'Wire'), 'tc-mail-discard', 'Write email in Mail', 'button#wf-bc-wire-reply-body-btn',
    tpl('bc-wire-reply', 2), ...mail('bc-wire-reply'), { wait: 4000 }, 'tc-mail-toast-open', 'tc-mail-close', next('Deposit'),
    'tc-mail-notice-btn', 'tc-mail-close', fill('bc-emd-0', '110,000'), next('SkySlope'), ...F_bc_emd, next('SkySlope'),
    /* SkySlope: the locked checklist, Create with nothing, then the details */
    'bc-ss-tab-1', 'bc-ss-create-btn', ...[0, 1, 2, 5, 6, 3, 4].map((i) => F_bc_ss[i]), 'bc-ss-create-btn', { wait: 1600 }, 'bc-ss-submit-btn', 'tc-rail-btn.*data-tab=docs',
    /* the wrong document on a slot, the right one, taken off, the click way, then all of them */
    drag('rpa', 'brbc'), { wait: 600 }, drag('brbc', 'brbc'), 'bc-ss-drop-brbc.*wf-ss-detach-btn', 'bc-ss-drop-brbc.*or click to assign', { wait: 600 },
    'tc-doc-item.*data-doc=brbc', 'wf-doc-modal-close',
    ...SLOTS.slice(1).map((k) => drag(k, k)), 'wf-ss-prev-btn', 'bc-ss-tab-1', 'bc-ss-submit-btn', { wait: 1600 },
    'Continue to Step 4',
    /* step 4: the disclosure package, the TDS question, then two emails */
    'tc-mail-notice-btn', 'tc-mail-close', next('Trust'), 'tc-mail-notice-btn', 'tc-mail-close', 'Write email in Mail',
    tpl('bc-tds', 0), 'button#wf-bc-tds-body-btn', tpl('bc-tds', 3), ...mail('bc-tds'), { wait: 4000 }, 'tc-mail-toast-open', 'tc-mail-close',
    next('Notify Ben'), next('Buyers'), 'Write email in Mail', ...mail('bc-disc-summary'), { wait: 4000 }, 'tc-mail-toast-open', 'tc-mail-close',
    next('Buyers'), 'Write email in Mail', 'mh-attach-chip', 'wf-doc-modal-close', ...mail('bc-disc-buyers'), { wait: 4000 }, 'tc-mail-toast-open', 'tc-mail-close',
    'Continue to Step 5',
    /* step 5: inspection access, the buyer's vendor question, the safety items */
    'tc-mail-notice-btn', 'tc-mail-close', 'Write email in Mail', ...mail('bc-access'), { wait: 4000 }, 'tc-mail-toast-open', 'tc-mail-close',
    next('Vendor'), 'tc-mail-notice-btn', 'tc-mail-close', 'Write email in Mail',
    tpl('bc-vendor-reply', 0), 'button#wf-bc-vendor-reply-body-btn', tpl('bc-vendor-reply', 3), ...mail('bc-vendor-reply'), { wait: 4000 }, 'tc-mail-toast-open', 'tc-mail-close',
    next('Findings'), 'tc-mail-notice-btn', 'tc-mail-close', 'Continue to Step 6', 'bc-p-safety>div.mh-actions>button.mh-btn.*Try again',
    chip('bc-p-safety', 'No GFCI'), chip('bc-p-safety', 'Caulking'), 'Continue to Step 6', 'bc-p-safety>div.mh-actions>button.mh-btn.*Try again',
    chip('bc-p-safety', 'Caulking'), chip('bc-p-safety', 'Pool gates'), chip('bc-p-safety', 'Missing smoke'), chip('bc-p-safety', 'Foil tape'), 'Continue to Step 6',
    /* step 6: RR No. 1 (the credit off, then right), the seller's response and the buyer's CR-B question */
    'tc-mail-notice-btn', 'tc-mail-close', fill('bc-rr-1', '$150,000'), next('Seller Response'), 'mh-link.*Show what the file says', ...F_bc_rr, next('Seller Response'),
    'tc-mail-notice-btn', 'tc-mail-close', 'tc-mail-notice-btn', 'tc-mail-close', 'Write email in Mail',
    tpl('bc-crb-reply', 3), 'button#wf-bc-crb-reply-body-btn', tpl('bc-crb-reply', 2), ...mail('bc-crb-reply'), { wait: 4000 }, 'tc-mail-toast-open', 'tc-mail-close',
    next('CR-B'), fill('bc-crb-0', 'No. 1'), 'Continue to Step 7', 'tc-rail-btn.*data-tab=facts', 'tc-rail-btn.*data-tab=facts', ...F_bc_crb,
    'Write email in Mail', ...mail('bc-rr-deliver'), { wait: 4000 }, 'tc-mail-toast-open', 'tc-mail-close', 'Continue to Step 7',
    /* step 7: the prelim, the pre-closing tracker, insurance, signatures, the walk-through, the wire fraud email */
    'tc-mail-notice-btn', 'tc-mail-close', pick('bc-prelim-0', 'individual'), next('Pre-Closing'), ...F_bc_prelim, next('Pre-Closing'),
    chip('bc-p-preclose', 'HOA estoppel'), next('Insurance'), 'bc-p-preclose>div.mh-actions>button.mh-btn.*Try again', chip('bc-p-preclose', 'HOA estoppel'),
    chip('bc-p-preclose', 'LAFD'), chip('bc-p-preclose', 'LADWP'), chip('bc-p-preclose', 'Certification of trust'), chip('bc-p-preclose', 'Payoff demands'),
    chip('bc-p-preclose', 'Buyers. written vesting'), chip('bc-p-preclose', 'Mr. Speedy'), next('Insurance'),
    'tc-mail-notice-btn', 'tc-mail-close', 'Write email in Mail', ...after('bc-ins'), next('Compliance'),
    'tc-mail-notice-btn', 'tc-mail-close', 'Write email in Mail', ...after('bc-sig'), next('Walk'),
    'Write email in Mail', ...after('bc-vp'), next('Wire'),
    'tc-mail-notice-btn', 'tc-mail-close', 'Write email in Mail', ...after('bc-wire-alert'), 'Continue to Step 8',
    /* step 8: closing day */
    'tc-mail-notice-btn', 'tc-mail-close', 'tc-step-docs-chip', next('Wrap-up'), 'Write email in Mail', ...after('bc-wrapup'),
    /* the hints and the notepad */
    'wf-hint-fab', 'wf-hint-btn-0', 'wf-hint-btn-1', 'wf-hint-panel-close',
    'wf-notes-fab', { do: 'fill .*#wf-notes-textarea', value: 'Escrow 2064-AS closes 3/4.' }, 'wf-notes-panel-close',
    /* back to an earlier step on the pipeline, then the end again */
    'wf-pipe-step.*Step 3:', 'wf-pipe-step.*Step 8:', 'tc-finish-btn.ghost.*Restart case', { wait: 600 },
    /* from the start again: out mid-way and back in (where it was), then Reset Case */
    'tc-rail-btn.*data-tab=inbox', 'tc-inbox-item.*data-id=e1_ben_intro', 'tc-mail-folder.*Sent', '?tc-mail-folder.*Draft', 'tc-mail-folder.*Inbox', 'tc-mail-close',
    next('Agreement'), 'wf-deck-prev.*Ben', 'tc-mail-receipt-btn.*View side by side', 'tc-mail-dock-link', 'tc-mail-close',
    next('Agreement'), 'tc-header-back-btn',
    'wf-card-cta-btn.*§2', 'tc-header-reset-btn'
  ]
};

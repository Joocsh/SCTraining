/* The facts of the Virginia case (assets/js/tc-va-case.js), verbatim: the
   real file's documents, the TC persona, the signatures, the parties (with
   the simulated contacts joined, as the plain file did), the document kinds
   and the step titles. */
/* eslint-disable no-var, prefer-const */

var DIR = '../assets/docs/tc-va/maplehurst/';
/* Real listing file, 4232 Maplehurst Road (RW Towne Title file 22026-67041) */
var DOCS = {
  contract:   ['ratified-contract.pdf', 'Ratified purchase agreement', 'REIN, ratified 02/22/2026 · 29 pages'],
  convey:     ['items-to-convey.pdf', 'Items to convey', 'Contract ¶15'],
  add1:       ['addendum-1-emd-form-of-payment.pdf', 'Addendum #1: EMD form of payment', 'Buyers 02/23 · seller 02/24/2026'],
  check:      ['emd-check-redacted.pdf', 'EMD check #0001', '$500 · dated 02/23/2026 · bank line redacted'],
  hoa:        ['hoa-resale-certificate.pdf', 'HOA resale certificate', 'PMA-A08775 · prepared 01/20/2026'],
  cic2:       ['cic-2-resale-certificate-receipt.pdf', 'CIC-2 receipt acknowledgement', 'Received 02/23/2026'],
  hoamail:    ['hoa-appendix-15-inquiry.pdf', 'Appendix 15 inquiry and reply', 'PMA emails 03/03 and 03/04'],
  inspection: ['home-inspection-report.pdf', 'Home inspection report', 'Keff/Spec LLC · 02/22/2026 · 60 pages'],
  wdi:        ['wdi-report.pdf', 'WDI report (NPMA-33)', 'Eliminator · 02/24/2026'],
  moisture:   ['moisture-report.pdf', 'Moisture report', 'Eliminator · 02/24/2026'],
  invoice:    ['wdi-moisture-invoice.pdf', 'WDI and moisture invoice', '$90.00'],
  picra:      ['picra-buyer-request.pdf', "Buyers' PICRA request", 'PAA-7A · 02/25/2026'],
  counter:    ['picra-seller-counter.pdf', 'Seller counter', 'Signed 02/28 and 03/01/2026'],
  add2:       ['addendum-2-negotiation-extension.pdf', 'Addendum #2: negotiation period', 'Buyers 03/02 · seller 03/03/2026'],
  picraok:    ['picra-ratified.pdf', 'Ratified PICRA', 'Removal Acceptance 03/06/2026'],
  paa1u:      ['paa-1-before-buyer-signatures.pdf', 'PAA-1 before the buyers signed', 'Seller 03/01 · no buyer signatures'],
  paa1:       ['paa-1-price-and-credit.pdf', 'PAA-1: $290,000 and $5,000 credit', 'Buyers signed 03/06/2026'],
  fha:        ['fha-amendatory-clause.pdf', 'FHA Amendatory Clause', 'Loan 202602916 · $290,000'],
  hoaupdate:  ['hoa-financial-update-order.pdf', 'HOA financial update order', 'PMA-A08954 · 03/20 · payment hold'],
  hoapaid:    ['hoa-financial-update-paid.pdf', 'HOA financial update order, paid', 'PMA-A08954 · 03/30 · $72.77'],
  hoaupd:     ['hoa-financial-update.pdf', 'HOA financial update', 'PMA-A08954 · prepared 04/02/2026'],
  extend:     ['addendum-closing-date-extension.pdf', 'Addendum: closing date extension', 'Mar 17 to Mar 30 · signed 03/27'],
  walk:       ['walk-through-report.pdf', 'Walk through report', 'Buyers signed 03/30/2026'],
  alta:       ['alta-settlement-statement.pdf', 'ALTA settlement statement', 'RW Towne Title · 03/30/2026'],
  cda:        ['commission-disbursement-authorization.pdf', 'Commission disbursement (CDA)', 'AtCoastal Realty · 04/01/2026']
};

var TC_NAME = 'Alex Morgan';
var TC_ADDR = 'alex.morgan@example.com';
var TC_FIRST = TC_NAME.split(' ')[0];
var TC_SIGN = TC_NAME + '\nTransaction Coordinator for Shannon Paschall, AtCoastal Realty';
var CASE_ADDR = '4232 Maplehurst Rd';
var CASE_YEAR_SPLIT = 2026; /* every email in this file is dated 2026 (Feb to Apr) */

/* wfRenderFinalScore() takes the number of states on the TC page (va, tx,
   ca, ny) for sim progress, not the number of scored items in this case. */
var VA_STATE_COUNT = 4;

function agentSig(o) {
  return '<div class="wf-sig">' +
    '<div class="wf-sig-valediction">' + (o.close || 'Best,') + '</div>' +
    '<div class="wf-sig-card">' +
      '<div class="wf-sig-primary">' +
        '<div class="wf-sig-brand-block">' +
          '<div class="wf-sig-broker-emblem"' + (o.emblemBg ? ' style="background:' + o.emblemBg + ';"' : '') + '>' +
            '<span class="wf-sig-emblem-initials">' + o.emblem + '</span>' +
          '</div>' +
          '<div class="wf-sig-brand-title">' + o.brand + '</div>' +
          (o.brandSub ? '<div class="wf-sig-brand-sub">' + o.brandSub + '</div>' : '') +
        '</div>' +
        '<div class="wf-sig-divider-v"></div>' +
        '<div class="wf-sig-agent-details">' +
          '<div class="wf-sig-name-row">' +
            '<span class="wf-sig-agent-name">' + o.name + '</span>' +
            (o.dre ? '<span class="wf-sig-badge-dre">' + o.dre + '</span>' : '') +
          '</div>' +
          '<div class="wf-sig-title">' + o.title + '</div>' +
          (o.firm ? '<div class="wf-sig-brokerage-line">' + o.firm + '</div>' : '') +
          '<div class="wf-sig-contact-grid">' +
            o.lines.map(function (l) { return '<div class="wf-sig-contact-item">' + l + '</div>'; }).join('') +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
  '</div>';
}

var SHANNON_SIG = agentSig({
  emblem: 'AC', emblemBg: '#0b4f6c', brand: 'ATCOASTAL', brandSub: 'Realty',
  name: 'Shannon Paschall',
  title: 'Listing Agent',
  firm: 'AtCoastal Realty &middot; Principal Broker Jon McAchran',
  lines: ['<strong>Email:</strong> Shannon@shannonsellsva.com']
});
var KAREN_SIG =
  '<p style="margin-top:14px;">Karen Archbell<br>Selling Agent &middot; BHHS RW Towne Realty<br>karen@karenarchbell.com</p>';
var BRAD_SIG =
  '<p style="margin-top:14px;">Brad Watts<br>Archer Mortgage<br>brad@archermortgagellc.com</p>';
var JOEL_SIG =
  '<p style="margin-top:14px;">Joel C. Gueli<br>Escrow Officer &middot; RW Towne Title LLC<br>File 22026-67041</p>';
var DIANA_SIG =
  '<p style="margin-top:14px;">Diana Martinez<br>Operations Manager &middot; Shannon Paschall, AtCoastal Realty<br>Diana@shannonsellsva.com</p>';
var JEMAL_SIG =
  '<p style="margin-top:14px;">Jemal</p>';

/* "To:" lines on the email cards */
function toMe() { return '<strong>' + TC_NAME + '</strong>'; }

var CONTACTS = {
  'tc':      { name: TC_NAME, role: 'Transaction Coordinator (you)', brokerage: 'AtCoastal Realty', email: TC_ADDR, phone: '', initials: TC_NAME.split(' ').map(function (w) { return w.charAt(0); }).join('').toUpperCase(), color: 'linear-gradient(135deg, #1565c0, #17c3d4)' },
  'shannon': { name: 'Shannon Paschall', role: 'Listing Agent', brokerage: 'AtCoastal Realty', email: 'shannon@shannonsellsva.com', phone: '', initials: 'SP', color: 'linear-gradient(135deg, #0b4f6c, #1b7f9e)' },
  'diana':   { name: 'Diana Martinez', role: "Shannon's Operations Manager", brokerage: 'AtCoastal Realty', email: 'diana@shannonsellsva.com', phone: '', initials: 'DM', color: 'linear-gradient(135deg, #334155, #64748b)' },
  'jemal':   { name: 'Jemal O Tamem', role: 'Seller', brokerage: 'Client', email: 'ojemal69@yahoo.com', phone: '', initials: 'JT', color: 'linear-gradient(135deg, #0284c7, #0369a1)' },
  'karen':   { name: 'Karen Archbell', role: "Buyers' Agent (Selling Agent)", brokerage: 'BHHS RW Towne Realty', email: 'karen@karenarchbell.com', phone: '', initials: 'KA', color: 'linear-gradient(135deg, #5b2141, #8a3561)' },
  'buyers':  { name: 'Sergio P Malonzo Jr. & Jasmin Malonzo', role: 'Buyers (FHA loan)', brokerage: 'Represented by Karen Archbell', email: '', phone: '', initials: 'SM', color: 'linear-gradient(135deg, #0e7490, #155e75)' },
  'brad':    { name: 'Brad Watts', role: 'Loan Officer', brokerage: 'Archer Mortgage', email: 'brad@archermortgagellc.com', phone: '', initials: 'BW', color: 'linear-gradient(135deg, #1f2937, #4b5563)' },
  'joel':    { name: 'Joel C. Gueli', role: 'Escrow Officer (Settlement)', brokerage: 'RW Towne Title LLC', email: 'joel.gueli@rwtownetitle.com', phone: '', initials: 'JG', color: 'linear-gradient(135deg, #6366f1, #4f46e5)' },
  'david':   { name: 'David Lukus', role: 'Association Manager', brokerage: 'PMA · Timberlake Community Association', email: '', phone: '757-646-6247', initials: 'DL', color: 'linear-gradient(135deg, #7c3aed, #5b21b6)' },
  'keffer':  { name: 'John Keffer', role: 'Home Inspector', brokerage: 'Keff/Spec LLC', email: '', phone: '', initials: 'JK', color: 'linear-gradient(135deg, #b45309, #92400e)' },
  'eric':    { name: 'Eric Trotter', role: 'WDI & Moisture Inspector', brokerage: 'Eliminator Termite Pest & Moisture Control', email: '', phone: '', initials: 'ET', color: 'linear-gradient(135deg, #15803d, #166534)' },
  'jon':     { name: 'Jon McAchran', role: 'Principal Broker', brokerage: 'AtCoastal Realty', email: '', phone: '', initials: 'JM', color: 'linear-gradient(135deg, #be185d, #9d174d)' }
};
var CONTACT_ORDER = ['shannon', 'diana', 'jemal', 'karen', 'buyers', 'brad', 'joel', 'david', 'keffer', 'eric', 'jon'];

var DOC_TYPES = {};
(function () {
  var reports = ['check', 'hoamail', 'inspection', 'wdi', 'moisture', 'invoice', 'hoaupdate', 'hoapaid', 'hoaupd', 'walk', 'alta', 'cda'];
  var disclosures = ['hoa', 'cic2'];
  var drafts = ['paa1u'];
  var labels = {
    contract: 'Contract', convey: 'Contract', add1: 'Addendum', check: 'Deposit', hoa: 'HOA', cic2: 'HOA', hoamail: 'HOA',
    inspection: 'Inspection', wdi: 'Inspection', moisture: 'Inspection', invoice: 'Invoice', picra: 'Repair Request',
    counter: 'Counter', add2: 'Addendum', picraok: 'Repair Request', paa1u: 'Addendum', paa1: 'Addendum', fha: 'Loan',
    hoaupdate: 'HOA', hoapaid: 'HOA', hoaupd: 'HOA', extend: 'Addendum', walk: 'Walk-through', alta: 'Closing Stmt.', cda: 'Commission'
  };
  Object.keys(DOCS).forEach(function (k) {
    DOC_TYPES[k] = {
      type: reports.indexOf(k) > -1 ? 'report' : (disclosures.indexOf(k) > -1 ? 'disclosure' : 'contract'),
      badge: drafts.indexOf(k) > -1 ? 'draft' : 'signed',
      label: labels[k] || 'Document'
    };
  });
})();

var VA_SIM_CONTACTS = {
  'megan':  { name: 'Megan Ross', role: 'Settlement Processor (simulated)', brokerage: 'RW Towne Title LLC', email: 'megan.ross@rwtownetitle.example', phone: '(757) 555-0142', initials: 'MR', color: 'linear-gradient(135deg, #4338ca, #6366f1)' },
  'lauren': { name: 'Lauren Pike', role: 'Loan Processor (simulated)', brokerage: 'Archer Mortgage', email: 'lauren.pike@archermortgage.example', phone: '(757) 555-0178', initials: 'LP', color: 'linear-gradient(135deg, #374151, #6b7280)' },
  'pma':    { name: 'PMA Resale Department', label: 'PMA Resale Desk', role: 'Resale certificates (simulated)', brokerage: 'Property Management Associates', email: 'resale@pma.example', phone: '(757) 555-0110', initials: 'PM', color: 'linear-gradient(135deg, #6d28d9, #8b5cf6)' },
  'elim':   { name: 'Eliminator Scheduling', label: 'Eliminator Scheduling', role: 'WDI & moisture scheduling (simulated)', brokerage: 'Eliminator Termite Pest & Moisture Control', email: 'schedule@eliminatorpest.example', phone: '(757) 555-0163', initials: 'EL', color: 'linear-gradient(135deg, #166534, #22c55e)' },
  /* fraud sender: give it a card, keep it OUT of CONTACT_ORDER */
  'fake':   { name: 'Joel Gueli', label: 'Joel Gueli', role: 'Unknown sender', brokerage: 'rwtownetitle-closing.com', email: 'joel.gueli@rwtownetitle-closing.com', phone: '', initials: 'JG', color: 'linear-gradient(135deg, #991b1b, #ef4444)' }
};
var VA_SIM_CONTACT_ORDER = ['megan', 'lauren', 'pma', 'elim'];
var VA_SIM_CONTACT_MATCH = {
  megan:  ['megan', 'ross', 'megan.ross@'],
  lauren: ['lauren', 'pike', 'lauren.pike@'],
  pma:    ['pma', 'resale@pma'],
  elim:   ['eliminator', 'schedule@eliminatorpest'],
  /* only the lookalike domain: 'joel'/'gueli' must keep matching the real Joel */
  fake:   ['rwtownetitle-closing']
};

var MEGAN_SIG =
  '<p style="margin-top:14px;">Megan Ross<br>Settlement Processor &middot; RW Towne Title LLC<br>File 22026-67041 &middot; (757) 555-0142</p>';
var LAUREN_SIG =
  '<p style="margin-top:14px;">Lauren Pike<br>Loan Processor &middot; Archer Mortgage<br>Working with Brad Watts &middot; (757) 555-0178</p>';
var PMA_SIG =
  '<p style="margin-top:14px;">Resale Department<br>Property Management Associates (PMA)<br>Managing agent for Timberlake Community Association</p>';
var ELIM_SIG =
  '<p style="margin-top:14px;">Scheduling Office<br>Eliminator Termite Pest &amp; Moisture Control<br>(757) 555-0163</p>';

/* simulated contacts join the real ones */
Object.keys(VA_SIM_CONTACTS).forEach(function (k) { CONTACTS[k] = VA_SIM_CONTACTS[k]; });
CONTACT_ORDER = CONTACT_ORDER.concat(VA_SIM_CONTACT_ORDER);

var STEP_TITLES = {
  1: 'Ratified Contract & Deadlines',
  2: 'Seller Summary & Distribution',
  3: 'Escrow & Deposit',
  4: 'HOA Resale Certificate',
  5: 'Inspections & PICRA',
  6: 'Repair Negotiation',
  7: 'Financing, HOA Update & Closing Date',
  8: 'Settlement & After Closing'
};

function em(o) {
  var c = CONTACTS[o.from] || {};
  o.senderKey = o.from;
  o.senderName = o.senderName || (o.from === 'tc' ? 'You (' + TC_FIRST + ', TC)' : (c.label || c.name));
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

export {
  DIR, DOCS, TC_NAME, TC_ADDR, TC_FIRST, TC_SIGN, CASE_ADDR, CASE_YEAR_SPLIT, VA_STATE_COUNT,
  agentSig, SHANNON_SIG, KAREN_SIG, BRAD_SIG, JOEL_SIG, DIANA_SIG, JEMAL_SIG, MEGAN_SIG, LAUREN_SIG, PMA_SIG, ELIM_SIG,
  toMe, CONTACTS, CONTACT_ORDER, DOC_TYPES, VA_SIM_CONTACT_MATCH, STEP_TITLES, em
};

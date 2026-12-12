/* ══════════════════════════════════════════════════════════
   CASE SIMULATOR: Transaction Coordinator, California seller side
   Real case file: 8638 Hollywood Blvd, Los Angeles, CA 90069, listing
   side (assets/js/tc-ca-seller-case.js). The descriptor of the case (its
   CASE_EXPORT) and install(), which makes the case's state fresh each time
   the case starts, as the plain file's install() did.

   One run of install() is a case object C (E.seller), made of:
     core.js       state, forms, pickers, decks, contacts, compose, APN, save
     mail.jsx      the emails, the center slots, the Mail app, dock, toasts
     workspace.jsx the step frame, the left panel and its handlers
     widgets.jsx   card, form, picker, when, deck, compose, the APN search
     zipforms.jsx / skyslope.jsx   the two apps of Step 2
     steps1.jsx / steps2.jsx       the eight steps (the plain builders)
     hints.jsx / layers.jsx        Ask Ben and what is drawn on <body>
   ══════════════════════════════════════════════════════════ */
import { makeCase, devMode, ensureStyles } from './core.js';
import { mail } from './mail.jsx';
import { workspace } from './workspace.jsx';
import { widgets } from './widgets.jsx';
import { zipforms } from './zipforms.jsx';
import { skyslope } from './skyslope.jsx';
import { steps1 } from './steps1.jsx';
import { steps2 } from './steps2.jsx';
import { taskHint } from './hints.jsx';
import { makeStep, SellerLayer } from './layers.jsx';
import { STEP_HINTS, WF_HINT_MENTOR } from './data.js';

const STEP_COMPONENTS = [0, 1, 2, 3, 4, 5, 6, 7].map(makeStep);
const afterRender = (n) => (E, A) => {
  A.wfSetHints(STEP_HINTS[n]);
  if (n === 7) E.g.caNewS8EvalRender();
};

const DESC = {
  key: 'seller', type: 'workflow', usePipeline: true,
  tag: 'California · Seller Side · Real File',
  cover: '../assets/img/cases/ca-hollywood.jpg',
  title: '8638 Hollywood Blvd: Listing to Close',
  headerProp: '8638 Hollywood Blvd · Seller Side',
  subtitle: 'Los Angeles, CA 90069 &middot; Single-Family + Guest Apartment &middot; Seller Side',
  desc: 'A real listing from The Agency: from the listing agreement to recording. RLA in zipForm, MLS launch, an all-cash LLC offer with two counters, escrow and deposit, seller disclosures in a fire zone, a two-round repair negotiation, title clearance, a proceeds scam and the seller’s final statement.',
  stepCount: 8,
  specs: [
    { label: 'Sale Price', value: '$2,050,000' },
    { label: 'Seller', value: 'Raymond Philips' },
    { label: 'Buyer', value: '844 LLC (all cash)' },
    { label: 'Key TC Scope', value: 'RLA, Counters, Title, Proceeds' }
  ],
  wfLabels: ['New Listing', 'RLA & MLS', 'Offer & Counters', 'Escrow & Deposit', 'Disclosures', 'Repairs', 'Pre-Closing', 'Closing'],
  wfSteps: STEP_COMPONENTS,
  wfAfterRender: { 0: afterRender(0), 1: afterRender(1), 2: afterRender(2), 3: afterRender(3), 4: afterRender(4), 5: afterRender(5), 6: afterRender(6), 7: afterRender(7) },

  install(E, A) {
    if (E.seller) E.seller.dead = true;
    const C = makeCase(E, A, DESC);
    E.seller = C;
    devMode(E, A, DESC);
    mail(C);
    workspace(C);
    widgets(C);
    zipforms(C);
    skyslope(C);
    C.builders = steps1(C).concat(steps2(C));
    ensureStyles();
    E.g.WF_HINT_MENTOR = WF_HINT_MENTOR;
  },
  onReset(E) {
    if (typeof E.g.caNewResetCase === 'function') E.g.caNewResetCase();
  },
  getState(E) { return E.seller.getState(); },
  restoreState(E, A, state) { E.seller.restoreState(state); },
  taskHint,
  Layer: SellerLayer
};

export default DESC;

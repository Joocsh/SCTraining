/* The Listing Coordinator simulation (see ../walk.mjs): the four city cases
   played to their final score (wrong turns, an email sent short and then
   right, the documents, the price decision wrong and then right, the jump
   into MLS Practice), MLS Practice in the four markets (toggles, rooms, the
   remarks editor, validation, the section list), Tax Records, Prompt
   Practice, the quiz to its result, the resources and the rail. */
export const page = '/roles/listing-coordinator.html';

const NEXT = 'wf-nav-btn.primary', PREV = 'wf-nav-btn.outline';
const EMAIL = 'Hi Cole, the Data Input Form is complete and attached. The HOA and MUD disclosures are mandatory and must go out with the listing agreement. Please review and sign, and have the seller sign as well. Thank you.';
const SELLER = 'Hi Steven, we received an offer of $353,500 with conventional financing and an 8 day option period. Your estimated net proceeds are on the attached net sheet. Let us know a good time to review it together.';
const city = (st) => 'sim-state-bar[^>]*>button.mls-state-card.st-' + st;
const mls = (st) => 'mls-state-grid>button.mls-state-card.st-' + st;

export const walks = {
  all: [
    { wait: 600 },
    /* the section list first: MLS Practice and the Case Simulator start when opened from it (MIGRATION.md section 6) */
    'rh-extra.*Tax Records', 'rsNav.*MLS Practice', 'rsNav.*Case Simulator',
    /* Texas: a document, a wrong turn, the form, the email short and then right, the net sheet */
    city('tx'), 'Back to cities', city('tx'), 'lc-sc-card',
    'wf-doc-btn', 'wf-doc-modal-close', NEXT,
    { do: 'fill .*#wf-tx-list-price', value: '$359,900' }, { do: 'fill .*#wf-tx-street', value: '2931 McDonough Way' }, 'pick .*#wf-tx-mud.* =No',
    PREV, NEXT, NEXT,
    'wf-tx-email-body-btn', { do: 'fill .*#wf-tx-email-body', value: 'Too short' }, 'wf-tx-email-body-btn',
    { do: 'fill .*#wf-tx-email-body', value: EMAIL }, 'wf-tx-email-body-btn', NEXT,
    NEXT, NEXT, NEXT,
    { do: 'fill .*#ns-tx-offer-price', value: '$353,500' }, { do: 'fill .*#ns-tx-comm', value: '$21,210' }, { do: 'fill .*#ns-tx-sum-net', value: '$310,000' }, NEXT,
    { do: 'fill .*#wf-tx-seller-body', value: SELLER }, 'wf-tx-seller-body-btn', '?' + NEXT,
    'Restart Workflow', NEXT, '← Scenarios', 'lc-sc-card', NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, '?' + NEXT, 'Back to Scenarios', 'Back to cities', 'rsNav.*Overview',
    /* California: the CRMLS launch opens MLS Practice on the case's property */
    'rh-mod.*Case Simulator', city('ca'), 'lc-sc-card', NEXT, NEXT, NEXT, NEXT,
    'wf-redirect-btn', 'Begin MLS Entry', { do: 'fill .*#caf-', value: '139 S Edinburgh Ave' }, 'rsNav.*Case Simulator', '← Scenarios', 'Back to cities',
    /* Virginia: the REIN launch, then the price decision answered wrong (an answer locks the choices) */
    city('va'), 'lc-sc-card', NEXT, NEXT, NEXT, NEXT, 'wf-redirect-btn', { do: 'fill .*#vf-list-price', value: '290000' }, { do: 'rein-nav-photos', pause: 1200 }, 'rsNav.*Case Simulator',
    NEXT, 'wf-doc-btn', 'wf-doc-modal-close', 'lc-choice.*285,000 is correct', NEXT, NEXT,
    { do: 'fill .*#wf-va-seller-body', value: SELLER }, 'wf-va-seller-body-btn', 'Back to Scenarios', 'Back to cities',
    /* New York to the end */
    city('ny'), 'lc-sc-card', NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, '?' + NEXT, 'rsNav.*Overview',
    /* MLS Practice: Virginia's REIN form (the panel's Back is hidden in the shell: the start screen starts it again) */
    'rh-mod.*MLS Practice', mls('va'), 'mls-prop-card', 'Begin MLS Entry',
    'Validate Listing', { do: 'rein-nav-rooms', pause: 1200 }, { do: 'fill .*#vf-num-rooms', value: '6' }, 'checkbox value=None',
    { do: 'fill .*#vf-public-remarks', value: 'Bright end unit townhouse near the beach.' }, { do: 'fill .*#vf-seller-concessions', value: '3000' },
    { do: 'rein-nav-editor', pause: 1200 }, { do: 'fill .*#va-editor-body', value: '' }, 'va-ed-btn.*Bold', 'va-ed-copy', 'va-ed-btn.*Clear',
    'file .*#va-photo-input', '?va-photo-remove', 'Validate Listing', 'rsNav.*Overview', 'rh-mod.*MLS Practice',
    /* Texas, California and New York */
    mls('tx'), 'mls-prop-card', 'Begin MLS Entry', 'rein-toggle-btn', 'Validate Listing', { do: 'fill .*#vf-list-price', value: '359900' }, { do: 'fill .*#vf-public-remarks', value: 'Spacious Katy home with a large backyard.' },
    'Reveal Sample Remarks', { do: 'fill .*#vf-bedrooms', value: '4' }, 'Validate Listing', { do: 'rein-nav-rooms', pause: 1200 }, { do: 'fill .*#vf-num-rooms', value: '2' }, 'rsNav.*Overview', 'rh-mod.*MLS Practice',
    mls('ca'), 'mls-prop-card', 'Begin MLS Entry', 'caf-ca-adu-present type=radio value=Yes', 'caf-ca-adu-present type=radio value=No', 'caf-ca-adu-present type=radio value=Yes',
    { do: 'fill .*#caf-mktg-remarks', value: 'Charming Craftsman home near the park.' }, { do: 'rein-nav-adu', pause: 1200 }, { do: 'rein-nav-address', pause: 1200 }, 'rsNav.*Overview', 'rh-mod.*MLS Practice',
    mls('ny'), 'mls-prop-card', 'Begin MLS Entry', 'vf-has-hoa.*Yes', 'vf-vacant.*Yes', 'vf-vacant.*No', { do: '?fill .*#vf-list-price', value: '425000' },
    { do: 'fill .*#vf-num-rooms', value: '7' }, 'Add Room', 'Add Room', 'Validate Listing', 'Reveal Sample Remarks', { do: 'rein-nav-agent', pause: 1200 }, 'rsNav.*Overview',
    /* Tax Records: the quick chips, a typed address with no record, an empty search */
    'rh-extra.*Tax Records', 'tax-chip.*Maplehurst', 'tax-chip.*Edinburgh', 'tax-chip.*McDonough', 'tax-chip.*Braintree',
    { do: 'fill .*#tax-address-input', value: '100 Main Street' }, { do: 'fill .*#tax-address-input', value: '' }, 'tax-search-btn', 'rsNav.*Overview',
    /* Prompt Practice */
    'rh-mod.*Prompt Practice', 'prompt-item-card.*#3', 'prompt-item-card.*#5', { do: 'fill .*#var-.*', value: 'Ocean view' },
    'prompt-btn-copy', { do: 'fill .*#prompt-search', value: 'calendar' }, { do: 'fill .*#prompt-search', value: 'zzz' }, { do: 'fill .*#prompt-search', value: '' },
    'prompt-item-card.*#1', 'rsNav.*Overview',
    /* the quiz, to the end (the first answer of each question) */
    'rh-mod.*Deadline Quiz', 'lc-quiz-start-btn',
    ...Array.from({ length: 14 }, () => ['lc-choice', 'lc-next-btn']).flat(), 'lc-choice', 'lc-next-btn.gold',
    'Retake quiz', 'lc-choice', 'lc-next-btn', 'rsNav.*Quiz', 'lc-choice', 'rsNav.*Overview', 'rh-mod.*Deadline Quiz', 'lc-quiz-start-btn', 'rsNav.*Overview',
    /* the reference library (a playbook card fails on both: its function was never defined) and the rail */
    'rh-extra.*Reference', 'res-playbook-card', 'rsNav.*Overview', 'rh-overview|rh-mod.*Case Simulator',
    '?rsToggleBtn', '?rsToggleBtn', '?rs-card.*MLS Practice', '?rsNav.*Overview'
  ]
};

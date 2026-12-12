/* The Transaction Coordinator's MLS Practice from start to end (see ../walk.mjs):
   the hub card, every state, each listing's briefing, each form (fields,
   the "Up to N" limits, toggles, rooms, the editor, photos, the sidebar,
   Validate Listing short and then complete), back through every level,
   a saved form opened again, and the resources' "Practice the … MLS entry"
   links. */
export const page = '/roles/transaction-coordinator.html';

const REMARKS = 'Bright two bedroom townhouse close to schools, parks and shopping. Schedule your showing today!';
const back = 'mls-back-btn';
const pick = (id, v) => 'pick .*#vf-' + id + '\\.lc-rein-input .*=' + v + '$';
const fill = (id, value) => ({ do: 'fill .*#vf-' + id + '[. ]', value });
const box = (id, v) => '#vf-' + id + '\\.rein-ms>.*value=' + v + '[\\] ]';

export const walks = {
  mls: [
    { wait: 600 },
    /* the hub card opens the states; Back from there closes the panel */
    'rh-mod.*data-open=mls', back, 'rh-mod.*data-open=mls',

    /* ── Virginia (REIN): the listings, back, the briefing, back, the form ── */
    'mls-state-card.st-va', back, 'mls-state-card.st-va',
    'mls-prop-card.*4232 Maplehurst', back, 'mls-prop-card.*4232 Maplehurst',
    'href=\\.\\./assets/docs/tc-va/residential-property-data-input',
    'Begin MLS Entry',
    fill('agent-id', '123456'), fill('showing', 'Call listing agent'),
    box('lockbox', 'REIN Lockbox'), box('lockbox', 'HUD Key'),
    fill('street-num', '4232'), fill('street-name', 'Maplehurst'), pick('street-type', 'Drive'),
    pick('city', 'Virginia Beach'),
    box('fence', 'Chain Link'), box('fence', 'Decorative'), box('fence', 'Full'), box('fence', 'Picket'),
    { wait: 2000 },
    fill('agent-remarks', 'Lockbox on the back door.'),
    fill('public-remarks', REMARKS), fill('num-rooms', '7'),
    '#rein-nav-financial\\.rein-sidebar-item', { wait: 1000 },
    'lc-mls-btn.primary.*Validate Listing',
    pick('seller-conc', 'Y'), 'lc-mls-btn.primary.*Validate Listing',
    'fill .*#va-editor-body', 'va-ed-btn.*title=Bold', 'va-ed-btn.*title=Bullet list', 'va-ed-btn.*Copy text', { wait: 1600 },
    'file .*#va-photo-input', { wait: 400 }, 'file .*#va-photo-input', { wait: 400 }, 'va-photo-remove', 'va-ed-btn.*title=Clear',
    '?#rein-nav-status\\.rein-sidebar-item', { wait: 1000 },
    /* back to the briefing, and in again: what was typed comes back */
    back, 'Begin MLS Entry', back, back, back,

    /* ── Texas (HAR / TREC) ── */
    'mls-state-card.st-tx', 'mls-prop-card.*McDonough', back, 'mls-prop-card.*McDonough',
    'href=\\.\\./assets/docs/tc-tx/mud-notice', 'Begin MLS Entry',
    '#vf-vacant\\.rein-toggle>button.*Yes', '#vf-vacant\\.rein-toggle>button.*No', '#vf-has-hoa\\.rein-toggle>button.*No',
    'lc-mls-btn.outline.*Add Room', fill('num-rooms', '2'), pick('room1-type', 'Kitchen'), pick('room2-level', 'Upper'),
    'lc-mls-btn.outline.*Reveal Sample Remarks',
    'lc-mls-btn.primary.*Validate Listing',
    fill('contract-date', '2026-12-01'), pick('list-type', 'Standard Agency EA'), pick('ownership', 'Fee Simple'),
    fill('bedrooms', '3'), fill('full-baths', '2'), fill('stories', '2'), fill('fireplaces', '1'), fill('year-built', '2016'),
    fill('owner-name', 'Estate of J. Doe'), fill('cic-name', 'Tamarron HOA'), fill('cic-mgmt', 'Crest Management'),
    fill('hoa-name', 'Tamarron HOA'), fill('hoa-mgmt', 'Crest Management'),
    pick('sewer', 'City/County'), pick('water', 'City/County'), pick('water-heater', 'Gas'), fill('condo-level', '1'),
    pick('ext-siding', 'Brick'), pick('parking', '2 Car Garage'), pick('heating', 'Forced Air-Gas'), pick('cooling', 'Central Air'),
    pick('foundation', 'Slab'), pick('pool', 'No Pool'), pick('fence', 'Privacy'), pick('waterfront', 'Not Waterfront'),
    pick('photo-code', 'Take Exterior photo Only'), pick('seller-finance', 'None'),
    fill('appx-taxes', '7800'), fill('list-price', '359900'),
    box('disclosures', 'None'), box('appliances', 'Dishwasher'), box('agency-approved', 'FHA'),
    'lc-mls-btn.primary.*Validate Listing',
    fill('public-remarks', REMARKS), 'lc-mls-btn.primary.*Validate Listing',
    '?#rein-nav-rooms\\.rein-sidebar-item', { wait: 1000 },
    back, 'Begin MLS Entry', back, back, back,

    /* ── California (CRMLS) ── */
    'mls-state-card.st-ca', 'mls-prop-card.*Edinburgh', back, 'mls-prop-card.*Edinburgh', 'Begin MLS Entry',
    fill('ca-street-no', '139'), fill('ca-street-name', 'Edinburgh'), pick('ca-street-sfx', 'Ave'),
    { do: 'fill .*#caf-apn', value: '5510-012-034' }, 'ca-change-btn.*Change APN',
    { do: 'fill .*#caf-ca-year-built', value: '1928' }, 'name=caf-ca-attach .*value=Detached',
    'caf-ca-style\\.rein-ms>.*value=Spanish', fill('ca-inclusions', 'Range, refrigerator'),
    { do: 'fill .*#caf-mktg-remarks', value: REMARKS },
    'name=caf-ca-hoa .*value=Yes', 'name=caf-ca-adu-present .*value=Yes',
    { do: 'fill .*placeholder=Type type=text', value: 'Guest house' }, 'name=caf-ca-adu-present .*value=No',
    '?#rein-nav-parking\\.rein-sidebar-item', { wait: 1000 },
    back, 'Begin MLS Entry', back, back, back,

    /* ── New York (UNYREIS) ── */
    'mls-state-card.st-ny', 'mls-prop-card.*Braintree', 'Begin MLS Entry',
    fill('tax-parcel', '264200-109'), pick('middle-school', 'Bay Trail Middle School'),
    '#vf-has-hoa\\.rein-toggle>button.*No', 'lc-mls-btn.outline.*Add Room',
    fill('seller-conc-desc', 'Up to 3% toward closing costs'),
    'lc-mls-btn.primary.*Validate Listing', 'lc-mls-btn.outline.*Reveal Sample Remarks',
    back, back, back,

    /* ── a saved form, opened again: Virginia and Texas ── */
    'mls-state-card.st-va', 'mls-prop-card.*4232 Maplehurst', 'Begin MLS Entry', back, back, back,
    'mls-state-card.st-tx', 'mls-prop-card.*McDonough', 'Begin MLS Entry',
    back, back, back, back,

    /* ── the resources' "Practice the … MLS entry" links ── */
    'rh-extra.*data-extra=1',
    'summary.*Texas: TREC', 'Practice the Texas MLS entry', back, back, back, back,
    '?rh-extra.*data-extra=1', 'summary.*California: CAR', 'Practice the California MLS entry', 'Begin MLS Entry', back, back, back, back,
    '?rh-extra.*data-extra=1', 'summary.*Virginia', 'Practice the Virginia MLS entry', back, back, back, back,
    '?rh-extra.*data-extra=1', 'summary.*New York', 'Practice the New York MLS entry', back, back, back, back
  ]
};

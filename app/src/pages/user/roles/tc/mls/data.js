/* ══════════════════════════════════════════════════════════
   MLS Practice data, copied as it is from roles/transaction-coordinator.html
   (the states, the listings, their photos and documents, the form sections)
   and from assets/js/rein-va-features.js and rein-va-form.js (the REIN
   Virginia feature groups, room rows and required fields).
   ══════════════════════════════════════════════════════════ */

export const MLS_STATES = {
  va: { name: 'Virginia', mls: 'REIN MLS' },
  tx: { name: 'Texas', mls: 'HAR / TREC' },
  ca: { name: 'California', mls: 'CRMLS' },
  ny: { name: 'New York', mls: 'UNYREIS' }
};

export const MLS_PROPS = {
  va: [
    { id: 'maplehurst', addr: '4232 Maplehurst Road', city: 'Virginia Beach, VA 23462', type: 'Attached Townhouse', price: '$290,000', active: true },
    { id: 'ocean_view', addr: '1847 Shore Crest Blvd', city: 'Norfolk, VA 23518', type: 'Townhouse', price: '$275,500', active: false },
    { id: 'chesapeake', addr: '503 Willowbend Court', city: 'Chesapeake, VA 23322', type: 'Single-Family Detached', price: '$428,900', active: false },
    { id: 'sandbridge', addr: '2209 Lynnhaven Pkwy #4B', city: 'Virginia Beach, VA 23456', type: 'Condo / Attached', price: '$189,000', active: false },
    { id: 'hampton', addr: '716 Coliseum Drive', city: 'Hampton, VA 23666', type: 'Single-Family Detached', price: '$355,000', active: false },
    { id: 'newport', addr: '3318 Richneck Road', city: 'Newport News, VA 23608', type: 'Split-Level Residential', price: '$299,000', active: false }
  ],
  ca: [
    { id: 'edinburgh', addr: '139 S Edinburgh Ave', city: 'Los Angeles, CA 90048', type: 'Single Family Residential', price: '$3,995,000', active: true },
    { id: 'bennett',      addr: '3209 Bennett Dr', city: 'Los Angeles, CA 90068', type: 'Single Family Residential (SFR)', price: '$1,850,000', active: false },
    { id: 'westwood',     addr: '1428 Veteran Ave #302', city: 'Los Angeles, CA 90024', type: 'Condominium', price: '$625,000', active: false },
    { id: 'pasadena',     addr: '517 Cordova St', city: 'Pasadena, CA 91103', type: 'Single Family Residential', price: '$1,195,000', active: false },
    { id: 'santa_monica', addr: '2344 Ocean Park Blvd', city: 'Santa Monica, CA 90405', type: 'Single Family Residential', price: '$2,450,000', active: false },
    { id: 'burbank',      addr: '811 N Keystone St', city: 'Burbank, CA 91506', type: 'Single Family Residential', price: '$975,000', active: false }
  ],
  tx: [
    { id: 'mcdonough', addr: '2931 McDonough Way', city: 'Katy, TX 77494', type: 'Single-Family Detached', price: '$359,900', active: true }
  ],
  ny: [
    { id: 'braintree', addr: '15 Braintree Crescent', city: 'Penfield, NY 14526', type: 'Condo / Townhouse', price: '$179,900', active: true }
  ]
};

/* ── Property card photo images ── */
export const PROP_IMAGES = {
  /* Virginia */
  maplehurst:  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=70',
  ocean_view:  'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&q=70',
  chesapeake:  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=70',
  sandbridge:  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=70',
  hampton:     'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=70',
  newport:     'https://images.unsplash.com/photo-1576941089067-2de3c901e126?auto=format&fit=crop&w=800&q=70',
  /* California */
  edinburgh:   'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=70',
  bennett:     'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=70',
  westwood:    'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=800&q=70',
  pasadena:    'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=800&q=70',
  santa_monica:'https://images.unsplash.com/photo-1628624747186-a941c476b7ef?auto=format&fit=crop&w=800&q=70',
  burbank:     'https://images.unsplash.com/photo-1523217582562-09d0def993a6?auto=format&fit=crop&w=800&q=70',
  /* Texas */
  mcdonough:   'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=800&q=70',
  /* New York */
  braintree:   'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?auto=format&fit=crop&w=800&q=70'
};

/* Property documents / docs linked per property id */
export const PROP_DOCS = {
  edinburgh: [
    { label: 'Seller Property Questionnaire (SPQ)', sub: 'C.A.R. Form · Required CA disclosure · Use to populate the MLS fields', file: '../assets/docs/tc-ca/spq-disclosure.pdf', icon: 'doc' },
    { label: 'Transfer Disclosure Statement (TDS)', sub: 'C.A.R. Form · Required CA disclosure', file: '../assets/docs/tc-ca/tds-disclosure.pdf', icon: 'doc' },
    { label: 'Purchase Agreement', sub: 'C.A.R. RPA, the real executed offer', file: '../assets/docs/tc-ca/purchase-agreement.pdf', icon: 'doc' }
  ],
  maplehurst: [
    { label: 'Residential Property Data Input (Res Input)', sub: 'REIN Form · Use this document to fill in all MLS fields — property details, dimensions, features, and listing information', file: '../assets/docs/tc-va/residential-property-data-input.pdf', icon: 'doc' },
    { label: 'Standard Listing Agreement (SLA)', sub: 'Virginia listing agreement — seller information, listing price, commission, and agent authorization', file: '../assets/docs/tc-va/standard-listing-agreement.pdf', icon: 'doc' }
  ],
  mcdonough: [
    { label: "Seller's Disclosure Notice (TXR-1406)", sub: 'Texas Association of REALTORS form, the real property-condition disclosure, use to populate the MLS fields', file: '../assets/docs/tc-tx/sellers-disclosure.pdf', icon: 'doc' },
    { label: 'Executed Contract (TREC 20-18)', sub: 'One to Four Family Residential Contract, the real executed contract with legal description and price', file: '../assets/docs/tc-tx/executed-contract.pdf', icon: 'doc' },
    { label: 'MUD Notice', sub: 'Notice to Purchaser of Special Taxing District, Fort Bend County MUD No. 182', file: '../assets/docs/tc-tx/mud-notice.pdf', icon: 'doc' }
  ],
  braintree: [
    { label: 'Purchase Contract', sub: 'The real executed purchase contract for this estate sale', file: '../assets/docs/tc-ny/purchase-contract.pdf', icon: 'doc' },
    { label: 'Escalation Clause', sub: 'The real escalation addendum that set the accepted price', file: '../assets/docs/tc-ny/escalation-clause.pdf', icon: 'doc' }
  ]
};

export const VA_SECTIONS = ['status', 'agent', 'location', 'property', 'features', 'rooms', 'marketing', 'financial', 'editor', 'photos'];

export const VA_SECTION_LABELS = {
  status: 'Status', agent: 'Agent', location: 'Location', property: 'Property',
  features: 'Features', rooms: 'Rooms', marketing: 'Marketing', financial: 'Financial',
  editor: 'Editor', photos: 'Photos'
};

export const CA_SECTIONS = ['address', 'location', 'structure', 'land', 'interior', 'exterior', 'remarks', 'parking', 'community', 'adu'];

export const CA_SECTION_LABELS = {
  address: 'Address', location: 'Location', structure: 'Structure Info',
  land: 'Land / Lot Info', interior: 'Interior Features', exterior: 'Exterior Features',
  remarks: 'Remarks', parking: 'Parking', community: 'Community / Development', adu: 'Accessory Dwelling Unit (ADU)'
};

/* [field id, label, required, max picks (0 = as applicable), options] */
export const FEATURE_GROUPS = [
  ['Rooms & Interior', [
    ['other-rooms', 'Other Rooms', false, 0, ['1st Floor BR', '1st Floor PBR', 'Assigned Storage', 'Attic', 'Balcony', 'Breakfast Area', 'Converted Garage', 'Fin Rm Over Garage', 'Foyer', 'In-Law Suite', 'Library', 'Loft', 'PBR with Bath', 'None', 'Office/Study', 'Pantry', 'Porch', 'Porch (Screened)', 'Rec Room', 'Spare Room', 'Sun Room', 'UnfinRm Over Garage', 'Utility Closet', 'Utility Room', 'Workshop']],
    ['interior', 'Int Features', false, 0, ['Bar', 'Cathedral Ceiling', 'Cedar Closet', 'Dual Entry Bath (Br & Br)', 'Dual Entry Bath (Br & Hall)', 'Fireplace (decorative/non-functioning)', 'Fireplace (electric)', 'Fireplace (gas-natural)', 'Fireplace (gas-propane)', 'Fireplace (wood)', 'Handicap', 'Primary BR FP', 'Primary Sink-Double', 'Perm Attic Stairs', 'Pull Down Attic Stairs', 'Scuttle Access', 'Skylights', 'Walk-In Attic', 'Walk-in Closet', 'Window Treatments', 'Wood Stove']],
    ['appliances', 'Appliances', true, 0, ['220 Volt Electric', 'Dishwasher', 'Disposal', 'Dryer', 'Dryer Hookup', 'Energy Star Appliance(s)', 'Microwave', 'None', 'Range', 'Range-Gas', 'Range-Elec', 'Refrigerator', 'Trash Compactor', 'Washer', 'Washer Hookup']],
    ['fence', 'Fence', true, 3, ['Backyard Fenced', 'Chain Link', 'Cross Fenced', 'Decorative', 'Dog Run', 'Electric', 'Front Yard Fenced', 'Full', 'None', 'Other', 'Partial', 'Picket', 'Privacy', 'Rail', 'Split Rail', 'Wall', 'Wire', 'Wood Fence']],
    ['pool', 'Pool', true, 2, ['No Pool', 'Pool-Above Ground', 'Pool-In Ground', 'Solar Pool Equipment']]
  ]],
  ['Exterior, Lot & Community', [
    ['ext-features', 'Ext Features', false, 0, ['Corner', 'Cul-de-sac', 'Deck', 'Gazebo', 'Golf Course Lot', 'Horses Allowed', 'Inground Sprinkler', 'Irrigation Control', 'Patio', 'Pump', 'Rain Water Harvesting', 'Tagged Items', 'Tennis Court', 'Well', 'Wind Power', 'Wooded']],
    ['cic-amenities', 'CIC/Condo/POA Amenities', false, 0, ['Boat Slip', 'Cable', 'Coin Operated', 'Clubhouse', 'Dock', 'Elevator', 'Exercise Room', 'Gated Community', 'Golf', 'Ground Maint', 'Other', 'Playgrounds', 'Pool', 'Private Beach', 'RV Storage', 'Security', 'Sewer', 'Tennis Courts', 'Trash Pickup', 'Water']],
    ['waterfront', 'Waterfront', true, 0, ['Bay', 'Boathouse', 'Boat Lift', 'Bulkhead', 'Canal', 'Creek', 'Deep Water', 'Deep Water Access', 'Dock', 'Lake', 'Marsh', 'Navigable', 'Not Waterfront', 'Ocean', 'Pond', 'Riparian Rights', 'River', 'Stream', 'Tidal', 'WF Restrictions']],
    ['view-desc', 'View Description', false, 2, ['Bay', 'Beach', 'City', 'Golf', 'Harbor', 'Marsh', 'Ocean', 'River', 'Water', 'Wooded']],
    ['energy', 'Energy Efficiency', false, 0, ['Insulation-Concrete Formed', 'Insulation- Cellulose', 'Insulation- Spray Foam', 'Other / See Remarks', 'Radiant Barrier', 'Smart Electric Meter', 'Solar Electric System', 'Solar Hot Water', 'Storm Doors', 'Water Heater- Tankless']],
    ['equipment', 'Equipment', false, 0, ['Attic Fan', 'Backup Generator', 'Cable Hookup', 'Ceiling Fan', 'Central Vacuum', 'Electric Vehicle Charging Station', 'Energy Recovery Ventilator', 'Enhanced Air Filtration', 'Garage Door Opener', 'Generator Hookup', 'Greywater Recovery System', 'Hot Tub', 'Intercom', 'Jetted Tub', 'Mechanical Fresh Air', 'None', 'Security System', 'Satellite Dish', 'Sump Pump', 'Tagged Fixtures to be Removed', 'Water Softener']],
    ['add-structures', 'Additional Structures', false, 3, ['ADU', 'Barn', 'Carriage House', 'Det. Workshop', 'Garage Apartment', 'Greenhouse', 'Guest House', 'Other', 'Poolhouse', 'Stable', 'Storage Shed']]
  ]],
  ['Systems & Structure', [
    ['parking', 'Parking', true, 4, ['Garage Att 1 Car', 'Garage Att 2 Car', 'Garage Att 3+ Car', 'Garage Det 1 Car', 'Garage Det 2 Car', 'Garage Det 3+ Car', 'Oversized Gar', 'Parking Garage', 'Unit Garage', '1 Space', '2 Space', '3 Space', '4 Space', 'Assigned/Reserved', 'Converted', 'Carport', 'Covered', 'Lot', 'Close to Mass Transit', 'Multi Car', 'None', 'Off Street', 'Driveway Spc', 'Street']],
    ['heating', 'Heating', true, 4, ['Baseboard', 'Coal', 'Electric', 'Floor Furnace', 'Forced Hot Air', 'Geo-Thermal', 'Heat Pump', 'Heat Pump W/A', 'Hot Water', 'Natural Gas', 'None', 'Oil', 'Other', 'Programmable Thermostat', 'Propane Gas', 'Radiant', 'Radiant Heated Floors', 'Radiator', 'Solar', 'Space', 'Variable Speed', 'Wall Furnace', 'Wood', 'Zoned']],
    ['cooling', 'Cooling', true, 3, ['16+ SEER AC', 'Central Air', 'Geo-Thermal', 'Heat Pump', 'Heat Pump W/A', 'None', 'Other', 'Variable Speed', 'Whole House Fan', 'Window/Wall', 'Zoned']],
    ['ext-siding', 'Exterior', true, 2, ['Aluminum', 'Asbestos', 'Brick', 'Clapboard', 'EIFS', 'Fiber-Cement', 'Log', 'Masonry', 'Other', 'Shingle', 'Stone', 'Stucco', 'Vinyl', 'Wood']],
    ['roof', 'Roof', true, 2, ['Asphalt Shingle', 'Composite', 'Concrete', 'Green', 'Metal', 'Other', 'Poly Skin', 'Reflective', 'Slate', 'Tar and Gravel', 'Tile', 'Vinyl', 'Wood Shingle']],
    ['flooring', 'Flooring', true, 5, ['Bamboo', 'Carpet', 'Ceramic', 'Concrete', 'Cork', 'Laminate/LVP', 'Marble', 'Other', 'Parquet', 'Slate', 'Terrazzo', 'Vinyl', 'Wood']],
    ['style', 'Style', true, 3, ['2 Unit Condo', 'Apartment', 'Bungalow', 'Cape Cod', 'Cluster', 'Colonial', 'Contemporary', 'Cottage', 'Craftsman', 'Farmhouse', 'High Rise (8+)', 'Mid Rise (4-7)', 'Lo Rise (1-3)', 'Log Home', 'Manufactured', 'Mobile Home', 'Modular', 'Other', 'Quadraville', 'Ranch', 'Spanish', 'Split-Level', 'Townhouse', 'Traditional', 'Transitional', 'Tri-Level', 'Twinhome', 'Victorian']],
    ['unit-desc', 'Unit Description', false, 3, ['1 Living Level', '2 Living Levels', '3 Living Levels', 'Campsite', 'Corner Unit', 'Detached Single Family', 'End Unit', 'Loft', 'Penthouse', 'Studio']],
    ['foundation', 'Foundation', true, 2, ['Basement', 'Crawl', 'Other', 'Pile', 'Sealed/Encapsulated Crawl Space', 'Slab']],
    ['miscellaneous', 'Miscellaneous', false, 0, ['Fixer upper', 'Fuel in Tank at Closing Conveys', 'Pet Restrictions', 'Rehabilitated', 'Warranty Plan']],
    ['sustainable', 'Sustainable', false, 0, ['Advanced Framing', 'Concrete Construction', 'Engineered Wood Products', 'Recirculation Hot Water']],
    ['green-cert', 'Green Certifications', false, 0, ['Builders Challenge (DOE)', 'Earth Craft', 'Energy Audit', 'Energy Star Home', 'Environments for Living', 'Healthy Home (Lung Assoc)', 'Home Energy Rating (HER)', 'LEED for Home', 'National Green Bldg Cert.', 'Other Certification']],
    ['accessibility', 'Accessibility', false, 0, ['Adaptable Cabinets', 'Casement/Crank Windows', 'Curbless Shower', 'Elevator', 'Front-mounted Range Controls', 'Grab Bars', 'Hallways 42in Plus', 'Handicap Access', 'Handheld Showerhead', 'Level Flooring', 'Levered Doors', 'Lift', 'Low Pile Carpet', 'Lower Counters', 'Lower Light Switches', 'Main Floor Laundry', 'Offset Shower Controls', 'Pocket Doors', 'Ramp', 'Sliding / Rotating Cabinets', 'Stepless Entrance']]
  ]]
];

/* the dimension rows printed under ROOMS / UNITS on page 4 */
export const ROOM_ROWS = [
  ['living', 'Living Rm.'], ['great', 'Great Rm.'], ['dining', 'Dining Rm.'],
  ['kitchen', 'Kitchen'], ['family', 'Family Rm.'], ['primary', 'Primary Bdm.'],
  ['bedroom', 'Bedroom'], ['fullbath', 'Full Bath']
];

/* required fields, exactly the ones marked * on the form */
export const REQUIRED = [
  ['agent-id', 'List Agent REIN ID #'], ['lockbox', 'Lock Box Type'], ['showing', 'Showing Instructions'],
  ['street-num', 'Street Number'], ['street-name', 'Street Name'], ['street-type', 'Street Type'], ['state', 'State'],
  ['area', 'Area'], ['city-county', 'County/City'], ['city', 'City'], ['zip', 'Zip Code'], ['pin', 'Property Identification Number'],
  ['subdivision', 'Subdivision Name'], ['legal-desc', 'Legal Description'], ['high-school', 'Senior High School'],
  ['middle-school', 'Middle School'], ['elem-school', 'Elementary School'], ['crash', 'Crash'], ['noise', 'Noise'],
  ['prop-subtype', 'Property Sub Type'], ['list-price', 'List Price'], ['list-date', 'List Date'], ['expiry-date', 'Expire Date'],
  ['list-type', 'List Type'], ['ownership', 'Ownership'], ['sqft', 'Appx. Sq. Ft. of Liv. Area'],
  ['bedrooms', '#Bedrooms'], ['full-baths', '#Full Baths'], ['half-baths', '#Half Baths'], ['stories', '#Stories'],
  ['fireplaces', '#Fireplaces'], ['year-built', 'Appx. Year Built'], ['new-const', 'New Const.'], ['master-model', 'Master Model'],
  ['first-flr-bed', 'First Floor Bedroom and First Floor Full Bath'], ['owner-name', "Owner's Name"],
  ['cic-name', 'CIC/Condo Assoc. Legal Name'], ['cic-mgmt', 'CIC/Condo Assoc. Mgmt. Co.'], ['hoa-name', 'CIC/HOA/POA Name'],
  ['hoa-mgmt', 'CIC/HOA/POA Mgmt. Co.'], ['sewer', 'Type Sewer'], ['water', 'Type Water'], ['water-heater', 'Water Heater'],
  ['disclosures', 'Disclosures'],
  ['appliances', 'Appliances'], ['fence', 'Fence'], ['pool', 'Pool'], ['waterfront', 'Waterfront'], ['parking', 'Parking'],
  ['heating', 'Heating'], ['cooling', 'Cooling'], ['ext-siding', 'Exterior'], ['roof', 'Roof'], ['flooring', 'Flooring'],
  ['style', 'Style'], ['foundation', 'Foundation'], ['num-rooms', '#Rooms'],
  ['photo-code', 'Photo Code'],
  ['seller-finance', 'Seller Finance Options'], ['appx-taxes', 'Appx. Taxes'], ['has-hoa', 'CIC/HOA/POA'],
  ['mo-hoapoa-fees', 'Mo. CIC/HOA/POA Fees'], ['mo-cic-fees', 'Mo. CIC/Condo Fees'], ['possession', 'Possession']
];

export const AUCTION = [['auction-site', 'Auction Website'], ['auction-date', 'Auction Date'], ['auction-bid', 'Auction Bid Type'],
  ['auction-early', 'Auction Early Offers'], ['auction-type', 'Auction Type'], ['auction-value', 'Auction List Price Value'],
  ['auction-premium', 'Auction Buyer Premium'], ['auction-req', 'Action Req. to Rep Bidder'], ['auction-explain', 'Auction Explanation Type']];

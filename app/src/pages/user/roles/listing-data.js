/* The Listing Coordinator page's data, copied as it was from roles/listing-coordinator.html
   (and, for the Virginia form, assets/js/rein-va-features.js and rein-va-form.js). */

/* the Case Simulator cities */
export const SIM_STATES = [
  { key: 'tx', label: 'Texas' },
  { key: 'ca', label: 'California' },
  { key: 'va', label: 'Virginia' },
  { key: 'ny', label: 'New York' }
];

/* step names of a case that names none (California) */
export const WF_LABELS = [
  'Client Email', 'Listing Data Form', 'Email to Agent',
  'Signed Document', 'MLS Entry', 'Buyer Offer',
  'Net Sheet', 'Send to Seller'
];

/* the Deadline Quiz */
export const QUIZ_DATA = [
  { q: "What is the standard window to upload photos after a listing goes Active in most MLS systems?", a: ["Same day as Active status", "Within 24 hours", "Within 3 business days", "7 calendar days"], c: 2 },
  { q: "A Listing Coordinator receives a seller's request to list the property $75K above the agent's CMA. What is the LC's correct action?", a: ["Refuse to enter the inflated price", "Enter the agent-approved price only", "Enter the price the agent and seller both agree on", "Escalate to the broker immediately"], c: 2 },
  { q: "Which of the following is a Fair Housing violation in public MLS remarks?", a: ["'Great schools nearby'", "'Quiet neighborhood'", "'Perfect for a Christian family'", "'Updated kitchen'"], c: 2 },
  { q: "In Virginia, when must the HOA disclosure packet be provided to a buyer?", a: ["Before the listing goes Active", "Before the buyer makes an offer", "Before the buyer signs a contract", "At settlement"], c: 2 },
  { q: "A listing has 'delayed negotiations' noted in the MLS. A buyer's agent calls asking how many offers are in. You should:", a: ["Tell them the exact number", "Say 'I can't share that' and hang up", "Confirm the delayed negotiations period and direct them to wait for the deadline", "Ask the agent first, then call back"], c: 2 },
  { q: "Which MLS field is the most critical to verify against multiple sources before entering?", a: ["List price", "School district", "Square footage", "Property type"], c: 2 },
  { q: "A content calendar for a listing agent should typically contain how many posts per week on Instagram and Facebook combined?", a: ["1-2", "3-4", "6-7", "10+"], c: 1 },
  { q: "In California (CRMLS), what happens if photos are not uploaded within 3 business days of an Active listing?", a: ["The listing is auto-cancelled", "The agent receives a compliance notice / fine", "The status changes to Withdrawn", "Nothing — it is optional"], c: 1 },
  { q: "An estate sale in New York should NOT be described as:", a: ["'Estate sale — sold as-is'", "'Move-in ready'", "'Delayed negotiations apply'", "'Proof of funds required with offers'"], c: 1 },
  { q: "Which of the following is the Listing Coordinator's responsibility during a scheduling conflict between staging and photography?", a: ["Cancel the photographer without informing the agent", "Contact both vendors and notify the agent before making changes", "Make the final call on which vendor to reschedule", "Tell the seller to handle it directly"], c: 1 },
  { q: "A listing remark describing the neighborhood as 'great for families' in reference to a school district may raise which concern?", a: ["Price accuracy", "Familial status under the Fair Housing Act", "MLS character limits", "Broker supervision rules"], c: 1 },
  { q: "In New York MLS, when going Pending, which field does a Listing Coordinator typically NOT enter?", a: ["Pending date", "MLS status change", "Accepted sale price", "Buyer broker information"], c: 2 },
  { q: "The best source for square footage when the seller disclosure and public tax records conflict is:", a: ["The higher number (favors the seller)", "The tax record, used as a placeholder while the agent resolves the discrepancy", "The agent's personal estimate", "The appraisal from a prior sale"], c: 1 },
  { q: "A monthly content calendar for a real estate agent should typically span:", a: ["1 week", "2 weeks", "4 weeks", "8 weeks"], c: 2 },
  { q: "When the listing agent is unreachable and an MLS deadline is in 2 hours, the Listing Coordinator should:", a: ["Wait until the agent calls back", "Miss the deadline and explain afterward", "Use public records to complete required fields and document sources, then notify the agent as soon as possible", "Submit with empty required fields"], c: 2 }
];

/* MLS Practice: the markets */
export const MLS_STATES = {
  va: { name: 'Virginia', mls: 'REIN MLS' },
  tx: { name: 'Texas', mls: 'HAR / TREC' },
  ca: { name: 'California', mls: 'CRMLS' },
  ny: { name: 'New York', mls: 'UNYREIS' }
};

/* MLS Practice: the listings of each market (only the active ones open) */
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

/* the photo of each listing card */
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

/* the documents of each listing briefing */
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

/* the sections of the Virginia, Texas and New York forms */
export const VA_SECTIONS = ['status', 'agent', 'location', 'property', 'features', 'rooms', 'marketing', 'financial', 'editor', 'photos'];

/* their names in the sidebar */
export const VA_SECTION_LABELS = {
  status: 'Status', agent: 'Agent', location: 'Location', property: 'Property',
  features: 'Features', rooms: 'Rooms', marketing: 'Marketing', financial: 'Financial',
  editor: 'Editor', photos: 'Photos'
};

/* the sections of the California form */
export const CA_SECTIONS = ['address', 'location', 'structure', 'land', 'interior', 'exterior', 'remarks', 'parking', 'community', 'adu'];

/* their names in the sidebar */
export const CA_SECTION_LABELS = {
  address: 'Address', location: 'Location', structure: 'Structure Info',
  land: 'Land / Lot Info', interior: 'Interior Features', exterior: 'Exterior Features',
  remarks: 'Remarks', parking: 'Parking', community: 'Community / Development', adu: 'Accessory Dwelling Unit (ADU)'
};

/* REIN Features: [field id, label, required, max picks (0 = as applicable), options] */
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

/* REIN Rooms / Units: the dimension rows */
export const ROOM_ROWS = [
  ['living', 'Living Rm.'], ['great', 'Great Rm.'], ['dining', 'Dining Rm.'],
  ['kitchen', 'Kitchen'], ['family', 'Family Rm.'], ['primary', 'Primary Bdm.'],
  ['bedroom', 'Bedroom'], ['fullbath', 'Full Bath']
];

/* REIN: the fields marked * on the form */
export const REIN_REQUIRED = [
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

/* REIN: the fields an Auction listing needs too */
export const REIN_AUCTION = [['auction-site', 'Auction Website'], ['auction-date', 'Auction Date'], ['auction-bid', 'Auction Bid Type'],
  ['auction-early', 'Auction Early Offers'], ['auction-type', 'Auction Type'], ['auction-value', 'Auction List Price Value'],
  ['auction-premium', 'Auction Buyer Premium'], ['auction-req', 'Action Req. to Rep Bidder'], ['auction-explain', 'Auction Explanation Type']];

/* Prompt Practice */
export const PROMPT_TEMPLATES = [
  {
    title: "Missed Showing Email",
    badge: "Email",
    category: "admin",
    desc: "Draft a polite, non-accusatory email to a client who missed their scheduled home showing, offering easy rescheduling options.",
    tip: "A good missed-showing email shifts blame away from the client, keeps the relationship positive, and lowers the barrier to rescheduling by offering precise, ready-to-click time slots.",
    template: "You are a professional Listing Coordinator for a high-performing real estate team. Draft a polite, warm, and professional email on behalf of our team leader, [Agent_Name], to our client, [Client_Name], who unfortunately missed their scheduled home showing today at [Show_Time]. Explain that we understand schedules change, offer to reschedule, and suggest two specific slots: [Slot_1] and [Slot_2]. Keep the tone helpful, non-accusatory, and client-first.",
    vars: [
      { id: "Agent_Name", label: "Agent Name", type: "text", default: "Sarah Jenkins" },
      { id: "Client_Name", label: "Client Name", type: "text", default: "John Doe" },
      { id: "Show_Time", label: "Missed Show Time", type: "text", default: "2:30 PM today" },
      { id: "Slot_1", label: "Reschedule Option 1", type: "text", default: "Tuesday at 2:00 PM" },
      { id: "Slot_2", label: "Reschedule Option 2", type: "text", default: "Thursday at 11:00 AM" }
    ]
  },
  {
    title: "Weekly Team Agenda",
    badge: "Agenda",
    category: "admin",
    desc: "Create a time-blocked meeting agenda for a weekly real estate team check-in, highlighting listing status and transaction pipeline checks.",
    tip: "Real estate teams move fast. A successful agenda must be strictly timed and explicitly allocate responsibilities so that check-ins stay under 30 minutes while still auditing all compliance deadlines.",
    template: "You are an organized Listing Coordinator. Create a structured, time-blocked agenda for our upcoming [Duration] weekly check-in meeting for [Team_Name]. Focus the agenda on listing activities, and structure it to cover these topics: [Key_Topics]. Allocate specific times for each topic, define the leader/presenter for each, and include a section at the bottom for listing compliance alerts.",
    vars: [
      { id: "Duration", label: "Meeting Duration", type: "text", default: "30-minute" },
      { id: "Team_Name", label: "Team Name", type: "text", default: "SkillCloud Realty Group" },
      { id: "Key_Topics", label: "Key Topics to Cover", type: "textarea", default: "active listings review, client feedback updates, pending photography scheduling, and MLS compliance checks" }
    ]
  },
  {
    title: "Listing Intake SOP",
    badge: "SOP",
    category: "admin",
    desc: "Build a bulletproof Standard Operating Procedure (SOP) checklist for onboarding new listings, tailored to specific state regulations.",
    tip: "Virtual listing coordinators handle high volume. A state-specific SOP prevents expensive MLS fine errors by accounting for local differences (like Virginia's early HOA package rules vs. Texas Option clocks).",
    template: "You are a senior Operations and Listing Coordinator. Write a comprehensive Standard Operating Procedure (SOP) in a numbered checklist format for onboarding a new listing in [State]. The listing is a [Property_Type]. Detail the process from the moment the listing agreement is signed to going active in the MLS. Include steps for: (1) document compliance review, (2) lockbox and yard sign coordination, (3) photographer booking and staging prep, (4) draft MLS entry and review, and (5) activation and seller notification. Make it tailored to [State] rules.",
    vars: [
      { id: "State", label: "Target State", type: "text", default: "Virginia" },
      { id: "Property_Type", label: "Property Type", type: "text", default: "Single Family Residential" }
    ]
  },
  {
    title: "Social Listing Captions",
    badge: "Social Media",
    category: "marketing",
    desc: "Generate 3 distinct caption variations (excitement, lifestyle, value) for a new listing to post on social platforms.",
    tip: "A single listing needs multiple angles on social media. Writing multiple variations allows you to appeal to different buyer psychographics: those motivated by lifestyle, those looking for value/facts, and those driven by excitement/FOMO.",
    template: "You are an expert real estate copywriter. Write 3 distinct social media captions (Instagram/Facebook) for a property with these details: a [Beds]-bedroom, [Baths]-bath [Style] home located in [Location], listed at [Price]. The home's standout feature is [Feature].\n\nTones required:\n1. Excitement/Urgency-focused (emphasizing the hot listing/just listed aspect)\n2. Lifestyle-focused (painting a picture of what it's like to live there)\n3. Feature/Value-focused (highlighting the quality of the build and key details)\n\nInclude 5 relevant hashtags for each option and ensure the character count is optimized for social media.",
    vars: [
      { id: "Beds", label: "Bedrooms", type: "text", default: "4" },
      { id: "Baths", label: "Bathrooms", type: "text", default: "3" },
      { id: "Style", label: "Home Style/Design", type: "text", default: "modern waterfront" },
      { id: "Location", label: "City & State", type: "text", default: "Virginia Beach, VA" },
      { id: "Price", label: "List Price", type: "text", default: "$875,000" },
      { id: "Feature", label: "Standout Feature", type: "text", default: "panoramic water views and a private boat dock" }
    ]
  },
  {
    title: "4-Week Content Calendar",
    badge: "Calendar",
    category: "marketing",
    desc: "Create a structured social media content calendar for a listing agent to keep their profiles active with local and lifestyle posts.",
    tip: "Consistency builds brands. This prompt structures a balanced content distribution so the agent does not appear to only sell, but also educates the community and builds local authority.",
    template: "You are a digital marketing specialist for real estate. Create a 4-week social media content calendar for a listing agent targeting [Target_Market]. Design it for [Frequency] posts per week. Format the output as a Markdown table with columns for Week, Day, Post Topic, Creative/Visual Concept, and Caption Prompt. Mix the content to cover: active listing showcases, behind-the-scenes listing prep, local community spotlights, homeowner tips, and client testimonials.",
    vars: [
      { id: "Target_Market", label: "Target Market", type: "text", default: "Virginia Beach & Hampton Roads" },
      { id: "Frequency", label: "Posts per Week", type: "text", default: "3" }
    ]
  },
  {
    title: "Monthly Client Newsletter",
    badge: "Newsletter",
    category: "marketing",
    desc: "Draft a high-value email newsletter for past clients, combining market insights, seasonal home tips, and referral requests.",
    tip: "The best newsletters have a 80/20 value-to-ask ratio. Provide actual utility first (like maintenance tips or local updates) before prompting them to refer friends or contact the team.",
    template: "You are a client care specialist for a real estate team. Draft a warm and informative monthly email update to be sent to [Recipient_Type]. Address the current state of the local housing market in [Location]. Include 3 helpful tips focusing on [Tips_Topic]. End with a gentle call-to-action asking them to refer friends or family looking to buy or sell, and sign off as the Listing Coordination Team at [Team_Name]. Maintain a friendly, authoritative, and relationship-driven tone. Length should be around 300 to 450 words.",
    vars: [
      { id: "Recipient_Type", label: "Recipient Type", type: "text", default: "past clients and homeowners" },
      { id: "Location", label: "Location/Market", type: "text", default: "the Hampton Roads area" },
      { id: "Tips_Topic", label: "Tips Topic", type: "text", default: "summer home maintenance and energy savings" },
      { id: "Team_Name", label: "Team Name", type: "text", default: "SkillCloud Academy Realty" }
    ]
  }
];

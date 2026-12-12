/* The page's data (roles/transaction-coordinator.html), verbatim: the Deadline Quiz,
   Prompt Practice and the Tax Records lookup. */
  export const QUIZ = [
    { q: 'In Texas, within how many business days of contract execution must earnest money reach the title company?',
      a: ['1 business day', '3 business days', '5 business days', '10 business days'], c: 1 },
    { q: 'What unique right does the Texas Option Period give the buyer?',
      a: ['A guaranteed lower price', 'The unrestricted right to terminate for any reason', 'The right to demand repairs', 'An automatic closing extension'], c: 1 },
    { q: "Under California Civil Code §1102.3, how long does a buyer have to cancel after in-person delivery of a completed TDS?",
      a: ['24 hours', '3 days', '17 days', '30 days'], c: 1 },
    { q: 'What is the default loan contingency period in a California C.A.R. RPA?',
      a: ['10 days', '17 days', '21 days', '30 days'], c: 2 },
    { q: 'In Virginia, how many days does a buyer have to review an HOA/POA resale disclosure packet after receipt?',
      a: ['1 day', '3 days', '7 days', '10 days'], c: 1 },
    { q: 'What date do all Virginia contract deadlines flow from?',
      a: ['The listing date', 'The Ratification Date', 'The closing date', 'The inspection date'], c: 1 },
    { q: 'What does New York require for both buyer and seller at every closing?',
      a: ['A licensed home inspector', 'An attorney', 'A notary public only', 'A title insurer representative'], c: 1 },
    { q: 'Above what purchase price does the New York Mansion Tax apply?',
      a: ['$500,000', '$750,000', '$1,000,000', '$2,000,000'], c: 2 }
  ];

  export const PROMPTS = [
    { title: 'Buyer Loan Status Update', badge: 'Email', category: 'Communications',
      desc: "Draft an email to the listing agent confirming the buyer's loan status and next steps.",
      tip: "Agents want the bottom line first: is the file on track. Lead with the status, then the action item, so a busy agent can read it in five seconds.",
      template: "Draft a professional email to the listing agent, [Agent_Name], letting them know the buyer's loan for [Property] has been [Approval_Status] and that we remain on track to close on [Closing_Date]. Include a clear, single action item: [Action_Item]. Keep it under 120 words and end with a professional sign-off.",
      vars: [
        { id: 'Agent_Name', label: 'Listing Agent Name', type: 'text', default: 'Shannon Paschall' },
        { id: 'Property', label: 'Property Address', type: 'text', default: '4232 Maplehurst Road' },
        { id: 'Approval_Status', label: 'Loan Status', type: 'text', default: 'conditionally approved' },
        { id: 'Closing_Date', label: 'Closing Date', type: 'text', default: 'March 30' },
        { id: 'Action_Item', label: 'Action Needed', type: 'text', default: "the seller's signature on the amendment by end of day tomorrow" }
      ] },
    { title: 'Title Company Status Request', badge: 'Email', category: 'Communications',
      desc: 'Follow up with the title company for a status update on the title commitment.',
      tip: "Give the title officer the two facts they need to pull the file fast: property address and ratification date. A vague follow-up just costs both sides another round trip.",
      template: 'Write a follow-up email to [Title_Company] asking for a status update on the title commitment for [Property]. The contract ratification date was [Ratification_Date]. Ask specifically whether there are any exceptions that need to be cleared before closing.',
      vars: [
        { id: 'Title_Company', label: 'Title Company', type: 'text', default: 'RW Towne Title LLC' },
        { id: 'Property', label: 'Property Address', type: 'text', default: '4232 Maplehurst Road, Virginia Beach, VA' },
        { id: 'Ratification_Date', label: 'Ratification Date', type: 'text', default: 'February 22, 2026' }
      ] },
    { title: 'Seller Welcome & Deadlines Email', badge: 'Email', category: 'Communications',
      desc: 'Send the seller a welcome email at ratification covering key dates and required forms.',
      tip: "The seller's first email sets the tone for the whole file. Naming the exact closing date and EMD amount up front heads off the most common seller question before it's asked.",
      template: "Draft a warm, professional email to the seller, [Seller_Name], confirming that [Property] is now under contract. Include the closing date of [Closing_Date], the earnest money deposit amount of [EMD_Amount], and a note that the utility transfer form, walkthrough form, and items-to-convey form are attached and need to be completed.",
      vars: [
        { id: 'Seller_Name', label: 'Seller Name', type: 'text', default: 'Jemal O Tamem' },
        { id: 'Property', label: 'Property Address', type: 'text', default: '4232 Maplehurst Road' },
        { id: 'Closing_Date', label: 'Closing Date', type: 'text', default: 'March 30, 2026' },
        { id: 'EMD_Amount', label: 'EMD Amount', type: 'text', default: '$500' }
      ] },
    { title: 'Weekly Status Update to Agent', badge: 'Update', category: 'Communications',
      desc: "Summarize a file's progress for the listing or buyer's agent mid-escrow.",
      tip: "Agents don't need a play-by-play, they need to know: where are we, and is anything blocking. A day-count and a single milestone line does that.",
      template: "Create a brief status update for the agent on Day [Day_Number] of our [Escrow_Length] day escrow for [Property]. The most recent milestone completed is: [Milestone]. Note anything currently outstanding and the next expected milestone.",
      vars: [
        { id: 'Day_Number', label: 'Day Number', type: 'text', default: '12' },
        { id: 'Escrow_Length', label: 'Escrow Length (days)', type: 'text', default: '30' },
        { id: 'Property', label: 'Property Address', type: 'text', default: '2931 McDonough Way' },
        { id: 'Milestone', label: 'Most Recent Milestone', type: 'text', default: 'Option Period inspections completed, no major issues found' }
      ] },
    { title: 'Contract-to-Close Checklist', badge: 'Checklist', category: 'Contracts & Deadlines',
      desc: 'Build a full state-specific checklist from contract to closing.',
      tip: "Asking Claude to build the checklist FROM the state's actual contingency structure (not a generic template) is what makes the output usable on a real file instead of just generic advice.",
      template: 'Draft a contract-to-close checklist for a [State] purchase with a [Option_Days] day option/contingency period and a closing date of [Closing_Date]. Include every party who needs to be contacted and every document needed at each stage, in chronological order.',
      vars: [
        { id: 'State', label: 'State', type: 'text', default: 'Texas' },
        { id: 'Option_Days', label: 'Option/Contingency Days', type: 'text', default: '10' },
        { id: 'Closing_Date', label: 'Closing Date', type: 'text', default: 'May 6' }
      ] },
    { title: 'Plain-English Contract Summary', badge: 'Summary', category: 'Contracts & Deadlines',
      desc: 'Summarize a purchase agreement into the handful of facts a TC actually needs to track.',
      tip: "Naming the exact fields you want (price, dates, contingencies, unusual clauses) keeps Claude from returning a generic paraphrase and instead extracting the specific data points a transaction file runs on.",
      template: "Here is a purchase and sale agreement. Summarize in plain English: purchase price, closing date, earnest money amount, inspection period end date, financing contingency deadline, and any unusual clauses.\n\n[Contract_Text]",
      vars: [ { id: 'Contract_Text', label: 'Paste Contract Text', type: 'textarea', default: '[Paste contract text here]' } ] },
    { title: 'Deadline Tracker Table', badge: 'Tracker', category: 'Contracts & Deadlines',
      desc: 'Turn a list of key dates into a clean, shareable deadline tracker.',
      tip: "Asking for a table with named columns (not just a paragraph) is what makes this something you can actually paste into an email or a shared doc and have the agent glance at.",
      template: 'Create a deadline tracker table with these dates: contract date [Contract_Date]; inspection ends [Inspection_End]; financing contingency [Financing_Deadline]; appraisal deadline [Appraisal_Deadline]; closing [Closing_Date]. Columns: Date, Milestone, Action Required, Party Responsible.',
      vars: [
        { id: 'Contract_Date', label: 'Contract Date', type: 'text', default: 'May 5' },
        { id: 'Inspection_End', label: 'Inspection Ends', type: 'text', default: 'May 12' },
        { id: 'Financing_Deadline', label: 'Financing Contingency', type: 'text', default: 'May 20' },
        { id: 'Appraisal_Deadline', label: 'Appraisal Deadline', type: 'text', default: 'May 22' },
        { id: 'Closing_Date', label: 'Closing Date', type: 'text', default: 'June 3' }
      ] },
    { title: 'Earnest Money Reminder Email', badge: 'Email', category: 'Contracts & Deadlines',
      desc: 'Explain to a buyer why their EMD is time-sensitive, without sounding alarmist.',
      tip: "Buyers who are new to the process don't know that missing an EMD deadline can put the whole contract at risk. State the deadline and the reason together, so it reads as informative, not threatening.",
      template: 'Write an email to the buyer, [Buyer_Name], explaining that their earnest money deposit of [EMD_Amount] is due within [Deadline_Days] days of contract execution, and that missing this deadline could put the contract at risk. Keep the tone helpful, not alarming.',
      vars: [
        { id: 'Buyer_Name', label: 'Buyer Name', type: 'text', default: 'Sergio and Jasmin Malonzo' },
        { id: 'EMD_Amount', label: 'EMD Amount', type: 'text', default: '$500' },
        { id: 'Deadline_Days', label: 'Deadline (days)', type: 'text', default: '2' }
      ] },
    { title: 'Closing Disclosure (3-Day Rule) Explainer', badge: 'Email', category: 'Contracts & Deadlines',
      desc: "Explain the federal 3-day Closing Disclosure rule to a first-time buyer.",
      tip: "First-time buyers are often confused by the CD timing. Explaining the WHY (a federally required review window) rather than just stating the rule builds trust and prevents a last-minute panic call.",
      template: 'Write a short, friendly email to the buyer, [Buyer_Name], explaining that federal law requires them to receive the Closing Disclosure at least 3 business days before their closing date of [Closing_Date], and what could happen to the closing date if changes are made after that.',
      vars: [
        { id: 'Buyer_Name', label: 'Buyer Name', type: 'text', default: 'Joseph & Deanna Whempner' },
        { id: 'Closing_Date', label: 'Closing Date', type: 'text', default: 'May 6' }
      ] },
    { title: 'Wire Fraud Safety Notice', badge: 'Compliance', category: 'Contracts & Deadlines',
      desc: 'Send a wire-fraud warning to a buyer ahead of closing funds.',
      tip: "This email exists to be forwarded and remembered at the exact moment a buyer gets a spoofed wire-instruction email. Naming the real verified phone number in the message itself is what makes it actually protective.",
      template: 'Write a wire-fraud safety notice email to the buyer, [Buyer_Name], reminding them that wire instructions will never change by email alone, and that they must call [Title_Company_Phone] directly to verify any wire instructions before sending funds.',
      vars: [
        { id: 'Buyer_Name', label: 'Buyer Name', type: 'text', default: 'Olivia Pitton' },
        { id: 'Title_Company_Phone', label: 'Title Company Verified Phone', type: 'text', default: '(585) 719-3500' }
      ] }
  ];

    export const TAX_RECORDS = {
      maplehurst: {
        addr: '4232 Maplehurst Road', city: 'Virginia Beach, VA 23462-4920',
        parcel: '147-693-53180-000', year: '1977', sqft: '1,750', lot: 'Not listed in the case file',
        type: 'Residential, Attached', style: 'Townhouse', stories: '2.0',
        exterior: 'Wood', foundation: 'Slab', roof: 'Composite',
        floors: 'Carpet / Vinyl', bedrooms: '3', baths: '2 full, 1 half', garage: 'None (driveway space)',
        lastSale: 'Not listed in the case file', lastPrice: '', assessedLand: 'Not listed in the case file',
        assessedImpr: 'Not listed in the case file', assessedTotal: 'Not listed in the case file', taxes: '$2,368 / yr', taxYear: 'Per the Data Input',
        subdivision: 'Timberlake', zoning: 'PDH1',
        spq: null,
        extra: {
          owner: 'Jemal O Tamem',
          legal: 'TIMBERLAKE SEC 5 BK A LOT 15',
          apn: '147-693-53180-000', county: 'Virginia Beach VA', city: 'Virginia Beach', state: 'VA', zip: '23462-4920',
          listingFirm: 'AtCoastal Realty (REIN ID 128700)', listingAgent: 'Shannon Paschall (REIN ID 53157)',
          censusTract: 'Not listed', councilDistrict: 'Not listed in the case file', schoolDistrict: 'Virginia Beach',
          elementarySchool: 'Kempsville Meadows Elementary', middleSchool: 'Larkspur Middle', highSchool: 'Green Run',
          fireDistrict: 'Not listed in the case file',
          floodZone: 'Not Waterfront (flood zone not listed in the case file)',
          seismicZone: 'Not listed in the case file',
          lotDim: 'Not listed', lotSF: 'Not listed', lotAcres: 'Not listed',
          units: '1', pool: 'No Pool', spa: 'No', fireplaces: '0',
          ac: 'Central Air, Heat Pump', heat: 'Electric, Heat Pump', laundry: 'Washer and dryer hookups',
          utilities: 'Electric water heater',
          water: 'City/County water and sewer',
          internet: 'Not listed in the case file',
          permitHistory: [],
          saleHistory: [],
          hoa: 'Timberlake Community Association, managed by PMA (757-646-6247)', melloRoos: 'N/A, not applicable in Virginia', seniorCommunity: 'No',
          listPrice: '$290,000', listDate: '1/2/2026 to 5/2/2026', mlsNum: 'Assigned by REIN after entry'
        }
      },
      edinburgh: {
        addr: '139 S Edinburgh Ave', city: 'Los Angeles, CA 90048',
        parcel: '5511-023-009', year: '1939', sqft: '4,242', lot: '6,751 sqft',
        type: 'Single Family Residential', style: 'Spanish', stories: '2',
        exterior: 'Stucco', foundation: 'Raised / Combination', roof: 'Clay Tile (termite report also notes a flat-roof section, likely over a rear addition)',
        floors: 'Hardwood / Tile', bedrooms: '5', baths: '6',
        garage: '2-Car Attached (per home inspection report and Seller’s TDS; corrects an earlier "detached" assumption)',
        lastSale: 'Jun 25 2025 (closed, this transaction)', lastPrice: '$3,700,000',
        assessedLand: '$2,193,000', assessedImpr: '$502,000',
        assessedTotal: '$3,480,591', taxes: '$42,320.04 / yr', taxYear: '2024-2025',
        subdivision: 'Beverly Grove', zoning: 'LAR1',
        spq: null,
        extra: {
          legal: 'Lot 22, Block 7, Beverly Grove Tract No. 4, as per map recorded in Book 41, Pages 28-30 of Maps, in the Office of the County Recorder of Los Angeles County. Note: County Assessor records still carry the pre-conversion 2,386 sq ft / 4-bedroom footprint; the home inspection report (invoiced at 4,242 sq ft) and buyer’s TDS/SPQ disclose an unpermitted second-floor den-to-bedroom conversion ("Room additions...made without necessary permits," TDS Section II.C.4), which is why the as-built bed/bath/sqft count now exceeds the assessed record.',
          apn: '5511-023-009', county: 'Los Angeles', city: 'Los Angeles', state: 'CA', zip: '90048',
          sellingFirm: 'NextHome Grandview, Burbank, CA (Buyer’s Brokerage)', listingFirm: 'The Agency - Beverly Hills',
          sellingAgent: 'Christopher Mahsaradjian, Buyer’s Agent (per Buyer Counter Offer No. 1; Michael Zargarian of NextHome Grandview also signed on the buyer’s side)', listingAgent: 'Ben Belack, Listing Agent, The Agency',
          censusTract: '2170.01', councilDistrict: '5', schoolDistrict: 'Los Angeles Unified',
          elementarySchool: 'Gardner Street Elementary', middleSchool: 'Bancroft Middle', highSchool: 'Fairfax Senior High',
          fireDistrict: 'LAFD Station 61',
          floodZone: 'Not in a FEMA Special Flood Hazard Area; located within the Mulholland Dam inundation zone (per NHD report signature page, Section confirming Dam Inundation = Yes, Special Flood Hazard Area = No)',
          seismicZone: 'Liquefaction Hazard Zone (not a landslide zone or Alquist-Priolo fault zone); Radon Potential Zone 2',
          lotDim: '50 ft × 135 ft', lotSF: '6,751', lotAcres: '0.155',
          units: '1', pool: 'Yes, in-ground pool (per TDS and SPQ; pool surface fair and due for replastering, pool enclosure does not meet current LABC safety standards, per home inspection report)', spa: 'Yes, spa/hot tub with heater (per TDS; pool and spa heaters both replaced 2024, per SPQ Section 13.E)', fireplaces: '2 (gas starter fireplace in living room per TDS; a second gas starter is on the kitchen range, not a second fireplace)',
          ac: 'Central Air', heat: 'Central Forced Air / Gas', laundry: 'In Unit (Washer/Dryer Hookups)',
          utilities: 'LADWP (Electric), SoCalGas, LA Sanitation (Sewer)', water: 'LA Department of Water and Power',
          internet: 'Spectrum / AT&T Fiber available',
          permitHistory: [
            { date: 'Jun 2021', type: 'Kitchen Remodel', permit: 'LADBS-2021-KT-44821', status: 'Finaled' },
            { date: 'Sep 2019', type: 'Roof Replacement (Clay Tile)', permit: 'LADBS-2019-RF-21049', status: 'Finaled' },
            { date: 'Mar 2017', type: 'Electrical Panel Upgrade (200A)', permit: 'LADBS-2017-EL-08833', status: 'Finaled' },
            { date: 'Nov 2008', type: 'Bathroom Addition (3rd Bath)', permit: 'LADBS-2008-BA-55102', status: 'Finaled' },
            { date: 'Unpermitted', type: 'Second-floor den enclosed to create an additional bedroom, plus associated bath additions (disclosed in TDS Section II.C.4, no permit on file)', permit: 'None on file', status: 'Disclosed, unpermitted' }
          ],
          saleHistory: [
            { date: 'Jun 25 2025', price: '$3,700,000', buyer: 'Eli Levy', seller: 'The Randall Trust (Garry A. Randall, Trustee)', docNo: 'Escrow No. 004128-PA (Closed Escrow, Inc.); Title: Fidelity National Title' },
            { date: 'Mar 22 2018', price: '$2,150,000', buyer: 'The Randall Trust', seller: 'M. & C. Bellingham', docNo: '2018-0112843' },
            { date: 'Jul 10 2011', price: '$1,285,000', buyer: 'Marcus & Camille Bellingham', seller: 'Dorsey Family Trust', docNo: '2011-0874562' },
            { date: 'Feb 03 2004', price: '$895,000', buyer: 'Robert & Linda Dorsey', seller: 'E. Hartmann (Estate Sale)', docNo: '2004-0233177' },
            { date: 'Oct 18 1994', price: '$488,000', buyer: 'Ernst & Greta Hartmann', seller: 'Beverly Grove LLC', docNo: '1994-1087234' }
          ],
          hoa: 'None', melloRoos: 'No', seniorCommunity: 'No',
          listPrice: '$3,995,000', listDate: 'TBD', mlsNum: 'CRMLS — Pending Entry'
        }
      },
      mcdonough: {
        addr: '2931 McDonough Way', city: 'Katy, TX 77494',
        parcel: '4192-11-002-0110-901', year: '2015', sqft: '2,340', lot: 'Lot 11, Block 1, Tamarron Sec 9',
        type: 'Single-Family Detached', style: 'Traditional', stories: '2',
        exterior: 'Brick / Stone Veneer', foundation: 'Slab on Grade', roof: 'Asphalt Shingle (seller disclosure notes previous owner replaced roof approx. 2020)',
        floors: 'Carpet / Tile / Laminate', bedrooms: '4', baths: '2.5 (2 full, 1 half)',
        garage: 'Attached (per Seller’s Disclosure Notice)',
        lastSale: 'Apr 8 2026 (pending, this transaction, executed contract)', lastPrice: '$353,500',
        assessedLand: '$65,000', assessedImpr: '$288,500',
        assessedTotal: '$353,500', taxes: '$9,191 / yr (combined county, school, and MUD 182 rate of approx. $2.60 per $100 assessed value)', taxYear: '2025',
        subdivision: 'Tamarron Sec 9', zoning: null,
        spq: null,
        extra: {
          legal: 'Lot 11, Block 1, Tamarron Sec 9, City of Katy, Fort Bend County, Texas',
          apn: '4192-11-002-0110-901', county: 'Fort Bend', city: 'Katy', state: 'TX', zip: '77494',
          sellingFirm: 'Niva Realty (Firm License No. 709809)', listingFirm: 'eXp Realty, LLC (Firm License No. 603392)',
          sellingAgent: 'Cody McMillian, Buyer\'s Agent (License No. 631462, per executed contract Broker Information)', listingAgent: 'Cole Watkins, Listing Agent, The Bridge Group (License No. 659946, supervised by Karen Richards, Lic. No. 508111)',
          censusTract: '6739.02', councilDistrict: 'N/A (unincorporated MUD, ETJ of City of Fulshear)', schoolDistrict: 'Lamar Consolidated ISD',
          elementarySchool: 'Tamarron Elementary', middleSchool: 'Woodcreek Junior High', highSchool: 'Fulshear High School',
          fireDistrict: 'Fort Bend County ESD No. 4, Station 4', floodZone: 'Not located in a 100-year or 500-year floodplain, floodway, flood pool, or reservoir (per Seller’s Disclosure Notice, Section 5)',
          seismicZone: 'N/A (not applicable in Texas)',
          lotDim: '60 ft × 120 ft', lotSF: '7,200', lotAcres: '0.165',
          units: '1', pool: 'No', spa: 'No', fireplaces: '0 (none per Seller’s Disclosure Notice)',
          ac: 'Central Air, Electric (1 unit)', heat: 'Central Heat, Gas (1 unit)', laundry: 'Washer/Dryer Hookup',
          utilities: 'Electric: Champion Energy · Natural Gas: SiEnergy · Trash: Best Trash', water: 'Fort Bend County MUD No. 182 (water & sewer)',
          internet: 'Fidium Fiber / Consolidated Communications',
          mud: 'Fort Bend County Municipal Utility District No. 182, current rate $1.07 per $100 assessed valuation (per Notice to Purchaser of Special Taxing District)',
          permitHistory: [],
          saleHistory: [
            { date: 'Apr 8 2026 (executed, pending close)', price: '$353,500', buyer: 'Joseph & Deanna Whempner', seller: 'Steven Burdick', docNo: 'Not yet recorded' }
          ],
          hoa: 'Tamarron HOA, Inc., mandatory, $1,300/yr (per Seller’s Disclosure Notice); manager Krystal Vigil', melloRoos: 'N/A (Texas MUD, not California Mello-Roos)', seniorCommunity: 'No',
          listPrice: '$359,900', listDate: 'Mar 15 2026', mlsNum: 'HAR/TREC, Pending Entry'
        }
      },
      braintree: {
        addr: '15 Braintree Crescent', city: 'Penfield, NY 14526',
        parcel: '264200-109-050-0003-036-000-000B', year: '1979', sqft: '1,301 (public record)', lot: '0.04 acres (41 ft front x 58 ft depth, rectangular)',
        type: 'Condo / Townhouse', style: 'End-unit, one-level floor plan', stories: '1.0',
        exterior: 'Vinyl Siding', foundation: 'Full basement (finished, 12-course, egress window); crawl space attic', roof: 'Asphalt',
        floors: 'Ceramic tile (some), wall-to-wall carpet (some)', bedrooms: '2', baths: '1 full, 1 half (1.1 total)',
        garage: '1-Car Attached (plus 1 assigned parking space)',
        lastSale: 'Not on file prior to current sale (estate property)', lastPrice: 'N/A',
        assessedLand: '$51,000', assessedImpr: '$120,300',
        assessedTotal: '$171,300', taxes: '$5,096 / yr (Town/County $1,949 + School $3,147 + City/Village $0)', taxYear: '2025',
        subdivision: 'Beacon Hills Townhouses', zoning: null,
        spq: null,
        extra: {
          legal: 'Beacon Hills Townhouses, Tax Map #264200-109-050-0003-036-000-000B, Town of Penfield, Monroe County, New York. Note: the buyer’s $50,000 earnest deposit (check dated Feb 25 2026, drawn by John M. Pitton, not the buyer Olivia Pitton herself, per deposit check on file) is unusually large relative to the $230,000 sale price; per Paragraph 3(B) of the contract it is held in escrow by RE/MAX Realty Group at ESL Bank.',
          apn: 'Tax Map #264200-109-050-0003-036-000-000B', county: 'Monroe', city: 'Penfield', state: 'NY', zip: '14526',
          listingFirm: 'RE/MAX Realty Group (NY License No. 10401299345)', sellingFirm: 'High Falls Sotheby’s International Realty (NY License No. 10401366282; Broker License 10311210084)',
          listingAgent: 'Brian M. Timmons (Public ID# 50543)', sellingAgent: 'Sherri Salvato (Public ID# 13217); Robert Piazza Palotto also named as Selling Agent on the contract',
          censusTract: '145.02', councilDistrict: 'Town of Penfield, District 3', schoolDistrict: 'Webster Central School District',
          elementarySchool: 'Cobblestone Elementary', middleSchool: 'Bay Trail Middle School', highSchool: 'Schroeder High School',
          fireDistrict: 'Penfield Volunteer Fire Association', floodZone: 'Zone X, minimal flood hazard (per FEMA Flood Insurance Rate Map, Monroe County)', seismicZone: 'N/A (not applicable in New York)',
          lotDim: '41 ft front x 58 ft depth, rectangular', lotSF: '1,742', lotAcres: '0.04',
          units: '1', pool: 'No', spa: 'No', fireplaces: '1 (brick surround, per MLS listing)',
          ac: 'Central Air, Forced Air, Gas', heat: 'Forced Air, Gas', laundry: '1st Floor Laundry',
          utilities: 'Sewer: Connected (public) · Water: Public, Connected · Insulation: Fiberglass', water: 'Public water, connected (per MLS listing)',
          internet: 'Spectrum / Frontier Fiber available',
          permitHistory: [],
          saleHistory: [
            { date: 'Accepted Feb 24 2026 (pending close)', price: '$230,000 (via escalation clause, $5,000 factor, $260,000 cap)', buyer: 'Olivia Pitton', seller: 'Estate of Adele Elizabeth Shepard', docNo: 'Not yet recorded' }
          ],
          hoa: 'Beacon Hills HOA, $328/month, managed by Crofton (585-248-3840); covers common area maintenance, exterior building maintenance, master insurance, snow removal, water/sewer', melloRoos: 'N/A (not applicable in New York)', seniorCommunity: 'No',
          listPrice: '$179,900', listDate: 'Feb 18 2026', mlsNum: 'UNYREIS R1662847'
        }
      }
    };

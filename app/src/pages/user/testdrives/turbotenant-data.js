/* TurboTenant test drive: the practice data (copied from testdrive-turbotenant.html).
   fresh() hands out a new copy for each visit, as a page load did. */

export function fresh() {
  const props = [
  {id:'lyford', title:'Modern 2BR Condo in Hampton, VA | Available 07/07 | $1275/mo', addr:'8 Lyford Key , A, Hampton, VA 23666', short:'8 Lyford Key , A', rid:'2730048', rent:1275, status:'Marketing Off', tenants:1, leads:0, applicants:0, emoji:'\u{1F3E2}'},
  {id:'coley', title:'Renovated 1BR Apartment | 510 Coley Street', addr:'510 Coley Street, Hampton, VA 23661', short:'510 Coley Street', rid:'2714302', rent:866, status:'Rented', tenants:1, leads:0, applicants:0, emoji:'\u{1F3E0}'},
  {id:'britt', title:'Spacious 4BR Home | 23020 Britt Way', addr:'23020 Britt Way, Carrollton, VA 23314', short:'23020 Britt Way', rid:'2708821', rent:2625, status:'Rented', tenants:1, leads:2, applicants:0, emoji:'\u{1F3E1}'},
  {id:'state2', title:'324 State St, Unit 2', addr:'324 State St, 2, Portsmouth, VA 23704', short:'324 State St. 2', rid:'2701177', rent:1240, status:'Rented', tenants:1, leads:0, applicants:0, emoji:'\u{1F3D8}'},
  {id:'state4', title:'324 State St, Unit 4', addr:'324 State St, 4, Portsmouth, VA 23704', short:'324 State St 4', rid:'2701181', rent:1200, status:'Rented', tenants:2, leads:0, applicants:0, emoji:'\u{1F3D8}'},
  {id:'johnstown', title:'5234 Johnstown Ln', addr:'5234 Johnstown Ln, Suffolk, VA 23435', short:'5234 Johnstown Ln', rid:'2698554', rent:1805, status:'Rented', tenants:1, leads:0, applicants:0, emoji:'\u{1F3E0}'},
  {id:'foley', title:'916 Foley Drive', addr:'916 Foley Drive, Hampton, VA 23666', short:'916 Foley Drive', rid:'2697310', rent:1825, status:'Rented', tenants:1, leads:0, applicants:0, emoji:'\u{1F3E0}'},
  {id:'scotts', title:'6334 Scottsfield Dr', addr:'6334 Scottsfield Dr, Suffolk, VA 23435', short:'6334 Scottsfield Dr', rid:'2695822', rent:1925, status:'Rented', tenants:1, leads:0, applicants:0, emoji:'\u{1F3E1}'},
  {id:'valor', title:'506 Valor Ct', addr:'506 Valor Ct, Hampton, VA 23666', short:'506 Valor Ct', rid:'2691140', rent:1900, status:'Rented', tenants:1, leads:0, applicants:0, emoji:'\u{1F3E0}'},
  {id:'millswamp', title:'11100 Mill Swamp Road', addr:'11100 Mill Swamp Road, Smithfield, VA 23430', short:'11100 Mill Swamp', rid:'2688973', rent:1795, status:'Rented', tenants:1, leads:0, applicants:0, emoji:'\u{1F3E1}'},
  {id:'brighton', title:'3517 Brighton St', addr:'3517 Brighton St, Portsmouth, VA 23707', short:'3517 Brighton St', rid:'2686001', rent:1900, status:'Rented', tenants:1, leads:0, applicants:0, emoji:'\u{1F3E0}'},
  {id:'woodgate', title:'1938 Woodgate Arch', addr:'1938 Woodgate Arch, Chesapeake, VA 23320', short:'1938 Woodgate Arch', rid:'2684118', rent:1625, status:'Rented', tenants:1, leads:0, applicants:0, emoji:'\u{1F3D8}'}
];

  const charges = [
  {id:1, month:'September 2026', due:'09/05/2026', lease:'510 Coley Street - Anayzia', amt:866, dueAmt:866, status:'unpaid', note:'Sent to your tenant(s) on August 20, 2026. The payment will be deposited into <b>TOWNEBANK - Integrity Rental Properties llC</b> bank account.'},
  {id:2, month:'September 2026', due:'09/01/2026', lease:'23020 Britt Way - Ryan McDaniel', amt:2625, dueAmt:0, status:'paid', depDate:'08/21/2026', depBank:'TOWNEBANK - Integrity Rental Properties llC', note:'Paid ahead of schedule through the tenant portal.'},
  {id:3, month:'September 2026', due:'09/01/2026', lease:'8 Lyford Key, A - LaShanda', amt:1275, dueAmt:1275, status:'autopay', note:'Autopay is scheduled for the due date from the tenant’s saved payment method.'},
  {id:4, month:'September 2026', due:'09/01/2026', lease:'324 State St, 2 - Courtney', amt:1240, dueAmt:1240, status:'unpaid', note:'Sent to your tenant(s) on August 20, 2026. The payment will be deposited into <b>TOWNEBANK - Integrity Rental Properties llC</b> bank account.'},
  {id:5, month:'September 2026', due:'09/01/2026', lease:'324 State St 4 - Calvin & Carl', amt:1200, dueAmt:1200, status:'unpaid', note:'Sent to your tenant(s) on August 20, 2026. The payment will be deposited into <b>TOWNEBANK - Integrity Rental Properties llC</b> bank account.'},
  {id:6, month:'September 2026', due:'09/01/2026', lease:'3517 Brighton St - Iesha', amt:1900, dueAmt:1900, status:'unpaid', note:'Sent to your tenant(s) on August 20, 2026.'},
  {id:7, month:'September 2026', due:'09/01/2026', lease:'916 Foley Drive - Darly', amt:1825, dueAmt:1825, status:'autopay', note:'Autopay is scheduled for the due date.'},
  {id:8, month:'September 2026', due:'09/01/2026', lease:'5234 Johnstown Ln - Marshawna', amt:1805, dueAmt:1805, status:'unpaid', note:'Sent to your tenant(s) on August 20, 2026.'},
  {id:9, month:'September 2026', due:'09/01/2026', lease:'6334 Scottsfield Dr - Talisa', amt:1925, dueAmt:1925, status:'autopay', note:'Autopay is scheduled for the due date.'},
  {id:10, month:'September 2026', due:'09/01/2026', lease:'1938 Woodgate Arch - Jaylin', amt:1625, dueAmt:1625, status:'unpaid', note:'Sent to your tenant(s) on August 20, 2026.'},
  {id:11, month:'September 2026', due:'09/01/2026', lease:'306 Vater Ct - Kimbayla', amt:1080, dueAmt:1080, status:'unpaid', note:'Sent to your tenant(s) on August 20, 2026.'},
  {id:12, month:'September 2026', due:'09/01/2026', lease:'11100 Mill Swamp - Anthony', amt:1795, dueAmt:1795, status:'autopay', note:'Autopay is scheduled for the due date.'}
];
  const nextChargeId = 100;

  const deposits = [
  {month:'August 2026', depDate:'08/21/2026', payDate:'08/19/2026', tenant:'Ryan McDaniel', lease:'23020 Britt Way - Ryan McDaniel', bank:'TOWNEBANK - Integrity ...', amt:2625},
  {month:'August 2026', depDate:'08/20/2026', payDate:'08/19/2026', tenant:'Ryan McDaniel', lease:'23020 Britt Way - Ryan McDaniel', bank:'TOWNEBANK - Integrity ...', amt:3133},
  {month:'August 2026', depDate:'08/11/2026', payDate:'08/05/2026', tenant:'DARLY MOORE', lease:'916 Foley Drive - Darly', bank:'TOWNEBANK - Integrity ...', amt:1825},
  {month:'August 2026', depDate:'08/11/2026', payDate:'08/05/2026', tenant:'Marshawna Cuffee', lease:'5234 Johnstown Ln - Marshawna', bank:'TOWNEBANK - Integrity ...', amt:1805},
  {month:'August 2026', depDate:'08/06/2026', payDate:'08/04/2026', tenant:'Talisa McRae', lease:'6334 Scottsfield Dr - Talisa', bank:'TOWNEBANK - Integrity ...', amt:1925},
  {month:'August 2026', depDate:'08/04/2026', payDate:'08/02/2026', tenant:'Keshayla Johnson', lease:'506 Valor Ct - Keshayla', bank:'TOWNEBANK - Integrity ...', amt:1900},
  {month:'July 2026', depDate:'07/31/2026', payDate:'07/31/2026', tenant:'Calvin Fonvilla', lease:'324 State St 4 - Calvin & Carl', bank:'TOWNEBANK State Stre...', amt:1200},
  {month:'July 2026', depDate:'07/16/2026', payDate:'07/14/2026', tenant:'Courtney Johnson', lease:'324 State St, 2 - Courtney', bank:'TOWNEBANK - Integrity ...', amt:1278},
  {month:'July 2026', depDate:'07/15/2026', payDate:'07/13/2026', tenant:'Anayzia Jenkins', lease:'510 Coley Street - Anayzia', bank:'TOWNEBANK - Integrity ...', amt:552.6},
  {month:'July 2026', depDate:'07/14/2026', payDate:'07/12/2026', tenant:'Marshawna Cuffee', lease:'5234 Johnstown Ln - Marshawna', bank:'TOWNEBANK - Integrity ...', amt:1805},
  {month:'July 2026', depDate:'07/10/2026', payDate:'07/08/2026', tenant:'Iesha Wyche', lease:'3517 Brighton St - Iesha', bank:'TOWNEBANK - Integrity ...', amt:1900},
  {month:'July 2026', depDate:'07/06/2026', payDate:'07/02/2026', tenant:'Keshayla Johnson', lease:'506 Valor Ct - Keshayla', bank:'TOWNEBANK - Integrity ...', amt:1900}
];

  const maint = [
  {id:1, added:'Aug 14, 2026', title:'AC Not Cooling – High Indoor Temperature', rental:'510 Coley Street', last:'Aug 21, 2026 03:13pm', status:'Resolved', starred:false,
   requested:'Aug 14, 2026 | 10:55 am', preferred:'Anytime', category:'Heating and Cooling',
   desc:'Tenant reports that the AC is not cooling the home properly. The thermostat is set to 72°F, but the indoor temperature has continued to rise, reaching approximately 80°F, and the home feels warm and humid. The issue is affecting both the downstairs and upstairs areas, with the upstairs being significantly warmer.\n\nTenant reports that the AC has previously worked properly without any issues. Please inspect the HVAC system, identify the cause of the cooling issue, and make the necessary repairs. Tenant’s adult daughter is available at the property to provide access.',
   pro:'Central Air Conditioning Repair or Maintenance specialist',
   activity:[
     {t:'Status Update: Resolved', d:'Aug 21, 2026 | 03:13 PM', p:''},
     {t:'Note Added by Bill', d:'Aug 14, 2026 | 11:28 AM', p:'I contacted Ricky and scheduled the appointment to get that resolved on the next available slot.'},
     {t:'Work Order Sent', d:'Aug 14, 2026 | 10:58 AM', p:'Tenant reports that the AC is not cooling the home properly. The thermostat is set to 72°F, but the indoor temperature has continued to rise...'},
     {t:'Status Update: In Progress', d:'Aug 14, 2026 | 10:58 AM', p:''},
     {t:'Requested by You', d:'Aug 14, 2026 | 10:55 AM', p:''}
   ]},
  {id:2, added:'Jul 11, 2026', title:'Bathtub Faucet Back Dripping', rental:'6334 Scottsfield Drive', last:'Jul 16, 2026 11:35am', status:'Resolved', starred:false, requested:'Jul 11, 2026 | 09:12 am', preferred:'Anytime', category:'Plumbing', desc:'Tenant reports the bathtub faucet keeps dripping after it is shut off. Please inspect the cartridge and washers and repair as needed.', pro:'Plumbing Repair specialist', activity:[{t:'Status Update: Resolved', d:'Jul 16, 2026 | 11:35 AM', p:''},{t:'Requested by You', d:'Jul 11, 2026 | 09:12 AM', p:''}]},
  {id:3, added:'Jul 10, 2026', title:'Bees are entering the properties.', rental:'324 State St', last:'Jul 15, 2026 08:23am', status:'Resolved', starred:false, requested:'Jul 10, 2026 | 02:40 pm', preferred:'Anytime', category:'Pest Control', desc:'Tenant reports bees entering through a gap near the roof line. Please schedule pest control and seal the entry point.', pro:'Pest Control specialist', activity:[{t:'Status Update: Resolved', d:'Jul 15, 2026 | 08:23 AM', p:''},{t:'Requested by You', d:'Jul 10, 2026 | 02:40 PM', p:''}]},
  {id:4, added:'Jul 08, 2026', title:'Dangerous Rotting Tree', rental:'11100 Mill Swamp Road', last:'Jul 17, 2026 07:11am', status:'Resolved', starred:false, requested:'Jul 08, 2026 | 11:05 am', preferred:'Anytime', category:'Landscaping', desc:'Large tree near the driveway is rotting and dropping limbs. Needs assessment and likely removal before it becomes a hazard.', pro:'Tree Removal specialist', activity:[{t:'Status Update: Resolved', d:'Jul 17, 2026 | 07:11 AM', p:''},{t:'Requested by You', d:'Jul 08, 2026 | 11:05 AM', p:''}]},
  {id:5, added:'Jul 02, 2026', title:'Install A/C Units in Each Bedroom', rental:'324 State St, 2', last:'Jul 06, 2026 07:23am', status:'Resolved', starred:false, requested:'Jul 02, 2026 | 04:30 pm', preferred:'Coordinate a time first', category:'Heating and Cooling', desc:'Install window A/C units in both bedrooms ahead of the summer heat.', pro:'HVAC specialist', activity:[{t:'Status Update: Resolved', d:'Jul 06, 2026 | 07:23 AM', p:''},{t:'Requested by You', d:'Jul 02, 2026 | 04:30 PM', p:''}]},
  {id:6, added:'Jul 01, 2026', title:'The HVAC is not working', rental:'23020 Britt Way', last:'Jul 03, 2026 10:17am', status:'Resolved', starred:false, requested:'Jul 01, 2026 | 08:44 am', preferred:'Anytime', category:'Heating and Cooling', desc:'HVAC is unresponsive on both heat and cool settings. Breaker was checked and reset with no change.', pro:'HVAC specialist', activity:[{t:'Status Update: Resolved', d:'Jul 03, 2026 | 10:17 AM', p:''},{t:'Requested by You', d:'Jul 01, 2026 | 08:44 AM', p:''}]}
];
  const nextMaintId = 100;
  const maintPros = ['Charles','Luis','Ricky','Thomas','Wakelin'];
  const maintCats = ['Appliances','Cabinets/Countertops','Doors/Windows','Electrical','Fencing','Fireplace','Flooring','Heating and Cooling','Keys/Locks','Landscaping','Pest Control','Plumbing','Pool','Roof','Other'];

  const leases = [
  {cur:'CURRENT LEASE', name:'1938 Woodgate Arch - Jaylin', prop:'1938 Woodgate Arch', term:'08/26/2024 - 08/26/2025', unpaid:'$1,625'},
  {cur:'CURRENT LEASE', name:'324 State St. 1 - Tammy', prop:'324 State St, 1', term:'12/05/2024 - 12/04/2025', unpaid:'$1,080'},
  {cur:'CURRENT LEASE', name:'324 State St. 3 - Anthony', prop:'324 State St, 3', term:'01/01/2025 - 12/31/2025', unpaid:'$1,080'},
  {cur:'CURRENT LEASE', name:'510 Coley Street - Anayzia', prop:'510 Coley Street', term:'04/01/2025 - 03/31/2026', unpaid:'$866'},
  {cur:'CURRENT LEASE', name:'5234 Johnstown Ln - Marshawna', prop:'5234 Johnstown Lane', term:'08/15/2023 - 08/15/2026', unpaid:'$1,805'},
  {cur:'CURRENT LEASE', name:'916 Foley Drive - Darly', prop:'916 Foley Drive, door code 7448', term:'08/23/2025 - 08/22/2026', unpaid:'$1,825'},
  {cur:'ENDING SOON', name:'506 Valor Ct - Keshayla', prop:'506 Valor Ct', term:'09/01/2025 - 09/01/2026', unpaid:'$1,900', soon:true},
  {cur:'CURRENT LEASE', name:'11100 Mill Swamp - Anthony', prop:'11100 Mill Swamp Road', term:'02/06/2026 - 02/05/2027', unpaid:'$1,795'}
];

  const docs = [
  {date:'06/04/2026', title:'8 Lyford Key A - Lease - LaShanda Barnes signed', cat:'Lease Agreement', rental:'8 Lyford Key , A', esign:'✓'},
  {date:'06/04/2026', title:'Signed - Virginia Statement of Tenant Rights and R...', cat:'Vrlta Statement', rental:'8 Lyford Key , A', esign:'✓'},
  {date:'05/21/2026', title:'324 State St #4 Tenant’s Insurance', cat:'Proof Of Insurance', rental:'324 State St, 4', esign:''},
  {date:'04/22/2026', title:'Lease - 324 State St #4 - Calvin & Carl signed', cat:'Lease Agreement', rental:'324 State St, 4', esign:'✓'},
  {date:'04/03/2026', title:'VRLTA statement 2025 - Calvin & Carl signed', cat:'Vrlta Statement', rental:'324 State St, 4', esign:'✓'},
  {date:'04/02/2026', title:'Iesha Welcome Letter', cat:'Other', rental:'3517 Brighton St', esign:''}
];

  const archivedLeads = [
  {id:1, nm:'Christine Williams', ini:'CW', col:'#E4572E', prop:'23020 Britt Way', date:'Aug 24, 2026', src:'Rent Path', isNew:true, email:'cswilliam5@example.com', phone:'(804) 555-6384', became:'08/24/2026',
   log:[{d:'08/24/2026 - 03:43 PM', t:'Status Change - Viewed', s:''},{d:'08/24/2026 - 02:39 AM', t:'Lead created from RentPath', s:''}]},
  {id:2, nm:'Shequina Dickens', ini:'SD', col:'#2E86AB', prop:'23020 Britt Way', date:'Aug 22, 2026', src:'Apartments', isNew:true, email:'sdickens@example.com', phone:'(757) 555-0142', became:'08/22/2026', log:[{d:'08/22/2026 - 10:02 AM', t:'Lead created from Apartments.com', s:''}]},
  {id:3, nm:'Jennifer may', ini:'JM', col:'#7C5CDB', prop:'23020 Britt Way', date:'Aug 22, 2026', src:'Rent Path', isNew:true, email:'jmay@example.com', phone:'(757) 555-0179', became:'08/22/2026', log:[{d:'08/22/2026 - 08:15 AM', t:'Lead created from RentPath', s:''}]},
  {id:4, nm:'Matt Wofford', ini:'MW', col:'#0E9F6E', prop:'23020 Britt Way', date:'Aug 22, 2026', src:'Apartments', isNew:true, email:'mwofford@example.com', phone:'(757) 555-0186', became:'08/22/2026', log:[{d:'08/22/2026 - 07:44 AM', t:'Lead created from Apartments.com', s:''}]},
  {id:5, nm:'Shequina Dickens', ini:'SD', col:'#2E86AB', prop:'23020 Britt Way', date:'Aug 21, 2026', src:'Apartments', isNew:false, email:'sdickens@example.com', phone:'(757) 555-0142', became:'08/21/2026', log:[{d:'08/21/2026 - 06:20 PM', t:'Lead created from Apartments.com', s:''}]},
  {id:6, nm:'Sheeria Yancey', ini:'SY', col:'#E8A33D', prop:'23020 Britt Way', date:'Aug 20, 2026', src:'Apartments', isNew:false, email:'syancey@example.com', phone:'(757) 555-0117', became:'08/20/2026', log:[{d:'08/20/2026 - 01:12 PM', t:'Lead created from Apartments.com', s:''}]}
];
  const activeLeads = [];
  const currentLead = null;
  const currentMaint = null;
  const currentProp = null;

  const archApplicants = [
  {nm:'Jessica Brock', prop:'23020 Britt Way', date:'08/13/2026', verified:true, full:true},
  {nm:'LaTasha Joyner', prop:'8 Lyford Key , A', date:'07/18/2026', verified:false},
  {nm:'Khalil Green', prop:'8 Lyford Key , A', date:'07/18/2026', verified:false},
  {nm:'Jeremiah Hampton', prop:'8 Lyford Key , A', date:'07/15/2026', verified:false}
];

  const tenants = [
  {nm:'Calvin Fonvilla', email:'calvinf06@example.com', ph:'(757) 555-5309', lease:'324 State St, 4 - Calvin & Carl', access:'Last active 08/19/26 - 11:39am'},
  {nm:'Carl Fort', email:'carlfort12@example.com', ph:'(757) 555-6947', lease:'324 State St, 4 - Calvin & Carl', access:'Last active 08/12/26 - 03:17pm'},
  {nm:'Courtney Johnson', email:'courtneyj94@example.com', ph:'(757) 555-0286', lease:'324 State St, 2 - Courtney', access:'Last active 08/12/26 - 06:14pm'},
  {nm:'Iesha Wyche', email:'ieshaw23@example.com', ph:'(757) 555-0771', lease:'3517 Brighton St - Iesha', access:'Last active 08/09/26 - 09:26am'},
  {nm:'Ryan McDaniel', email:'ryanmcd@example.com', ph:'(757) 555-0455', lease:'23020 Britt Way - Ryan McDaniel', access:'Last active 08/26/26 - 02:41pm'},
  {nm:'Anayzia Jenkins', email:'anayziaj@example.com', ph:'(757) 555-0233', lease:'510 Coley Street - Anayzia', access:'Last active 08/26/26 - 02:34pm'},
  {nm:'Keshayla Johnson', email:'keshaylaj@example.com', ph:'(757) 555-0301', lease:'506 Valor Ct - Keshayla', access:'Last active 08/26/26 - 11:28am'},
  {nm:'Marshawna Cuffee', email:'marshawnac@example.com', ph:'(757) 555-0374', lease:'5234 Johnstown Ln - Marshawna', access:'Last active 08/25/26 - 04:02pm'},
  {nm:'LaShanda Barnes-Turner', email:'lashandabt@example.com', ph:'(757) 555-0428', lease:'8 Lyford Key, A - LaShanda', access:'Invited - not signed up yet'},
  {nm:'Jaylin Paul', email:'jaylinp@example.com', ph:'(757) 555-0499', lease:'1938 Woodgate Arch - Jaylin', access:'Last active 08/25/26 - 01:11pm'},
  {nm:'DARLY MOORE', email:'darlym@example.com', ph:'(757) 555-0512', lease:'916 Foley Drive - Darly', access:'Last active 08/25/26 - 12:40pm'},
  {nm:'Talisa McRae', email:'talisam@example.com', ph:'(757) 555-0633', lease:'6334 Scottsfield Dr - Talisa', access:'Last active 08/25/26 - 10:05am'},
  {nm:'Anthony Wikel', email:'anthonyw@example.com', ph:'(757) 555-0644', lease:'11100 Mill Swamp - Anthony', access:'Last active 08/24/26 - 08:47pm'},
  {nm:'Tammy Reid', email:'tammyr@example.com', ph:'(757) 555-0655', lease:'324 State St, 1 - Tammy', access:'Last active 08/23/26 - 05:19pm'},
  {nm:'Anthony Carter', email:'anthonyc@example.com', ph:'(757) 555-0688', lease:'324 State St, 3 - Anthony', access:'Last active 08/22/26 - 07:31am'},
  {nm:'Kimbayla Morris', email:'kimbaylam@example.com', ph:'(757) 555-0713', lease:'306 Vater Ct - Kimbayla', access:'Last active 08/21/26 - 06:58pm'},
  {nm:'Keith C. Keller', email:'keithk@example.com', ph:'(757) 555-0729', lease:'8 Lyford Key, B - Keith', access:'Last active 08/20/26 - 03:24pm'}
];

  const chats = [
  {ini:'RM', col:'#3AB09E', nm:'Ryan McDaniel', sub:'Lead: 23020 Britt Way', time:'2:41 PM', pv:'You: Hi Ryan! Welcome to yo...',
   msgs:[
     {dir:'out', tx:'Sounds Good.', meta:'11:28 AM - Read'},
     {dir:'in', tx:'We are here', meta:'1:16 PM'},
     {dir:'out', tx:'Oh okay. Let me check with the homeowners.', meta:'1:20 PM - Read'},
     {dir:'out', tx:'He will be arriving in 5 minutes.', meta:'1:28 PM - Read'},
     {dir:'out', tx:'Hi Ryan! Welcome to your new home! I’m here to help with any questions you may have during your time here.\n\nDuring the welcome walkthrough, we noticed a few minor issues with some of the window blinds and the ice maker tray. When you have a chance, could you please send me the measurements of the blinds and the ice maker tray? This will help me look for the correct replacement parts.\n\nThank you, and welcome again to your new home!', meta:'2:41 PM - Read'}
   ]},
  {ini:'AJ', col:'#E8A33D', nm:'Anayzia Jenkins', sub:'Tenant: 510 Coley Street', time:'2:34 PM', pv:'Anayzia Jenkins: Hello, I will ...', msgs:[{dir:'in', tx:'Hello, I will send the September payment on Friday.', meta:'2:34 PM'}]},
  {ini:'K', col:'#3AB09E', nm:'Keshayla Johnson', sub:'Tenant: 506 Valor Ct', time:'11:28 AM', pv:'You: Thank you so much for ...', msgs:[{dir:'out', tx:'Thank you so much for the update!', meta:'11:28 AM - Read'}]},
  {ini:'MC', col:'#2E86AB', nm:'Marshawna Cuffee', sub:'Tenant: 5234 Johnstown La...', time:'Yesterday', pv:'You: Let me confirm and get ...', msgs:[{dir:'out', tx:'Let me confirm and get back to you.', meta:'Yesterday - Read'}]},
  {ini:'LB', col:'#4A90C9', nm:'LaShanda Barnes-Turn...', sub:'Applicant: 8 Lyford Key Un...', time:'Yesterday', pv:'LaShanda Barnes-Turner: Go...', msgs:[{dir:'in', tx:'Good afternoon! Just checking on the lease paperwork.', meta:'Yesterday'}]},
  {ini:'JP', col:'#E4572E', nm:'Jaylin Paul', sub:'Tenant: 1938 Woodgate Arch', time:'Yesterday', pv:'You: Thank you!', msgs:[{dir:'out', tx:'Thank you!', meta:'Yesterday - Read'}]},
  {ini:'DM', col:'#3AB09E', nm:'DARLY MOORE', sub:'Tenant: 916 Foley Drive Un...', time:'Yesterday', pv:'You: Hi Darly, Just a friendly ...', msgs:[{dir:'out', tx:'Hi Darly, Just a friendly reminder that rent is due on the 1st.', meta:'Yesterday - Read'}]},
  {ini:'TM', col:'#E8843D', nm:'Talisa McRae', sub:'Tenant: 6334 Scottsfield Dr...', time:'Yesterday', pv:'You: Hi Talisa, Just a friendly ...', msgs:[{dir:'out', tx:'Hi Talisa, Just a friendly reminder that rent is due on the 1st.', meta:'Yesterday - Read'}]},
  {ini:'AW', col:'#7CB95C', nm:'Anthony Wikel', sub:'Tenant: 11100 Mill Swamp', time:'Yesterday', pv:'You: Got it, thank you!', msgs:[{dir:'out', tx:'Got it, thank you!', meta:'Yesterday - Read'}]}
];


  return { props, charges, nextChargeId, deposits, maint, nextMaintId, maintPros, maintCats, leases, docs, archivedLeads, activeLeads, currentLead, currentMaint, currentProp, archApplicants, tenants, chats };
}

export const icons = {
  dashboard:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
  messages:'<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  properties:'<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/></svg>',
  payments:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M15 9.5c0-1.4-1.3-2.5-3-2.5s-3 .9-3 2.2c0 2.9 6 1.6 6 4.4 0 1.3-1.3 2.4-3 2.4s-3-1.1-3-2.5"/></svg>',
  maintenance:'<svg viewBox="0 0 24 24"><path d="M14.7 6.3a4.5 4.5 0 0 0-6 5.6L3 17.6V21h3.4l5.7-5.7a4.5 4.5 0 0 0 5.6-6L14.5 12l-2.5-2.5z"/></svg>',
  leases:'<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  docs:'<svg viewBox="0 0 24 24"><path d="M12 19c2-4 7-3 8-8l-3.5-3.5C11 8 9 13 5 15z"/><path d="M5 15l-1 5 5-1"/></svg>',
  leads:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><path d="M4 20c0-3 2-5 5-5s5 2 5 5"/><circle cx="17" cy="7" r="2"/><path d="M15.5 12.5c2.5 0 4.5 1.5 4.5 4"/></svg>',
  applicants:'<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="9" r="2.5"/><path d="M7.5 17c.7-2.2 2.4-3.5 4.5-3.5s3.8 1.3 4.5 3.5"/></svg>',
  tenants:'<svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/></svg>',
  insights:'<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/></svg>',
  transactions:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/></svg>',
  help:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8v.5"/><circle cx="12" cy="17" r=".5"/></svg>'
};

export const NAV = [
  {id:'dashboard', lb:'Dashboard'}, {id:'messages', lb:'Messages'}, {id:'properties', lb:'Properties'},
  {id:'payments', lb:'Payments'}, {id:'maintenance', lb:'Maintenance'}, {id:'leases', lb:'Lease Profiles'},
  {id:'docs', lb:'Docs & E-Sign'},
  {sec:'Renters'}, {id:'leads', lb:'Leads'}, {id:'applicants', lb:'Applicants'}, {id:'tenants', lb:'Tenants'},
  {sec:'Accounting'}, {id:'insights', lb:'Insights'}, {id:'transactions', lb:'Transactions'},
  {sec:'Resources'}, {id:'help', lb:'Need Help?'}
];

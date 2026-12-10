/* The Property Manager test drive's case: the same data the plain page
   (testdrive-propertymanager.html) kept in its script. */
export const STAGES=[
  {id:'new',  nm:'New lead',        cls:'new'},
  {id:'call', nm:'Phone call',      cls:'call'},
  {id:'tour', nm:'Schedule tour',   cls:'tour'},
  {id:'wait', nm:'Waiting response',cls:'wait'},
  {id:'nogo', nm:'No go',           cls:'nogo'},
  {id:'lease',nm:'Make a Lease',    cls:'lease'}
];

export const PROP={short:'8 Lyford Key, A', rent:1275, addr:'8 Lyford Key , A, Hampton, VA 23666', min3x:3825};

export const CARDS=[
  {id:'tanya', nm:'Tanya Boston', ini:'TB', col:'#E8843D', stage:'new', isNew:true,
   fields:{location:'8 Lyford Ky', income:'$6,878', credit:'729', pets:'No', occupants:'1', phone:'+1 757 555 9339', email:'missboss.bxny@example.com', movein:'8/1/26', notes:'I work for BayPort Credit Union as a Branch Manager. 3 adult children'},
   chips:[{t:'Zillow',c:'doc'}],
   docs:[], log:[{t:'Lead created from Zillow inquiry',d:'Today 8:02 AM',b:'"Hi, I am very interested in the Hampton condo. When can I see it?"'}]},
  {id:'latasha', nm:'LaTasha Joyner', ini:'LJ', col:'#4A90C9', stage:'wait', isNew:false, locked:true,
   fields:{location:'8 Lyford Ky', income:'$4,650', credit:'—', pets:'No', occupants:'2', phone:'+1 757 555 0428', email:'lashj.rentals@example.com', movein:'8/15/26', notes:'Applied last week. Application already in TurboTenant.'},
   chips:[{t:'Applied',c:'ok'}], docs:[{ic:'&#128203;',nm:'TurboTenant application',ds:'submitted 07/18'}],
   log:[{t:'TurboTenant application received',d:'Jul 18',b:''}]},
  {id:'khalil', nm:'Khalil Green', ini:'KG', col:'#0E9F6E', stage:'wait', isNew:false, locked:true,
   fields:{location:'8 Lyford Ky', income:'$3,910', credit:'—', pets:'1 cat', occupants:'1', phone:'+1 757 555 0731', email:'kgreen.va@example.com', movein:'8/1/26', notes:'Referred by current tenant. Application already in TurboTenant.'},
   chips:[{t:'Applied',c:'ok'}], docs:[{ic:'&#128203;',nm:'TurboTenant application',ds:'submitted 07/18'}],
   log:[{t:'TurboTenant application received',d:'Jul 18',b:''}]}
];

export const FIELD_META=[
  ['location','T','01. Location'],['income','$','02. Income'],['credit','#','03. Credit Score'],
  ['pets','&#9634;','04. Do you have any pets?'],['occupants','#','05. Occupants'],['phone','&#9742;','06. Phone'],
  ['email','&#9993;','07. email'],['movein','&#128197;','08. Ideal Move In Date'],['notes','&#128172;','09. Notes']
];

const FORM_EMPLOYER='https://docs.google.com/forms/d/e/1FAIpQLSf6VAwMd3KdtRWrVr7MLnYLrx26pUae3uBsW3NTAi5AA-6Fhg/viewform';

const FORM_LANDLORD='https://docs.google.com/forms/d/e/1FAIpQLSeeWT6cO0Dr_kyA1k7Gpi64i_l6fsiag9usvoKVvFS9AHRdKQ/viewform';

export const VENDORS=[
  {id:'handyman', nm:'Charles — General Handyman', ic:'&#128296;', em:'charles.handyman@example.com', desc:'First call for general repairs'},
  {id:'electric', nm:'Luis — Licensed Electrician', ic:'&#9889;', em:'luis.electric@example.com', desc:'Anything electrical or panel-related'},
  {id:'plumber',  nm:'Ricky — Plumber', ic:'&#128295;', em:'ricky.plumbing@example.com', desc:'Leaks, water heaters, drains'},
  {id:'hvac',     nm:'Thomas — HVAC Contractor', ic:'&#10052;', em:'thomas.hvac@example.com', desc:'Heating and cooling systems'}
];

export const MISSIONS=[
  {n:1, t:'Review the new lead', b:'A lead just landed from Zillow. Open <b>Tanya Boston</b>&rsquo;s card on the board and read every field. Something in her answers doesn&rsquo;t add up &mdash; find it.', tip:'Compare field 05 (Occupants) with field 09 (Notes). A PM reads everything twice.'},
  {n:2, t:'Run the phone screening call', b:'Drag Tanya&rsquo;s card to <b>Phone call</b> and run the IRP phone interview. Ask the right questions and probe the discrepancy.', tip:'The IRP script says: verify income, occupants, pets, move-in date, and reason for moving — every single time.'},
  {n:3, t:'Schedule the tour', b:'She cleared the phone screen: the interview happens BEFORE any tour. Drag her card to <b>Schedule tour</b> and lock in a time slot.', tip:'Confirm in writing immediately. A tour that is not confirmed in writing does not exist.'},
  {n:4, t:'Send the TurboTenant application', b:'The tour went well. Move her to <b>Waiting response</b> and send the official TurboTenant application &mdash; $45, paid by the renter. This is where the REAL data comes in.', tip:'Self-reported numbers are a story. TransUnion is the truth. The $45 application is how you stop guessing.'},
  {n:5, t:'Review the real screening reports', b:'Three applications are in. Open the <b>Screening</b> tab and compare what each applicant CLAIMED against what TransUnion VERIFIED.', tip:'Look at Tanya&rsquo;s claimed credit score and income vs. the verified numbers.'},
  {n:6, t:'Verify employer & landlord', b:'The real applications are in, so NOW the questionnaires go out: from the <b>Inbox</b>, send the Employer Verification and the prior Landlord Interview questionnaires for your finalists.', tip:'A pay stub tells you they worked last month. A landlord tells you how they LIVE.'},
  {n:7, t:'Compare applicants & recommend', b:'Open the <b>Compare</b> tab. Score all three applicants side by side and pick your recommendation for Esteban.', tip:'The rule: verified income &ge; 3&times; rent ($3,825), credit &ge; 620, clean eviction history, solid references.'},
  {n:8, t:'Close the pipeline', b:'Owner approved your recommendation. Drag the winner to <b>Make a Lease</b> and the others to <b>No go</b> — each gets a professional denial email.', tip:'Every "no" gets a polite adverse-action style email the same day. Ghosting applicants is not the IRP way.'},
  {n:9, t:'Triage the maintenance request', b:'Two weeks after move-in, a maintenance request lands. Open the <b>Maintenance</b> tab and triage it with the IRP 4-tier urgency system.', tip:'Emergency / Urgent / Standard / Low. Water + active leak = think hard about the tier.'},
  {n:10,t:'Dispatch the right vendor', b:'Request photos, pick the right vendor from the IRP contractor list, and email them a work order.', tip:'Photos first. A vendor that shows up blind bills you twice.'},
  {n:11,t:'Handle the estimate & close out', b:'The estimate is in. Apply the IRP spending authority rules, get the repair done, notify the tenant, and close the work order.', tip:'Under $500 &rarr; Esteban approves. $500 or more &rarr; ONLY the Owner approves. Never commit money outside your authority.'}
];

export const REPORTS={
  tanya:{nm:'Tanya Boston', ini:'TB', col:'#E8843D', score:692, paid:'08/13/2026',
    rows:[
      ['Credit score','729 (claimed on call)','692 (TransUnion)','warn','37 points lower than claimed'],
      ['Monthly income','$6,878 (claimed)','$5,910 verified','lie','Included overtime that isn&rsquo;t guaranteed'],
      ['Occupants','1 (form) &rarr; 4 (call)','4 adults','warn','Corrected only when you probed'],
      ['Pets','No','1 small dog (ESA letter provided)','warn','Disclosed at tour, ESA = not a "pet" legally'],
      ['Evictions','&mdash;','0 records','ok','Clean'],
      ['Criminal history','&mdash;','0 records','ok','Clean'],
      ['Income vs 3&times; rent ($3,825)','&mdash;','$5,910 &#10003; (4.6&times;)','ok','Clears the bar even at verified income']
    ]},
  latasha:{nm:'LaTasha Joyner', ini:'LJ', col:'#4A90C9', score:718, paid:'08/12/2026',
    rows:[
      ['Credit score','710 (claimed)','718 (TransUnion)','ok','Claimed accurately'],
      ['Monthly income','$4,650 (claimed)','$4,650 verified','ok','W-2 salaried, matches exactly'],
      ['Occupants','2','2 (self + daughter)','ok','Consistent'],
      ['Pets','No','No','ok','Consistent'],
      ['Evictions','&mdash;','0 records','ok','Clean'],
      ['Criminal history','&mdash;','0 records','ok','Clean'],
      ['Income vs 3&times; rent ($3,825)','&mdash;','$4,650 &#10003; (3.6&times;)','ok','Clears the bar']
    ]},
  khalil:{nm:'Khalil Green', ini:'KG', col:'#0E9F6E', score:664, paid:'08/12/2026',
    rows:[
      ['Credit score','680 (claimed)','664 (TransUnion)','warn','Slightly lower than claimed'],
      ['Monthly income','$3,910 (claimed)','$3,780 verified','warn','$45 UNDER the 3&times; bar of $3,825'],
      ['Occupants','1','1','ok','Consistent'],
      ['Pets','1 cat','1 cat','ok','Consistent'],
      ['Evictions','&mdash;','1 record (2021, dismissed)','warn','Filed then dismissed — ask about it'],
      ['Criminal history','&mdash;','0 records','ok','Clean'],
      ['Income vs 3&times; rent ($3,825)','&mdash;','$3,780 &#10007; (2.96&times;)','lie','Does not clear the bar']
    ]}
};

export const CALL_FLOW=[
  {q:'INCOME', ask:'Thanks for your interest in 8 Lyford Key! To start — can you walk me through your income and where you work?',
   ans:'Sure! I&rsquo;m a Branch Manager at BayPort Credit Union. I make about $6,878 a month... well, that&rsquo;s with overtime. Base is closer to $5,900.',
   note:'&#128221; Noted: $6,878 includes overtime. Base ≈ $5,900. The application will verify the real number.'},
  {q:'OCCUPANTS', ask:'Your form says 1 occupant, but your note mentions 3 adult children. Who would actually be living in the home?',
   ans:'Oh — yes, my three kids are grown, two of them would move in with me. So... three of us. Actually my oldest might too. Let&rsquo;s say four.',
   note:'&#128221; Noted: 1 became 4. Every adult occupant must be on the application and screened. This is why you probe.'},
  {q:'PETS', ask:'Any pets or animals I should know about? Our pet policy applies to all animals in the home.',
   ans:'No pets... well, I do have a small dog, but he&rsquo;s an emotional support animal, so I didn&rsquo;t count him.',
   note:'&#128221; Noted: ESA present. Legally an ESA is NOT a pet (no pet fee, no pet rent under fair housing rules) — but it must be documented with a valid ESA letter.'},
  {q:'MOVE-IN & REASON', ask:'You listed August 1st as your ideal move-in. What&rsquo;s prompting the move?',
   ans:'My landlord is selling the house I rent now, so I need somewhere by September at the latest. August 1st would be perfect.',
   note:'&#128221; Noted: motivated, reasonable timeline, verifiable reason — all good signs. Prior landlord will confirm when you send the landlord questionnaire.'}
];

export const TEMPLATES={
  employer:{to:'hr@bayport-example.com; ref-employers@example.com', sub:'Employment Verification Request — applicant for 8 Lyford Key',
    body:`Hello,\n\nWe are processing a rental application for a candidate who lists your organization as their current employer. As part of our standard screening, could you please complete our short Employer Verification Questionnaire:\n\n${FORM_EMPLOYER}\n\nIt covers position, tenure, and income verification, and takes under 5 minutes. Please reply to this email once submitted.\n\nThank you,\nVA Property Manager\nIntegrity Rental Properties LLC`},
  landlord:{to:'prior-landlords@example.com', sub:'Prior Landlord Reference — IRP Landlord Interview Questionnaire',
    body:`Hello,\n\nYour former tenant has applied to rent one of our properties and listed you as a prior landlord. We would appreciate 5 minutes of your time to complete our Landlord Interview Questionnaire:\n\n${FORM_LANDLORD}\n\nIt covers payment history, property care, and whether you would rent to them again.\n\nThank you,\nVA Property Manager\nIntegrity Rental Properties LLC`},
  vendor:{to:'ricky.plumbing@example.com', sub:'Work Order — Water heater leak @ 8 Lyford Key, A (URGENT)',
    body:`Hi Ricky,\n\nWe have an URGENT-tier work order at 8 Lyford Key, A (Hampton).\n\nIssue: Tenant reports the water heater is leaking from the base. Water is pooling in the utility closet. Tenant shut the supply valve per our instructions; photos attached.\n\nTenant contact: LaTasha Joyner — (757) 555-0428 (available after 4 PM today)\n\nPlease confirm you can visit within 24 hours and reply with your diagnosis and estimate BEFORE any repair work begins.\n\nThank you,\nVA Property Manager\nIntegrity Rental Properties LLC`},
  denial:{to:'applicant@example.com', sub:'Update on your application — 8 Lyford Key',
    body:`Hello,\n\nThank you for applying for 8 Lyford Key, A and for the time you invested in the process.\n\nAfter careful review of all applications, we have selected another applicant whose overall qualifications most closely met the requirements for this property. This decision is not a reflection of you personally.\n\nIf your screening report influenced this outcome, you are entitled to request a copy from TransUnion.\n\nWe wish you the very best in your housing search.\n\nSincerely,\nVA Property Manager\nIntegrity Rental Properties LLC`}
};

export const TABS = [
  { id: 'board', nm: '\u{1F4CB} Pipeline', min: 1 },
  { id: 'inbox', nm: '\u2709 Inbox', min: 3 },
  { id: 'screening', nm: '\u{1F4CA} Screening', min: 5 },
  { id: 'compare', nm: '\u{1F4C8} Compare', min: 7 },
  { id: 'maint', nm: '\u{1F527} Maintenance', min: 9 }
];

/* FollowUpBoss test drive: the practice data (copied from testdrive-followupboss.html).
   fresh() hands out a new copy for each visit, as a page load did. */

export const AV_COLORS = ['#4eaddd','#8e44ad','#16a085','#d35400','#c0392b','#0076a4','#27ae60','#7f8c8d'];
export function initials(name) { return name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase(); }
export function avColor(i) { return AV_COLORS[i % AV_COLORS.length]; }
export const AGENTS = ['Paula Aragone', 'Dana Ruiz'];
export const TASK_TAB_STATES = { today: ['due', 'done'], overdue: ['overdue'], future: ['upcoming'] };

export function fresh() {
  const ALL_STAGES=['Lead','Attempted Contact','Nurturing','Hot Lead','Appointment Set','Under Contract','Closed','Unresponsive','Trash'];
  const STAGE_COLOR={
  'Lead':['#eaf4fa','#0076a4'], 'Attempted Contact':['#fdf1e6','#a8631a'], 'Nurturing':['#eef2f6','#5b6b7e'],
  'Hot Lead':['#fdeceb','#c0392b'], 'Appointment Set':['#eafaf1','#1e8449'], 'Under Contract':['#fff7de','#9a7a08'],
  'Closed':['#f4ecfb','#7d3c98'], 'Unresponsive':['#f1f2f4','#68727c'], 'Trash':['#f1f2f4','#68727c']
};

  const LEADS=[
  {id:1,name:'Emily Carter',stage:'Hot Lead',source:'Zillow',agent:'Paula Aragone',pond:'',last:'2 hours ago',phone:'(555) 201-4482',phoneType:'mobile',email:'emily.carter@example.com',price:'$420,000',timeframe:'0-3 Months',tags:['Buyer','Pre-Approved'],note:'Looking in the Heights, wants a 3 bed with a yard for the dogs.',plan:null,financing:'Pre-approved with First National Mortgage.',background:'',social:null},
  {id:2,name:'Marcus Webb',stage:'Lead',source:'Website',agent:'Paula Aragone',pond:'',last:'6 hours ago',phone:'(555) 340-1122',phoneType:'mobile',email:'marcus.webb@example.com',price:'$310,000',timeframe:'3-6 Months',tags:['Buyer'],note:'First time buyer, still gathering pre-approval documents.',plan:null,financing:'',background:'',social:null},
  {id:3,name:'Priya Natarajan',stage:'Appointment Set',source:'Referral',agent:'Dana Ruiz',pond:'',last:'Yesterday',phone:'(555) 552-8890',phoneType:'mobile',email:'priya.n@example.com',price:'$650,000',timeframe:'0-3 Months',tags:['Buyer','Relocation'],note:'Relocating for work, showing scheduled for Thursday at 10am.',plan:null,financing:'',background:'Referred by past client Trevor Boyd.',social:null},
  {id:4,name:'Diego Fuentes',stage:'Attempted Contact',source:'Facebook Ad',agent:null,pond:'Website Leads Pond',last:'2 days ago',phone:'(555) 662-3341',phoneType:'mobile',email:'diego.fuentes@example.com',price:'$275,000',timeframe:'6-12 Months',tags:['Buyer'],note:'Called twice, no answer, left a voicemail Monday.',plan:null,financing:'',background:'',social:null},
  {id:5,name:'Hannah Cole',stage:'Nurturing',source:'Open House',agent:'Paula Aragone',pond:'',last:'3 days ago',phone:'(555) 771-9034',phoneType:'mobile',email:'hannah.cole@example.com',price:'$395,000',timeframe:'12+ Months',tags:['Buyer'],note:'Not ready yet, wants a check-in every month.',plan:null,financing:'',background:'',social:null},
  {id:6,name:'Trevor Boyd',stage:'Closed',source:'Referral',agent:'Paula Aragone',pond:'',last:'2 weeks ago',phone:'(555) 448-0921',phoneType:'mobile',email:'trevor.boyd@example.com',price:'$510,000 sold',timeframe:'Closed',tags:['Seller','Closed 2025','Past Client'],note:'Closed on Maple Ridge Dr, great review left on Google.',plan:null,financing:'',background:'',social:{google:true}},
  {id:7,name:'Lena Ostrowski',stage:'Hot Lead',source:'Realtor.com',agent:'Dana Ruiz',pond:'',last:'4 hours ago',phone:'(555) 900-2231',phoneType:'mobile',email:'lena.o@example.com',price:'$480,000',timeframe:'0-3 Months',tags:['Buyer','Cash Buyer'],note:'Cash buyer, wants to see the Willowbrook listing this weekend.',plan:null,financing:'Cash purchase, proof of funds on file.',background:'',social:null},
  {id:8,name:'Samuel Ortiz',stage:'Lead',source:'Zillow',agent:null,pond:'Website Leads Pond',last:'1 hour ago',phone:'(555) 113-7765',phoneType:'mobile',email:'samuel.ortiz@example.com',price:'$360,000',timeframe:'3-6 Months',tags:['Buyer'],note:'Submitted an inquiry on a listing, has not been contacted yet.',plan:null,financing:'',background:'',social:null},
  {id:9,name:'Grace Whitfield',stage:'Nurturing',source:'Sphere',agent:'Dana Ruiz',pond:'',last:'5 days ago',phone:'(555) 226-4470',phoneType:'mobile',email:'grace.w@example.com',price:'$290,000',timeframe:'12+ Months',tags:['Buyer'],note:'Long term nurture, checking in quarterly.',plan:null,financing:'',background:'',social:null},
  {id:10,name:'Omar Haddad',stage:'Attempted Contact',source:'Website',agent:'Paula Aragone',pond:'',last:'3 days ago',phone:'(555) 884-2201',phoneType:'mobile',email:'omar.haddad@example.com',price:'$425,000',timeframe:'0-3 Months',tags:['Buyer'],note:'Texted twice, waiting to hear back before another call attempt.',plan:null,financing:'',background:'',social:null},
  {id:11,name:'Chloe Bennett',stage:'Appointment Set',source:'Referral',agent:'Dana Ruiz',pond:'',last:'Yesterday',phone:'(555) 337-5528',phoneType:'mobile',email:'chloe.bennett@example.com',price:'$530,000',timeframe:'0-3 Months',tags:['Buyer','Pre-Approved'],note:'Showing set for Saturday, already pre-approved with lender.',plan:null,financing:'Pre-approved with Coastal Credit Union.',background:'',social:null},
  {id:12,name:'Nathaniel Price',stage:'Closed',source:'Referral',agent:'Paula Aragone',pond:'',last:'1 month ago',phone:'(555) 660-9182',phoneType:'mobile',email:'nate.price@example.com',price:'$475,000 sold',timeframe:'Closed',tags:['Buyer','Closed 2025','Past Client'],note:'Closed last quarter, added to the past client drip campaign.',plan:null,financing:'',background:'',social:null},
  {id:13,name:'Isabela Cruz',stage:'Hot Lead',source:'Facebook Ad',agent:'Dana Ruiz',pond:'',last:'30 minutes ago',phone:'(555) 774-3392',phoneType:'mobile',email:'isabela.cruz@example.com',price:'$399,000',timeframe:'0-3 Months',tags:['Buyer'],note:'Very responsive, asking about financing options today.',plan:null,financing:'',background:'',social:null},
  {id:14,name:'Ben Kowalski',stage:'Lead',source:'Open House',agent:'Paula Aragone',pond:'',last:'8 hours ago',phone:'(555) 502-1187',phoneType:'mobile',email:'ben.kowalski@example.com',price:'$340,000',timeframe:'6-12 Months',tags:['Buyer'],note:'Signed in at the Oakwood open house Saturday.',plan:null,financing:'',background:'',social:null}
];

  const TASKS=[
  {who:'Emily Carter',what:'Call to confirm Saturday showing time',due:'Today, 2:00 PM',state:'due'},
  {who:'Marcus Webb',what:'Send pre-approval checklist email',due:'Today, 4:30 PM',state:'due'},
  {who:'Diego Fuentes',what:'Second follow up call attempt',due:'Yesterday',state:'overdue'},
  {who:'Lena Ostrowski',what:'Text Willowbrook listing details',due:'Today, 11:00 AM',state:'done'},
  {who:'Grace Whitfield',what:'Quarterly check in email',due:'Tomorrow',state:'upcoming'}
];

  const PONDS=[
  {id:1,name:'Website Leads Pond',lead:'Paula Aragone',members:['Paula Aragone','Dana Ruiz']}
];

  const GROUPS=[
  {id:1,name:'Buyer Leads',type:'Round Robin',members:['Paula Aragone','Dana Ruiz']},
  {id:2,name:'Seller Leads',type:'Round Robin',members:['Paula Aragone']},
  {id:3,name:'VIP Program',type:'Round Robin',members:['Paula Aragone','Dana Ruiz']}
];

  const LEAD_SOURCES=[
  {name:'aragoneassociates.com',type:'Buyers',contact:'Joshua Rodríguez (API)',lastLead:'Donald Sheetz',lastWhen:'15 hours ago',count:87,distribution:null,actionPlan:null},
  {name:'Website',type:'Buyers',contact:'Joshua Rodríguez',lastLead:'Asif',lastWhen:'2 days ago',count:3,distribution:'Website Leads Pond',actionPlan:'New Buyer Lead — 5 Day Intro'},
  {name:'Zillow',type:'Buyers',contact:'Paula Aragone',lastLead:'Samuel Ortiz',lastWhen:'1 hour ago',count:14,distribution:'Website Leads Pond',actionPlan:'New Buyer Lead — 5 Day Intro'},
  {name:'Facebook Ad',type:'Buyers',contact:'Dana Ruiz',lastLead:'Isabela Cruz',lastWhen:'30 minutes ago',count:9,distribution:'Buyer Leads (group)',actionPlan:'Hot Lead — Fast Response'},
  {name:'Referral',type:'Buyers &amp; Sellers',contact:'Paula Aragone (default)',lastLead:'Priya Natarajan',lastWhen:'Yesterday',count:11,distribution:'Paula Aragone (default)',actionPlan:'No action plan'}
];

/* Appointments use dayOffset (0 = today) instead of a fixed date, so the demo week always
   lines up with whatever day the trainee opens the Test Drive. */
  const APPOINTMENTS=[
  {id:1,leadId:1,title:'Call to confirm showing time',dayOffset:0,time:'2:00 PM'},
  {id:2,leadId:7,title:'Private showing — Willowbrook listing',dayOffset:1,time:'11:00 AM'},
  {id:3,leadId:3,title:'Showing — Birchwood Lane',dayOffset:2,time:'10:00 AM'},
  {id:4,leadId:11,title:'Showing — pre-approved buyer',dayOffset:5,time:'1:00 PM'}
];

  const THREADS=[
  {leadId:3,name:'Priya Natarajan',subj:'Re: Thursday showing confirmation',prev:'Yes, 10am works great, see you then!',ts:'9:14 AM',unread:true,closed:false,body:'Hi Priya,\n\nJust confirming our showing this Thursday at 10:00 AM for the property on Birchwood Lane. Let me know if anything changes on your end.\n\nBest,\nDana'},
  {leadId:7,name:'Lena Ostrowski',subj:'Willowbrook listing photos',prev:'These look great, can we see it Saturday?',ts:'Yesterday',unread:true,closed:false,body:'Hi Lena,\n\nAttached are the additional photos for the Willowbrook property you asked about. Let me know if Saturday morning works for a private showing.\n\nBest,\nDana'},
  {leadId:11,name:'Chloe Bennett',subj:'Pre-approval letter received',prev:'Got it, thank you for sending that over.',ts:'2 days ago',unread:true,closed:false,body:'Hi Chloe,\n\nThanks for sending your pre-approval letter, everything looks good on our end. We are all set for your showing Saturday at 1:00 PM.\n\nBest,\nDana'}
];

  const TEMPLATES=[
  {id:1,name:'First Contact — Buyer',subject:'Thanks for reaching out!',preview:"Hi %contact_first_name%, thanks for connecting with us. We'd love to help you find the right home...",usedIn:2},
  {id:2,name:'First Contact — Seller',subject:"Let's get your home ready to list",preview:"Hi %contact_first_name%, congratulations on making the decision to sell! Here's what happens next...",usedIn:1},
  {id:3,name:'Showing Confirmation',subject:'You’re confirmed for %appointment_date%',preview:'Hi %contact_first_name%, just confirming your showing, see you then!',usedIn:1},
  {id:4,name:'Post-Showing Follow Up',subject:'What did you think of the property?',preview:"Hi %contact_first_name%, would love to hear your thoughts on the showing earlier...",usedIn:0},
  {id:5,name:'Closed - Thank You',subject:'It was a pleasure working with you!',preview:'Hi %contact_first_name%, congratulations again on your new home...',usedIn:1},
  {id:6,name:'Past Client - Market Update',subject:"Here's what homes are selling for in your area",preview:'Hi %contact_first_name%, thought you might like a quick market update...',usedIn:1},
  {id:7,name:'Buyer Check-In',subject:'Still exploring homes in the area?',preview:"Hi %contact_first_name%, just checking in, would a personalized list of new listings be helpful while you look?",usedIn:1},
  {id:8,name:'Hot Lead Quick Reply',subject:'Great talking with you!',preview:"Hi %contact_first_name%, it was great connecting just now. Here's my direct contact info if you have any questions.",usedIn:1}
];

/* Action Plan steps mirror the real builder: every step has "days" (Run N days after the
   previous step, 0 = Immediately) and an "action" type with its own fields, instead of a
   separate delay step. */
  const ACTION_PLANS=[
  {id:1,name:'New Buyer Lead — 5 Day Intro',category:'Buyer Leads',steps:[
    {days:0,action:'email',templateId:1,from:'Agent assigned to the contact'},
    {days:0,action:'task',taskName:'Call or text the new lead within 15 minutes',taskType:'Follow Up',assignTo:'Agent assigned to the contact'},
    {days:1,action:'email',templateId:7,from:'Agent assigned to the contact'},
    {days:3,action:'task',taskName:'Second follow up call',taskType:'Call',assignTo:'Agent assigned to the contact'}
  ]},
  {id:2,name:'Hot Lead — Fast Response',category:'Buyer Leads',steps:[
    {days:0,action:'task',taskName:'Call the lead immediately',taskType:'Follow Up',assignTo:'Agent assigned to the contact'},
    {days:0,action:'email',templateId:8,from:'Agent assigned to the contact'},
    {days:0,action:'tag',tag:'Hot Lead'},
    {days:1,action:'task',taskName:'Confirm showing details by text',taskType:'Follow Up',assignTo:'Agent assigned to the contact'}
  ]},
  {id:3,name:'Past Client — Stay In Touch',category:'Past Clients',steps:[
    {days:0,action:'email',templateId:5,from:'Agent assigned to the contact'},
    {days:30,action:'email',templateId:6,from:'Agent assigned to the contact'},
    {days:30,action:'task',taskName:'Call to ask for a referral',taskType:'Call',assignTo:'Agent assigned to the contact'}
  ]}
];

/* Automation triggers/actions mirror the real card picker: trigger cards are Stage Changed,
   Tag Added, Deal Stage Changed, New Inquiry, Property Saved, Property Viewed, Calendar Date,
   and action cards are Action Plan, Reassign, Add Note. */
  const AUTO_TRIGGERS=[
  {key:'stage',label:'Stage Changed',icon:'&#128640;',color:'#1e8449',needsValue:true,valueLabel:'Stage',options:function(){return ALL_STAGES;}},
  {key:'tag',label:'Tag Added',icon:'&#127991;',color:'#6c5ce7',needsValue:true,valueLabel:'Tag',options:function(){return TAGS.map(function(t){return t.name;});}},
  {key:'dealstage',label:'Deal Stage Changed',icon:'&#128176;',color:'#8592a0',disabled:true,disabledMsg:'This basic Test Drive does not include Deals.'},
  {key:'inquiry',label:'New Inquiry',icon:'&#128172;',color:'#0076a4',needsValue:false},
  {key:'propsaved',label:'Property Saved',icon:'&#10084;',color:'#c0392b',needsValue:false},
  {key:'propviewed',label:'Property Viewed',icon:'&#128065;',color:'#7c8b96',needsValue:false},
  {key:'calendar',label:'Calendar Date',icon:'&#128197;',color:'#a8631a',disabled:true,disabledMsg:"Calendar-based automations aren't included in this basic Test Drive."}
];
  const AUTO_ACTIONS=[
  {key:'plan',label:'Action Plan',icon:'&#9654;',color:'#1e8449',needsValue:true,valueLabel:'Action Plan',options:function(){return ACTION_PLANS.map(function(p){return p.name;});}},
  {key:'reassign',label:'Reassign',icon:'&#8635;',color:'#0076a4',needsValue:true,valueLabel:'Agent',options:function(){return ['Paula Aragone','Dana Ruiz'];}},
  {key:'note',label:'Add Note',icon:'&#128204;',color:'#a8631a',needsValue:true,valueLabel:'Note',isText:true}
];

  const AUTOMATIONS=[
  {id:1,name:'New Lead Auto-Start',triggerType:'Stage Changed',triggerVal:'Lead',actionType:'Action Plan',actionVal:'New Buyer Lead — 5 Day Intro',timesRun:24,enabled:true},
  {id:2,name:'Hot Lead Fast Response',triggerType:'Tag Added',triggerVal:'Hot Lead',actionType:'Action Plan',actionVal:'Hot Lead — Fast Response',timesRun:9,enabled:true},
  {id:3,name:'Closed to Past Client Care',triggerType:'Stage Changed',triggerVal:'Closed',actionType:'Action Plan',actionVal:'Past Client — Stay In Touch',timesRun:6,enabled:true},
  {id:4,name:'Referral Auto-Assign',triggerType:'Tag Added',triggerVal:'Referral',actionType:'Reassign',actionVal:'Paula Aragone',timesRun:14,enabled:true},
  {id:5,name:'New Inquiry Note',triggerType:'New Inquiry',triggerVal:'',actionType:'Add Note',actionVal:'New inquiry received, review and reach out within 15 minutes.',timesRun:31,enabled:false}
];

  const TAGS=[
  {name:'Buyer',used:9},{name:'Seller',used:2},{name:'Pre-Approved',used:3},{name:'Cash Buyer',used:1},
  {name:'Past Client',used:2},{name:'Relocation',used:1},{name:'Investor',used:0},{name:'VIP',used:0},
  {name:'Referral',used:5},{name:'Do Not Contact',used:0},{name:'Website Lead',used:4},{name:'Closed 2025',used:2},
  {name:'First Time Buyer',used:3},{name:'Nurture List',used:2}
];

  const CUSTOM_FIELDS=[
  {name:'Stage',type:'Stage'},{name:'Assigned to',type:'Agent'},{name:'Source',type:'Text'},
  {name:'Price',type:'Currency'},{name:'Timeframe',type:'Dropdown'},{name:'Property Type',type:'Dropdown'},
  {name:'Bedrooms Wanted',type:'Number'},{name:'Pre-Approval Amount',type:'Currency'},{name:'Anniversary Date',type:'Date'}
];

  const NOTIFS=[
  {who:'Isabela Cruz',type:'New Lead',detail:'via Facebook Ad',preview:'Submitted an inquiry on 218 Birchwood Lane.',ts:'30 minutes ago',unread:true,leadId:13},
  {who:'Samuel Ortiz',type:'New Lead',detail:'via Zillow',preview:'Submitted an inquiry, not yet contacted.',ts:'1 hour ago',unread:true,leadId:8},
  {who:'Marcus Webb',type:'Text Reply',detail:'(555) 340-1122',preview:'"Yes, still looking, can we talk tomorrow?"',ts:'2 hours ago',unread:true,leadId:2},
  {who:'Lena Ostrowski',type:'Task Due',detail:'Today, 11:00 AM',preview:'Text Willowbrook listing details.',ts:'Today',unread:false,leadId:7},
  {who:'Priya Natarajan',type:'Appointment',detail:'Thursday, 10:00 AM',preview:'Showing confirmed on Birchwood Lane.',ts:'Yesterday',unread:false,leadId:3},
  {who:'Diego Fuentes',type:'Email Opened',detail:'aragoneassociates.com',preview:'Opened "Still exploring homes in the area?"',ts:'2 days ago',unread:false,leadId:4}
];

  return { ALL_STAGES, STAGE_COLOR, LEADS, TASKS, PONDS, GROUPS, LEAD_SOURCES, APPOINTMENTS, THREADS, TEMPLATES, ACTION_PLANS, AUTO_TRIGGERS, AUTO_ACTIONS, AUTOMATIONS, TAGS, CUSTOM_FIELDS, NOTIFS };
}

/* The Sierra test drive's data: the same the plain page (testdrive-sierra.html) kept in its script.
   What the case changes (leads, tags, ponds, settings, tasks, pages) is copied for each run: see fresh(). */

export const stopsMeta = [
  {mile:"MI 0", name:"Orientation", desc:"Know the lot before you drive.", nav:null},
  {mile:"MI 1", name:"Leads Dashboard", desc:"Where every lead lives.", nav:"LEADS"},
  {mile:"MI 2", name:"Lead Detail — Summary", desc:"Status, consent, tags & tasks.", nav:"LEADS"},
  {mile:"MI 3", name:"Under the Hood", desc:"Plans, Properties, Searches, Suggest.", nav:"LEADS"},
  {mile:"MI 4", name:"Sierra Dialer", desc:"Call, text, voicemail-drop, or transfer straight from the lead record.", nav:"LEADS"},
  {mile:"MI 5", name:"Lead Ponds", desc:"Share leads, keep accountability.", nav:"LEADS"},
  {mile:"MI 6", name:"Reporting", desc:"Funnel and response-time metrics.", nav:"REPORTING"},
  {mile:"MI 7", name:"License to Drive", desc:"Show what you've learned.", nav:null}
];

export const topTabs = ["LEADS","SAVED SEARCHES","LISTINGS","CONTENT","BLOG","USERS","REPORTING"];

export const dialerNumber = "(555) 010-2277";

export const smsTemplates = [
  {name:"Quick intro", body:"Hi {first}, this is Alex with Your Team Realty — got a minute to chat about your search?"},
  {name:"Missed you", body:"Hi {first}, sorry I missed you! Call or text back whenever works for you."},
  {name:"Showing follow-up", body:"Hi {first}, following up on the showing — any thoughts or questions on the property?"}
];

export const voicemailDrops = [
  {name:"General intro drop", len:"0:18"},
  {name:"Following up on inquiry", len:"0:22"},
  {name:"Checking in — no rush", len:"0:14"}
];

export const dialerTeammates = [
  {name:"Marisol Vega", role:"ISA", busy:false},
  {name:"Chris Delgado", role:"Agent", busy:true},
  {name:"Preferred Lender — Dana Cho", role:"Lending Partner", busy:false}
];

export const pondActivity = [
  {agent:"Chris Delgado", pond:"Unclaimed Inbound", working:2, claims:3},
  {agent:"Marisol Vega", pond:"Long-Term Nurture", working:1, claims:1},
  {agent:"Jordan Blake", pond:"All Ponds (Manager)", working:0, claims:5}
];

export const funnelStages = [
  {id:'visits', label:'Site Visits', count:2140, byline:'unique visitors this range'},
  {id:'registered', label:'Registered Leads', count:186, byline:'became a lead in Sierra'},
  {id:'contacted', label:'Contacted', count:129, byline:'received a call, text, or reply'},
  {id:'appt', label:'Appointment Set', count:41, byline:'showings or listing consults booked'},
  {id:'closed', label:'Closed', count:9, byline:'transactions closed'}
];

export const templates = [
  {id:'digest', name:'New Listings Digest', desc:'Auto-curated homes matching saved criteria.'},
  {id:'market', name:'Market Update', desc:'Monthly stats on the local market.'},
  {id:'justsold', name:'Just Sold Announcement', desc:'Social proof from a recent close nearby.'},
  {id:'openhouse', name:'Open House Invite', desc:'Promote an upcoming open house.'}
];

export const blogPosts = [
  {title:"5 Signs It's Time to Sell Your Home", date:"Jun 28, 2026", status:"Published"},
  {title:"First-Time Buyer's Guide to Riverside Heights", date:"Jun 14, 2026", status:"Published"},
  {title:"What Rising Rates Mean for Local Buyers", date:"Draft", status:"Draft"}
];

export const teamUsers = [
  {name:"Jordan Blake", role:"Team Lead / Agent", status:"Active", login:"2 hrs ago"},
  {name:"You (VA Trainee)", role:"Virtual Assistant", status:"Active", login:"Now"},
  {name:"Marisol Vega", role:"ISA", status:"Active", login:"20 min ago"},
  {name:"Chris Delgado", role:"Agent", status:"Active", login:"1 day ago"},
  {name:"Priya Nair", role:"Admin", status:"Inactive", login:"3 weeks ago"}
];

export const quiz = [
  {q:"A new lead just registered on the site and hasn't been contacted. Where do you look first?", opts:["The Suggest tab","The Leads Dashboard","Account Settings"], correct:1, why:"The Leads Dashboard is where every incoming lead surfaces, filterable by status and source."},
  {q:"Which tab stays pinned as your command center on a lead?", opts:["Plans","Summary","Searches"], correct:1, why:"Summary is home base — contact info, consent, status, tasks, and the timeline all live there."},
  {q:"A lead has text consent turned off. What should you do?", opts:["Text them anyway, it's faster","Respect it — use email or a call instead","Turn it back on yourself"], correct:1, why:"Consent toggles exist for compliance. Never override a lead's stated preference."},
  {q:"Where do you convert a lead's saved search into an automatic E-Alert?", opts:["Searches tab","Properties tab","Plans tab"], correct:0, why:"The Searches tab shows saved criteria and lets you convert it into an E-Alert."},
  {q:"Where would an admin confirm who currently owns a lead on the team?", opts:["The Users page","The Blog","Account Settings"], correct:0, why:"Users lists every teammate with CRM access and their role — the right place for admin/ownership questions."},
  {q:"An agent starts calling a lead sitting in a Lead Pond. What happens to that lead?", opts:["Nothing changes","It moves to Working status and is hidden from other agents","It's automatically claimed and owned"], correct:1, why:"Working is temporary and exclusive — it locks the lead from other agents, but ownership only transfers when it's actually claimed or approved."},
  {q:"A claim request has been sitting in a pond for two days. What's really going on?", opts:["The timeout is paused until a manager approves, denies, or the agent returns it","The lead has already been auto-assigned","Nothing — timeouts don't apply to claim requests"], correct:0, why:"Pending Approval pauses the timeout. The lead stays locked until you act on the request or the agent returns it."}
];

const LEADS = [
  {id:1, name:"Marcus Whitfield", initials:"MW", status:"Hot", type:"Buy",
    price:"$450K – $550K", source:"Zillow Preferred", area:"Riverside Heights, CA",
    phone:"(555) 213-9087", email:"marcus.whitfield@example.com",
    registered:"7/2/2026 09:14 AM", landing:"/riverside-heights-homes", lastActive:"2 hours ago",
    agent:"Jordan Blake", tags:["First-Time Buyer"],
    buyAgent:"Jordan Blake", sellAgent:"None", lender:"None", collaborators:"None",
    connectedPlatform:"Follow Up Boss", emailVerified:true,
    stats:{avgPrice:"$492K", visits:4, properties:3, inquiries:1, favorites:1, ealerts:1}, zip:"85234",
    recentActivity:{date:"Wed, Jul 8, 2026 9:14 AM", location:"Riverside Heights, AZ", category:"Properties", count:3},
    consent:{text:true, email:true, call:false},
    timeline:[
      {type:"site", who:"System", when:"2 hrs ago", body:"Saved a listing at 214 Alder Ct — $489,000."},
      {type:"email", who:"Sierra AI", when:"1 day ago", body:"Sent: \"3 new matches near Riverside Heights.\" Opened, 1 click."},
      {type:"note", who:"You", when:"3 days ago", body:"Left a voicemail introducing myself, mentioned open house this weekend."}
    ],
    plan:{name:"New Buyer Lead — 12 Touch", status:"Active",
      steps:[
        {label:"Day 0 — Welcome text", day:"Day 0", state:"done"},
        {label:"Day 0 — Intro email", day:"Day 0", state:"done"},
        {label:"Day 3 — Neighborhood guide email", day:"Day 3", state:"next"},
        {label:"Day 5 — Check-in call (manual)", day:"Day 5", state:"pending"},
        {label:"Day 9 — New listings digest", day:"Day 9", state:"pending"}
      ]},
    properties:[
      {addr:"214 Alder Ct", price:"$489,000", tag:"Saved"},
      {addr:"88 Windham Row", price:"$462,500", tag:"Viewed"},
      {addr:"1220 Birchwood Ln", price:"$525,000", tag:"Info Request"}
    ],
    searches:[{name:"Riverside Heights, 3+bd", crit:"$400K–$550K · 3 bed · 2 bath · Riverside Heights"}]
  },
  {id:2, name:"Priya Anand", initials:"PA", status:"Warm", type:"Sell",
    price:"Est. $610K", source:"Facebook Ad", area:"Maple Crest, CA",
    phone:"(555) 402-7761", email:"priya.anand@example.com",
    registered:"6/28/2026 03:40 PM", landing:"/whats-my-home-worth", lastActive:"1 day ago",
    agent:"Unassigned", tags:["Seller Lead","Downsizing"],
    buyAgent:"None", sellAgent:"Jordan Blake", lender:"None", collaborators:"Marisol Vega (ISA)",
    connectedPlatform:"Follow Up Boss", emailVerified:true,
    stats:{avgPrice:"$610K", visits:2, properties:1, inquiries:0, favorites:0, ealerts:0}, zip:"85251",
    recentActivity:{date:"Tue, Jul 7, 2026 3:40 PM", location:"Maple Crest, AZ", category:"Home Valuation", count:1},
    consent:{text:true, email:true, call:true},
    timeline:[
      {type:"call", who:"You", when:"1 day ago", body:"Talked for 8 min. Considering listing after kids finish school in June."},
      {type:"site", who:"System", when:"2 days ago", body:"Requested a home valuation report for 44 Maple Crest Dr."}
    ],
    plan:{name:"Seller Nurture — Home Value", status:"Active",
      steps:[
        {label:"Day 0 — Valuation report sent", day:"Day 0", state:"done"},
        {label:"Day 2 — Market update email", day:"Day 2", state:"done"},
        {label:"Day 7 — Call to discuss timeline", day:"Day 7", state:"next"},
        {label:"Day 14 — CMA follow-up", day:"Day 14", state:"pending"}
      ]},
    properties:[{addr:"44 Maple Crest Dr (own home)", price:"Est. $610,000", tag:"Valuation"}],
    searches:[]
  },
  {id:3, name:"Devon Ruiz", initials:"DR", status:"New", type:"Buy",
    price:"$300K – $360K", source:"Website Registration", area:"Downtown Loft District, CA",
    phone:"(555) 118-4420", email:"devon.ruiz@example.com",
    registered:"7/8/2026 09:14 AM", landing:"/downtown-condos", lastActive:"5 minutes ago",
    agent:"Unassigned", tags:[],
    buyAgent:"Unassigned", sellAgent:"None", lender:"None", collaborators:"None",
    connectedPlatform:"Not Connected", emailVerified:false,
    stats:{avgPrice:"$339K", visits:1, properties:1, inquiries:0, favorites:0, ealerts:1}, zip:"85004",
    recentActivity:{date:"Wed, Jul 8, 2026 9:14 AM", location:"Downtown Loft District, AZ", category:"Properties", count:2},
    consent:{text:false, email:true, call:false},
    timeline:[{type:"site", who:"System", when:"5 min ago", body:"Registered on site and viewed 2 condo listings downtown."}],
    plan:{name:"No plan assigned yet", status:"Not Started", steps:[]},
    properties:[{addr:"310 Union Lofts #4B", price:"$339,000", tag:"Viewed"}],
    searches:[{name:"Downtown Condos", crit:"$300K–$360K · 1+ bed · Downtown Loft District"}]
  },
  {id:4, name:"Helen Brooks", initials:"HB", status:"Nurture", type:"Buy",
    price:"$700K+", source:"Open House Sign-In", area:"Lakeview Estates, CA",
    phone:"(555) 998-3312", email:"helen.brooks@example.com",
    registered:"3/14/2026 11:02 AM", landing:"/open-house/812-lakeview", lastActive:"3 weeks ago",
    agent:"Jordan Blake", tags:["Luxury","Long-Term"],
    buyAgent:"Jordan Blake", sellAgent:"None", lender:"Dana Cho (Preferred Lender)", collaborators:"None",
    connectedPlatform:"Follow Up Boss", emailVerified:true,
    stats:{avgPrice:"$700K", visits:1, properties:0, inquiries:0, favorites:0, ealerts:0}, zip:"85253",
    recentActivity:{date:"Fri, Jun 19, 2026 11:02 AM", location:"Lakeview Estates, AZ", category:"Open House", count:1},
    consent:{text:false, email:true, call:true},
    timeline:[{type:"email", who:"Sierra AI", when:"3 weeks ago", body:"Sent monthly market update. No opens in 60 days."}],
    plan:{name:"Long-Term Drip", status:"Active", steps:[{label:"Monthly market update", day:"Monthly", state:"next"}]},
    properties:[], searches:[{name:"Lakeview Luxury", crit:"$700K+ · 4+ bed · Lakeview Estates"}]
  },
  {id:5, name:"Sam Okafor", initials:"SO", status:"Hot", type:"Buy",
    price:"$380K – $420K", source:"Referral", area:"Cedar Grove, CA",
    phone:"(555) 671-2298", email:"sam.okafor@example.com",
    registered:"7/5/2026 08:00 AM", landing:"/cedar-grove-homes", lastActive:"38 minutes ago",
    agent:"Unassigned", tags:["Pre-Approved"],
    buyAgent:"Jordan Blake", sellAgent:"None", lender:"Dana Cho (Preferred Lender)", collaborators:"None",
    connectedPlatform:"Follow Up Boss", emailVerified:true,
    stats:{avgPrice:"$399K", visits:5, properties:1, inquiries:1, favorites:1, ealerts:1}, zip:"85355",
    recentActivity:{date:"Wed, Jul 8, 2026 6:42 AM", location:"Cedar Grove, AZ", category:"Showing Request", count:1},
    consent:{text:true, email:true, call:true},
    timeline:[
      {type:"call", who:"You", when:"40 min ago", body:"Pre-approved for $420K. Wants a showing on Elm St this weekend."},
      {type:"note", who:"You", when:"38 min ago", body:"Very motivated — relocating for work, needs to close in 45 days."}
    ],
    plan:{name:"Hot Buyer — Fast Track", status:"Active",
      steps:[{label:"Day 0 — Showing scheduled", day:"Day 0", state:"done"},{label:"Day 1 — Send comparable listings", day:"Day 1", state:"next"}]},
    properties:[{addr:"71 Elm St", price:"$399,900", tag:"Showing Requested"}],
    searches:[{name:"Cedar Grove Fast Move", crit:"$380K–$420K · Cedar Grove · Move-in ready"}]
  },
  {id:6, name:"Tanya Fitch", initials:"TF", status:"Warm", type:"Buy",
    price:"$500K – $600K", source:"Google Ads", area:"North Ridge, CA",
    phone:"(555) 803-5541", email:"tanya.fitch@example.com",
    registered:"6/30/2026 01:12 PM", landing:"/north-ridge-homes", lastActive:"6 hours ago",
    agent:"Jordan Blake", tags:["Relocation"],
    buyAgent:"Jordan Blake", sellAgent:"None", lender:"None", collaborators:"None",
    connectedPlatform:"Not Connected", emailVerified:true,
    stats:{avgPrice:"$549K", visits:2, properties:1, inquiries:0, favorites:1, ealerts:0}, zip:"85268",
    recentActivity:{date:"Wed, Jul 8, 2026 1:12 AM", location:"North Ridge, AZ", category:"Email Engagement", count:1},
    consent:{text:true, email:true, call:false},
    timeline:[{type:"email", who:"You", when:"6 hrs ago", body:"Sent a curated list of 4 North Ridge homes matching her criteria."}],
    plan:{name:"New Buyer Lead — 12 Touch", status:"Active",
      steps:[{label:"Day 0 — Welcome email", day:"Day 0", state:"done"},{label:"Day 3 — Suggested list", day:"Day 3", state:"done"},{label:"Day 6 — Follow-up call", day:"Day 6", state:"next"}]},
    properties:[{addr:"92 North Ridge Ter", price:"$549,000", tag:"Saved"}],
    searches:[{name:"North Ridge", crit:"$500K–$600K · North Ridge"}]
  }
];

const TAGCATEGORIES = [
  {id:"buyer-seller", name:"Buyer/Seller", color:"#46599B"},
  {id:"priority", name:"Priority", color:"#B14B32"},
  {id:"lifecycle", name:"Lifecycle", color:"#3E6B63"}
];

const TAGLIBRARY = [
  {name:"First-Time Buyer", category:"buyer-seller", color:"#46599B", locked:false},
  {name:"Seller Lead", category:"buyer-seller", color:"#46599B", locked:false},
  {name:"Investor", category:"buyer-seller", color:"#46599B", locked:false},
  {name:"Pre-Approved", category:"lifecycle", color:"#3E6B63", locked:false},
  {name:"Downsizing", category:"lifecycle", color:"#3E6B63", locked:false},
  {name:"Relocation", category:"lifecycle", color:"#3E6B63", locked:false},
  {name:"Long-Term", category:"lifecycle", color:"#3E6B63", locked:false},
  {name:"Hot Lead", category:"priority", color:"#B14B32", locked:true},
  {name:"Luxury", category:"priority", color:"#F5A522", locked:false}
];

const PONDS = [
  {
    id:"unclaimed", name:"Unclaimed Inbound",
    description:"Nobody's claimed these yet — first agent to work one gets first shot at claiming it.",
    agentsAccess:"All Agents", defaultManager:"Jordan Blake", timeLimitHours:4,
    inboundAction:"Assign to next agent",
    leads:[
      {id:"p1", name:"Jordan Lee", source:"Zillow Preferred", state:"Not Working", agent:null},
      {id:"p2", name:"Priya Anand", source:"Facebook Ad", state:"Pending Approval", agent:"Marisol Vega", note:"Already spoke by phone twice — she's asked for Marisol specifically."},
      {id:"p3", name:"Casey Nguyen", source:"Google Ads", state:"Working", agent:"Chris Delgado"}
    ]
  },
  {
    id:"nurture", name:"Long-Term Nurture",
    description:"Not ready to transact yet. Kept warm with drips until they re-engage on their own.",
    agentsAccess:"Marisol Vega, Chris Delgado", defaultManager:"Jordan Blake", timeLimitHours:120,
    inboundAction:"Do nothing",
    leads:[
      {id:"p4", name:"Riley Chen", source:"Google Ads", state:"Not Working", agent:null},
      {id:"p5", name:"Sam Patel", source:"Open House Sign-In", state:"Working", agent:"Marisol Vega"}
    ]
  }
];

const PONDSETTINGS = {
  maxWorking:10,
  requireApproval:true,
  allowTags:true,
  allowAlerts:false,
  allowBulkCallList:false,
  contact:{call:true, text:true, email:true, onsite:true, voicemail:false},
  incomingRouting:"broadcast" // default | broadcast | both
};

const TASKSBYSTOP = {
  2: [
    {id:"filterHot", title:"Filter the dashboard to Hot leads", hint:"Use the status filter above the lead list.", done:false},
    {id:"openLead", title:"Open Marcus Whitfield's lead record", hint:"Click his card to open the Lead Detail Page.", done:false}
  ],
  3: [
    {id:"toggleConsent", title:"Turn on call consent for Marcus", hint:"In the Summary tab, flip the Call toggle under Communication Preferences.", done:false},
    {id:"addTag", title:"Add the tag \u201CPre-Approved\u201D", hint:"Type it into the tag field and click Add.", done:false},
    {id:"logNote", title:"Log a note in the Communication Timeline", hint:"Type anything in the note box and click Log.", done:false},
    {id:"changeStatus", title:"Move Marcus's status to Under Contract", hint:"Use the Pipeline Status dropdown in the sidebar.", done:false},
    {id:"addTask", title:"Create a follow-up task", hint:"Fill in the task field under Pipeline Status and click Create Task.", done:false}
  ],
  4: [
    {id:"viewPlans", title:"Open the Plans tab", hint:"See the active Action Plan and its next step.", done:false},
    {id:"viewProps", title:"Open the Properties tab", hint:"See what listings Marcus has engaged with.", done:false},
    {id:"viewSearches", title:"Open the Searches tab", hint:"Review his saved search criteria.", done:false},
    {id:"sendSuggest", title:"Build a Suggest list and send it", hint:"Pick at least 2 homes in the Suggest tab, then click Send List.", done:false}
  ],
  5: [
    {id:"placeCall", title:"Call Marcus from the dialer", hint:"Click the Call button next to his number.", done:false},
    {id:"logDisposition", title:"Log the call outcome", hint:"Pick a disposition and save your notes before hanging up.", done:false}
  ],
  6: [
    {id:"moveToPond", title:"Move Marcus Whitfield into the Unclaimed Inbound pond", hint:"Open his lead record, use the \u201CAdd to Pond\u201D dropdown next to Call, and choose Unclaimed Inbound.", done:false},
    {id:"approveClaim", title:"Approve Priya Anand's pending claim request", hint:"Open the Unclaimed Inbound pond and click Approve on her Pending Approval row.", done:false},
    {id:"setMaxWorking", title:"Set the global Max Working Leads limit to 5", hint:"In Lead Pond Settings, change \u201CMaximum Leads an Agent Can Work\u201D to 5.", done:false}
  ],
  7: [
    {id:"viewFunnel", title:"Open a funnel stage's detail", hint:"Click any stage in the conversion funnel to expand it.", done:false},
    {id:"changeRange", title:"Change the report date range", hint:"Switch the range selector to \"Last 90 days\".", done:false}
  ]
};

const SITEPAGES = [
  {name:"Home", url:"/", published:true},{name:"Search / IDX", url:"/search", published:true},
  {name:"Featured Listings", url:"/featured", published:true},{name:"Riverside Heights Homes", url:"/riverside-heights-homes", published:true},
  {name:"Buyer's Guide", url:"/buyers-guide", published:false},{name:"Meet the Team", url:"/about", published:true}
];

const NOTIFPREFS = {newLeadEmail:true, newLeadText:true, newLeadCall:false, dailyDigest:true};

const SIGNATURE = "Best,\nAlex Rivera\nYour Team Realty | (555) 010-2200";

const WORKINGHOURS = "8:00 AM – 6:00 PM";

const copy = (x) => JSON.parse(JSON.stringify(x));
/* a new run: the page's starting values (the plain page also gave every lead an empty transactions list) */
export const fresh = () => {
  const leads = copy(LEADS);
  leads.forEach((l) => { if (!l.transactions) l.transactions = []; });
  return { leads, tagCategories: copy(TAGCATEGORIES), tagLibrary: copy(TAGLIBRARY), ponds: copy(PONDS), pondSettings: copy(PONDSETTINGS),
    tasksByStop: copy(TASKSBYSTOP), sitePages: copy(SITEPAGES), notifPrefs: copy(NOTIFPREFS), signature: SIGNATURE, workingHours: WORKINGHOURS };
};

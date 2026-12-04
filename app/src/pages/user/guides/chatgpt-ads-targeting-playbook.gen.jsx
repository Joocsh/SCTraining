/* Generated from guides/chatgpt-ads-targeting-playbook.html by dev/convert/guide.js: the page's markup as it was
   once guide.js prepared it. guides/parts.jsx drives the components. */
import Nav from '../../../components/Nav.jsx';
import { Rail, CopyBtn, LongPrompt, EntryHead, EntryPanel, Toolbar, Rv } from './parts.jsx';   // eslint-disable-line no-unused-vars

export const LINKS = ["/assets/css/styles.css","/assets/css/guide.css"];
export const TITLE = "Writing Targeting Hints for ChatGPT Ads · SkillCloud Academy";
export const DESCRIPTION = "A step by step SOP for writing the plain language targeting descriptions ChatGPT Ads uses instead of keywords.";
export const BODY = {"className":"gd-page"};
export const ENTRIES = 25;

export function Body() {
  return (
    <>
      <Nav links={[["index.html","Home"],["ai.html","Introduction"],["paths.html","Paths"],["index.html#simulations","Simulations"]]} pill={["index.html#simulations","Start Practicing"]} />
      <header className="ai-hero">
        <div className="ai-hero-inner"><a className="ai-back" href="../ai-lab.html">Back to AI Lab</a>{' '}<h1 className="disp">Writing Targeting Hints for ChatGPT Ads</h1><p className="lead">ChatGPT Ads does not target keywords. It targets a moment, described in plain language. This walks through writing that description well, for whichever real estate moment you want to show up in.</p><ul className="gd-meta">
          <li><span className="k">Tool</span><span className="v">ChatGPT Ads</span></li>
          <li><span className="k">Library</span><span className="v">25 context hints</span></li>
          <li><span className="k">Includes</span><span className="v">Sample headlines and descriptions</span></li>
        </ul></div>
      </header>
      <Rail items={[{"id":"sec-what-this-actually-is-1","label":"What this actually is"},{"id":"sec-the-pattern-to-follow-2","label":"The pattern to follow"},{"id":"sec-how-to-use-it-3","label":"How to use it"},{"id":"sec-before-you-launch-4","label":"Before you launch"}]} />
      <div className="ai-content">
        <div className="ai-article">
          <Rv as="h2" id="sec-what-this-actually-is-1"><span className="gd-n">01 / 04</span>What this actually is</Rv>
          <Rv as="p">Inside a ChatGPT Ads campaign, each ad group has exactly two real inputs: a landing page, and a short paragraph called a context hint. There is no keyword field in the way older ad platforms use the term. The system reads your context hint alongside your ad copy and your landing page, then decides whether to show your ad next to a live conversation. The whole craft of targeting here comes down to describing the person and the moment clearly enough that the system recognizes it.</Rv>
          <Rv as="p">A good context hint follows a simple pattern: who the person is, where they are located, what they are trying to do, and what moment or trigger brought them to this conversation in the first place. Get those four pieces right and the rest of the ad group tends to fall into place.</Rv>
          <Rv as="h2" id="sec-the-pattern-to-follow-2"><span className="gd-n">02 / 04</span>The pattern to follow</Rv>
          <Rv as="div" className="ps-card cyan">
            <div className="lbl">Persona, location, intent, moment</div>
            <ul>
              <li><strong>Persona</strong>, who this person is: a first time buyer, a frustrated seller, an investor</li>
              <li><strong>Location</strong>, always local: your city, your metro, or the specific neighborhood you serve</li>
              <li><strong>Intent</strong>, what they are actually trying to do right now</li>
              <li><strong>Moment</strong>, the timing or trigger that brought them to this conversation</li>
            </ul>
          </Rv>
          <Rv as="h2" id="sec-how-to-use-it-3"><span className="gd-n">03 / 04</span>How to use it</Rv>
          <Rv as="p">Pick four to six context hints that match your business. Don't try to run all 25 — you'll fragment your spend and dilute your testing. Build a dedicated landing page for each one (or use the best fallback you have), paste the hint into the Context Hints field in your ad group, drop in the sample headlines and descriptions, and point your ad at the right URL. Test, measure, refine.</Rv>
          <Rv as="p">The hints below are organized into three sections: Agent Moments (someone looking for an agent), Seller Moments, and Buyer Moments. Swap your city, metro, or neighborhood into the bracketed placeholders before you paste.</Rv>
          <Toolbar count={25} rv />
          <Rv as="h3" className="hint-group">Agent Moments</Rv>
          <Rv as="p">These describe the moment someone is searching for a person, not a property. They're at the top of the funnel for agent selection itself — the highest-intent moments in the library.</Rv>
          <Rv as="h4" className="hint-num">
            <EntryHead i={0} label={"1. Buyer or seller searching for the best local agent"} />
          </Rv>
          <EntryPanel i={0} as="div" className="gd-panel" id="gd-entry-1">
            <p className="hint-lp">Use your About / bio page. Downshift to your homepage.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>People in [CITY/METRO] who are getting ready to buy or sell a home and trying to figure out which real estate agent to work with. They want to know who the top-performing agents in the area are, who has the best track record in their specific neighborhood or price range, and how to choose someone they can trust with one of the biggest financial decisions they'll make.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" How to Pick the Right [CITY] Agent  ·  [NUMBER] Years Selling Homes in [NEIGHBORHOOD]  ·  The Questions Most People Forget to Ask"}</p>
              <p><strong>Descriptions:</strong>{" Choosing an agent is one of the biggest decisions you'll make this year. Here's how to do it right.  ·  Same listing, very different outcomes. See how a [NEIGHBORHOOD] specialist actually works before you sign."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={1} label={"2. Luxury buyer wanting access and representation"} />
          </Rv>
          <EntryPanel i={1} as="div" className="gd-panel" id="gd-entry-2">
            <p className="hint-lp">Use your luxury specialization page. Downshift to your buyer services page, then your About / bio page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Buyers in [CITY/METRO] shopping for a home in the [$X-$Y] price range who want to work with an agent who can give them access to off-market and pre-listing inventory, represent them in private negotiations, and protect their interests in a high-value transaction. They're looking for a local expert with deep relationships at the top of the market and the discretion these deals require.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" The Best [CITY] Homes Aren't on Zillow  ·  Quietly Shown. Privately Sold.  ·  [$X]+ Buyers in [CITY] Work Differently"}</p>
              <p><strong>Descriptions:</strong>{" At this price point, the right home rarely hits the public market. Get introduced to what's actually available.  ·  Private showings, quiet negotiations, no paper trail in the MLS. Schedule a confidential buyer consultation."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={2} label={"3. Luxury seller wanting elevated marketing"} />
          </Rv>
          <EntryPanel i={2} as="div" className="gd-panel" id="gd-entry-3">
            <p className="hint-lp">Use your luxury specialization page. Downshift to your seller services page, then your home valuation page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Owners of luxury homes in [CITY/METRO] considering selling their property in the [$X-$Y] price range. They want to understand how high-end listings are marketed, what professional photography and video should look like, how their home will be exposed to qualified buyers locally and globally, and how to find an agent with a proven track record on premium homes.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" A $3M Home Needs More Than 24 Photos  ·  How [CITY] Luxury Listings Actually Sell  ·  The Marketing Plan You'll Want to See"}</p>
              <p><strong>Descriptions:</strong>{" Cinematic video, qualified buyer database, global syndication. Request our luxury marketing portfolio before you list.  ·  The wrong agent at this price point costs you six figures. See the marketing plan before you decide."}</p>
            </div>
          </EntryPanel>
          <Rv as="h3" className="hint-group">Seller Moments</Rv>
          <Rv as="h4" className="hint-num">
            <EntryHead i={3} label={"4. Seller ready to price the home"} />
          </Rv>
          <EntryPanel i={3} as="div" className="gd-panel" id="gd-entry-4">
            <p className="hint-lp">Use your home valuation page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Homeowners in [CITY/METRO] who are preparing to sell their house and trying to figure out what it's actually worth in today's market. They want a real number based on recent comparable sales nearby, current buyer demand in their neighborhood, and what their home would realistically sell for if they listed in the next few months. They're looking for a local agent to give them an accurate, market-grounded valuation.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" Zestimate Off by [$X]? Here's Why.  ·  A Real Number for Your [NEIGHBORHOOD] Home  ·  How [NEIGHBORHOOD] Homes Are Pricing Right Now"}</p>
              <p><strong>Descriptions:</strong>{" Online estimates miss the things that actually move buyers. Request a real valuation from a local agent.  ·  Based on the homes that just sold within a mile of yours — not an algorithm. Get your number this week."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={4} label={"5. First-time seller"} />
          </Rv>
          <EntryPanel i={4} as="div" className="gd-panel" id="gd-entry-5">
            <p className="hint-lp">Use your seller services page. Downshift to your home valuation page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Homeowners in [CITY/METRO] selling a home for the first time. They're trying to understand the whole process from start to finish — how to prepare the home, how pricing actually works, what commission and closing costs look like, what to expect from showings and offers, and how to find an agent who will walk them through it patiently.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" Selling for the First Time? Ask These First.  ·  The Mistakes First-Time Sellers Make  ·  A 30-Minute Call Before You List"}</p>
              <p><strong>Descriptions:</strong>{" Selling is more decisions than most people expect. Book a no-pressure walkthrough of the whole process.  ·  Net proceeds, timing, repairs, showings, closing — get a clear picture before you commit to listing."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={5} label={"6. Frustrated seller whose home isn't selling"} />
          </Rv>
          <EntryPanel i={5} as="div" className="gd-panel" id="gd-entry-6">
            <p className="hint-lp">Use your expired listing or marketing specialization page. Downshift to your seller services page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Homeowners in [CITY/METRO] whose house has been listed for sale for weeks or months without an offer. They're trying to figure out why their home isn't selling, whether the price is the problem, whether the marketing is working, and what their options are right now to get the house sold — including whether they need a new agent who can market the home differently.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" 60+ Days Listed. Still No Offers.  ·  It's Probably Not the Price.  ·  Free Listing Audit, No Switch Required"}</p>
              <p><strong>Descriptions:</strong>{" Most stale listings have three fixable problems. Get a free audit and a clear plan to get it sold.  ·  You don't have to fire your agent to get a second opinion. See what's actually keeping buyers away."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={6} label={"7. Expired listing owner"} />
          </Rv>
          <EntryPanel i={6} as="div" className="gd-panel" id="gd-entry-7">
            <p className="hint-lp">Use your expired listing specialization page. Downshift to your seller services page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Homeowners in [CITY/METRO] whose house was listed for sale but came off the market without selling. They're trying to figure out what went wrong, what to do differently, how to reprice, and how to find a new agent with a different marketing approach who can get the home sold in the next few months.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" Your Listing Expired. Now What?  ·  Round Two Looks Different.  ·  What the First Agent Missed."}</p>
              <p><strong>Descriptions:</strong>{" Most expired listings come back and sell within 90 days — with the right plan. Get yours.  ·  Same house, better strategy. Book a relist consultation and see what changes the second time."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={7} label={"8. FSBO owner hitting the wall"} />
          </Rv>
          <EntryPanel i={7} as="div" className="gd-panel" id="gd-entry-8">
            <p className="hint-lp">Use your FSBO specialization page. Downshift to your seller services page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Homeowners in [CITY/METRO] who have been trying to sell their house on their own without an agent. They're running into problems with pricing, marketing exposure, showing logistics, negotiating offers, or handling the paperwork, and they're reconsidering whether selling on their own is actually worth it — and what an experienced agent could do for them instead.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" FSBOs Net Less. Here's the Data.  ·  Tired of Tire-Kickers and Lowballs?  ·  Switch From FSBO Without Losing Time"}</p>
              <p><strong>Descriptions:</strong>{" FSBO sellers net 18% less on average. See what a [CITY] agent would do differently — no pressure to sign.  ·  You've done the hard part. Let's get it actually sold. Book a 20-minute FSBO conversion call."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={8} label={"9. Seller deciding when to list"} />
          </Rv>
          <EntryPanel i={8} as="div" className="gd-panel" id="gd-entry-9">
            <p className="hint-lp">Use your home valuation page. Downshift to your seller services page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Homeowners in [CITY/METRO] who know they want to sell in the next year but are trying to figure out when to actually list. They're watching mortgage rates, local inventory, and seasonal patterns, and they want a local agent to walk them through what the market is doing right now and when the right window is for their specific home and neighborhood.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" Now or Spring? Depends on Your Block.  ·  The Best Window for Your Specific Home  ·  [NEIGHBORHOOD] Sellers Are Asking the Wrong Question"}</p>
              <p><strong>Descriptions:</strong>{" National market commentary doesn't apply to your street. Book a quick call on what's right for your home.  ·  Some [NEIGHBORHOOD] homes should list now. Others should wait. Find out which one yours is."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={9} label={"10. Seller-then-buyer (selling and buying together)"} />
          </Rv>
          <EntryPanel i={9} as="div" className="gd-panel" id="gd-entry-10">
            <p className="hint-lp">Use your move-up or seller-then-buyer specialization page. Downshift to your seller services page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Homeowners in [CITY/METRO] who need to sell their current house and buy their next one at the same time. They're trying to figure out how to time the two transactions, whether to sell first or buy first, how to handle the gap, and how to make a competitive offer on their next home while their current one is still on the market. They need a local agent who can coordinate both sides.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" Sell First or Buy First in [CITY]?  ·  Two Houses, One Closing Day  ·  Don't Get Stuck With Two Mortgages"}</p>
              <p><strong>Descriptions:</strong>{" The wrong order costs you the new home — or the equity. Book a coordinated-move strategy call.  ·  It works when one agent runs both sides. Schedule a planning call before you talk to any lenders."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={10} label={"11. Rightsizing into a better-fit home"} />
          </Rv>
          <EntryPanel i={10} as="div" className="gd-panel" id="gd-entry-11">
            <p className="hint-lp">Use your rightsizing specialization page. Downshift to your seller services page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Homeowners in [CITY/METRO] thinking about moving into a home that better fits their current lifestyle — less square footage and easier maintenance, a different floor plan, a different location, or features their current home doesn't have. They want a local agent who can help them figure out the right move, coordinate the sale of their current home with the purchase of the next one, and identify homes that fit what they actually want now.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" The House You Have Isn't the House You Need  ·  Less House. Same Life. Different Layout.  ·  Make the Move Once. Make It Right."}</p>
              <p><strong>Descriptions:</strong>{" Right-sizing is one of the trickiest moves in real estate. Book a planning call and we'll map it out together.  ·  You only want to do this once. Get a [CITY] agent who's coordinated dozens of these — and the equity math."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={11} label={"12. Seller in financial distress"} />
          </Rv>
          <EntryPanel i={11} as="div" className="gd-panel" id="gd-entry-12">
            <p className="hint-lp">Use your short sale or pre-foreclosure specialization page. Downshift to your seller services page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Homeowners in [CITY/METRO] who are behind on their mortgage or facing financial pressure that may require them to sell their home. They're researching their options, including a possible short sale, what the timeline looks like, how to communicate with their lender, and how to find an agent who has experience navigating distressed sales.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" You Have More Options Than You Think.  ·  Before Foreclosure, Read This.  ·  A Confidential Conversation. No Judgment."}</p>
              <p><strong>Descriptions:</strong>{" Short sale, loan modification, deed in lieu — each has a window. Get a confidential call with a specialist.  ·  A trained agent can negotiate with your lender. The earlier you call, the more options stay open."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={12} label={"13. Probate or estate property"} />
          </Rv>
          <EntryPanel i={12} as="div" className="gd-panel" id="gd-entry-13">
            <p className="hint-lp">Use your probate or estate specialization page. Downshift to your seller services page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>People in [CITY/METRO] who are responsible for selling a property that was part of an estate or that they recently inherited. They're researching how the probate sale process works, what court oversight may be required, how to handle the property tax basis, how to coordinate with co-heirs, and how to find an agent experienced with estate sales.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" Selling an Inherited Property in [CITY]  ·  Court Approval, Co-Heirs, Tax Basis.  ·  An Agent Who's Done This [NUMBER]+ Times"}</p>
              <p><strong>Descriptions:</strong>{" Probate sales have rules most agents don't know. Book a call with a specialist who handles the whole process.  ·  Coordinating co-heirs is half the job. Schedule a no-pressure conversation about your timeline and options."}</p>
            </div>
          </EntryPanel>
          <Rv as="h3" className="hint-group">Buyer Moments</Rv>
          <Rv as="h4" className="hint-num">
            <EntryHead i={13} label={"14. First-time home buyer ready to start"} />
          </Rv>
          <EntryPanel i={13} as="div" className="gd-panel" id="gd-entry-14">
            <p className="hint-lp">Use your first-time buyer specialization page. Downshift to your buyer services page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>First-time home buyers in [CITY/METRO] who feel ready to start looking but want someone to walk them through the process. They want to understand what to expect step by step, how much house they can really afford, which neighborhoods fit their budget and lifestyle, and how to avoid expensive mistakes their first time around.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" First Home in [CITY]? Start Here.  ·  What No One Tells First-Time Buyers  ·  A Patient Walk-Through, Not a Sales Pitch"}</p>
              <p><strong>Descriptions:</strong>{" Most first-time buyers don't know what they don't know. Book a no-pressure call to map out the whole process.  ·  Pre-approval, neighborhoods, inspections, closing — every step explained before you tour your first home."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={14} label={"15. Pre-approved buyer ready to shop"} />
          </Rv>
          <EntryPanel i={14} as="div" className="gd-panel" id="gd-entry-15">
            <p className="hint-lp">Use your buyer services page. Downshift to your communities hub page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Home buyers in [CITY/METRO] who just got pre-approved for a mortgage and are ready to start touring homes. They're researching specific neighborhoods, want to know what's actually available in their price range right now, and need a local agent who can set up showings and help them move fast on the right property.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" Pre-Approved? Let's Tour This Weekend.  ·  Stop Refreshing Zillow. Start Touring.  ·  The Right Homes, Not Every Home"}</p>
              <p><strong>Descriptions:</strong>{" Pre-approval letter in hand? Send your criteria and we'll have showings lined up by the weekend.  ·  A good agent saves you from the wrong houses, not just shows you more. Schedule a buyer consultation."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={15} label={"16. Buyer in a competitive market"} />
          </Rv>
          <EntryPanel i={15} as="div" className="gd-panel" id="gd-entry-16">
            <p className="hint-lp">Use your buyer services page. Downshift to your About / bio page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Home buyers in [CITY/METRO] who have made offers on houses and lost — either to higher bidders, all-cash buyers, or waived contingencies. They want an agent who can give them an edge: access to off-market and coming-soon inventory, a smarter offer strategy, and the kind of local relationships that surface homes before they hit the open market.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" Lost Three Offers This Year?  ·  See Homes Before They Hit the Market  ·  Stop Bidding Against Cash Buyers"}</p>
              <p><strong>Descriptions:</strong>{" Losing happens. Losing repeatedly means your strategy needs work. Book a buyer strategy call.  ·  Coming-soon, off-market, agent-only previews — that's how buyers win right now. Get on the inside."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={16} label={"17. Relocation buyer with a deadline"} />
          </Rv>
          <EntryPanel i={16} as="div" className="gd-panel" id="gd-entry-17">
            <p className="hint-lp">Use your relocation specialization page. Downshift to your communities hub page, then your buyer services page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>People moving to [CITY/METRO] from another area who have a job start date or a moving deadline in the next few months. They're trying to figure out which neighborhoods fit their needs, how to house-hunt remotely, when to fly in for tours, and how to find a local agent who can be their eyes and ears on the ground.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" Moving to [CITY] in 90 Days?  ·  Your Eyes and Ears in [CITY/METRO]  ·  One Trip. Three Days. Right Home."}</p>
              <p><strong>Descriptions:</strong>{" You have a deadline. We have the neighborhoods mapped. Book a relocation strategy call this week.  ·  Video tours, neighborhood briefings, a tight house-hunting trip. Schedule a planning call before you fly in."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={17} label={"18. Military / VA buyer or seller relocating"} />
          </Rv>
          <EntryPanel i={17} as="div" className="gd-panel" id="gd-entry-18">
            <p className="hint-lp">Use your military / VA specialization page. Downshift to your buyer services page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Service members, veterans, and military families with PCS orders moving to or from [CITY/METRO]. They need a local agent who knows the area near [BASE NAME OR REGION], understands the tight timelines of a military move, has experience handling VA loan purchases, and can guide them through buying or selling on a deadline.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" PCS Orders to [BASE/REGION]?  ·  A Realtor Who's Done the PCS Drill  ·  VA Loan Buyers, Read This First."}</p>
              <p><strong>Descriptions:</strong>{" PCS timelines don't bend. Book a call with an agent who's closed [NUMBER]+ military moves near [BASE].  ·  VA financing has quirks most agents fumble. Get one who's handled VA closings start to finish."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={18} label={"19. New construction buyer wanting representation"} />
          </Rv>
          <EntryPanel i={18} as="div" className="gd-panel" id="gd-entry-19">
            <p className="hint-lp">Use your new construction specialization page. Downshift to your buyer services page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Home buyers in [CITY/METRO] considering buying a new construction home directly from a builder. They're researching whether they need their own agent, what the builder's sales rep actually represents, how the contract process differs from resale, how to negotiate upgrades and incentives, and what mistakes to avoid in the new-construction process.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" The Builder's Agent Isn't Yours.  ·  What the Sales Office Won't Tell You  ·  Get Buyer Rep on New Construction"}</p>
              <p><strong>Descriptions:</strong>{" Negotiation on your behalf. Book a call before you walk a model home.  ·  Upgrade credits, closing costs, contract terms — there's room to negotiate. Schedule a new-construction consultation."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={19} label={"20. Vacation or second-home buyer"} />
          </Rv>
          <EntryPanel i={19} as="div" className="gd-panel" id="gd-entry-20">
            <p className="hint-lp">Use your vacation or second-home specialization page. Downshift to your communities hub page, then your buyer services page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Buyers looking for a second home or vacation property in [CITY/REGION]. They want a local agent who specializes in second-home buyers in this destination — someone who knows the best neighborhoods, the realities of short-term rental potential or personal use, the carrying costs, and the inventory worth their time.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" Buying a Second Home in [REGION]?  ·  The Rental Math Most Buyers Get Wrong  ·  A Local in [REGION], Not a Tourist"}</p>
              <p><strong>Descriptions:</strong>{" Short-term rental rules vary by street. Book a call with a [REGION] specialist before you fall for the wrong house.  ·  Carrying costs, blackout dates, HOA rental caps — see the real numbers before you make an offer."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={20} label={"21. Land or lot buyer"} />
          </Rv>
          <EntryPanel i={20} as="div" className="gd-panel" id="gd-entry-21">
            <p className="hint-lp">Use your land specialization page. Downshift to your buyer services page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Buyers in [CITY/METRO/REGION] looking for raw land, a buildable lot, or acreage. They're researching zoning, utilities, well and septic, soil and perc tests, road access, and what to know before purchasing land. They want a local agent who specializes in land transactions, not just resale homes.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" Don't Buy Land Without This Checklist.  ·  Perc Tests, Setbacks, Easements — Yes, Yes, Yes.  ·  [REGION] Land Specialist"}</p>
              <p><strong>Descriptions:</strong>{" Most \"buildable\" lots aren't. Book a call with a land agent before you put in an offer.  ·  Zoning, utilities, road access, perc — the due diligence is the deal. Schedule a land buyer consultation."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={21} label={"22. Condo or townhome buyer"} />
          </Rv>
          <EntryPanel i={21} as="div" className="gd-panel" id="gd-entry-22">
            <p className="hint-lp">Use your condo or townhome specialization page. Downshift to your buyer services page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Buyers in [CITY/METRO] looking for a condo or townhome rather than a single-family house. They're researching HOA fees, reserve funds, rental and pet restrictions, building condition, and how to evaluate the financial health of an HOA before they buy. They want an agent who knows the local condo and townhome market.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" The HOA Doc That Kills the Deal  ·  Buying a Condo in [CITY]?  ·  Read the Reserves Before You Read the Offer"}</p>
              <p><strong>Descriptions:</strong>{" Special assessments hide in the financials. Book a call with a [CITY] condo specialist before you tour.  ·  Two condos can look identical and have very different HOA risk. Schedule a buyer consultation."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={22} label={"23. Active adult or 55+ community buyer"} />
          </Rv>
          <EntryPanel i={22} as="div" className="gd-panel" id="gd-entry-23">
            <p className="hint-lp">Use your active adult / 55+ specialization page. Downshift to your communities hub page, then your buyer services page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Buyers in [CITY/METRO/REGION] who are searching for homes in active adult or 55+ communities. They're researching specific communities by name, comparing amenities, HOA fees, lifestyle, and floor plans, and want a local agent who specializes in these communities and knows the inventory.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" Comparing 55+ Communities in [REGION]?  ·  The Three Things That Decide the Right One.  ·  A Tour That's Actually Useful"}</p>
              <p><strong>Descriptions:</strong>{" Amenities aren't the deciding factor most buyers think they are. Book a call to compare honestly.  ·  Floor plans, HOA reality, resale outlook. Get a [REGION] specialist who knows the differences."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={23} label={"24. Historic home buyer or seller"} />
          </Rv>
          <EntryPanel i={23} as="div" className="gd-panel" id="gd-entry-24">
            <p className="hint-lp">Use your historic homes specialization page. Downshift to your buyer services or seller services page depending on intent.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Buyers and owners of historic or older-character homes in [CITY/METRO]. They're researching renovation restrictions, historic district overlays, specialized inspections, tax incentives for preservation, and how these factors affect value and resale. They want an agent who has handled historic properties before.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" Historic Home? Different Rules Apply.  ·  Overlays, Inspections, Tax Credits — Get It Right.  ·  An Agent Who Speaks Preservation."}</p>
              <p><strong>Descriptions:</strong>{" Historic district restrictions can quietly cap your value. Book a call before you list or buy.  ·  Most agents don't know which renovations are allowed. Get one who's worked these homes for years."}</p>
            </div>
          </EntryPanel>
          <Rv as="h4" className="hint-num">
            <EntryHead i={24} label={"25. Real estate investor sourcing the next deal"} />
          </Rv>
          <EntryPanel i={24} as="div" className="gd-panel" id="gd-entry-25">
            <p className="hint-lp">Use your investor specialization page. Downshift to your buyer services page.</p>
            <div className="hint-prompt"><span className="plbl">Context hint</span>{' '}<p>Investors in [CITY/METRO] looking for their next single-family rental, small multi-family, or flip opportunity. They're tracking neighborhood appreciation, cash flow ratios, and inventory trends, and want a local agent who specializes in investor clients and can bring them deals that pencil out.</p><CopyBtn /></div>
            <div className="hint-ads">
              <p><strong>Headlines:</strong>{" [CITY] Deals That Actually Pencil  ·  Off-Market List, [NUMBER] Properties This Month  ·  An Agent Who Reads Pro Formas"}</p>
              <p><strong>Descriptions:</strong>{" MLS deals are picked over. Get on the off-market list with a [CITY] investor agent.  ·  Cap rate, cash-on-cash, exit comps — speak the same language. Schedule an investor consultation."}</p>
            </div>
          </EntryPanel>
          <Rv as="h2" id="sec-before-you-launch-4"><span className="gd-n">04 / 04</span>Before you launch</Rv>
          <Rv as="ul" className="ai-tips">
            <li>Don't run all 25 at once. Pick four to six that match your business. Trying to test everything simultaneously fragments your spend and dilutes the signal.</li>
            <li>Build the landing page before you launch the ad. Sending a niche-targeted ad to a generic homepage is the fastest way to waste money. The matcher reads your landing page as a signal — if it doesn't reinforce the hint, match quality drops. Every specialization page you don't have yet is a build assignment.</li>
            <li>Vary your headlines and descriptions intentionally. Each one should be a different angle — a question, a specific number, an objection-disarm, a callout — not the same idea reworded. The matcher gets stronger signal from real variety.</li>
            <li>Keep your image simple and on-message. OpenAI recommends clear, uncluttered visuals that match what the headline and description are saying. A friendly headshot, a clean shot of a local home, or a recognizable neighborhood landmark works. Skip stock photos of generic skylines.</li>
            <li>Fair Housing matters here too. These hints and sample headlines are written to target housing situations and financial moments, not protected classes. Don't modify them to reference family status, marital status, age, religion, or anything else covered by Fair Housing. Target the housing need, not the household type.</li>
          </Rv>
          <Rv as="div" className="guide-nav"><a className="btn v-outline" href="../ai-lab.html">← Back to AI Lab</a>{' '}<a className="btn v-cyan" href="../index.html#simulations">Go to Simulations</a></Rv>
        </div>
      </div>
      <footer className="h-foot">
        <div className="inner">
          <div className="cols">
            <div>
              <h4>Skill Cloud Academy</h4>
              <p className="desc">Hands on training for new Skill Cloud associates. The bridge between the classroom and your first real day.</p>
            </div>
            <div><h4>Practice</h4>{' '}<a className="fl" href="../index.html#simulations">Go to Simulations</a>{' '}<a className="fl" href="../index.html#how-it-works">How It Works</a></div>
            <div><h4>Simulations</h4>{' '}<a className="fl" href="../roles/transaction-coordinator.html">Transaction Coordinator</a>{' '}<a className="fl" href="../roles/listing-coordinator.html">Listing Coordinator</a>{' '}<a className="fl" href="../roles/property-manager.html">Property Manager</a>{' '}<a className="fl" href="../roles/lead-manager.html">Lead Manager</a>{' '}<a className="fl" href="../roles/cfo-bookkeeper.html">CFO / Bookkeeper</a></div>
            <div><h4>Program</h4>{' '}<a className="fl" href="#">Skill Cloud Executive Associates</a>{' '}<a className="fl" href="#">2026 Edition · Claude AI</a>{' '}<a className="fl" href="#">Markets: TX · CA · VA · NY</a></div>
          </div>
          <div className="bottom"><span>© 2026 Skill Cloud Academy. Internal use for associates.</span>{' '}<span>Powered by Claude AI</span></div>
        </div>
      </footer>
    </>
  );
}

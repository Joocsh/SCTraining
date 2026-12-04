/* Generated from guides/crm-health-call-list.html by dev/convert/guide.js: the page's markup as it was
   once guide.js prepared it. guides/parts.jsx drives the components. */
import Nav from '../../../components/Nav.jsx';
import { Rail, CopyBtn, LongPrompt, EntryHead, EntryPanel, Toolbar, Rv } from './parts.jsx';   // eslint-disable-line no-unused-vars

export const LINKS = ["/assets/css/styles.css","/assets/css/guide.css"];
export const TITLE = "Turning a CRM Export into a Call List · SkillCloud Academy";
export const DESCRIPTION = "A step by step SOP for using a Claude prompt that reads a full CRM export and produces a scorecard plus a prioritized call list.";
export const BODY = {"className":"gd-page"};
export const ENTRIES = 0;

export function Body() {
  return (
    <>
      <Nav links={[["index.html","Home"],["ai.html","Introduction"],["paths.html","Paths"],["index.html#simulations","Simulations"]]} pill={["index.html#simulations","Start Practicing"]} />
      <header className="ai-hero">
        <div className="ai-hero-inner"><a className="ai-back" href="../ai-lab.html">Back to AI Lab</a>{' '}<h1 className="disp">Turning a CRM Export into a Call List</h1><p className="lead">A single prompt that reads a full lead export, flags where the pipeline is actually stuck, and hands back the specific leads worth calling today, with a script for each one.</p><ul className="gd-meta">
          <li><span className="k">Tool</span><span className="v">Claude</span></li>
          <li><span className="k">Steps</span><span className="v">Seven</span></li>
          <li><span className="k">Includes</span><span className="v">One analysis prompt</span></li>
        </ul></div>
      </header>
      <Rail items={[{"id":"sec-what-this-actually-does-1","label":"What this actually does"},{"id":"sec-what-you-will-need-2","label":"What you will need"},{"id":"sec-how-to-use-it-3","label":"How to use it"},{"id":"sec-using-this-with-a-different-crm-4","label":"Using this with a different CRM"},{"id":"sec-tips-5","label":"Tips"}]} />
      <div className="ai-content">
        <div className="ai-article">
          <Rv as="h2" id="sec-what-this-actually-does-1"><span className="gd-n">01 / 05</span>What this actually does</Rv>
          <Rv as="p">A large CRM database is overwhelming to look at cold. Most agents end up either ignoring it or calling whoever happens to come to mind, not whoever the data actually says is closest to converting. This prompt fixes that by reading an entire export at once, cross referencing activity, tags, and notes on its own, and producing a short report with three parts: a scorecard of the pipeline's health, a ranked list of the leads most likely to convert soon, and a ready to use script for each one of those leads based on their real history.</Rv>
          <Rv as="p">It takes about five minutes to run and works with any CRM's export, not just one specific platform.</Rv>
          <Rv as="h2" id="sec-what-you-will-need-2"><span className="gd-n">02 / 05</span>What you will need</Rv>
          <Rv as="div" className="ps-card cyan">
            <div className="lbl">Before you start</div>
            <ul>
              <li>A full CSV export of one agent's leads from your CRM, with every column included and nothing pre filtered</li>
              <li>Access to Claude with Cowork, since the file needs to be read with code rather than eyeballed</li>
              <li>A few minutes to answer two or three quick questions before the report runs</li>
            </ul>
          </Rv>
          <Rv as="h2" id="sec-how-to-use-it-3"><span className="gd-n">03 / 05</span>How to use it</Rv>
          <Rv as="ol" className="ai-steps">
            <li>
              <div className="ai-step-body">
                <h4>Log into your CRM</h4>
                <p>Open Sierra Interactive, Follow Up Boss, kvCORE, or whichever platform the agent uses. You'll be exporting their lead list in the next step.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Pull a full CSV export of the agent's leads</h4>
                <p>Include every column your CRM gives you — status, source, last activity, history, visits, properties viewed, tags, notes, dialer activity, all of it. Don't clean or trim anything. One agent per export; mixing two agents' data into one file muddies the results.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Open a fresh Claude Cowork chat</h4>
                <p>Start a new Cowork task — not an existing conversation. One agent per chat for clean results.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Drag the CSV file into the chat</h4>
                <p>Drop the export file directly into the Cowork conversation. Claude will read the full file when you send the prompt.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Paste this prompt</h4>
                <p>Copy the full prompt below and paste it into the chat. If your CRM isn't Sierra Interactive, swap the platform name in the first paragraph and adjust the Part 1 metrics to match what your system exports. The structure — scorecard, hottest leads, scripts — works the same way regardless of platform.</p>
                <LongPrompt as="div" className="long-prompt"><span className="plbl">Agent Roadblock Report prompt — paste this into Cowork</span>{' '}<div className="gd-pre-wrap">
                  <pre>{"You are my real estate operations analyst. I just uploaded a CSV. It is a full lead export from Sierra Interactive for one of my agents. I have not cleaned or filtered it. Read every row. Cross-reference activity, history, visits, tags, status, and notes on your own.\n\nProduce an Agent Roadblock Report. Use plain English, short sentences, hyphens instead of em-dashes, and a confident, no-fluff tone. Pull every number, name, date, and address straight from the CSV - do not invent anything. If a field is missing, mark it as Unknown rather than skipping it.\n\nThe report should be organized into three parts. You can adjust formatting (tables, bullets, paragraphs) to whatever reads cleanest, but make sure all of the following information is captured and clearly presented.\n\nPART 1 - PERFORMANCE SCORECARD\nA snapshot of the agent's activity inside Sierra. Include the metrics that are useful for spotting dormancy, missed follow-up, and overall pipeline health. At minimum cover: total database size, dormancy rate (leads with no activity in 90+ days), cold or lost active leads, year-to-date closed transactions and volume, recent session activity, last login, new leads in the last several weeks, leads not yet viewed, time to first email, time to first call, dialer activity, outbound call/text/email counts in the last several weeks, and tasks sitting with no action. Flag each metric as OK, Warning, or Critical based on whether it is healthy, slipping, or genuinely broken. Use your judgment on thresholds based on what looks normal vs. neglected in the data.\n\nPART 2 - HOTTEST LEADS RIGHT NOW\nThe top handful of leads (5 is a good default) most likely to convert in the near term. For each one, capture name, status, days since last touch, and source. Pick based on a combination of recent engagement signals (visits, properties viewed, replies, lead score, recent activity) and viable status. Rank them in priority order.\n\nPART 3 - PERSONALIZED FOLLOW-UP SCRIPTS\nFor each of the leads listed in Part 2, give the agent everything they need to make the call. Capture:\nLead name, type (buyer, seller, nurture), and source.\n- Phone, email, and location.\n- Price band, visit count, and properties viewed.\n- Key Intel: a short paragraph pulling specific facts from the CSV - what they clicked, what the agent has already done, dates of last touches, referral source, lead score, anything that explains why this lead is hot or stuck. Use real dates and real properties from the data.\n- A recommended script or approach the agent can read off their phone. Reference the last specific interaction. Sound human, not corporate. If the lead has been called multiple times with no callback, pivot to text or email and write the actual message to send.\n\nASK ME FIRST\nBefore producing the report, ask:\n1. Agent's first and last name.\n2. Their role (listing, buyer, dual).\n3. Any context I want factored in (new agent, slump, just back from leave, personal stuff, etc.).\n\nThen read the CSV and produce the report."}</pre>
                </div><CopyBtn /></LongPrompt>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Answer the clarifying questions about the agent</h4>
                <p>Before producing the report, Claude asks three questions: the agent's full name, their role (listing, buyer, or dual), and any context worth factoring in — new agent, slump, just back from leave. Answer honestly. The tone of the scripts depends on it.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Claude reads the entire export and produces your report</h4>
                <p>The finished report has three parts. Part 1 is the Performance Scorecard — each metric flagged OK, Warning, or Critical. Part 2 is the five hottest leads ranked by conversion likelihood. Part 3 is a personalized follow-up script for each of those five leads, referencing their real CRM history. If a lead has been called multiple times with no callback, the script pivots to a text or email and writes the actual message to send.</p>
              </div>
            </li>
          </Rv>
          <Rv as="h2" id="sec-using-this-with-a-different-crm-4"><span className="gd-n">04 / 05</span>Using this with a different CRM</Rv>
          <Rv as="p">This prompt is built for Sierra Interactive, but works with any CRM. Swap "Sierra Interactive" for your platform name in the first paragraph and adjust the metrics in Part 1 to match what your system exports. The structure — scorecard, hottest leads, scripts — works the same way.</Rv>
          <Rv as="h2" id="sec-tips-5"><span className="gd-n">05 / 05</span>Tips</Rv>
          <Rv as="ul" className="ai-tips">
            <li>Run one agent per chat for clean results. Don't mix two agents' data into one report</li>
            <li>Don't pre-filter the data — let Claude spot the patterns in the full, unedited export</li>
            <li>Use the OK / Warning / Critical flags to prioritize coaching conversations, rather than guessing at what the real problem is</li>
            <li>The personalized scripts reference real interactions from the CRM, so they sound natural instead of generic — that's only possible if the data going in is complete</li>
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

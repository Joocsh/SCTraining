/* Generated from guides/persuasion-skill-claude.html by dev/convert/guide.js: the page's markup as it was
   once guide.js prepared it. guides/parts.jsx drives the components. */
import Nav from '../../../components/Nav.jsx';
import { Rail, CopyBtn, LongPrompt, EntryHead, EntryPanel, Toolbar, Rv } from './parts.jsx';   // eslint-disable-line no-unused-vars

export const LINKS = ["/assets/css/styles.css","/assets/css/guide.css"];
export const TITLE = "Teaching Claude to Diagnose Before It Writes · SkillCloud Academy";
export const DESCRIPTION = "A step by step SOP for installing a persuasion skill in Claude so it diagnoses the reader before writing any marketing copy.";
export const BODY = {"className":"gd-page"};
export const ENTRIES = 0;

export function Body() {
  return (
    <>
      <Nav links={[["index.html","Home"],["ai.html","Introduction"],["paths.html","Paths"],["index.html#simulations","Simulations"]]} pill={["index.html#simulations","Start Practicing"]} />
      <header className="ai-hero">
        <div className="ai-hero-inner"><a className="ai-back" href="../ai-lab.html">Back to AI Lab</a>{' '}<h1 className="disp">Teaching Claude to Diagnose Before It Writes</h1><p className="lead">A one time install that changes how Claude approaches any piece of persuasive writing, so it thinks about the reader first instead of reaching straight for hype.</p><ul className="gd-meta">
          <li><span className="k">Tool</span><span className="v">Claude</span></li>
          <li><span className="k">Steps</span><span className="v">Five</span></li>
          <li><span className="k">Includes</span><span className="v">Skill file to upload</span></li>
        </ul></div>
      </header>
      <Rail items={[{"id":"sec-what-this-actually-does-1","label":"What this actually does"},{"id":"sec-what-you-will-need-2","label":"What you will need"},{"id":"sec-how-to-use-it-3","label":"How to use it"}]} />
      <div className="ai-content">
        <div className="ai-article">
          <Rv as="h2" id="sec-what-this-actually-does-1"><span className="gd-n">01 / 03</span>What this actually does</Rv>
          <Rv as="p">Most AI written marketing copy sounds like AI written marketing copy. It is generic and could belong to any agent in any market. The fix is not a cleverer prompt, it is teaching Claude to think about who is actually reading before it writes a single word. That is what a Claude skill does. You upload a small file once, and Claude keeps it on hand, pulling it into any relevant conversation automatically from then on.</Rv>
          <Rv as="p">This particular skill runs a five step process before Claude writes ad copy, emails, listing descriptions, or captions. It figures out where the reader's head is at, picks a structure that fits the situation instead of forcing a template onto everything, chooses the one psychological angle that matches what is actually holding the reader back, checks the draft against the thinking of eleven well known copywriters and behavioral researchers, and finally audits the result for the habits that make copy sound like an ad instead of a person.</Rv>
          <Rv as="h2" id="sec-what-you-will-need-2"><span className="gd-n">02 / 03</span>What you will need</Rv>
          <Rv as="div" className="ps-card cyan">
            <div className="lbl">Before you start</div>
            <ul>
              <li>A Claude account. Free, Pro, or Max all work</li>
              <li>Code execution and file creation turned on in your Claude settings, since skills run inside that capability</li>
              <li>Two or three minutes to complete the install</li>
            </ul>
          </Rv>
          <Rv as="h2" id="sec-how-to-use-it-3"><span className="gd-n">03 / 03</span>How to use it</Rv>
          <Rv as="p">Setup takes two or three minutes. Five steps.</Rv>
          <Rv as="ol" className="ai-steps">
            <li>
              <div className="ai-step-body">
                <h4>Download the skill file</h4>
                <p>Download the zip below and save it somewhere you can find it. Don't unzip it — Claude expects the .zip file exactly as-is. This one is what we call a super skill — most skills are a single document, but this one packs six reference files alongside the core instructions: persuasion frameworks, psychological levers, the 11-mind panel, pre-framing and objection-handling playbooks, failure modes, and worked examples. Claude pulls them in automatically when a task needs the extra depth.</p>
                <div className="dl-card"><div className="dl-txt">
                  <h5>marketing-psychology.skill</h5>
                  <p>The persuasion skill and its six reference files, packaged for upload into Claude.</p>
                </div>{' '}<a className="dl-btn" href="../assets/downloads/marketing-psychology.skill.zip" download="">Download</a></div>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Turn on Code Execution</h4>
                <p>{"In Claude, go to Settings > Capabilities and make sure Code execution and file creation is toggled on. Skills run inside this capability — nothing works without it. If it's already on, you're done with this step."}</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Open your Skills page</h4>
                <p>{"Go to Customize > Skills. This is where every skill you install lives — Anthropic's built-in skills plus any custom ones you upload."}</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Upload the skill</h4>
                <p>{"Click the \"+\" button, choose Create skill, then select Upload a skill. Pick the zip from Step 1. Within a few seconds it appears in your skills list as "}<strong>marketing-psychology</strong>{" — that's the one."}</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Confirm it's on and put it to work</h4>
                <p>Skills you upload are usually toggled on by default — but glance at the switch next to it just in case. Once it's on, you're live. There's nothing to invoke and nothing to remember — start any copy task and Claude detects persuasion work and loads the skill on its own. Try something like: "Write an email to my past clients about the new listing at [ADDRESS] — three bedrooms, walkable to downtown, listed at [PRICE]." And if you ever want to guarantee it fires, say so directly: "Use the marketing psychology skill."</p>
              </div>
            </li>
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

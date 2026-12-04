/* Generated from simulator.html by dev/convert/guide.js: the page's markup as it was
   once guide.js prepared it. guides/parts.jsx drives the components. */
import Nav from '../../../components/Nav.jsx';
import { Rail, CopyBtn, LongPrompt, EntryHead, EntryPanel, Toolbar, Rv } from '../guides/parts.jsx';   // eslint-disable-line no-unused-vars
import { Slot } from '../course/parts.jsx';

export const LINKS = ["/assets/css/styles.css?v=20261022"];
export const TITLE = "Real-Case Simulator · SkillCloud Academy";
export const DESCRIPTION = "";
export const BODY = {"className":""};
export const ENTRIES = 0;

export function Body() {
  return (
    <>
      <Nav links={[["index.html","Home"],["ai.html","Introduction"],["paths.html","Paths"],["index.html#simulations","Simulations"]]} pill={["index.html#simulations","Start Practicing"]} />
      <div className="wrap">
        <div className="sim-hero">
          <div className="crumb"><a href="index.html">Home</a>{" › Practice Sandbox"}</div>
          <h1>General Practice Sandbox</h1>
          <p>A warm up before you pick a role: branching scenarios, prompt practice, a timed quiz, and deadline drills across every market. For the full, real case simulations, head into a specific role's Case Simulator.</p>
        </div>
        <Slot name="modeTabs" as="div" className="tabs"><button className="tab active" data-mode="scenario">Branching Scenarios</button>{' '}<button className="tab" data-mode="sandbox">Prompt Practice</button>{' '}<button className="tab" data-mode="quiz">Timed Quiz</button>{' '}<button className="tab" data-mode="drill">Deadline Drills</button></Slot>
        <Slot name="scenario" as="section" className="panel active" id="scenario">
          <div id="sc-pick">
            <div className="cat-tabs"><button className="cat active" data-cat="deals">Transaction Deals</button>{' '}<button className="cat" data-cat="roles">{"Role & General Scenarios"}</button></div>
            <div className="grid g3" id="sc-cards"></div>
          </div>
          <div id="sc-play" style={{ "display": "none" }}>
            <div id="sc-head"></div>
            <div className="progress"><i id="sc-bar"></i></div>
            <div className="scorebar"><span className="chip" id="sc-step"></span><span className="chip" id="sc-score"></span><button className="btn outline sm">← Back to scenarios</button></div>
            <div className="scenario" id="sc-body"></div>
          </div>
        </Slot>
        <Slot name="sandbox" as="section" className="panel" id="sandbox">
          <h2>Prompt practice sandbox</h2>
          <p className="muted">Read the scenario, write the best prompt you can, then reveal a model strong prompt and why it works. Score yourself honestly.</p>
          <div className="scorebar"><span className="chip" id="sb-count"></span><span className="chip" id="sb-score">Self score: 0</span></div>
          <div className="scenario" id="sb-body"></div>
          <div style={{ "marginTop": "14px", "display": "flex", "gap": "8px", "flexWrap": "wrap" }}><button className="btn outline sm">← Previous</button>{' '}<button className="btn sm">Next →</button></div>
        </Slot>
        <Slot name="quiz" as="section" className="panel" id="quiz">
          <div id="qz-intro"><h2>Timed knowledge quiz</h2><p className="muted">Questions across every market and role in this practice library. The clock runs while you answer, aim for speed and accuracy.</p>{' '}<button className="btn">Start the clock →</button></div>
          <div id="qz-play" style={{ "display": "none" }}>
            <div className="scorebar"><span className="chip" id="qz-num"></span><span className="chip" id="qz-time">0:00</span><span className="chip" id="qz-score">Score: 0</span></div>
            <div className="progress"><i id="qz-bar"></i></div>
            <div className="scenario" id="qz-body"></div>
          </div>
          <div id="qz-done" style={{ "display": "none" }}></div>
        </Slot>
        <Slot name="drill" as="section" className="panel" id="drill">
          <h2>Deadline tracker drills</h2>
          <p className="muted">Given the contract dates, fill in the correct deadline for each milestone. The tool checks every date against that state's rules.</p>
          <div className="cat-tabs" id="dr-pick"></div>
          <div className="scenario" id="dr-body"></div>
        </Slot>
      </div>
      <footer className="h-foot">
        <div className="inner">
          <div className="cols">
            <div>
              <h4>Skill Cloud Academy</h4>
              <p className="desc">Hands on training for new Skill Cloud associates. The bridge between the classroom and your first real day.</p>
            </div>
            <div><h4>Practice</h4>{' '}<a className="fl" href="index.html#simulations">Go to Simulations</a>{' '}<a className="fl" href="index.html#how-it-works">How It Works</a></div>
            <div><h4>Simulations</h4>{' '}<a className="fl" href="roles/transaction-coordinator.html">Transaction Coordinator</a>{' '}<a className="fl" href="roles/listing-coordinator.html">Listing Coordinator</a>{' '}<a className="fl" href="roles/property-manager.html">Property Manager</a>{' '}<a className="fl" href="roles/lead-manager.html">Lead Manager</a>{' '}<a className="fl" href="roles/cfo-bookkeeper.html">CFO / Bookkeeper</a></div>
            <div><h4>Program</h4>{' '}<a className="fl" href="#">Skill Cloud Executive Associates</a>{' '}<a className="fl" href="#">2026 Edition · Claude AI</a>{' '}<a className="fl" href="#">Markets: TX · CA · VA · NY</a></div>
          </div>
          <div className="bottom"><span>© 2026 Skill Cloud Academy. Internal use for associates.</span>{' '}<span>Powered by Claude AI</span></div>
        </div>
      </footer>
    </>
  );
}

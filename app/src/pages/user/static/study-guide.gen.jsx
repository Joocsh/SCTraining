/* Generated from study-guide.html by dev/convert/guide.js: the page's markup as it was
   once guide.js prepared it. guides/parts.jsx drives the components. */
import Nav from '../../../components/Nav.jsx';
import { Rail, CopyBtn, LongPrompt, EntryHead, EntryPanel, Toolbar, Rv } from '../guides/parts.jsx';   // eslint-disable-line no-unused-vars
import { Slot } from '../course/parts.jsx';

export const LINKS = ["/assets/css/styles.css?v=20261022"];
export const TITLE = "Study Guide · SkillCloud Academy";
export const DESCRIPTION = "Background and context behind every role's Deadline Quiz, real explanations, not an answer key.";
export const BODY = {"className":"sg-page"};
export const ENTRIES = 0;

export function Body() {
  return (
    <>
      <Nav links={[["index.html","Home"],["ai.html","Introduction"],["paths.html","Paths"],["index.html#simulations","Simulations"]]} pill={["index.html#simulations","Start Practicing"]} />
      <header className="sg-header">
        <h1 className="sg-h1">Before you take<br />the quiz, read this.</h1>
        <p className="sg-lead">Every Deadline Quiz is built from real rules, benchmarks, and judgment calls. This page explains the reasoning behind them, so you walk in understanding the material, not just memorizing a number.</p>
      </header>
      <div className="sg-switcher">
        <Slot name="sg-tabs" as="div" className="sg-switcher-inner" id="sg-tabs"></Slot>
      </div>
      <main className="sg-main">
        <Slot name="sg-content" as="div" id="sg-content"></Slot>
      </main>
      <footer className="h-foot">
        <div className="inner">
          <div className="cols">
            <div>
              <h4>Skill Cloud Academy</h4>
              <p className="desc">Hands on training for new Skill Cloud associates. The bridge between the classroom and your first real day.</p>
            </div>
            <div><h4>Practice</h4>{' '}<a className="fl" href="index.html#simulations">Go to Simulations</a>{' '}<a className="fl" href="index.html#how-it-works">How It Works</a></div>
            <div><h4>Simulations</h4>{' '}<a className="fl" href="roles/transaction-coordinator.html">Transaction Coordinator</a>{' '}<a className="fl" href="roles/property-manager.html">Property Manager</a>{' '}<a className="fl" href="roles/cfo-bookkeeper.html">CFO / Bookkeeper</a></div>
            <div><h4>Program</h4>{' '}<a className="fl" href="#">Skill Cloud Executive Associates</a>{' '}<a className="fl" href="#">2026 Edition · Claude AI</a>{' '}<a className="fl" href="#">Markets: TX · CA · VA · NY</a></div>
          </div>
          <div className="bottom"><span>© 2026 Skill Cloud Academy. Internal use for associates.</span>{' '}<span>Powered by Claude AI</span></div>
        </div>
      </footer>
    </>
  );
}

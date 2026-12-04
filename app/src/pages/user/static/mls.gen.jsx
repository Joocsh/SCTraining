/* Generated from mls.html by dev/convert/guide.js: the page's markup as it was
   once guide.js prepared it. guides/parts.jsx drives the components. */
import Nav from '../../../components/Nav.jsx';
import { Rail, CopyBtn, LongPrompt, EntryHead, EntryPanel, Toolbar, Rv } from '../guides/parts.jsx';   // eslint-disable-line no-unused-vars
import { Slot } from '../course/parts.jsx';

export const LINKS = ["/assets/css/styles.css?v=20261022"];
export const TITLE = "MLS Entry Practice · SkillCloud Academy";
export const DESCRIPTION = "";
export const BODY = {"className":""};
export const ENTRIES = 0;

export function Body() {
  return (
    <>
      <Nav links={[["index.html","Home"],["ai.html","Introduction"],["paths.html","Paths"],["index.html#simulations","Simulations"]]} pill={["index.html#simulations","Start Practicing"]} />
      <div className="wrap">
        <div className="mls-hero">
          <div className="crumb"><a href="index.html">Home</a>{" › MLS Entry Basics"}</div>
          <h1>MLS Entry Basics</h1>
          <p>A quick, single form warm up across four states before you open a role's full MLS Practice panel. Fields are seeded from real listing files, complete the blanks, then validate your entry and draft the public remarks.</p>
        </div>
        <div className="callout warn"><h4>Training only</h4>This is a practice form, it does not connect to any live MLS. Never enter real client financial data into a training tool.</div>
        <Slot name="ms-tabs" as="div" className="tabs" id="ms-tabs"></Slot>
        <Slot name="ms-form" as="form" id="ms-form"></Slot>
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

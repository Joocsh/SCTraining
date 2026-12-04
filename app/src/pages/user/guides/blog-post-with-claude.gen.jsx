/* Generated from guides/blog-post-with-claude.html by dev/convert/guide.js: the page's markup as it was
   once guide.js prepared it. guides/parts.jsx drives the components. */
import Nav from '../../../components/Nav.jsx';
import { Rail, CopyBtn, LongPrompt, EntryHead, EntryPanel, Toolbar, Rv } from './parts.jsx';   // eslint-disable-line no-unused-vars

export const LINKS = ["/assets/css/styles.css","/assets/css/guide.css"];
export const TITLE = "How to Create a Blog Post with Claude · SkillCloud Academy";
export const DESCRIPTION = "A step-by-step SOP for going from a topic idea to a polished, publish-ready blog post using Claude.";
export const BODY = {"className":"gd-page"};
export const ENTRIES = 0;

export function Body() {
  return (
    <>
      <Nav links={[["index.html","Home"],["ai.html","Introduction"],["paths.html","Paths"],["index.html#simulations","Simulations"]]} pill={["index.html#simulations","Start Practicing"]} />
      <header className="ai-hero">
        <div className="ai-hero-inner"><a className="ai-back" href="../ai-lab.html">Back to AI Lab</a>{' '}<h1 className="disp">How to Create a Blog Post with Claude</h1><p className="lead">Go from a topic idea to a polished, publish-ready draft using a simple outline-first approach. No blank page problem.</p><ul className="gd-meta">
          <li><span className="k">Tool</span><span className="v">Claude</span></li>
          <li><span className="k">Steps</span><span className="v">Six</span></li>
          <li><span className="k">Includes</span><span className="v">Four prompts to copy</span></li>
        </ul></div>
      </header>
      <Rail items={[{"id":"sec-what-you-ll-need-1","label":"What you'll need"},{"id":"sec-the-steps-2","label":"The steps"},{"id":"sec-before-you-publish-3","label":"Before you publish"}]} />
      <div className="ai-content">
        <div className="ai-article">
          <Rv as="h2" id="sec-what-you-ll-need-1"><span className="gd-n">01 / 03</span>What you'll need</Rv>
          <Rv as="div" className="ps-card cyan">
            <div className="lbl">Before you start</div>
            <ul>
              <li>A topic (even a rough one is fine)</li>
              <li>Who the post is for (buyers, sellers, new agents, etc.)</li>
              <li>A target length (most blog posts run 600 to 900 words)</li>
              <li>Any facts, listings, or local details Claude should reference</li>
            </ul>
          </Rv>
          <Rv as="h2" id="sec-the-steps-2"><span className="gd-n">02 / 03</span>The steps</Rv>
          <Rv as="ol" className="ai-steps">
            <li>
              <div className="ai-step-body">
                <h4>Give Claude the topic, audience, and goal</h4>
                <p>Start with context, not a request for a full draft. Tell Claude what the post is about, who is reading it, and what you want them to do after reading it.</p>
                <div className="prompt-box"><span className="plbl">Example prompt</span>{' '}<p>"I need a blog post for our real estate website. Topic: what first-time buyers should know before their first showing. Audience: first-time buyers in Virginia Beach. Goal: build trust and get them to book a call with an agent."</p><CopyBtn /></div>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Ask for an outline before a draft</h4>
                <p>Do not ask for the finished post yet. Ask for a heading structure first. This lets you fix the direction before Claude writes a single paragraph, which saves you from rewriting the whole thing later.</p>
                <div className="prompt-box"><span className="plbl">Example prompt</span>{' '}<p>"Before writing the full post, give me an outline with a headline and 4 to 5 subheadings covering the key points."</p><CopyBtn /></div>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Approve or adjust the outline</h4>
                <p>Read it like a table of contents. Reorder sections, cut ones that do not fit, or ask Claude to add one you know your audience needs. This step takes two minutes and prevents most rewrite headaches.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Generate the full draft from the approved outline</h4>
                <p>Once the outline is right, ask Claude to write the full post from it. Give a word count target and remind it of the tone you want.</p>
                <div className="prompt-box"><span className="plbl">Example prompt</span>{' '}<p>"Write the full post from this outline. Aim for 700 words, friendly and clear, no jargon. Add a short intro and a closing paragraph with a call to action to contact an agent."</p><CopyBtn /></div>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Edit for voice and accuracy</h4>
                <p>Read the full draft once for tone: does it sound like your brand, not a generic AI voice? Then read it again for facts: prices, dates, names, and local details. Claude cannot verify these, so you have to.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Run a final tightening pass</h4>
                <p>Paste the edited draft back in and ask Claude to tighten it: shorter sentences, no repeated ideas, a stronger closing line. This last pass is quick and usually improves readability the most.</p>
                <div className="prompt-box"><span className="plbl">Example prompt</span>{' '}<p>"Tighten this draft. Shorten long sentences, remove repetition, and make the closing paragraph stronger. Keep the meaning the same."</p><CopyBtn /></div>
              </div>
            </li>
          </Rv>
          <Rv as="h2" id="sec-before-you-publish-3"><span className="gd-n">03 / 03</span>Before you publish</Rv>
          <Rv as="div" className="ps-card navy">
            <div className="lbl">Important</div>
            <p><strong>Always fact-check before publishing.</strong>{" Verify any price, statistic, date, or claim about the market. Claude does not have access to live data and can produce a confident-sounding statement that is out of date or simply wrong."}</p>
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

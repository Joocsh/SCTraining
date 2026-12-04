/* Generated from guides/room-to-reel-video.html by dev/convert/guide.js: the page's markup as it was
   once guide.js prepared it. guides/parts.jsx drives the components. */
import Nav from '../../../components/Nav.jsx';
import { Rail, CopyBtn, LongPrompt, EntryHead, EntryPanel, Toolbar, Rv } from './parts.jsx';   // eslint-disable-line no-unused-vars

export const LINKS = ["/assets/css/styles.css","/assets/css/guide.css"];
export const TITLE = "Turning Listing Photos into Walkthrough Video · SkillCloud Academy";
export const DESCRIPTION = "A step by step SOP for turning listing photos into AI walkthrough video clips using an n8n automation, no filming required.";
export const BODY = {"className":"gd-page"};
export const ENTRIES = 0;

export function Body() {
  return (
    <>
      <Nav links={[["index.html","Home"],["ai.html","Introduction"],["paths.html","Paths"],["index.html#simulations","Simulations"]]} pill={["index.html#simulations","Start Practicing"]} />
      <header className="ai-hero">
        <div className="ai-hero-inner"><a className="ai-back" href="../ai-lab.html">Back to AI Lab</a>{' '}<h1 className="disp">Turning Listing Photos into Walkthrough Video</h1><p className="lead">An automation that takes the photos you already shot and hands back short walkthrough clips, ready for a Reel or a Short. No camera, no editing software.</p><ul className="gd-meta">
          <li><span className="k">Tool</span><span className="v">n8n and Claude</span></li>
          <li><span className="k">Steps</span><span className="v">Six</span></li>
          <li><span className="k">Includes</span><span className="v">n8n workflow file</span></li>
        </ul></div>
      </header>
      <Rail items={[{"id":"sec-what-this-actually-does-1","label":"What this actually does"},{"id":"sec-what-you-will-need-2","label":"What you will need"},{"id":"sec-setting-it-up-3","label":"Setting it up"}]} />
      <div className="ai-content">
        <div className="ai-article">
          <Rv as="h2" id="sec-what-this-actually-does-1"><span className="gd-n">01 / 03</span>What this actually does</Rv>
          <Rv as="p">Every listing benefits from video, but filming a walkthrough and editing it before the photos go stale rarely happens. This tool skips that entirely. You feed it the listing photos you already have, and it hands back a short clip per photo, with the camera moving through the room like someone is walking in. Drop the clip into a Reel, a Short, or your listing rollout.</Rv>
          <Rv as="p">It runs inside n8n, a visual tool for automating tasks between apps without writing code. The actual video generation happens through an AI video model reached through a service called OpenRouter, which gives you access to many AI models under one account. You do not need to understand any of that. You import one file, connect two accounts, and run everything from a simple upload form.</Rv>
          <Rv as="h2" id="sec-what-you-will-need-2"><span className="gd-n">02 / 03</span>What you will need</Rv>
          <Rv as="div" className="ps-card cyan">
            <div className="lbl">Before you start</div>
            <ul>
              <li>An n8n account. The free cloud trial works fine to test this</li>
              <li>An OpenRouter account with a small amount of credit loaded. Each five second clip costs roughly fifty five cents at current pricing</li>
              <li>A Google account, since finished clips save straight to Google Drive</li>
              <li>Optional: CapCut or a similar app to crop the clip to a vertical frame for Reels</li>
            </ul>
          </Rv>
          <Rv as="h2" id="sec-setting-it-up-3"><span className="gd-n">03 / 03</span>Setting it up</Rv>
          <Rv as="ol" className="ai-steps">
            <li>
              <div className="ai-step-body">
                <h4>Download the template</h4>
                <p>Grab the file below and unzip it. Inside is a single n8n template, a .json file. Nothing to configure yet. No keys or passwords are baked into this file. You will connect your own accounts in the steps that follow.</p>
                <div className="dl-card"><div className="dl-txt">
                  <h5>Room to Reel n8n Workflow</h5>
                  <p>The complete n8n workflow, ready to import.</p>
                </div>{' '}<a className="dl-btn" href="../assets/downloads/room-to-reel-workflow-improved.json" download="">Download</a></div>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Import it into n8n</h4>
                <p>In n8n, start a new workflow. Open the three-dot menu in the top-right corner and choose Import from File. Select the .json file you unzipped. The full workflow drops onto the canvas, including a "Setup — read me first" note that mirrors these steps right inside n8n.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Connect OpenRouter</h4>
                <p>In OpenRouter, create an API key — a private password that lets the workflow use your account on your behalf — and add a few dollars of credit. Five to ten dollars covers a lot of testing. Each five second clip runs roughly $0.55 at current pricing.</p>
                <p>{"Back in n8n, open the Submit Video node. Under Credential, choose to create a new Header Auth credential. Set the Name field to "}<strong>Authorization</strong>{" and the Value field to "}<strong>Bearer YOUR_KEY</strong>{" — paste your actual key in place of YOUR_KEY, keeping the space after Bearer. Save it. Then open the Poll node and the Download mp4 node and select that same credential on each. Three nodes, one credential."}</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Connect Google Drive</h4>
                <p>Open the Save to Drive node, create a Google Drive credential, and sign in with the Google account where you want your videos to land. The finished clips save to the main folder of that Drive.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Run it</h4>
                <p>Toggle the workflow Active in the top-right corner, then open the Form node and copy its form URL. Paste that URL into your browser. You will see a clean upload form — no n8n knowledge required from here on.</p>
                <p>Upload one or more listing photos. Leave the Motion prompt blank to use the built-in walkthrough prompt, or write your own camera direction. Choose whether to add background music, and how many versions you want per photo. Hit submit. Each clip takes a minute or two — the workflow waits and checks until the video is ready, then saves it. When it is done, every photo has become a 5-second walkthrough clip sitting in your Google Drive.</p>
                <p>Curious what that default prompt actually says? Here it is exactly. Leave the form's Motion prompt box blank and it fires automatically. Copy it in only when you want to adjust the camera movement yourself.</p>
                <div className="prompt-box"><span className="plbl">The default motion prompt</span>{' '}<p>Generate a video walkthrough based strictly on the provided reference photo. Move the camera as if a person is physically walking forward through the room at a natural pace — a first-person walking point of view at standing eye level. Include the subtle, organic motion of human walking: a gentle vertical bob with each step, slight natural sway from side to side, and small handheld variations, so the movement feels alive rather than a smooth mechanical slide on rails. Keep advancing forward the entire time; do not hold static, and do not move in a perfectly straight, rigid line. Keep all motion smooth enough to feel real and physically plausible, never shaky or disorienting. Preserve every object, color, material, and lighting detail exactly as it appears in the reference image, and do not add, remove, or alter anything. Do not invent or imply any unseen elements, including windows, doors, railings, openings, adjacent spaces, or light sources. If something isn't clearly visible in the photo, it must not appear in the video. As the camera moves forward it may bring more of this same room into view, but it must stay anchored to the visual information in the reference image, and the structure of the room must not change.</p><CopyBtn /></div>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Finish for social (optional)</h4>
                <p>The clips come out in your photo's native shape at 720p. For Reels and Shorts, drop a clip into a 9:16 CapCut project — CapCut fills the vertical frame for you. Add your hook, your captions, and your call to action, and post it.</p>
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

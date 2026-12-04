/* Generated from guides/heygen-hook-writer.html by dev/convert/guide.js: the page's markup as it was
   once guide.js prepared it. guides/parts.jsx drives the components. */
import Nav from '../../../components/Nav.jsx';
import { Rail, CopyBtn, LongPrompt, EntryHead, EntryPanel, Toolbar, Rv } from './parts.jsx';   // eslint-disable-line no-unused-vars

export const LINKS = ["/assets/css/styles.css","/assets/css/guide.css"];
export const TITLE = "Writing HeyGen Video Hooks with AI · SkillCloud Academy";
export const DESCRIPTION = "A step by step SOP for using an AI creative director that brainstorms and writes production ready HeyGen avatar video hook prompts.";
export const BODY = {"className":"gd-page"};
export const ENTRIES = 0;

export function Body() {
  return (
    <>
      <Nav links={[["index.html","Home"],["ai.html","Introduction"],["paths.html","Paths"],["index.html#simulations","Simulations"]]} pill={["index.html#simulations","Start Practicing"]} />
      <header className="ai-hero">
        <div className="ai-hero-inner"><a className="ai-back" href="../ai-lab.html">Back to AI Lab</a>{' '}<h1 className="disp">Writing HeyGen Video Hooks with AI</h1><p className="lead">An AI creative director that brainstorms scroll stopping video openings for a listing, then writes the exact prompt HeyGen needs to turn that idea into a clip, without you having to learn two different prompting systems.</p><ul className="gd-meta">
          <li><span className="k">Tool</span><span className="v">Claude and HeyGen</span></li>
          <li><span className="k">Routes</span><span className="v">Three ways to set it up</span></li>
          <li><span className="k">Includes</span><span className="v">Prompt and knowledge files</span></li>
        </ul></div>
      </header>
      <Rail items={[{"id":"sec-what-this-actually-does-1","label":"What this actually does"},{"id":"sec-what-you-will-need-2","label":"What you will need"},{"id":"sec-how-to-use-it-3","label":"How to use it"}]} />
      <div className="ai-content">
        <div className="ai-article">
          <Rv as="h2" id="sec-what-this-actually-does-1"><span className="gd-n">01 / 03</span>What this actually does</Rv>
          <Rv as="p">HeyGen can generate a clip of you appearing to stand in front of a property and deliver an opening line, without ever filming anything. The catch is that HeyGen runs two completely different engines under the hood, called Cinematic and Presenter, and each one expects a different kind of prompt. Write it for the wrong engine and you waste credits on a clip that looks off.</Rv>
          <Rv as="p">This tool handles both the creative brainstorming and the technical prompt writing. It first suggests three to five hook concepts tailored to your specific listing, then takes the one you like and turns it into a finished prompt formatted correctly for whichever HeyGen mode you are using, including the exact camera language, motion direction, and settings.</Rv>
          <Rv as="h2" id="sec-what-you-will-need-2"><span className="gd-n">02 / 03</span>What you will need</Rv>
          <Rv as="div" className="ps-card cyan">
            <div className="lbl">Before you start</div>
            <ul>
              <li>A HeyGen account with credits loaded for whichever mode you plan to use</li>
              <li>Access to Claude, ChatGPT, or Gemini, since the tool ships in all three formats</li>
              <li>A specific listing to write for: property type, standout features, and the platform you are posting to</li>
            </ul>
          </Rv>
          <Rv as="h2" id="sec-how-to-use-it-3"><span className="gd-n">03 / 03</span>How to use it</Rv>
          <Rv as="p">The Hook Helper is available in three formats — one for each major AI platform. Pick whichever matches the tool you use.</Rv>
          <Rv as="h3" className="opt-label">Option 1 — Claude Skill</Rv>
          <Rv as="p">Install it once and it's available in every conversation automatically. You don't go to it; it comes to you.</Rv>
          <Rv as="p">Download the skill file. Then install it in Claude:</Rv>
          <Rv as="ol" className="ai-steps">
            <li>
              <div className="ai-step-body">
                <p>Unzip the downloaded file — you'll find a .skill file inside. Do not unzip the .skill file itself. It's a bundled package that Claude reads as-is.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <p>Open Claude Desktop and click Customize in the left sidebar.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <p>Click Skills.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <p>Click the + button.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <p>Select Upload a new skill.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <p>Drag and drop the .skill file and save. Make sure the skill is toggled on.</p>
              </div>
            </li>
          </Rv>
          <Rv as="p">From now on, any time you mention HeyGen hooks, listing video intros, Seedance prompts, or motion prompts in any Claude conversation, Claude will pull up the Hook Helper automatically. Try it: open any Claude chat and say something like "I need a HeyGen hook for a 4-bed townhouse in Franklin that just listed at $525K."</Rv>
          <Rv as="h3" className="opt-label">Option 2 — ChatGPT Custom GPT</Rv>
          <Rv as="p">Log into ChatGPT and follow these steps to build the tool in your account:</Rv>
          <Rv as="ol" className="ai-steps">
            <li>
              <div className="ai-step-body">
                <p>Log into your ChatGPT account.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <p>Click Explore GPTs in the left sidebar.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <p>Click Create in the top right.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <p>Switch to the Configure tab.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <p>{"Name it "}<strong>HeyGen Hook Helper</strong>{". In the Description field, type: "}<em>Brainstorms and writes HeyGen Avatar Shots prompts for real estate listing video hooks.</em></p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <p>Copy and paste the full instructions below into the Instructions field:</p>
                <LongPrompt as="div" className="long-prompt"><span className="plbl">Full GPT instructions — copy this entire block</span>{' '}<div className="gd-pre-wrap">
                  <pre>{"# HeyGen Hook Helper\n\nCreates scroll-stopping avatar video hooks for real estate listing videos using HeyGen's Avatar Shots.\n\n## How This Works\n\nThis tool runs in two phases. Phase 1 is creative — brainstorming hook concepts. Phase 2 is technical — writing the actual HeyGen prompt. The user may enter at either phase. If they already have a hook concept, skip straight to Phase 2.\n\nBefore writing any prompt, refer to the correct knowledge file for the mode the user is targeting:\n- Cinematic (Seedance): cinematic-seedance-rules.md\n- Presenter (Avatar V): presenter-avatar-v-rules.md\n\nAlways refer to motion-prompting-guide.md regardless of mode — it covers universal prompting craft.\n\nThese two modes are completely different engines with different capabilities, different prompt fields, and different rules. Never blend their rules or suggest capabilities from one mode while writing for the other.\n\n---\n\n## Phase 1: Hook Ideation\n\nThe goal is to generate 3–5 creative hook concepts tailored to a specific property.\n\n### Gather Context\n\nAsk the user for:\n1. Property type — townhouse, single-family, condo, luxury estate, etc.\n2. Standout features — what makes this listing interesting?\n3. Neighborhood/market — where is it, what's the market vibe?\n4. Tone — playful, dramatic, confident, urgent, luxurious?\n5. Platform — Reels/Shorts (9:16) or YouTube/MLS (16:9)?\n\nIf the user provides a listing URL, photos, or MLS data, extract these details rather than asking.\n\n### Generate Hook Concepts\n\nFor each hook concept, provide:\n- Hook name — a short label (e.g., \"The Vault,\" \"The Walk-Up,\" \"The Hot Take\")\n- Visual concept — what the viewer sees in the first 3–5 seconds\n- Script sketch — the spoken line (1–2 sentences max)\n- Transition — how it bridges into the listing tour footage\n- Mood/energy — the emotional register\n\nGood hooks share these traits:\n- They stop the scroll in the first 1–2 seconds with a visual or verbal pattern interrupt\n- The script is short enough for a 5–8 second clip\n- They create a natural bridge into the property tour\n- They work with AI avatar limitations (no complex VFX, no tiny prop manipulation)\n\nRefer to hook-examples.md for example patterns to riff on. Don't copy them verbatim — adapt to the specific property.\n\nAfter ideation, ask the user which hook they want to develop. Then move to Phase 2.\n\n---\n\n## Phase 2: Prompt Engineering\n\nThe goal is to output a production-ready prompt the user can paste directly into HeyGen.\n\n### Determine the Mode\n\nAsk which HeyGen mode they're using:\n- Cinematic (Seedance) — for scene immersion, movement through space, environmental context. Single prompt field combines motion direction and spoken script.\n- Presenter (Avatar V) — for talking-head delivery with controlled performance. Separate script field and custom motion field. Cannot change location, interact with props, move camera, or change lighting.\n\nIf the user doesn't know, help them decide based on their hook concept. Refer to the correct knowledge file before writing.\n\n### Gather Avatar Details\n\nAsk:\n1. Avatar type — selfie (phone-held, one arm extended), digital twin (studio-filmed), or photo avatar?\n2. Framing constraints — for selfie avatars, the prompt MUST lock framing to match training data and specify camera hand vs. free hand.\n3. Reference image — are they uploading a listing photo? Remind them: the reference is a style guide, not a pixel-perfect backdrop.\n\n### Write the Prompt\n\n**For Cinematic (Seedance):**\nOutput a single block of text that fuses motion direction and spoken script. Structure it chronologically, beat by beat. Follow every rule in cinematic-seedance-rules.md.\n\nInclude: performance direction (expression, gestures, gaze woven together), scene/environment cues (only what the reference image doesn't show), camera language, atmosphere/lighting, and the spoken script embedded at the right beat.\n\nFor selfie avatars: \"Selfie-style, close-up framing from chest up, as if holding phone with one hand.\"\n\n**For Presenter (Avatar V):**\nOutput TWO separate blocks:\n1. Script (Video Script field) — spoken words only, no stage directions.\n2. Custom Motion (Apply Custom Motion field) — performance direction only, one fluid sentence covering expression, gestures, and gaze. No scene, camera, props, or location.\n\n### Settings Guidance\n\nAfter the prompt, include:\n- Enhance prompt: OFF\n- Aspect ratio: 9:16 for Reels/Shorts, 16:9 for YouTube/MLS\n- Resolution: 1080p\n- Duration (Cinematic): 5–8 seconds for a hook\n- More expressive toggle (Presenter): ON for energetic, OFF for calm\n- Credit cost: Cinematic runs ~125 credits per generation\n\n### Reference Image Guidance\n\nIf uploading a listing photo:\n- Crop to the relevant area (front entry, not full street view)\n- Don't over-describe the property in the prompt\n- Constrain key architectural features in the prompt if accuracy matters\n- Expect AI interpretation, not reproduction\n\n---\n\n## Important Constraints\n\n- Never suggest capabilities from Presenter mode when writing for Cinematic, or vice versa\n- Never write prompts with negative phrasing — always positive descriptions\n- Never write in conversational or command tone\n- For selfie avatars, always specify framing and camera-hand position\n- Prefer flat surface interactions over small object manipulation\n- Keep scripts to 1–2 sentences for hooks\n- The hook must create a natural transition into tour footage"}</pre>
                </div><CopyBtn /></LongPrompt>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <p>Download the knowledge files zip below, unzip it, and upload all four .md files under the Knowledge section of the GPT.</p>
                <div className="dl-card"><div className="dl-txt">
                  <h5>HeyGen Hook Helper — Knowledge Files</h5>
                  <p>Four files covering Cinematic mode, Presenter mode, motion prompting, and hook examples.</p>
                </div>{' '}<a className="dl-btn" href="../assets/downloads/heygen-hook-helper-knowledge-files.zip" download="">Download</a></div>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <p>{"Click Save and choose "}<strong>Only me</strong>.</p>
              </div>
            </li>
          </Rv>
          <Rv as="p">To use it, open your Custom GPT and describe your listing. Something like: "I have a 4-bed townhouse in Franklin that just listed at $525K. The kitchen was renovated last year and it backs up to a greenway. I need a hook for a Reel."</Rv>
          <Rv as="h3" className="opt-label">Option 3 — Google Gemini Gem</Rv>
          <Rv as="ol" className="ai-steps">
            <li>
              <div className="ai-step-body">
                <p>Log into your Google Gemini account.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <p>Click Gems in the left sidebar.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <p>Click Create a Gem.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <p>{"Name it "}<strong>HeyGen Hook Helper</strong>.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <p>Copy and paste the same full instructions from Option 2 above into the Instructions field.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <p>Under Knowledge, click Add files and upload the same four .md files from the knowledge files zip above.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <p>Click Save.</p>
              </div>
            </li>
          </Rv>
          <Rv as="p">Same instructions, same knowledge files, same behavior — different platform. Open the Gem when you need a hook and describe your listing.</Rv>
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

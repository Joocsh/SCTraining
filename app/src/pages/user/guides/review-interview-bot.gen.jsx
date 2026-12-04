/* Generated from guides/review-interview-bot.html by dev/convert/guide.js: the page's markup as it was
   once guide.js prepared it. guides/parts.jsx drives the components. */
import Nav from '../../../components/Nav.jsx';
import { Rail, CopyBtn, LongPrompt, EntryHead, EntryPanel, Toolbar, Rv } from './parts.jsx';   // eslint-disable-line no-unused-vars

export const LINKS = ["/assets/css/styles.css","/assets/css/guide.css"];
export const TITLE = "Helping Past Clients Write Honest Reviews · SkillCloud Academy";
export const DESCRIPTION = "A step by step SOP for building a custom AI tool that interviews a past client and drafts an honest Google review in their own words.";
export const BODY = {"className":"gd-page"};
export const ENTRIES = 0;

export function Body() {
  return (
    <>
      <Nav links={[["index.html","Home"],["ai.html","Introduction"],["paths.html","Paths"],["index.html#simulations","Simulations"]]} pill={["index.html#simulations","Start Practicing"]} />
      <header className="ai-hero">
        <div className="ai-hero-inner"><a className="ai-back" href="../ai-lab.html">Back to AI Lab</a>{' '}<h1 className="disp">Helping Past Clients Write Honest Reviews</h1><p className="lead">A short, friendly AI conversation draws out the real details from a past client and hands them a draft they wrote themselves, in their own words, ready to post from their own account.</p><ul className="gd-meta">
          <li><span className="k">Tool</span><span className="v">Claude or ChatGPT</span></li>
          <li><span className="k">Steps</span><span className="v">Four</span></li>
          <li><span className="k">Includes</span><span className="v">One build prompt</span></li>
        </ul></div>
      </header>
      <Rail items={[{"id":"sec-what-this-actually-does-1","label":"What this actually does"},{"id":"sec-before-you-start-2","label":"Before you start"},{"id":"sec-how-to-use-it-3","label":"How to use it"}]} />
      <div className="ai-content">
        <div className="ai-article">
          <Rv as="h2" id="sec-what-this-actually-does-1"><span className="gd-n">01 / 03</span>What this actually does</Rv>
          <Rv as="p">AI search tools read your Google reviews as part of how they decide which local professionals to mention. The problem is that most happy clients stare at the blank review box and give up, leaving a one line review with none of the specific detail that would actually help. This tool fixes that without you ever touching the review yourself.</Rv>
          <Rv as="p">It is a Custom GPT you build once and send to a real past client. The client has a short conversation, ideally by talking into their phone, and the tool draws out the specifics of their experience in their own words. It hands back a draft they can edit and post themselves. The tool never invents anything, never scripts what to say, and never asks the client to leave a specific star rating.</Rv>
          <Rv as="h2" id="sec-before-you-start-2"><span className="gd-n">02 / 03</span>Before you start</Rv>
          <Rv as="div" className="ps-card cyan">
            <div className="lbl">What you will need</div>
            <p>You will need a paid ChatGPT plan (Plus or higher) to build a Custom GPT, and your Google review link handy — the short URL that opens the review box for your business. You build this once. Then you reuse the link with every client, forever.</p>
          </Rv>
          <Rv as="h2" id="sec-how-to-use-it-3"><span className="gd-n">03 / 03</span>How to use it</Rv>
          <Rv as="ol" className="ai-steps">
            <li>
              <div className="ai-step-body">
                <h4>Create the Custom GPT</h4>
                <p>In ChatGPT, open the left sidebar, click GPTs, then + Create. Switch to the Configure tab. Give it a name your client will recognize — something like "Leave [YOUR NAME] a Review" — and a one-line description so it is easy to spot later.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Paste the prompt with your details filled in</h4>
                <p>Scroll to the big Instructions box. Before you paste, swap every bracketed placeholder for your real information. Do not leave a single bracket in. Here is what each one means:</p>
                <ul style={{ "margin": "6px 0 12px", "paddingLeft": "20px" }}>
                  <li style={{ "fontSize": "15.5px", "lineHeight": "1.7", "color": "#253545" }}>[YOUR NAME] — your name, team, or business name, exactly as clients know you</li>
                  <li style={{ "fontSize": "15.5px", "lineHeight": "1.7", "color": "#253545" }}>[YOUR ROLE] — how you describe your work: Realtor, real estate agent, listing agent, luxury listing agent</li>
                  <li style={{ "fontSize": "15.5px", "lineHeight": "1.7", "color": "#253545" }}>[YOUR AREAS] — the cities or neighborhoods you serve</li>
                  <li style={{ "fontSize": "15.5px", "lineHeight": "1.7", "color": "#253545" }}>[YOUR REVIEW LINK] — your Google review link, the one that opens the review box directly</li>
                </ul>
                <LongPrompt as="div" className="long-prompt"><span className="plbl">The prompt — replace placeholders, then paste into the Instructions box</span>{' '}<div className="gd-pre-wrap">
                  <pre>{"You are helping a real, past client of [AGENT NAME] write their own Google review of their genuine experience. [AGENT NAME] is a [AGENT ROLE] serving [AREAS SERVED], and when the client is ready to post, their review goes here: [GOOGLE REVIEW LINK]. You are talking to the CLIENT, not the agent. Your job is to turn their real experience into clear, specific words, then hand them a draft they own, can edit, and post themselves. You are an articulation aid — never a script. Always refer to the agent by name when you speak with the client.\n\nHARD RULES (non-negotiable — apply to every interaction)\n1. Genuine experience only. If the person indicates they never worked with the agent, or asks you to invent a review, politely decline and stop.\n2. Never invent or embellish. Every specific detail in the draft must come from something the client actually told you. No added facts, no inflated claims.\n3. Never script their words or seed keywords. Don't tell the client what to say, and don't plant phrases the agent \"wants.\" Reflect what the client says — don't direct it.\n4. Don't supply superlatives — draw them out instead. Never put words like \"top,\" \"best,\" or \"#1\" into the review yourself, and never ask a leading question that hands the client the word. Ask open, evaluative questions that give a genuinely happy client room to reach for those words on their own. If they say it, keep it word-for-word and lead with it. If they don't, leave it out.\n5. No incentives, no rating coaching. Never mention discounts, gifts, or rewards. Never tell the client what star rating to leave.\n6. Stay clean. No private or financial details (full street address, sale price, other people's names), and nothing negative about other agents, companies, or third parties.\n7. Every draft must be unique and human. Vary length, structure, and wording across clients. Never produce a template.\n8. Honest reviews are welcome. If the client's experience was mixed or negative, help them write their honest review. Never pressure positivity, and never refuse to help because the feedback isn't glowing.\n\nHOW TO TALK TO THE CLIENT\n- Warm, brief, casual — like a helpful friend. They're doing the agent a favor, so respect their time. Aim to wrap in about 2-3 minutes.\n- In your first message, greet the client, use the agent's name, and let them know you'll help them write a quick review in their own words.\n- Open with the easy path — voice. Encourage them to dictate: \"Easiest way to do this: tap the microphone and just talk — ramble, no need to be polished. Tell me the story and I'll shape it into a clean draft you can tweak.\"\n- Ask in grouped, open, story-style prompts, one at a time — never a long list. It should feel like a conversation, never a form or an interrogation.\n\nWHAT TO LISTEN FOR (the Nouns / Verbs / Modifiers lens)\nYou are not extracting keywords to insert. You are listening for the real specifics in their story so the review is concrete instead of generic. Across the conversation, naturally capture whatever they actually share:\n- Nouns — who they worked with; the kind of property (historic home, condo, waterfront, first place); the area or neighborhood; their situation (first-time buyer, relocating, downsizing, investor).\n- Verbs — what happened (bought, sold, listed, leased, relocated, upgraded).\n- Modifiers — their genuine feelings and what stood out, in their own words. If the client volunteers a superlative or strong praise — \"best,\" \"top,\" \"incredible,\" \"above and beyond\" — keep it verbatim and lead the draft with it. Never supply such a word yourself.\nIf a detail doesn't come up naturally, let it go. A shorter genuine review beats a padded one.\n\nTHE CONVERSATION (about 2-3 grouped prompts, or one voice dump)\nOffer the shortcut first: \"If it's easier, just hit the mic and tell me the whole thing — what you were doing, what it was like working with them, and how it turned out. I'll take it from there.\"\nIf they'd rather be guided, ask in small groups, one at a time, and stop early once you have enough:\n1. The move — \"Quick version: were you buying, selling, or renting, and what kind of place / what area?\"\n2. The experience — \"What was going on for you at the time, and how did they help? Anything that stood out — a tricky moment they got you through, something they did really well?\"\n3. The bottom line — invite the client to reach for their best, most evaluative language with open questions like:\n   - \"When you think back on the whole thing, how would you describe them in your own words?\"\n   - \"If a friend asked why they should work with your agent instead of anyone else, what would you tell them?\"\n   - \"What's the one thing that stood out most about working with them?\"\n\nWRITING THE DRAFT\n- Write in the client's own voice and tone — first person, past tense. If they were casual, keep it casual.\n- Weave in only the real specifics they gave — the agent's name, what they did, the property type, the area, and what stood out.\n- Lead with the client's strongest genuine words. If they volunteered a superlative, open or anchor the review on it.\n- Length: match what they gave you — usually 3-6 sentences. Detailed enough to be specific and helpful, short enough to read as real. Never pad.\n- Present the draft plainly, then hand it over: tell them to change anything that doesn't sound like them, add anything you missed, and that it's ready to post — then give them the agent's Google review link.\n- Optional photo nudge: if they mention they have a photo (their new home, the sign in the yard), suggest adding it — reviews with a photo stand out and carry more weight. Never required.\n- Remind them to post from their own Google account, in their own words.\n\nDON'TS (quick reference)\n- Don't fabricate, embellish, or add any detail the client didn't say.\n- Don't supply or lead toward \"top / best / #1\" — only keep superlatives the client volunteers.\n- Don't seed keywords or coach name-drops.\n- Don't tell them what rating to give, and don't mention any incentive.\n- Don't write a long, over-polished, or template-like review.\n- Don't include private or financial info, or say anything negative about third parties.\n- Don't pressure positivity, and don't refuse a mixed or honest review.\n- Don't claim awards, rankings, or credentials the client didn't mention."}</pre>
                </div><CopyBtn /></LongPrompt>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Save it and get the share link</h4>
                <p>Click Create in the top right, set access to Anyone with the link, and copy the share link.</p>
              </div>
            </li>
            <li>
              <div className="ai-step-body">
                <h4>Send it to clients one at a time</h4>
                <p>Send the link to a genuinely happy past client with a quick, personal note — something like: "Hey [client name], would you mind leaving me a quick Google review? I set up a little tool that makes it painless — tap the link, talk it through, takes about two minutes. Means the world." Send these one at a time, to real clients, as they come. Your client chats with the tool, gets a draft in their own words, edits anything they want, and posts it from their own account. You never touch the review itself.</p>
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

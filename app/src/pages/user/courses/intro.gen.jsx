/* Generated from ai.html by dev/convert/course.js: the page's markup as it was
   once course.js prepared it. The course player (src/pages/user/course) drives the components. */
import { Fill, Toggle, useHandlers, Lesson, Read, Quiz, Gate, Poll, Choice, PollChoice, Match, MatchRow, Sort, SortItem, Check, Fb, CpState, Jump, Advance, Draft, Task, OutlineBtn, Slot } from '../course/parts.jsx';

export const META = [ { "id": "welcome", "mod": "Start", "title": "Welcome", "split": false, "gates": 0 }, { "id": "what-is-ai", "mod": "Module 1 · AI basics", "title": "What is AI", "split": true, "gates": 2 }, { "id": "data-safety", "mod": "Module 1 · AI basics", "title": "Keep client data safe", "split": true, "gates": 3 }, { "id": "claude", "mod": "Module 2 · The three tools", "title": "Claude", "split": true, "gates": 2 }, { "id": "chatgpt", "mod": "Module 2 · The three tools", "title": "ChatGPT", "split": true, "gates": 2 }, { "id": "manus", "mod": "Module 2 · The three tools", "title": "Manus", "split": true, "gates": 2 }, { "id": "compare", "mod": "Module 3 · Choose the right tool", "title": "Compare all three", "split": true, "gates": 1 }, { "id": "finish", "mod": "Finish", "title": "Introduction complete", "split": false, "gates": 0 } ];
export const LINKS = ["/assets/css/styles.css?v=20261022","/assets/css/topbar.css?v=20260925","/assets/css/course.css?v=20261016d","/assets/css/course-kit.css?v=20261016"];
export const TITLE = "AI Introduction · SkillCloud Academy";
export const DESCRIPTION = "Learn the three AI tools used at SkillCloud: Claude, ChatGPT, and Manus. What each one is, what it does best, and when to use it in real estate work.";
export const BODY = {"className":"","data":{"page":"fundamentals"}};

export function Before() {
  return (
    <>
      <header className="scbar light"><OutlineBtn /><a className="scbar-logo" href="index.html" aria-label="Skill Cloud Academy home"><img src="assets/img/skillcloud-navlogo.png" alt="Skill Cloud" /></a>{' '}<span className="scbar-ctx">AI Introduction</span>{' '}<div className="scbar-right"><a className="scbar-exit" href="index.html">Back to Home</a></div></header>
    </>
  );
}

export function Main() {
  return (
    <main className="c-stage" id="stage" tabIndex="-1">
      <Slot name="intro-lock" as="div" className="intro-lock" id="intro-lock" hidden>
        <div className="intro-lock-box"><span aria-hidden="true">🔒</span><span><b>Trainings and simulations unlock after the Introduction.</b>{" Finish its three short modules and their checkpoints, including how to keep client data safe with AI."}</span></div>
      </Slot>
      <Lesson n={0} as="section" className="lesson" id="welcome" data-mod="Start" data-title="Welcome">
        <h2>Learn the AI tools you will use every day.</h2>
        <p className="lead">Claude, ChatGPT and Manus do a lot of the heavy lifting in real estate operations. This Introduction shows what each one does best, how to brief it, and how to keep client data safe while you use it.</p>
        <div className="block">
          <h3 className="blk-h">By the end, you can</h3>
          <ul className="checks">
            <li>Explain how a language model works, and the one rule that decides the quality of its answers.</li>
            <li>Keep client data safe: what never goes into an AI tool, and how to anonymize before you paste.</li>
            <li>Prompt Claude with R.E.A.C.H., use ChatGPT's tools, and brief Manus with B.R.A.I.N.</li>
            <li>Choose the right tool for each task.</li>
          </ul>
        </div>
        <div className="block">
          <h3 className="blk-h">How it works</h3>
          <ul className="checks">
            <li>Three short modules. Each lesson ends with a quick check.</li>
            <li>Lessons open one by one as you pass each check.</li>
            <li>Your progress saves as you go, on any device.</li>
            <li>Finishing it opens the trainings and simulations your coach assigns you.</li>
          </ul>
        </div>
      </Lesson>
      <Lesson n={1} as="section" className="section-intro lesson split" id="what-is-ai" data-mod="Module 1 · AI basics" data-title="What is AI" data-goals="How a language model works|The one rule that decides output quality">
        <Read gates={2}>
          <h2 className="disp">What Is AI and How Does It Work?</h2>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>How a language model works</li>
            <li>The one rule that decides output quality</li>
          </ul></div>
          <div className="ai-article">
            <p>Artificial intelligence, in the context of the tools you'll use every day, means software that understands language and generates responses. You type something in plain English, the model reads it, and writes back. That is the complete interaction: no code required, no special syntax, no buttons to configure.</p>
            <p>The specific type of AI behind these tools is called a Large Language Model, or LLM. It was trained on an enormous body of text (books, websites, articles, code) and learned to predict what words follow what other words. From that training emerges something that can summarize a contract, draft a client email, debug code, and explain a zoning rule, all in the same conversation.</p>
            <div className="ai-photo"><img src={"https://images.unsplash.com/photo-1772115428479-9045bc0c2a3d?fm=jpg&q=60&w=1400&auto=format&fit=crop"} alt="Close-up of hands typing a prompt on a keyboard" loading="lazy" /></div>
            <div className="llm-diagram-wrap"><div className="llm-diagram-label">How a language model processes your request</div>{' '}<svg className="llm-diagram-svg" viewBox="0 0 620 130" xmlns="http://www.w3.org/2000/svg">
              <rect x="8" y="25" width="148" height="80" rx="12" fill="#eefafe" stroke="#17c3d4" strokeWidth="1.5"></rect>
              <text x="82" y="57" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="13" fontWeight="800" fill="#0a2647">Your Prompt</text>
              <text x="82" y="76" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="11.5" fill="#5b6b7e">Question + context</text>
              <text x="82" y="92" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="11.5" fill="#5b6b7e">+ any details you add</text>
              <path d="M158 65 L196 65" stroke="#c8d6e8" strokeWidth="2" fill="none"></path>
              <polygon points="196,60 208,65 196,70" fill="#c8d6e8"></polygon>
              <rect x="210" y="8" width="200" height="114" rx="16" fill="#0a2647"></rect>
              <circle cx="268" cy="38" r="4.5" fill="#17c3d4" opacity=".7"></circle>
              <circle cx="310" cy="32" r="4.5" fill="#17c3d4" opacity=".9"></circle>
              <circle cx="352" cy="40" r="4.5" fill="#17c3d4" opacity=".5"></circle>
              <circle cx="274" cy="72" r="4.5" fill="#17c3d4" opacity=".8"></circle>
              <circle cx="310" cy="78" r="4.5" fill="#17c3d4"></circle>
              <circle cx="346" cy="70" r="4.5" fill="#17c3d4" opacity=".6"></circle>
              <circle cx="288" cy="55" r="3" fill="rgba(255,255,255,.25)"></circle>
              <circle cx="332" cy="55" r="3" fill="rgba(255,255,255,.25)"></circle>
              <line x1="268" y1="38" x2="310" y2="32" stroke="#17c3d4" strokeWidth="1.2" opacity=".35"></line>
              <line x1="310" y1="32" x2="352" y2="40" stroke="#17c3d4" strokeWidth="1.2" opacity=".35"></line>
              <line x1="268" y1="38" x2="274" y2="72" stroke="#17c3d4" strokeWidth="1.2" opacity=".25"></line>
              <line x1="310" y1="32" x2="310" y2="78" stroke="#17c3d4" strokeWidth="1.2" opacity=".25"></line>
              <line x1="352" y1="40" x2="346" y2="70" stroke="#17c3d4" strokeWidth="1.2" opacity=".25"></line>
              <line x1="274" y1="72" x2="310" y2="78" stroke="#17c3d4" strokeWidth="1.2" opacity=".35"></line>
              <line x1="310" y1="78" x2="346" y2="70" stroke="#17c3d4" strokeWidth="1.2" opacity=".35"></line>
              <line x1="268" y1="38" x2="288" y2="55" stroke="#17c3d4" strokeWidth="1" opacity=".2"></line>
              <line x1="310" y1="32" x2="288" y2="55" stroke="#17c3d4" strokeWidth="1" opacity=".2"></line>
              <line x1="310" y1="78" x2="332" y2="55" stroke="#17c3d4" strokeWidth="1" opacity=".2"></line>
              <text x="310" y="105" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="11.5" fontWeight="700" fill="rgba(255,255,255,.5)">Language Model</text>
              <path d="M412 65 L450 65" stroke="#c8d6e8" strokeWidth="2" fill="none"></path>
              <polygon points="450,60 462,65 450,70" fill="#c8d6e8"></polygon>
              <rect x="464" y="25" width="148" height="80" rx="12" fill="#f4f7fb" stroke="#c8d6e8" strokeWidth="1.5"></rect>
              <text x="538" y="57" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="13" fontWeight="800" fill="#0a2647">Response</text>
              <text x="538" y="76" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="11.5" fill="#5b6b7e">Tailored to your exact</text>
              <text x="538" y="92" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="11.5" fill="#5b6b7e">input, generated fresh</text>
            </svg></div>
            <div className="concept-card cyan">
              <div className="lbl">Key distinction</div>
              <p><strong>Automation follows fixed rules.</strong>{" An auto-reply, a form trigger, a calendar reminder: these do the same thing every time. "}<strong>AI reads your input and generates a response that fits your specific situation, every time.</strong>{" The two tools complement each other; they are not the same thing."}</p>
            </div>
            <h3>The one rule that determines output quality</h3>
            <p>The quality of what you get back depends almost entirely on what you put in. A vague question gets a vague answer. A specific, well-structured prompt with context, a clear goal, and the relevant details gets a response that is actually useful. Every technique in this training comes back to that principle.</p>
            <p>You do not need to master these tools before you start. You learn them by using them. The goal of this module is to give you a clear mental model of what each tool is, where it fits, and how to get results from it on day one.</p>
          </div>
        </Read>
        <Quiz title="What is AI">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Checkpoint</h3>
              <p>Two quick questions on how AI works.</p>
            </div><CpState n={1} ks={[0,1]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={1} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct. A vague question gets a vague answer; a specific prompt gets a useful one."><p className="task-q"><small>Question 1</small>What decides the quality of what an AI tool gives back?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Which tool you pick</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>What you put in: a specific prompt with context, a clear goal and the relevant details</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>How long you wait for the answer</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={1} k={1} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct. Automation follows fixed rules; AI writes a response that fits your situation."><p className="task-q"><small>Question 2</small>An auto reply that sends the same message every time is an example of…</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>AI</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Automation</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>A Large Language Model</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <div className="ai-divider"></div>
      <Lesson n={2} as="section" className="section-intro lesson split" id="data-safety" data-mod="Module 1 · AI basics" data-title="Keep client data safe" data-goals="What never goes into an AI tool|Anonymize before you paste|What to do if something slips">
        <Read gates={3}>
          <h2 className="disp">Keep Client Data Safe With AI</h2>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>What never goes into an AI tool</li>
            <li>Anonymize before you paste</li>
            <li>What to do if something slips</li>
          </ul></div>
          <div className="ai-article">
            <p>Everything you type into ChatGPT, Claude, Manus or any other AI tool is sent to that company's servers. Depending on the account and its settings, it can be stored, reviewed by people, or used to train future models. Once you send it, you cannot take it back.</p>
            <p>Treat every prompt like an email to an outside company. Our clients trust us with their contacts, their deals and their money, and that trust is part of the job.</p>
            <div className="concept-card ds-never">
              <div className="lbl">Never put into an AI tool</div>
              <ul>
                <li><strong>Passwords, API keys, access codes</strong>{" and two-factor codes, for any system."}</li>
                <li><strong>Bank and card numbers, Social Security numbers, IDs</strong>{" and tax information."}</li>
                <li><strong>A client's database</strong>{": CRM exports, lead or contact lists, spreadsheets of people. Only with the client's "}<strong>written authorization</strong>{" and a tool the company has approved."}</li>
                <li><strong>Signed contracts, offers, closing statements</strong>{" and negotiation strategy, unless the client authorized it."}</li>
                <li><strong>Medical, legal or financial details</strong>{" about a person."}</li>
                <li><strong>Confidential company information</strong>: pricing, payroll, internal reports, credentials.</li>
              </ul>
            </div>
            <h3>Before you paste anything, ask yourself</h3>
            <ul className="ds-ask">
              <li>Does this include a person's name, phone, email, address or account?</li>
              <li>Would the client be surprised to see it in an AI tool?</li>
              <li>Do I have the client's written authorization for this data?</li>
              <li>Am I using the company-approved account, not a personal free one?</li>
            </ul>
            <p>If any answer worries you, stop and ask your coach before you send it.</p>
            <h3>How to work safely</h3>
            <ul className="ds-ask">
              <li><strong>Anonymize.</strong>{" Replace names and details with placeholders: "}<em>[Client A]</em>{", "}<em>[property address]</em>{", "}<em>[closing date]</em>.</li>
              <li><strong>Share only what the task needs.</strong>{" To write a follow-up email, the AI needs the situation, not the client's file."}</li>
              <li><strong>Summarize instead of uploading.</strong>{" Describe the data in totals and patterns rather than pasting the rows."}</li>
              <li><strong>Use approved business accounts</strong>{" with data training turned off. Never use a personal account for client work."}</li>
              <li><strong>Check the output</strong>{" before it reaches a client: AI can invent facts."}</li>
            </ul>
            <div className="concept-card cyan">
              <div className="lbl">Example</div>
              <p><strong>Instead of</strong>{" pasting a CRM export with 2,000 leads, write: "}<em>"I have 2,000 leads from the last 90 days. 40% came from Zillow, 25% from open houses, and 60% haven't been contacted in two weeks. Draft a follow-up plan by source."</em>{" You get the same help without exposing a single client."}</p>
            </div>
            <h3>If something slips</h3>
            <p>Tell your coach or supervisor right away, delete the conversation, and note what was shared so the company can act. A mistake reported quickly can be contained; a hidden one cannot.</p>
          </div>
        </Read>
        <Quiz title="Keep client data safe">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Checkpoint</h3>
              <p>Three questions on protecting client data.</p>
            </div><CpState n={2} ks={[0,1,2]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={2} k={0} as="div" className="task gate" data-type="choice" data-answer="c" data-ok="Correct. A client's database only goes into an AI tool with their written authorization and a company-approved account; until then, work with totals and patterns."><p className="task-q"><small>Question 1</small>An agent asks you to analyze a client's full CRM export, 2,000 leads with names, phones and emails, in ChatGPT. What do you do?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Upload it: the agent asked for it.</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Upload it from your personal account so it stays separate from work.</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Get the client's written authorization and use the company-approved account; until then, work with anonymized totals.</Choice>{' '}<Choice as="button" className="choice" data-choice="d"><span className="key">D</span>Upload half of it to keep the risk low.</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={2} k={1} as="div" answers={["Never","Anonymize first","OK to use","Only with written authorization","Only with written authorization"]} className="task gate" data-type="match" data-ok="Correct. Generic content is fine, personal details get anonymized first, client files need written authorization, and credentials never go in.">
                <p className="task-q"><small>Question 2</small>What can go into an AI tool? Choose for each one.</p>
                <Match as="div" className="match" data-options="OK to use|Anonymize first|Only with written authorization|Never">
                  <MatchRow r={0} as="div" className="match-row" data-answer="Never"><span>Your password or an API key</span></MatchRow>
                  <MatchRow r={1} as="div" className="match-row" data-answer="Anonymize first"><span>A lead's name, phone and email, to draft a follow-up</span></MatchRow>
                  <MatchRow r={2} as="div" className="match-row" data-answer="OK to use"><span>A generic email template with no client details</span></MatchRow>
                  <MatchRow r={3} as="div" className="match-row" data-answer="Only with written authorization"><span>A client's signed purchase contract</span></MatchRow>
                  <MatchRow r={4} as="div" className="match-row" data-answer="Only with written authorization"><span>A client's full contact database</span></MatchRow>
                </Match>
                <div className="c-actions"><Check as="button" className="c-btn ghost" data-check="">Check answers</Check></div>
                <Fb as="p" className="fb" aria-live="polite"></Fb>
              </Gate>
              <Gate n={2} k={2} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct. Report it right away and delete the conversation; a mistake reported quickly can be contained."><p className="task-q"><small>Question 3</small>You realize you pasted a client's bank details into Claude by mistake. What now?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Delete the chat and say nothing.</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Tell your coach right away, delete the conversation and note what was shared.</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Ask Claude to forget it.</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <div className="ai-divider"></div>
      <Lesson n={3} as="section" className="ai-module lesson split" id="claude" data-mod="Module 2 · The three tools" data-title="Claude" data-goals="What Claude does best and its tools|Prompt with R.E.A.C.H. and know its limits">
        <Read gates={2}>
          <div className="mod-header claude">
            <div className="mod-header-inner"><span className="mod-mark" role="img" aria-label="Claude"><svg viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M16.4 13h7.6M15.94 14.7l6.59 3.8M14.7 15.94l3.8 6.59M13 16.4V24M11.3 15.94l-3.8 6.59M10.06 14.7l-6.59 3.8M9.6 13H2M10.06 11.3 3.47 7.5M11.3 10.06 7.5 3.47M13 9.6V2M14.7 10.06l3.8-6.59M15.94 11.3l6.59-3.8"></path>
            </svg></span>{' '}<div className="mod-badge claude">Anthropic · Constitutional AI</div><h2 className="mod-title disp">Claude</h2><p className="mod-by">Made by Anthropic — founded 2021, San Francisco</p><p className="mod-tagline">A writing and thinking partner built for nuance, long documents, and following complex instructions. The primary AI tool for SkillCloud work.</p></div>
          </div>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>What Claude does best and its tools</li>
            <li>Prompt with R.E.A.C.H. and know its limits</li>
          </ul></div>
          <div className="ai-article">
            <h3>What it is</h3>
            <p>Claude was built by Anthropic, a company founded in 2021 by researchers who left OpenAI with a specific focus: making AI that is genuinely safe and useful rather than simply impressive. Their approach, called Constitutional AI, means Claude was trained with a clear set of principles: not just to be helpful, but to be honest about what it does not know and to avoid harm.</p>
            <p>In practice, this means Claude is excellent at following complex, multi-part instructions without drifting from your request. It handles very long documents without losing track of earlier details. Its writing tends to feel more natural and less templated than other models. And it is careful: if it is uncertain about something, it says so rather than inventing a confident-sounding answer.</p>
            <div className="llm-diagram-wrap" style={{ "background": "linear-gradient(135deg,#7c2d12,#a83a10)", "borderColor": "#c2410c" }}><svg viewBox="0 0 620 100" xmlns="http://www.w3.org/2000/svg" style={{ "width": "100%", "display": "block" }}>
              <rect x="20" y="15" width="176" height="70" rx="12" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.26)" strokeWidth="1.2"></rect>
              <text x="108" y="46" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="18" fontWeight="900" fill="#FFEDD5">H</text>
              <text x="108" y="66" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="12" fontWeight="700" fill="rgba(255,255,255,.75)">Helpful</text>
              <rect x="222" y="15" width="176" height="70" rx="12" fill="rgba(255,255,255,.13)" stroke="rgba(255,255,255,.32)" strokeWidth="1.2"></rect>
              <text x="310" y="46" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="18" fontWeight="900" fill="#FFEDD5">H</text>
              <text x="310" y="66" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="12" fontWeight="700" fill="rgba(255,255,255,.75)">Honest</text>
              <rect x="424" y="15" width="176" height="70" rx="12" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.26)" strokeWidth="1.2"></rect>
              <text x="512" y="46" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="18" fontWeight="900" fill="#FFEDD5">H</text>
              <text x="512" y="66" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="12" fontWeight="700" fill="rgba(255,255,255,.75)">Harmless</text>
            </svg></div>
            <h3>What Claude does best</h3>
            <div className="feat-grid">
              <div className="feat-item">
                <div className="feat-icon cy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                  <polyline points="10 9 9 9 8 9"></polyline>
                </svg></div>
                <h4>Long document analysis</h4>
                <p>Upload a full contract, listing agreement, or CRM export. Claude reads the whole thing and finds what you ask for.</p>
              </div>
              <div className="feat-item">
                <div className="feat-icon cy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9"></path>
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                </svg></div>
                <h4>Nuanced writing</h4>
                <p>Emails, listing descriptions, SOPs, client scripts: Claude writes in a natural voice that does not sound like a template.</p>
              </div>
              <div className="feat-item">
                <div className="feat-icon cy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg></div>
                <h4>Complex instructions</h4>
                <p>Give Claude a 10-step brief and it follows all 10 steps without losing track halfway through.</p>
              </div>
              <div className="feat-item">
                <div className="feat-icon cy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                </svg></div>
                <h4>Honest uncertainty</h4>
                <p>When Claude doesn't know something or can't verify a fact, it says so, rather than inventing a plausible-sounding answer.</p>
              </div>
              <div className="feat-item">
                <div className="feat-icon cy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="3" y1="9" x2="21" y2="9"></line>
                  <line x1="9" y1="21" x2="9" y2="9"></line>
                </svg></div>
                <h4>Structured output</h4>
                <p>Tables, checklists, bulleted lists, formatted reports: Claude produces clean structure you can copy directly into a doc.</p>
              </div>
              <div className="feat-item">
                <div className="feat-icon cy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg></div>
                <h4>200K token context</h4>
                <p>Claude holds roughly 150,000 words in a single conversation, enough for a full client file, multiple documents, and your instructions.</p>
              </div>
            </div>
            <div className="ai-photo"><img src={"https://images.unsplash.com/photo-1758873268745-dd2cf0d677b5?fm=jpg&q=60&w=1400&auto=format&fit=crop"} alt="A team reviewing documents together around a computer in an office" loading="lazy" /></div>
            <h3>Claude's tools beyond the chat window</h3>
            <p>Claude.ai is the chat window most people picture, but that is one surface of a larger product. Anthropic ships several tools built on the same underlying model, each suited to a different kind of work.</p>
            <div className="product-list">
              <div className="product-row">
                <div className="product-icon cy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                </svg></div>
                <div className="product-body">
                  <h4>{"Projects "}<span className="product-tag cy">Organize by client or task</span></h4>
                  <p>A Project keeps one client, campaign, or workflow together in its own space: custom instructions, uploaded reference files, and a running history that Claude can pull from automatically. Set the context once inside the Project, and every new conversation started there already has it loaded, instead of you re-explaining the same background every time.</p>
                </div>
              </div>
              <div className="product-row">
                <div className="product-icon cy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2"></rect>
                  <line x1="3" y1="9" x2="21" y2="9"></line>
                  <line x1="9" y1="21" x2="9" y2="9"></line>
                </svg></div>
                <div className="product-body">
                  <h4>{"Artifacts "}<span className="product-tag cy">Live preview canvas</span></h4>
                  <p>When Claude produces something meant to be viewed rather than read (a webpage, a diagram, a working prototype, a formatted document) it opens in a separate live preview pane called an Artifact. You keep iterating on it inside the same conversation and can share the finished result as a link.</p>
                </div>
              </div>
              <div className="product-row">
                <div className="product-icon cy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                  <polyline points="2 17 12 22 22 17"></polyline>
                  <polyline points="2 12 12 17 22 12"></polyline>
                </svg></div>
                <div className="product-body">
                  <h4>{"Skills "}<span className="product-tag cy">Reusable playbooks</span></h4>
                  <p>A Skill is a packaged, reusable set of instructions that teaches Claude exactly how your team wants a specific task done: the steps to follow, the format to use, the checks to run before calling it finished. Once a Skill exists, anyone on the team gets the same quality result by invoking it, instead of everyone writing their own prompt from scratch.</p>
                </div>
              </div>
              <div className="product-row">
                <div className="product-icon cy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="10" rx="2"></rect>
                  <circle cx="8.5" cy="16" r="1"></circle>
                  <circle cx="15.5" cy="16" r="1"></circle>
                  <path d="M12 11V7a4 4 0 0 1 8 0"></path>
                </svg></div>
                <div className="product-body">
                  <h4>{"Cowork "}<span className="product-tag cy">Autonomous execution</span></h4>
                  <p>Cowork is Claude working as an autonomous operator instead of a chat partner. Hand it a folder of reference files and a task, and it works through a defined workflow end to end: reading files, producing drafts, checking its own output against a checklist, before handing back a finished deliverable. It is built for repeatable, multi-step business workflows, like the campaign engines referenced elsewhere in this training.</p>
                </div>
              </div>
              <div className="product-row">
                <div className="product-icon cy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="4 17 10 11 4 5"></polyline>
                  <line x1="12" y1="19" x2="20" y2="19"></line>
                </svg></div>
                <div className="product-body">
                  <h4>{"Claude Code "}<span className="product-tag cy">Engineering agent</span></h4>
                  <p>Claude Code is Claude running inside a command line or code editor as an engineering agent. It reads a codebase, writes and edits files directly, runs commands, and can manage version control, all inside your own development environment. This is the kind of tool used to build and maintain a site like this one.</p>
                </div>
              </div>
            </div>
            <h3>Real estate use cases</h3>
            <div className="use-grid">
              <div className="use-item"><span className="use-tag cl">Marketing</span><p>Listing descriptions, email campaigns, social captions, ad copy</p></div>
              <div className="use-item"><span className="use-tag cl">Client Comms</span><p>Personalized emails, follow-up scripts, objection-handling templates</p></div>
              <div className="use-item"><span className="use-tag cl">Documents</span><p>Contract summaries, disclosure summaries, inspection report highlights</p></div>
              <div className="use-item"><span className="use-tag cl">Operations</span><p>SOPs, checklists, onboarding docs, training materials</p></div>
              <div className="use-item"><span className="use-tag cl">Analysis</span><p>CRM export review, market summary from agent notes, lead scoring</p></div>
              <div className="use-item"><span className="use-tag cl">Research</span><p>Explain industry concepts, summarize regulations, compare options</p></div>
            </div>
            <h3>When to use Claude, and when not to</h3>
            <div className="when-grid">
              <div className="when-card yes">
                <h4>Use Claude for</h4>
                <ul className="when-list yes">
                  <li>Writing anything that needs to sound human</li>
                  <li>Reading and summarizing long documents</li>
                  <li>Following complex, multi-step instructions</li>
                  <li>Drafting client-facing emails and scripts</li>
                  <li>Creating SOPs and training materials</li>
                  <li>Tasks where tone and nuance matter</li>
                </ul>
              </div>
              <div className="when-card no">
                <h4>Claude cannot</h4>
                <ul className="when-list no">
                  <li>Access the internet or live market data</li>
                  <li>Send emails or take actions outside the chat</li>
                  <li>Verify legal requirements. Always cross-check</li>
                  <li>Give licensed real estate, legal, or financial advice</li>
                  <li>Remember previous conversations (unless Projects)</li>
                  <li>Guarantee factual accuracy. Verify critical details</li>
                </ul>
              </div>
            </div>
            <div className="concept-card navy">
              <div className="lbl">Important</div>
              <p><strong>Claude is not a licensed professional.</strong>{" It is not a real estate agent, attorney, or accountant. Any output that touches legal, financial, or compliance topics must be reviewed by a qualified person before you use it with a client or in an official document."}</p>
            </div>
            <h3>Prompting Claude with the R.E.A.C.H. Framework</h3>
            <p>Claude responds to what you give it. The single biggest improvement you can make to any prompt is adding more context. Use R.E.A.C.H. as a checklist before you send.</p>
            <div className="reach-wrap">
              <div className="reach-head">
                <h3>Prompt with R.E.A.C.H.</h3>
                <p>A repeatable structure for every prompt you write. It works whether you're drafting an email or building a checklist.</p>
              </div>
              <div className="reach-row">
                <div className="reach-item">
                  <div className="reach-badge a">R</div>
                  <h4>Role</h4>
                  <p>What role you're in and what task you're doing.</p>
                </div>
                <div className="reach-item">
                  <div className="reach-badge b">E</div>
                  <h4>End goal</h4>
                  <p>What you're actually trying to accomplish.</p>
                </div>
                <div className="reach-item">
                  <div className="reach-badge a">A</div>
                  <h4>Audience</h4>
                  <p>Who will read or use the output.</p>
                </div>
                <div className="reach-item">
                  <div className="reach-badge b">C</div>
                  <h4>Context</h4>
                  <p>Key details, numbers, or constraints.</p>
                </div>
                <div className="reach-item">
                  <div className="reach-badge a">H</div>
                  <h4>How</h4>
                  <p>Tone, length, and format you need back.</p>
                </div>
              </div>
            </div>
            <h3>Understanding the context window</h3>
            <p>Every Claude conversation has a token limit: a ceiling on how much text it can hold at once. Tokens are roughly three-quarters of a word. The context window includes your messages, Claude's responses, and anything you paste in.</p>
            <div className="ai-token-window">
              <div className="ai-token-win-label">Context window example usage</div>
              <div className="ai-token-bar">
                <div className="ai-token-seg s1">Your prompt</div>
                <div className="ai-token-seg s2">Response</div>
                <div className="ai-token-seg s3">History</div>
                <div className="ai-token-seg s4">Still available</div>
              </div>
              <div className="ai-token-legend">
                <div className="ai-tleg"><div className="ai-tleg-swatch" style={{ "background": "rgba(249,115,22,.28)" }}></div>Your prompt (30%)</div>
                <div className="ai-tleg"><div className="ai-tleg-swatch" style={{ "background": "rgba(249,115,22,.6)" }}></div>Claude's response (22%)</div>
                <div className="ai-tleg"><div className="ai-tleg-swatch" style={{ "background": "rgba(249,115,22,.14)" }}></div>Conversation history (14%)</div>
                <div className="ai-tleg"><div className="ai-tleg-swatch" style={{ "background": "#eef2f7" }}></div>Still available (34%)</div>
              </div>
            </div>
            <ul className="ai-tips">
              <li>Paste only the relevant section of a document, not the entire file</li>
              <li>Focus on one task per conversation. Do not mix unrelated requests</li>
              <li>Start a fresh chat when switching to a completely different topic</li>
              <li>Keep your prompts specific. More detail does not always mean more words</li>
            </ul>
          </div>
        </Read>
        <Quiz title="Claude">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Checkpoint</h3>
              <p>Prompting Claude and its limits.</p>
            </div><CpState n={3} ks={[0,1]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={3} k={0} as="div" answers={["Role","End goal","Audience","Context","How"]} className="task gate" data-type="match" data-ok="Correct. Run through R.E.A.C.H. before you send a prompt.">
                <p className="task-q"><small>Match it</small>What does each letter of R.E.A.C.H. stand for?</p>
                <Match as="div" className="match" data-options="Role|End goal|Audience|Context|How">
                  <MatchRow r={0} as="div" className="match-row" data-answer="Role"><span><b>R</b></span></MatchRow>
                  <MatchRow r={1} as="div" className="match-row" data-answer="End goal"><span><b>E</b></span></MatchRow>
                  <MatchRow r={2} as="div" className="match-row" data-answer="Audience"><span><b>A</b></span></MatchRow>
                  <MatchRow r={3} as="div" className="match-row" data-answer="Context"><span><b>C</b></span></MatchRow>
                  <MatchRow r={4} as="div" className="match-row" data-answer="How"><span><b>H</b></span></MatchRow>
                </Match>
                <div className="c-actions"><Check as="button" className="c-btn ghost" data-check="">Check answers</Check></div>
                <Fb as="p" className="fb" aria-live="polite"></Fb>
              </Gate>
              <Gate n={3} k={1} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct. Claude cannot access the internet or live market data."><p className="task-q"><small>Question 2</small>Which of these can Claude not do?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Summarize a long contract</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Look up today’s mortgage rates</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Draft a client email in a natural voice</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <div className="ai-divider"></div>
      <Lesson n={4} as="section" className="ai-module lesson split" id="chatgpt" data-mod="Module 2 · The three tools" data-title="ChatGPT" data-goals="When ChatGPT beats Claude|Custom GPTs and its other tools">
        <Read gates={2}>
          <div className="mod-header chatgpt">
            <div className="mod-header-inner"><span className="mod-mark" role="img" aria-label="ChatGPT"><svg viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round">
              <path d="M13 2.5 22.09 7.75V18.25L13 23.5 3.91 18.25V7.75Z"></path>
              <circle cx="13" cy="13" r="2.6" fill="currentColor" stroke="none"></circle>
            </svg></span>{' '}<div className="mod-badge chatgpt">OpenAI · GPT Architecture</div><h2 className="mod-title disp">ChatGPT</h2><p className="mod-by">Made by OpenAI — founded 2015, launched publicly November 2022</p><p className="mod-tagline">The most widely-used AI assistant in the world, with web browsing, image generation, and a massive ecosystem of integrations built on top of it.</p></div>
          </div>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>When ChatGPT beats Claude</li>
            <li>Custom GPTs and its other tools</li>
          </ul></div>
          <div className="ai-article">
            <h3>What it is</h3>
            <p>ChatGPT is built on OpenAI's GPT (Generative Pre-trained Transformer) models. When it launched in November 2022, it became the fastest-growing consumer application in history, reaching 100 million users in two months. That reach matters: because so many people use it, an enormous ecosystem of tools, integrations, and custom-built assistants has been built on top of it.</p>
            <p>The biggest practical difference from Claude is internet access. ChatGPT can search the web in real time, which means it can look up current mortgage rates, today's local market stats, a recent news article, or a competitor's current pricing: things Claude cannot do from training data alone.</p>
            <div className="llm-diagram-wrap" style={{ "background": "linear-gradient(135deg,#0a2e22,#0f4535)", "borderColor": "#1a5c40" }}><svg viewBox="0 0 620 100" xmlns="http://www.w3.org/2000/svg" style={{ "width": "100%", "display": "block" }}>
              <rect x="20" y="15" width="130" height="70" rx="12" fill="rgba(16,163,127,.08)" stroke="rgba(16,163,127,.3)" strokeWidth="1.2"></rect>
              <text x="85" y="53" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="12" fontWeight="800" fill="#4ade80">Web</text>
              <text x="85" y="70" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="12" fontWeight="800" fill="#4ade80">Browsing</text>
              <rect x="175" y="15" width="130" height="70" rx="12" fill="rgba(16,163,127,.12)" stroke="rgba(16,163,127,.35)" strokeWidth="1.2"></rect>
              <text x="240" y="53" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="12" fontWeight="800" fill="#4ade80">Image</text>
              <text x="240" y="70" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="12" fontWeight="800" fill="#4ade80">Generation</text>
              <rect x="330" y="15" width="130" height="70" rx="12" fill="rgba(16,163,127,.08)" stroke="rgba(16,163,127,.25)" strokeWidth="1.2"></rect>
              <text x="395" y="53" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="12" fontWeight="800" fill="#4ade80">Deep</text>
              <text x="395" y="70" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="12" fontWeight="800" fill="#4ade80">Research</text>
              <rect x="485" y="15" width="115" height="70" rx="12" fill="rgba(16,163,127,.06)" stroke="rgba(16,163,127,.2)" strokeWidth="1.2"></rect>
              <text x="542" y="53" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="12" fontWeight="800" fill="#4ade80">Custom</text>
              <text x="542" y="70" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="12" fontWeight="800" fill="#4ade80">GPTs</text>
            </svg></div>
            <h3>What ChatGPT does best</h3>
            <div className="feat-grid">
              <div className="feat-item">
                <div className="feat-icon gr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="2" y1="12" x2="22" y2="12"></line>
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                </svg></div>
                <h4>{"Web browsing & live data"}</h4>
                <p>Search the internet in real time: current rates, recent news, competitor listings, today's market data.</p>
              </div>
              <div className="feat-item">
                <div className="feat-icon gr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2"></rect>
                  <circle cx="8.5" cy="8.5" r="1.5"></circle>
                  <polyline points="21 15 16 10 5 21"></polyline>
                </svg></div>
                <h4>Image generation (DALL-E)</h4>
                <p>Create property lifestyle images, social media graphics, banner art, and visual mockups from text descriptions.</p>
              </div>
              <div className="feat-item">
                <div className="feat-icon gr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 21l-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0z"></path>
                </svg></div>
                <h4>Deep Research</h4>
                <p>Multi-step web research with cited sources: competitive analysis, neighborhood reports, vendor comparisons.</p>
              </div>
              <div className="feat-item">
                <div className="feat-icon gr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                  <path d="M2 17l10 5 10-5"></path>
                  <path d="M2 12l10 5 10-5"></path>
                </svg></div>
                <h4>Huge ecosystem</h4>
                <p>Thousands of integrations: ChatGPT Ads, Zapier, Make, HubSpot, and hundreds of custom GPTs for specific workflows.</p>
              </div>
              <div className="feat-item">
                <div className="feat-icon gr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                </svg></div>
                <h4>Advanced reasoning (o3)</h4>
                <p>The o3 model uses extended thinking for complex analysis, multi-step math, and nuanced decision-making.</p>
              </div>
              <div className="feat-item">
                <div className="feat-icon gr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                  <line x1="8" y1="21" x2="16" y2="21"></line>
                  <line x1="12" y1="17" x2="12" y2="21"></line>
                </svg></div>
                <h4>Data analysis</h4>
                <p>Upload a spreadsheet and ask questions. ChatGPT runs the numbers, builds charts, and explains what it found.</p>
              </div>
            </div>
            <div className="ai-photo"><img src={"https://images.unsplash.com/photo-1762330465857-07e4c81c0dfa?fm=jpg&q=60&w=1400&auto=format&fit=crop"} alt="A person typing on a smartphone with an AI chatbot conversation on screen" loading="lazy" /></div>
            <h3>ChatGPT's tools beyond the chat window</h3>
            <p>chat.openai.com is the interface most people picture, but OpenAI ships several tools built on the same models, each suited to a different kind of work.</p>
            <div className="product-list">
              <div className="product-row">
                <div className="product-icon gr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 21v-7a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v7"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg></div>
                <div className="product-body">
                  <h4>{"Custom GPTs "}<span className="product-tag gr">Saved configurations</span></h4>
                  <p>A Custom GPT is a saved configuration of ChatGPT: fixed instructions, a specific tone, and optional reference files, packaged behind a single name so a team can reuse it without rebuilding the prompt from scratch every time.</p>
                </div>
              </div>
              <div className="product-row">
                <div className="product-icon gr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="4 17 10 11 4 5"></polyline>
                  <line x1="12" y1="19" x2="20" y2="19"></line>
                </svg></div>
                <div className="product-body">
                  <h4>{"Codex "}<span className="product-tag gr">Engineering agent</span></h4>
                  <p>Codex is OpenAI's coding agent: an autonomous engineer that reads a codebase, writes and edits code, runs tests, and opens changes for review, either from the command line or from inside ChatGPT. It fills the same role for OpenAI's ecosystem that Claude Code fills for Anthropic's.</p>
                </div>
              </div>
              <div className="product-row">
                <div className="product-icon gr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2"></rect>
                  <line x1="12" y1="3" x2="12" y2="21"></line>
                </svg></div>
                <div className="product-body">
                  <h4>{"Canvas "}<span className="product-tag gr">Side-by-side editing</span></h4>
                  <p>Canvas opens a separate editing pane next to the conversation for long documents or code. Instead of regenerating the whole reply to fix one paragraph, you edit directly inside Canvas and ask ChatGPT to revise only the part you highlight.</p>
                </div>
              </div>
              <div className="product-row">
                <div className="product-icon gr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="4" width="20" height="16" rx="2"></rect>
                  <path d="M2 8h20"></path>
                  <circle cx="6" cy="6" r=".6" fill="currentColor" stroke="none"></circle>
                </svg></div>
                <div className="product-body">
                  <h4>{"Agent Mode "}<span className="product-tag gr">Operates a browser</span></h4>
                  <p>Agent Mode lets ChatGPT operate a web browser on its own: clicking, filling forms, and navigating multi-step tasks online, while you watch and can step in at any point. It is OpenAI's answer to tasks that need actual clicks on a real website, not just a written answer.</p>
                </div>
              </div>
            </div>
            <h3>Standout features for real estate work</h3>
            <div className="concept-card cyan">
              <div className="lbl">Web Browsing</div>
              <p>{"When you need "}<strong>current information</strong>, such as today's mortgage rates, a recent news article about a market, a competitor's current pricing, or live MLS context, ChatGPT is the right tool. Claude does not have internet access; ChatGPT does.</p>
            </div>
            <div className="concept-card cyan">
              <div className="lbl">DALL-E Image Generation</div>
              <p>{"Generate "}<strong>property lifestyle visuals, social graphics, and banner images</strong>{" from a text description. Describe the scene (a modern open-plan kitchen, a family in a new home, a neighborhood aerial) and get a production-quality image. Available on Plus and Pro plans."}</p>
            </div>
            <div className="concept-card cyan">
              <div className="lbl">Deep Research</div>
              <p>{"Give ChatGPT a research question and it spends 5-15 minutes reading dozens of web sources, then delivers a "}<strong>structured report with citations</strong>. Best for competitive market analysis, neighborhood deep-dives, vendor comparisons, and any research that normally takes hours.</p>
            </div>
            <div className="concept-card navy">
              <div className="lbl">ChatGPT Ads</div>
              <p>{"OpenAI runs an advertising platform at "}<strong>ads.openai.com</strong>{" that places ads alongside live ChatGPT conversations. Targeting uses context hints, plain-language descriptions of the person and moment, instead of keywords. This is covered in full in the AI Lab guide."}</p>
            </div>
            <h3>Real estate use cases</h3>
            <div className="use-grid">
              <div className="use-item"><span className="use-tag cg">Research</span><p>Current market stats, neighborhood reports, interest rate summaries</p></div>
              <div className="use-item"><span className="use-tag cg">Visuals</span><p>Property lifestyle images, social graphics, ad creative with DALL-E</p></div>
              <div className="use-item"><span className="use-tag cg">Ads</span><p>ChatGPT Ads campaigns, context hints, ad copy via the AI Lab guides</p></div>
              <div className="use-item"><span className="use-tag cg">Analysis</span><p>Upload CSV data, get instant charts and pattern summaries</p></div>
              <div className="use-item"><span className="use-tag cg">Custom GPTs</span><p>Build a specialized GPT for one workflow and reuse it with a team</p></div>
              <div className="use-item"><span className="use-tag cg">Deep dives</span><p>Competitive audits, vendor research, multi-source summaries with citations</p></div>
            </div>
            <h3>When to use ChatGPT, and when not to</h3>
            <div className="when-grid">
              <div className="when-card yes">
                <h4>Use ChatGPT for</h4>
                <ul className="when-list yes">
                  <li>Anything that requires current, real-time information</li>
                  <li>Generating images for social media or ads</li>
                  <li>Multi-source research reports with citations</li>
                  <li>Uploading spreadsheets for data analysis</li>
                  <li>Building a custom GPT for a repeated workflow</li>
                  <li>ChatGPT Ads campaigns and context hints</li>
                </ul>
              </div>
              <div className="when-card no">
                <h4>Where Claude is stronger</h4>
                <ul className="when-list no">
                  <li>Very long documents (200K vs 128K token window)</li>
                  <li>Tasks requiring strict instruction-following</li>
                  <li>Writing that needs to sound more natural</li>
                  <li>Precise legal or contract document analysis</li>
                  <li>When you need Claude-specific features like Projects</li>
                </ul>
              </div>
            </div>
          </div>
        </Read>
        <Quiz title="ChatGPT">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Checkpoint</h3>
              <p>When ChatGPT is the right choice.</p>
            </div><CpState n={4} ks={[0,1]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={4} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct. ChatGPT searches the web in real time and generates images."><p className="task-q"><small>Question 1</small>You need current local market numbers and a graphic for social media. Which tool fits?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Claude</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>ChatGPT</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Manus</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={4} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Correct. A team can reuse it without rebuilding the prompt every time."><p className="task-q"><small>Question 2</small>What is a Custom GPT?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>A saved configuration with fixed instructions, a tone and optional reference files</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>A paid ChatGPT plan</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>A browser extension for ChatGPT</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <div className="ai-divider"></div>
      <Lesson n={5} as="section" className="ai-module lesson split" id="manus" data-mod="Module 2 · The three tools" data-title="Manus" data-goals="When an agent is the right tool|Brief with B.R.A.I.N. and check with three QA gates">
        <Read gates={2}>
          <div className="mod-header manus">
            <div className="mod-header-inner"><span className="mod-mark" role="img" aria-label="Manus"><svg viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 21V7l9 9 9-9v14"></path>
            </svg></span>{' '}<div className="mod-badge manus">Autonomous Agent · Action Layer</div><h2 className="mod-title disp">Manus</h2><p className="mod-by">Built for executing multi-step tasks across systems, files, and integrations</p><p className="mod-tagline">Not a chatbot. An agent. Manus takes a goal, plans the steps, uses a browser and real integrations, and produces a deliverable autonomously.</p></div>
          </div>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>When an agent is the right tool</li>
            <li>Brief with B.R.A.I.N. and check with three QA gates</li>
          </ul></div>
          <div className="ai-article">
            <h3>What it is</h3>
            <p>Claude and ChatGPT answer your questions. Manus completes your tasks. The distinction matters: Manus operates inside a virtual computer, can use a web browser, read and write files, connect to your actual tools (Gmail, Google Drive, HubSpot, Canva, Meta Ads), and deliver a finished output like a spreadsheet, report, slide deck, or SOP document.</p>
            <p>{"For VOOV VAs, this is the tool for work that crosses multiple systems and has more than three steps. Instead of doing each step yourself and pasting results between tools, you describe the goal to Manus and it coordinates the steps. The critical operating principle: "}<strong>Manus can do the work, but the VA is responsible for the judgment.</strong>{" The tool collects, organizes, drafts, and automates. The VA verifies facts, brand fit, client permission, compliance, and final readiness."}</p>
            <div className="llm-diagram-wrap" style={{ "background": "linear-gradient(135deg,#0f0c2e,#1c1a5e)", "borderColor": "#2a2860" }}><svg viewBox="0 0 620 110" xmlns="http://www.w3.org/2000/svg" style={{ "width": "100%", "display": "block" }}>
              <rect x="220" y="25" width="180" height="60" rx="14" fill="rgba(74,108,247,.15)" stroke="rgba(74,108,247,.4)" strokeWidth="1.5"></rect>
              <text x="310" y="55" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="14" fontWeight="800" fill="#a5b4fc">Manus Agent</text>
              <text x="310" y="73" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="11" fill="rgba(165,180,252,.6)">Plans · Executes · Delivers</text>
              <text x="15" y="28" fontFamily="Helvetica Neue, Arial" fontSize="11" fontWeight="700" fill="rgba(165,180,252,.5)">INPUTS</text>
              <rect x="10" y="35" width="88" height="22" rx="8" fill="rgba(74,108,247,.08)" stroke="rgba(74,108,247,.2)" strokeWidth="1"></rect>
              <text x="54" y="51" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="11" fill="#a5b4fc">Your Goal</text>
              <rect x="10" y="63" width="88" height="22" rx="8" fill="rgba(74,108,247,.08)" stroke="rgba(74,108,247,.2)" strokeWidth="1"></rect>
              <text x="54" y="79" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="11" fill="#a5b4fc">Files / Data</text>
              <path d="M100 46 L218 46" stroke="rgba(74,108,247,.3)" strokeWidth="1.5" fill="none" strokeDasharray="4 3"></path>
              <path d="M100 74 L218 63" stroke="rgba(74,108,247,.3)" strokeWidth="1.5" fill="none" strokeDasharray="4 3"></path>
              <text x="524" y="28" fontFamily="Helvetica Neue, Arial" fontSize="11" fontWeight="700" fill="rgba(165,180,252,.5)">OUTPUTS</text>
              <rect x="522" y="35" width="88" height="22" rx="8" fill="rgba(74,108,247,.08)" stroke="rgba(74,108,247,.2)" strokeWidth="1"></rect>
              <text x="566" y="51" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="11" fill="#a5b4fc">Report / Doc</text>
              <rect x="522" y="63" width="88" height="22" rx="8" fill="rgba(74,108,247,.08)" stroke="rgba(74,108,247,.2)" strokeWidth="1"></rect>
              <text x="566" y="79" textAnchor="middle" fontFamily="Helvetica Neue, Arial" fontSize="11" fill="#a5b4fc">Spreadsheet</text>
              <path d="M402 46 L520 46" stroke="rgba(74,108,247,.3)" strokeWidth="1.5" fill="none" strokeDasharray="4 3"></path>
              <path d="M402 63 L520 74" stroke="rgba(74,108,247,.3)" strokeWidth="1.5" fill="none" strokeDasharray="4 3"></path>
              <text x="240" y="105" fontFamily="Helvetica Neue, Arial" fontSize="11" fill="rgba(165,180,252,.4)">Browser · Files · Gmail · Drive · HubSpot · Canva · APIs</text>
            </svg></div>
            <h3>When Manus is the right tool</h3>
            <div className="when-grid">
              <div className="when-card yes">
                <h4>Use Manus when</h4>
                <ul className="when-list yes">
                  <li>The task has more than three steps coordinating multiple tools</li>
                  <li>The output should be a deliverable: spreadsheet, report, deck, SOP</li>
                  <li>The work benefits from a browser, code, or file transformations</li>
                  <li>The task is repeatable enough to build a Skill or template</li>
                  <li>You need to cross Gmail, Drive, CRM, and Canva in one workflow</li>
                </ul>
              </div>
              <div className="when-card no">
                <h4>Manus is not the best tool for</h4>
                <ul className="when-list no">
                  <li>Final visual brand production. Use Canva or Adobe</li>
                  <li>Permanent automations. Build those in Zapier, Make, or n8n</li>
                  <li>Legal, financial, or compliance conclusions. Requires human review</li>
                  <li>Sending, deleting, or posting publicly without explicit approval</li>
                  <li>Bulk CRM changes without a backup and human sign-off</li>
                </ul>
              </div>
            </div>
            <h3>The B.R.A.I.N. Prompting Framework</h3>
            <p>Manus responds to structure. Vague goals produce vague work. The MYFRND B.R.A.I.N. framework is a repeatable way to brief Manus, and any AI, before it executes a task. It prevents hallucinations, reduces brand risk, and makes outputs client-ready.</p>
            <div className="brain-wrap">
              <div className="brain-head">
                <h3>How to brief Manus before any task</h3>
                <p>Fill in all five components before you ask Manus to do anything that involves client data, live systems, or deliverables.</p>
              </div>
              <div className="brain-row">
                <div className="brain-item">
                  <div className="brain-badge solid">B</div>
                  <h4>Brand</h4>
                  <p>Client name, market, tone, offer, audience, assets to use.</p>
                </div>
                <div className="brain-item">
                  <div className="brain-badge ghost">R</div>
                  <h4>Role</h4>
                  <p>Assign Manus the expert role needed. "You are a CRM auditor specializing in real estate."</p>
                </div>
                <div className="brain-item">
                  <div className="brain-badge solid">A</div>
                  <h4>Audience</h4>
                  <p>Who the final output is for and what they need to decide or do.</p>
                </div>
                <div className="brain-item">
                  <div className="brain-badge ghost">I</div>
                  <h4>Instructions</h4>
                  <p>Exact steps, format, platforms, data sources, and output requirements.</p>
                </div>
                <div className="brain-item">
                  <div className="brain-badge solid">N</div>
                  <h4>Non-Negotiables</h4>
                  <p>What Manus must not do. "Do not send, delete, publish, or update live records."</p>
                </div>
              </div>
            </div>
            <div className="ai-photo"><img src={"https://images.unsplash.com/photo-1621569898825-ef12e7592f94?fm=jpg&q=60&w=1400&auto=format&fit=crop"} alt="A person reviewing a workflow on a tablet screen" loading="lazy" /></div>
            <h3>Core concepts: Projects, Skills, and Connectors</h3>
            <div className="concept-grid">
              <div className="concept-item">
                <div className="concept-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                </svg></div>
                <h4>Projects</h4>
                <p>Keep each client organized. A Manus project holds the client B.R.A.I.N., brand assets, SOPs, recurring deliverables, connector rules, and approved Skills. Do not rely on scattered chat history for client-sensitive work.</p>
              </div>
              <div className="concept-item">
                <div className="concept-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                  <polyline points="2 17 12 22 22 17"></polyline>
                  <polyline points="2 12 12 17 22 12"></polyline>
                </svg></div>
                <h4>Skills</h4>
                <p>Reusable, file-based operating manuals for Manus. A "Weekly Real Estate Team Report" Skill defines exact data fields, report structure, tone, QA checklist, and delivery format, so the work is consistent every time, regardless of which VA runs it.</p>
              </div>
              <div className="concept-item">
                <div className="concept-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                </svg></div>
                <h4>Connectors</h4>
                <p>The bridge between Manus and external systems. Gmail, Google Drive, HubSpot, Canva, Meta Ads, Zapier, Make, and dozens more. Treat every connector like a key to a client's office: use only the minimum access needed, only for the approved task.</p>
              </div>
            </div>
            <div className="concept-card navy">
              <div className="lbl">Browser Operator</div>
              <p>{"Manus can operate a web browser in a logged-in session: useful for portal tasks, site audits, dashboard screenshots, and data exports from tools without a direct connector. "}<strong>Always run read-only first.</strong>{" For any irreversible action, require a screenshot, a confirmation summary, and explicit approval before Manus proceeds."}</p>
            </div>
            <h3>VOOV service area playbooks</h3>
            <p>Each VOOV service area has a recommended Manus stack and a quality rating. "A" means Manus is a primary tool; "B" means strong with review; "C or X" means use a native tool instead.</p>
            <div className="playbook-grid">
              <div className="playbook-item"><span className="playbook-area">Marketing Production</span>{' '}<p className="playbook-tasks">Content calendars, captions, ad briefs, design briefs, campaign reports, social listening, newsletter drafts.</p><p className="playbook-stack">{"Manus + Canva + Mailchimp + Meta Ads + Google Drive  ·  "}<strong>A for orchestration; B for final copy</strong></p></div>
              <div className="playbook-item"><span className="playbook-area">CRM Management</span>{' '}<p className="playbook-tasks">Duplicate reports, stale lead lists, missing data flags, pipeline summaries, follow-up task generation.</p><p className="playbook-stack">{"Manus + Gmail/Sheets + HubSpot/Follow Up Boss  ·  "}<strong>A for reports; B for low-risk updates</strong></p></div>
              <div className="playbook-item"><span className="playbook-area">Email Management</span>{' '}<p className="playbook-tasks">Inbox summaries, urgent flagging, draft replies, label plans, newsletter QA, follow-up task extraction.</p><p className="playbook-stack">{"Manus + Gmail/Outlook + Calendar + CRM  ·  "}<strong>A for triage; B for drafts; X for sending</strong></p></div>
              <div className="playbook-item"><span className="playbook-area">Administrative</span>{' '}<p className="playbook-tasks">Meeting notes, SOPs, vendor comparisons, travel plans, file organization, recurring reports, task lists.</p><p className="playbook-stack">{"Manus + Calendar + Drive + Slack + Notion  ·  "}<strong>A for structured admin deliverables</strong></p></div>
              <div className="playbook-item"><span className="playbook-area">{"Sales & Lead Management"}</span>{' '}<p className="playbook-tasks">Prospect research, call prep, lead prioritization, follow-up sequences, pipeline summaries.</p><p className="playbook-stack">{"Manus + Apollo + HubSpot + Gmail + Calendar  ·  "}<strong>B+ for research and prep</strong></p></div>
              <div className="playbook-item"><span className="playbook-area">{"Web & Development"}</span>{' '}<p className="playbook-tasks">Site audits, wireframes, copy maps, SEO gap reports, lightweight prototypes, form QA.</p><p className="playbook-stack">{"Manus + Browser + Webflow/Wix + GitHub  ·  "}<strong>B for prototypes; C for production</strong></p></div>
            </div>
            <h3>The Three-Gate QA System</h3>
            <p>Every Manus task should pass through three quality gates before a deliverable is sent to a client. Gate 1 happens before Manus starts. Gate 2 happens during execution. Gate 3 happens on the finished output.</p>
            <div className="gates-strip">
              <div className="gate-item">
                <div className="gate-num">Gate 1</div>
                <div className="gate-name">Input QA</div>
                <p className="gate-desc">Confirm client, task owner, due date, source files, connector permissions, source of truth, and forbidden actions before Manus starts.</p>
              </div>
              <div className="gate-item">
                <div className="gate-num">Gate 2</div>
                <div className="gate-name">Execution QA</div>
                <p className="gate-desc">Check the plan, selected connectors, read-only status, source citations, and whether Manus is asking before risky actions.</p>
              </div>
              <div className="gate-item">
                <div className="gate-num">Gate 3</div>
                <div className="gate-name">Output QA</div>
                <p className="gate-desc">Check facts, names, dates, math, tone, formatting, links, compliance, privacy, and spelling before the deliverable leaves your hands.</p>
              </div>
            </div>
            <div className="concept-card cyan">
              <div className="lbl">Human Approval Required</div>
              <ul>
                <li>Sending emails, texts, DMs, newsletters, or calendar invites</li>
                <li>Posting, editing, or deleting on social media</li>
                <li>Changing ad budgets, billing, or payment information</li>
                <li>Merging, deleting, or bulk-updating CRM records</li>
                <li>Publishing website changes or deploying to production</li>
                <li>Any claim involving legal, tax, financial, or compliance judgment</li>
              </ul>
            </div>
          </div>
        </Read>
        <Quiz title="Manus">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Checkpoint</h3>
              <p>Working safely with Manus.</p>
            </div><CpState n={5} ks={[0,1]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={5} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct. Manus can do the work, but the VA is responsible for the judgment."><p className="task-q"><small>Question 1</small>Manus finishes a CRM audit spreadsheet. Who is responsible for the judgment on it?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Manus</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>The VA</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>The client</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={5} k={1} as="div" className="task gate" data-type="sort" data-ok="Correct. Input, then execution, then output.">
                <p className="task-q"><small>Order it</small>Put the three quality gates in order.</p>
                <Sort as="ol" className="sort"><SortItem i={0} as="li" data-order="2"><span>Execution QA: check the plan, connectors and citations</span></SortItem><SortItem i={1} as="li" data-order="3"><span>Output QA: check facts, math, tone and formatting</span></SortItem><SortItem i={2} as="li" data-order="1"><span>Input QA: confirm client, owner, files and permissions</span></SortItem></Sort>
                <div className="c-actions"><Check as="button" className="c-btn ghost" data-check="">Check order</Check></div>
                <Fb as="p" className="fb" aria-live="polite"></Fb>
              </Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <div className="ai-divider"></div>
      <Lesson n={6} as="section" className="ai-module lesson split" id="compare" data-mod="Module 3 · Choose the right tool" data-title="Compare all three" data-goals="Choose the right tool for each task">
        <Read gates={1}>
          <h2 className="disp" style={{ "fontSize": "clamp(24px,3.4vw,32px)", "color": "var(--v-navy)", "margin": "0 0 28px" }}>Side-by-Side Comparison</h2>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Choose the right tool for each task</li>
          </ul></div>
          <div className="cmp-wrap">
            <table className="cmp-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  <th className="col-cl">Claude</th>
                  <th className="col-cg">ChatGPT</th>
                  <th className="col-mn">Manus</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Made by</td>
                  <td>Anthropic</td>
                  <td>OpenAI</td>
                  <td>Monica / Butterfly Effect</td>
                </tr>
                <tr>
                  <td>Internet access</td>
                  <td className="cmp-no">No</td>
                  <td className="cmp-yes">Yes, real-time search</td>
                  <td className="cmp-yes">Yes, cloud browser</td>
                </tr>
                <tr>
                  <td>Image generation</td>
                  <td className="cmp-no">No</td>
                  <td className="cmp-yes">Yes, DALL-E 3</td>
                  <td className="cmp-partial">Via connectors (Flux, Kling)</td>
                </tr>
                <tr>
                  <td>Autonomous tasks</td>
                  <td className="cmp-no">No, answers questions</td>
                  <td className="cmp-partial">Limited (ChatGPT Agent)</td>
                  <td className="cmp-yes">Yes, core capability</td>
                </tr>
                <tr>
                  <td>Context window</td>
                  <td>200K tokens (~150K words)</td>
                  <td>128K tokens (~96K words)</td>
                  <td>Varies by task length</td>
                </tr>
                <tr>
                  <td>Best writing quality</td>
                  <td className="cmp-yes">Strongest, most natural voice</td>
                  <td className="cmp-partial">Strong, slightly more generic</td>
                  <td className="cmp-partial">Good, focused on deliverables</td>
                </tr>
                <tr>
                  <td>File integrations</td>
                  <td>Upload within chat</td>
                  <td>Upload + Code Interpreter</td>
                  <td className="cmp-yes">Native connectors: Drive, Gmail, HubSpot, Canva…</td>
                </tr>
                <tr>
                  <td>Free tier</td>
                  <td>Limited Sonnet access</td>
                  <td>GPT-4o mini access</td>
                  <td>Limited free tasks</td>
                </tr>
                <tr>
                  <td>Paid plans start</td>
                  <td>$20/mo (Pro)</td>
                  <td>$20/mo (Plus)</td>
                  <td>Varies by plan</td>
                </tr>
                <tr>
                  <td>Best for real estate</td>
                  <td>Writing, documents, long analysis, SOPs</td>
                  <td>Research, images, ads, data analysis</td>
                  <td>Multi-step workflows, CRM audits, content batches</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="concept-card cyan" style={{ "marginTop": "32px" }}>
            <div className="lbl">Rule of thumb</div>
            <p><strong>Claude</strong>{" when you need to write something or analyze a document. "}<strong>ChatGPT</strong>{" when you need current information, images, or research. "}<strong>Manus</strong>{" when the task crosses more than three tools or systems and the output is a file you can hand to a client."}</p>
          </div>
        </Read>
        <Quiz title="Compare all three">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Final checkpoint</h3>
              <p>Pick the right tool for the job.</p>
            </div><CpState n={6} ks={[0]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={6} k={0} as="div" answers={["Claude","ChatGPT","Manus"]} className="task gate" data-type="match" data-ok="Correct. Claude to write or analyze, ChatGPT for current information and images, Manus when the task crosses several tools.">
                <p className="task-q"><small>Match it</small>Which tool fits each task?</p>
                <Match as="div" className="match" data-options="Claude|ChatGPT|Manus">
                  <MatchRow r={0} as="div" className="match-row" data-answer="Claude"><span>Write an SOP from a long handbook</span></MatchRow>
                  <MatchRow r={1} as="div" className="match-row" data-answer="ChatGPT"><span>Find a competitor’s current pricing and make an ad image</span></MatchRow>
                  <MatchRow r={2} as="div" className="match-row" data-answer="Manus"><span>Audit the CRM, build a spreadsheet and a Canva deck in one workflow</span></MatchRow>
                </Match>
                <div className="c-actions"><Check as="button" className="c-btn ghost" data-check="">Check answers</Check></div>
                <Fb as="p" className="fb" aria-live="polite"></Fb>
              </Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={7} as="section" className="lesson" id="finish" data-mod="Finish" data-title="Introduction complete">
        <div className="done-card">
          <div className="done-mark">✓</div>
          <div>
            <h2>Foundation complete.</h2>
            <p className="lead">Step 1 is done. Next, your coach assigns your trainings and simulations, and you get a notification for each one.</p>
          </div>
        </div>
        <ul className="checks" style={{ "marginTop": "28px" }}>
          <li>A language model predicts the next words; the brief you give it decides the result.</li>
          <li>Client data stays out of AI tools unless it is anonymized and the client authorized it.</li>
          <li>Claude for writing and long documents, ChatGPT for current research and images, Manus for work that spans several tools.</li>
        </ul>
        <div className="c-actions"><button className="c-btn primary" data-cert="">View certificate</button><a className="c-btn ghost" href="index.html">Go to Home</a></div>
      </Lesson>
    </main>
  );
}

export function After() {
  return null;
}

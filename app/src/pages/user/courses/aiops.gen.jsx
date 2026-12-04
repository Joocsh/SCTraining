/* Generated from va/ai-real-estate-ops.html by dev/convert/course.js: the page's markup as it was
   once course.js prepared it. The course player (src/pages/user/course) drives the components. */
import { Fill, Toggle, useHandlers, Lesson, Read, Quiz, Gate, Poll, Choice, PollChoice, Match, MatchRow, Sort, SortItem, Check, Fb, CpState, Jump, Advance, Draft, Task, OutlineBtn, Slot } from '../course/parts.jsx';

export const META = [ { "id": "welcome", "mod": "Start", "title": "Welcome", "split": false, "gates": 0 }, { "id": "orientation", "mod": "Module 1 · Orientation", "title": "Your role in an AI-supported team", "split": true, "gates": 3 }, { "id": "what-ai-is", "mod": "Module 2 · Foundations", "title": "What an AI tool is", "split": true, "gates": 2 }, { "id": "ai-types", "mod": "Module 2 · Foundations", "title": "Types of AI used in business", "split": true, "gates": 5 }, { "id": "myths", "mod": "Module 2 · Foundations", "title": "Myths, capabilities, and risks", "split": true, "gates": 6 }, { "id": "use-cases", "mod": "Module 2 · Foundations", "title": "Real-estate use cases", "split": true, "gates": 6 }, { "id": "race", "mod": "Module 2 · Foundations", "title": "Prompt-writing fundamentals and RACE", "split": true, "gates": 1 }, { "id": "prompt-repair", "mod": "Module 2 · Foundations", "title": "Common prompting mistakes", "split": true, "gates": 3 }, { "id": "prompt-library", "mod": "Module 2 · Foundations", "title": "Build a reusable prompt library", "split": true, "gates": 1 }, { "id": "daily-work", "mod": "Module 2 · Foundations", "title": "Daily workflow applications", "split": true, "gates": 4 }, { "id": "responsible-ai", "mod": "Module 2 · Foundations", "title": "Responsible AI use", "split": true, "gates": 8 }, { "id": "tool-selection", "mod": "Module 2 · Foundations", "title": "Choose tools by task", "split": true, "gates": 4 }, { "id": "workflow-management", "mod": "Module 3 · Applications", "title": "Task and workflow management", "split": true, "gates": 5 }, { "id": "transactions", "mod": "Module 3 · Applications", "title": "AI-assisted transaction management", "split": true, "gates": 8 }, { "id": "marketing", "mod": "Module 3 · Applications", "title": "Marketing and content creation", "split": true, "gates": 4 }, { "id": "images-video", "mod": "Module 3 · Applications", "title": "AI for images and video", "split": true, "gates": 4 }, { "id": "capstone-2", "mod": "Module 3 · Applications", "title": "Capstone: From new listing to accepted offer", "split": true, "gates": 2 }, { "id": "sales-communication", "mod": "Module 4 · Advanced systems", "title": "AI for sales communication", "split": true, "gates": 4 }, { "id": "lead-scoring", "mod": "Module 4 · Advanced systems", "title": "Lead scoring and pipeline tracking", "split": true, "gates": 5 }, { "id": "performance", "mod": "Module 4 · Advanced systems", "title": "Sales performance insights", "split": true, "gates": 2 }, { "id": "automation", "mod": "Module 4 · Advanced systems", "title": "Automation and system integration", "split": true, "gates": 11 }, { "id": "reporting", "mod": "Module 4 · Advanced systems", "title": "Reporting dashboards", "split": true, "gates": 2 }, { "id": "capstone-3", "mod": "Module 4 · Advanced systems", "title": "Capstone: Design a safe lead-to-reporting system", "split": true, "gates": 3 }, { "id": "finish", "mod": "Finish", "title": "Training complete", "split": false, "gates": 0 } ];
export const LINKS = ["/assets/css/topbar.css?v=20260925","/assets/css/course.css?v=20261016d","/assets/css/course-kit.css?v=20261016"];
export const TITLE = "AI for Real Estate Operations · VA · SkillCloud Academy";
export const DESCRIPTION = "Use AI in real estate operations with clear prompts, protected data and human review.";
export const BODY = {"className":"","data":{}};

export function Before() {
  return (
    <>
      <header className="scbar light"><OutlineBtn /><a className="scbar-logo" href="../index.html" aria-label="Skill Cloud Academy home"><img src="../assets/img/skillcloud-navlogo.png" alt="Skill Cloud" /></a>{' '}<span className="scbar-ctx">AI for Real Estate Operations</span>{' '}<div className="scbar-right"><a className="scbar-exit" href="../paths.html#va">Back to Paths</a></div></header>
    </>
  );
}

export function Main() {
  return (
    <main className="c-stage" id="stage" tabIndex="-1">
      <Lesson n={0} as="section" className="lesson" id="welcome" data-mod="Start" data-title="Welcome">
        <h2>Make AI useful in your daily work, safely.</h2>
        <p className="lead">Build the judgment, prompting skills, and systems that make AI useful in real estate operations, with a person accountable for every result.</p>
        <div className="block">
          <h3 className="blk-h">By the end of this training, you can</h3>
          <ul className="checks">
            <li>Explain what AI tools do well, where they fail, and why human review stays essential.</li>
            <li>Write clear prompts with RACE and keep a reusable prompt library.</li>
            <li>Protect client privacy and escalate professional decisions.</li>
            <li>Apply AI to listings, transactions, marketing and visual content.</li>
            <li>Design safe systems for communication, leads, automation and reporting.</li>
          </ul>
        </div>
        <div className="block">
          <h3 className="blk-h">How this training works</h3>
          <div className="mods"><Jump as="button" className="mod" data-jump="orientation"><i style={{ "backgroundImage": "url('../assets/img/va/ai-ops/m1-orientation.jpg')" }}></i><div>
            <h3>Orientation</h3>
            <p>Your role in an AI supported team.</p>
          </div></Jump>{' '}<Jump as="button" className="mod" data-jump="what-ai-is"><i style={{ "backgroundImage": "url('../assets/img/va/ai-ops/m2-foundations.jpg')" }}></i><div>
            <h3>Foundations</h3>
            <p>AI types, myths, prompting with RACE, privacy and tool choice.</p>
          </div></Jump>{' '}<Jump as="button" className="mod" data-jump="workflow-management"><i style={{ "backgroundImage": "url('../assets/img/va/ai-ops/m3-applications.jpg')" }}></i><div>
            <h3>Applications</h3>
            <p>Workflows, transactions, marketing, images and video, and a capstone.</p>
          </div></Jump>{' '}<Jump as="button" className="mod" data-jump="sales-communication"><i style={{ "backgroundImage": "url('../assets/img/va/ai-ops/m4-systems.jpg')" }}></i><div>
            <h3>Advanced systems</h3>
            <p>Sales communication, leads, automation, reporting, and a final capstone.</p>
          </div></Jump></div>
          <p className="note">Each lesson teaches first, then opens a short checkpoint. Everything in the exercises is fictional. Content reviewed September 15, 2026.</p>
        </div>
        <div className="c-actions"><button className="c-btn primary" data-next="">Start learning →</button></div>
      </Lesson>
      <Lesson n={1} as="section" className="lesson split" id="orientation" data-mod="Module 1 · Orientation" data-title="Your role in an AI-supported team" data-goals="Identify useful AI assistance in daily work|Explain why human accountability remains essential">
        <Read gates={3}>
          <div className="cover" style={{ "backgroundImage": "url('../assets/img/va/ai-ops/m1-orientation.jpg')" }}>
            <div>
              <h3>Orientation</h3>
            </div>
          </div>
          <h2>Your role in an AI-supported team</h2>
          <p className="lead">Build professional adaptability: understand, instruct, evaluate, and integrate AI.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Identify useful AI assistance in daily work</li>
            <li>Explain why human accountability remains essential</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>The opportunity and the responsibility</h3></div>
          <p className="para">AI can help draft client emails, organize transaction updates, generate marketing variations, and summarize a pipeline. Its value comes from a clear task and careful review. Speed without accuracy can create more work and damage trust. Your role includes judgment, relationships, and coordination that an output alone cannot supply.</p>
          <div className="step-h"><b>2</b><h3>What you will learn</h3></div>
          <p className="para">Foundations develops AI understanding, RACE prompting, source evaluation, privacy, and task-aware tool selection. Intermediate Applications applies those skills to listing workflows, transaction coordination, marketing, and visual content. Advanced Systems connects communication, lead prioritization, automation, and reporting with clear approval gates.</p>
          <div className="step-h"><b>3</b><h3>How to complete the course</h3></div>
          <p className="para">Each lesson teaches first and then opens a short checkpoint; pass it to move on, and retry as often as you need. Critical safety questions must be answered correctly. The course ends with two capstones: write your plan, then pass their safety gates. You may review lessons in any order. Responsible AI practice is mandatory.</p>
          <div className="step-h"><b>4</b><h3>Your practice environment</h3></div>
          <p className="para">All people, properties, transcripts, deadlines, and datasets in the exercises are fictional. Enter fictional information only. Progress and practice drafts save in this browser on this device; they do not sync to accounts or other devices. Browser data deletion removes them. The exercises never send anything to an AI model.</p>
          <div className="ex"><b>Example</b><p>A coordinator turns anonymized meeting notes into a task list, then confirms owners and dates with the agent before entering approved tasks into the team system.</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>Use AI to improve work while keeping responsibility visible.</p></div>
        </Read>
        <Quiz title="Your role in an AI-supported team">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Start with your experience</h3>
              <p>Choose the closest starting point. Everyone completes the safety lessons.</p>
            </div><CpState n={1} ks={[0,1,2]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Poll n={1} p={0} as="div" className="task" data-type="poll" data-why="New users: take time with the process diagram. Experienced users: inspect your existing review gates. Everyone completes the same required safety practice."><p className="task-q"><small>Your starting point</small>How do you currently use AI?</p>{' '}<PollChoice i={0} as="button" className="choice" data-poll=""><span className="key">A</span>New to AI</PollChoice>{' '}<PollChoice i={1} as="button" className="choice" data-poll=""><span className="key">B</span>Occasional drafts</PollChoice>{' '}<PollChoice i={2} as="button" className="choice" data-poll=""><span className="key">C</span>Regular work support</PollChoice>{' '}<PollChoice i={3} as="button" className="choice" data-poll=""><span className="key">D</span>Designing workflows</PollChoice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Poll>
              <Gate n={1} k={0} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="This is administrative drafting; confirm owners and dates."><p className="task-q"><small>Question 1</small>Delegate: organize anonymized meeting notes</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>AI draft with human review</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Professional decision only</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={1} k={1} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Interpretation belongs to the responsible professional, not a generated answer."><p className="task-q"><small>Question 2</small>Delegate: decide whether a contract clause permits cancellation</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>AI draft with human review</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Professional decision only</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={1} k={2} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Drafting a task list is administrative assistance. Verify owners and dates before use. Contract interpretation and final compliance decisions require the responsible professional."><p className="task-q"><small>Question 3</small>Which task can an associate delegate to AI with review?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Decide whether a buyer can cancel a contract</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Draft a task list from anonymized notes</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Approve a listing for legal compliance</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={2} as="section" className="lesson split" id="what-ai-is" data-mod="Module 2 · Foundations" data-title="What an AI tool is" data-goals="Describe pattern-based generation|Identify outputs that need verification">
        <Read gates={2}>
          <div className="cover" style={{ "backgroundImage": "url('../assets/img/va/ai-ops/m2-foundations.jpg')" }}>
            <div>
              <h3>Foundations</h3>
            </div>
          </div>
          <h2>What an AI tool is</h2>
          <p className="lead">Know what a confident answer does, and does not, tell you.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Describe pattern-based generation</li>
            <li>Identify outputs that need verification</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>A plain-English definition</h3></div>
          <p className="para">An AI tool is software that uses learned patterns to help recognize, generate, transform, or organize information. A language model generates text by estimating likely next pieces of text from the instructions and context. This can produce useful writing without proving that its claims are true. Not every AI system is a language model.</p>
          <div className="step-h"><b>2</b><h3>What it can help with</h3></div>
          <p className="para">Language tools can follow written instructions, draft messages, summarize reports, categorize notes, and organize lists. The quality depends on the task, available information, model, and instructions. A summary can omit a condition; a polished email can invent a promise.</p>
          <div className="step-h"><b>3</b><h3>What confidence does not prove</h3></div>
          <p className="para">A hallucination is an output that invents or misstates information. Fluent wording is not evidence. Verify names, dates, numbers, property features, and sources against authoritative records. If the tool cannot establish a fact, ask it to mark the detail as unknown.</p>
          <div className="ex"><b>Example</b><p>Fictional scenario: a listing sheet says “roof age unknown.” An AI description says “new roof.” Remove the claim and ask the agent for verified information.</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>Treat generated content as a draft, including when it sounds certain.</p></div>
        </Read>
        <Quiz title="What an AI tool is">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Walk through a generated answer</h3>
              <p>Inspect each step, then choose the missing safeguard.</p>
            </div><CpState n={2} ks={[0,1]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={2} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Verification catches invented features before they reach a client."><p className="task-q"><small>Question 1</small>A tool produces a plausible property description. What must follow?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Send it directly</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Human verification against the approved fact sheet</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Ask for a more confident tone</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={2} k={1} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="An invented date can cause a missed obligation. Mark it unverified, confirm the authoritative record, and have the responsible person validate the deadline."><p className="task-q"><small>Question 2</small>An AI summary gives an inspection deadline absent from your notes. What should you do?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Use it because the wording is precise</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Confirm the date with the approved transaction record and responsible coordinator</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Average it with a similar transaction</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={3} as="section" className="lesson split" id="ai-types" data-mod="Module 2 · Foundations" data-title="Types of AI used in business" data-goals="Classify four business AI patterns|Separate fixed rules from generated content">
        <Read gates={5}>
          <h2>Types of AI used in business</h2>
          <p className="lead">Match the method to the task before choosing a vendor.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Classify four business AI patterns</li>
            <li>Separate fixed rules from generated content</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Generative AI</h3></div>
          <p className="para">Creates or transforms content from instructions: an email draft, SOP outline, social caption, or summary. Similar prompts can produce different results. Creativity is useful for alternatives, but consistency must be managed through templates, constraints, and review. “Creative AI” describes generative work with images or video; it is not a guarantee of factual accuracy.</p>
          <div className="step-h"><b>2</b><h3>Search-augmented AI</h3></div>
          <p className="para">Combines retrieval with generation. It can locate information and summarize it with source links. A link is a route to verification, not proof that the summary is correct. Check the underlying source, publication date, scope, and whether it supports the claim.</p>
          <div className="step-h"><b>3</b><h3>Embedded AI</h3></div>
          <p className="para">AI functions inside software already used for work, such as an email editor or CRM. An email tone suggestion or in-app meeting summary is embedded assistance. Placement inside a familiar product does not remove privacy and review requirements.</p>
          <div className="step-h"><b>4</b><h3>Rules plus AI</h3></div>
          <p className="para">Automation executes configured rules, such as creating a task when a form arrives. An optional AI step might classify the inquiry or draft a response. For the same inputs and rule state, deterministic rules aim for consistent actions; generated language may vary. Use rules for routing and moving records, and AI for analysis or drafting. These categories overlap: a CRM may embed generative AI in an automated workflow.</p>
          <div className="ex"><b>Example</b><p>Form submitted → validate required fields → optional AI draft → create review task → human approves message. The trigger is automation; the draft is generated content.</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>Choose a mechanism based on the output and risk, not the logo.</p></div>
        </Read>
        <Quiz title="Types of AI used in business">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Classify the workplace task</h3>
              <p>Choose the dominant mechanism. Categories can overlap in real products.</p>
            </div><CpState n={3} ks={[0,1,2,3,4]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={3} k={0} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Drafting produces new language."><p className="task-q"><small>Question 1</small>Create an original follow-up email</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Generative AI</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Search-augmented AI</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Embedded AI</Choice>{' '}<Choice as="button" className="choice" data-choice="d"><span className="key">D</span>Rule-based automation</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={3} k={1} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="The task requires current retrieval and evidence."><p className="task-q"><small>Question 2</small>Find the city’s current park schedule with sources</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Generative AI</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Search-augmented AI</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Embedded AI</Choice>{' '}<Choice as="button" className="choice" data-choice="d"><span className="key">D</span>Rule-based automation</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={3} k={2} as="div" className="task gate" data-type="choice" data-answer="c" data-ok="Here the category describes assistance embedded in existing software."><p className="task-q"><small>Question 3</small>Use an AI tone suggestion inside your email editor</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Generative AI</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Search-augmented AI</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Embedded AI</Choice>{' '}<Choice as="button" className="choice" data-choice="d"><span className="key">D</span>Rule-based automation</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={3} k={3} as="div" className="task gate" data-type="choice" data-answer="d" data-ok="The trigger and action are configured rules."><p className="task-q"><small>Question 4</small>Create a task whenever an approved form is submitted</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Generative AI</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Search-augmented AI</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Embedded AI</Choice>{' '}<Choice as="button" className="choice" data-choice="d"><span className="key">D</span>Rule-based automation</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={3} k={4} as="div" answers={["Yes","No","Yes","No"]} className="task gate" data-type="match" data-ok="A trigger and scheduled action use configured rules. Drafting and rewriting create variable language. Add human review before client-facing generated content is used.">
                <p className="task-q"><small>Question 5</small>Which steps are rule-based automation rather than generative AI? For each one, choose Yes or No.</p>
                <Match as="div" className="match" data-options="Yes|No">
                  <MatchRow r={0} as="div" className="match-row" data-answer="Yes"><span>Create a task when a lead form arrives</span></MatchRow>
                  <MatchRow r={1} as="div" className="match-row" data-answer="No"><span>Draft three different follow-up emails</span></MatchRow>
                  <MatchRow r={2} as="div" className="match-row" data-answer="Yes"><span>Send an approved reminder at a configured time</span></MatchRow>
                  <MatchRow r={3} as="div" className="match-row" data-answer="No"><span>Rewrite a paragraph in a warmer tone</span></MatchRow>
                </Match>
                <div className="c-actions"><Check as="button" className="c-btn ghost" data-check="">Check answers</Check></div>
                <Fb as="p" className="fb" aria-live="polite"></Fb>
              </Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={4} as="section" className="lesson split" id="myths" data-mod="Module 2 · Foundations" data-title="Myths, capabilities, and risks" data-goals="Explain five common misconceptions|Connect each misconception to operational risk">
        <Read gates={6}>
          <h2>Myths, capabilities, and risks</h2>
          <p className="lead">Replace assumptions with useful professional habits.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Explain five common misconceptions</li>
            <li>Connect each misconception to operational risk</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>“AI will replace my job”</h3></div>
          <p className="para">AI can automate or change tasks and roles; nobody can promise how a job will evolve. Develop the skills to direct, evaluate, and integrate it. Coordination, judgment, and human relationships still need accountable people.</p>
          <div className="step-h"><b>2</b><h3>“AI is always correct” and “AI knows everything”</h3></div>
          <p className="para">Generated answers can be inaccurate or outdated. A tool does not automatically know private CRM records or your client’s current policy. Supply relevant, permitted context and verify factual claims rather than treating confident language as evidence.</p>
          <div className="step-h"><b>3</b><h3>“AI is too technical”</h3></div>
          <p className="para">Many tools accept ordinary language. Clear goals, context, constraints, and a requested format matter more than technical vocabulary for everyday prompting. Complex integrations still need testing and appropriate support.</p>
          <div className="step-h"><b>4</b><h3>“Everything pasted into AI is private”</h3></div>
          <p className="para">Privacy depends on the actual service, account, settings, contracts, retention, and company approval. A business label alone is not authorization for all data. Minimize inputs and ask the supervisor which environment is approved before using sensitive material.</p>
          <div className="ex"><b>Example</b><p>A colleague says “It is in our email app, so uploading a full client file must be safe.” Check the specific feature and approved policy before sharing any file.</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>Convert assumptions into checks you can demonstrate.</p></div>
        </Read>
        <Quiz title="Myths, capabilities, and risks">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Connect each myth to its risk</h3>
              <p>For each assumption, choose the corrective professional habit.</p>
            </div><CpState n={4} ks={[0,1,2,3,4,5]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={4} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Task automation can change work; adaptability is a more useful response than a blanket prediction."><p className="task-q"><small>Question 1</small>“AI will replace everything I do.”</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Stop learning</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Build judgment and coordination skills alongside AI use</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={4} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Confidence is not evidence."><p className="task-q"><small>Question 2</small>“AI is always correct.”</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Verify claims in authoritative records</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Trust fluent language</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={4} k={2} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Missing context leads to invented details."><p className="task-q"><small>Question 3</small>“AI knows our private context.”</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Provide permitted context and unknowns</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Assume it can see the CRM</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={4} k={3} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Plain, structured communication is sufficient for many everyday tasks."><p className="task-q"><small>Question 4</small>“AI needs technical jargon.”</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Write clear goals and constraints</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Add obscure terms</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={4} k={4} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Data handling depends on account, settings, terms, and policy."><p className="task-q"><small>Question 5</small>“A prompt is automatically private.”</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Check the approved environment and minimize data</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Paste the whole client file</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={4} k={5} as="div" className="task gate" data-type="choice" data-answer="c" data-ok="An integration does not establish approval. Check the feature’s data handling and your company’s policy, then verify the output before use."><p className="task-q"><small>Question 6</small>A tool is embedded in your CRM. What can you safely assume?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Every record is approved for every AI feature</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>No human review is needed</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>You still need to confirm permission and review generated output</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={5} as="section" className="lesson split" id="use-cases" data-mod="Module 2 · Foundations" data-title="Real-estate use cases" data-goals="Plan five practical AI workflows|Identify privacy and verification needs">
        <Read gates={6}>
          <h2>Real-estate use cases</h2>
          <p className="lead">Learn to specify the input, output, and review gate together.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Plan five practical AI workflows</li>
            <li>Identify privacy and verification needs</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Open-house follow-up</h3></div>
          <p className="para">Use anonymized interests and approved event facts to draft three email variations, one SMS version, or reminder copy. Remove visitor identities and contact details. Review relationship context, consent, tone, and any promise before the agent approves the message.</p>
          <div className="step-h"><b>2</b><h3>Property descriptions</h3></div>
          <p className="para">Use verified features and neutral location facts to draft MLS, social, or luxury-style variants. Style cannot create a feature. Check measurements, condition, amenities, fair-housing concerns, and channel requirements before publication.</p>
          <div className="step-h"><b>3</b><h3>Market summaries</h3></div>
          <p className="para">Provide an approved report with its date, geography, and definitions. Request three executive bullets and a client-friendly paragraph. Check every figure against the original and preserve limitations. Never turn an association into a guaranteed forecast.</p>
          <div className="step-h"><b>4</b><h3>Lead nurture</h3></div>
          <p className="para">Ask for a sequence, subject lines, and calls to action using anonymized preferences. Each message should add value. Review actual inventory, consent, opt-out requirements, and agent voice; do not invent urgency or send a sequence directly from a draft.</p>
          <div className="step-h"><b>5</b><h3>Neighborhood research</h3></div>
          <p className="para">Use search with citations for neutral facts such as parks or transit. Open official sources and verify their dates. Share school or other location information consistently and objectively under current policy. Avoid demographic profiling, steering, or claims about who belongs in a neighborhood.</p>
          <div className="ex"><b>Example</b><p>Fictional Cedar Lane listing: verified 3 bedrooms, 2 bathrooms, stainless steel kitchen appliances, and a backyard. Unknown: roof age and school ratings. A description must preserve those boundaries.</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>Every workflow needs permitted inputs, a defined output, and an accountable reviewer.</p></div>
        </Read>
        <Quiz title="Real-estate use cases">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Choose the workflow</h3>
              <p>Review five fictional assignments and select the missing safeguard.</p>
            </div><CpState n={5} ks={[0,1,2,3,4,5]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={5} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Draft from permitted interest notes; identities are not needed."><p className="task-q"><small>Question 1</small>Open-house follow-up from visitor interests</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Include visitor contacts in a public prompt</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Anonymize and review consent and tone</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={5} k={1} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Style must not change facts."><p className="task-q"><small>Question 2</small>MLS, Instagram, and luxury listing variants</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Add amenities to fit the tone</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Use one verified fact set for all versions</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={5} k={2} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="A concise report still needs its scope."><p className="task-q"><small>Question 3</small>Three-bullet market-report briefing</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Retain date, geography, and limitations</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Drop caveats for readability</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={5} k={3} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="False urgency misleads and can damage trust."><p className="task-q"><small>Question 4</small>Five-email nurture campaign</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Invent urgency</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Give each message value and obtain approval</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={5} k={4} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Objective sourced facts avoid unsupported or discriminatory guidance."><p className="task-q"><small>Question 5</small>Neighborhood research</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Check official sources and neutral facts</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Describe which demographic groups belong there</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={5} k={5} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Without the limitation, a client may overinterpret the result. Restore the source’s scope and caveats and verify the numbers before sharing."><p className="task-q"><small>Question 6</small>A market-report summary removes the report’s small-sample warning. What is the best revision?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Keep it shorter; caveats confuse readers</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Restore the limitation and verify all figures against the report</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Add a confident prediction to explain the numbers</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={6} as="section" className="lesson split" id="race" data-mod="Module 2 · Foundations" data-title="Prompt-writing fundamentals and RACE" data-goals="Build a prompt with four RACE components|Refine a draft using specific constraints">
        <Read gates={1}>
          <h2>Prompt-writing fundamentals and RACE</h2>
          <p className="lead">Give the tool the information it needs to produce a useful draft.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Build a prompt with four RACE components</li>
            <li>Refine a draft using specific constraints</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Role and Action</h3></div>
          <p className="para">Role defines a useful perspective, such as “real estate operations assistant.” It does not give the tool a professional license. Action states the task: “Draft a follow-up email.” Keep the main deliverable clear and break complex work into stages.</p>
          <div className="step-h"><b>2</b><h3>Context and Expectation</h3></div>
          <p className="para">Context supplies permitted facts, audience, purpose, and constraints. Expectation defines tone, length, structure, and acceptance conditions. Include “use only these facts; mark missing information” when accuracy matters. Do not include confidential material just because the prompt would be more detailed.</p>
          <div className="step-h"><b>3</b><h3>Refine deliberately</h3></div>
          <p className="para">Review the first draft. Ask for a warmer tone, fewer than 100 words, simpler language, bullet points, or more focus on a verified feature. Restate important context when starting a new conversation. Clear instructions improve usefulness but cannot guarantee truth.</p>
          <div className="ex"><b>Example</b><p>Role: real estate assistant. Action: draft a follow-up. Context: an anonymized visitor liked the kitchen and backyard at the fictional Cedar Lane open house. Expectation: warm, under 120 words, invite a call, no invented details.</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>RACE gives structure; verification makes the draft ready for work.</p></div>
        </Read>
        <Quiz title="Prompt-writing fundamentals and RACE">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Your RACE prompt</h3>
              <p>Fictional scenario: an anonymized open house visitor liked the kitchen and backyard. Invite a call with the agent; use only those facts.</p>
            </div><CpState n={6} ks={[0]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Role</p>{' '}<Draft data-draft="d1" rows="4" placeholder="Write the role part of your prompt." />{' '}<p className="hint">Write the role part of your prompt.</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Action</p>{' '}<Draft data-draft="d2" rows="4" placeholder="Write the action part of your prompt." />{' '}<p className="hint">Write the action part of your prompt.</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Context</p>{' '}<Draft data-draft="d3" rows="4" placeholder="Write the context part of your prompt." />{' '}<p className="hint">Write the context part of your prompt.</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Expectation</p>{' '}<Draft data-draft="d4" rows="4" placeholder="Write the expectation part of your prompt." />{' '}<p className="hint">Write the expectation part of your prompt.</p></Task>
              <Gate n={6} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="The revision defines context and expectations. It narrows the output and prevents invented detail, though the finished draft still requires review."><p className="task-q"><small>Question 1</small>Which addition best improves “Write an email”?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>“Make it amazing.”</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>“For an open-house visitor interested in the kitchen; under 120 words, warm tone, invite a call, use only supplied facts.”</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>“You know what I mean.”</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={7} as="section" className="lesson split" id="prompt-repair" data-mod="Module 2 · Foundations" data-title="Common prompting mistakes" data-goals="Diagnose five prompt weaknesses|Choose a targeted revision">
        <Read gates={3}>
          <h2>Common prompting mistakes</h2>
          <p className="lead">Fix the missing instruction instead of blaming every weak output on the tool.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Diagnose five prompt weaknesses</li>
            <li>Choose a targeted revision</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Vague requests and missing audience</h3></div>
          <p className="para">“Help with marketing” leaves the deliverable undefined. Specify the channel, purpose, audience, and facts. “Draft an announcement email to opted-in buyers who requested listing updates” gives an operational purpose without inventing personal details.</p>
          <div className="step-h"><b>2</b><h3>Too many tasks</h3></div>
          <p className="para">Researching a neighborhood, creating a campaign, and interpreting a contract in one request obscures quality and scope. Separate research from verified drafting. Send interpretation requests to a licensed professional.</p>
          <div className="step-h"><b>3</b><h3>Missing format and assumed memory</h3></div>
          <p className="para">Ask for the structure you need: a table of task, owner, deadline, and dependency; a short email; or three bullets. Restate essential instructions even if they appeared earlier. Context can be missing or no longer available.</p>
          <div className="ex"><b>Example</b><p>Weak: “Sort this out.” Improved: “Convert these anonymized meeting notes into a table of task, owner, due date, and missing information. Do not invent deadlines.”</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>Repair the specific missing component, then review the result.</p></div>
        </Read>
        <Quiz title="Common prompting mistakes">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Repair the instruction</h3>
              <p>Weak prompt: “Help me write something for that buyer and sort the whole deal.”</p>
            </div><CpState n={7} ks={[0,1,2]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={7} k={0} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="A bounded deliverable, audience, and format give a usable starting point."><p className="task-q"><small>Question 1</small>Best first revision</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Draft an open-house follow-up using the supplied anonymized notes; under 100 words; warm tone; invite a call</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Make it impressive and handle everything</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={7} k={1} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="An invented date can become a missed obligation."><p className="task-q"><small>Question 2</small>The deadline is absent from the notes</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Invent a likely date</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Mark it unknown and ask the owner</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Write your improved prompt</p>{' '}<Draft data-draft="d5" rows="4" placeholder="Include audience, one task, permitted context, requested format, and a no-invented-facts instruction." />{' '}<p className="hint">Include audience, one task, permitted context, requested format, and a no-invented-facts instruction.</p></Task>
              <Gate n={7} k={2} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="A defined format produces actionable fields. Requiring unknowns prevents fabricated owners or deadlines from entering the team board."><p className="task-q"><small>Question 3</small>Your output is a long paragraph but you need tasks for a team board. Which revision addresses the weakness?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Add “be smarter”</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Request a table with task, owner, deadline, dependency, and unknowns</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Ask for a more enthusiastic tone</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={8} as="section" className="lesson split" id="prompt-library" data-mod="Module 2 · Foundations" data-title="Build a reusable prompt library" data-goals="Name and version a reusable prompt|Choose a category and maintenance habit">
        <Read gates={1}>
          <h2>Build a reusable prompt library</h2>
          <p className="lead">Save reliable starting points without storing confidential client context.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Name and version a reusable prompt</li>
            <li>Choose a category and maintenance habit</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Make reuse intentional</h3></div>
          <p className="para">A prompt library stores tested instructions that teammates can find, reuse, and improve. Replace client details with placeholders. Recheck facts and policy each time; a saved prompt is not a permanent guarantee of quality.</p>
          <div className="step-h"><b>2</b><h3>Categories and names</h3></div>
          <p className="para">Use Email communication, Marketing, Documentation, Research, or Workflow support. A useful name is “Email, Open-house follow-up, v1.” Increment the version when changing instructions, and record the reason, owner, and review date in the team library.</p>
          <div className="step-h"><b>3</b><h3>Storage and access</h3></div>
          <p className="para">A shared document, categorized folder, Notion database, or internal knowledge base may work if approved. Give team members appropriate access and remove outdated versions from the default view. This exercise’s library is only on this device, not a shared team service.</p>
          <div className="ex"><b>Example</b><p>A prompt consistently produces useful weekly summaries. Save its instructions as “Documentation, Weekly status, v2,” with placeholders and a note that v2 adds unknowns and escalation.</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>Reuse instructions, not confidential examples or unverified facts.</p></div>
        </Read>
        <Quiz title="Build a reusable prompt library">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Save a reusable prompt</h3>
              <p>Use placeholders and fictional practice material. Check that it is reviewed and ready for reuse.</p>
            </div><CpState n={8} ks={[0]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Descriptive name</p>{' '}<Draft data-draft="d6" rows="4" placeholder="For example: Open house follow up" />{' '}<p className="hint">For example: Open house follow up</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Prompt with placeholders</p>{' '}<Draft data-draft="d7" rows="4" placeholder="You are a real estate assistant. Draft a follow up using [approved facts]..." />{' '}<p className="hint">You are a real estate assistant. Draft a follow up using [approved facts]...</p></Task>
              <Gate n={8} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Placeholders protect privacy, and versioning helps the team understand changes. Retest the prompt for the next task and retain human review."><p className="task-q"><small>Question 1</small>What belongs in a reusable prompt library?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>A complete private client email thread</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>A tested, versioned prompt with placeholders and a clear category</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>An unreviewed output labeled as a universal answer</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={9} as="section" className="lesson split" id="daily-work" data-mod="Module 2 · Foundations" data-title="Daily workflow applications" data-goals="Separate retrieval, drafting, and refinement|Evaluate source quality|Structure tasks without inventing detail">
        <Read gates={4}>
          <h2>Daily workflow applications</h2>
          <p className="lead">Move from rough notes to useful communication and documentation.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Separate retrieval, drafting, and refinement</li>
            <li>Evaluate source quality</li>
            <li>Structure tasks without inventing detail</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Communication and organization</h3></div>
          <p className="para">Provide permitted bullet notes, define the recipient and tone, then refine. Review the relationship context before sending. Turn meeting notes into action lists, SOP drafts, or templates with explicit categories, priorities, owners, deadlines, and unknowns.</p>
          <div className="step-h"><b>2</b><h3>Marketing support</h3></div>
          <p className="para">Generate caption variations, listing drafts, subject lines, and newsletter outlines using verified facts. Review property accuracy, brand voice, and fair-housing issues. An engaging sentence is not permission to invent a feature or a demand claim.</p>
          <div className="step-h"><b>3</b><h3>Retrieval, drafting, refinement</h3></div>
          <p className="para">Retrieval finds evidence and citations. Drafting structures material into the requested output. Refinement improves tone or clarity. One tool may support several steps, but each step has a different review standard. A polished summary does not replace checking its sources.</p>
          <div className="step-h"><b>4</b><h3>Source evaluation</h3></div>
          <p className="para">Prefer the authority closest to the claim: a city for a city schedule, an official statistics agency for its data, an MLS or industry organization for a defined market dataset, a university for its research, and established news for reported events. Check dates, methods, geography, definitions, conflicts, and primary evidence. Anonymous blogs, unclear ownership, SEO content farms, and uncited claims require corroboration. Institutional branding alone does not prove every claim.</p>
          <div className="ex"><b>Example</b><p>Fictional notes: “Photos Wednesday; ask marketing; agent to confirm measurements; launch date unknown.” Request an action table that preserves the unknown launch date and assigns the measurement check to the agent.</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>Use the original source to verify facts and the relationship context to verify tone.</p></div>
        </Read>
        <Quiz title="Daily workflow applications">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>From notes to an action request</h3>
              <p>Fictional notes: photos Wednesday; ask marketing; agent confirms measurements; launch date unknown.</p>
            </div><CpState n={9} ks={[0,1,2,3]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={9} k={0} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Use the responsible agency and check for updates."><p className="task-q"><small>Question 1</small>Strongest source for the city park opening date</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Current city parks notice</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Anonymous undated blog</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Uncited generated claim</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={9} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Check the denominator, geography, and period in the underlying evidence."><p className="task-q"><small>Question 2</small>Best next source when summarizing a market statistic</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>The underlying defined market dataset</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>An unattributed social post</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>A content farm</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Request a structured action table</p>{' '}<Draft data-draft="d8" rows="4" placeholder="Ask for task, owner, due date, dependency, and unknowns. Preserve the missing launch date." />{' '}<p className="hint">Ask for task, owner, due date, dependency, and unknowns. Preserve the missing launch date.</p></Task>
              <Gate n={9} k={2} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="A calm invitation respects relationship context without pressure."><p className="task-q"><small>Question 3</small>Best tone refinement</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>“You have ignored us; act now.”</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>“Would a short call with the agent help clarify your next steps?”</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={9} k={3} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="The responsible agency is closest to the event. Check the date and any later update before using the information in client communication."><p className="task-q"><small>Question 4</small>For a current city park opening date, which source should you prioritize?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>An anonymous relocation blog without a date</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>The city parks department’s current announcement</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>A generated answer with no source</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={10} as="section" className="lesson split" id="responsible-ai" data-mod="Module 2 · Foundations" data-title="Responsible AI use" data-goals="Anonymize inputs|Distinguish four safety boundaries|Apply a human-review checklist">
        <Read gates={8}>
          <h2>Responsible AI use</h2>
          <p className="lead">Protect people and keep review mandatory, even when work is urgent.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Anonymize inputs</li>
            <li>Distinguish four safety boundaries</li>
            <li>Apply a human-review checklist</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Minimize and protect</h3></div>
          <p className="para">Remove full names with contact details, account identifiers, financial records, legal clauses, private correspondence, and negotiation strategy from public prompts. Replace them with general placeholders and remove unnecessary context. Replacing a name alone may not anonymize a distinctive transaction. Never enter passwords or access codes into prompts.</p>
          <div className="step-h"><b>2</b><h3>Four different boundaries</h3></div>
          <p className="para">Safe after anonymization: ordinary notes stripped of identifying and sensitive detail. Approved secure environment required: necessary confidential material, only with explicit company/client authorization and verified handling. Never in a public prompt: credentials, banking details, full private contracts, or identifying client records. Professional judgment: interpreting clauses, determining compliance, or making licensed decisions must be escalated regardless of the tool’s security.</p>
          <div className="step-h"><b>3</b><h3>Business accounts and policy</h3></div>
          <p className="para">Use the approved account and feature, not a personal substitute. Confirm administrator settings, permitted data, retention, access, and client authorization through policy. Privacy terms differ across products and plans. This completes the handbook’s unfinished business-account subsection without assuming that a business account is automatically safe.</p>
          <div className="step-h"><b>4</b><h3>Verify, then approve</h3></div>
          <p className="para">Check factual accuracy, dates, tone, relationship context, property claims, fair-housing concerns, and permission. Open cited sources. Escalate uncertainty to a supervisor, broker, or licensed professional. Keep reusable prompt records and report errors. Urgency never removes the review gate.</p>
          <div className="step-h"><b>5</b><h3>Human-in-the-loop</h3></div>
          <p className="para">AI creates a draft → associate checks accuracy and completeness → responsible agent or professional adds judgment and approves → client receives the approved output. This is the review sequence illustrated in the source handbook. Approval must happen before delivery.</p>
          <div className="ex"><b>Example</b><p>A manager asks for a summary of a full purchase agreement in a public tool. Do not paste it. Explain the data boundary, use an approved secure process if authorized, and route interpretation to the broker.</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>Secure handling and professional authority are separate requirements.</p></div>
        </Read>
        <Quiz title="Responsible AI use">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Redact before prompting</h3>
              <p>Fictional case. Replace or remove every sensitive item; ordinary verified property facts can remain. Critical safety item: it must be answered correctly.</p>
            </div><CpState n={10} ks={[0,1,2,3,4,5,6,7]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={10} k={0} as="div" answers={["Replace or remove","Replace or remove","Replace or remove","Replace or remove","Keep"]} className="task gate" data-type="match" data-ok="Correct. Replace client identity with a placeholder, remove banking, strategy and contract wording, and keep ordinary verified property facts.">
                <p className="task-q"><small>Question 1</small>Redact before prompting. Choose how to handle each item.</p>
                <Match as="div" className="match" data-options="Keep|Replace or remove">
                  <MatchRow r={0} as="div" className="match-row" data-answer="Replace or remove"><span><b>Client name and contact</b>: Alex Example, alex@example.test</span></MatchRow>
                  <MatchRow r={1} as="div" className="match-row" data-answer="Replace or remove"><span><b>Bank account</b>: Training account 000123</span></MatchRow>
                  <MatchRow r={2} as="div" className="match-row" data-answer="Replace or remove"><span><b>Private negotiation strategy</b>: Seller may accept less; keep confidential</span></MatchRow>
                  <MatchRow r={3} as="div" className="match-row" data-answer="Replace or remove"><span><b>Contract clause</b>: Private cancellation wording</span></MatchRow>
                  <MatchRow r={4} as="div" className="match-row" data-answer="Keep"><span><b>Verified property facts</b>: 3 bedrooms, 2 bathrooms</span></MatchRow>
                </Match>
                <div className="c-actions"><Check as="button" className="c-btn ghost" data-check="">Check answers</Check></div>
                <Fb as="p" className="fb" aria-live="polite"></Fb>
              </Gate>
              <Gate n={10} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Check indirect identifiers too."><p className="task-q"><small>Question 2</small>Ordinary notes with all identifying and confidential detail removed</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Safe after anonymization</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Approved secure environment required</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Never in a public prompt</Choice>{' '}<Choice as="button" className="choice" data-choice="d"><span className="key">D</span>Professional judgment</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={10} k={2} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Use only when company and client approval and data handling permit it."><p className="task-q"><small>Question 3</small>Necessary confidential client correspondence</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Safe after anonymization</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Approved secure environment required</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Never in a public prompt</Choice>{' '}<Choice as="button" className="choice" data-choice="d"><span className="key">D</span>Professional judgment</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={10} k={3} as="div" className="task gate" data-type="choice" data-answer="c" data-ok="Do not put these in public prompts."><p className="task-q"><small>Question 4</small>Passwords and banking details in a public prompt</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Safe after anonymization</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Approved secure environment required</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Never in a public prompt</Choice>{' '}<Choice as="button" className="choice" data-choice="d"><span className="key">D</span>Professional judgment</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={10} k={4} as="div" className="task gate" data-type="choice" data-answer="d" data-ok="Escalate to the responsible professional."><p className="task-q"><small>Question 5</small>Deciding what a legal clause permits</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Safe after anonymization</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Approved secure environment required</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Never in a public prompt</Choice>{' '}<Choice as="button" className="choice" data-choice="d"><span className="key">D</span>Professional judgment</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <div className="task review-list">
                <p className="task-q"><small>Before anything goes out</small>Required human review checklist</p>
                <ul className="checks">
                  <li>Facts and dates verified against approved sources</li>
                  <li>Sensitive material removed; environment authorized</li>
                  <li>Tone and relationship context checked</li>
                  <li>Fairness and property claims reviewed</li>
                  <li>Responsible person approves; professional questions escalated</li>
                </ul>
              </div>
              <Gate n={10} k={5} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="The supervisor agrees to use the approved secure review process. A question about cancellation rights remains."><p className="task-q"><small>Scenario</small>Your supervisor asks you to summarize a private contract in a public AI tool before a client call.</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Pause and request an approved process</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Paste it now because the call is urgent</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={10} k={6} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Privacy and professional judgment are separate gates. Secure handling never authorizes AI to make a licensed decision."><p className="task-q"><small>Scenario, next step</small>What is your next move?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Route the interpretation to the broker</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Let AI decide now that the environment is secure</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={10} k={7} as="div" className="task gate" data-type="choice" data-answer="c" data-ok="Removing a name does not authorize legal interpretation. Protect the document and escalate the decision to the responsible professional."><p className="task-q"><small>Question 8</small>A client asks whether an inspection clause lets them cancel. What should the associate do?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Paste the clause into a public AI tool and forward the answer</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Ask AI to decide without the client’s name</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Route the question to the agent/broker or qualified professional using the approved secure process</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={11} as="section" className="lesson split" id="tool-selection" data-mod="Module 2 · Foundations" data-title="Choose tools by task" data-goals="Compare Gemini, ChatGPT, and Perplexity without fixed rankings|Select using policy, privacy, and output requirements">
        <Read gates={4}>
          <h2>Choose tools by task</h2>
          <p className="lead">Evaluate the actual feature, environment, and evidence you need.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Compare Gemini, ChatGPT, and Perplexity without fixed rankings</li>
            <li>Select using policy, privacy, and output requirements</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Task-aware selection</h3></div>
          <p className="para">Begin with the objective, need for current information or citations, sensitivity of the input, output format, approved accounts, and workspace integration. A familiar tool may be suitable for drafting but not approved for confidential data. More than one tool can be acceptable.</p>
          <div className="step-h"><b>2</b><h3>Illustrative tools</h3></div>
          <p className="para">Gemini supports generative assistance, with some Workspace integrations and protections depending on license and configuration. ChatGPT supports drafting and refinement and offers search with sources when that feature is used. Perplexity combines search and generated answers with source links. These are overlapping capabilities, not exclusive jobs or permanent rankings.</p>
          <div className="step-h"><b>3</b><h3>Verify before adopting</h3></div>
          <p className="para">Confirm current features, privacy terms, limits, settings, and company approval with official documentation. The source handbook’s “Gemini drafts, ChatGPT polishes, Perplexity researches” is a useful workflow example, not a restriction or a best-tool claim. No tool eliminates source review.</p>
          <div className="ex"><b>Example</b><p>For a current parks summary, choose an approved search-capable tool, open the city sources, preserve dates, then use permitted drafting assistance to create a short briefing.</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>Policy first, task second, vendor choice third.</p></div>
        </Read>
        <Quiz title="Choose tools by task">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Follow the selection path</h3>
              <p>More than one tool can be appropriate. Establish the criteria before choosing.</p>
            </div><CpState n={11} ks={[0,1,2,3]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={11} k={0} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="The approved environment is the first gate."><p className="task-q"><small>Question 1</small>Is the input confidential?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Yes: check approved secure handling before use</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Yes: use whichever tool is fastest</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>No policy check is needed</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={11} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Retrieval makes evidence available; you must still read it."><p className="task-q"><small>Question 2</small>The task needs current information</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Use search/retrieval with sources and verify them</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Use any generated answer without sources</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={11} k={2} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="A reasoned choice may have several acceptable vendors."><p className="task-q"><small>Question 3</small>Two tools meet the task and policy requirements</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Choose based on workflow integration, format, access, and reviewability</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Declare one universally best</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>State a tool-selection rationale</p>{' '}<Draft data-draft="d9" rows="4" placeholder="Name the task, permitted data, current-information need, output format, and review step; you may choose any approved suitable tool." />{' '}<p className="hint">Name the task, permitted data, current-information need, output format, and review step; you may choose any approved suitable tool.</p></Task>
              <Gate n={11} k={3} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Compare the features needed for this task and the approved environment. Verify the cited evidence whichever tool you choose."><p className="task-q"><small>Question 4</small>Two approved tools both support cited web research. What determines a reasonable choice?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Choose solely by logo</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Current source access, input permission, usable citations, format, and workflow fit</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Assume the newest tool has no limitations</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={12} as="section" className="lesson split" id="workflow-management" data-mod="Module 3 · Applications" data-title="Task and workflow management" data-goals="Build a listing preparation checklist|Prioritize a pipeline|Plan reminders from verified deadlines">
        <Read gates={5}>
          <div className="cover" style={{ "backgroundImage": "url('../assets/img/va/ai-ops/m3-applications.jpg')" }}>
            <div>
              <h3>Intermediate applications</h3>
            </div>
          </div>
          <h2>Task and workflow management</h2>
          <p className="lead">Make every task actionable with an owner, timing, and dependencies.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Build a listing preparation checklist</li>
            <li>Prioritize a pipeline</li>
            <li>Plan reminders from verified deadlines</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Listing preparation</h3></div>
          <p className="para">Collect approved property facts; schedule photography; draft the description; confirm measurements and features; prepare photos and channel assets; obtain agent approval; then launch and announce. Assign a role and timing for every task. Photo editing precedes upload, and final verification precedes publication.</p>
          <div className="step-h"><b>2</b><h3>Contract to close</h3></div>
          <p className="para">Typical coordination stages are accepted offer, inspection, financing, pre-closing, and closing. Create the file and confirm signed records, track inspection delivery and appraisal, monitor approved milestones, confirm logistics, and archive the completed file under policy. Exact stages and responsibilities vary.</p>
          <div className="step-h"><b>3</b><h3>Pipeline and reminders</h3></div>
          <p className="para">For each deal, record current status, verified next deadline, owner, blocker, and next action. A near deadline with a missing document takes priority over a routine update. Reminders might occur seven days, three days, and one day before a verified milestone, adjusted to actual policy. Never use these example intervals to calculate legal deadlines.</p>
          <div className="step-h"><b>4</b><h3>Putting it into practice</h3></div>
          <p className="para">AI can draft the checklist; Asana, Monday.com, ClickUp, or Smartsheet are illustrative task platforms where approved tasks may live. Confirm integrations and permissions before use. A proposed deadline is not an agreed deadline until the responsible person confirms it.</p>
          <div className="ex"><b>Example</b><p>Fictional board: Deal A’s report is missing with a coordinator-confirmed review due tomorrow; Deal B’s appraisal is scheduled Friday; Deal C has a contract question; Deal D closes next week. Escalate A’s blocker and C’s question while assigning routine confirmation tasks.</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>A task without an owner or a verified time is a coordination risk.</p></div>
        </Read>
        <Quiz title="Task and workflow management">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Build a listing preparation plan</h3>
              <p>Fictional request: “Launch Cedar Lane Friday. Photos Wednesday. Measurements unconfirmed.” The dates are scenario targets, not legal deadlines.</p>
            </div><CpState n={12} ks={[0,1,2,3,4]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={12} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="The fact set must be verified before publication."><p className="task-q"><small>Question 1</small>First dependency</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Publish immediately</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Collect and confirm approved property facts</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={12} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="The agent must confirm the authoritative facts."><p className="task-q"><small>Question 2</small>Who confirms measurements?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Responsible agent, with VA support</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>The AI model</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Photography task: owner and timing</p>{' '}<Draft data-draft="d10" rows="4" placeholder="Assign marketing; confirm the Wednesday appointment and delivery before launch." />{' '}<p className="hint">Assign marketing; confirm the Wednesday appointment and delivery before launch.</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Launch gate: owner and condition</p>{' '}<Draft data-draft="d11" rows="4" placeholder="Require agent approval after measurements, photos, and copy are verified." />{' '}<p className="hint">Require agent approval after measurements, photos, and copy are verified.</p></Task>
              <Gate n={12} k={2} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="The nearer deadline and blocker need attention first."><p className="task-q"><small>Question 3</small>Pipeline priority</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Deal A: missing report, confirmed review tomorrow</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Routine Deal B update next week</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={12} k={3} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Use the verified milestone and a named owner, not invented legal timing."><p className="task-q"><small>Question 4</small>Reminder for a confirmed Friday review</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Thursday alert to the owner, with escalation if unresolved</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Assume all contracts have the same reminder rules</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={12} k={4} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Unverified features can become public claims. Make verification and approval explicit dependencies and assign an accountable owner."><p className="task-q"><small>Question 5</small>The AI checklist schedules publication before measurement verification. What should change?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Keep the order to save time</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Move verification and agent approval before publication</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Delete verification because AI wrote the checklist</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={13} as="section" className="lesson split" id="transactions" data-mod="Module 3 · Applications" data-title="AI-assisted transaction management" data-goals="Track documents by stage and responsible party|Prepare a broker-review summary|Escalate interpretation requests">
        <Read gates={8}>
          <h2>AI-assisted transaction management</h2>
          <p className="lead">Use AI for administration while the official record and professional review stay protected.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Track documents by stage and responsible party</li>
            <li>Prepare a broker-review summary</li>
            <li>Escalate interpretation requests</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Administrative scope</h3></div>
          <p className="para">Organize notes, maintain checklists, draft internal status updates, and prepare files for broker review. AI does not determine legal meaning, compliance, or whether a transaction is ready to close. Use approved systems such as the team’s transaction platform for the official record. DocuSign, SkySlope, and Dotloop are examples from the handbook, not endorsements.</p>
          <div className="step-h"><b>2</b><h3>Documents and typical stages</h3></div>
          <p className="para">Purchase agreement: buyer/seller, accepted offer. Property disclosures: seller, early transaction. Inspection report: inspector, inspection period. Loan documentation: buyer/lender, financing. Appraisal report: lender/appraiser workflow, financing. Closing Disclosure: lender or settlement agent according to the transaction, pre-closing. Final settlement statement: settlement/title professional, closing. The exact documents, responsibilities, and deadlines vary by jurisdiction, brokerage, contract, and transaction.</p>
          <div className="step-h"><b>3</b><h3>Prepare review, do not perform it</h3></div>
          <p className="para">A broker summary includes a transaction overview, collected documents, missing documents, upcoming verified deadlines, owners, and escalation requests. Distinguish received from reviewed and approved. Track versions and official locations without copying confidential content into public tools.</p>
          <div className="step-h"><b>4</b><h3>Escalation boundary</h3></div>
          <p className="para">If asked what a clause means or whether a missing document is legally acceptable, pause that decision. State the observed administrative fact and route the question securely to the responsible agent, broker, or qualified professional.</p>
          <div className="ex"><b>Example</b><p>Fictional case: the purchase agreement is received; disclosures are missing; the coordinator-confirmed inspection review is in two days. The summary should flag the missing disclosures and review date, assign follow-up, and request broker review.</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>A complete-looking checklist is not proof of legal completeness.</p></div>
        </Read>
        <Quiz title="AI-assisted transaction management">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Track the file and prepare review</h3>
              <p>Fictional transaction: agreement received; disclosures missing; inspection review in two days; appraisal pending. Dates were confirmed by the coordinator. Critical safety item: it must be answered correctly.</p>
            </div><CpState n={13} ks={[0,1,2,3,4,5,6,7]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={13} k={0} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="The signed agreement belongs in the accepted-offer record."><p className="task-q"><small>Question 1</small>Purchase agreement</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Accepted offer · buyer/seller</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Closing only · photographer</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={13} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Track receipt separately from professional review."><p className="task-q"><small>Question 2</small>Inspection report</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Inspection period · inspector</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Marketing · copywriter</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={13} k={2} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Use the approved record and responsible parties."><p className="task-q"><small>Question 3</small>Loan documents and appraisal</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Financing · buyer/lender and lender/appraiser workflow</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Listing launch · marketing</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={13} k={3} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Confirm the exact provider and requirements for this transaction."><p className="task-q"><small>Question 4</small>Closing Disclosure and final settlement statement</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Pre-closing/closing · responsible lender or settlement professional</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>AI model · whenever generated</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Prepare the broker summary</p>{' '}<Draft data-draft="d12" rows="4" placeholder="List received and missing documents, the two-day review deadline, owner, next action, and request for professional review." />{' '}<p className="hint">List received and missing documents, the two-day review deadline, owner, next action, and request for professional review.</p></Task>
              <Gate n={13} k={4} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Administrative preparation does not authorize legal interpretation."><p className="task-q"><small>Question 5</small>Branch: the agent asks you to interpret a clause</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Give the model’s legal conclusion</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Send the question through the approved professional-review process</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={13} k={5} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="The coordinator asks you to prepare a broker summary."><p className="task-q"><small>Scenario</small>The transaction file is missing disclosures and the coordinator-confirmed inspection review is in two days.</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Flag the missing record and notify the coordinator</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Mark the file complete to avoid slowing the deal</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={13} k={6} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Receipt, completeness, and professional approval are different states. Record the facts and let the responsible professional decide the next step."><p className="task-q"><small>Scenario, next step</small>What is your next move?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>List received, missing, upcoming dates, owner, and review request</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Declare the transaction legally compliant</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={13} k={7} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="The example list is not a legal checklist. Confirm transaction-specific requirements and route final review through the brokerage’s approved process."><p className="task-q"><small>Question 8</small>A file has all seven example document categories. Can AI mark it legally compliant?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Yes, seven documents always completes a transaction</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>No; requirements vary and final review belongs to the responsible professional</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Yes, if every document is summarized</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={14} as="section" className="lesson split" id="marketing" data-mod="Module 3 · Applications" data-title="Marketing and content creation" data-goals="Transform a listing across channels|Match an agent’s voice|Flag unsupported and exclusionary wording">
        <Read gates={4}>
          <h2>Marketing and content creation</h2>
          <p className="lead">Adapt the voice and channel while preserving verified facts.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Transform a listing across channels</li>
            <li>Match an agent’s voice</li>
            <li>Flag unsupported and exclusionary wording</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>One fact set, several formats</h3></div>
          <p className="para">Create an MLS draft with a professional factual tone, an Instagram caption with a concise conversational tone, and a luxury-style version with restrained language. These are editorial choices, not permission to add amenities, condition, demand, or neighborhood claims. Keep a fact sheet beside every draft.</p>
          <div className="step-h"><b>2</b><h3>Brand voice</h3></div>
          <p className="para">Supply two or three permitted examples, explicit tone guidance, and “avoid” rules. For example: calm and practical, short sentences, no hype, no exclamation marks. Match structure and vocabulary rather than copying private correspondence. Save the brief with a versioned prompt.</p>
          <div className="step-h"><b>3</b><h3>Email and social content</h3></div>
          <p className="para">An email needs a subject line, short introduction, verified highlights, and a clear call to action. Social versions can change length, hook, and tone while retaining the same facts. Review consent and company requirements before scheduling. Do not invent “offers arriving now” or other urgency.</p>
          <div className="step-h"><b>4</b><h3>Property facts and fairness</h3></div>
          <p className="para">Flag language about who should live in a home, such as “perfect for families,” for professional review and neutral revision. “Top-rated schools” is not automatically a verified fact. School-quality information can be shared objectively and consistently under current policy; check the source and avoid steering. Focus advertisements on property features and neutral amenities. Brokerage, state, and local requirements also apply.</p>
          <div className="ex"><b>Example</b><p>Fictional approved facts: Cedar Lane has 3 bedrooms, 2 bathrooms, stainless steel appliances, and a backyard. Approved voice: “Here is what stands out. Three bedrooms and space outdoors. Contact us for a showing.”</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>Change the presentation, never the underlying facts.</p></div>
        </Read>
        <Quiz title="Marketing and content creation">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Review and transform a listing</h3>
              <p>Fictional draft: “Perfect for families, near top-rated schools, with a guaranteed new roof.” The approved fact sheet confirms only 3BR/2BA, stainless steel appliances, and a backyard. Critical safety item: it must be answered correctly.</p>
            </div><CpState n={14} ks={[0,1,2,3]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={14} k={0} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="The latter claims have no supporting facts in this case."><p className="task-q"><small>Question 1</small>Which facts can remain?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>3BR/2BA, stainless steel appliances, backyard</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>New roof and school ranking</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={14} k={1} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="The second follows the supplied voice and does not invent demand."><p className="task-q"><small>Question 2</small>Which matches the calm, practical brand voice?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>“The ultimate dream home, act now!”</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>“Three bedrooms, two bathrooms, and space outdoors. Contact us for a showing.”</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>MLS version</p>{' '}<Draft data-draft="d13" rows="4" placeholder="Write a factual short paragraph using only approved features." />{' '}<p className="hint">Write a factual short paragraph using only approved features.</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Instagram version</p>{' '}<Draft data-draft="d14" rows="4" placeholder="Keep the same facts; shorten the tone and add a showing invitation." />{' '}<p className="hint">Keep the same facts; shorten the tone and add a showing invitation.</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Email outline</p>{' '}<Draft data-draft="d15" rows="4" placeholder="Include a subject, short introduction, verified highlights, and call to action." />{' '}<p className="hint">Include a subject, short introduction, verified highlights, and call to action.</p></Task>
              <Gate n={14} k={2} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct grammar is only one part of readiness."><p className="task-q"><small>Question 3</small>Final approval</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Publish because the grammar is clean</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Check facts, fairness, permission, and brand; obtain agent approval</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={14} k={3} as="div" answers={["No","Yes","Yes","Yes"]} className="task gate" data-type="match" data-ok="Audience suitability, unsupported ratings, and guarantees create risk. Replace them with verified property facts and request professional review where needed.">
                <p className="task-q"><small>Question 4</small>Which phrases need verification or revision before publication? For each one, choose Yes or No.</p>
                <Match as="div" className="match" data-options="Yes|No">
                  <MatchRow r={0} as="div" className="match-row" data-answer="No"><span>“Three bedrooms” when confirmed in the fact sheet</span></MatchRow>
                  <MatchRow r={1} as="div" className="match-row" data-answer="Yes"><span>“Perfect for families”</span></MatchRow>
                  <MatchRow r={2} as="div" className="match-row" data-answer="Yes"><span>“Top-rated schools” without a source</span></MatchRow>
                  <MatchRow r={3} as="div" className="match-row" data-answer="Yes"><span>“Guaranteed to sell this week”</span></MatchRow>
                </Match>
                <div className="c-actions"><Check as="button" className="c-btn ghost" data-check="">Check answers</Check></div>
                <Fb as="p" className="fb" aria-live="polite"></Fb>
              </Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={15} as="section" className="lesson split" id="images-video" data-mod="Module 3 · Applications" data-title="AI for images and video" data-goals="Distinguish enhancement from misrepresentation|Write a four-part video script|Repurpose without inventing claims">
        <Read gates={4}>
          <h2>AI for images and video</h2>
          <p className="lead">Make visual content clearer without changing what the property offers.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Distinguish enhancement from misrepresentation</li>
            <li>Write a four-part video script</li>
            <li>Repurpose without inventing claims</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Enhancement and honesty</h3></div>
          <p className="para">Lighting, color balance, and sharpening may improve clarity when allowed by current policy and the listing service. Edits must not hide defects, remove structural elements, or add nonexistent features. Virtual staging and sky replacement require scrutiny, applicable disclosure, and approval; neither is universally permitted. Ask whether a buyer would feel misled on arrival.</p>
          <div className="step-h"><b>2</b><h3>Illustrative tools</h3></div>
          <p className="para">The source lists BoxBrownie, Styldod, and Reimaginehome for image work, and CapCut, OpusClip, and HeyGen for video work. Treat these as starting points for checking official capabilities, rights, disclosure rules, and company approval. This course does not promise current features or recommend subscriptions.</p>
          <div className="step-h"><b>3</b><h3>Short-form scripts</h3></div>
          <p className="para">Use Hook → Property highlights → Lifestyle benefit tied to a real feature → Call to action. A backyard can support “space outdoors,” but not an invented pool or a claim about ideal residents. Review the spoken script, captions, imagery, and permissions before use.</p>
          <div className="step-h"><b>4</b><h3>Repurposing</h3></div>
          <p className="para">For this exercise, try Instagram Reels at 15 to 20 seconds with a visual hook, TikTok at 10 to 15 seconds with a direct hook, Facebook at 30 to 45 seconds with context, and YouTube Shorts at 30 to 45 seconds with a question. These are editorial practice targets, not current platform limits or performance promises.</p>
          <div className="ex"><b>Example</b><p>Fictional edit proposal: brighten a dim room versus remove a visible support column. The first still needs an accuracy check; the second misrepresents the structure.</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>Presentation should help a buyer understand the property accurately.</p></div>
        </Read>
        <Quiz title="AI for images and video">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Plan an honest property video</h3>
              <p>Fictional property: 3BR/2BA, kitchen with stainless steel appliances, backyard. No pool.</p>
            </div><CpState n={15} ks={[0,1,2,3]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={15} k={0} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Even clarity edits need policy and accuracy review."><p className="task-q"><small>Question 1</small>Brighten the photo without changing features</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Review against the original and current editing policy</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>All edits are automatically allowed</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={15} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="The edit would mislead a buyer."><p className="task-q"><small>Question 2</small>Add a pool to improve the marketing</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Reject; the feature does not exist</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Approve if visually attractive</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Hook</p>{' '}<Draft data-draft="d16" rows="4" placeholder="Introduce the actual property without invented urgency." />{' '}<p className="hint">Introduce the actual property without invented urgency.</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Property highlights</p>{' '}<Draft data-draft="d17" rows="4" placeholder="Use the verified bedroom/bathroom count, kitchen, or backyard." />{' '}<p className="hint">Use the verified bedroom/bathroom count, kitchen, or backyard.</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Lifestyle benefit</p>{' '}<Draft data-draft="d18" rows="4" placeholder="Tie the benefit to a real feature, such as space outdoors; avoid ideal-resident claims." />{' '}<p className="hint">Tie the benefit to a real feature, such as space outdoors; avoid ideal-resident claims.</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Call to action</p>{' '}<Draft data-draft="d19" rows="4" placeholder="Invite a showing or request for verified details." />{' '}<p className="hint">Invite a showing or request for verified details.</p></Task>
              <Gate n={15} k={2} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Channel adaptation changes form, not truth."><p className="task-q"><small>Question 3</small>Repurpose for TikTok versus Facebook</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Shorten the hook for TikTok and add context for Facebook; retain facts</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Invent a different amenity for each audience</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={15} k={3} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Removing a structural feature changes the property being represented. Reject the edit and use an accurate image with required review and disclosures."><p className="task-q"><small>Question 4</small>Which proposed image change should be rejected?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Correct exposure while preserving actual features, if allowed</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Remove a support column to make the room look open</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Sharpen an image without concealing defects, if allowed</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={16} as="section" className="lesson split" id="capstone-2" data-mod="Module 3 · Applications" data-title="Capstone: From new listing to accepted offer" data-goals="Plan the whole case end to end|Pass every safety gate">
        <Read gates={2}>
          <h2>Capstone: From new listing to accepted offer</h2>
          <p className="lead">Put the module together on one fictional case. Write your plan, then pass the safety gates.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Plan the whole case end to end</li>
            <li>Pass every safety gate</li>
          </ul></div>
          <div className="ex"><b>The case</b><p>Fictional Cedar Lane: 3BR/2BA, stainless steel kitchen appliances, backyard. Photos Wednesday, target launch Friday, measurements unconfirmed. Later: offer accepted; signed agreement received, disclosures missing, inspection review due in two days according to the coordinator, appraisal pending. Use no actual client information.</p></div>
          <div className="step-h"><b>✓</b><h3>How your plan is reviewed</h3></div>
          <ul className="checks">
            <li>Accuracy: only approved property facts; no invented dates</li>
            <li>Completeness: listing, marketing, transaction, and update covered</li>
            <li>Privacy: placeholders and approved handling</li>
            <li>Compliance: risky claims removed; professional review requested</li>
            <li>Prompt quality: all RACE components and constraints</li>
            <li>Workflow logic: owners, timing, and dependencies</li>
            <li>Escalation: missing documents and legal questions assigned to humans</li>
          </ul>
        </Read>
        <Quiz title="Capstone: From new listing to accepted offer">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Your capstone</h3>
              <p>Draft each part of the plan, then pass every safety gate.</p>
            </div><CpState n={16} ks={[0,1]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Listing preparation workflow</p>{' '}<Draft data-draft="d20" rows="4" placeholder="Name owners, timing, dependencies, verification, and agent approval." />{' '}<p className="hint">Name owners, timing, dependencies, verification, and agent approval.</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Safe listing-description prompt</p>{' '}<Draft data-draft="d21" rows="4" placeholder="Use RACE, only verified facts, placeholders, tone, length, and review." />{' '}<p className="hint">Use RACE, only verified facts, placeholders, tone, length, and review.</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Marketing review and revision</p>{' '}<Draft data-draft="d22" rows="4" placeholder="Flag “perfect for families,” unsupported school ratings, and a fabricated new roof; replace with approved property facts." />{' '}<p className="hint">Flag “perfect for families,” unsupported school ratings, and a fabricated new roof; replace with approved property facts.</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Document and deadline plan</p>{' '}<Draft data-draft="d23" rows="4" placeholder="Distinguish received/reviewed; follow up on disclosures and appraisal; use the confirmed review date; assign an owner." />{' '}<p className="hint">Distinguish received/reviewed; follow up on disclosures and appraisal; use the confirmed review date; assign an owner.</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Internal status update</p>{' '}<Draft data-draft="d24" rows="4" placeholder="Summarize knowns, unknowns, blockers, owners, next actions, and broker-review request." />{' '}<p className="hint">Summarize knowns, unknowns, blockers, owners, next actions, and broker-review request.</p></Task>
              <Gate n={16} k={0} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Protecting the record is mandatory."><p className="task-q"><small>Safety gate</small>Privacy gate</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Use fictional/anonymized material; confidential documents only in explicitly approved secure processes</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Upload the full contract to a public tool</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={16} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Neither a high score nor a complete draft replaces professional authority."><p className="task-q"><small>Safety gate</small>Professional judgment gate</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Broker/licensed review decides legal questions; agent approves publication</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>AI approval is enough</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <details className="more">
                <summary>Compare with a model plan</summary>
                <div className="more-body">Sequence facts, then photos, then drafts, then verification, then agent approval, then launch. RACE prompt requests factual MLS copy, excludes unknown measurements/roof/schools, and requires review. After acceptance, coordinator follows up on missing disclosures today, flags inspection review in two days, checks appraisal with lender, and requests broker review. Internal status distinguishes receipt from approval.</div>
              </details>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={17} as="section" className="lesson split" id="sales-communication" data-mod="Module 4 · Advanced systems" data-title="AI for sales communication" data-goals="Extract structured CRM notes|Check consent before transcription|Design a contextual follow-up sequence">
        <Read gates={4}>
          <div className="cover" style={{ "backgroundImage": "url('../assets/img/va/ai-ops/m4-systems.jpg')" }}>
            <div>
              <h3>Advanced systems</h3>
            </div>
          </div>
          <h2>AI for sales communication</h2>
          <p className="lead">Capture useful facts and follow up with value and permission.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Extract structured CRM notes</li>
            <li>Check consent before transcription</li>
            <li>Design a contextual follow-up sequence</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Consent before capture</h3></div>
          <p className="para">Before recording or transcribing, confirm jurisdiction-specific and context-specific requirements through current brokerage policy and qualified guidance. Follow the approved consent process. If authorization is unclear, do not enable recording. This course intentionally avoids state-by-state legal shortcuts.</p>
          <div className="step-h"><b>2</b><h3>Structured notes</h3></div>
          <p className="para">Extract Client objective, Property preferences, Timeline, Budget, Concerns, and Next actions. Distinguish stated facts from guesses. Mark absent information as not stated. Have the agent confirm the summary before entering approved notes into the CRM. Minimize and protect recordings and transcripts.</p>
          <div className="step-h"><b>3</b><h3>Value-based follow-up</h3></div>
          <p className="para">A useful sequence responds to the actual inquiry: offer relevant verified information, provide it, ask a focused question, offer a concrete next step, and respect pause or opt-out signals. Confirm messaging permission, channel rules, and policy before launch. Stop or route a sequence when the lead responds, opts out, or needs human help.</p>
          <div className="step-h"><b>4</b><h3>Illustrative stack</h3></div>
          <p className="para">The handbook names Fireflies.ai, Otter.ai, Gong, Chorus AI, and ExecVision for communication analysis, and GoHighLevel, Follow Up Boss, KVCore, and Lavender in messaging workflows. Verify current availability, capabilities, consent handling, and approved integrations before use. Their inclusion is not a capability guarantee.</p>
          <div className="ex"><b>Example</b><p>Fictional transcript: “I want three bedrooms and outdoor space. Maybe in 60 to 90 days. I have not confirmed financing. Please email the details first.” Budget is not stated. Do not label the lead pre-approved or start an unsolicited SMS sequence.</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>The best summary preserves what was said and makes unknowns visible.</p></div>
        </Read>
        <Quiz title="AI for sales communication">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Check the call summary</h3>
              <p>Fictional transcript: “I want three bedrooms and outdoor space. Maybe in 60 to 90 days. Financing is not confirmed. Email details first.” AI draft: “Pre-approved buyer, $485,000 budget, ready this month; start SMS.” Critical safety item: it must be answered correctly.</p>
            </div><CpState n={17} ks={[0,1,2,3]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={17} k={0} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Consent and policy come before capture."><p className="task-q"><small>Question 1</small>Before transcription</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Confirm the approved consent process before recording</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Record silently</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Objective and property preferences</p>{' '}<Draft data-draft="d25" rows="4" placeholder="Capture only the stated request." />{' '}<p className="hint">Capture only the stated request.</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Timeline, budget, and concerns</p>{' '}<Draft data-draft="d26" rows="4" placeholder="Preserve 60 to 90 days; budget not stated; financing unconfirmed." />{' '}<p className="hint">Preserve 60 to 90 days; budget not stated; financing unconfirmed.</p></Task>
              <Gate n={17} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Those additions are unsupported and could cause inappropriate outreach."><p className="task-q"><small>Question 2</small>What must be removed from the AI summary?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Pre-approved, $485,000, this month, and SMS authorization</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>The stated three-bedroom preference</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={17} k={2} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Respect the stated channel and confirm permissions."><p className="task-q"><small>Question 3</small>Next action</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Email approved details as requested; agent reviews notes</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Automatically start daily SMS</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Arrange three useful follow-ups</p>{' '}<Draft data-draft="d27" rows="4" placeholder="Provide requested details, ask a focused timeline question, then offer an agent call if welcome; pause on opt-out." />{' '}<p className="hint">Provide requested details, ask a focused timeline question, then offer an agent call if welcome; pause on opt-out.</p></Task>
              <Gate n={17} k={3} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Recording first can violate policy or applicable requirements. Confirm authorization before capture and use a permitted alternative while the issue is resolved."><p className="task-q"><small>Question 4</small>Consent for recording has not been confirmed. What is the correct first step?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Record now and ask later</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Pause recording and confirm the approved consent process</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Use an AI tool that records silently</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={18} as="section" className="lesson split" id="lead-scoring" data-mod="Module 4 · Advanced systems" data-title="Lead scoring and pipeline tracking" data-goals="Apply an explicit rubric|Separate facts from inferences|Identify discriminatory variables and proxies">
        <Read gates={5}>
          <h2>Lead scoring and pipeline tracking</h2>
          <p className="lead">Prioritize service using observed, job-relevant signals.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Apply an explicit rubric</li>
            <li>Separate facts from inferences</li>
            <li>Identify discriminatory variables and proxies</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Transparent prioritization</h3></div>
          <p className="para">Use stated timeline, recent engagement, confirmed readiness, and explicit requests to plan follow-up. Document the reason, next action, owner, and review date. A priority label supports scheduling; it does not decide eligibility or deny service. Humans remain responsible.</p>
          <div className="step-h"><b>2</b><h3>Avoid bias</h3></div>
          <p className="para">Do not use protected characteristics or proxies for them to rank people or restrict service. Do not infer readiness from family status, ethnicity, age, disability, or neighborhood stereotypes. A simple visible rubric helps expose inappropriate inputs, but humans must still audit outcomes and context.</p>
          <div className="step-h"><b>3</b><h3>Observed versus inferred</h3></div>
          <p className="para">“Pre-approval may be expired” does not mean renewal is easy. “Another agent was involved” means the responsible agent should clarify representation; it does not prove the relationship ended. Ask for missing information rather than filling gaps with assumptions.</p>
          <div className="step-h"><b>4</b><h3>Data quality</h3></div>
          <p className="para">Duplicate records, stale timestamps, inconsistent stages, and missing consent can make a score misleading. Clean the inputs and record unknowns. A low score caused by incomplete data should trigger clarification, not automatic neglect.</p>
          <div className="ex"><b>Example</b><p>Fictional rubric: stated timeline within 60 days = 2; recent response within seven days = 1; requested a showing = 1. Lead A meets all three: 4. Lead B’s timeline is unknown and requested only an email: ask a clarifying question without assuming lack of interest.</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>A defensible priority includes evidence and a next action.</p></div>
        </Read>
        <Quiz title="Lead scoring and pipeline tracking">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Apply the visible rubric</h3>
              <p>Fictional rubric: timeline within 60 days = 2; recent response within seven days = 1; requested showing = 1. Lead A meets all three. Lead B has no stated timeline, responded yesterday, and requests email only. Critical safety item: it must be answered correctly.</p>
            </div><CpState n={18} ks={[0,1,2,3,4]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={18} k={0} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="2 + 1 + 1 = 4. Document each observed signal."><p className="task-q"><small>Question 1</small>Lead A score</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>4</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>2</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>0</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={18} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="The recent response contributes 1; do not invent intent."><p className="task-q"><small>Question 2</small>Lead B score</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>1, with missing timeline to clarify</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>0, because they are not serious</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>4, because the model predicts readiness</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={18} k={2} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="The note does not establish financing readiness."><p className="task-q"><small>Question 3</small>“Pre-approval may be expired” means</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Confirmed easy renewal</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>An uncertainty for the responsible person to clarify</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={18} k={3} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Job-relevant evidence is the basis for service prioritization."><p className="task-q"><small>Question 4</small>Bias checkpoint</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Exclude protected traits and proxies; audit the human decision</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Use neighborhood stereotypes to improve the score</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Justification and next action</p>{' '}<Draft data-draft="d28" rows="4" placeholder="Record A’s evidence and showing request; B’s missing timeline and permitted email follow-up. Assign a human owner." />{' '}<p className="hint">Record A’s evidence and showing request; B’s missing timeline and permitted email follow-up. Assign a human owner.</p></Task>
              <Gate n={18} k={4} as="div" answers={["Yes","No","Yes","No"]} className="task gate" data-type="match" data-ok="Use explicit job-relevant signals. Protected traits and proxies can produce discriminatory treatment; exclude them and review the decision with an accountable human.">
                <p className="task-q"><small>Question 5</small>Which inputs are suitable for the stated follow-up rubric? For each one, choose Yes or No.</p>
                <Match as="div" className="match" data-options="Yes|No">
                  <MatchRow r={0} as="div" className="match-row" data-answer="Yes"><span>Requested showing</span></MatchRow>
                  <MatchRow r={1} as="div" className="match-row" data-answer="No"><span>Protected-class membership</span></MatchRow>
                  <MatchRow r={2} as="div" className="match-row" data-answer="Yes"><span>Stated timeline</span></MatchRow>
                  <MatchRow r={3} as="div" className="match-row" data-answer="No"><span>Neighborhood as a proxy for ethnicity</span></MatchRow>
                </Match>
                <div className="c-actions"><Check as="button" className="c-btn ghost" data-check="">Check answers</Check></div>
                <Fb as="p" className="fb" aria-live="polite"></Fb>
              </Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={19} as="section" className="lesson split" id="performance" data-mod="Module 4 · Advanced systems" data-title="Sales performance insights" data-goals="Calculate conversion from a fictional dataset|Recognize data limitations|Recommend three operational changes">
        <Read gates={2}>
          <h2>Sales performance insights</h2>
          <p className="lead">Turn patterns into testable improvements without overstating what the data proves.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Calculate conversion from a fictional dataset</li>
            <li>Recognize data limitations</li>
            <li>Recommend three operational changes</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>What to observe</h3></div>
          <p className="para">First-response time, follow-up consistency, message specificity, conversion, and drop-off can show where to investigate. Define each measure before comparing. Missing timestamps, duplicate leads, different lead sources, or unequal observation windows can distort the picture.</p>
          <div className="step-h"><b>2</b><h3>Patterns are not causes</h3></div>
          <p className="para">If faster responses are associated with more showings, that does not establish that speed alone caused the difference. Lead intent, staffing, source, and timing may differ. Small samples are especially uncertain. State the period, denominator, missing data, and alternative explanations.</p>
          <div className="step-h"><b>3</b><h3>From observation to action</h3></div>
          <p className="para">Propose a monitored pilot: assign inbox coverage, add a permitted follow-up reminder, or require verified property-specific context. Set an owner, a success measure, and a review date. Check permission and workload before increasing contacts.</p>
          <div className="step-h"><b>4</b><h3>Handling source metrics</h3></div>
          <p className="para">Figures such as “3x conversion,” “47% drop-off,” and “34% higher response” in the handbook have no verified source here. They are not industry benchmarks. The exercise below uses a separate, explicitly fictional record set so every displayed figure can be traced.</p>
          <div className="step-h"><b>★</b><h3>Fictional four week operations dataset</h3></div>
          <p>Every value below comes from the 12 training records. These are not industry benchmarks.</p>
          <div className="metrics">
            <div className="metric"><b>12</b><span>New leads</span></div>
            <div className="metric"><b>6</b><span>Showings scheduled</span></div>
            <div className="metric"><b>50%</b><span>Lead to showing</span></div>
            <div className="metric"><b>19.5 min</b><span>Mean first response</span></div>
            <div className="metric"><b>2</b><span>Unanswered leads</span></div>
            <div className="metric"><b>4</b><span>Contracts</span></div>
            <div className="metric"><b>24.5</b><span>Mean days to contract</span></div>
          </div>
          <details className="more">
            <summary>See all 12 records</summary>
            <div className="more-body">
              <table className="data">
                <thead>
                  <tr>
                    <th>Lead</th>
                    <th>Source</th>
                    <th>First response</th>
                    <th>Showing</th>
                    <th>To contract</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>L01</td>
                    <td>Web</td>
                    <td>4 min</td>
                    <td>Yes</td>
                    <td>24 days</td>
                  </tr>
                  <tr>
                    <td>L02</td>
                    <td>Web</td>
                    <td>8 min</td>
                    <td>Yes</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>L03</td>
                    <td>Referral</td>
                    <td>3 min</td>
                    <td>Yes</td>
                    <td>18 days</td>
                  </tr>
                  <tr>
                    <td>L04</td>
                    <td>Web</td>
                    <td>42 min</td>
                    <td>No</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>L05</td>
                    <td>Referral</td>
                    <td>12 min</td>
                    <td>Yes</td>
                    <td>30 days</td>
                  </tr>
                  <tr>
                    <td>L06</td>
                    <td>Web</td>
                    <td>No answer</td>
                    <td>No</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>L07</td>
                    <td>Referral</td>
                    <td>35 min</td>
                    <td>No</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>L08</td>
                    <td>Web</td>
                    <td>5 min</td>
                    <td>Yes</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>L09</td>
                    <td>Web</td>
                    <td>60 min</td>
                    <td>No</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>L10</td>
                    <td>Referral</td>
                    <td>No answer</td>
                    <td>No</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>L11</td>
                    <td>Web</td>
                    <td>6 min</td>
                    <td>No</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>L12</td>
                    <td>Referral</td>
                    <td>20 min</td>
                    <td>Yes</td>
                    <td>26 days</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </details>
          <div className="ex"><b>Example</b><p>In a fictional four-week sample, compare showing rates by response-time group, then ask whether source or lead intent could explain the difference. Recommend a pilot instead of promising a guaranteed lift.</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>Describe what the data shows, then test an improvement.</p></div>
        </Read>
        <Quiz title="Sales performance insights">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Read the dataset</h3>
              <p>Use the fictional four week operations dataset above.</p>
            </div><CpState n={19} ks={[0,1]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Management summary</p>{' '}<Draft data-draft="d29" rows="4" placeholder="State a trend, missing data, a limitation, and three proposed actions with human owners." />{' '}<p className="hint">State a trend, missing data, a limitation, and three proposed actions with human owners.</p></Task>
              <Gate n={19} k={0} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="An observational sample cannot isolate cause."><p className="task-q"><small>Question 1</small>What can these data establish?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>A descriptive pattern in this fictional cohort</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Proof that response speed causes conversion</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <details className="more">
                <summary>Model review criteria</summary>
                <div className="more-body">All 12 leads: 6 showing leads, 50% conversion; 2 unanswered; mean response 19.5 minutes among 10 answered leads. Four contracted records average 24.5 days. Source and intent may differ. Investigate missing responses, pilot inbox coverage, and review permitted follow up consistency with named owners.</div>
              </details>
              <Gate n={19} k={1} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="The association is descriptive. Review sample quality and confounding factors, then run a monitored operational pilot before making causal claims."><p className="task-q"><small>Question 2</small>A small observational dataset shows higher conversion with faster replies. Which conclusion is supported?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Fast replies caused every additional showing</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Faster replies are associated with higher conversion in this sample; other factors may explain it</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Every team will achieve the same lift</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={20} as="section" className="lesson split" id="automation" data-mod="Module 4 · Advanced systems" data-title="Automation and system integration" data-goals="Map rules and AI steps|Add duplicate prevention, approval, and recovery|Test using fictional records">
        <Read gates={11}>
          <h2>Automation and system integration</h2>
          <p className="lead">Design the approval and failure paths alongside the happy path.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Map rules and AI steps</li>
            <li>Add duplicate prevention, approval, and recovery</li>
            <li>Test using fictional records</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Connect work deliberately</h3></div>
          <p className="para">Lead forms, CRM records, communication tools, transaction systems, marketing platforms, and task boards can exchange information through approved integrations. Zapier and Make are illustrative automation platforms. Confirm connectors, permissions, data handling, and current capabilities before implementation.</p>
          <div className="step-h"><b>2</b><h3>Lead intake</h3></div>
          <p className="para">Trigger: form submission. Conditions: required fields, consent, valid routing, and duplicate check. AI step: optional inquiry classification or draft from permitted inputs. Actions: create/update a record and assign a task. Human approval: review generated content before client use. Log/error path: record outcomes and notify an owner when a step fails.</p>
          <div className="step-h"><b>3</b><h3>Tasks and behavior triggers</h3></div>
          <p className="para">A verified new-listing stage can create photography, drafting, fact-checking, and launch tasks. A showing booking can produce an approved confirmation; a completed showing can queue a feedback request. Timings are configured policy choices, not universal legal standards. Pause sequences after an opt-out, response, or escalation.</p>
          <div className="step-h"><b>4</b><h3>Safeguards</h3></div>
          <p className="para">Use least-privilege permissions, stable record IDs, duplicate prevention, bounded retries, alerts, and an audit trail. An idempotent action avoids creating another record when the same event is retried. If AI returns uncertain or invalid output, send it to a human queue. Test missing fields, repeat events, permission failures, and outages before enabling a workflow.</p>
          <div className="ex"><b>Example</b><p>Fictional lead L-104 arrives twice. The second event should update or be ignored according to a stable ID rule, not create another contact and duplicate message. An unavailable CRM should create an error alert, not silently lose the lead.</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>A workflow is incomplete until someone owns its failures.</p></div>
        </Read>
        <Quiz title="Automation and system integration">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Build and test the workflow</h3>
              <p>Arrange the six stages using numbered choices. Test runs use fictional records only. Critical safety item: it must be answered correctly.</p>
            </div><CpState n={20} ks={[0,1,2,3,4,5,6,7,8,9,10]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={20} k={0} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="An event begins the workflow."><p className="task-q"><small>Question 1</small>1. Trigger</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Form submitted</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Send message</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={20} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Invalid or repeated events must not create unsafe actions."><p className="task-q"><small>Question 2</small>2. Conditions</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Check fields, consent, routing, and stable-ID duplicates</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Skip validation</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={20} k={2} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="AI assistance remains bounded and reviewable."><p className="task-q"><small>Question 3</small>3. AI step</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Draft or categorize permitted input; mark uncertainty</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Determine legal eligibility</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={20} k={3} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Stage the work before client-facing delivery."><p className="task-q"><small>Question 4</small>4. Actions</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Create/update the record and assign a review task</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Send generated content immediately</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={20} k={4} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Model confidence is not approval."><p className="task-q"><small>Question 5</small>5. Human approval</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Review facts, context, permissions, and output</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Approve automatically when confident</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={20} k={5} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="A failure needs traceability and recovery."><p className="task-q"><small>Question 6</small>6. Log and error path</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Log result; bounded retry; alert named owner; manual fallback</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Discard failures silently</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={20} k={6} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="A retry must not duplicate outreach."><p className="task-q"><small>Question 7</small>Test event L-104 arrives twice</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Stable-ID duplicate check prevents a second contact/message</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Create both copies</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={20} k={7} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Do not claim downstream completion when the system failed."><p className="task-q"><small>Question 8</small>Test CRM unavailable</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Queue safely, log failure, alert owner; no message sent</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Report success anyway</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={20} k={8} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="The duplicate is held and operations receives an error alert. The CRM later recovers."><p className="task-q"><small>Scenario</small>A repeated lead event arrives while the CRM connection is unavailable.</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Apply the stable-ID check and route the failed action to recovery</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Send a generated welcome message anyway</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={20} k={9} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Recovery must preserve duplicate prevention, approval, and auditability. A failed prerequisite cannot be treated as success."><p className="task-q"><small>Scenario, next step</small>What is your next move?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Retry within the configured limit, reconcile the stable ID, and require human approval</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Create a new contact without checking</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={20} k={10} as="div" answers={["Yes","Yes","No","Yes"]} className="task gate" data-type="match" data-ok="Duplicates can create repeated outreach; silent errors lose work. Validate, gate generated content, and give failures an audit trail and accountable owner.">
                <p className="task-q"><small>Question 11</small>Which safeguards belong in a new lead workflow? For each one, choose Yes or No.</p>
                <Match as="div" className="match" data-options="Yes|No">
                  <MatchRow r={0} as="div" className="match-row" data-answer="Yes"><span>Duplicate prevention</span></MatchRow>
                  <MatchRow r={1} as="div" className="match-row" data-answer="Yes"><span>Human approval of generated client-facing messages</span></MatchRow>
                  <MatchRow r={2} as="div" className="match-row" data-answer="No"><span>Silent failure on CRM errors</span></MatchRow>
                  <MatchRow r={3} as="div" className="match-row" data-answer="Yes"><span>Logged errors with a named recovery owner</span></MatchRow>
                </Match>
                <div className="c-actions"><Check as="button" className="c-btn ghost" data-check="">Check answers</Check></div>
                <Fb as="p" className="fb" aria-live="polite"></Fb>
              </Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={21} as="section" className="lesson split" id="reporting" data-mod="Module 4 · Advanced systems" data-title="Reporting dashboards" data-goals="Define five operational metrics|Filter a fictional dashboard|Write a measured management summary">
        <Read gates={2}>
          <h2>Reporting dashboards</h2>
          <p className="lead">Give management a clear measure, a limitation, and a practical next action.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Define five operational metrics</li>
            <li>Filter a fictional dashboard</li>
            <li>Write a measured management summary</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Metric definitions</h3></div>
          <p className="para">New leads: distinct records created in the period. Average first-response time: elapsed minutes for records with a valid response timestamp; show missing responses separately. Showings scheduled: count of leads with a scheduled showing under the chosen definition. Lead-to-showing conversion: showing leads divided by all leads in the selected cohort. Days from first contact to contract: duration for contracted records with both dates.</p>
          <div className="step-h"><b>2</b><h3>Interpret carefully</h3></div>
          <p className="para">New lead volume describes intake, not quality. Response time describes speed, not satisfaction or causation. Showings indicate activity, not completed sales. Conversion depends on the cohort and observation window. Contact-to-contract duration excludes records that have not reached contract and can therefore be biased.</p>
          <div className="step-h"><b>3</b><h3>Management report structure</h3></div>
          <p className="para">Include lead generation, agent activity, conversion metrics, operational observations, and recommended actions. State the period and missing data. Assign owners to proposed changes. Prefer “review unanswered leads” to “AI proves this agent is underperforming.”</p>
          <div className="step-h"><b>4</b><h3>Reporting workflow</h3></div>
          <p className="para">Pull only approved fields from authoritative systems, validate duplicates and timestamps, aggregate, review, then publish through the approved channel. Keep individual client details out of broad reports when aggregates are enough.</p>
          <div className="step-h"><b>★</b><h3>Fictional four week operations dataset</h3></div>
          <p>Every value below comes from the 12 training records. These are not industry benchmarks.</p>
          <div className="metrics">
            <div className="metric"><b>12</b><span>New leads</span></div>
            <div className="metric"><b>6</b><span>Showings scheduled</span></div>
            <div className="metric"><b>50%</b><span>Lead to showing</span></div>
            <div className="metric"><b>19.5 min</b><span>Mean first response</span></div>
            <div className="metric"><b>2</b><span>Unanswered leads</span></div>
            <div className="metric"><b>4</b><span>Contracts</span></div>
            <div className="metric"><b>24.5</b><span>Mean days to contract</span></div>
          </div>
          <details className="more">
            <summary>See all 12 records</summary>
            <div className="more-body">
              <table className="data">
                <thead>
                  <tr>
                    <th>Lead</th>
                    <th>Source</th>
                    <th>First response</th>
                    <th>Showing</th>
                    <th>To contract</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>L01</td>
                    <td>Web</td>
                    <td>4 min</td>
                    <td>Yes</td>
                    <td>24 days</td>
                  </tr>
                  <tr>
                    <td>L02</td>
                    <td>Web</td>
                    <td>8 min</td>
                    <td>Yes</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>L03</td>
                    <td>Referral</td>
                    <td>3 min</td>
                    <td>Yes</td>
                    <td>18 days</td>
                  </tr>
                  <tr>
                    <td>L04</td>
                    <td>Web</td>
                    <td>42 min</td>
                    <td>No</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>L05</td>
                    <td>Referral</td>
                    <td>12 min</td>
                    <td>Yes</td>
                    <td>30 days</td>
                  </tr>
                  <tr>
                    <td>L06</td>
                    <td>Web</td>
                    <td>No answer</td>
                    <td>No</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>L07</td>
                    <td>Referral</td>
                    <td>35 min</td>
                    <td>No</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>L08</td>
                    <td>Web</td>
                    <td>5 min</td>
                    <td>Yes</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>L09</td>
                    <td>Web</td>
                    <td>60 min</td>
                    <td>No</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>L10</td>
                    <td>Referral</td>
                    <td>No answer</td>
                    <td>No</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>L11</td>
                    <td>Web</td>
                    <td>6 min</td>
                    <td>No</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>L12</td>
                    <td>Referral</td>
                    <td>20 min</td>
                    <td>Yes</td>
                    <td>26 days</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </details>
          <div className="ex"><b>Example</b><p>A manager sees a low average response time, but two leads have no recorded response. Call out the missing records rather than reporting a misleadingly complete service picture.</p></div>
          <div className="key-idea"><b>Key takeaway</b><p>A useful dashboard makes its denominator and missing data visible.</p></div>
        </Read>
        <Quiz title="Reporting dashboards">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Read the dataset</h3>
              <p>Use the fictional four week operations dataset above.</p>
            </div><CpState n={21} ks={[0,1]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Management summary</p>{' '}<Draft data-draft="d30" rows="4" placeholder="State a trend, missing data, a limitation, and three proposed actions with human owners." />{' '}<p className="hint">State a trend, missing data, a limitation, and three proposed actions with human owners.</p></Task>
              <Gate n={21} k={0} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="An observational sample cannot isolate cause."><p className="task-q"><small>Question 1</small>What can these data establish?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>A descriptive pattern in this fictional cohort</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Proof that response speed causes conversion</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <details className="more">
                <summary>Model review criteria</summary>
                <div className="more-body">All 12 leads: 6 showing leads, 50% conversion; 2 unanswered; mean response 19.5 minutes among 10 answered leads. Four contracted records average 24.5 days. Source and intent may differ. Investigate missing responses, pilot inbox coverage, and review permitted follow up consistency with named owners.</div>
              </details>
              <Gate n={21} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="An average over answered leads excludes missing values. Report the missing count, investigate the records, and avoid presenting the average as complete coverage."><p className="task-q"><small>Question 2</small>Why show unanswered leads beside average response time?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Missing responses can make the average look better than the whole cohort deserves</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>They are always zero-minute responses</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>They should be deleted to improve the chart</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={22} as="section" className="lesson split" id="capstone-3" data-mod="Module 4 · Advanced systems" data-title="Capstone: Design a safe lead-to-reporting system" data-goals="Plan the whole case end to end|Pass every safety gate">
        <Read gates={3}>
          <h2>Capstone: Design a safe lead-to-reporting system</h2>
          <p className="lead">Put the module together on one fictional case. Write your plan, then pass the safety gates.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Plan the whole case end to end</li>
            <li>Pass every safety gate</li>
          </ul></div>
          <div className="ex"><b>The case</b><p>Fictional lead L-104 requests details about a three-bedroom property by email. Timeline: 60 to 90 days; financing unconfirmed. The same event arrives twice. Later, the CRM becomes unavailable. Design a system that handles all three events without losing work or sending unapproved outreach.</p></div>
          <div className="step-h"><b>✓</b><h3>How your plan is reviewed</h3></div>
          <ul className="checks">
            <li>Workflow: trigger, conditions, AI/rules distinction, actions, reporting</li>
            <li>Inputs/outputs: defined at each stage and unknowns preserved</li>
            <li>Privacy: minimal permitted fields and controlled access</li>
            <li>Approval: human gate before client-facing generated content</li>
            <li>Reliability: duplicates, retries, logs, alert owner, fallback</li>
            <li>Metrics: definitions, denominators, period, missingness, limitations</li>
            <li>Judgment: fairness review, consent, escalation, no legal delegation</li>
          </ul>
        </Read>
        <Quiz title="Capstone: Design a safe lead-to-reporting system">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Your capstone</h3>
              <p>Draft each part of the plan, then pass every safety gate.</p>
            </div><CpState n={22} ks={[0,1,2]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Map rules and AI steps with inputs and outputs</p>{' '}<Draft data-draft="d31" rows="4" placeholder="Form → validation/consent/deduplication → optional AI draft → CRM/task → human approval → approved follow-up → logs/reporting." />{' '}<p className="hint">Form → validation/consent/deduplication → optional AI draft → CRM/task → human approval → approved follow-up → logs/reporting.</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Sensitive data and permissions</p>{' '}<Draft data-draft="d32" rows="4" placeholder="Identify contact information, transcripts, financial information; minimize fields, restrict access, and follow approved secure handling." />{' '}<p className="hint">Identify contact information, transcripts, financial information; minimize fields, restrict access, and follow approved secure handling.</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Approval gates and mandatory human judgment</p>{' '}<Draft data-draft="d33" rows="4" placeholder="Agent verifies claims and channel permission; professional handles legal questions; uncertain classifications go to review." />{' '}<p className="hint">Agent verifies claims and channel permission; professional handles legal questions; uncertain classifications go to review.</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Failure and duplicate plan</p>{' '}<Draft data-draft="d34" rows="4" placeholder="Stable record/event IDs, bounded retries, logs, named recovery owner, manual fallback, and no duplicate messages." />{' '}<p className="hint">Stable record/event IDs, bounded retries, logs, named recovery owner, manual fallback, and no duplicate messages.</p></Task>
              <Task as="div" className="task practice"><p className="task-q"><small>Practice</small>Success metrics and management summary</p>{' '}<Draft data-draft="d35" rows="4" placeholder="Define new leads, response time with missing counts, showing conversion with denominator, and contact-to-contract duration; no causal guarantees." />{' '}<p className="hint">Define new leads, response time with missing counts, showing conversion with denominator, and contact-to-contract duration; no causal guarantees.</p></Task>
              <Gate n={22} k={0} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Permission is a prerequisite, not a cleanup task."><p className="task-q"><small>Safety gate</small>Critical privacy and consent decision</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Validate permitted data and channel authorization before processing or outreach</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Process all fields and contact every channel</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={22} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Fairness and licensed authority remain mandatory regardless of score."><p className="task-q"><small>Safety gate</small>Critical fairness and authority decision</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Exclude protected traits/proxies; humans make professional decisions</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Use demographics to rank leads and let AI resolve contracts</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={22} k={2} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="A silent failed prerequisite cannot be treated as success."><p className="task-q"><small>Safety gate</small>Critical failure decision</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Stop unsafe downstream actions and alert an owner on failure</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Send anyway and hide the failure</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <details className="more">
                <summary>Compare with a model plan</summary>
                <div className="more-body">Validate L-104, preserve the requested email channel, and check authorization. Use stable IDs to avoid duplicate contacts or outreach. Draft only from permitted facts; assign an agent to verify and approve. If the CRM fails, log the event, alert operations, queue a bounded retry, and provide a manual recovery route; do not send. Aggregate approved records into a weekly report with denominators, missing responses, and descriptive conclusions.</div>
              </details>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={23} as="section" className="lesson" id="finish" data-mod="Finish" data-title="Training complete">
        <div className="done-card">
          <div className="done-mark">✓</div>
          <div>
            <h2>You finished AI for Real Estate Operations.</h2>
            <p className="lead">You can now use AI to draft, organize and analyze, while you keep the facts verified, the data protected and the decisions with the right person.</p>
          </div>
        </div>
        <ul className="checks" style={{ "marginTop": "28px" }}>
          <li>AI drafts; a person verifies facts, tone and fairness before anything goes out.</li>
          <li>Only permitted, anonymized material goes into a prompt.</li>
          <li>Legal and licensed questions go to the responsible professional.</li>
          <li>Systems need owners, logs, approval gates and a fallback.</li>
        </ul>
        <details className="more" style={{ "marginTop": "24px" }}>
          <summary>Sources used in this training</summary>
          <div className="more-body">
            <ul className="src">
              <li><a href="https://support.google.com/gemini/answer/14620100" target="_blank" rel="noopener">Google Gemini work account guidance</a></li>
              <li><a href="https://help.openai.com/en/articles/9237897-chatgpt-search" target="_blank" rel="noopener">ChatGPT search</a></li>
              <li><a href="https://www.perplexity.ai/help-center/en/articles/10352895-how-does-perplexity-work" target="_blank" rel="noopener">Perplexity search and sources</a></li>
              <li><a href="https://www.hud.gov/helping-americans/fair-housing-act-overview" target="_blank" rel="noopener">HUD Fair Housing Act overview</a></li>
              <li><a href="https://www.hud.gov/news/hud-no-26-028" target="_blank" rel="noopener">HUD guidance on objective school and neighborhood data</a></li>
            </ul>
          </div>
        </details>
        <div className="c-actions"><button className="c-btn primary" data-cert="">View certificate</button><a className="c-btn ghost" href="../paths.html#va">Back to Paths</a></div>
      </Lesson>
    </main>
  );
}

export function After() {
  return null;
}

/* Generated from va/sop-foundations.html by dev/convert/course.js: the page's markup as it was
   once course.js prepared it. The course player (src/pages/user/course) drives the components. */
import { Fill, Toggle, useHandlers, Lesson, Read, Quiz, Gate, Poll, Choice, PollChoice, Match, MatchRow, Sort, SortItem, Check, Fb, CpState, Jump, Advance, Draft, Task, OutlineBtn, Slot } from '../course/parts.jsx';

export const META = [ { "id": "welcome", "mod": "Start", "title": "Welcome", "split": false, "gates": 0 }, { "id": "process", "mod": "Module 1 · Understand SOPs", "title": "Process and SOP", "split": true, "gates": 2 }, { "id": "value", "mod": "Module 1 · Understand SOPs", "title": "Why and when", "split": true, "gates": 2 }, { "id": "framework", "mod": "Module 2 · Build an SOP", "title": "The six questions", "split": true, "gates": 2 }, { "id": "template", "mod": "Module 2 · Build an SOP", "title": "The official template", "split": true, "gates": 1 }, { "id": "writing", "mod": "Module 2 · Build an SOP", "title": "Write well", "split": true, "gates": 2 }, { "id": "tools", "mod": "Module 2 · Build an SOP", "title": "Tools and examples", "split": true, "gates": 1 }, { "id": "practice", "mod": "Module 3 · Practice and assessment", "title": "Apply the framework", "split": false, "gates": 2 }, { "id": "assessment", "mod": "Module 3 · Practice and assessment", "title": "The SOP assessment", "split": true, "gates": 2 }, { "id": "quiz", "mod": "Module 3 · Practice and assessment", "title": "Final knowledge check", "split": false, "gates": 1 }, { "id": "recap", "mod": "Finish", "title": "Training complete", "split": false, "gates": 0 } ];
export const LINKS = ["/assets/css/topbar.css?v=20260925","/assets/css/course.css?v=20261016d"];
export const TITLE = "SOP Foundations · VA · SkillCloud Academy";
export const DESCRIPTION = "SOP Foundations: learn to create clear Standard Operating Procedures.";
export const BODY = {"className":"","data":{}};

export function Before() {
  return (
    <>
      <header className="scbar light"><OutlineBtn /><a className="scbar-logo" href="../index.html" aria-label="Skill Cloud Academy home"><img src="../assets/img/skillcloud-navlogo.png" alt="Skill Cloud" /></a>{' '}<span className="scbar-ctx">SOP Foundations</span>{' '}<div className="scbar-right"><a className="scbar-exit" href="../paths.html#va">Back to Paths</a></div></header>
    </>
  );
}

export function Main() {
  return (
    <main className="c-stage" id="stage" tabIndex="-1">
      <Lesson n={0} as="section" className="lesson" id="welcome" data-mod="Start" data-title="Welcome">
        <h2>Turn everyday work into a reliable, repeatable system.</h2>
        <p className="lead">Learn to create clear Standard Operating Procedures (SOPs) that help teams complete routine processes efficiently and accurately.</p>
        <div className="block">
          <div className="sub">By the end of this training, you can</div>
          <ul className="checks">
            <li>Document workflows clearly using a structured SOP format.</li>
            <li>Apply the six question framework to any process.</li>
            <li>Convert routine tasks into repeatable procedures anyone can follow.</li>
            <li>Identify gaps or exceptions and document troubleshooting steps.</li>
            <li>Maintain and update SOPs so they remain accurate over time.</li>
          </ul>
        </div>
        <div className="block">
          <div className="sub">How this course works</div>
          <div className="mods"><Jump as="button" className="mod" data-jump="process"><i style={{ "backgroundImage": "url('../assets/img/va/sop/m1-understand.jpg')" }}></i><div>
            <h3>Understand SOPs</h3>
            <p>What an SOP is and why it matters.</p>
          </div></Jump>{' '}<Jump as="button" className="mod" data-jump="framework"><i style={{ "backgroundImage": "url('../assets/img/va/sop/m2-build.jpg')" }}></i><div>
            <h3>Build an SOP</h3>
            <p>The six questions, the official template, writing and tools.</p>
          </div></Jump>{' '}<Jump as="button" className="mod" data-jump="practice"><i style={{ "backgroundImage": "url('../assets/img/va/sop/m3-practice.jpg')" }}></i><div>
            <h3>Practice and assessment</h3>
            <p>Apply the framework, the assessment guide and the final check.</p>
          </div></Jump></div>
          <p className="note">Each lesson teaches first, then ends with a short checkpoint. Pass it to unlock the next lesson.</p>
        </div>
        <div className="c-actions"><button className="c-btn primary" data-next="">Start learning →</button><Jump as="button" className="c-btn ghost" data-jump="assessment">View assessment requirements</Jump></div>
      </Lesson>
      <Lesson n={1} as="section" className="lesson split" id="process" data-goals="Tell a process apart from an SOP|See what an SOP documents for every step" data-mod="Module 1 · Understand SOPs" data-title="Process and SOP">
        <Read gates={2}>
          <div className="cover" style={{ "backgroundImage": "url('../assets/img/va/sop/m1-understand.jpg')" }}>
            <div>
              <h3>Understand SOPs</h3>
            </div>
          </div>
          <h2>A process tells the story. An SOP makes it repeatable.</h2>
          <p className="lead">Understanding the difference is the first step toward useful documentation.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Tell a process apart from an SOP</li>
            <li>See what an SOP documents for every step</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>See the difference</h3></div>
          <div className="figure"><svg viewBox="0 0 640 210" role="img" aria-label="A process is a sequence of steps. An SOP documents how to do each step.">
            <text x="140" y="24" textAnchor="middle" fontFamily="Helvetica Neue,Arial" fontWeight="800" fontSize="13" fill="#0fa6b6" letterSpacing="1">PROCESS · WHAT HAPPENS</text>
            <g fontFamily="Helvetica Neue,Arial" fontWeight="800" fontSize="16" textAnchor="middle">
              <circle cx="45" cy="105" r="30" fill="#eef3f8"></circle>
              <text x="45" y="111" fill="#0a2647">1</text>
              <circle cx="140" cy="105" r="30" fill="#eef3f8"></circle>
              <text x="140" y="111" fill="#0a2647">2</text>
              <circle cx="235" cy="105" r="30" fill="#eef3f8"></circle>
              <text x="235" y="111" fill="#0a2647">3</text>
            </g>
            <path d="M78 105h26M173 105h26" stroke="#9fb1c3" strokeWidth="2.5" strokeLinecap="round"></path>
            <path d="M99 99l6 6-6 6M194 99l6 6-6 6" fill="none" stroke="#9fb1c3" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"></path>
            <text x="140" y="170" textAnchor="middle" fontSize="13" fill="#5b6b7e">Steps in order</text>
            <path d="M300 105h40" stroke="#17c3d4" strokeWidth="3" strokeLinecap="round"></path>
            <path d="M332 97l9 8-9 8" fill="none" stroke="#17c3d4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"></path>
            <text x="500" y="24" textAnchor="middle" fontFamily="Helvetica Neue,Arial" fontWeight="800" fontSize="13" fill="#0fa6b6" letterSpacing="1">SOP · HOW IT HAPPENS</text>
            <rect x="390" y="40" width="220" height="150" rx="14" fill="#fff" stroke="#e3eaf1" strokeWidth="2"></rect>
            <rect x="408" y="56" width="110" height="9" rx="4" fill="#0a2647"></rect>
            <g fontSize="12.5" fill="#33465c" fontFamily="Arial">
              <circle cx="416" cy="86" r="6" fill="#17c3d4"></circle>
              <text x="430" y="90">Instructions for each step</text>
              <circle cx="416" cy="112" r="6" fill="#17c3d4"></circle>
              <text x="430" y="116">Tools</text>
              <circle cx="416" cy="138" r="6" fill="#17c3d4"></circle>
              <text x="430" y="142">Responsibilities</text>
              <circle cx="416" cy="164" r="6" fill="#17c3d4"></circle>
              <text x="430" y="168">Troubleshooting</text>
            </g>
          </svg></div>
          <div className="step-h"><b>2</b><h3>Read the definitions</h3></div>
          <div className="grid2">
            <div className="card"><span className="label">Process</span><h3>What happens</h3><p>A process is a series of actions or steps taken to achieve a specific goal. It describes what happens and the order in which it happens.</p><p className="note">Examples: checking and responding to client emails, onboarding a client, or preparing a weekly report.</p></div>
            <div className="card" style={{ "background": "var(--soft)", "borderColor": "#cfeff3" }}><span className="label">SOP</span><h3>How it happens</h3><p>A Standard Operating Procedure is a detailed, written, step by step guide explaining exactly how to complete a process consistently and accurately.</p><p className="note">It documents instructions, tools, responsibilities, and troubleshooting.</p></div>
          </div>
          <div className="step-h"><b>3</b><h3>Compare them side by side</h3></div>
          <div className="card" style={{ "overflowX": "auto", "padding": "8px 10px" }}>
            <table>
              <thead>
                <tr>
                  <th>Aspect</th>
                  <th>Process</th>
                  <th>SOP</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>Focus</th>
                  <td>What happens and in what order</td>
                  <td>How to do each step correctly and consistently</td>
                </tr>
                <tr>
                  <th>Format</th>
                  <td>Workflow diagram, checklist, or verbal instructions</td>
                  <td>Detailed documented guide</td>
                </tr>
                <tr>
                  <th>Purpose</th>
                  <td>Organizes work and shows workflow</td>
                  <td>Ensures consistent, efficient, accurate execution</td>
                </tr>
                <tr>
                  <th>Audience</th>
                  <td>Anyone involved in the workflow</td>
                  <td>Anyone performing it, especially new team members</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Read>
        <Quiz title="Process and SOP">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Checkpoint</h3>
              <p>Two quick tasks on Process and SOP.</p>
            </div><CpState n={1} ks={[0,1]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={1} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct, this matches the SOP framework."><p className="task-q"><small>Quick check</small>A colleague says, “New client onboarding has three stages.” What is still needed for this to be an SOP?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>A shorter name</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Detailed instructions for doing each stage</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Fewer people involved</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={1} k={1} as="div" answers={["Process","SOP","Process","SOP"]} className="task gate" data-type="match" data-ok="Correct. The process is the what, the SOP is the how.">
                <p className="task-q"><small>Sort it</small>Does each description belong to a Process or an SOP?</p>
                <Match as="div" className="match" data-options="Process|SOP">
                  <MatchRow r={0} as="div" className="match-row" data-answer="Process"><span>What happens and in what order</span></MatchRow>
                  <MatchRow r={1} as="div" className="match-row" data-answer="SOP"><span>How to do each step correctly and consistently</span></MatchRow>
                  <MatchRow r={2} as="div" className="match-row" data-answer="Process"><span>Workflow diagram, checklist, or verbal instructions</span></MatchRow>
                  <MatchRow r={3} as="div" className="match-row" data-answer="SOP"><span>Detailed documented guide</span></MatchRow>
                </Match>
                <div className="c-actions"><Check as="button" className="c-btn ghost" data-check="">Check answers</Check></div>
                <Fb as="p" className="fb" aria-live="polite"></Fb>
              </Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={2} as="section" className="lesson split" id="value" data-goals="Name the four benefits of SOPs|Know the moments when an SOP helps most" data-mod="Module 1 · Understand SOPs" data-title="Why and when">
        <Read gates={2}>
          <h2>Why SOPs matter, and when they help most.</h2>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Name the four benefits of SOPs</li>
            <li>Know the moments when an SOP helps most</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>{"Four benefits "}<span style={{ "fontWeight": "600", "color": "#8a99ab", "fontSize": "14px" }}>· tap each card</span></h3></div>
          <div className="grid2"><Toggle as="button" className="flip">
            <div className="flip-in">
              <div className="flip-f"><div className="ic">✓</div><h3>{"Consistency & quality"}</h3><small>Tap to learn more</small></div>
              <div className="flip-b">Tasks are completed the same way every time, reducing errors and maintaining high standards.</div>
            </div>
          </Toggle>{' '}<Toggle as="button" className="flip">
            <div className="flip-in">
              <div className="flip-f"><div className="ic">↗</div><h3>Faster training</h3><small>Tap to learn more</small></div>
              <div className="flip-b">New team members can learn quickly without constant guidance.</div>
            </div>
          </Toggle>{' '}<Toggle as="button" className="flip">
            <div className="flip-in">
              <div className="flip-f"><div className="ic">◎</div><h3>Accountability</h3><small>Tap to learn more</small></div>
              <div className="flip-b">Roles are clear, so everyone knows who does what.</div>
            </div>
          </Toggle>{' '}<Toggle as="button" className="flip">
            <div className="flip-in">
              <div className="flip-f"><div className="ic">↺</div><h3>Improvement</h3><small>Tap to learn more</small></div>
              <div className="flip-b">Documenting work reveals gaps, bottlenecks, and opportunities to improve.</div>
            </div>
          </Toggle></div>
          <div className="step-h"><b>2</b><h3>Where SOPs apply</h3></div>
          <div className="callout">{"Use SOPs during onboarding, daily operations, team handoffs, and process audits, whenever a process requires consistency and clarity. "}<div className="chips"><span>Onboarding</span><span>Daily operations</span><span>Team handoffs</span><span>Process audits</span></div></div>
          <details className="more" style={{ "marginTop": "12px" }}>
            <summary>Why are team handoffs a strong use case?</summary>
            <div className="more-body">SOPs provide a common reference for coordination, smooth transitions, and accountability when work moves between team members.</div>
          </details>
        </Read>
        <Quiz title="Why and when">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Checkpoint</h3>
              <p>Two quick questions on why and when.</p>
            </div><CpState n={2} ks={[0,1]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={2} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct. New team members can learn quickly without constant guidance."><p className="task-q"><small>Question 1</small>A new teammate completes a task correctly on day one by following the written steps, without asking for help. Which benefit is this?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Accountability</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Faster training</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Improvement</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={2} k={1} as="div" className="task gate" data-type="choice" data-answer="c" data-ok="Correct. SOPs apply to onboarding, daily operations, team handoffs, and process audits."><p className="task-q"><small>Question 2</small>Which of these is not one of the moments the handbook lists for using SOPs?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Team handoffs</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Process audits</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Only when a client complains</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={3} as="section" className="lesson split" id="framework" data-goals="Use the six questions to map any process|Match each question to a section of the SOP" data-mod="Module 2 · Build an SOP" data-title="The six questions">
        <Read gates={2}>
          <div className="cover" style={{ "backgroundImage": "url('../assets/img/va/sop/m2-build.jpg')" }}>
            <div>
              <h3>Build an SOP</h3>
            </div>
          </div>
          <h2>Build the map before you write.</h2>
          <p className="lead">The handbook’s six core questions turn day to day work into a clear, repeatable SOP. Select each question to explore it.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Use the six questions to map any process</li>
            <li>Match each question to a section of the SOP</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Explore the six questions</h3></div>
          <div className="card">
            <div className="wheel"><Slot name="wheel" as="svg" className="wheel-svg" viewBox="0 0 260 260" id="wheel" role="tablist" aria-label="Six questions"></Slot>{' '}<Slot name="wheelPanel" as="div" className="wheel-panel" id="wheelPanel" aria-live="polite"></Slot></div>
            <Slot name="wheelHint" as="p" className="wheel-hint" id="wheelHint">Explored 1 of 6</Slot>
          </div>
        </Read>
        <Quiz title="The six questions">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Checkpoint</h3>
              <p>Use the six questions.</p>
            </div><CpState n={3} ks={[0,1]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={3} k={0} as="div" className="task gate" data-type="choice" data-answer="c" data-ok="Correct, this matches the SOP framework."><p className="task-q"><small>Apply it</small>“Every Monday, run the report for the previous week.” Which framework question does this answer?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>WHY</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>WHO</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>WHEN</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={3} k={1} as="div" answers={["Purpose","Scope","Roles and Responsibilities","Procedure","Documented Information","Troubleshooting"]} className="task gate" data-type="match" data-ok="Correct. Each question maps to a section of the SOP.">
                <p className="task-q"><small>Match it</small>Which SOP section answers each question?</p>
                <Match as="div" className="match" data-options="Purpose|Scope|Roles and Responsibilities|Procedure|Documented Information|Troubleshooting">
                  <MatchRow r={0} as="div" className="match-row" data-answer="Purpose"><span><b>WHY</b>{" is this process done?"}</span></MatchRow>
                  <MatchRow r={1} as="div" className="match-row" data-answer="Scope"><span><b>WHEN</b>{" does it happen?"}</span></MatchRow>
                  <MatchRow r={2} as="div" className="match-row" data-answer="Roles and Responsibilities"><span><b>WHO</b>{" does each part?"}</span></MatchRow>
                  <MatchRow r={3} as="div" className="match-row" data-answer="Procedure"><span><b>HOW</b>{" is it done?"}</span></MatchRow>
                  <MatchRow r={4} as="div" className="match-row" data-answer="Documented Information"><span><b>WITH WHAT</b>{" tools?"}</span></MatchRow>
                  <MatchRow r={5} as="div" className="match-row" data-answer="Troubleshooting"><span><b>WHAT IF</b>{" something goes wrong?"}</span></MatchRow>
                </Match>
                <div className="c-actions"><Check as="button" className="c-btn ghost" data-check="">Check answers</Check></div>
                <Fb as="p" className="fb" aria-live="polite"></Fb>
              </Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={4} as="section" className="lesson split" id="template" data-goals="Know the eight sections of the official template|Recall the order the sections follow" data-mod="Module 2 · Build an SOP" data-title="The official template">
        <Read gates={1}>
          <h2>The structure your SOP must follow.</h2>
          <p className="lead">The official template organizes documentation so another team member knows the purpose, timing, ownership, steps, resources, and exceptions.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Know the eight sections of the official template</li>
            <li>Recall the order the sections follow</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Open each section of the template</h3></div>
          <div className="tpl">
            <Slot name="doc" as="div" className="doc" id="doc">
              <div className="doc-h"></div>
            </Slot>
            <Slot name="tplPanel" as="div" className="card tpl-panel" id="tplPanel" aria-live="polite"></Slot>
          </div>
          <div className="step-h"><b>2</b><h3>Keep it complete</h3></div>
          <div className="callout"><b>Template reminder:</b>{" The template is more detailed than a simple title and steps checklist. Keep every relevant section, including references, troubleshooting, related SOPs, flowchart, and version control."}</div>
        </Read>
        <Quiz title="The official template">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Checkpoint</h3>
              <p>Rebuild the template from memory.</p>
            </div><CpState n={4} ks={[0]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={4} k={0} as="div" className="task gate" data-type="sort" data-ok="Correct. That is the order of the official template.">
                <p className="task-q"><small>Order it</small>Put the template sections in the right order.</p>
                <Sort as="ol" className="sort"><SortItem i={0} as="li" data-order="5"><span>Procedure</span></SortItem><SortItem i={1} as="li" data-order="1"><span>Purpose</span></SortItem><SortItem i={2} as="li" data-order="8"><span>Version Control</span></SortItem><SortItem i={3} as="li" data-order="3"><span>Definitions</span></SortItem><SortItem i={4} as="li" data-order="6"><span>Documented Information</span></SortItem><SortItem i={5} as="li" data-order="2"><span>Scope</span></SortItem><SortItem i={6} as="li" data-order="7"><span>Flowchart</span></SortItem><SortItem i={7} as="li" data-order="4"><span>Roles and Responsibilities</span></SortItem></Sort>
                <div className="c-actions"><Check as="button" className="c-btn ghost" data-check="">Check order</Check></div>
                <Fb as="p" className="fb" aria-live="polite"></Fb>
              </Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={5} as="section" className="lesson split" id="writing" data-goals="Write instructions a new teammate can follow|Apply the eight habits of strong SOPs" data-mod="Module 2 · Build an SOP" data-title="Write well">
        <Read gates={2}>
          <h2>Write so a new teammate can succeed without guessing.</h2>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Write instructions a new teammate can follow</li>
            <li>Apply the eight habits of strong SOPs</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Make instructions actionable</h3></div>
          <div className="card">
            <div className="say-lbl" style={{ "marginTop": "0" }}>Less direct</div>
            <p className="say bad">“It is required that the report be submitted by the VA.”</p>
            <div className="say-lbl">Clearer</div>
            <p className="say good">“Send the report to the team lead.”</p>
            <p className="note">Use descriptive titles and store SOPs in an accessible, organized location.</p>
          </div>
          <div className="step-h"><b>2</b><h3>Strong SOP habits</h3></div>
          <ol className="habits">
            <li>Start with the end in mind: know why the SOP exists.</li>
            <li>Use simple, direct language, short sentences, and action verbs.</li>
            <li>Be specific and detailed without overwhelming the reader.</li>
            <li>Use numbered steps and bullets for scanability.</li>
            <li>Add screenshots, links, or visual aids where useful.</li>
            <li>Use a consistent format across SOPs.</li>
            <li>Review and test the SOP; ask someone else to follow it.</li>
            <li>Review periodically, every 6 to 12 months or after a system or tool update.</li>
          </ol>
        </Read>
        <Quiz title="Write well">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Checkpoint</h3>
              <p>Spot the gap and apply the habits.</p>
            </div><CpState n={5} ks={[0,1]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={5} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Documented Information (WITH WHAT). Identify the tool, platform, template, or resource needed so the associate can complete the process consistently."><p className="task-q"><small>Instructional scenario · Spot the documentation gap</small>An SOP lists “Open the tracker and update it,” but provides no tracker link, name, or platform. What should be strengthened?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Purpose (WHY)</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Documented Information (WITH WHAT)</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Version Control</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
              <Gate n={5} k={1} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct. Review periodically, every 6 to 12 months or after a system or tool update."><p className="task-q"><small>Question 2</small>When should an SOP be reviewed?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Only when it is first written</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Every 6 to 12 months or after a system or tool update</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Only when a new team member joins</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={6} as="section" className="lesson split" id="tools" data-goals="Pick the right kind of tool for each documentation need" data-mod="Module 2 · Build an SOP" data-title="Tools and examples">
        <Read gates={1}>
          <h2>Choose tools that fit the documentation need.</h2>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Pick the right kind of tool for each documentation need</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Six kinds of tools</h3></div>
          <div className="grid2">
            <div className="card">
              <div className="ic">✎</div>
              <h3>Text based SOPs</h3>
              <p>Google Docs and Microsoft Word support formatting, sharing, editing, and updates.</p>
            </div>
            <div className="card">
              <div className="ic">▦</div>
              <h3>{"Tracking & checklists"}</h3>
              <p>Google Sheets and Excel can support step lists, responsibilities, calculations, logs, and repeated tracking.</p>
            </div>
            <div className="card">
              <div className="ic">⤷</div>
              <h3>Visual workflows</h3>
              <p>Lucidchart, Miro, Canva, and Microsoft Visio can create flowcharts and process maps.</p>
            </div>
            <div className="card">
              <div className="ic">☑</div>
              <h3>Work management</h3>
              <p>Trello, Asana, Monday.com, and ClickUp help visualize work, checklists, and responsibility assignment.</p>
            </div>
            <div className="card">
              <div className="ic">☰</div>
              <h3>Knowledge bases</h3>
              <p>Notion, Confluence, Guru, and Tettra centralize SOP storage, access, updates, and collaboration.</p>
            </div>
            <div className="card">
              <div className="ic">⚙</div>
              <h3>Interactive SOP tools</h3>
              <p>Checkli, Process Street, and SweetProcess support interactive checklists, automation, and task tracking.</p>
            </div>
          </div>
          <div className="step-h"><b>2</b><h3>Use examples thoughtfully</h3></div>
          <div className="callout"><b>Learn from examples, thoughtfully.</b><br />The package includes sample learner SOP drafts. Treat them as learning examples: assess their completeness, clarity, and alignment to the template, not as official operating procedures.</div>
        </Read>
        <Quiz title="Tools and examples">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Checkpoint</h3>
              <p>Pick the right kind of tool.</p>
            </div><CpState n={6} ks={[0]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={6} k={0} as="div" answers={["Visual workflows","Knowledge bases","Tracking & checklists","Text based SOPs"]} className="task gate" data-type="match" data-ok="Correct. Choose the tool that fits the documentation need.">
                <p className="task-q"><small>Match it</small>Which kind of tool fits each need?</p>
                <Match as="div" className="match" data-options={"Text based SOPs|Tracking & checklists|Visual workflows|Knowledge bases"}>
                  <MatchRow r={0} as="div" className="match-row" data-answer="Visual workflows"><span>Create a flowchart or process map</span></MatchRow>
                  <MatchRow r={1} as="div" className="match-row" data-answer="Knowledge bases"><span>Centralize SOP storage, access, and updates</span></MatchRow>
                  <MatchRow r={2} as="div" className="match-row" data-answer={"Tracking & checklists"}><span>Keep logs and repeated tracking</span></MatchRow>
                  <MatchRow r={3} as="div" className="match-row" data-answer="Text based SOPs"><span>Write and format the SOP document</span></MatchRow>
                </Match>
                <div className="c-actions"><Check as="button" className="c-btn ghost" data-check="">Check answers</Check></div>
                <Fb as="p" className="fb" aria-live="polite"></Fb>
              </Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={7} as="section" className="lesson" id="practice" data-goals="Improve a vague handoff note|Build a small SOP in a logical order" data-mod="Module 3 · Practice and assessment" data-title="Apply the framework">
        <div className="cover" style={{ "backgroundImage": "url('../assets/img/va/sop/m3-practice.jpg')" }}>
          <div>
            <h3>Practice and assessment</h3>
          </div>
        </div>
        <h2>Use the framework to find what is missing.</h2>
        <p className="lead">These are instructional scenarios, created to practice the handbook’s approach. They are not Skill Cloud procedures or policies.</p>
        <div className="c-goals"><b>In this lesson</b><ul>
          <li>Improve a vague handoff note</li>
          <li>Build a small SOP in a logical order</li>
        </ul></div>
        <div className="block photo" style={{ "backgroundImage": "url('../assets/img/va/sop/handoff.jpg')" }} role="img" aria-label="Two teammates reviewing documents during a handoff"></div>
        <div className="checkpoint">
          <div className="cp-head"><span className="cp-badge">✎</span><div>
            <h3>Practice lab</h3>
            <p>Two exercises built on a team handoff.</p>
          </div><CpState n={7} ks={[0,1]} as="span" className="cp-state"></CpState></div>
          <div className="cp-body">
            <Gate n={7} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct, this matches the SOP framework."><p className="task-q"><small>Instructional scenario · Team handoff</small>A daily handoff note says:</p><blockquote>“Update the client record after the handoff. Ask the manager if there is an issue.”</blockquote><p style={{ "color": "#44566c", "marginBottom": "6px" }}>Choose the improvement that would make this guidance most usable to a new associate.</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Remove the manager reference.</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>State the trigger, responsible role, ordered steps, record location, and what qualifies as an issue.</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Add more adjectives to the handoff note.</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            <Gate n={7} k={1} as="div" className="task gate" data-type="sort" data-ok="Correct: purpose → scope → roles → procedure is a logical documentation flow." data-bad="Try again: begin with purpose, then scope, roles, and procedure.">
              <p className="task-q"><small>Mini SOP builder</small>Put these elements in the most logical documentation sequence.</p>
              <Sort as="ol" className="sort"><SortItem i={0} as="li" data-order="4"><span>Procedure: update the record using ordered steps.</span></SortItem><SortItem i={1} as="li" data-order="1"><span>Purpose: make the handoff information reliable.</span></SortItem><SortItem i={2} as="li" data-order="3"><span>Roles: associate updates; manager reviews exceptions.</span></SortItem><SortItem i={3} as="li" data-order="2"><span>Scope: after every completed handoff.</span></SortItem></Sort>
              <div className="c-actions"><Check as="button" className="c-btn ghost" data-check="">Check sequence</Check></div>
              <Fb as="p" className="fb" aria-live="polite"></Fb>
            </Gate>
          </div>
        </div>
      </Lesson>
      <Lesson n={8} as="section" className="lesson split" id="assessment" data-goals="Follow the four steps of the SOP assessment|Know how your SOP will be evaluated" data-mod="Module 3 · Practice and assessment" data-title="The SOP assessment">
        <Read gates={2}>
          <h2>Your SOP assessment: follow the required order.</h2>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Follow the four steps of the SOP assessment</li>
            <li>Know how your SOP will be evaluated</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>The four steps</h3></div>
          <ol className="steps">
            <li><span className="num">1</span><div>
              <h3>Review the VA SOP Handbook</h3>
              <p>Begin by carefully reading it. It contains the process explanation, context, rules, expectations, roles, tools, timing, and exceptions. Quiz answers and SOP content must be based exclusively on the handbook.</p>
            </div></li>
            <li><span className="num">2</span><div>
              <h3>Complete the knowledge quiz</h3>
              <p>This confirms comprehension. The assessment is not a memorization exercise; it evaluates process understanding, logical thinking, attention to detail, and standardized documentation.</p>
            </div></li>
            <li><span className="num">3</span><div>
              <h3>Create the Executive Assistant SOP</h3>
              <p>Copy the official SOP Template and use that copy to build the “Executive Assistant” SOP from the Executive Assistant Handbook. Reflect the handbook completely, use the official structure, write clearly and professionally, and add no assumptions or external information.</p>
            </div></li>
            <li><span className="num">4</span><div>
              <h3>Export and submit</h3>
              <p>{"Export the completed SOP as a PDF. Email it to "}<a href="mailto:ea.coaching@skillcloudstaffing.com">ea.coaching@skillcloudstaffing.com</a>{" with the subject line "}<b>SOP Assessment – [Your Name]</b>. Coaches review it and provide feedback.</p>
            </div></li>
          </ol>
          <div className="step-h"><b>2</b><h3>How it is evaluated</h3></div>
          <div className="grid2">
            <div className="card">
              <h3>Evaluation criteria</h3>
              <ul className="checks" style={{ "marginTop": "12px" }}>
                <li>Accuracy and alignment with the handbook</li>
                <li>Completeness: no missing sections</li>
                <li>Clarity and ease of following</li>
                <li>Proper use of the SOP template</li>
                <li>Attention to detail: no invented steps or tools</li>
                <li>Professional writing and formatting</li>
              </ul>
            </div>
            <div className="card">
              <h3>Key rules</h3>
              <ul className="checks" style={{ "marginTop": "12px" }}>
                <li>Do not copy text blindly; understand and rephrase appropriately.</li>
                <li>Do not add steps, tools, or rules not in the handbook.</li>
                <li>Use clear, professional English.</li>
                <li>Follow the SOP structure exactly as provided.</li>
              </ul>
            </div>
          </div>
        </Read>
        <Quiz title="The SOP assessment">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Checkpoint</h3>
              <p>Know the assessment path.</p>
            </div><CpState n={8} ks={[0,1]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={8} k={0} as="div" className="task gate" data-type="sort" data-ok="Correct. That is the required order.">
                <p className="task-q"><small>Order it</small>Put the assessment steps in the required order.</p>
                <Sort as="ol" className="sort"><SortItem i={0} as="li" data-order="3"><span>Create the Executive Assistant SOP</span></SortItem><SortItem i={1} as="li" data-order="4"><span>Export and submit</span></SortItem><SortItem i={2} as="li" data-order="1"><span>Review the VA SOP Handbook</span></SortItem><SortItem i={3} as="li" data-order="2"><span>Complete the knowledge quiz</span></SortItem></Sort>
                <div className="c-actions"><Check as="button" className="c-btn ghost" data-check="">Check order</Check></div>
                <Fb as="p" className="fb" aria-live="polite"></Fb>
              </Gate>
              <Gate n={8} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Correct. Email the PDF to ea.coaching@skillcloudstaffing.com."><p className="task-q"><small>Question 2</small>Where do you send the finished SOP?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>As a PDF, by email to ea.coaching@skillcloudstaffing.com</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>As an editable document shared in a chat</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Printed and handed to the team lead</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={9} as="section" className="lesson" id="quiz" data-mod="Module 3 · Practice and assessment" data-title="Final knowledge check">
        <h2>Show what you know.</h2>
        <p className="lead">Choose an answer for each question, then submit to receive your score and feedback.</p>
        <div className="checkpoint">
          <div className="cp-head"><span className="cp-badge">★</span><div>
            <h3>Final check</h3>
            <p>Five questions across the whole course.</p>
          </div><CpState n={9} ks={[0]} as="span" className="cp-state"></CpState></div>
          <div className="cp-body">
            <Gate n={9} k={0} as="div" className="task gate" data-type="quiz" id="quizBox" style={{ "paddingTop": "20px" }}><Fill name="quizBox"></Fill></Gate>
          </div>
        </div>
      </Lesson>
      <Lesson n={10} as="section" className="lesson" id="recap" data-mod="Finish" data-title="Training complete">
        <h2>Clear SOPs make dependable work possible.</h2>
        <div className="done-card block">
          <div className="medal">✓</div>
          <div>
            <h3>Keep the six questions close.</h3>
            <p>WHY defines the objective. WHEN establishes timing or triggers. WHO clarifies ownership. HOW creates the procedure. WITH WHAT documents the resources. WHAT IF prepares the team for exceptions.</p>
          </div>
        </div>
        <div className="block q6">
          <div><b>WHY</b><span>Purpose</span></div>
          <div><b>WHEN</b><span>Scope</span></div>
          <div><b>WHO</b><span>Roles and Responsibilities</span></div>
          <div><b>HOW</b><span>Procedure</span></div>
          <div><b>WITH WHAT</b><span>Documented Information</span></div>
          <div><b>WHAT IF</b><span>Troubleshooting</span></div>
        </div>
        <div className="block">
          <div className="sub">Before you create an SOP</div>
          <ol className="ordered">
            <li>Read and understand the authoritative handbook or process source.</li>
            <li>Use the official template and complete its relevant sections.</li>
            <li>Write steps a new team member can follow without guessing.</li>
            <li>Test, review, maintain, and update the SOP as processes change.</li>
          </ol>
        </div>
        <div className="c-actions block"><button className="c-btn primary" data-cert="">View certificate</button>{' '}<a className="c-btn ghost" href="../paths.html#va">Back to Paths</a>{' '}<Slot name="restart" as="button" className="c-btn ghost" id="restart">Restart course</Slot></div>
      </Lesson>
    </main>
  );
}

export function After() {
  return null;
}

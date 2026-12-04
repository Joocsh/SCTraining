/* Generated from va/asana.html by dev/convert/course.js: the page's markup as it was
   once course.js prepared it. The course player (src/pages/user/course) drives the components. */
import { Fill, Toggle, useHandlers, Lesson, Read, Quiz, Gate, Poll, Choice, PollChoice, Match, MatchRow, Sort, SortItem, Check, Fb, CpState, Jump, Advance, Draft, Task, OutlineBtn, Slot } from '../course/parts.jsx';

export const META = [ { "id": "welcome", "mod": "Start", "title": "Welcome", "split": false, "gates": 0 }, { "id": "intro", "mod": "Module 1 · Get started", "title": "Introduction to Asana", "split": true, "gates": 1 }, { "id": "login", "mod": "Module 1 · Get started", "title": "Log in", "split": true, "gates": 1 }, { "id": "create-task", "mod": "Module 2 · Work with tasks", "title": "Create a task", "split": true, "gates": 1 }, { "id": "task-details", "mod": "Module 2 · Work with tasks", "title": "Subtasks, tags and attachments", "split": true, "gates": 1 }, { "id": "projects", "mod": "Module 3 · Projects and teams", "title": "Projects", "split": true, "gates": 1 }, { "id": "teams", "mod": "Module 3 · Projects and teams", "title": "Teams", "split": true, "gates": 1 }, { "id": "assignments", "mod": "Module 3 · Projects and teams", "title": "Assignments and notifications", "split": true, "gates": 1 }, { "id": "best-practices", "mod": "Module 4 · Best practices", "title": "Best practices", "split": true, "gates": 1 }, { "id": "finish", "mod": "Finish", "title": "Training complete", "split": false, "gates": 0 } ];
export const LINKS = ["/assets/css/topbar.css?v=20260925","/assets/css/course.css?v=20261016d","/assets/css/course-kit.css?v=20261016"];
export const TITLE = "Asana Essentials · VA · SkillCloud Academy";
export const DESCRIPTION = "Asana Essentials: organize, assign and track the team's work in Asana.";
export const BODY = {"className":"","data":{}};

export function Before() {
  return (
    <>
      <header className="scbar light"><OutlineBtn /><a className="scbar-logo" href="../index.html" aria-label="Skill Cloud Academy home"><img src="../assets/img/skillcloud-navlogo.png" alt="Skill Cloud" /></a>{' '}<span className="scbar-ctx">Asana Essentials</span>{' '}<div className="scbar-right"><a className="scbar-exit" href="../paths.html#va">Back to Paths</a></div></header>
    </>
  );
}

export function Main() {
  return (
    <main className="c-stage" id="stage" tabIndex="-1">
      <Lesson n={0} as="section" className="lesson" id="welcome" data-mod="Start" data-title="Welcome">
        <h2>Keep every task, deadline and owner in one place.</h2>
        <p className="lead">Emails, deadlines and meetings pile up fast. Asana is where our team organizes that work, so everyone knows who is doing what, and by when.</p>
        <div className="block">
          <h3 className="blk-h">By the end of this training, you can</h3>
          <ul className="checks">
            <li>Log in and find your way around Asana.</li>
            <li>Create tasks with clear titles, descriptions and due dates.</li>
            <li>Use subtasks, tags and attachments to keep details together.</li>
            <li>Set up projects and teams, and assign work to the right person.</li>
            <li>Apply the habits that keep a workspace clean and useful.</li>
          </ul>
        </div>
        <div className="block">
          <h3 className="blk-h">How this training works</h3>
          <div className="mods"><Jump as="button" className="mod" data-jump="intro"><i style={{ "backgroundImage": "url('../assets/img/va/asana/m1-get-started.jpg')" }}></i><div>
            <h3>Get started</h3>
            <p>What Asana is and how to log in.</p>
          </div></Jump>{' '}<Jump as="button" className="mod" data-jump="create-task"><i style={{ "backgroundImage": "url('../assets/img/va/asana/m2-tasks.jpg')" }}></i><div>
            <h3>Work with tasks</h3>
            <p>Create tasks, then add subtasks, tags and attachments.</p>
          </div></Jump>{' '}<Jump as="button" className="mod" data-jump="projects"><i style={{ "backgroundImage": "url('../assets/img/va/asana/m3-projects-teams.jpg')" }}></i><div>
            <h3>Projects and teams</h3>
            <p>Projects, teams, assignments and notifications.</p>
          </div></Jump>{' '}<Jump as="button" className="mod" data-jump="best-practices"><i style={{ "backgroundImage": "url('../assets/img/va/asana/m4-best-practices.jpg')" }}></i><div>
            <h3>Best practices</h3>
            <p>The habits that keep work moving.</p>
          </div></Jump></div>
          <p className="note">Every how to comes with screenshots from Asana. Each lesson ends with a short knowledge check. If you don't have access yet, follow along; you'll be ready once it's set up.</p>
        </div>
        <div className="c-actions"><button className="c-btn primary" data-next="">Start learning →</button></div>
      </Lesson>
      <Lesson n={1} as="section" className="lesson split" id="intro" data-mod="Module 1 · Get started" data-title="Introduction to Asana" data-goals="See what Asana does for a team|Know the four things it organizes">
        <Read gates={1}>
          <div className="cover" style={{ "backgroundImage": "url('../assets/img/va/asana/m1-get-started.jpg')" }}>
            <div>
              <h3>Get started</h3>
            </div>
          </div>
          <h2>Introduction to Asana</h2>
          <p className="lead">E-mails, deadlines, meetings, trying to handle it all at once can lead to disaster. This module introduces the tool that keeps it from happening.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>See what Asana does for a team</li>
            <li>Know the four things it organizes</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Think of Asana like a GPS</h3></div>
          <p>Think of Asana like the GPS system on a boat. It'll help you navigate, and stay afloat, through a messy current of tasks, meetings, deadlines, and everything in between.</p>
          <div className="step-h"><b>2</b><h3>What is Asana?</h3></div>
          <p>Asana is a task management tool. It's designed to help you and your team organize, track, and manage the work that needs to be done. You can create projects, assign tasks, set deadlines, and monitor progress, all from one place.</p>
          <div className="callout">
            <div><b>Why it matters</b>Asana helps teams collaborate efficiently by providing visibility into who's doing what, and by when. Nothing falls through the cracks because everything lives in one shared system.</div>
          </div>
          <div className="step-h"><b>3</b><h3>What Asana organizes for you</h3></div>
          <div className="grid2">
            <div className="card">
              <h4>Tasks</h4>
              <p>The individual pieces of work that need to get done, the building blocks of everything in Asana.</p>
            </div>
            <div className="card">
              <h4>Deadlines</h4>
              <p>Due dates keep work moving and make sure nothing is left open-ended.</p>
            </div>
            <div className="card">
              <h4>Projects</h4>
              <p>Groups of related tasks, organized so a team can see the full picture of an initiative.</p>
            </div>
            <div className="card">
              <h4>Collaboration</h4>
              <p>Teams, comments, and notifications keep everyone aligned without extra meetings or emails.</p>
            </div>
          </div>
        </Read>
        <Quiz title="Introduction to Asana">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Knowledge check</h3>
              <p>One question on what you just read.</p>
            </div><CpState n={1} ks={[0]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={1} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct, that is exactly right."><p className="task-q"><small>Question 1</small>What is Asana primarily designed to do?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Store company files and documents</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Help you and your team organize, track, and manage work</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Replace email entirely</Choice>{' '}<Choice as="button" className="choice" data-choice="d"><span className="key">D</span>Track employee attendance</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={2} as="section" className="lesson split" id="login" data-mod="Module 1 · Get started" data-title="Log in" data-goals="Log in to Asana step by step|Know what to do without access">
        <Read gates={1}>
          <h2>Getting Started</h2>
          <p className="lead">Before you can do anything in Asana, you need to log in. Here's exactly how, step by step.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Log in to Asana step by step</li>
            <li>Know what to do without access</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Log in</h3></div>
          <p>To do any of the tasks covered in this training, you need to log in to Asana. Follow these steps to log in. If you don't have access yet, just follow along.</p>
          <ol className="how">
            <li><span className="n">1</span><div><h4>Type your login email</h4><p>Enter your work email address in the sign-in field.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-01.webp" alt="Asana screenshot: Sign in, email field" loading="lazy" /></div></li>
            <li><span className="n">2</span><div><h4>Click on Continue</h4><p>This confirms your email and moves you to the password step.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-02.webp" alt="Asana screenshot: Continue button" loading="lazy" /></div></li>
            <li><span className="n">3</span><div><h4>Type your password</h4><p>Enter your Asana password in the password field.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-03.webp" alt="Asana screenshot: Welcome to Asana, password field" loading="lazy" /></div></li>
            <li><span className="n">4</span><div><h4>Click on Log in</h4><p>You'll be taken straight to your Asana workspace.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-04.webp" alt="Asana screenshot: Log in button" loading="lazy" /></div></li>
          </ol>
          <div className="callout warn">
            <div><b>Don't have access yet?</b>If you don't currently have an Asana account or can't log in, contact your manager or IT/admin team to be added to the Skill Cloud workspace. Follow along with this training in the meantime, you'll be ready to go the moment your access is set up.</div>
          </div>
        </Read>
        <Quiz title="Log in">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Knowledge check</h3>
              <p>One question on what you just read.</p>
            </div><CpState n={2} ks={[0]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={2} k={0} as="div" className="task gate" data-type="choice" data-answer="c" data-ok="Correct, that is exactly right."><p className="task-q"><small>Question 1</small>What should you do if you don't yet have Asana access?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Create a personal account with a private email</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Wait until someone else notices</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Contact your manager or IT/admin team to request access</Choice>{' '}<Choice as="button" className="choice" data-choice="d"><span className="key">D</span>Skip Asana and keep using email</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={3} as="section" className="lesson split" id="create-task" data-mod="Module 2 · Work with tasks" data-title="Create a task" data-goals="Create a task with a clear title|Write a description anyone can act on">
        <Read gates={1}>
          <div className="cover" style={{ "backgroundImage": "url('../assets/img/va/asana/m2-tasks.jpg')" }}>
            <div>
              <h3>Work with tasks</h3>
            </div>
          </div>
          <h2>Creating a Task</h2>
          <p className="lead">Tasks are the building blocks of Asana. This is where day-to-day work actually gets captured and tracked.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Create a task with a clear title</li>
            <li>Write a description anyone can act on</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Step by step</h3></div>
          <ol className="how">
            <li><span className="n">1</span><div><h4>Click on Create</h4><p>The red "Create" button sits in the top-left of your Asana workspace.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-05.webp" alt="Asana screenshot: Create > Task" loading="lazy" /></div></li>
            <li><span className="n">2</span><div>
              <h4>Click on Task</h4>
              <p>Choose "Task" from the dropdown menu that appears.</p>
            </div></li>
            <li><span className="n">3</span><div><h4>Type the name of your task</h4><p>Give the task a name in the "New task" window.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-06.webp" alt="Asana screenshot: New task, name field" loading="lazy" /></div></li>
            <li><span className="n">4</span><div><h4>Type the description</h4><p>Add detail in the description field so anyone opening the task understands what's needed.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-07.webp" alt="Asana screenshot: Task description field" loading="lazy" /></div></li>
            <li><span className="n">5</span><div><h4>Click on Create task</h4><p>This saves the task. You can also add attachments, set a due date, and assign it to a teammate right from this window.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-08.webp" alt="Asana screenshot: Create task button" loading="lazy" /></div></li>
          </ol>
          <div className="vs">
            <div className="">
              <h4>Why clear titles matter</h4>
              <p>A clear, concise task title lets anyone scanning a list understand the task at a glance, no need to open it just to find out what it is.</p>
            </div>
            <div className="">
              <h4>Why descriptions matter</h4>
              <p>A detailed description means the task can be picked up by anyone, without a follow-up meeting or message to explain what's needed.</p>
            </div>
          </div>
          <div className="card scenario">
            <p className="sc-tag">Scenario 1 · Creating a task</p>
            <h4>Your manager asks you to prepare a weekly performance report by Friday.</h4>
            <p>Here's how you'd capture that in Asana:</p>
            <div className="kv">
              <div><b>Task name</b><span>Prepare Weekly Performance Report</span></div>
              <div><b>Description</b><span>Compile this week's performance results, verify the information, attach the final report, and notify the manager when completed.</span></div>
              <div><b>Due date</b><span>Friday</span></div>
            </div>
            <details className="more">
              <summary>Why this task works</summary>
              <div className="more-body">
                <ul>
                  <li>The title is clear, anyone glancing at it instantly knows what the task is.</li>
                  <li>The description spells out exactly what "done" looks like: compile, verify, attach, notify.</li>
                  <li>The due date creates accountability and prevents the task from slipping.</li>
                </ul>
              </div>
            </details>
          </div>
        </Read>
        <Quiz title="Create a task">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Knowledge check</h3>
              <p>One question on what you just read.</p>
            </div><CpState n={3} ks={[0]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={3} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct, that is exactly right."><p className="task-q"><small>Question 1</small>Why should every task have a clear description?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>It makes the task list look longer</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>So anyone can understand what's needed without asking for clarification</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>It's required by Asana to save the task</Choice>{' '}<Choice as="button" className="choice" data-choice="d"><span className="key">D</span>It automatically sets the due date</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={4} as="section" className="lesson split" id="task-details" data-mod="Module 2 · Work with tasks" data-title="Subtasks, tags and attachments" data-goals="Break a task into subtasks|Use tags and attachments">
        <Read gates={1}>
          <h2>Managing Task Details</h2>
          <p className="lead">Once a task exists, subtasks, tags, and attachments help you break it down, organize it, and give it everything it needs to be actionable.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Break a task into subtasks</li>
            <li>Use tags and attachments</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Creating a subtask</h3></div>
          <ol className="how">
            <li><span className="n">1</span><div><h4>Select a task</h4><p>Open the task, then scroll down to the bottom of the task panel.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-09.webp" alt="Asana screenshot: Task panel, scroll to bottom" loading="lazy" /></div></li>
            <li><span className="n">2</span><div><h4>Add subtask</h4><p>Click "+ Add subtask" and type the name of the smaller piece of work.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-10.webp" alt="Asana screenshot: Add subtask" loading="lazy" /></div></li>
          </ol>
          <div className="card scenario">
            <p className="sc-tag">Scenario 2 · Subtasks</p>
            <h4>Main task: Prepare Monthly Client Report</h4>
            <p>Broken into subtasks:</p>
            <ul>
              <li>Collect performance data</li>
              <li>Review information</li>
              <li>Create report</li>
              <li>Quality check</li>
              <li>Send for manager review</li>
            </ul>
            <details className="more">
              <summary>Why subtasks help</summary>
              <div className="more-body">Subtasks break a large assignment into smaller, trackable pieces. Instead of one task sitting untouched until it's "done," you can see exactly which step is in progress, which makes bigger projects far less overwhelming and easier to monitor.</div>
            </details>
          </div>
          <div className="step-h"><b>2</b><h3>Adding tags</h3></div>
          <ol className="how">
            <li><span className="n">1</span><div><h4>Select a task</h4><p>Open the task you want to tag.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-11.webp" alt="Asana screenshot: Task detail view" loading="lazy" /></div></li>
            <li><span className="n">2</span><div><h4>Select Add Tags</h4><p>Open the "..." menu and choose "Add tags", then pick or create the relevant tag.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-12.webp" alt="Asana screenshot: Add tags menu" loading="lazy" /></div></li>
          </ol>
          <p>Tags are important in Asana because they help you add context, improve organization, and find tasks more easily, especially across different projects.</p>
          <div className="card scenario">
            <p className="sc-tag">Scenario 3 · Tags</p>
            <h4>An employee manages tasks for several departments.</h4>
            <p>They tag each task with the relevant area:</p>
            <ul>
              <li>Marketing</li>
              <li>Finance</li>
              <li>Operations</li>
              <li>Urgent</li>
            </ul>
            <details className="more">
              <summary>Why this helps</summary>
              <div className="more-body">With tags applied consistently, this employee can filter their task list by "Finance" during budget week, or pull up every "Urgent" item across every project in seconds, without digging through each individual project.</div>
            </details>
          </div>
          <div className="step-h"><b>3</b><h3>Adding attachments</h3></div>
          <ol className="how">
            <li><span className="n">1</span><div><h4>Select a task</h4><p>Open the task that needs a supporting file.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-13.webp" alt="Asana screenshot: Task detail, attachment area" loading="lazy" /></div></li>
            <li><span className="n">2</span><div><h4>Click on the upload button</h4><p>Choose to upload from your computer, or link from Dropbox, Google Drive, Box, or OneDrive. Then select the file you want to upload.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-14.webp" alt="Asana screenshot: Upload / Dropbox / Google Drive / Box / OneDrive" loading="lazy" /></div></li>
          </ol>
          <div className="card scenario">
            <p className="sc-tag">Scenario 4 · Attachments</p>
            <h4>An employee is responsible for reviewing a document.</h4>
            <p>Instead of emailing the file back and forth, they attach the relevant PDF, spreadsheet, screenshot, or reference document directly to the Asana task, so the file, the discussion, and the deadline all live in one place.</p>
          </div>
          <div className="callout">
            <div><b>When to use each feature</b>Use subtasks to break down multi-step work. Use tags to categorize work by department, priority, or type. Use attachments to keep supporting files right where the work is happening.</div>
          </div>
        </Read>
        <Quiz title="Subtasks, tags and attachments">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Knowledge check</h3>
              <p>One question on what you just read.</p>
            </div><CpState n={4} ks={[0]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={4} k={0} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Correct, that is exactly right."><p className="task-q"><small>Question 1</small>What is the purpose of a subtask?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>To break a larger task into smaller, trackable steps</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>To create a brand new, unrelated project</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>To automatically notify every team member</Choice>{' '}<Choice as="button" className="choice" data-choice="d"><span className="key">D</span>To replace the need for a due date</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={5} as="section" className="lesson split" id="projects" data-mod="Module 3 · Projects and teams" data-title="Projects" data-goals="Know what a project is|Create and structure one">
        <Read gates={1}>
          <div className="cover" style={{ "backgroundImage": "url('../assets/img/va/asana/m3-projects-teams.jpg')" }}>
            <div>
              <h3>Projects and teams</h3>
            </div>
          </div>
          <h2>Working on a Project</h2>
          <p className="lead">The endgame of any task you work on is to accomplish something. Think of it as baby steps, projects let teams structure work in a way that is clear and actionable.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Know what a project is</li>
            <li>Create and structure one</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>What is a project?</h3></div>
          <p>A project is a group of related tasks. Where a task is one piece of work, a project is the container that keeps every task related to a bigger goal organized in one place, so anyone can see the full picture of an initiative.</p>
          <div className="step-h"><b>2</b><h3>Creating a project</h3></div>
          <ol className="how">
            <li><span className="n">1</span><div><h4>Click on Create</h4><p>Open the same Create menu used for tasks.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-15.webp" alt="Asana screenshot: Create menu" loading="lazy" /></div></li>
            <li><span className="n">2</span><div><h4>Click on Project</h4><p>Choose "Project" from the dropdown.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-16.webp" alt="Asana screenshot: Create > Project" loading="lazy" /></div></li>
            <li><span className="n">3</span><div><h4>Select the option that best suits what you need</h4><p>Choose "Blank project" to start from scratch, "Use a template" to start from a library template, or "Import project" to bring in data from files or another tool.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-17.webp" alt="Asana screenshot: Blank project / Use a template / Import project" loading="lazy" /></div></li>
            <li><span className="n">4</span><div><h4>Type the name of the project</h4><p>Name it something specific and recognizable to your team.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-18.webp" alt="Asana screenshot: New project, name field" loading="lazy" /></div></li>
            <li><span className="n">5</span><div><h4>Click on Continue</h4>{' '}<img className="shot" src="../assets/img/va/asana/shot-19.webp" alt="Asana screenshot: New project, Continue button" loading="lazy" /></div></li>
            <li><span className="n">6</span><div><h4>Choose the ways you'd like to monitor overall progress</h4><p>Asana recommends starting views like Overview, List, Board, Timeline, and Dashboard.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-20.webp" alt="Asana screenshot: Choose views for your project" loading="lazy" /></div></li>
            <li><span className="n">7</span><div><h4>Check any extra views you'd like</h4><p>Add optional views such as Calendar or Workload if they'll help your team.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-21.webp" alt="Asana screenshot: Extra views, Calendar, Workload" loading="lazy" /></div></li>
            <li><span className="n">8</span><div><h4>Click on Create project</h4><p>Your project is created and ready for tasks.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-22.webp" alt="Asana screenshot: Create project button" loading="lazy" /></div></li>
          </ol>
          <div className="callout"><div><b>You've now created your project</b>You can now create tasks, assign tasks, and set due dates inside it, exactly as covered in Modules 3 and 4.</div>{' '}<img className="shot" src="../assets/img/va/asana/shot-23.webp" alt="Asana screenshot: New project view" loading="lazy" /></div>
          <div className="card scenario">
            <p className="sc-tag">Scenario 5 · Project management</p>
            <h4>Project: New Employee Onboarding</h4>
            <ul>
              <li>Create employee account</li>
              <li>Prepare training schedule</li>
              <li>Assign trainer</li>
              <li>Complete system training</li>
              <li>Complete process training</li>
              <li>Final evaluation</li>
            </ul>
            <details className="more">
              <summary>Why a project keeps this organized</summary>
              <div className="more-body">Every task related to bringing on a new hire lives in one place. HR, the hiring manager, and the trainer can all see the same list, know what's done, what's in progress, and who owns each step, instead of tracking onboarding across scattered emails.</div>
            </details>
          </div>
        </Read>
        <Quiz title="Projects">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Knowledge check</h3>
              <p>One question on what you just read.</p>
            </div><CpState n={5} ks={[0]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={5} k={0} as="div" className="task gate" data-type="choice" data-answer="d" data-ok="Correct, that is exactly right."><p className="task-q"><small>Question 1</small>What is the difference between a task and a project?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>There is no difference, they're the same thing</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>A project is smaller than a task</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Tasks can only exist inside teams, not projects</Choice>{' '}<Choice as="button" className="choice" data-choice="d"><span className="key">D</span>A task is one piece of work; a project is a group of related tasks organized around a goal</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={6} as="section" className="lesson split" id="teams" data-mod="Module 3 · Projects and teams" data-title="Teams" data-goals="Know what a team is|Create a team and add members">
        <Read gates={1}>
          <h2>Teams</h2>
          <p className="lead">Depending on the size of the project or task you're working on, you'll be working with multiple people. That's where teams come in.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Know what a team is</li>
            <li>Create a team and add members</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>What is a team?</h3></div>
          <p>Teams can be defined as multiple people working on related projects. They help organize work by department, project type, or other criteria, so the right people always have access to the right projects.</p>
          <div className="step-h"><b>2</b><h3>Creating a team</h3></div>
          <ol className="how">
            <li><span className="n">1</span><div><h4>Click on Create</h4>{' '}<img className="shot" src="../assets/img/va/asana/shot-24.webp" alt="Asana screenshot: Create menu, Team" loading="lazy" /></div></li>
            <li><span className="n">2</span><div><h4>Click on Team</h4><p>Choose "Team" from the Create dropdown.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-25.webp" alt="Asana screenshot: Create > Team" loading="lazy" /></div></li>
            <li><span className="n">3</span><div><h4>Type the name of your team</h4>{' '}<img className="shot" src="../assets/img/va/asana/shot-26.webp" alt="Asana screenshot: Create a new team, team name" loading="lazy" /></div></li>
            <li><span className="n">4</span><div><h4>Add team members by name or email</h4><p>Start typing to search your workspace, or enter an email address directly.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-27.webp" alt="Asana screenshot: Add team members by name or email" loading="lazy" /></div></li>
            <li><span className="n">5</span><div><h4>Add your members</h4><p>Select each person from the dropdown suggestions.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-28.webp" alt="Asana screenshot: Member suggestions dropdown" loading="lazy" /></div></li>
            <li><span className="n">6</span><div><h4>Click on Create new team</h4><p>Your team is now set up and ready to be attached to projects.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-29.webp" alt="Asana screenshot: Create new team button" loading="lazy" /></div></li>
          </ol>
          <div className="card scenario">
            <p className="sc-tag">Scenario 6 · Team collaboration</p>
            <h4>Team: Operations Team</h4>
            <p>Members:</p>
            <ul>
              <li>Operations Manager</li>
              <li>Team Leader</li>
              <li>Associate</li>
              <li>Trainer</li>
            </ul>
            <details className="more">
              <summary>Why access matters</summary>
              <div className="more-body">Making sure the correct employees have access to the appropriate project means everyone doing the work can see it, comment on it, and stay updated, while people outside the team aren't cluttered with projects that don't concern them.</div>
            </details>
          </div>
        </Read>
        <Quiz title="Teams">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Knowledge check</h3>
              <p>One question on what you just read.</p>
            </div><CpState n={6} ks={[0]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={6} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct, that is exactly right."><p className="task-q"><small>Question 1</small>Why should the correct employees have access to the appropriate project?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>It's not important, anyone can be added to any project</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>So the people doing the work can see it and stay updated, without cluttering others' views</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>It's required to create a due date</Choice>{' '}<Choice as="button" className="choice" data-choice="d"><span className="key">D</span>It automatically deletes completed tasks</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={7} as="section" className="lesson split" id="assignments" data-mod="Module 3 · Projects and teams" data-title="Assignments and notifications" data-goals="Assign a task with a due date|Stay on top of notifications">
        <Read gates={1}>
          <h2>Assignments and Notifications</h2>
          <p className="lead">Have you ever heard "communication is key"? For a project to be successful, everybody needs to be in the loop, and Asana gives you the tools to make it happen.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Assign a task with a due date</li>
            <li>Stay on top of notifications</li>
          </ul></div>
          <div className="step-h"><b>1</b><h3>Notifications</h3></div>
          <p>Asana sends notifications via email and within the app. Notification settings can be modified to avoid unnecessary clutter in your inbox. You should check this, preferably daily, so you never miss an important update.</p>
          <div className="step-h"><b>2</b><h3>Assigning a task to a team member</h3></div>
          <ol className="how">
            <li><span className="n">1</span><div><h4>Click on the task you'd like to assign</h4>{' '}<img className="shot" src="../assets/img/va/asana/shot-30.webp" alt="Asana screenshot: My tasks, select a task" loading="lazy" /></div></li>
            <li><span className="n">2</span><div><h4>Click on assignee</h4><p>Select the "No assignee" field on the task.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-31.webp" alt="Asana screenshot: Assignee field" loading="lazy" /></div></li>
            <li><span className="n">3</span><div><h4>Select the person to whom the task will be assigned</h4><p>Search by name or email and choose the correct team member from the list.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-32.webp" alt="Asana screenshot: Assignee search results" loading="lazy" /></div></li>
            <li><span className="n">4</span><div><h4>Click on Due date</h4>{' '}<img className="shot" src="../assets/img/va/asana/shot-33.webp" alt="Asana screenshot: Due date field" loading="lazy" /></div></li>
            <li><span className="n">5</span><div><h4>Select a due date</h4><p>Pick the date from the calendar.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-34.webp" alt="Asana screenshot: Due date calendar" loading="lazy" /></div></li>
            <li><span className="n">6</span><div><h4>Close</h4><p>Your task is now assigned, dated, and ready to go.</p>{' '}<img className="shot" src="../assets/img/va/asana/shot-35.webp" alt="Asana screenshot: Close task detail" loading="lazy" /></div></li>
          </ol>
          <div className="card scenario">
            <p className="sc-tag">Scenario 7 · Spot the problem</p>
            <h4>A task exists, but: no assignee was selected, no due date was entered, and the instructions are unclear.</h4>
            <p><b>What problems could this create?</b></p>
            <details className="more">
              <summary>Reveal the answer</summary>
              <div className="more-body">
                <div className="callout warn">
                  <div><b>What can go wrong</b>{' '}<ul>
                    <li>Lack of accountability, no one owns getting it done</li>
                    <li>Missed deadlines, there's nothing forcing it to happen on time</li>
                    <li>Confusion, no one is sure what "done" actually looks like</li>
                    <li>Duplicate work, two people may end up doing the same thing</li>
                    <li>Poor communication, updates have nowhere clear to go</li>
                  </ul></div>
                </div>
                <div className="vs">
                  <div className="bad">
                    <h4>Before</h4>
                    <div className="kv">
                      <div><b>Assignee</b><span>None</span></div>
                      <div><b>Due date</b><span>None</span></div>
                      <div><b>Description</b><span>Unclear</span></div>
                    </div>
                  </div>
                  <div className="good">
                    <h4>Corrected</h4>
                    <div className="kv">
                      <div><b>Assignee</b><span>Randolph Abdalah</span></div>
                      <div><b>Due date</b><span>Friday, Jan 24</span></div>
                      <div><b>Description</b><span>Clear, specific instructions on what's needed</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </details>
          </div>
        </Read>
        <Quiz title="Assignments and notifications">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Knowledge check</h3>
              <p>One question on what you just read.</p>
            </div><CpState n={7} ks={[0]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={7} k={0} as="div" className="task gate" data-type="choice" data-answer="c" data-ok="Correct, that is exactly right."><p className="task-q"><small>Question 1</small>What should you check before assigning a due date?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>That the task has an attachment</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>That the task has at least one tag</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>That the task has a clear assignee and description so the deadline is realistic and actionable</Choice>{' '}<Choice as="button" className="choice" data-choice="d"><span className="key">D</span>That the project has extra views enabled</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={8} as="section" className="lesson split" id="best-practices" data-mod="Module 4 · Best practices" data-title="Best practices" data-goals="Apply task, project and team habits|Turn a weak task into a strong one">
        <Read gates={1}>
          <div className="cover" style={{ "backgroundImage": "url('../assets/img/va/asana/m4-best-practices.jpg')" }}>
            <div>
              <h3>Best practices</h3>
            </div>
          </div>
          <h2>Asana Best Practices</h2>
          <p className="lead">Following these best practices will help you and your team stay organized, productive, and aligned with your goals.</p>
          <div className="c-goals"><b>In this lesson</b><ul>
            <li>Apply task, project and team habits</li>
            <li>Turn a weak task into a strong one</li>
          </ul></div>
          <div className="card bp">
            <h4>Task Management Tips</h4>
            <ul>
              <li>Keep task titles clear and concise.</li>
              <li>Use task descriptions to provide detailed instructions.</li>
              <li>Add tags and custom fields for better task categorization.</li>
            </ul>
          </div>
          <div className="card bp">
            <h4>Project Organization Strategies</h4>
            <ul>
              <li>Use project templates for recurring workflows.</li>
              <li>Break large projects into smaller sections for better tracking.</li>
              <li>Set milestones to track progress toward key goals.</li>
            </ul>
          </div>
          <div className="card bp">
            <h4>Team Collaboration Techniques</h4>
            <ul>
              <li>Encourage regular updates in task comments.</li>
              <li>Utilize team meetings to review Asana boards.</li>
              <li>Ensure all stakeholders have access to relevant projects.</li>
            </ul>
          </div>
          <div className="step-h"><b>1</b><h3>Before and after</h3></div>
          <div className="card scenario">
            <div className="vs">
              <div className="bad">
                <h4>Bad task</h4>
                <div className="kv">
                  <div><b>Task name</b><span>Report</span></div>
                  <div><b>Description</b><span>Do this.</span></div>
                </div>
              </div>
              <div className="good">
                <h4>Improved task</h4>
                <div className="kv">
                  <div><b>Task name</b><span>Prepare September Client Performance Report</span></div>
                  <div><b>Description</b><span>Review September performance data, verify totals, update the reporting template, attach the completed report, and submit it for manager review by September 30.</span></div>
                </div>
              </div>
            </div>
            <details className="more">
              <summary>Why the improved version is better</summary>
              <div className="more-body">The title tells you exactly what the report covers and when. The description spells out every step needed to finish it and a clear deadline, so whoever picks it up (even someone covering for you) can complete it correctly without asking a single follow-up question.</div>
            </details>
          </div>
        </Read>
        <Quiz title="Best practices">
          <div className="checkpoint">
            <div className="cp-head"><span className="cp-badge">✓</span><div>
              <h3>Knowledge check</h3>
              <p>One question on what you just read.</p>
            </div><CpState n={8} ks={[0]} as="span" className="cp-state"></CpState></div>
            <div className="cp-body">
              <Gate n={8} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct, that is exactly right."><p className="task-q"><small>Question 1</small>What information helps make a task actionable?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Just a title, nothing else is needed</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>A clear title, a detailed description, an assignee, and a due date</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>A tag and nothing more</Choice>{' '}<Choice as="button" className="choice" data-choice="d"><span className="key">D</span>A long list of every possible team member</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            </div>
          </div>
        </Quiz>
      </Lesson>
      <Lesson n={9} as="section" className="lesson" id="finish" data-mod="Finish" data-title="Training complete">
        <div className="done-card">
          <div className="done-mark">✓</div>
          <div>
            <h2>You finished Asana Essentials.</h2>
            <p className="lead">You've covered everything from logging in to running full projects and teams in Asana. Come back to any lesson from the outline whenever you need a refresher.</p>
          </div>
        </div>
        <ul className="checks" style={{ "marginTop": "28px" }}>
          <li>Every task has a clear title, a description and a due date.</li>
          <li>Every task has one owner.</li>
          <li>Projects group related work; teams group the people.</li>
          <li>Updates live in task comments, not in scattered emails.</li>
        </ul>
        <div className="c-actions"><button className="c-btn primary" data-cert="">View certificate</button><a className="c-btn ghost" href="../paths.html#va">Back to Paths</a></div>
      </Lesson>
    </main>
  );
}

export function After() {
  return null;
}

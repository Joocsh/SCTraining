/* ══════════════════════════════════════════════════════════
   Course catalog (the React version of assets/js/courses.js)
   One list of every study course so the Home, Paths, My Account and the
   supervisor view read progress the same way. Paths are from the site root.
   ══════════════════════════════════════════════════════════ */
import { read } from './db.js';
import { hasCourse } from './core.js';

export const COURSES = [
  { id: 'intro', title: 'AI Introduction', href: 'ai.html', kind: 'Start here',
    desc: 'What Claude, ChatGPT and Manus are, how each one works, and when to use which.',
    image: 'assets/img/va/sop/m2-build.jpg', lessons: 8, modules: 3, store: 'sc_course_intro_v2__', track: 'intro' },
  { id: 'sop', title: 'SOP Foundations', href: 'va/sop-foundations.html', kind: 'VA training',
    desc: 'Turn everyday work into a reliable, repeatable system with clear Standard Operating Procedures.',
    image: 'assets/img/va/sop-foundations.jpg', lessons: 11, modules: 3, store: 'sc_va_sop_foundations_v2__', track: 'va' },
  { id: 'ai-ops', title: 'AI for Real Estate Operations', href: 'va/ai-real-estate-ops.html', kind: 'VA training',
    desc: 'Use AI to draft, organize and analyze with clear prompts, protected client data and a person accountable for every result.',
    image: 'assets/img/va/ai-ops/m1-orientation.jpg', lessons: 24, modules: 4, store: 'sc_va_ai_re_ops__', track: 'va' },
  { id: 'asana', title: 'Asana Essentials', href: 'va/asana.html', kind: 'VA training',
    desc: 'Organize, assign and track the team’s work in Asana, from your first task to full projects and teams.',
    image: 'assets/img/va/asana/m2-tasks.jpg', lessons: 10, modules: 4, store: 'sc_va_asana__', track: 'va' },
  { id: 'ops', title: 'Operations Manager', href: 'va/operations-manager.html', kind: 'VA training',
    desc: 'The Operations Manager Handbook, six practice paths, ten case studies, a toolkit and a reading list: from understanding the role to leading the operation.',
    image: 'assets/img/va/ops/m1-think.jpg', lessons: 79, modules: 14, store: 'sc_va_ops__', track: 'va' },
  { id: 'va-training', title: 'Real Estate Virtual Assistant', href: 'va/virtual-assistant.html', kind: 'VA training',
    desc: 'Customer service, the transaction process and the tools of a real estate VA, in short videos with assessments.',
    image: 'assets/img/va/ai-ops/m2-foundations.jpg', lessons: 32, modules: 11, store: 'sc_va_training__', track: 'va' },
  { id: 'marketing', title: 'Marketing Training', href: 'marketing-training.html', kind: 'Marketing training', track: 'marketing',
    desc: 'The Sotheby’s brand, Design Vault, ListTrac and the marketing tools, lesson by lesson.',
    image: 'assets/img/marketing/marketing-training-cover.jpg', lessons: 59, modules: 9, store: 'sc_marketing__' },
  { id: 'visual-social', title: 'Visual & Social Media Fundamentals', href: 'visual-social-media.html', kind: 'Marketing training', track: 'marketing',
    desc: 'Clean, consistent, brand-compliant posts and emails from approved templates: platforms, color and type, copyright, Canva and quality control.',
    image: 'assets/img/marketing-path.jpg', lessons: 29, modules: 12, store: 'sc_visual_social__' }
];

/* Training areas. Each one has its own section on the Paths page. */
export const TRACKS = [
  { id: 'va', title: 'VA', href: 'paths.html#va', image: 'assets/img/va/sop-foundations.jpg',
    desc: 'Study your role before you simulate it: processes, systems and SOPs.' },
  { id: 'marketing', title: 'Marketing', href: 'paths.html#marketing', image: 'assets/img/marketing-path.jpg',
    desc: 'The brand, the design tools and the marketing playbook.' }
];

export function getCourse(id) { return COURSES.filter((c) => c.id === id)[0]; }
/* only the trainings this person has: open ones plus what an admin assigned */
export function byTrack(t) { return COURSES.filter((c) => c.track === t && hasCourse(c.id)); }
export function mine() { return COURSES.filter((c) => hasCourse(c.id)); }

export function progress(course, userId) {
  const raw = course.progress ? course.progress(userId) : read(course.store + userId, {});
  let done = typeof raw.done === 'number' ? raw.done : (raw.done || []).length;
  done = Math.min(done, course.lessons);
  return {
    done, total: course.lessons,
    pct: Math.round(done / course.lessons * 100),
    complete: done >= course.lessons,
    completedAt: raw.completedAt || null,
    modulesDone: raw.modulesDone || []
  };
}

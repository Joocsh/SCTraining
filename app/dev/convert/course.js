/* ══════════════════════════════════════════════════════════
   A course page (course player) → React source (development only).
   Does to the page's markup what course.js did when the page loaded
   (the "In this lesson" goals, the read / checkpoint split), then writes:
     src/pages/user/courses/<name>.gen.jsx   the markup, with the parts the
                                             player drives as components
     src/pages/user/courses/<name>.css       the page's own <style>
   In the browser console of the dev server:
     const c = await import('/dev/convert/course.js');
     await c.convert('ai.html', 'intro', ['intro-lock']);   // ids the page draws itself
   ══════════════════════════════════════════════════════════ */
import { load, jsx, children, props, write, styles, links, attrValue } from './jsx.js';

const $$ = (s, r) => [...r.querySelectorAll(s)];

/* course.js build(): the goals after the lesson's lead (or h2) */
function goals(doc) {
  $$('.lesson', doc).forEach((l) => {
    if (!l.dataset.goals) return;
    let anchor = l.querySelector('.lead') || l.querySelector('h2');
    while (anchor && anchor.parentElement !== l) anchor = anchor.parentElement;
    if (anchor) anchor.insertAdjacentHTML('afterend', '<div class="c-goals"><b>In this lesson</b><ul>' + l.dataset.goals.split('|').map((g) => '<li>' + g + '</li>').join('') + '</ul></div>');
  });
}
/* course.js twoSteps(): read first, answer after */
function twoSteps(doc, force = []) {
  $$('.lesson', doc).forEach((l) => {
    const kids = [...l.children];
    const cut = kids.map((k) => k.classList.contains('checkpoint')).indexOf(true);
    if (cut < 1) return;
    const read = doc.createElement('div'); read.className = 'c-read';
    const quiz = doc.createElement('div'); quiz.className = 'c-quiz';
    kids.forEach((k, i) => (i < cut ? read : quiz).appendChild(k));
    /* the word count of a detached node: textContent, as on the live page */
    /* force: lessons the page's own script fills before course.js counts the words */
    if (force.indexOf(l.id) < 0 && (read.textContent || '').trim().split(/\s+/).length < 70) { kids.forEach((k) => l.appendChild(k)); return; }
    read.dataset.gates = $$('.gate', quiz).length;
    l.appendChild(read); l.appendChild(quiz);
    l.classList.add('split');
  });
}

/* slots: ids of parts the page draws itself. A plain element becomes <Slot> (the page
   can change its props and content); a part the player drives (a gate, say) keeps its
   component and its content becomes <Fill> (the page can replace it).
   toggles: elements that switch a class when clicked: a selector (the class "on", flip
   cards), or [selector, class, trigger] (the class switches when a direct child matching
   trigger is clicked: an accordion).
   split: lessons the page's own script fills before course.js counts their words.
   inline: the page's inline handlers become calls on its handler object (useHandlers);
   the functions listed are left out (a toggle does their job). */
export async function convert(page, name, slots = [], { toggles = [], split = [], inline = null } = {}) {
  const doc = await load(page);
  const notes = [];
  if (inline) notes.inline = inline;
  goals(doc);
  twoSteps(doc, split);
  const lessons = $$('.lesson', doc);
  const polls = $$('.task[data-type="poll"]', doc);
  const meta = lessons.map((l) => ({ id: l.id, mod: l.dataset.mod || '', title: l.dataset.title || '', split: l.classList.contains('split'),
    gates: $$('.gate', l).length, skills: l.getAttribute('data-skills') || undefined }));

  const P = (el, skip) => { const p = props(el, notes, skip); return p.length ? ' ' + p.join(' ') : ''; };
  const map = (el, inner0, depth) => {
    const tag = el.tagName.toLowerCase(), cls = el.classList;
    /* a slot is an id, or [selector, name] for parts without one */
    const hit = slots.find((s) => (typeof s === 'string' ? el.id === s : el.matches(s[0])));
    const slotted = hit ? (typeof hit === 'string' ? hit : hit[1]) : null;
    const inner = slotted ? () => '<Fill name="' + slotted + '">' + inner0() + '</Fill>' : inner0;
    const r = part(el, tag, cls, inner, depth);
    if (r != null) return r;
    /* parts the page itself draws (slots): the page can change their props and content */
    const tg = toggles.find((t) => el.matches(typeof t === 'string' ? t : t[0]));
    if (tg) {
      const opt = typeof tg === 'string' ? '' : ' cls="' + tg[1] + '" trigger="' + tg[2] + '"';
      return '<Toggle as="' + tag + '"' + opt + (slotted ? ' slot="' + slotted + '"' : '') + P(el) + '>' + inner0() + '</Toggle>';
    }
    if (slotted) return '<Slot name="' + slotted + '" as="' + tag + '"' + P(el) + '>' + inner0() + '</Slot>';
    return null;
  };
  const part = (el, tag, cls, inner, depth) => {
    const lesson = el.closest('.lesson'), li = lessons.indexOf(lesson);
    const gate = el.closest('.gate'), k = gate ? $$('.gate', lesson).indexOf(gate) : -1;
    if (cls.contains('lesson')) return '<Lesson n={' + li + '} as="' + tag + '"' + P(el) + '>' + inner() + '</Lesson>';
    if (cls.contains('c-read') && el.parentElement === lesson) return '<Read gates={' + el.dataset.gates + '}>' + inner() + '</Read>';
    if (cls.contains('c-quiz') && el.parentElement === lesson) return '<Quiz title=' + attrValue(lesson.dataset.title) + '>' + inner() + '</Quiz>';
    if (cls.contains('gate')) {
      const extra = gate.dataset.type === 'match' ? ' answers={' + JSON.stringify($$('.match-row', el).map((r) => r.dataset.answer)) + '}' : '';
      return '<Gate n={' + li + '} k={' + k + '} as="' + tag + '"' + extra + P(el) + '>' + inner() + '</Gate>';
    }
    if (tag === 'div' && el.matches('.task[data-type="poll"]')) return '<Poll n={' + li + '} p={' + polls.indexOf(el) + '} as="' + tag + '"' + P(el) + '>' + inner() + '</Poll>';
    if (cls.contains('choice') && gate && gate.dataset.type === 'choice') return '<Choice as="' + tag + '"' + P(el) + '>' + inner() + '</Choice>';
    if (cls.contains('choice') && el.closest('.task[data-type="poll"]')) {
      const poll = el.closest('.task[data-type="poll"]');
      return '<PollChoice i={' + $$('.choice', poll).indexOf(el) + '} as="' + tag + '"' + P(el) + '>' + inner() + '</PollChoice>';
    }
    if (cls.contains('match') && gate) return '<Match as="' + tag + '"' + P(el) + '>' + inner() + '</Match>';
    if (cls.contains('match-row') && gate) return '<MatchRow r={' + $$('.match-row', gate).indexOf(el) + '} as="' + tag + '"' + P(el) + '>' + inner() + '</MatchRow>';
    if (cls.contains('sort') && gate && gate.dataset.type === 'sort') {
      return '<Sort as="' + tag + '"' + P(el) + '>' + [...el.children].map((x, i) => '<SortItem i={' + i + '} as="' + x.tagName.toLowerCase() + '"' + P(x) + '>' + children(x, { map, notes }, depth + 1) + '</SortItem>').join('') + '</Sort>';
    }
    if (el.hasAttribute('data-check') && gate) return '<Check as="' + tag + '"' + P(el) + '>' + inner() + '</Check>';
    if (cls.contains('fb') && (gate || el.closest('.task[data-type="poll"]'))) return '<Fb as="' + tag + '"' + P(el) + '>' + inner() + '</Fb>';
    if (cls.contains('cp-state')) {
      const cp = el.closest('.checkpoint');
      return '<CpState n={' + li + '} ks={' + JSON.stringify($$('.gate', cp).map((g) => $$('.gate', lesson).indexOf(g))) + '} as="' + tag + '"' + P(el) + '>' + inner() + '</CpState>';
    }
    if (el.hasAttribute('data-jump')) return '<Jump as="' + tag + '"' + P(el) + '>' + inner() + '</Jump>';
    if (el.hasAttribute('data-advance')) return '<Advance n={' + li + '} as="' + tag + '"' + P(el) + '>' + inner() + '</Advance>';
    if (tag === 'textarea' && el.hasAttribute('data-draft')) return '<Draft' + P(el) + ' />';
    if (cls.contains('task') && !gate && el.querySelector('textarea[data-draft]')) return '<Task as="' + tag + '"' + P(el) + '>' + inner() + '</Task>';
    if (cls.contains('scbar')) return '<' + tag + P(el) + '><OutlineBtn />' + inner() + '</' + tag + '>';
    return null;
  };

  const main = doc.querySelector('main');
  const before = [], after = [];
  let seen = false;
  [...doc.body.children].forEach((n) => { if (n === main) seen = true; else if (n.tagName !== 'SCRIPT') (seen ? after : before).push(n); });
  const block = (list) => (list.length ? '(\n    <>\n' + list.map((n) => '      ' + jsx(n, { map, notes }, 3)).join('\n') + '\n    </>\n  )' : 'null');
  const H = inline ? '  const h = useHandlers();   // eslint-disable-line no-unused-vars\n' : '';
  const parts = ['Fill', 'Toggle', 'useHandlers', 'Lesson', 'Read', 'Quiz', 'Gate', 'Poll', 'Choice', 'PollChoice', 'Match', 'MatchRow', 'Sort', 'SortItem', 'Check', 'Fb', 'CpState', 'Jump', 'Advance', 'Draft', 'Task', 'OutlineBtn'];
  const src = '/* Generated from ' + page + ' by dev/convert/course.js: the page\'s markup as it was\n' +
    '   once course.js prepared it. The course player (src/pages/user/course) drives the components. */\n' +
    'import { ' + parts.join(', ') + ', Slot } from \'../course/parts.jsx\';\n\n' +
    'export const META = ' + JSON.stringify(meta, null, 1).replace(/\n\s*/g, ' ') + ';\n' +
    'export const LINKS = ' + JSON.stringify(links(doc, page)) + ';\n' +
    'export const TITLE = ' + JSON.stringify(doc.title) + ';\n' +
    'export const DESCRIPTION = ' + JSON.stringify((doc.querySelector('meta[name=description]') || {}).content || '') + ';\n' +
    'export const BODY = ' + JSON.stringify({ className: doc.body.className, data: { ...doc.body.dataset } }) + ';\n\n' +
    'export function Before() {\n' + H + '  return ' + block(before) + ';\n}\n\n' +
    'export function Main() {\n' + H + '  return (\n    ' + jsx(main, { map, notes }, 2) + '\n  );\n}\n\n' +
    'export function After() {\n' + H + '  return ' + block(after) + ';\n}\n';
  const out = [];
  out.push(await write('pages/user/courses/' + name + '.gen.jsx', src));
  out.push(await write('pages/user/courses/' + name + '.css', styles(doc)));
  return { out, lessons: meta.length, notes };
}

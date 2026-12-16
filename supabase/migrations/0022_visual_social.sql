-- ════════════════════════════════════════════════════════════════════
-- Skill Cloud Academy · new training: Visual & Social Media Fundamentals
-- for Real Estate Admin Roles. Run after 0021_va_training.sql.
--
--   A Marketing training, the complement of Marketing Training for people
--   who do admin and marketing work: ten reading modules with a quiz each,
--   a final check and a practical assessment in Canva (80% to pass).
--   Like every training it opens once it is assigned.
--   The page: app/src/pages/user/courses/VisualSocial.jsx. Its video lives
--   on the server, not in the repository (deploy/media.sh).
-- ════════════════════════════════════════════════════════════════════

insert into public.courses (department_id, slug, title, description, page_path, image_path, position)
select d.id, 'visual-social', 'Visual & Social Media Fundamentals',
  'Clean, consistent, brand-compliant posts and emails from approved templates: platforms, color and type, copyright, Canva and quality control.',
  'visual-social-media.html', 'assets/img/marketing-path.jpg',
  (select coalesce(max(position), 0) + 1 from public.courses where department_id = d.id)
from public.departments d where d.slug = 'marketing';

insert into public.course_modules (course_id, position, title)
select c.id, v.position, v.title
from (values
  (1, 'Start'),
  (2, 'Module 1 · Social Media in Real Estate'),
  (3, 'Module 2 · Platforms and Content Fit'),
  (4, 'Module 3 · Visual Basics: Colors and Fonts'),
  (5, 'Module 4 · Content Sourcing and Copyright'),
  (6, 'Module 5 · Brand Books and Brand Discipline'),
  (7, 'Module 6 · Canva Fundamentals'),
  (8, 'Module 7 · Canva Pro Workflow'),
  (9, 'Module 8 · AI and External Tools'),
  (10, 'Module 9 · Quality Control and Do/Don’t Rules'),
  (11, 'Module 10 · Email Marketing Basics'),
  (12, 'Final check'),
  (13, 'Module 11 · Practical Assessment'),
  (14, 'Finish')
) v(position, title)
join public.courses c on c.slug = 'visual-social';

insert into public.lessons (module_id, position, slug, title)
select m.id, v.position, v.slug, v.title
from (values
  (1, 1, 'welcome', 'Welcome'),
  (2, 1, 'what-it-is-for', 'What social media is used for'),
  (2, 2, 'admin-role', 'The administrative role'),
  (2, 3, 'm1-quiz', 'Module 1 quiz'),
  (3, 1, 'platforms', 'Six platforms at a glance'),
  (3, 2, 'm2-quiz', 'Module 2 quiz'),
  (4, 1, 'composition-color', 'Composition and color'),
  (4, 2, 'typography', 'Typography and what looks professional'),
  (4, 3, 'm3-quiz', 'Module 3 quiz'),
  (5, 1, 'content-sources', 'Where content may come from'),
  (5, 2, 'copyright-checklist', 'Copyright, listing media and the checklist'),
  (5, 3, 'm4-quiz', 'Module 4 quiz'),
  (6, 1, 'brand-book', 'Following the brand book'),
  (6, 2, 'm5-quiz', 'Module 5 quiz'),
  (7, 1, 'template-editing', 'Workflow and safe template editing'),
  (7, 2, 'brand-kits', 'Brand kits, fixed elements and templates at scale'),
  (7, 3, 'm6-quiz', 'Module 6 quiz'),
  (8, 1, 'file-control', 'Lifecycle, duplication and file control'),
  (8, 2, 'resize-export', 'Resizing and exporting'),
  (8, 3, 'm7-quiz', 'Module 7 quiz'),
  (9, 1, 'ai-tools', 'Controlled use of AI and stock imagery'),
  (9, 2, 'm8-quiz', 'Module 8 quiz'),
  (10, 1, 'quality-check', 'The five-category check'),
  (10, 2, 'm9-quiz', 'Module 9 quiz'),
  (11, 1, 'email-basics', 'Email types, platforms and formatting'),
  (11, 2, 'm10-quiz', 'Module 10 quiz'),
  (12, 1, 'final-check', 'Final check'),
  (13, 1, 'practical', 'The assignment'),
  (14, 1, 'finish', 'Training complete')
) v(module, position, slug, title)
join public.courses c on c.slug = 'visual-social'
join public.course_modules m on m.course_id = c.id and m.position = v.module;

-- the graded questions, in page order
insert into public.questions (lesson_id, position, type, prompt)
select l.id, v.position, 'choice'::public.question_type, v.prompt
from (values
  ('m1-quiz', 1, 'What is the administrative role in social media execution?'),
  ('m1-quiz', 2, 'Real estate social media is best described as…'),
  ('m1-quiz', 3, 'An agent’s personal style conflicts with brand standards. What takes priority?'),
  ('m1-quiz', 4, 'How should engagement metrics (clicks, shares, reach) be used by admin staff?'),
  ('m1-quiz', 5, 'When may you deviate from a template?'),
  ('m2-quiz', 1, 'Which platform is the primary visual showcase for listings?'),
  ('m2-quiz', 2, 'Which aspect ratio is used for Reels and TikTok?'),
  ('m2-quiz', 3, 'Which format suits a full property tour on YouTube?'),
  ('m2-quiz', 4, 'A recruitment announcement fits best on…'),
  ('m2-quiz', 5, 'Which platform supports local search visibility and local SEO?'),
  ('m3-quiz', 1, 'What is the primary purpose of the Karl Borggrafe Chart?'),
  ('m3-quiz', 2, 'Why is visual repetition important in real estate design?'),
  ('m3-quiz', 3, 'Which of the following best describes Gestalt Principles?'),
  ('m3-quiz', 4, 'What is the recommended maximum number of fonts per design piece?'),
  ('m3-quiz', 5, 'Which color combination provides strong readability?'),
  ('m3-quiz', 6, 'What is the role of neutral colors in design?'),
  ('m3-quiz', 7, 'In real estate branding, serif fonts are typically associated with:'),
  ('m3-quiz', 8, 'Which of the following is considered a common visual mistake?'),
  ('m3-quiz', 9, 'What does font hierarchy help prevent?'),
  ('m3-quiz', 10, 'Professional real estate design typically includes:'),
  ('m4-quiz', 1, 'Which of the following is considered an approved content source?'),
  ('m4-quiz', 2, 'What should you do if the content origin is unclear?'),
  ('m4-quiz', 3, 'Why is using watermarked images unacceptable?'),
  ('m4-quiz', 4, 'Copyright automatically protects:'),
  ('m4-quiz', 5, 'What does “Access ≠ Permission” mean?'),
  ('m4-quiz', 6, 'Which is NOT acceptable to use?'),
  ('m4-quiz', 7, 'Why must property status be confirmed before posting?'),
  ('m4-quiz', 8, 'Why should permission confirmations be documented?'),
  ('m4-quiz', 9, 'What should you do if unsure about music licensing for a video?'),
  ('m4-quiz', 10, 'Professional marketing support requires:'),
  ('m5-quiz', 1, 'What is the primary purpose of a brand book?'),
  ('m5-quiz', 2, 'Brand discipline requires'),
  ('m5-quiz', 3, 'If a brand book does not exist, the administrative staff should'),
  ('m5-quiz', 4, 'When should escalation occur?'),
  ('m5-quiz', 5, 'Consistency builds'),
  ('m6-quiz', 1, 'Editing a template means…'),
  ('m6-quiz', 2, 'Which element must never be changed?'),
  ('m6-quiz', 3, 'Where should brand colors and fonts come from?'),
  ('m6-quiz', 4, 'What does locking do?'),
  ('m6-quiz', 5, 'In the standard production workflow, what comes right after preparing the material?'),
  ('m7-quiz', 1, 'Why should duplication be used instead of redesign?'),
  ('m7-quiz', 2, 'What is the purpose of content lifecycle management?'),
  ('m7-quiz', 3, 'Which of the following does duplication preserve?'),
  ('m7-quiz', 4, 'Folder structure should reflect:'),
  ('m7-quiz', 5, 'Why is resizing useful?'),
  ('m7-quiz', 6, 'After resizing, you should:'),
  ('m7-quiz', 7, 'Version control helps prevent:'),
  ('m7-quiz', 8, 'What supports reliable version tracking?'),
  ('m7-quiz', 9, 'Platform-specific exports ensure:'),
  ('m7-quiz', 10, 'Controlled workflow supports:'),
  ('m8-quiz', 1, 'What is the role of AI in your workflow?'),
  ('m8-quiz', 2, 'An AI-written caption is ready. What next?'),
  ('m8-quiz', 3, 'A stock photo is used for a specific listing. Is that fine?'),
  ('m8-quiz', 4, 'When is Unsplash appropriate?'),
  ('m8-quiz', 5, 'Who is responsible for accuracy of AI-assisted content?'),
  ('m9-quiz', 1, 'One quality-control category fails. What happens?'),
  ('m9-quiz', 2, 'Which is a DON’T?'),
  ('m9-quiz', 3, 'Why check mobile readability?'),
  ('m9-quiz', 4, 'Which details are checked under data accuracy?'),
  ('m9-quiz', 5, 'What does the Sears example show?'),
  ('m10-quiz', 1, 'Which email promotes one listing, announcement or event?'),
  ('m10-quiz', 2, 'Where should marketing emails be sent from?'),
  ('m10-quiz', 3, 'Which principle guides email design?'),
  ('m10-quiz', 4, 'Which email builds credibility with a successful sale?'),
  ('m10-quiz', 5, 'Before sending, which check applies?'),
  ('final-check', 1, 'What is the administrative role in social media execution?'),
  ('final-check', 2, 'How should engagement metrics (clicks, shares, reach) be used by admin staff?'),
  ('final-check', 3, 'Which aspect ratio is used for Reels and TikTok?'),
  ('final-check', 4, 'What is the primary purpose of the Karl Borggrafe Chart?'),
  ('final-check', 5, 'Which of the following best describes Gestalt Principles?'),
  ('final-check', 6, 'What should you do if the content origin is unclear?'),
  ('final-check', 7, 'Copyright automatically protects:'),
  ('final-check', 8, 'Brand discipline requires'),
  ('final-check', 9, 'In the standard production workflow, what comes right after preparing the material?'),
  ('final-check', 10, 'Why should duplication be used instead of redesign?'),
  ('final-check', 11, 'Folder structure should reflect:'),
  ('final-check', 12, 'A stock photo is used for a specific listing. Is that fine?'),
  ('final-check', 13, 'One quality-control category fails. What happens?'),
  ('final-check', 14, 'What does the Sears example show?'),
  ('final-check', 15, 'Where should marketing emails be sent from?'),
  ('final-check', 16, 'Before sending, which check applies?')
) v(lesson, position, prompt)
join public.courses c on c.slug = 'visual-social'
join public.course_modules m on m.course_id = c.id
join public.lessons l on l.module_id = m.id and l.slug = v.lesson;

-- the two written answers of the practical assessment
insert into public.lesson_prompts (lesson_id, position, draft_key, label)
select l.id, v.position, v.draft_key, v.label
from (values
  ('practical', 1, 'vs-posts-link', 'Link to your four posts (a Canva share link or a shared folder)'),
  ('practical', 2, 'vs-captions', 'Your caption for each platform: Instagram, Facebook, LinkedIn and Google Business Profile')
) v(lesson, position, draft_key, label)
join public.courses c on c.slug = 'visual-social'
join public.course_modules m on m.course_id = c.id
join public.lessons l on l.module_id = m.id and l.slug = v.lesson;

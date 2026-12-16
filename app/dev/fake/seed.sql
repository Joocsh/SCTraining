-- ════════════════════════════════════════════════════════════════════
-- Practice people for the local practice database (dev/fake/db.js).
-- Never loaded anywhere else. Passwords are practice values for this
-- local database only (stored as "practice:<password>"); the demo session
-- (dev/mock.js) signs these people in without typing them.
--
--   Paula Admin      admin
--   Carlos Coach     coach, team: Ana, Ben, Cara
--   Ana Practice     associate with progress, emails (one graded) and scores
--   Ben Newcomer     associate on a first visit: nothing done, nothing assigned
--   Cara Reset       associate who must choose a new password
--   Dan Former       associate whose account is deactivated
-- ════════════════════════════════════════════════════════════════════
insert into auth.users (id, email, encrypted_password, raw_user_meta_data, created_at, last_sign_in_at, banned_until) values
  ('a0000000-0000-4000-8000-000000000001', 'paula.admin@practice.test',  'practice:Practice-1234', '{"full_name":"Paula Admin"}',  '2026-09-01T15:00:00Z', '2026-12-02T16:00:00Z', null),
  ('a0000000-0000-4000-8000-000000000002', 'carlos.coach@practice.test', 'practice:Practice-1234', '{"full_name":"Carlos Coach"}', '2026-09-15T15:00:00Z', '2026-12-01T18:30:00Z', null),
  ('a0000000-0000-4000-8000-000000000003', 'ana@practice.test',          'practice:Practice-1234', '{"full_name":"Ana Practice"}', '2026-10-20T15:00:00Z', '2026-12-02T14:10:00Z', null),
  ('a0000000-0000-4000-8000-000000000004', 'ben@practice.test',          'practice:Practice-1234', '{"full_name":"Ben Newcomer"}', '2026-11-28T15:00:00Z', null, null),
  ('a0000000-0000-4000-8000-000000000005', 'cara@practice.test',         'practice:Practice-1234', '{"full_name":"Cara Reset"}',   '2026-11-30T15:00:00Z', null, null),
  ('a0000000-0000-4000-8000-000000000006', 'dan@practice.test',          'practice:Practice-1234', '{"full_name":"Dan Former"}',   '2026-09-20T15:00:00Z', '2026-10-05T15:00:00Z', '2126-01-01T00:00:00Z');

update public.profiles set app_role = 'admin', onboarded_at = '2026-09-01T15:05:00Z' where id = 'a0000000-0000-4000-8000-000000000001';
update public.profiles set app_role = 'coach', onboarded_at = '2026-09-15T15:05:00Z', created_by = 'a0000000-0000-4000-8000-000000000001' where id = 'a0000000-0000-4000-8000-000000000002';
update public.profiles set created_by = 'a0000000-0000-4000-8000-000000000002', created_at = u.created_at
  from auth.users u where u.id = profiles.id and profiles.id in ('a0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000005');
update public.profiles set created_at = u.created_at from auth.users u where u.id = profiles.id;
update public.profiles set onboarded_at = '2026-10-20T15:10:00Z', last_path = 'va/sop-foundations.html',
  assigned_role_id = (select id from public.sim_roles where slug = 'tc') where id = 'a0000000-0000-4000-8000-000000000003';
update public.profiles set must_change_password = true where id = 'a0000000-0000-4000-8000-000000000005';

insert into public.coach_assignments (coach_id, associate_id, assigned_at) values
  ('a0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000003', '2026-10-20T15:20:00Z'),
  ('a0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000004', '2026-11-28T15:20:00Z'),
  ('a0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000005', '2026-11-30T15:20:00Z');

-- Ana: the Introduction done, SOP Foundations half way, Asana done, Marketing assigned
insert into public.lesson_completions (user_id, lesson_id, completed_at)
  select 'a0000000-0000-4000-8000-000000000003', l.id, '2026-10-22T15:00:00Z'::timestamptz + (m.position * 10 + l.position) * interval '7 minutes'
  from public.lessons l join public.course_modules m on m.id = l.module_id join public.courses c on c.id = m.course_id where c.slug = 'intro';
insert into public.course_completions (user_id, course_id, completed_at)
  select 'a0000000-0000-4000-8000-000000000003', id, '2026-10-23T16:00:00Z' from public.courses where slug = 'intro';

insert into public.course_assignments (associate_id, course_id, assigned_by, assigned_at)
  select 'a0000000-0000-4000-8000-000000000003', id, 'a0000000-0000-4000-8000-000000000002', '2026-10-24T15:00:00Z' from public.courses where slug in ('sop', 'asana', 'marketing', 'va-training', 'visual-social');
insert into public.simulation_assignments (associate_id, role_id, assigned_by, assigned_at)
  select 'a0000000-0000-4000-8000-000000000003', id, 'a0000000-0000-4000-8000-000000000002', '2026-11-02T15:00:00Z' from public.sim_roles where slug in ('tc', 'lc');

insert into public.lesson_completions (user_id, lesson_id, completed_at)
  select 'a0000000-0000-4000-8000-000000000003', l.id, '2026-11-05T15:00:00Z'::timestamptz + row_number() over (order by m.position, l.position) * interval '1 day'
  from public.lessons l join public.course_modules m on m.id = l.module_id join public.courses c on c.id = m.course_id
  where c.slug = 'sop' and (m.position, l.position) in (select m2.position, l2.position from public.lessons l2 join public.course_modules m2 on m2.id = l2.module_id
    join public.courses c2 on c2.id = m2.course_id where c2.slug = 'sop' order by m2.position, l2.position limit 5);
insert into public.lesson_completions (user_id, lesson_id, completed_at)
  select 'a0000000-0000-4000-8000-000000000003', l.id, '2026-11-15T15:00:00Z'::timestamptz + row_number() over (order by m.position, l.position) * interval '3 hours'
  from public.lessons l join public.course_modules m on m.id = l.module_id join public.courses c on c.id = m.course_id where c.slug = 'asana';
insert into public.course_completions (user_id, course_id, completed_at)
  select 'a0000000-0000-4000-8000-000000000003', id, '2026-11-18T17:00:00Z' from public.courses where slug = 'asana';

-- Ana's checks: a first try wrong, then right; a second question right
insert into public.question_attempts (user_id, question_id, is_correct, attempted_at)
  select 'a0000000-0000-4000-8000-000000000003', q.id, x.ok, x.at
  from (select q.id, row_number() over (order by m.position, l.position, q.position) n
        from public.questions q join public.lessons l on l.id = q.lesson_id join public.course_modules m on m.id = l.module_id
        join public.courses c on c.id = m.course_id where c.slug = 'intro' and q.type <> 'poll') q
  join (values (1, false, '2026-10-22T15:10:00Z'::timestamptz), (1, true, '2026-10-22T15:12:00Z'), (2, true, '2026-10-22T15:30:00Z'), (3, true, '2026-10-22T16:00:00Z')) x(n, ok, at) on x.n = q.n;

-- Ana's simulation scores
insert into public.role_mode_scores (user_id, role_mode_id, score, updated_at)
  select 'a0000000-0000-4000-8000-000000000003', m.id, x.score, x.at
  from public.role_modes m join public.sim_roles r on r.id = m.role_id
  join (values ('tc', 'quiz', 6, '2026-11-25T15:00:00Z'::timestamptz), ('tc', 'prompt', 7, '2026-11-26T15:00:00Z'), ('lc', 'quiz', 5, '2026-11-27T15:00:00Z')) x(role, mode, score, at)
    on x.role = r.slug and x.mode::public.sim_mode = m.mode;

-- Ana's emails: one graded by Carlos, one waiting
insert into public.email_submissions (user_id, scenario_id, body, submitted_at)
  select 'a0000000-0000-4000-8000-000000000003', id, x.body, x.at from public.email_scenarios s
  join (values ('tc-tx-welcome-email', 'Hi Maria, welcome! I am your transaction coordinator and I will keep you posted on every date until closing.', '2026-11-26T16:00:00Z'::timestamptz),
               ('tc-tx-funds-confirmation', 'Hello Mr. Lee, this is to confirm the title company received the earnest money today. Next up is the inspection.', '2026-11-29T16:00:00Z')) x(slug, body, at)
    on x.slug = s.slug;
insert into public.email_grades (submission_id, grader_id, score, feedback, graded_at)
  select e.id, 'a0000000-0000-4000-8000-000000000002', 4, 'Clear and warm. Add the closing date next time.', '2026-11-27T15:00:00Z'
  from public.email_submissions e join public.email_scenarios s on s.id = e.scenario_id where s.slug = 'tc-tx-welcome-email';

-- what Ana was doing in the TC simulation
insert into public.simulation_sessions (user_id, role_id, state, updated_at)
  select 'a0000000-0000-4000-8000-000000000003', id, '{"step":3}', '2026-11-30T15:00:00Z' from public.sim_roles where slug = 'tc';

-- the triggers date the notifications now; give them the dates of what they are about,
-- so "2 days ago" reads the same on every snapshot. Ana has read the older ones.
update public.notifications n set created_at = case n.type
    when 'course_assigned' then '2026-10-24T15:00:00Z'::timestamptz
    when 'simulation_assigned' then '2026-11-02T15:00:00Z'
    when 'email_graded' then '2026-11-27T15:00:00Z'
    else (select coalesce(max(assigned_at), '2026-10-20T15:20:00Z') from public.coach_assignments a where a.associate_id = n.recipient_id or a.associate_id = n.person_id) end;
update public.notifications set read_at = '2026-11-20T15:00:00Z'
  where recipient_id = 'a0000000-0000-4000-8000-000000000003' and created_at < '2026-11-01';

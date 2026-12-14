-- ════════════════════════════════════════════════════════════════════
-- Skill Cloud Academy · new training: Real Estate Virtual Assistant
-- Run after 0020_page_gate.sql.
--
--   Eleven modules of video lessons, two references and four assessments
--   (80% to pass). Like every training it opens once it is assigned.
--   The page: app/src/pages/user/courses/VirtualAssistant.jsx. The videos
--   live on the server, not in the repository (deploy/media.sh).
-- ════════════════════════════════════════════════════════════════════

insert into public.courses (department_id, slug, title, description, page_path, image_path, position)
select d.id, 'va-training', 'Real Estate Virtual Assistant',
  'Customer service, the transaction process and the tools of a real estate VA, in short videos with assessments.',
  'va/virtual-assistant.html', 'assets/img/va/ai-ops/m2-foundations.jpg',
  (select coalesce(max(position), 0) + 1 from public.courses where department_id = d.id)
from public.departments d where d.slug = 'va';

insert into public.course_modules (course_id, position, title)
select c.id, v.position, v.title
from (values
  (1, 'Start'),
  (2, 'Module 1 · Area Flowchart'),
  (3, 'Module 2 · Customer Service & Communication'),
  (4, 'Module 3 · Real Estate Transaction Process'),
  (5, 'Module 4 · VA Tools & Real Estate Procedures'),
  (6, 'Module 5 · Dropbox'),
  (7, 'Module 6 · Notion'),
  (8, 'Module 7 · DotLoop'),
  (9, 'Module 8 · DocuSign'),
  (10, 'Module 9 · Lead Generation'),
  (11, 'Module 10 · TransactionDesk Training'),
  (12, 'Module 11 · Final Assessment'),
  (13, 'Finish')
) v(position, title)
join public.courses c on c.slug = 'va-training';

insert into public.lessons (module_id, position, slug, title)
select m.id, v.position, v.slug, v.title
from (values
  (1, 1, 'welcome', 'Welcome'),
  (2, 1, 'area-flowchart', 'Area Flowchart'),
  (3, 1, 'good-customer-service', 'Good Customer Services Practices'),
  (3, 2, 'phone-etiquette', 'The Do’s & Don’ts of Phone Etiquette'),
  (3, 3, 'gmail-labels', 'How to Organize Your Emails Using Gmail Labels'),
  (3, 4, 'outlook-tips', 'Microsoft Outlook Tips and Tricks'),
  (3, 5, 'customer-service-check', 'Customer service assessment'),
  (4, 1, 'agent-check-ins', 'Agent Check Ins'),
  (4, 2, 'how-transaction-works', 'How Does a Real Estate Transaction Work'),
  (4, 3, 'transaction-flowchart', 'Real Estate Transaction Process Flowchart'),
  (4, 4, 'mls-in-real-estate', 'MLS in Real Estate'),
  (4, 5, 'schedule-showing', 'How to Schedule a House Showing'),
  (4, 6, 'transaction-check', 'Flowchart assessment'),
  (5, 1, 'prelisting-package', 'What to Include for a Successful Prelisting Package'),
  (5, 2, 'supra-ekey', 'How to Use Supra E-Key'),
  (5, 3, 'fill-out-contract', 'How to Fill Out a Real Estate Contract'),
  (5, 4, 'tools-check', 'VA tools assessment'),
  (6, 1, 'dropbox-basics', 'Dropbox Basics'),
  (7, 1, 'what-is-notion', 'What Is Notion'),
  (7, 2, 'notion-basics', 'Notion Training: The Basics'),
  (7, 3, 'notion-crm', 'Notion CRM for Real Estate Agents'),
  (7, 4, 'notion-task-management', 'Notion: Task Management Tool'),
  (8, 1, 'what-is-dotloop', 'What Is DotLoop'),
  (8, 2, 'first-loop-transaction', 'How to Create Your First Loop Transaction'),
  (9, 1, 'docusign-esignature', 'DocuSign eSignature: How It Works'),
  (10, 1, 'lead-generation', 'Real Estate Lead Generation'),
  (11, 1, 'transactiondesk-guide', 'TransactionDesk guide'),
  (11, 2, 'agent-cloud', 'Lone Wolf Agent Cloud'),
  (11, 3, 'transactiondesk-tutorial', 'Transaction Desk Tutorial'),
  (11, 4, 'transactiondesk-listing', 'How to Create a Listing Using TransactionDesk and Authentisign'),
  (12, 1, 'final-assessment', 'Final assessment'),
  (13, 1, 'finish', 'Training complete')
) v(module, position, slug, title)
join public.courses c on c.slug = 'va-training'
join public.course_modules m on m.course_id = c.id and m.position = v.module;

-- the graded questions, in page order
insert into public.questions (lesson_id, position, type, prompt)
select l.id, v.position, 'choice'::public.question_type, v.prompt
from (values
  ('customer-service-check', 1, 'Active listening is an essential component of good customer service.'),
  ('customer-service-check', 2, 'Using empathy and understanding to connect with customers helps build rapport.'),
  ('customer-service-check', 3, 'It''s acceptable to share a customer''s personal information with colleagues to resolve their issue more efficiently.'),
  ('customer-service-check', 4, 'Timely response to customer inquiries is a key element of good customer service.'),
  ('customer-service-check', 5, 'Being patient with customers, even when they are upset, is important for providing excellent service.'),
  ('customer-service-check', 6, 'Good customer service means always agreeing with the customer, even if they are wrong.'),
  ('customer-service-check', 7, 'Providing clear and accurate information to customers is crucial for their satisfaction.'),
  ('customer-service-check', 8, 'Following up with customers after resolving their issue is unnecessary and can be seen as intrusive.'),
  ('customer-service-check', 9, 'Escalating a customer''s issue to a higher authority should only be done as a last resort when standard procedures have not resolved the issue.'),
  ('customer-service-check', 10, 'Good customer service involves continuously improving processes and seeking feedback from customers.'),
  ('transaction-check', 1, 'Which of the following is a typical step in a real estate transaction flow chart?'),
  ('transaction-check', 2, 'What is the significance or definition of ''EMD'' in the context of real estate?'),
  ('transaction-check', 3, 'What is the definition or purpose of an escrow in the context of real estate?'),
  ('transaction-check', 4, 'In a real estate flowchart, what does a ''home inspection'' typically represent?'),
  ('transaction-check', 5, 'In real estate, if a home inspection yields negative results, is it possible for the buyer or the buyer''s agent to renegotiate the price and terms of the contract?'),
  ('transaction-check', 6, 'What is a common role of a real estate agent in a transaction?'),
  ('transaction-check', 7, 'What role does the title company play in a real estate transaction?'),
  ('transaction-check', 8, 'When scheduling showings for a property, which factor is most important to consider?'),
  ('transaction-check', 9, 'What does MLS stand for in the context of real estate?'),
  ('transaction-check', 10, 'What is the primary purpose of an MLS system?'),
  ('tools-check', 1, 'What is the primary purpose of the listing package from the seller''s perspective in real estate?'),
  ('tools-check', 2, 'What is the primary purpose of using a lockbox in real estate?'),
  ('tools-check', 3, 'When are contractor lockboxes typically employed in real estate transactions, and what distinguishes them from Supra lockboxes?'),
  ('tools-check', 4, 'What is the key difference between emergency lockboxes and contractor lockboxes in the realm of real estate, and when are they typically utilized?'),
  ('tools-check', 5, 'The primary purpose of a real estate purchase and sale agreement is to outline the terms and conditions of the property transaction, including the price, contingencies, and responsibilities of both the buyer and seller.'),
  ('tools-check', 6, 'Contingencies in a purchase and sale agreement are conditions that must be met for the contract to move forward. Common contingencies include inspections, financing, and appraisals.'),
  ('tools-check', 7, 'The closing date is the date when the property''s ownership is officially transferred from the seller to the buyer, and all financial transactions are completed.'),
  ('tools-check', 8, 'If either party (buyer and seller) breaches the agreement, there may be legal consequences, including potential financial penalties or a lawsuit for specific performance or damages.'),
  ('tools-check', 9, 'The purchase price is usually specified in the agreement, and it outlines how and when the buyer will provide the funds to the seller, such as through a mortgage, cash, or a combination of methods.'),
  ('final-assessment', 1, 'How would you define a Home Inspection?'),
  ('final-assessment', 2, 'In real estate, what does the term ''lead'' typically refer to?'),
  ('final-assessment', 3, 'What is an Offer?'),
  ('final-assessment', 4, 'In a real estate deal, what purpose does escrow serve?'),
  ('final-assessment', 5, 'What does MLS stand for?'),
  ('final-assessment', 6, 'How is a property showing scheduled for a buyer?')
) v(lesson, position, prompt)
join public.courses c on c.slug = 'va-training'
join public.course_modules m on m.course_id = c.id
join public.lessons l on l.module_id = m.id and l.slug = v.lesson;

-- the two written answers of the final assessment
insert into public.lesson_prompts (lesson_id, position, draft_key, label)
select l.id, v.position, v.draft_key, v.label
from (values
  ('final-assessment', 1, 'vt-lockbox', 'What is a lockbox?'),
  ('final-assessment', 2, 'vt-emd', 'How would you define an Earnest Money Deposit (EMD) in a real estate transaction?')
) v(lesson, position, draft_key, label)
join public.courses c on c.slug = 'va-training'
join public.course_modules m on m.course_id = c.id
join public.lessons l on l.module_id = m.id and l.slug = v.lesson;

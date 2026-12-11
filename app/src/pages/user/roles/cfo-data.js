/* The CFO & Bookkeeper simulation's Deadline Quiz and Prompt Practice
   (window.QUIZ_DATA and window.PROMPT_TEMPLATES of roles/cfo-bookkeeper.html). */
export const QUIZ = [
    { q: 'What is the primary purpose of reconciling a commission log against bank deposits?',
      a: ['To make the numbers look better for investors', 'To confirm the recorded income actually matches what was received', 'It is optional if the log looks correct', 'To calculate agent bonuses'], c: 1 },
    { q: 'You find a duplicate entry in a financial log. What is the correct first action?',
      a: ['Delete it silently so totals match', 'Document a corrected, adjusting entry explaining the error', 'Adjust the bank total instead to force a match', 'Ignore it if the amount is small'], c: 1 },
    { q: 'What does an account receivable aging past 90 days typically require?',
      a: ['No action, it will resolve itself', 'Escalated collection follow-up', 'Automatic write-off with no review', 'A discount offer only'], c: 1 },
    { q: 'What does NOI (Net Operating Income) represent?',
      a: ['Total revenue before any expenses', 'Revenue minus operating expenses, before debt service', 'Only the commission portion of revenue', 'A tax filing category'], c: 1 },
    { q: 'What should never happen when correcting a bookkeeping discrepancy?',
      a: ['Documenting the reason for the correction', 'Making the correction without any documentation or audit trail', 'Reviewing the correction with a second person', 'Keeping the original entry visible with a note'], c: 1 },
    { q: 'Which week of a standard month-end close cycle typically includes final financial statement review?',
      a: ['Week 1', 'Week 2', 'Week 3', 'Week 4'], c: 3 }
  ];

export const PROMPTS = [
    { title: 'Budget Variance Memo', badge: 'Memo', category: 'Reporting',
      desc: 'Draft a variance memo comparing budgeted vs actual figures.',
      tip: "Giving both the dollar and percentage variance lets the reader judge materiality immediately, a 15% swing on a small budget line reads very differently from the same percentage on a major expense category.",
      template: 'Draft a [Period] budget variance memo. Budgeted [Budget_Revenue] revenue, achieved [Actual_Revenue] ([Revenue_Variance]% above/below). OpEx [Actual_OpEx] vs [Budget_OpEx] budget ([OpEx_Variance]% over/under). 200-word executive summary.',
      vars: [
        { id: 'Period', label: 'Period', type: 'text', default: 'Q1' },
        { id: 'Budget_Revenue', label: 'Budgeted Revenue', type: 'text', default: '$45,000' },
        { id: 'Actual_Revenue', label: 'Actual Revenue', type: 'text', default: '$52,000' },
        { id: 'Revenue_Variance', label: 'Revenue Variance %', type: 'text', default: '15.6' },
        { id: 'Actual_OpEx', label: 'Actual OpEx', type: 'text', default: '$38,000' },
        { id: 'Budget_OpEx', label: 'Budgeted OpEx', type: 'text', default: '$35,000' },
        { id: 'OpEx_Variance', label: 'OpEx Variance %', type: 'text', default: '8.6' }
      ] },
    { title: 'Explain a Financial Concept', badge: 'Explain', category: 'Reporting',
      desc: 'Explain a financial concept in plain English for a new team member.',
      tip: "Asking for the definition AND the concrete action thresholds (30/60/90 days) turns a textbook explanation into something a new bookkeeper can actually apply the same day.",
      template: 'Explain [Concept] in plain English for a new bookkeeper. Include what it is, why it matters in real estate, and what action to take at 30, 60, and 90+ days overdue.',
      vars: [ { id: 'Concept', label: 'Concept', type: 'text', default: 'accounts receivable aging' } ] },
    { title: 'Monthly Bookkeeping Checklist', badge: 'Checklist', category: 'Reporting',
      desc: 'Build a week-by-week monthly bookkeeping task checklist.',
      tip: "Breaking the month into weekly phases (reconciliation, payroll, AR follow-up, close) instead of one long list is what keeps month-end from turning into a last-minute scramble.",
      template: 'Create a monthly bookkeeping task checklist. Week 1: [Week1_Tasks]. Week 2: [Week2_Tasks]. Week 3: [Week3_Tasks]. Week 4: [Week4_Tasks].',
      vars: [
        { id: 'Week1_Tasks', label: 'Week 1 Tasks', type: 'text', default: 'reconcile bank accounts, review AP' },
        { id: 'Week2_Tasks', label: 'Week 2 Tasks', type: 'text', default: 'payroll, expense categorization' },
        { id: 'Week3_Tasks', label: 'Week 3 Tasks', type: 'text', default: 'AR follow-ups, vendor invoices' },
        { id: 'Week4_Tasks', label: 'Week 4 Tasks', type: 'text', default: 'month-end close, statement review' }
      ] },
    { title: 'Vendor Payment Email', badge: 'Email', category: 'Communications',
      desc: 'Address an overdue vendor invoice professionally.',
      tip: "Leading with acknowledgment of the oversight and a firm payment date (not a vague 'soon') is what keeps a vendor relationship intact after a real billing delay.",
      template: 'Write a professional email to a vendor with an outstanding invoice of [Invoice_Amount] from [Days_Overdue] days ago. Acknowledge the oversight, confirm details, provide a payment date within [Payment_Days] business days. Professional, apologetic tone.',
      vars: [
        { id: 'Invoice_Amount', label: 'Invoice Amount', type: 'text', default: '$3,200' },
        { id: 'Days_Overdue', label: 'Days Overdue', type: 'text', default: '45' },
        { id: 'Payment_Days', label: 'Payment Timeline (business days)', type: 'text', default: '10' }
      ] },
    { title: 'Investor Update Narrative', badge: 'Report', category: 'Communications',
      desc: 'Write a brief quarterly investor update.',
      tip: "Naming a specific one-off event (like an HVAC repair) alongside the topline numbers gives investors context for a variance, instead of leaving them to wonder why a number moved.",
      template: 'Write a brief investor update: NOI this quarter [Current_NOI], up/down from [Prior_NOI]. Occupancy [Occupancy]%. [Notable_Event]. Expect next quarter NOI between [NOI_Low] to [NOI_High].',
      vars: [
        { id: 'Current_NOI', label: 'This Quarter NOI', type: 'text', default: '$128,000' },
        { id: 'Prior_NOI', label: 'Prior Quarter NOI', type: 'text', default: '$112,000' },
        { id: 'Occupancy', label: 'Occupancy %', type: 'text', default: '96' },
        { id: 'Notable_Event', label: 'Notable One-Off Event', type: 'text', default: 'One property had an $8,500 HVAC repair' },
        { id: 'NOI_Low', label: 'Next Quarter NOI (Low)', type: 'text', default: '$130,000' },
        { id: 'NOI_High', label: 'Next Quarter NOI (High)', type: 'text', default: '$135,000' }
      ] },
    { title: 'Commission Reconciliation Summary', badge: 'Reconciliation', category: 'Communications',
      desc: 'Summarize a commission log reconciliation against bank deposits.',
      tip: "Stating the log total, the bank total, and the exact gap between them up front is what makes a reconciliation summary scannable instead of requiring the reader to do the subtraction themselves.",
      template: 'Summarize this commission reconciliation: log total [Log_Total], bank deposits [Bank_Total]. Discrepancy found: [Discrepancy_Description]. State the corrected total and the resolution.',
      vars: [
        { id: 'Log_Total', label: 'Commission Log Total', type: 'text', default: '$19,795.00' },
        { id: 'Bank_Total', label: 'Bank Deposit Total', type: 'text', default: '$14,945.00' },
        { id: 'Discrepancy_Description', label: 'Discrepancy Description', type: 'text', default: 'duplicate entry for the same closing, entered twice under two closing numbers' }
      ] },
    { title: 'Discrepancy Flag Note', badge: 'Flag', category: 'Communications',
      desc: 'Document a financial discrepancy for the audit trail.',
      tip: "A documented flag note (what was found, why, and how it was corrected) is what protects you if the same question comes up again in a future audit or review.",
      template: 'Draft a discrepancy flag note for the file. Issue: [Issue_Description]. Amount: [Amount]. Resolution: [Resolution]. Include the date discovered and who to notify.',
      vars: [
        { id: 'Issue_Description', label: 'Issue Description', type: 'text', default: 'Duplicate commission entry for the same closing under two closing numbers' },
        { id: 'Amount', label: 'Amount', type: 'text', default: '$4,850.00' },
        { id: 'Resolution', label: 'Resolution', type: 'text', default: 'Removed the duplicate entry, corrected total now matches bank deposits' }
      ] },
    { title: 'Cash Flow Forecast', badge: 'Forecast', category: 'Communications',
      desc: 'Draft a forward-looking cash flow forecast based on a growth assumption.',
      tip: "Naming the specific growth assumption (15% over Q2) in the prompt itself means the forecast's logic is transparent and easy to challenge or adjust, instead of a black-box number.",
      template: 'Draft a cash flow forecast for [Period] assuming [Growth_Pct]% growth over [Base_Period].',
      vars: [
        { id: 'Period', label: 'Forecast Period', type: 'text', default: 'Q3' },
        { id: 'Growth_Pct', label: 'Growth Assumption %', type: 'text', default: '15' },
        { id: 'Base_Period', label: 'Base Period', type: 'text', default: 'Q2' }
      ] }
  ];

/* The Property Manager simulation's Deadline Quiz and Prompt Practice
   (window.QUIZ_DATA and window.PROMPT_TEMPLATES of roles/property-manager.html). */
export const QUIZ = [
    { q: 'What federal law prohibits rental discrimination based on race, religion, national origin, sex, disability, and familial status?',
      a: ['The Truth in Lending Act', 'The Fair Housing Act', 'The Fair Credit Reporting Act', 'RESPA'], c: 1 },
    { q: 'Refusing to rent to a family because they have young children is discrimination based on which protected class?',
      a: ['Familial status', 'National origin', 'Religion', 'Disability'], c: 0 },
    { q: 'If you deny an applicant partly because of information in a credit report, what does the FCRA require you to send them?',
      a: ['A rent increase notice', 'An adverse action notice', 'A lease renewal offer', 'A move-in checklist'], c: 1 },
    { q: 'What income-to-rent ratio do most landlords require as a standard screening threshold?',
      a: ['1.5x monthly rent', '2x monthly rent', '3x monthly rent', '5x monthly rent'], c: 2 },
    { q: 'Per this workflow, how many hours after move-in is the move-in inspection checklist typically due back?',
      a: ['24 hours', '48 hours', '5 business days', '30 days'], c: 1 },
    { q: 'What should happen every time screening criteria are applied to an applicant?',
      a: ["Criteria can flex based on the owner's personal preference", 'Criteria must be applied consistently to every applicant', 'Criteria only apply to applicants without references', 'Criteria are optional once income is verified'], c: 1 }
  ];

export const PROMPTS = [
    { title: 'Rental Inquiry Reply', badge: 'Email', category: 'Communications',
      desc: 'Respond to a prospective tenant inquiring about a vacant unit.',
      tip: "Confirming availability and giving a clear next step (schedule a showing, here's the application) in the same email keeps a warm lead from going cold while they wait for a reply.",
      template: 'Write a professional response to a rental inquiry for a [Beds] bedroom, [Baths] bathroom unit at [Address]. Monthly rent [Rent]. Available [Date]. Include a placeholder application link and note that showings are by appointment.',
      vars: [
        { id: 'Beds', label: 'Bedrooms', type: 'text', default: '2' },
        { id: 'Baths', label: 'Bathrooms', type: 'text', default: '1' },
        { id: 'Address', label: 'Address', type: 'text', default: '1204 Atlantic Ave, Virginia Beach' },
        { id: 'Rent', label: 'Monthly Rent', type: 'text', default: '$1,850' },
        { id: 'Date', label: 'Available Date', type: 'text', default: 'June 1' }
      ] },
    { title: 'Conditional Approval Email', badge: 'Email', category: 'Communications',
      desc: 'Notify an applicant their application is approved pending final verification.',
      tip: "Naming the exact documents needed and a firm deadline (48 hours) turns a vague 'we need more info' into something the applicant can act on immediately.",
      template: 'Write an email to a rental applicant, [Applicant_Name], letting them know their application is approved pending verification of employment. Ask for the last two pay stubs and an offer letter within [Deadline_Hours] hours.',
      vars: [
        { id: 'Applicant_Name', label: 'Applicant Name', type: 'text', default: 'Marcus Webb' },
        { id: 'Deadline_Hours', label: 'Deadline (hours)', type: 'text', default: '48' }
      ] },
    { title: 'Denial Letter', badge: 'Compliance', category: 'Communications',
      desc: 'Draft a compliant denial letter after a failed screening criterion.',
      tip: "Denial letters are a fair housing and adverse-action risk if they're vague, inconsistent, or over-explain. Stating the factual reason plainly, without elaboration, is what keeps them defensible.",
      template: "Write a professional denial letter for a rental application. Reason: [Denial_Reason]. Be polite and do not elaborate beyond the stated reason.",
      vars: [ { id: 'Denial_Reason', label: 'Denial Reason', type: 'text', default: 'insufficient income (did not meet 3x monthly rent)' } ] },
    { title: 'Lease Summary', badge: 'Summary', category: 'Communications',
      desc: 'Summarize the key tenant obligations in a lease before a renewal or review conversation.',
      tip: "Asking for specific fields (rent due date, late fee, pet policy, notice period) instead of a general summary is what makes the output something you can actually act on in a tenant conversation.",
      template: "Summarize the key tenant obligations in the following residential lease. Highlight: rent due date, late fee policy, pet policy, maintenance responsibilities, and notice period for non-renewal.\n\n[Lease_Text]",
      vars: [ { id: 'Lease_Text', label: 'Paste Lease Text', type: 'textarea', default: '[Paste lease text here]' } ] },
    { title: 'Move-In Instructions', badge: 'Email', category: 'Communications',
      desc: 'Send a new tenant everything they need to know before move-in day.',
      tip: "Bundling key pickup, utility setup, and the inspection deadline into one email means the tenant only has one place to look, instead of three separate messages to track.",
      template: 'Draft a move-in instruction email for a new tenant moving in [Move_In_Date]. Include a placeholder for key pickup location and time, a utility setup reminder, and a note about the move-in inspection checklist due within [Inspection_Hours] hours.',
      vars: [
        { id: 'Move_In_Date', label: 'Move-In Date', type: 'text', default: 'June 1' },
        { id: 'Inspection_Hours', label: 'Inspection Deadline (hours)', type: 'text', default: '48' }
      ] },
    { title: 'Lease Renewal Offer', badge: 'Email', category: 'Communications',
      desc: 'Offer a lease renewal with an adjusted rent amount.',
      tip: "Leading with a friendly, appreciative tone before the rent increase, and being specific about the new amount, reads as a genuine offer rather than a notice, which improves renewal rates.",
      template: 'Write a lease renewal offer to a tenant whose lease expires [Expiration_Date]. Offer a [Term_Months] month renewal at [New_Rent]/month (up from [Old_Rent]). Friendly tone, emphasize the value of renewing.',
      vars: [
        { id: 'Expiration_Date', label: 'Lease Expiration Date', type: 'text', default: 'August 31' },
        { id: 'Term_Months', label: 'Renewal Term (months)', type: 'text', default: '12' },
        { id: 'New_Rent', label: 'New Rent', type: 'text', default: '$1,950' },
        { id: 'Old_Rent', label: 'Current Rent', type: 'text', default: '$1,850' }
      ] },
    { title: 'Maintenance Request Acknowledgment', badge: 'Email', category: 'Operations',
      desc: 'Acknowledge a tenant maintenance request and set expectations.',
      tip: "Confirming receipt and giving a realistic timeframe immediately reduces follow-up calls and keeps the tenant relationship from souring while a repair is scheduled.",
      template: 'Write an email acknowledging a maintenance request from a tenant about [Issue_Description]. Confirm a technician will be scheduled within [Response_Days] business days and ask for their preferred access times.',
      vars: [
        { id: 'Issue_Description', label: 'Issue Description', type: 'text', default: 'a leaking kitchen faucet' },
        { id: 'Response_Days', label: 'Response Time (business days)', type: 'text', default: '2' }
      ] },
    { title: 'Security Deposit Itemization', badge: 'Compliance', category: 'Operations',
      desc: 'Draft the itemized deposit accounting sent after a tenant moves out.',
      tip: "Most states require an itemized, documented list of deposit deductions within a set number of days after move-out. Naming the deadline in the letter itself protects the file if it's ever disputed.",
      template: 'Draft a security deposit itemization letter for a tenant who moved out on [Move_Out_Date]. Original deposit was [Deposit_Amount]. Deductions: [Deductions]. State the remaining balance being refunded and the applicable state deadline for sending this notice.',
      vars: [
        { id: 'Move_Out_Date', label: 'Move-Out Date', type: 'text', default: 'May 31' },
        { id: 'Deposit_Amount', label: 'Original Deposit', type: 'text', default: '$1,850' },
        { id: 'Deductions', label: 'Deductions (describe)', type: 'text', default: '$120 for carpet cleaning, $75 for a damaged blind' }
      ] }
  ];

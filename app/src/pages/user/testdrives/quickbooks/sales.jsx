/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: Sales & Get Paid + Customer Hub
   (was QuickBooks/qbo-sales.js).
   Views: incomeoverview, sales, invoices, recurringsales, salesorders,
   commerce, paymentsdeposits, items, customers-overview, customers,
   customerdetail, estimates, appointments, reviews.
     sales-kit.jsx    helpers, commands, row actions, a view's drawing
     sales-kit2.jsx   print/send, money bars, shared columns, CSV, small modals
     sales-views1.jsx Overview, Sales transactions, Invoices, Recurring, Sales orders, Channels, Payouts
     sales-views2.jsx Products & services, Customer Hub, Customers & leads
     sales-views3.jsx Customer detail, Estimates, Appointments, Reviews
   ══════════════════════════════════════════════════════════ */
import { QB } from './core.js';
import { ST } from './sales-kit.jsx';
import { docHtml, printTxns, sendTxns } from './sales-kit2.jsx';
import './sales-views1.jsx';
import './sales-views2.jsx';
import './sales-views3.jsx';

/* docHtml(t) returns the printed transaction as JSX (the plain page: an HTML string) */
QB.sales = { state: ST, docHtml: docHtml, printTxns: printTxns, sendTxns: sendTxns };
export default QB.sales;

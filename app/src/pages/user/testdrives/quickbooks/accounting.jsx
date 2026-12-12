/* QuickBooks Online test drive, Accounting app (was QuickBooks/qbo-accounting.js):
   Bank transactions, Integration transactions, Receipts, Reconcile, Rules,
   Chart of accounts, Registers, Recurring transactions and My accountant.
   Split in parts; the order below keeps the plain file's order of
   registrations (actions, views, data listeners). */
import { QB } from './core.js';
import './accounting-base.jsx';
import './accounting-bank.jsx';
import './accounting-rec.jsx';
import './accounting-rules.jsx';
import './accounting-coa.jsx';
import './accounting-recur.jsx';

export default QB;

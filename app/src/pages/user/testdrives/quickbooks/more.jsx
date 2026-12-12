/* QuickBooks Online test drive: the rest of the apps and the gear-menu
   pages (was QuickBooks/qbo-more.js, prefix qbm-), in the plain file's order.
   Part A: Payroll, Team, Time, Inventory, Sales Tax, Business Tax, Lending, Marketing.
   Part B: Settings, Manage users, Custom form styles, Workers' comp, Lists,
   Attachments, Custom fields, Reclassify, Import, Export, Audit log,
   Resolution center, Billing.
   Shared with the rest of the page: QB._qbm ({ V, ACT, helpers, rc, parseCSV,
   doImport, exportTable, download }) and QB.attachments (the uploaded files). */
import { QB } from './core.js';
import './more-kit.jsx';
import './more-team.jsx';
import './more-inv.jsx';
import './more-tax.jsx';
import './more-settings.jsx';
import './more-data.jsx';
import './more-books.jsx';

export default QB;

/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: reports (was QuickBooks/qbo-reports.js).
   - reports-engine.js  the report engine and every report (QB.report)
   - reports-paper.jsx  drawing a report: formats, charts, rows, paper
   - reports-view.jsx   the report viewer (#/report?name=...)
   - reports-lists.jsx  Standard, Custom and Management reports
   - reports-plan.jsx   KPIs, Cash flow planner, Budgets
   QB.rep is the shared object other modules read, as before.
   ══════════════════════════════════════════════════════════ */
import './reports-engine.js';
import './reports-paper.jsx';
import './reports-view.jsx';
import './reports-lists.jsx';
import './reports-plan.jsx';
import { QB } from './core.js';

export default QB.rep;

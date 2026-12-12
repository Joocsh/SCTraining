/* QuickBooks Online test drive (was QuickBooks/testdrive-quickbooks.html).
   The page is in quickbooks/: core.js (data, store, ledger), ui.jsx (the
   shared widgets and layers), shell.jsx (router, rail, top bar, nav) and
   one module per plain script (home, accounting, sales, expenses, forms,
   reports, more), imported in the plain page's order. */
import Page from '../../../components/Page.jsx';
import { CSS } from '../../../lib/css.js';
import css0 from '../../../../../QuickBooks/qbo.css?raw';
import css1 from '../../../../../QuickBooks/qbo-home.css?raw';
import css2 from '../../../../../QuickBooks/qbo-accounting.css?raw';
import css3 from '../../../../../QuickBooks/qbo-sales.css?raw';
import css4 from '../../../../../QuickBooks/qbo-expenses.css?raw';
import css5 from '../../../../../QuickBooks/qbo-forms.css?raw';
import css6 from '../../../../../QuickBooks/qbo-reports.css?raw';
import css7 from '../../../../../QuickBooks/qbo-more.css?raw';
import './quickbooks/core.js';
import './quickbooks/ui.jsx';
import { Shell } from './quickbooks/shell.jsx';
import './quickbooks/home.jsx';
import './quickbooks/accounting.jsx';
import './quickbooks/sales.jsx';
import './quickbooks/expenses.jsx';
import './quickbooks/forms.jsx';
import './quickbooks/reports.jsx';
import './quickbooks/more.jsx';

/* #root stands in no box of its own (the plain page put the shell straight in
   the flex body), and printing shows the print layer as before */
const extra = `
body.qb-body > #root{display:contents}
@media print{
  body.qbf-printing>#root,body.qbs-printing>#root{display:contents!important}
  body.qbf-printing>#root>:not(#qbLayer),body.qbs-printing>#root>:not(#qbLayer){display:none!important}
}
`;
const css = [css0, css1, css2, css3, css4, css5, css6, css7].join('\n') + extra;

export default function QuickBooks() {
  return (
    <Page title="QuickBooks Online Test Drive · SkillCloud Academy" css={[CSS.topbar]} bodyClass="qb-body">
      <style>{css}</style>
      <Shell />
    </Page>
  );
}

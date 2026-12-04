/* AI Lab (was ai-lab.html): the list of guides. Plain markup in the guide
   layout, with the site's nav and the simulation-link rules (lib/site.js). */
import GuidePage from '../guides/parts.jsx';
import * as gen from './ai-lab.gen.jsx';
import css from './ai-lab.css?raw';

export default function AiLab() {
  return <GuidePage gen={gen} css={css} />;
}

/* AI for Real Estate Operations (was va/ai-real-estate-ops.html): the course
   player with the course kit (polls, written practice) around the page's markup. */
import CoursePage from '../course/player.jsx';
import * as gen from './aiops.gen.jsx';
import css from './aiops.css?raw';

const OPTS = { id: 'ai-ops', title: 'AI for Real Estate Operations', kick: 'VA training', store: 'sc_va_ai_re_ops__', kit: true };

export default function AiOps() {
  return <CoursePage gen={gen} css={css} opts={OPTS} />;
}

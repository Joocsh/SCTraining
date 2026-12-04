/* Asana Essentials (was va/asana.html): the course player around the page's markup. */
import CoursePage from '../course/player.jsx';
import * as gen from './asana.gen.jsx';
import css from './asana.css?raw';

const OPTS = { id: 'asana', title: 'Asana Essentials', kick: 'VA training', store: 'sc_va_asana__' };

export default function Asana() {
  return <CoursePage gen={gen} css={css} opts={OPTS} />;
}

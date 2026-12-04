/* ══════════════════════════════════════════════════════════
   AI Introduction (was ai.html): the first training, the one that opens
   every other. ?locked shows why the person was sent here.
   ══════════════════════════════════════════════════════════ */
import { useState } from 'react';
import CoursePage from '../course/player.jsx';
import * as gen from './intro.gen.jsx';
import css from './intro.css?raw';
import { isIntroDone, markIntroDone } from '../../../lib/core.js';

export default function Intro() {
  const [lock, setLock] = useState(() => !!new URLSearchParams(window.location.search).get('locked') && !isIntroDone());
  return (
    <CoursePage gen={gen} css={css} slots={{ 'intro-lock': { hidden: !lock } }}
      opts={{ id: 'intro', title: 'AI Introduction', kick: 'Start here', store: 'sc_course_intro_v2__',
        onComplete: () => { markIntroDone(); setLock(false); } }} />
  );
}

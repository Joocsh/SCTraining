/* ══════════════════════════════════════════════════════════
   Marketing Training (was marketing-training.html): the course player
   plus this page's deck viewer (the original slides, one or several),
   the prompt library (filter tabs, cards that open, copy buttons), the
   brand colors that copy their hex, the troubleshooting accordions and
   the tool cards that jump to their module.
   ══════════════════════════════════════════════════════════ */
import { useEffect, useRef, useState } from 'react';
import CoursePage from '../course/player.jsx';
import * as gen from './marketing.gen.jsx';
import css from './marketing.css?raw';

const OPTS = { id: 'marketing', title: 'Marketing Training', kick: 'Marketing training', store: 'sc_marketing__' };
const cx = (...a) => a.filter(Boolean).join(' ');

export default function Marketing() {
  const player = useRef(null);
  /* the deck viewer: the slides of the button that opened it */
  const [lb, setLb] = useState({ list: [], i: 0, on: false });
  /* the prompt library's filter, as its tab marked "on" in the markup */
  const [group, setGroup] = useState('gd');
  const [toast, setToast] = useState({ t: '', show: false });
  const toastT = useRef(null);
  const lbRef = useRef(lb); lbRef.current = lb;

  function mkToast(t) {
    setToast({ t, show: true });
    clearTimeout(toastT.current);
    toastT.current = setTimeout(() => setToast((x) => ({ ...x, show: false })), 2400);
  }
  const step = (d) => setLb((x) => { const n = x.i + d; return n < 0 || n >= x.list.length ? x : { ...x, i: n }; });
  const closeSlide = () => setLb((x) => ({ ...x, on: false }));

  /* while the viewer is open the keys page through it, and go no further */
  useEffect(() => {
    const onKey = (e) => {
      if (!lbRef.current.on) return;
      if (e.key === 'Escape') closeSlide();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
      e.stopPropagation();
    };
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('keydown', onKey, true); clearTimeout(toastT.current); };
  }, []);

  const on = {
    openSlide: (btn) => setLb({ list: btn.dataset.slides.split(','), i: 0, on: true }),
    slideStep: step,
    closeSlide,
    pFilter: (b) => setGroup(b.dataset.g),
    /* the tool cards open their module (a locked one says so) */
    jump: (mid) => {
      const n = +mid.slice(1), api = player.current;
      const i = api.meta.findIndex((l) => l.mod.indexOf('Module ' + n + ' ·') === 0);
      if (i > -1) api.go(i);
    },
    copyPre: (btn) => {
      const c = btn.parentNode.cloneNode(true); c.querySelector('.pcopy').remove();
      navigator.clipboard.writeText(c.innerText.trim()).then(() => mkToast('✓ Prompt copied'));
    },
    copyHex: (h) => { navigator.clipboard.writeText(h).then(() => mkToast('✓ ' + h + ' copied')); }
  };

  const opened = lb.list.length > 0;
  const slots = {
    __on: on,
    lb: { className: cx('lb mk-scope', lb.on && 'on') },
    lbImg: opened ? { src: 'assets/img/marketing/' + lb.list[lb.i] + '.jpg' } : {},
    lbN: opened ? { children: lb.list.length > 1 ? (lb.i + 1) + ' of ' + lb.list.length : 'Deck page' } : {},
    lbP: opened ? { disabled: lb.i === 0 } : {},
    lbNx: opened ? { disabled: lb.i === lb.list.length - 1 } : {},
    lbNav: opened ? { style: lb.list.length > 1 ? undefined : { display: 'none' } } : {},
    mkToast: { className: cx('mk-toast mk-scope', toast.show && 'show'), children: toast.t },
    ptab: (p) => ({ className: cx(...(p.className || '').split(' ').filter((c) => c && c !== 'on'), p['data-g'] === group && 'on') }),
    pc: (p) => ({ style: group === 'all' || p['data-g'] === group ? p.style : { ...(p.style || {}), display: 'none' } })
  };
  return <CoursePage gen={gen} css={css} slots={slots} opts={OPTS} playerRef={player} />;
}

/* Reveal on scroll (home.js): every .rv element of the page gets .in once
   it enters the screen. Place it inside <Page> so it runs when the page shows. */
import { useEffect } from 'react';

export default function Reveal({ deps = [] }) {
  useEffect(() => {
    const els = document.querySelectorAll('.rv:not(.in)');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach((el) => el.classList.add('in'));
      return undefined;
    }
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, deps);   // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

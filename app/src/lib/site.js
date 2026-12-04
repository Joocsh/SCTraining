/* ══════════════════════════════════════════════════════════
   What assets/js/site.js did on the plain pages that loaded it (the AI Lab,
   the guides, the study guide): the body's "intro-done" class, the
   simulation links that lead to the Introduction until it is finished
   (or to sign in), and the "not assigned" note after ?nosim.
   The nav's own behavior is in components/Nav.jsx.
   ══════════════════════════════════════════════════════════ */
import { useEffect } from 'react';
import { currentUser, isIntroDone, loginUrl } from './core.js';

export function useSite() {
  useEffect(() => {
    document.body.classList.toggle('intro-done', isIntroDone());
    let note = null, t = null;
    if (currentUser() && new URLSearchParams(window.location.search).get('nosim')) {
      note = document.createElement('div');
      note.setAttribute('role', 'status');
      note.textContent = 'That simulation is not assigned to you yet. Your admin can give you access, and you will get a notification.';
      note.style.cssText = 'position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:300;background:#0a2647;color:#fff;border-radius:12px;padding:12px 18px;font-weight:700;font-size:14px;max-width:92vw;box-shadow:0 12px 30px rgba(10,38,71,.25)';
      document.body.appendChild(note);
      t = setTimeout(() => note.remove(), 6000);
    }
    const onClick = (e) => {
      const btn = e.target.closest && e.target.closest('.role-gate-btn, a[href^="roles/"], a[href^="../roles/"]');
      if (!btn) return;
      if (!currentUser()) { e.preventDefault(); window.location.href = loginUrl('index.html#simulations'); return; }
      if (!isIntroDone() && /roles\//.test(btn.getAttribute('href') || '')) {
        e.preventDefault();
        window.location.href = (window.location.pathname.indexOf('/roles/') > -1 ? '../' : '') + 'ai.html?locked=simulations';
      }
    };
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('click', onClick);
      document.body.classList.remove('intro-done');
      clearTimeout(t); if (note) note.remove();
    };
  }, []);
}

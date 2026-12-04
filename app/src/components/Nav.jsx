/* ══════════════════════════════════════════════════════════
   The top nav of every page (markup from the plain pages, behavior from
   site.js and app-core.js wireNav): menu links with the current one
   marked, the mobile menu, Associates for coaches and admins, the
   notifications bell and the account chip with its menu.
   ══════════════════════════════════════════════════════════ */
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import A from './A.jsx';
import Bell from './Bell.jsx';
import { useSession } from '../lib/session.jsx';
import { isStaff, loginUrl, logout, pagePath } from '../lib/core.js';

function AccountMenu({ user, here }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  const chip = useRef(null);
  useEffect(() => {
    const away = (e) => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape' && open) { setOpen(false); chip.current && chip.current.focus(); } };
    document.addEventListener('click', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('click', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  const label = user.role === 'admin' ? 'Admin' : user.role === 'coach' ? 'Coach' : (user.name || '').split(' ')[0];
  const out = () => { const go = () => { window.location.href = '/login.html'; }; logout().then(go, go); };
  return (
    <span className={'uc-wrap' + (open ? ' open' : '')} ref={wrap}>
      <a className="user-chip" href="/profile.html" aria-label="My account" aria-haspopup="menu" aria-expanded={open} ref={chip}
        onClick={(e) => { e.preventDefault(); setOpen(!open); }}>
        <span className="av">{(user.avatar || (user.name || '?').charAt(0)).toUpperCase()}</span> <span className="uc-label">{label}</span>
      </a>
      <div className="uc-menu" role="menu">
        <div className="uc-head"><b>{user.name}</b><small>{user.email || ''}</small></div>
        {[['profile.html', 'My profile'], ['settings.html', 'Settings']].map(([href, text]) => (
          <A key={href} role="menuitem" href={href} aria-current={here === href ? 'page' : undefined}>{text}</A>
        ))}
        <button type="button" role="menuitem" className="uc-out" onClick={out}>Log out</button>
      </div>
    </span>
  );
}

/* links: [[href, label], ...]; pill: [href, label]; minimal: brand only (login) */
export default function Nav({ links = [], pill = null, minimal = false }) {
  const { user, profile } = useSession();
  const loc = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const nav = useRef(null);
  const here = loc.pathname.split('/').pop() || 'index.html';

  /* a click outside the nav closes the mobile menu */
  useEffect(() => {
    const away = (e) => { if (nav.current && !nav.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('click', away);
    return () => document.removeEventListener('click', away);
  }, []);
  useEffect(() => { setMenuOpen(false); }, [loc.pathname]);

  const brand = <A className="brand" href="index.html"><img src="/assets/img/skillcloud-navlogo.png" alt="Skill Cloud Staffing" /></A>;
  if (minimal) return <nav className="nav" id="nav"><div className="nav-inner">{brand}<span className="spacer"></span></div></nav>;

  const staff = user && isStaff(user);
  const onAssociates = here === 'associates.html' || (here === 'profile.html' && /[?&]id=/.test(loc.search));
  return (
    <nav className="nav" id="nav" ref={nav}>
      <div className="nav-inner">
        {brand}
        <button className="hamb" type="button" onClick={() => setMenuOpen(!menuOpen)}>&#9776;</button>
        <div className={'menu' + (menuOpen ? ' open' : '')}>
          {links.map(([href, label]) => (
            <A key={href + label} className={'navlink' + (href.split('/').pop() === here ? ' active' : '')} href={href}>{label}</A>
          ))}
          {staff ? <A className={'navlink' + (onAssociates ? ' active' : '')} data-nav="associates" href="associates.html">Associates</A> : null}
        </div>
        <span className="spacer"></span>
        {pill ? <A className="pill" href={pill[0]}>{pill[1]}</A> : null}
        {/* like sc-db.js: the bell only once the database confirmed the session */}
        {user && profile && !profile.mustChange ? <Bell /> : null}
        {user
          ? <AccountMenu user={user} here={here} />
          : <a className="user-chip" href={loginUrl(pagePath(loc.pathname))} aria-label="My account"><span className="av">?</span> <span className="uc-label">Log In</span></a>}
      </div>
    </nav>
  );
}

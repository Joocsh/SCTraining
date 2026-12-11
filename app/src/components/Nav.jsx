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

/* a link written from the page's folder (up: '../'), as written; else the app's link */
function Lk({ up = '', href, ...rest }) { return up ? <a href={up + href} {...rest} /> : <A href={href} {...rest} />; }

function AccountMenu({ user, here, up, onOut }) {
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
  const out = () => { const go = () => { window.location.href = '/login.html'; }; onOut(); logout().then(go, go); };
  return (
    <span className={'uc-wrap' + (open ? ' open' : '')} ref={wrap}>
      <a className="user-chip" href="/profile.html" aria-label="My account" aria-haspopup="menu" aria-expanded={open} ref={chip}
        onClick={(e) => { e.preventDefault(); setOpen(!open); }}>
        <span className="av">{(user.avatar || (user.name || '?').charAt(0)).toUpperCase()}</span> <span className="uc-label">{label}</span>
      </a>
      <div className="uc-menu" role="menu">
        <div className="uc-head"><b>{user.name}</b><small>{user.email || ''}</small></div>
        {[['profile.html', 'My profile'], ['settings.html', 'Settings']].map(([href, text]) => (
          <Lk up={up ? '/' : ''} key={href} role="menuitem" href={href} aria-current={here === href ? 'page' : undefined}>{text}</Lk>
        ))}
        <button type="button" role="menuitem" className="uc-out" onClick={out}>Log out</button>
      </div>
    </span>
  );
}

/* links: [[href, label], ...]; pill: [href, label]; minimal: brand only (login).
   up: a page in a folder (the role pages) wrote its links from there ('../'):
   they stay as written, as plain links */
export default function Nav({ links = [], pill = null, minimal = false, up = '' }) {
  const session = useSession();
  /* on Log out the nav stays as it is until the login page loads, as on the plain pages */
  const leaving = useRef(null);
  const { user, profile } = leaving.current || session;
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

  const brand = <Lk up={up} className="brand" href="index.html"><img src={(up || '/') + 'assets/img/skillcloud-navlogo.png'} alt="Skill Cloud Staffing" /></Lk>;
  if (minimal) return <nav className="nav" id="nav"><div className="nav-inner">{brand}<span className="spacer"></span></div></nav>;

  const staff = user && isStaff(user);
  const onAssociates = here === 'associates.html' || (here === 'profile.html' && /[?&]id=/.test(loc.search));
  return (
    <nav className="nav" id="nav" ref={nav}>
      <div className="nav-inner">
        {brand}
        <button className="hamb" type={up ? undefined : 'button'} onClick={() => setMenuOpen(!menuOpen)}>&#9776;</button>
        <div className={'menu' + (menuOpen ? ' open' : '')}>
          {links.map(([href, label]) => (
            <Lk up={up} key={href + label} className={'navlink' + (href.split('/').pop() === here ? ' active' : '')} href={href}>{label}</Lk>
          ))}
          {staff ? <Lk up={up ? '/' : ''} className={'navlink' + (onAssociates ? ' active' : '')} data-nav="associates" href="associates.html">Associates</Lk> : null}
        </div>
        <span className="spacer"></span>
        {pill ? <Lk up={up} className="pill" href={pill[0]}>{pill[1]}</Lk> : null}
        {/* like sc-db.js: the bell only once the database confirmed the session */}
        {user && profile && !profile.mustChange ? <Bell /> : null}
        {user
          ? <AccountMenu user={user} here={here} up={up} onOut={() => { leaving.current = { user, profile }; }} />
          : <a className="user-chip" href={loginUrl(pagePath(loc.pathname))} aria-label="My account"><span className="av">?</span> <span className="uc-label">Log In</span></a>}
      </div>
    </nav>
  );
}

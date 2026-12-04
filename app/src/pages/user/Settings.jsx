/* ══════════════════════════════════════════════════════════
   Settings (was settings.html + settings.js): everything apart from
   learning (My profile).
     Account, Password   everyone
     My team             coaches: Members, Assign
     People, Academy     admins: Users, Coach teams, Assign, Simulations,
                         Announcements
   Progress, the Leaderboard, emails to grade and insights live in
   Associates (associates.html); old links to them land there.
   The staff sections (pages/staff) load only for coaches and admins.
   ══════════════════════════════════════════════════════════ */
import { useEffect, useRef, useState } from 'react';
import Page from '../../components/Page.jsx';
import Nav from '../../components/Nav.jsx';
import Footer from '../../components/Footer.jsx';
import { CSS } from '../../lib/css.js';
import * as db from '../../lib/db.js';
import { useSession } from '../../lib/session.jsx';
import { loginUrl } from '../../lib/core.js';

const ROLE = { associate: 'Associate', coach: 'Coach', admin: 'Admin' };
/* sections that moved to Associates (associates.html) */
const MOVED = { progress: 'team', team: 'team', board: 'board', emails: 'emails', insights: 'insights' };
const PANELS = [['account', 'secAccount'], ['password', 'secPassword'], ['users', 'tabPeople'], ['teams', 'tabPerms'], ['assign', 'tabAssign'], ['sims', 'tabSims'], ['announce', 'tabAnnounce']];

/* settings.js had its own toast on the same element; the staff kit's is used when it is loaded */
let kitToast = null;
function toast(t, bad) {
  if (kitToast) { kitToast(t, bad); return; }
  const el = document.getElementById('stToast'); if (!el) return;
  el.textContent = t; el.className = 'st-toast show' + (bad ? ' bad' : '');
  clearTimeout(toast.t); toast.t = setTimeout(() => { el.className = 'st-toast'; }, 2600);
}

/* ─────────── Account ─────────── */
function Account({ me, onSaved }) {
  const [st, setSt] = useState({ s: 'loading' });
  const [n, setN] = useState(0);
  useEffect(() => {
    let live = true;
    setSt({ s: 'loading' });
    Promise.all([
      db.sb.from('profiles').select('full_name,app_role,created_at,assigned_role:sim_roles!profiles_assigned_role_id_fkey(title)').eq('id', me.id).single(),
      db.sb.from('coach_assignments').select('coach:profiles!coach_id(full_name)').eq('associate_id', me.id)
    ]).then((r) => {
      if (r[0].error) throw r[0].error;
      const coaches = (r[1].data || []).map((x) => x.coach && x.coach.full_name).filter(Boolean);
      if (live) setSt({ s: 'ready', p: r[0].data, coaches });
    }).catch((e) => { if (live) setSt({ s: 'error', e }); });
    return () => { live = false; };
  }, [n, me.id]);
  if (st.s === 'loading') return <p className="st-muted">Loading…</p>;
  if (st.s === 'error') return <p className="st-empty">Could not load: {st.e.message}</p>;
  return <AccountBody key={n} me={me} p={st.p} coaches={st.coaches} again={() => { onSaved(); setN((x) => x + 1); }} />;
}
function AccountBody({ me, p, coaches, again }) {
  const [name, setName] = useState(p.full_name);
  const [busy, setBusy] = useState(false);
  const [changed, setChanged] = useState(false);
  const since = new Date(p.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  function submit(e) {
    e.preventDefault();
    const clean = name.trim().replace(/\s+/g, ' ');
    if (clean.length < 2) return;
    setBusy(true);
    db.sb.from('profiles').update({ full_name: clean }).eq('id', me.id).then((res) => {
      if (res.error) { setBusy(false); toast(res.error.message, true); return null; }
      return db.refreshProfile().then(() => { toast('Your name was saved.'); again(); });
    });
  }
  /* the button wakes up on typing, as before: until then it stays off */
  const off = busy || !changed || name.trim() === p.full_name || name.trim().length < 2;
  return (
    <>
      <h2 className="tm-title">Account</h2>
      <div className="set-card set-id"><span className="tm-av big" style={{ '--h': 195 }} aria-hidden="true">{(p.full_name || '?').charAt(0).toUpperCase()}</span>
        <div><b>{p.full_name}</b><small>{me.email}</small></div></div>
      <dl className="set-card set-dl">
        <dt>Role</dt><dd>{ROLE[p.app_role]}</dd>
        {p.app_role === 'associate' ? <><dt>Coach</dt><dd>{coaches.length ? coaches.join(', ') : <span className="st-muted">No coach yet</span>}</dd></> : null}
        {p.assigned_role ? <><dt>Main simulation</dt><dd>{p.assigned_role.title}</dd></> : null}
        <dt>Email</dt><dd>{me.email} <small className="st-muted">To change it, ask your admin.</small></dd>
        <dt>Member since</dt><dd>{since}</dd></dl>
      <form className="set-card set-form" id="nameForm" noValidate onSubmit={submit}><h3>Your name</h3><p className="st-muted">How it shows to your coach, in the panels and on your certificates.</p>
        <label className="st-lbl">Full name<input className="st-input" id="setName" autoComplete="name" value={name} onChange={(e) => { setName(e.target.value); setChanged(true); }} /></label>
        <button type="submit" className="st-btn" disabled={off}>{busy ? 'Saving…' : 'Save changes'}</button></form>
    </>
  );
}

/* ─────────── Password ─────────── */
function Password() {
  const a = useRef(null), b = useRef(null);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  function submit(e) {
    e.preventDefault();
    setErr(null);
    if (a.current.value.length < 8) { setErr('Use at least 8 characters.'); return; }
    if (a.current.value !== b.current.value) { setErr('The two passwords do not match.'); return; }
    setBusy(true);
    db.changePassword(a.current.value).then(() => {
      a.current.value = b.current.value = ''; toast('Your password was changed. Use it the next time you sign in.');
    }, (e2) => { setErr(e2.message || 'Could not change it. Try again.'); })
      .then(() => setBusy(false));
  }
  return (
    <>
      <h2 className="tm-title">Password</h2>
      <form className="set-card set-form" id="passForm" noValidate onSubmit={submit}>
        <p className="st-muted">Use at least 8 characters; a short sentence is easy to remember and hard to guess. If an admin or a coach sets a temporary password for you, you choose your own at the next sign in.</p>
        <label className="st-lbl">New password<input className="st-input" type="password" id="newPass" autoComplete="new-password" minLength="8" ref={a} /></label>
        <label className="st-lbl">Type it again<input className="st-input" type="password" id="newPass2" autoComplete="new-password" minLength="8" ref={b} /></label>
        <p className="cu-err" id="passErr" role="alert" hidden={err == null}>{err}</p>
        <button type="submit" className="st-btn" disabled={busy}>{busy ? 'Saving…' : 'Save the new password'}</button></form>
    </>
  );
}

/* ─────────── the page ─────────── */
export default function Settings() {
  const { ready, profile: p, refresh } = useSession();
  const [S, setS] = useState(null);            /* the staff sections, once loaded */
  const [cur, setCur] = useState(null);        /* the section on screen */
  const [visit, setVisit] = useState(0);       /* each visit draws the section again */
  const staff = !!p && (p.role === 'admin' || p.role === 'coach');
  const curRef = useRef(null);

  useEffect(() => {
    if (!ready) return;
    if (!p) { window.location.href = loginUrl('settings.html'); return; }
    if (!staff) { setS({}); return; }
    import('../staff/settings-sections.jsx').then((m) => import('../staff/kit.jsx').then((k) => {
      kitToast = k.toast;
      const params = new URLSearchParams(window.location.search);
      if (params.get('open')) m.setOpenAfter(params.get('open'));
      setS({ m, k });
    }));
  }, [ready, p, staff]);

  const sections = { account: 1, password: 1 };
  if (S && S.m) {
    sections.users = 1; sections.assign = 1;
    if (p.role === 'admin') { sections.teams = 1; sections.sims = 1; sections.announce = 1; }
  }
  const on = S != null;

  useEffect(() => {
    if (!on) return undefined;
    function go(sec) {
      if (staff && MOVED[sec]) { window.location.replace('associates.html#' + MOVED[sec]); return; }
      if (!sections[sec]) sec = 'account';
      if (sec === curRef.current) return;
      if (S.k && curRef.current && !S.k.leaveOk()) { try { window.history.replaceState(window.history.state, '', '#' + curRef.current); } catch (e) { /* old browsers */ } return; }
      curRef.current = sec;
      setCur(sec); setVisit((x) => x + 1);
      try { window.history.replaceState(window.history.state, '', '#' + sec); } catch (e) { /* old browsers */ }
    }
    Settings.go = go;
    const onHash = () => go(window.location.hash.slice(1));
    window.addEventListener('hashchange', onHash);
    go(window.location.hash.slice(1));
    return () => { window.removeEventListener('hashchange', onHash); };
  }, [on]);   // eslint-disable-line react-hooks/exhaustive-deps

  const role = on ? p.role : null;
  const hello = role === 'admin' ? 'Your account, the accounts, coach teams, assignments and the Academy.'
    : role === 'coach' ? 'Your account, your team\'s accounts and what each associate is assigned.'
    : 'Your account and your password.';
  const link = (sec, text) => {
    const shown = on && sections[sec];
    const here = cur === sec;
    return (
      <a href={'#' + sec} data-sec={sec} hidden={sec !== 'account' && sec !== 'password' && !shown} className={here ? 'on' : undefined} aria-current={here ? 'page' : undefined}
        onClick={(e) => { e.preventDefault(); if (Settings.go) Settings.go(sec); }}>{text}</a>
    );
  };
  function body(sec) {
    if (sec !== cur || !on) return null;
    const M = S.m;
    if (sec === 'account') return <Account key={visit} me={p} onSaved={refresh} />;
    if (sec === 'password') return <Password key={visit} />;
    if (sec === 'users') return <M.Users key={visit} mode={p.role} me={p} />;
    if (sec === 'teams') return <M.Teams key={visit} />;
    if (sec === 'assign') return <M.Assign key={visit} mode={p.role} me={p} />;
    if (sec === 'sims') return <M.Sims key={visit} />;
    if (sec === 'announce') return <M.Announce key={visit} />;
    return null;
  }

  return (
    <Page title="Settings · Skill Cloud Academy" css={[CSS.styles, CSS.staff]} bodyClass="fill">
      <Nav links={[['index.html', 'Home'], ['ai.html', 'Introduction'], ['paths.html', 'Paths'], ['index.html#simulations', 'Simulations']]}
        pill={['index.html#simulations', 'Start Practicing']} />
      <header className="st-hero set-hero">
        <div className="in">
          <h1>Settings</h1>
          <p id="setHello">{hello}</p>
        </div>
      </header>
      <main className="set-wrap">
        <aside className="set-nav" aria-label="Settings sections">
          <p className="set-group">Your account</p>
          {link('account', 'Account')}
          {link('password', 'Password')}
          <p className="set-group" data-for="coach" hidden={role !== 'coach'}>My team</p>
          <p className="set-group" data-for="admin" hidden={role !== 'admin'}>People</p>
          {link('users', role === 'coach' ? 'Members' : 'Users')}
          {link('teams', 'Coach teams')}
          {link('assign', 'Assign')}
          <a className="set-out" href="/associates.html" data-staff="" hidden={!(on && staff)}>Progress and leaderboard &rarr;</a>
          <p className="set-group" data-for="admin" hidden={role !== 'admin'}>Academy</p>
          {link('sims', 'Simulations')}
          {link('announce', 'Announcements')}
        </aside>
        <div className="set-main">
          {PANELS.map(([sec, id]) => (
            <section key={sec} className="set-panel" data-sec={sec} id={id} hidden={on ? cur !== sec : sec !== 'account'}>{body(sec)}</section>
          ))}
        </div>
      </main>
      {S && S.k ? <S.k.Toast /> : <div className="st-toast" id="stToast" role="status"></div>}
      <Footer />
    </Page>
  );
}

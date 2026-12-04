/* ══════════════════════════════════════════════════════════
   The staff sections of Settings (was staff.js):
     Users          admins: every account (role, main simulation, password,
                    deactivate); coaches: their team ("Members", password).
                    New accounts through the create-user Edge Function, the
                    rest through manage-user
     Coach teams    admins: which associates each coach supervises
     Assign         trainings and simulations per associate
     Simulations    admins: open a simulation to everyone (closed by default)
     Announcements  admins: send a notification to the team
   Assigning and editing never saves on its own: changes wait for "Save
   changes" in the bar at the bottom.
   ══════════════════════════════════════════════════════════ */
import { Fragment, useEffect, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as db from '../../lib/db.js';
import A from '../../components/A.jsx';
import {
  day, plural, check, byName, first, Bar, ProfileLink, Avatar, toast, dirty, leaveOk, SaveBar, runAll,
  tempPassword, signInUrl, useLoad, Loading, LoadError
} from './kit.jsx';

const sb = db.sb;

/* the person to open in Assign after creating their account (also ?open=) */
let openAfter = null;
export function setOpenAfter(id) { openAfter = id; }
const assignOpen = {};

function off(p) { return !!p.banned_until && Date.parse(p.banned_until) > Date.now(); }
function copy(text, set) {
  (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => set('Copied'), () => set('Select and copy them above'));
}

/* ─────────── Users ─────────── */
export function Users({ mode, me }) {
  const admin = mode === 'admin';
  const L = useLoad(() => Promise.all([
    sb.rpc('people_directory'),
    sb.from('sim_roles').select('id,slug,title').eq('is_active', true).order('position')
  ]).then((r) => ({ people: check(r[0]), roles: check(r[1]) })));
  const [adding, setAdding] = useState(0);
  const [pw, setPw] = useState(null);

  const overlays = (
    <>
      {adding ? <AddPerson key={adding} mode={mode} onDone={L.reload} onClose={() => setAdding(0)} /> : null}
      {pw ? <ResetPassword p={pw} onClose={() => setPw(null)} /> : null}
    </>
  );
  if (L.state === 'loading') return <><Loading />{overlays}</>;
  if (L.state === 'error') return <><LoadError e={L.error} />{overlays}</>;
  return (
    <>
      <UsersBody key={L.n} admin={admin} me={me} people={L.data.people} roles={L.data.roles} reload={L.reload}
        onAdd={() => setAdding((x) => x + 1)} onPassword={(p) => {
          if (p.id === me.id) { window.location.href = 'settings.html#password'; return; }
          setPw(p);
        }} />
      {overlays}
    </>
  );
}

function UsersBody({ admin, me, people, roles, reload, onAdd, onPassword }) {
  const simId = {}; roles.forEach((x) => { simId[x.slug] = String(x.id); });
  const counts = { all: people.length, associate: 0, coach: 0, admin: 0, off: 0 };
  people.forEach((p) => { counts[p.app_role]++; if (off(p)) counts.off++; });
  const was = {}; people.forEach((p) => { was[p.id] = { role: p.app_role, sim: simId[p.assigned_role] || '' }; });

  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [val, setVal] = useState(was);
  const [busy, setBusy] = useState({});
  const changed = [];
  people.forEach((p) => ['role', 'sim'].forEach((k) => { if (val[p.id][k] !== was[p.id][k]) changed.push([p.id, k]); }));

  const set = (id, k, v) => setVal((o) => ({ ...o, [id]: { ...o[id], [k]: v } }));
  function save() {
    const ids = {}; changed.forEach(([id]) => { ids[id] = 1; });
    runAll(Object.keys(ids).map((id) => () => sb.rpc('set_profile_access', { target: id, new_role: val[id].role, new_assigned_role: val[id].sim ? +val[id].sim : null })))
      .then((errors) => {
        dirty.n = 0;
        if (errors.length) toast('Some changes were not saved: ' + errors[0], true); else toast('Changes saved.');
        reload();
      });
  }
  function ban(p) {
    const back = off(p);
    if (!window.confirm(back ? 'Reactivate ' + p.full_name + '? They will be able to sign in again.'
      : 'Deactivate ' + p.full_name + '? They will not be able to sign in. Their progress stays, and you can reactivate them later.')) return;
    setBusy((o) => ({ ...o, [p.id]: true }));
    db.manageUser(back ? 'reactivate' : 'deactivate', { user_id: p.id }).then(() => {
      toast(p.full_name + (back ? ' can sign in again.' : ' was deactivated.')); reload();
    }, (e) => { setBusy((o) => ({ ...o, [p.id]: false })); toast(e.message, true); });
  }

  const head = admin
    ? <tr><th>Person</th><th>Role</th><th>Main simulation</th><th>Coach</th><th>Last sign in</th><th><span className="sr-only">Actions</span></th></tr>
    : <tr><th>Person</th><th>Last sign in</th><th><span className="sr-only">Actions</span></th></tr>;
  return (
    <>
      <div className="st-bar-top"><div><h2 className="tm-title">{admin ? 'Users' : 'Members'}</h2><p className="st-muted">
        {admin ? 'Every account in the Academy. Change roles and the main simulation, reset passwords, and deactivate accounts that should no longer sign in.'
          : 'The associates on your team. Add new ones and change their passwords here; give them trainings and simulations in Assign.'}</p></div>
        <button type="button" className="st-btn" data-add="" onClick={onAdd}>{admin ? '+ Add a person' : '+ Add an associate'}</button></div>
      {people.length ? (
        <>
          <div className="st-bar-top"><div className="st-filters">
            <input className="tm-search" id="upQ" type="search" placeholder="Search by name or email" aria-label="Search people" value={q} onChange={(e) => setQ(e.target.value)} />
            {admin ? <div className="st-seg up-seg" id="upF">{[['all', 'All'], ['associate', 'Associates'], ['coach', 'Coaches'], ['admin', 'Admins'], ['off', 'Deactivated']].map(([f, t]) => (
              <button key={f} type="button" data-f={f} className={f === filter ? 'on' : (f === 'all' ? '' : undefined)} onClick={() => setFilter(f)}>{t} <span>{counts[f]}</span></button>
            ))}</div> : null}
          </div></div>
          <table className={'st-table up-table' + (admin ? '' : ' up-coach')}><thead>{head}</thead><tbody>{people.map((p) => {
            const self = p.id === me.id, deact = off(p);
            const find = (p.full_name + ' ' + p.email).toLowerCase();
            const okF = filter === 'all' || (filter === 'off' ? deact : p.app_role === filter);
            const v = val[p.id];
            return (
              <tr key={p.id} data-id={p.id} data-role={p.app_role} data-off={deact ? 1 : 0} data-find={find} className={deact ? 'up-off' : undefined} hidden={!(okF && find.indexOf(q.toLowerCase()) > -1)}>
                <td><div className="up-who"><Avatar p={p} /><span className="tm-who"><b><ProfileLink id={p.id} name={p.full_name} />{self ? <> <em className="up-you">You</em></> : null}</b><small>{p.email}</small></span></div></td>
                {admin ? (
                  <>
                    <td><select className={'tm-sel' + (v.role !== was[p.id].role ? ' chg' : '')} data-k="role" data-was={p.app_role} aria-label={'Role of ' + p.full_name}
                      disabled={self} title={self ? 'You cannot change your own role' : undefined} value={v.role} onChange={(e) => set(p.id, 'role', e.target.value)}>
                      {['associate', 'coach', 'admin'].map((x) => <option key={x} value={x}>{x.charAt(0).toUpperCase() + x.slice(1)}</option>)}</select></td>
                    <td><select className={'tm-sel' + (v.sim !== was[p.id].sim ? ' chg' : '')} data-k="sim" data-was={was[p.id].sim} aria-label={'Main simulation of ' + p.full_name}
                      value={v.sim} onChange={(e) => set(p.id, 'sim', e.target.value)}><option value="">None</option>
                      {roles.map((x) => <option key={x.id} value={String(x.id)}>{x.title}</option>)}</select></td>
                    <td>{p.coaches ? p.coaches : <span className="st-muted">{p.app_role === 'associate' ? 'No coach' : '—'}</span>}</td>
                  </>
                ) : null}
                <td>{deact ? <span className="tm-chip warn">Deactivated</span> : p.last_sign_in_at ? day(p.last_sign_in_at) : <span className="st-muted">Never</span>}</td>
                <td className="up-act"><button type="button" className="tm-x" data-pw="" onClick={() => onPassword(p)}>{self ? 'Change my password' : 'Change password'}</button>
                  {admin && !self ? <button type="button" className="tm-x" data-ban="" disabled={!!busy[p.id]} onClick={() => ban(p)}>{deact ? 'Reactivate' : 'Deactivate'}</button> : null}</td>
              </tr>
            );
          })}</tbody></table>
          <SaveBar n={changed.length} onSave={save} onDiscard={() => setVal(was)} />
        </>
      ) : (
        <div className="tm-empty st-card"><h3>{admin ? 'No accounts yet' : 'Your team is empty'}</h3><p>
          {admin ? 'Add the first person.' : 'Add an associate: they join your team, and you assign them trainings and simulations in Assign.'}</p></div>
      )}
    </>
  );
}

/* A new password for someone: typed or generated here, set by the
   manage-user function, then shown once to hand over. They must choose
   their own at the next sign in. Your own row goes to Settings > Password. */
function ResetPassword({ p, onClose }) {
  const [pwv, setPwv] = useState(tempPassword);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [copied, setCopied] = useState('Copy sign in details');
  const input = useRef(null);
  useEffect(() => { if (input.current) input.current.focus(); }, []);
  function submit(e) {
    e.preventDefault();
    if (pwv.length < 8) { setErr('The password needs at least 8 characters.'); return; }
    setBusy(true);
    const pw = pwv;
    db.manageUser('set_password', { user_id: p.id, password: pw }).then(() => setDone(pw), (e2) => { setErr(e2.message); setBusy(false); });
  }
  const signIn = signInUrl();
  return createPortal(
    <div className="cu-overlay" onClick={(e) => { if (e.target === e.currentTarget || e.target.closest('[data-close]')) onClose(); }} onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}>
      <form className="cu-card" role="dialog" aria-modal="true" aria-labelledby="rpTitle" noValidate onSubmit={submit}>
        {done == null ? (
          <>
            <div className="cu-head"><h3 id="rpTitle">Change password</h3><button type="button" className="tm-close" data-close="" aria-label="Close">&times;</button></div>
            <p className="st-muted">{p.full_name} ({p.email}) signs in with this password next time, and then must choose their own. Type one, or use the one generated for you.</p>
            <label className="st-lbl">Temporary password<span className="cu-pass"><input className="st-input" name="password" autoComplete="new-password" spellCheck="false" ref={input}
              value={pwv} onChange={(e) => setPwv(e.target.value)} /><button type="button" className="tm-ghost" data-gen="" onClick={() => setPwv(tempPassword())}>Generate</button></span></label>
            <p className="cu-err" role="alert" hidden={err == null}>{err}</p>
            <div className="cu-actions"><button type="button" className="tm-ghost" data-close="">Cancel</button><button type="submit" className="st-btn" disabled={busy}>{busy ? 'Saving…' : 'Set the new password'}</button></div>
          </>
        ) : (
          <div className="cu-done"><span className="tm-av big ok" aria-hidden="true">&#10003;</span><h3>Password changed</h3>
            <p className="st-muted">Send the new sign in details to {p.full_name.split(' ')[0]}:</p>
            <dl className="cu-cred"><dt>Sign in at</dt><dd>{signIn}</dd><dt>Email</dt><dd>{p.email}</dd><dt>Temporary password</dt><dd><code>{done}</code></dd></dl>
            <div className="cu-actions"><button type="button" className="tm-ghost" data-copy="" onClick={() => copy('Skill Cloud Academy\nSign in: ' + signIn + '\nEmail: ' + p.email + '\nTemporary password: ' + done + '\nYou will choose your own password when you sign in.', setCopied)}>{copied}</button>
              <button type="button" className="st-btn" data-close="">Done</button></div></div>
        )}
      </form>
    </div>, document.body);
}

/* ─────────── Add a person ───────────
   Admins choose the role (and a coach for an associate); a coach's new
   associate joins their team. */
function AddPerson({ mode, onDone, onClose }) {
  const admin = mode === 'admin';
  const [coaches, setCoaches] = useState(null);
  const [role, setRole] = useState('associate');
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState(null);
  const [copied, setCopied] = useState('Copy sign in details');
  const form = useRef(null);

  useEffect(() => {
    let live = true;
    (admin ? sb.rpc('admin_people').then((r) => check(r).filter((p) => p.app_role === 'coach')) : Promise.resolve([]))
      .then((c) => { if (live) setCoaches(c); }, (e) => { toast(e.message, true); onClose(); });
    return () => { live = false; };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!coaches) return undefined;
    if (form.current) form.current.full_name.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [coaches]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!coaches) return null;

  function submit(e) {
    e.preventDefault();
    const f = form.current;
    const person = { full_name: f.full_name.value.trim(), email: f.email.value.trim(), password: f.password.value };
    if (admin) { person.app_role = f.app_role.value; if (person.app_role === 'associate' && f.coach_id.value) person.coach_id = f.coach_id.value; }
    const bad = person.full_name.length < 2 ? 'Type the full name.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(person.email) ? 'Type a valid email.' : person.password.length < 8 ? 'The password needs at least 8 characters.' : '';
    if (bad) { setErr(bad); return; }
    setErr(null); setBusy(true);
    db.createUser(person).then((r) => { setRes({ ...r, password: person.password, first: person.full_name.split(' ')[0] }); onDone(); })
      .catch((e2) => { setErr(e2.message); setBusy(false); });
  }
  const signIn = signInUrl();
  return createPortal(
    <div className="cu-overlay" onClick={(e) => { if (e.target === e.currentTarget || e.target.closest('[data-close]')) onClose(); }}>
      <form className="cu-card" role="dialog" aria-modal="true" aria-labelledby="cuTitle" noValidate onSubmit={submit} ref={form}>
        {!res ? (
          <>
            <div className="cu-head"><h3 id="cuTitle">{admin ? 'Add a person' : 'Add an associate'}</h3><button type="button" className="tm-close" data-close="" aria-label="Close">&times;</button></div>
            <p className="st-muted">They sign in with this email and the temporary password, and must choose their own password the first time they sign in.</p>
            <label className="st-lbl">Full name<input className="st-input" name="full_name" autoComplete="off" placeholder="Name and last name" /></label>
            <label className="st-lbl">Email<input className="st-input" name="email" type="email" autoComplete="off" placeholder="name@company.com" /></label>
            <label className="st-lbl">Temporary password<span className="cu-pass"><input className="st-input" name="password" autoComplete="new-password" spellCheck="false" defaultValue={tempPassword()} />
              <button type="button" className="tm-ghost" data-gen="" onClick={() => { form.current.password.value = tempPassword(); }}>Generate</button></span></label>
            {admin ? (
              <div className="st-grid cu-grid"><label>Role<select name="app_role" value={role} onChange={(e) => setRole(e.target.value)}><option value="associate">Associate</option><option value="coach">Coach</option><option value="admin">Admin</option></select></label>
                <label data-coachwrap="" hidden={role !== 'associate'}>Coach<select name="coach_id"><option value="">No coach yet</option>{coaches.map((c) => <option key={c.id} value={c.id}>{c.full_name}</option>)}</select></label></div>
            ) : <p className="cu-note">They join your team, and you can assign them trainings and simulations right away.</p>}
            <p className="cu-err" role="alert" hidden={err == null}>{err}</p>
            <div className="cu-actions"><button type="button" className="tm-ghost" data-close="">Cancel</button><button type="submit" className="st-btn" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button></div>
          </>
        ) : (
          <div className="cu-done"><span className="tm-av big ok" aria-hidden="true">&#10003;</span><h3>Account created</h3>
            <p className="st-muted">{(res.app_role === 'associate' && res.coach_id ? res.first + ' is on ' + (mode === 'coach' ? 'your' : 'their coach\'s') + ' team. ' : '') + 'Send these sign in details to ' + res.first + ':'}</p>
            <dl className="cu-cred"><dt>Sign in at</dt><dd>{signIn}</dd><dt>Email</dt><dd>{res.email}</dd><dt>Temporary password</dt><dd><code>{res.password}</code></dd></dl>
            <div className="cu-actions"><button type="button" className="tm-ghost" data-copy="" onClick={() => copy('Skill Cloud Academy\nSign in: ' + signIn + '\nEmail: ' + res.email + '\nTemporary password: ' + res.password + '\nYou will choose your own password the first time you sign in.', setCopied)}>{copied}</button>
              {res.app_role === 'associate'
                ? <button type="button" className="st-btn" data-assign="" onClick={() => { onClose(); openAfter = res.id; window.location.hash = 'assign'; }}>Assign trainings and simulations</button>
                : <button type="button" className="st-btn" data-close="">Done</button>}</div></div>
        )}
      </form>
    </div>, document.body);
}

/* ─────────── Coach teams (admin) ───────────
   Master and detail: coaches on the left, the selected coach's team on
   the right. "Without a coach" lists the associates nobody supervises.
   The state lives here, as it did in staff.js, so it is kept between visits. */
const team = { pick: null, adding: false, q: '', onlyFree: false, sel: {}, pend: {}, busy: {}, coachQ: '' };
function coachesOf(id) { return team.links.filter((l) => l.associate_id === id).map((l) => l.coach_id); }
function teamOf(id) { return team.links.filter((l) => l.coach_id === id).map((l) => l.associate_id); }
function noCoach() { return team.assoc.filter((x) => !coachesOf(x.id).length); }
const Pct = ({ id }) => { const v = team.pct[id] || 0; return <span className="tm-pct" title="General progress"><Bar p={v} /><b>{v}%</b></span>; };
const Who = ({ p, link }) => <span className="tm-who"><b>{link ? <ProfileLink id={p.id} name={p.full_name} /> : p.full_name}</b><small>{p.email || ''}</small></span>;
const ROLES_MATRIX = [['Take the Introduction, assigned trainings and simulations', 1, 1, 1],
  ['See their own progress, certificates and grades', 1, 1, 1],
  ['See the progress of associates', 0, 'Own team', 'Everyone'],
  ['Grade emails', 0, 'Own team', 'Everyone'],
  ['Assign trainings (paths) and simulations', 0, 'Own team', 'Everyone'],
  ['Build coach teams', 0, 0, 1],
  ['Change roles, open or close simulations, send announcements', 0, 0, 1]];

export function Teams() {
  const [drawn, draw] = useReducer((x) => x + 1, 0);       /* the whole section drawn again */
  const [, touch] = useReducer((x) => x + 1, 0);           /* a part of it */
  const [state, setState] = useState({ s: 'loading' });
  const [saving, setSaving] = useState(false);
  const addQ = useRef(null);

  function load() {
    setState({ s: 'loading' });
    Promise.all([
      sb.rpc('admin_people'),
      sb.from('coach_assignments').select('coach_id,associate_id'),
      sb.from('progress_summary').select('user_id,percent').is('category', null)
    ]).then((r) => {
      const people = check(r[0]);
      team.links = check(r[1]);
      team.pct = {}; check(r[2]).forEach((x) => { team.pct[x.user_id] = x.percent || 0; });
      team.coaches = people.filter((x) => x.app_role === 'coach').sort(byName);
      team.assoc = people.filter((x) => x.app_role === 'associate').sort(byName);
      team.byId = {}; people.forEach((x) => { team.byId[x.id] = x; });
      if (!team.pick || (team.pick !== 'none' && !team.byId[team.pick])) team.pick = team.coaches.length ? team.coaches[0].id : 'none';
      redraw();
      setState({ s: 'ready' });
    }).catch((e) => setState({ s: 'error', e }));
  }
  function redraw() { team.coachQ = ''; team.busy = {}; setSaving(false); draw(); }
  useEffect(load, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (state.s === 'ready' && team.adding && addQ.current) addQ.current.focus(); }, [drawn, state.s]);

  if (state.s === 'loading') return <Loading />;
  if (state.s === 'error') return <LoadError e={state.e} />;

  const free = noCoach();
  const c = team.byId[team.pick];
  function pick(id) { if (!leaveOk()) return; team.pick = id; team.adding = false; team.sel = {}; team.q = ''; team.pend = {}; redraw(); }
  function candidates() {
    const mine = teamOf(c.id), q = team.q.toLowerCase();
    return team.assoc.filter((x) => {
      if (mine.indexOf(x.id) > -1) return false;
      if (team.onlyFree && coachesOf(x.id).length) return false;
      return !q || (x.full_name + ' ' + x.email).toLowerCase().indexOf(q) > -1;
    });
  }
  function addSelected() {
    const ids = Object.keys(team.sel);
    setSaving(true);
    Promise.all(ids.map((id) => sb.rpc('assign_coach', { coach: c.id, associate: id }).then((res) => { if (res.error) throw res.error; return id; })))
      .then(() => {
        ids.forEach((id) => { team.links.push({ coach_id: c.id, associate_id: id }); });
        team.adding = false; team.sel = {}; team.q = '';
        redraw();
        toast(plural(ids.length, 'associate') + ' added to ' + team.byId[c.id].full_name.split(' ')[0] + '\'s team. Everyone was notified.');
      })
      .catch((err) => { toast(err.message, true); load(); });
  }
  function remove(aid) {
    const x = team.byId[aid], coach = c;
    team.busy[aid] = true; touch();
    sb.from('coach_assignments').delete().eq('coach_id', coach.id).eq('associate_id', aid).then((res) => {
      if (res.error) { team.busy[aid] = false; touch(); toast(res.error.message, true); return; }
      team.links = team.links.filter((l) => !(l.coach_id === coach.id && l.associate_id === aid));
      redraw();
      toast(x.full_name + ' was removed from the team.', false, () => {
        sb.rpc('assign_coach', { coach: coach.id, associate: aid }).then((r2) => {
          if (r2.error) { toast(r2.error.message, true); return; }
          team.links.push({ coach_id: coach.id, associate_id: aid });
          redraw(); toast('Undone.');
        });
      });
    });
  }
  const pend = Object.keys(team.pend);
  function savePending() {
    runAll(pend.map((aid) => () => sb.rpc('assign_coach', { coach: team.pend[aid], associate: aid })))
      .then((errors) => {
        pend.forEach((aid) => { team.links.push({ coach_id: team.pend[aid], associate_id: aid }); });
        team.pend = {}; dirty.n = 0;
        if (errors.length) { toast('Some changes were not saved: ' + errors[0], true); load(); return; }
        redraw();
        toast(plural(pend.length, 'associate') + ' assigned. They and their coaches were notified.');
      });
  }

  const nSel = Object.keys(team.sel).length;
  function pickList() {
    const list = candidates();
    if (!list.length) return <li className="tm-none">{team.q || team.onlyFree ? 'Nobody matches.' : 'Every associate is already on this team.'}</li>;
    return list.map((x) => {
      const cs = coachesOf(x.id).filter((id) => team.byId[id]);
      return (
        <li key={x.id}><label className="tm-row tm-pickrow"><input type="checkbox" data-pick-id={x.id} checked={!!team.sel[x.id]}
          onChange={(e) => { if (e.target.checked) team.sel[x.id] = 1; else delete team.sel[x.id]; touch(); }} /><Avatar p={x} /><Who p={x} />
          <span className="tm-chips">{cs.length ? <span className="tm-chip">With {cs.map((id) => first(team.byId[id])).join(', ')}</span> : <span className="tm-chip warn">No coach</span>}</span>
          <Pct id={x.id} /></label></li>
      );
    });
  }

  function main() {
    if (!team.coaches.length) {
      return (
        <div className="tm-empty"><span className="tm-av big" style={{ '--h': 190 }} aria-hidden="true">+</span><h3>Make your first coach</h3>
          <p>Coaches are people with the coach role. Give someone that role in Users, or add a new coach there, then build their team here.</p><a className="st-btn" href="#users">Go to Users</a></div>
      );
    }
    if (team.pick === 'none') {
      return (
        <>
          <header className="tm-head"><span className={'tm-av big ' + (free.length ? 'warn' : 'ok')} aria-hidden="true">{free.length ? '!' : '✓'}</span><div className="tm-hd"><h3>Without a coach</h3>
            <p>{free.length ? 'Nobody follows the progress of these associates or grades their emails yet. Pick a coach for each one.' : 'Every associate has a coach.'}</p></div></header>
          {free.length ? <ul className="tm-list">{free.map((x) => (
            <li key={x.id} className="tm-row"><Avatar p={x} /><Who p={x} link /><Pct id={x.id} />
              <select className={'tm-sel' + (team.pend[x.id] ? ' chg' : '')} data-assign={x.id} aria-label={'Assign ' + x.full_name + ' to a coach'} value={team.pend[x.id] || ''}
                onChange={(e) => { if (e.target.value) team.pend[x.id] = e.target.value; else delete team.pend[x.id]; touch(); }}>
                <option value="">Assign to a coach…</option>{team.coaches.map((co) => <option key={co.id} value={co.id}>{co.full_name}</option>)}</select></li>
          ))}</ul> : null}
        </>
      );
    }
    const members = teamOf(c.id).map((id) => team.byId[id]).filter(Boolean).sort(byName);
    const avg = members.length ? Math.round(members.reduce((t, x) => t + (team.pct[x.id] || 0), 0) / members.length) : null;
    const act = (a) => () => {
      if (a === 'add') { team.adding = true; redraw(); }
      if (a === 'close') { team.adding = false; team.sel = {}; team.q = ''; redraw(); }
      if (a === 'allfree') { candidates().forEach((x) => { if (!coachesOf(x.id).length) team.sel[x.id] = 1; }); touch(); }
    };
    return (
      <>
        <header className="tm-head"><Avatar p={c} cls="big" /><div className="tm-hd"><h3>{c.full_name}</h3><p>{c.email}</p>
          <div className="tm-stats"><span><b>{members.length}</b> on the team</span>{avg == null ? null : <span><b>{avg}%</b> average progress</span>}</div></div>
          {team.adding ? null : <button type="button" className="st-btn tm-addbtn" data-act="add" onClick={act('add')}>+ Add associates</button>}</header>
        {team.adding ? (
          <div className="tm-add" role="group" aria-label="Add associates"><div className="tm-addh"><b>Add associates to {first(c)}&apos;s team</b><button type="button" className="tm-close" data-act="close" aria-label="Close" onClick={act('close')}>&times;</button></div>
            <div className="tm-tools"><input className="tm-search" id="tmAddQ" type="search" placeholder="Search by name or email" aria-label="Search associates" ref={addQ}
              value={team.q} onChange={(e) => { team.q = e.target.value; touch(); }} />
              <label className="tm-toggle"><input type="checkbox" id="tmFree" checked={team.onlyFree} onChange={(e) => { team.onlyFree = e.target.checked; touch(); }} /> Only without a coach</label></div>
            <ul className="tm-list tm-pick" id="tmPick">{pickList()}</ul>
            <div className="tm-addf"><button type="button" className="tm-link" data-act="allfree" onClick={act('allfree')}>Select everyone without a coach</button><span className="tm-count" id="tmSel">{nSel} selected</span>
              <button type="button" className="tm-ghost" data-act="close" onClick={act('close')}>Cancel</button><button type="button" className="st-btn" data-act="save" disabled={!nSel || saving} onClick={addSelected}>{saving ? 'Adding…' : 'Add to team'}</button></div></div>
        ) : null}
        <div className="tm-sech"><h4>Team</h4><span>{members.length}</span></div>
        {!members.length ? (
          <div className="tm-empty sm"><p>No associates on {first(c)}&apos;s team yet.</p>{team.adding ? null : <button type="button" className="tm-link" data-act="add" onClick={act('add')}>Add associates</button>}</div>
        ) : (
          <ul className="tm-list">{members.map((x) => {
            const others = coachesOf(x.id).filter((id) => id !== c.id && team.byId[id]);
            return (
              <li key={x.id} className="tm-row"><Avatar p={x} /><Who p={x} link />
                <span className="tm-chips">{others.map((id) => <span key={id} className="tm-chip">Also with {first(team.byId[id])}</span>)}</span>
                <Pct id={x.id} /><button type="button" className="tm-x" data-rm={x.id} aria-label={'Remove ' + x.full_name + ' from this team'} disabled={!!team.busy[x.id]} onClick={() => remove(x.id)}>Remove</button></li>
            );
          })}</ul>
        )}
      </>
    );
  }

  const cq = team.coachQ.toLowerCase();
  return (
    <Fragment key={drawn}>
      <div className="tm-top"><div><h2 className="tm-title">Coach teams</h2><p className="st-muted">Choose which associates each coach supervises. A coach sees their team&apos;s progress, grades their emails and assigns them trainings and simulations. An associate can have more than one coach.</p></div></div>
      <div className="tm-kpis">
        <div className="tm-kpi"><b>{team.coaches.length}</b><span>Coaches</span></div>
        <div className="tm-kpi"><b>{team.assoc.length}</b><span>Associates</span></div>
        <button type="button" className={'tm-kpi' + (free.length ? ' warn' : ' ok')} data-pick="none" onClick={() => pick('none')}><b>{free.length}</b><span>Without a coach</span></button></div>
      <div className="tm">
        <aside className="tm-side" aria-label="Coaches">
          <div className="tm-sideh">Coaches <span>{team.coaches.length}</span></div>
          {team.coaches.length > 5 ? <input className="tm-search" id="tmCoachQ" type="search" placeholder="Find a coach" aria-label="Find a coach" value={team.coachQ} onChange={(e) => { team.coachQ = e.target.value; touch(); }} /> : null}
          <nav className="tm-nav">{team.coaches.length ? team.coaches.map((co) => {
            const name = String(co.full_name + ' ' + co.email).toLowerCase();
            return (
              <button key={co.id} type="button" className={'tm-item' + (team.pick === co.id ? ' on' : '')} data-pick={co.id} data-name={name} aria-current={team.pick === co.id ? 'true' : undefined}
                hidden={name.indexOf(cq) < 0} onClick={() => pick(co.id)}>
                <Avatar p={co} /><span className="tm-who"><b>{co.full_name}</b><small>{plural(teamOf(co.id).length, 'associate')}</small></span></button>
            );
          }) : <p className="tm-none">No coaches yet.</p>}</nav>
          <div className="tm-sideh">Needs attention</div>
          <button type="button" className={'tm-item' + (team.pick === 'none' ? ' on' : '')} data-pick="none" onClick={() => pick('none')}>
            <span className={'tm-av ' + (free.length ? 'warn' : 'ok')} aria-hidden="true">{free.length ? '!' : '✓'}</span>
            <span className="tm-who"><b>Without a coach</b><small>{plural(free.length, 'associate')}</small></span></button></aside>
        <section className="tm-main" aria-live="polite">{main()}</section></div>
      <details className="tm-roles"><summary>What each role can do</summary><table className="st-table st-ptable"><thead><tr><th>Can…</th><th>Associate</th><th>Coach</th><th>Admin</th></tr></thead><tbody>
        {ROLES_MATRIX.map((row) => (
          <tr key={row[0]}><td>{row[0]}</td>{row.slice(1).map((v, i) => <td key={i}>{v === 1 ? <b className="st-yes">&#10003;</b> : v === 0 ? <span className="st-no">&#8212;</span> : <b className="st-yes">{v}</b>}</td>)}</tr>
        ))}</tbody></table></details>
      <SaveBar n={pend.length} onSave={savePending} onDiscard={() => { team.pend = {}; redraw(); }} />
    </Fragment>
  );
}

/* ─────────── Assign (admin and coach): trainings and simulations ───────────
   Ticking and unticking only marks the change; "Save changes" sends them
   all, and each associate gets a notification for what they received. */
export function Assign({ mode, me }) {
  const L = useLoad(() => {
    const peopleQ = mode === 'admin'
      ? sb.rpc('admin_people').then((r) => check(r).filter((p) => p.app_role === 'associate'))
      : sb.from('coach_assignments').select('associate:profiles!associate_id(id,full_name)').eq('coach_id', me.id)
        .then((r) => check(r).map((x) => x.associate).filter(Boolean));
    return Promise.all([
      peopleQ,
      sb.from('courses').select('id,title,is_open,department:departments(name)').order('id'),
      sb.from('sim_roles').select('id,title,is_open').eq('is_active', true).order('position'),
      sb.from('course_assignments').select('associate_id,course_id'),
      sb.from('simulation_assignments').select('associate_id,role_id')
    ]).then((r) => ({ people: r[0], courses: check(r[1]).filter((c) => !c.is_open), sims: check(r[2]), ca: check(r[3]), sa: check(r[4]) }));
  });
  if (L.state === 'loading') return <Loading />;
  if (L.state === 'error') return <LoadError e={L.error} />;
  if (!L.data.people.length) {
    return (
      <div className="tm-empty st-card"><h3>{mode === 'coach' ? 'Your team is empty' : 'No associates yet'}</h3>
        <p>{mode === 'coach' ? 'Add associates in Members. They join your team, and you assign them trainings and simulations here.' : 'Add associates in Users.'}</p>
        <a className="st-btn" href="#users">{mode === 'coach' ? 'Go to Members' : 'Go to Users'}</a></div>
    );
  }
  return <AssignBody key={L.n} mode={mode} data={L.data} reload={L.reload} />;
}

function AssignBody({ mode, data, reload }) {
  const { people, courses, sims, ca, sa } = data;
  const closed = sims.filter((x) => !x.is_open), open = sims.filter((x) => x.is_open);
  const was = {};
  people.forEach((p) => {
    ca.filter((x) => x.associate_id === p.id).forEach((x) => { was['c:' + p.id + ':' + x.course_id] = true; });
    sa.filter((x) => x.associate_id === p.id).forEach((x) => { was['s:' + p.id + ':' + x.role_id] = true; });
  });
  const [val, setVal] = useState(was);
  const [, touch] = useReducer((x) => x + 1, 0);
  const scrollTo = useRef(null);
  const [startOpen] = useState(() => {
    const o = {};
    people.forEach((p) => {
      if (assignOpen[p.id] || p.id === openAfter) { o[p.id] = 1; assignOpen[p.id] = 1; }
      if (p.id === openAfter) { openAfter = null; scrollTo.current = p.id; }
    });
    return o;
  });
  useEffect(() => {
    if (!scrollTo.current) return undefined;
    const id = scrollTo.current; scrollTo.current = null;
    const t = setTimeout(() => { const el = document.querySelector('.st-person[data-id="' + id + '"]'); if (el) el.scrollIntoView({ block: 'center' }); }, 50);
    return () => clearTimeout(t);
  }, []);
  void startOpen;

  const keys = [];
  people.forEach((p) => { courses.forEach((c) => keys.push('c:' + p.id + ':' + c.id)); closed.forEach((x) => keys.push('s:' + p.id + ':' + x.id)); });
  const changed = keys.filter((k) => !!val[k] !== !!was[k]);
  function save() {
    let given = 0, removed = 0;
    runAll(changed.map((k) => {
      const [t, id, n] = k.split(':');
      if (val[k]) given++; else removed++;
      if (t === 'c') return () => (val[k] ? sb.rpc('assign_course', { associate: id, course: +n, due: null }) : sb.rpc('unassign_course', { associate: id, course: +n }));
      return () => (val[k] ? sb.rpc('assign_simulation', { associate: id, role: +n }) : sb.rpc('unassign_simulation', { associate: id, role: +n }));
    })).then((errors) => {
      dirty.n = 0;
      if (errors.length) toast('Some changes were not saved: ' + errors[0], true);
      else toast('Saved. ' + (given ? plural(given, 'assignment') + ' made' + (removed ? ', ' : '.') : '') + (removed ? removed + ' removed.' : '') + (given ? ' Notifications were sent.' : ''));
      reload();
    });
  }
  function box(k, label, small) {
    const chg = !!val[k] !== !!was[k];
    const cls = (chg ? 'chg' : '') + (chg && val[k] ? ' add' : '');
    const [t, , n] = k.split(':');
    const attr = t === 'c' ? { 'data-course': n } : { 'data-sim': n };
    return (
      <label key={k} className={cls.trim() || undefined}><input type="checkbox" {...attr} data-was={was[k] ? 1 : 0} className={chg ? 'chg' : undefined} checked={!!val[k]}
        onChange={(e) => setVal((o) => ({ ...o, [k]: e.target.checked }))} /> {label}{small != null ? <> <small>{small}</small></> : null}</label>
    );
  }
  return (
    <>
      <div className="st-bar-top"><p className="st-muted">{mode === 'coach' ? 'Your associates. ' : ''}Open an associate, tick the trainings (paths) and simulations they should have, then save. They get a notification, and their progress counts what they have. The Introduction comes first for everyone.</p></div>
      <div className="st-people">{people.map((p) => {
        const isOpen = !!assignOpen[p.id];
        const nc = courses.filter((c) => val['c:' + p.id + ':' + c.id]).length, ns = closed.filter((x) => val['s:' + p.id + ':' + x.id]).length;
        const ch = keys.filter((k) => k.split(':')[1] === p.id && !!val[k] !== !!was[k]).length;
        return (
          <div key={p.id} className={'st-person' + (isOpen ? ' open' : '')} data-id={p.id}>
            <button className="st-ph" type="button" onClick={() => { if (assignOpen[p.id]) delete assignOpen[p.id]; else assignOpen[p.id] = 1; touch(); }}>
              <Avatar p={p} /><span className="st-who"><b>{p.full_name}</b></span>
              <span className="st-sub" data-count="">{plural(nc, 'training') + ' · ' + plural(ns, 'simulation')}{ch ? <>{' · '}<b className="as-pend">{ch} unsaved</b></> : null}</span><span className="st-chev"></span></button>
            <div className="st-pb" hidden={!isOpen}><p className="st-more"><A href={'profile.html?id=' + p.id}>Open {String(p.full_name).split(' ')[0]}&rsquo;s full profile &rarr;</A></p>
              <h4>Trainings (paths)</h4><div className="st-checks">{courses.map((c) => box('c:' + p.id + ':' + c.id, c.title, c.department.name))}</div>
              <h4>Simulations</h4>{closed.length ? <div className="st-checks">{closed.map((x) => box('s:' + p.id + ':' + x.id, x.title))}</div> : null}
              {open.length ? <p className="st-muted">Open to everyone: {open.map((x) => x.title).join(', ')}.{mode === 'admin' ? ' Close it in the Simulations tab to assign it per person.' : ''}</p> : null}
            </div></div>
        );
      })}</div>
      <SaveBar n={changed.length} onSave={save} onDiscard={() => setVal(was)} />
    </>
  );
}

/* ─────────── Simulations (admin) ─────────── */
export function Sims() {
  const [st, setSt] = useState({ s: 'loading', n: 0 });
  function load() {
    setSt((o) => ({ s: 'loading', n: o.n }));
    sb.from('sim_roles').select('id,title,is_open,is_active').eq('is_active', true).order('position').then((r) => {
      const roles = check(r);
      setSt((o) => ({ s: 'ready', roles, n: o.n + 1 }));
    });   /* as before: a failed load stays on "Loading…" */
  }
  useEffect(load, []);   // eslint-disable-line react-hooks/exhaustive-deps
  if (st.s === 'loading') return <Loading />;
  return <SimsBody key={st.n} roles={st.roles} reload={load} />;
}
function SimsBody({ roles, reload }) {
  const was = {}; roles.forEach((x) => { was[x.id] = !!x.is_open; });
  const [val, setVal] = useState(was);
  const changed = roles.filter((x) => val[x.id] !== was[x.id]);
  return (
    <>
      <p className="st-muted" style={{ marginBottom: '12px' }}>Simulations are closed by default: each associate gets the ones you or their coach assign in Assign. Open one here only if every associate should have it.</p>
      <div className="st-people">{roles.map((x) => {
        const chg = val[x.id] !== was[x.id];
        return (
          <label key={x.id} className={'st-sim' + (chg ? ' chg' : '')}><span><b>{x.title}</b><small>{(val[x.id] ? 'Open to everyone' : 'Only assigned associates') + (chg ? ' (unsaved)' : '')}</small></span>
            <input type="checkbox" className="st-switch" data-id={x.id} data-was={x.is_open ? 1 : 0} checked={val[x.id]} aria-label="Open to everyone"
              onChange={(e) => setVal((o) => ({ ...o, [x.id]: e.target.checked }))} /></label>
        );
      })}</div>
      <SaveBar n={changed.length} onDiscard={() => setVal(was)} onSave={() => {
        runAll(changed.map((x) => () => sb.from('sim_roles').update({ is_open: val[x.id] }).eq('id', +x.id)))
          .then((errors) => { dirty.n = 0; toast(errors.length ? 'Some changes were not saved: ' + errors[0] : 'Changes saved.', !!errors.length); reload(); });
      }} />
    </>
  );
}

/* ─────────── Announcements (admin) ─────────── */
export function Announce() {
  const [msg, setMsg] = useState('');
  const [to, setTo] = useState('associate');
  const [busy, setBusy] = useState(false);
  function send() {
    const m = msg.trim();
    if (!m) { toast('Write the message first.', true); return; }
    setBusy(true);
    sb.rpc('admin_people').then((r) => {
      const rows = check(r).filter((p) => to === 'all' || p.app_role === 'associate')
        .map((p) => ({ recipient_id: p.id, type: 'announcement', message: m }));
      if (!rows.length) throw new Error('Nobody to send it to yet.');
      return sb.from('notifications').insert(rows).then((res) => { if (res.error) throw res.error; return rows.length; });
    }).then((n) => { toast('Sent to ' + n + (n === 1 ? ' person.' : ' people.')); setMsg(''); })
      .catch((e) => { toast(e.message, true); })
      .then(() => { setBusy(false); });
  }
  return (
    <div className="st-card"><label className="st-lbl">Message<textarea className="st-input" id="stMsg" rows="4" maxLength="500" placeholder="For example: New Asana training is live. Check your Paths." value={msg} onChange={(e) => setMsg(e.target.value)}></textarea></label>
      <label className="st-lbl">Send to<select id="stTo" className="st-input" value={to} onChange={(e) => setTo(e.target.value)}><option value="associate">All associates</option><option value="all">Everyone (associates, coaches and admins)</option></select></label>
      <button className="st-btn" id="stSend" disabled={busy} onClick={send}>Send announcement</button></div>
  );
}

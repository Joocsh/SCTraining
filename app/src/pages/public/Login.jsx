/* ══════════════════════════════════════════════════════════
   Sign in (was login.html)
   Modes: sign in · reset (email a link) · recover (arriving from that
   link) · change (an admin or coach chose the password, so the person
   chooses their own first). There is no sign up: staff create accounts.
   ══════════════════════════════════════════════════════════ */
import { useEffect, useRef, useState } from 'react';
import Page from '../../components/Page.jsx';
import { CSS } from '../../lib/css.js';
import Nav from '../../components/Nav.jsx';
import * as db from '../../lib/db.js';
import { getLastPage, logout } from '../../lib/core.js';
import './login.css';

const TEXT = {
  signin: { title: 'Sign in', sub: 'Use the account your admin or coach created for you. The Academy picks up wherever you left off, on any device.', submit: 'Sign in', link: 'Forgot your password?' },
  reset: { title: 'Reset your password', sub: 'We will email you a link to choose a new password.', submit: 'Send the link', link: 'Back to sign in' },
  recover: { title: 'Choose a new password', sub: 'Type the new password for your account.', submit: 'Save and continue', link: '' },
  change: { title: 'Choose your own password', sub: 'Your admin or coach gave you a temporary password. Choose your own to continue; only you will know it.', submit: 'Save and continue', link: 'Log out' }
};

/* only pages of this site: a path like /va/asana.html or va/asana.html, never another domain */
function safeNext(next) {
  if (next && (!/^\/?[\w\-.\/%]+(\?[\w\-=&%.]*)?$/.test(next) || /^\/\//.test(next) || /login\.html/.test(next))) return null;
  return next;
}
function readable(e) {
  const t = (e && e.message) || 'Something went wrong. Try again.';
  if (/invalid login credentials/i.test(t)) return 'That email or password does not match an account.';
  if (/password should be at least/i.test(t)) return 'Your password needs at least 8 characters.';
  if (/rate limit/i.test(t)) return 'Too many attempts. Wait a minute and try again.';
  return t;
}
function go(path) { window.location.href = '/' + String(path).replace(/^\//, ''); }

export default function Login() {
  const params = useRef(new URLSearchParams(window.location.search)).current;
  const next = safeNext(params.get('next'));
  const [mode, setModeState] = useState(params.has('reset') ? 'recover' : 'signin');
  const [msg, setMsgState] = useState({ text: '', kind: 'bad' });
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [pass2, setPass2] = useState('');

  const say = (text, kind) => setMsgState({ text: text || '', kind: kind || 'bad' });
  const setMode = (m) => { setModeState(m); setPass(''); setPass2(''); say(''); };

  function home(user) {
    if (user && (user.role === 'admin' || user.role === 'coach')) return 'associates.html';
    if (next) return next;
    const last = user && getLastPage(user.id);
    return last || 'index.html';   /* a first sign in lands on the guided home */
  }

  useEffect(() => {
    /* arriving from the reset email */
    if (params.has('reset')) {
      const { data } = db.sb.auth.onAuthStateChange((ev) => { if (ev === 'PASSWORD_RECOVERY') setMode('recover'); });
      return () => data.subscription.unsubscribe();
    }
    /* already signed in: choose a password first if needed, else go straight where they belong */
    let live = true;
    db.ready.then((u) => {
      if (!live || !u) return;
      if (u.mustChange) { setMode('change'); return; }
      go(home(u));
    });
    return () => { live = false; };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  const fresh = mode === 'recover' || mode === 'change';
  const t = TEXT[mode];

  function submit(e) {
    e.preventDefault();
    const mail = email.trim();
    if (!fresh && !mail) { say('Type your email.'); return; }
    if (mode === 'signin' && !pass) { say('Type your password.'); return; }
    if (fresh && pass.length < 8) { say('Your password needs at least 8 characters.'); return; }
    if (fresh && pass !== pass2) { say('The two passwords do not match.'); return; }
    setBusy(true); say('');
    db.ready.then(() => {
      if (mode === 'signin') return db.signIn(mail, pass).then((u) => {
        if (u && u.mustChange) { setMode('change'); return; }
        go(home(u));
      });
      if (mode === 'reset') return db.resetPassword(mail).then((r) => {
        if (r && r.error) throw r.error;
        say('If that email has an account, a reset link is on its way.', 'good');
      });
      return db.changePassword(pass).then(() => db.refreshProfile()).then((u) => {
        if (u && u.mustChange) throw new Error('Your password changed, but the Academy did not notice yet. Sign in again.');
        say('Your password was saved.', 'good');
        setTimeout(() => go(home(u)), 900);
      });
    }).catch((err) => say(readable(err))).then(() => setBusy(false));
  }

  function link() {
    if (mode === 'change') { logout().then(() => setMode('signin'), () => setMode('signin')); return; }
    setMode(mode === 'reset' ? 'signin' : 'reset');
  }

  return (
    <Page title="Sign in · Skill Cloud Academy" css={[CSS.styles]}>
      <Nav minimal />
      <div className="auth-wrap">
        <div className="auth-card">
          <h1 id="authTitle">{t.title}</h1>
          <p className="sub" id="authSub">{t.sub}</p>

          <div className={'auth-msg' + (msg.text ? ' show ' + msg.kind : '')} id="authMsg" role="alert">{msg.text}</div>

          <form id="authForm" noValidate onSubmit={submit}>
            <div className="auth-field" hidden={fresh}>
              <label htmlFor="email">Email</label>
              <input type="email" id="email" autoComplete="username" placeholder="you@company.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="auth-field" id="passField" hidden={mode === 'reset'}>
              <label htmlFor="password" id="passLabel">{fresh ? 'New password' : 'Password'}</label>
              <input type="password" id="password" autoComplete={fresh ? 'new-password' : 'current-password'} placeholder="••••••••" required minLength={6}
                value={pass} onChange={(e) => setPass(e.target.value)} />
              <p className="auth-hint" id="passHint" hidden={!fresh}>At least 8 characters.</p>
            </div>
            <div className="auth-field" id="pass2Field" hidden={!fresh}>
              <label htmlFor="password2">Type it again</label>
              <input type="password" id="password2" autoComplete="new-password" placeholder="••••••••" minLength={8} value={pass2} onChange={(e) => setPass2(e.target.value)} />
            </div>
            <button type="submit" className="btn v-cyan auth-submit" id="authSubmit" disabled={busy}>{t.submit}</button>
          </form>
          <button type="button" className="auth-link" id="forgotBtn" hidden={mode === 'recover'} onClick={link}>{t.link}</button>
          <p className="auth-hint" id="noAccount" hidden={mode !== 'signin'}>No account yet? Your admin or coach creates it for you.</p>
        </div>
      </div>
    </Page>
  );
}

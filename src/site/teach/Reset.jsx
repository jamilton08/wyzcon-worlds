import { useState } from 'react';
import { Nav, Footer, useTitle } from '../Layout.jsx';
import { call } from './api.js';
import { Field, Problem } from './Teach.jsx';

/**
 * /teach/reset: where the emailed reset link lands. The uid and token come after the # in the
 * address, so they are never sent to a web server. Choosing a new password ends every sign-in
 * and changes nothing about the grading key.
 */
export default function Reset() {
  useTitle('Reset your password');
  const [link] = useState(() => {
    const p = new URLSearchParams(window.location.hash.slice(1));
    return { uid: p.get('uid') || '', token: p.get('token') || '' };
  });
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [problem, setProblem] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (password !== again) return setProblem('The two passwords are not the same.');
    setBusy(true); setProblem('');
    try {
      await call('POST', '/api/auth/password/reset/', { ...link, password });
      window.history.replaceState(null, '', '/teach/reset');     // drop the used link from the address bar
      setDone(true);
    } catch (err) { setProblem(err.message); setBusy(false); }
  };

  return (
    <>
      <Nav here="teach" />
      <main id="main">
        <div className="page-head"><div className="wrap"><h1>Reset your password</h1><p>This changes how you sign in. Your grading passphrase, recovery code and results stay exactly as they are.</p></div></div>
        <div className="band"><div className="wrap">
          {done && <div className="card-form"><h2>Password changed</h2><p>You have been signed out everywhere. Sign in with the new password.</p><a className="btn btn-solid" href="/teach">Sign in</a></div>}
          {!done && (!link.uid || !link.token) && <div className="card-form"><Problem>This page needs the link from the reset email. Open that link again, or ask for a new one.</Problem><a className="btn btn-line" href="/teach">Back to sign-in</a></div>}
          {!done && link.uid && link.token && (
            <form className="card-form" onSubmit={submit}>
              <h2>Choose a new password</h2>
              <Field label="New password" hint="At least 10 characters."><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={10} required /></Field>
              <Field label="Type it again"><input type="password" value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" required /></Field>
              <Problem>{problem}</Problem>
              <button className="btn btn-solid" disabled={busy}>{busy ? 'One moment…' : 'Change password'}</button>
            </form>
          )}
        </div></div>
      </main>
      <Footer />
    </>
  );
}

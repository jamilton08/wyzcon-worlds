import { useEffect, useRef, useState } from 'react';
import { Nav, Footer, useTitle } from '../Layout.jsx';
import { SUBJECTS, chapterByRef, liveChapters } from '../../data/catalog.js';
import { call, token, assignmentLink } from './api.js';
import { canDoCrypto, makeKey, usable, lock, newRecoveryCode, remember } from './keys.js';

/**
 * /teach: a teacher's own page. Sign in, set up the grading key once, then make assignments
 * and copy their links. Results are opened on /teach/<assignment>.
 */
export default function Teach() {
  useTitle('For teachers');
  const [me, setMe] = useState(undefined);            // undefined: checking · null: signed out · {email, name, kid}
  useEffect(() => {
    if (!token.get()) { setMe(null); return; }
    call('GET', '/api/auth/me/').then(setMe).catch(() => setMe(null));
  }, []);
  // Sent here from a chapter's "For teachers" box: go on to those materials once signed in.
  useEffect(() => {
    const next = new URLSearchParams(window.location.search).get('next') || '';
    if (me && me.kid && /^\/teach\/resources\/[\w-]+(\?file=[\w.%-]+)?$/.test(next)) window.location.replace(next);
  }, [me]);
  const signOut = async () => { try { await call('POST', '/api/auth/logout/'); } catch { /* already signed out */ } token.clear(); setMe(null); };

  return (
    <>
      <Nav here="teach" />
      <main id="main">
        <div className="page-head"><div className="wrap teach-head">
          <div>
            <h1>For teachers</h1>
            <p>Assign a chapter to a class with one link. Results come back sealed, and only you can open them.</p>
          </div>
          {me && <div className="teach-who"><span>{me.email}</span><button type="button" className="btn btn-line" onClick={signOut}>Sign out</button></div>}
        </div></div>
        <div className="band"><div className="wrap">
          {me === undefined && <p className="teach-wait">Checking your sign-in…</p>}
          {me === null && <SignIn onDone={setMe} />}
          {me && !me.kid && <KeySetup onDone={(kid) => setMe({ ...me, kid })} />}
          {me && me.kid && <Dashboard />}
        </div></div>
      </main>
      <Footer />
    </>
  );
}

export function Field({ label, hint, children }) {
  return <label className="field"><span className="field-label">{label}</span>{children}{hint && <span className="field-hint">{hint}</span>}</label>;
}
export function Problem({ children }) {
  return children ? <p className="problem" role="alert">{children}</p> : null;
}

function SignIn({ onDone }) {
  const [mode, setMode] = useState('in');              // in · up · forgot
  const [sent, setSent] = useState(false);
  const [f, setF] = useState({ name: '', email: '', password: '', invite: '' });
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setProblem('');
    if (mode === 'forgot') {
      try { await call('POST', '/api/auth/password/forgot/', { email: f.email }); setSent(true); } catch (err) { setProblem(err.message); }
      setBusy(false); return;
    }
    try {
      const r = mode === 'in'
        ? await call('POST', '/api/auth/login/', { email: f.email, password: f.password })
        : await call('POST', '/api/auth/signup/', f);
      token.set(r.token); onDone(r.user);
    } catch (err) { setProblem(err.message); setBusy(false); }
  };
  if (mode === 'forgot') {
    return (
      <form className="card-form" onSubmit={submit}>
        <h2>Forgot your password?</h2>
        {sent
          ? <p data-reset-sent>If there is an account for <strong>{f.email}</strong>, a reset link is on its way. It works for one hour. Check your spam folder if it does not arrive.</p>
          : <>
            <p>Enter your account's email and we send a link to choose a new password. Your grading passphrase and results are not affected.</p>
            <Field label="Email"><input type="email" value={f.email} onChange={set('email')} autoComplete="email" required /></Field>
            <Problem>{problem}</Problem>
            <button className="btn btn-solid" disabled={busy}>{busy ? 'One moment…' : 'Email me a reset link'}</button>
          </>}
        <button type="button" className="link" onClick={() => { setMode('in'); setSent(false); setProblem(''); }}>Back to sign-in</button>
      </form>
    );
  }
  return (
    <form className="card-form" onSubmit={submit}>
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={mode === 'in'} onClick={() => { setMode('in'); setProblem(''); }}>Sign in</button>
        <button type="button" role="tab" aria-selected={mode === 'up'} onClick={() => { setMode('up'); setProblem(''); }}>Create an account</button>
      </div>
      {mode === 'up' && <Field label="Your name"><input value={f.name} onChange={set('name')} autoComplete="name" required /></Field>}
      <Field label="Email"><input type="email" value={f.email} onChange={set('email')} autoComplete="email" required /></Field>
      <Field label="Password" hint={mode === 'up' ? 'At least 10 characters.' : null}>
        <input type="password" value={f.password} onChange={set('password')} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} minLength={mode === 'up' ? 10 : undefined} required />
      </Field>
      {mode === 'up' && <Field label="Invite code" hint="Wyzcon Worlds is new, so accounts are by invite for now."><input value={f.invite} onChange={set('invite')} autoComplete="off" /></Field>}
      <Problem>{problem}</Problem>
      <button className="btn btn-solid" disabled={busy}>{busy ? 'One moment…' : mode === 'in' ? 'Sign in' : 'Create account'}</button>
      {mode === 'in' && <button type="button" className="link" onClick={() => { setMode('forgot'); setProblem(''); }}>Forgot your password?</button>}
      {mode === 'up' && <p className="fine">Students never make accounts. This one is yours.</p>}
    </form>
  );
}

/* Make the grading key, once. The private key stays in this browser; the server gets the public key and two locked copies. */
function KeySetup({ onDone }) {
  const [step, setStep] = useState('passphrase');     // passphrase -> code -> saving
  const [pass, setPass] = useState('');
  const [again, setAgain] = useState('');
  const [code] = useState(newRecoveryCode);
  const [kept, setKept] = useState(false);
  const [problem, setProblem] = useState('');

  if (!canDoCrypto()) return <Problem>This browser cannot make or keep a grading key. Use a current version of Chrome, Edge, Firefox or Safari, over https.</Problem>;

  const next = (e) => {
    e.preventDefault();
    if (pass.length < 12) return setProblem('Use at least 12 characters. A short sentence works well.');
    if (pass !== again) return setProblem('The two passphrases are not the same.');
    setProblem(''); setStep('code');
  };
  const finish = async () => {
    setStep('saving'); setProblem('');
    try {
      const { publicJwk, pkcs8 } = await makeKey();
      const r = await call('PUT', '/api/key/', { public_jwk: publicJwk, backup_passphrase: await lock(pkcs8, pass), backup_recovery: await lock(pkcs8, code) });
      await remember(r.kid, await usable(pkcs8));
      onDone(r.kid);
    } catch (err) { setProblem(err.message); setStep('code'); }
  };

  return (
    <div className="card-form wide">
      <h2>Set up your grading key</h2>
      <p>Each student's result is locked to a key that only you hold. Wyzcon stores the results and cannot open them, and neither can anyone who copies our database.</p>
      {step === 'passphrase' && (
        <form onSubmit={next}>
          <Field label="Grading passphrase" hint="You type this to open results on a new computer. It is not your sign-in password, and resetting your password never changes it.">
            <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="new-password" required />
          </Field>
          <Field label="Type it again"><input type="password" value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" required /></Field>
          <Problem>{problem}</Problem>
          <button className="btn btn-solid">Continue</button>
        </form>
      )}
      {step !== 'passphrase' && (
        <>
          <h3>Your recovery code</h3>
          <p>If you forget the passphrase, this code is the only other way to open your results. Print it or write it down now. It is shown once.</p>
          <p className="recovery" data-recovery>{code}</p>
          <p className="warn"><strong>If you lose both the passphrase and this code, results already turned in cannot be opened by anyone, including Wyzcon.</strong></p>
          <label className="check"><input type="checkbox" checked={kept} onChange={(e) => setKept(e.target.checked)} /> I saved the recovery code somewhere safe.</label>
          <Problem>{problem}</Problem>
          <button type="button" className="btn btn-solid" disabled={!kept || step === 'saving'} onClick={finish}>{step === 'saving' ? 'Making your key…' : 'Finish setup'}</button>
        </>
      )}
    </div>
  );
}

const when = (iso) => new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
export const worldTitle = (ref) => { const ch = chapterByRef(ref); return ch ? ch.title : ref; };

function Dashboard() {
  const [rows, setRows] = useState(null);
  const [problem, setProblem] = useState('');
  const load = () => call('GET', '/api/assignments/').then(setRows).catch((e) => setProblem(e.message));
  useEffect(() => { load(); }, []);
  return (
    <>
    <div className="teach-courses-bar">
      <p><strong>Your courses.</strong> Build a course from the chapters, with your own syllabus, and assign from it.</p>
      <a className="btn btn-solid" href="/teach/courses">My courses</a>
    </div>
    <div className="teach-grid">
      <NewAssignment onMade={load} />
      <section aria-label="Your assignments">
        <h2>Your assignments</h2>
        <Problem>{problem}</Problem>
        {rows === null && !problem && <p className="teach-wait">Loading…</p>}
        {rows && rows.length === 0 && <p className="teach-wait">None yet. Make one, then give its link to your class.</p>}
        {rows && rows.map((a) => <AssignmentRow key={a.id} a={a} onChange={load} />)}
      </section>
    </div>
    </>
  );
}

/** ?assign=<chapter slug> (from a course page) picks that chapter and brings the form into view. */
function startingChapter() {
  const asked = chapterByRef(new URLSearchParams(window.location.search).get('assign'));
  return asked && asked.file ? asked.file : liveChapters()[0].file;
}

function NewAssignment({ onMade }) {
  const [f, setF] = useState(() => ({ world: startingChapter(), title: '', class_label: '', due: '' }));
  const form = useRef(null);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('assign') && form.current) {
      form.current.scrollIntoView({ block: 'start' });
      const cls = form.current.querySelector('input');
      if (cls) cls.focus({ preventScroll: true });
    }
  }, []);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setProblem('');
    try {
      await call('POST', '/api/assignments/', { world: f.world, title: f.title, class_label: f.class_label, due_at: f.due ? new Date(f.due).toISOString() : null });
      setF({ ...f, title: '', class_label: '', due: '' }); onMade();
    } catch (err) { setProblem(err.message); }
    setBusy(false);
  };
  return (
    <form className="card-form" onSubmit={submit} ref={form} id="new-assignment">
      <h2>New assignment</h2>
      <Field label="Chapter">
        <select value={f.world} onChange={set('world')}>
          {SUBJECTS.map((s) => {
            const list = liveChapters().filter((c) => c.subject === s.slug);
            return list.length ? (
              <optgroup key={s.slug} label={s.title}>
                {list.map((c) => <option key={c.slug} value={c.file}>{c.title}</option>)}
              </optgroup>
            ) : null;
          })}
        </select>
      </Field>
      <Field label="Class" hint="Students see this on the assignment page. For example: Period 3."><input value={f.class_label} onChange={set('class_label')} maxLength={80} /></Field>
      <Field label="Title" hint="Optional. Leave empty to use the chapter's own title."><input value={f.title} onChange={set('title')} maxLength={160} /></Field>
      <Field label="Due" hint="Optional. Shown to students; late results still arrive."><input type="datetime-local" value={f.due} onChange={set('due')} /></Field>
      <Problem>{problem}</Problem>
      <button className="btn btn-solid" disabled={busy}>{busy ? 'Making it…' : 'Make assignment'}</button>
    </form>
  );
}

function AssignmentRow({ a, onChange }) {
  const [copied, setCopied] = useState(false);
  const [sure, setSure] = useState(false);
  const [problem, setProblem] = useState('');
  const link = assignmentLink(a.code);
  const act = (fn) => async () => { setProblem(''); try { await fn(); onChange(); } catch (e) { setProblem(e.message); } };
  const copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setProblem('Copy did not work. Select the link and copy it by hand.'); } };
  return (
    <article className={`assignment${a.open ? '' : ' is-closed'}`} data-code={a.code}>
      <div className="assignment-top">
        <div>
          <h3>{a.title || worldTitle(a.world)}</h3>
          <p className="fine">{[a.class_label, a.title ? worldTitle(a.world) : null, a.due_at ? `due ${when(a.due_at)}` : null, a.open ? null : 'closed'].filter(Boolean).join(' · ') || 'No class set'}</p>
        </div>
        <a className="btn btn-solid" href={`/teach/${a.id}`}>{a.results} {a.results === 1 ? 'result' : 'results'}</a>
      </div>
      <div className="assignment-link">
        <input readOnly value={link} aria-label="Assignment link" onFocus={(e) => e.target.select()} />
        <button type="button" className="btn btn-line" onClick={copy}>{copied ? 'Copied' : 'Copy link'}</button>
      </div>
      <div className="assignment-acts">
        <button type="button" className="link" onClick={act(() => call('PATCH', `/api/assignments/${a.id}/`, { open: !a.open }))}>{a.open ? 'Close to new results' : 'Reopen'}</button>
        {sure
          ? <><button type="button" className="link danger" onClick={act(() => call('DELETE', `/api/assignments/${a.id}/`))}>Yes, delete it and its {a.results} {a.results === 1 ? 'result' : 'results'}</button><button type="button" className="link" onClick={() => setSure(false)}>Keep it</button></>
          : <button type="button" className="link" onClick={() => setSure(true)}>Delete</button>}
      </div>
      <Problem>{problem}</Problem>
    </article>
  );
}

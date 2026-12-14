import { useEffect, useState } from 'react';
import { Nav, Footer, useTitle } from '../Layout.jsx';
import { call, token, assignmentLink } from './api.js';
import { recall, remember, unlock, openResult, tidyRecoveryCode } from './keys.js';
import { Field, Problem, worldTitle } from './Teach.jsx';

/**
 * /teach/<assignment>: the grader. It downloads the sealed results for one assignment and opens
 * them here, in the teacher's browser, with the teacher's private key. Nothing is opened on the
 * server, and the CSV is made in this page.
 */
const clock = (s) => { s = Math.max(0, Math.round(s || 0)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return (h ? `${h}:${String(m).padStart(2, '0')}` : String(m)) + ':' + String(s % 60).padStart(2, '0'); };
const when = (iso) => (iso ? new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '');

/** Things about a result that do not add up. The teacher decides what they mean. */
function flagsFor(sub, p) {
  const flags = [];
  if (!p.assignment || p.assignment.run !== sub.envelope.run) flags.push('The run id inside the result is not the one on the outside.');
  const window = (new Date(sub.received_at) - new Date(sub.opened_at)) / 1000;
  if (!(p.resumes || []).length && p.seconds > window + 120) flags.push(`Says ${clock(p.seconds)} of work, but only ${clock(window)} passed between opening the link and turning it in.`);
  if (p.practice) flags.push('Marked as a practice run.');
  return flags;
}

export default function Grader({ id }) {
  useTitle('Results');
  const [a, setA] = useState(null);
  const [subs, setSubs] = useState(null);
  const [key, setKey] = useState(undefined);          // undefined: looking · null: locked · CryptoKey
  const [rows, setRows] = useState(null);
  const [open, setOpen] = useState(null);
  const [problem, setProblem] = useState('');

  useEffect(() => {
    if (!token.get()) { window.location.replace('/teach'); return; }
    (async () => {
      try {
        const one = await call('GET', `/api/assignments/${id}/`);
        setA(one);
        setSubs(await call('GET', `/api/assignments/${id}/submissions/`));
        setKey(await recall(one.kid));
      } catch (e) {
        if (e.status === 401) window.location.replace('/teach');
        else setProblem(e.status === 404 ? 'There is no assignment here, or it belongs to another account.' : e.message);
      }
    })();
  }, [id]);

  useEffect(() => {
    if (!key || !subs) return;
    (async () => {
      const out = [];
      for (const sub of subs) {
        try {
          const p = await openResult(sub.envelope, key);
          out.push({ sub, p, flags: flagsFor(sub, p) });
        } catch {
          out.push({ sub, p: null, flags: ['This result could not be opened with your key. It may have been sealed to another key, or changed.'] });
        }
      }
      setRows(out);
    })();
  }, [key, subs]);

  const csv = () => {
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [['Name', 'Earned', 'Possible', 'Percent', 'Seconds', 'Resumes', 'Finished', 'Received', 'Receipt', 'Flags'].map(q).join(',')];
    rows.forEach(({ sub, p, flags }) => lines.push((p
      ? [p.student && p.student.name, p.score.earned, p.score.possible, p.score.percent, p.seconds, (p.resumes || []).length, p.finished, sub.received_at, sub.receipt, flags.join(' ')]
      : ['(could not be opened)', '', '', '', '', '', '', sub.received_at, sub.receipt, flags.join(' ')]).map(q).join(',')));
    const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv' }));
    const link = Object.assign(document.createElement('a'), { href: url, download: `results-${a.code}.csv` });
    document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <>
      <Nav here="teach" />
      <main id="main">
        <div className="page-head"><div className="wrap">
          <p className="crumb"><a href="/teach">For teachers</a> / Results</p>
          <h1>{a ? (a.title || worldTitle(a.world)) : 'Results'}</h1>
          {a && <p>{[a.class_label, a.title ? worldTitle(a.world) : null, a.open ? 'open' : 'closed'].filter(Boolean).join(' · ')} · link: {assignmentLink(a.code)}</p>}
        </div></div>
        <div className="band"><div className="wrap">
          <Problem>{problem}</Problem>
          {!problem && (key === undefined || !subs) && <p className="teach-wait">Loading…</p>}
          {a && subs && key === null && <Unlock kid={a.kid} onKey={setKey} count={subs.length} />}
          {key && rows && rows.length === 0 && <p className="teach-wait">No results yet. They appear here as students finish.</p>}
          {key && rows && rows.length > 0 && (
            <>
              <div className="results-top"><p><strong>{rows.length}</strong> {rows.length === 1 ? 'result' : 'results'}, opened in this browser.</p><button type="button" className="btn btn-line" onClick={csv}>Download CSV</button></div>
              <div className="table-scroll"><table className="results">
                <thead><tr><th>Name</th><th>Score</th><th>Time</th><th>Resumed</th><th>Received</th><th>Flags</th><th><span className="sr">Details</span></th></tr></thead>
                <tbody>
                  {rows.map(({ sub, p, flags }) => (
                    <tr key={sub.id} className={flags.length ? 'has-flag' : undefined}>
                      <td data-name>{p ? p.student && p.student.name : '(could not be opened)'}</td>
                      <td data-score>{p ? `${p.score.earned} / ${p.score.possible}${p.score.percent != null ? ` (${p.score.percent}%)` : ''}` : ''}</td>
                      <td>{p ? clock(p.seconds) : ''}</td>
                      <td>{p ? (p.resumes || []).length || '' : ''}</td>
                      <td>{when(sub.received_at)}</td>
                      <td data-flags>{flags.length ? flags.join(' ') : ''}</td>
                      <td>{p && <button type="button" className="link" onClick={() => setOpen(open === sub.id ? null : sub.id)}>{open === sub.id ? 'Hide' : 'Details'}</button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
              {rows.filter((r) => r.sub.id === open && r.p).map(({ sub, p }) => (
                <section key={sub.id} className="detail" aria-label={`Details for ${p.student && p.student.name}`}>
                  <h2>{p.student && p.student.name}</h2>
                  <p className="fine">Code {p.badge} · receipt {sub.receipt} · started {when(p.started)} · finished {when(p.finished)} · {clock(p.activeSeconds)} with the tab open</p>
                  {p.sections && p.sections.length > 0 && <table className="results"><tbody>{p.sections.map((s) => <tr key={s.id}><td>{s.title}</td><td>{s.status != null ? s.status : `${s.earned} / ${s.possible}`}</td></tr>)}</tbody></table>}
                  <h3>Log</h3>
                  <ol className="log">{(p.events || []).map((e, i) => { const { t, type, ...rest } = e; return <li key={i}><span>{clock(t)}</span> <strong>{type}</strong> {Object.keys(rest).length ? JSON.stringify(rest) : ''}</li>; })}</ol>
                </section>
              ))}
            </>
          )}
        </div></div>
      </main>
      <Footer />
    </>
  );
}

/* This browser does not hold the key (a new computer, or cleared data): get it back from the locked copy. */
function Unlock({ kid, onKey, count }) {
  const [how, setHow] = useState('passphrase');
  const [secret, setSecret] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setProblem('');
    try {
      const k = await call('GET', '/api/key/');
      if (k.kid !== kid) throw new Error('This assignment was made with an earlier grading key, which this account no longer has.');
      let priv;
      try { priv = await unlock(how === 'passphrase' ? k.backup_passphrase : k.backup_recovery, how === 'passphrase' ? secret : tidyRecoveryCode(secret)); }
      catch { throw new Error(how === 'passphrase' ? 'That is not the grading passphrase.' : 'That is not the recovery code.'); }
      await remember(kid, priv);
      onKey(priv);
    } catch (err) { setProblem(err.message); setBusy(false); }
  };
  return (
    <form className="card-form" onSubmit={submit}>
      <h2>Unlock your results</h2>
      <p>{count} {count === 1 ? 'result is' : 'results are'} waiting, sealed. This browser does not have your grading key yet.</p>
      <Field label={how === 'passphrase' ? 'Grading passphrase' : 'Recovery code'}>
        <input type={how === 'passphrase' ? 'password' : 'text'} value={secret} onChange={(e) => setSecret(e.target.value)} autoComplete="off" required />
      </Field>
      <Problem>{problem}</Problem>
      <button className="btn btn-solid" disabled={busy}>{busy ? 'Unlocking…' : 'Unlock'}</button>
      <button type="button" className="link" onClick={() => { setHow(how === 'passphrase' ? 'code' : 'passphrase'); setSecret(''); setProblem(''); }}>{how === 'passphrase' ? 'Use the recovery code instead' : 'Use the passphrase instead'}</button>
    </form>
  );
}

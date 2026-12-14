import { useEffect, useRef, useState } from 'react';
import { Nav, Footer, useTitle } from '../Layout.jsx';
import { chapterByRef, chapterFile, isLive } from '../../data/catalog.js';
import { API } from './api.js';

/**
 * /a/<code>: what a student opens. It asks the API for the assignment, then plays the world in
 * the page with the assignment handed to the lesson kit, which seals the result to the teacher's
 * key and sends it when the student finishes. No sign-in, no account.
 *
 * The hand-over is window.WYZ_ASSIGNMENT on this page. The kit inside the frame reads it from
 * here and from nowhere else (kit/wyz-lesson.js, v2.1).
 */
export default function AssignmentPage({ code }) {
  const [a, setA] = useState(undefined);              // undefined: loading · null: no such code · the assignment
  const [problem, setProblem] = useState('');
  const [loaded, setLoaded] = useState(false);
  const frame = useRef(null);
  useTitle(a && a.title ? a.title : 'Assignment');

  useEffect(() => {
    fetch(`${API}/api/a/${encodeURIComponent(code)}/`)
      .then(async (r) => {
        if (r.status === 404) return setA(null);
        if (!r.ok) throw new Error();
        const got = await r.json();
        if (got.open) window.WYZ_ASSIGNMENT = { code: got.code, kid: got.kid, public_jwk: got.public_jwk, run: got.run, api: API };
        setA(got);
      })
      .catch(() => setProblem('Could not reach Wyzcon Worlds. Check your connection and reload the page.'));
  }, [code]);

  const chapter = a ? chapterByRef(a.world) : null;
  const hit = chapter && isLive(chapter) ? { world: chapter } : null;
  const fullscreen = () => { const el = frame.current; if (!el) return; if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen(); };

  let message = null;
  if (problem) message = problem;
  else if (a === undefined) message = 'Opening your assignment…';
  else if (a === null) message = 'There is no assignment with this code. Check the link your teacher gave you.';
  else if (!hit) message = 'This assignment points at a chapter that is no longer in the catalog. Tell your teacher.';
  else if (!a.open) message = 'This assignment is closed. Ask your teacher if you still need to turn it in.';

  return (
    <>
      <Nav />
      <main id="main">
        <div className="world-bar"><div className="wrap world-bar-row">
          <div>
            <p className="crumb">Assignment{a && a.class_label ? ` · ${a.class_label}` : ''}{a && a.due_at ? ` · due ${new Date(a.due_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}` : ''}</p>
            <h1>{a ? (a.title || (hit && hit.world.title) || 'Assignment') : 'Assignment'}</h1>
          </div>
          {!message && <div className="world-tools"><button type="button" className="btn btn-line" onClick={fullscreen}>Full screen</button></div>}
        </div></div>
        {message
          ? <div className="band"><div className="wrap"><p className="teach-wait" data-assignment-message>{message}</p></div></div>
          : (
            <>
              <div className="practice assigned"><div className="wrap">Assigned by your teacher. Type your name, do the work, and your result is sent to your teacher when you finish. Only your teacher can open it.</div></div>
              <div className={`world-frame${loaded ? ' is-loaded' : ''}`}>
                {!loaded && <div className="world-wait">Loading the world…</div>}
                <iframe ref={frame} src={chapterFile(hit.world)} title={a.title || hit.world.title} allow="fullscreen; clipboard-write" onLoad={() => setLoaded(true)} />
              </div>
            </>
          )}
      </main>
      <Footer />
    </>
  );
}

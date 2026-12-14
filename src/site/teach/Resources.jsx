import { useEffect, useRef, useState } from 'react';
import { Nav, Footer, useTitle } from '../Layout.jsx';
import NotFound from '../NotFound.jsx';
import { RESOURCE_KINDS, chapterBySlug, chapterHref, resourceUrl, resourcesHref, visibleChapters } from '../../data/catalog.js';
import { token } from './api.js';
import { Problem } from './Teach.jsx';

/**
 * /teach/resources/<chapter>: a chapter's teacher materials (lecture files, answer keys).
 *
 * The files are in R2 under teachers/<chapter>/ and are served only to a request that carries a
 * teacher's sign-in (worker/index.js), so this page fetches them itself instead of linking to
 * them. An HTML file is shown here in a sandboxed frame: it can run its own scripts (slides) but
 * cannot read this site's storage, where the sign-in is kept. Anything else is downloaded.
 */

async function fetchFile(chapter, r) {
  let res;
  try {
    res = await fetch(resourceUrl(chapter, r), { headers: { Authorization: `Bearer ${token.get() || ''}` } });
  } catch {
    throw new Error('Could not reach the site. Check your connection and try again.');
  }
  if (res.status === 401) { const e = new Error('signed-out'); e.signedOut = true; throw e; }
  if (res.status === 404) throw new Error('This file has not been uploaded yet.');
  if (!res.ok) throw new Error('Could not check your sign-in just now. Try again in a minute.');
  return res;
}

const isHtml = (r) => /\.html?$/i.test(r.file);

export default function Resources({ slug }) {
  const chapter = chapterBySlug(slug);
  const list = (chapter && chapter.resources) || [];
  const known = chapter && visibleChapters().includes(chapter) && list.length > 0;
  useTitle(known ? `Teacher materials: ${chapter.title}` : 'Not found');
  const [signedIn, setSignedIn] = useState(Boolean(token.get()));
  const [open, setOpen] = useState(null);          // { file, html }
  const [busy, setBusy] = useState('');
  const [problem, setProblem] = useState('');
  const view = useRef(null);

  const fail = (e) => { if (e.signedOut) { token.clear(); setSignedIn(false); } else setProblem(e.message); };
  const show = async (r) => {
    setBusy(r.file); setProblem('');
    try { const res = await fetchFile(chapter, r); setOpen({ file: r.file, title: r.title, html: await res.text() }); } catch (e) { fail(e); }
    setBusy('');
  };
  const download = async (r) => {
    setBusy(r.file); setProblem('');
    try {
      const blob = await (await fetchFile(chapter, r)).blob();
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = `${chapter.slug}-${r.file}`; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (e) { fail(e); }
    setBusy('');
  };

  // ?file= opens that file straight away.
  useEffect(() => {
    if (!known || !signedIn) return;
    const asked = new URLSearchParams(window.location.search).get('file');
    const r = list.find((x) => x.file === asked);
    if (r && isHtml(r)) show(r);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  if (!known) return <NotFound what="page" />;

  return (
    <>
      <Nav here="teach" />
      <main id="main">
        <div className="page-head"><div className="wrap">
          <p className="crumb"><a href="/teach">For teachers</a> / <a href={chapterHref(chapter)}>{chapter.title}</a></p>
          <h1>Teacher materials</h1>
          <p>{chapter.title}. For teachers only: please don't post these where students can find them.</p>
        </div></div>
        <div className="band band-tight"><div className="wrap">
          {!signedIn ? (
            <div className="card-form">
              <h2>Sign in first</h2>
              <p>These materials come with a teacher account.</p>
              <a className="btn btn-solid" href={`/teach?next=${encodeURIComponent(resourcesHref(chapter))}`}>Sign in or create a teacher account</a>
            </div>
          ) : (
            <>
              <Problem>{problem}</Problem>
              <ul className="res-list">
                {list.map((r) => (
                  <li className={`res-row${open && open.file === r.file ? ' is-open' : ''}`} key={r.file}>
                    <span>
                      <span className="materials-kind">{RESOURCE_KINDS[r.kind] || RESOURCE_KINDS.other}</span>
                      <strong>{r.title}</strong>
                    </span>
                    <span className="res-tools">
                      {isHtml(r) && <button type="button" className="btn btn-solid" onClick={() => show(r)} disabled={busy === r.file}>{busy === r.file ? 'Opening…' : 'Open here'}</button>}
                      <button type="button" className="btn btn-line" onClick={() => download(r)} disabled={busy === r.file}>Download</button>
                    </span>
                  </li>
                ))}
              </ul>
              {open && (
                <div className="res-view" ref={view}>
                  <div className="res-view-bar">
                    <strong>{open.title}</strong>
                    <span className="res-tools">
                      <button type="button" className="btn btn-line" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : view.current && view.current.requestFullscreen && view.current.requestFullscreen())}>Fullscreen</button>
                      <button type="button" className="btn btn-line" onClick={() => setOpen(null)}>Close</button>
                    </span>
                  </div>
                  {/* No allow-same-origin: the file gets its own empty origin and cannot touch this site's storage. */}
                  <iframe title={open.title} sandbox="allow-scripts allow-modals allow-popups" allow="fullscreen" srcDoc={open.html} />
                </div>
              )}
            </>
          )}
        </div></div>
      </main>
      <Footer />
    </>
  );
}

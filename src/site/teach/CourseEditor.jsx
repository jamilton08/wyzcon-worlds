import { useEffect, useMemo, useRef, useState } from 'react';
import { Nav, Footer, useTitle } from '../Layout.jsx';
import Syllabus from '../Syllabus.jsx';
import {
  KINDS, SUBJECTS, chapterBySlug, chapterHref, courseBySlug, draftsShown, isLive,
  liveChapters, normalizeCourse,
} from '../../data/catalog.js';
import { call, token } from './api.js';
import { Field, Problem } from './Teach.jsx';
import { SignInFirst } from './MyCourses.jsx';

/**
 * /teach/courses/<id> and /teach/courses/new: a teacher builds their own course.
 *
 * The course is edited here as one document and saved whole (PUT), so there is one Save
 * button and nothing is half-saved. "new" is not stored until the first Save. ?from=<course>
 * starts from a copy of a catalog course.
 */

const FIELDS = ['title', 'subject', 'level', 'summary', 'based_on', 'overview', 'outcomes', 'prerequisites', 'story', 'policies', 'pacing'];
const blankJourney = (n) => ({ id: `journey-${n}`, title: `Journey ${n}`, goal: '', story: '', chapters: [] });

/** The editor's document, from a saved course (API) or a catalog course file. */
function toDoc(src, fromCatalog = false) {
  const doc = {};
  for (const f of FIELDS) doc[f] = '';
  for (const f of FIELDS) if (typeof src[f] === 'string') doc[f] = src[f];
  if (Array.isArray(src.overview)) doc.overview = src.overview.join('\n\n');
  if (Array.isArray(src.outcomes)) doc.outcomes = src.outcomes.join('\n');
  if (fromCatalog) doc.based_on = src.slug;
  doc.journeys = (src.journeys || []).map((j, i) => ({
    id: j.id || `journey-${i + 1}`,
    title: j.title || '', goal: j.goal || '', story: j.story || '',
    chapters: (j.chapters || []).map((it) => (typeof it === 'string' ? { chapter: it, beat: '' } : { chapter: it.chapter, beat: it.beat || '' })),
  }));
  return doc;
}

function startingDoc() {
  const from = courseBySlug(new URLSearchParams(window.location.search).get('from'));
  if (from && (from.status === 'live' || draftsShown())) return toDoc(from, true);
  return { ...toDoc({}), journeys: [blankJourney(1)] };
}

const move = (list, i, by) => {
  const j = i + by;
  if (j < 0 || j >= list.length) return list;
  const out = list.slice();
  [out[i], out[j]] = [out[j], out[i]];
  return out;
};

export default function CourseEditor({ id: startId }) {
  const [id, setId] = useState(startId);
  const [doc, setDoc] = useState(startId === 'new' ? startingDoc : null);
  const [saved, setSaved] = useState(startId === 'new' ? null : undefined);    // the last saved JSON
  const [state, setState] = useState(token.get() ? 'ok' : 'signed-out');      // ok · signed-out · missing
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [view, setView] = useState(false);
  const [sure, setSure] = useState(false);
  useTitle(doc && doc.title ? doc.title : 'Course');

  useEffect(() => {
    if (startId === 'new' || !token.get()) return;
    call('GET', `/api/courses/${startId}/`).then((c) => { const d = toDoc(c); setDoc(d); setSaved(JSON.stringify(d)); })
      .catch((e) => {
        if (e.status === 401) setState('signed-out');
        else if (e.status === 404) setState('missing');
        else setProblem(e.message);
      });
  }, [startId]);

  const dirty = doc && JSON.stringify(doc) !== saved;
  const leaving = useRef(false);
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { if (leaving.current) return; e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = (k) => (e) => setDoc({ ...doc, [k]: e.target.value });
  const setJourneys = (fn) => setDoc((d) => ({ ...d, journeys: fn(d.journeys) }));
  const setJourney = (i, patch) => setJourneys((js) => js.map((j, n) => (n === i ? { ...j, ...(typeof patch === 'function' ? patch(j) : patch) } : j)));

  const save = async () => {
    setBusy(true); setProblem('');
    try {
      const out = id === 'new' ? await call('POST', '/api/courses/', doc) : await call('PUT', `/api/courses/${id}/`, doc);
      const d = toDoc(out);
      setDoc(d); setSaved(JSON.stringify(d));
      if (id === 'new') { setId(String(out.id)); window.history.replaceState(null, '', `/teach/courses/${out.id}`); }
    } catch (e) {
      if (e.status === 401) setState('signed-out'); else setProblem(e.message);
    }
    setBusy(false);
  };
  const remove = async () => {
    setBusy(true); setProblem('');
    try { await call('DELETE', `/api/courses/${id}/`); leaving.current = true; window.location.assign('/teach/courses'); } catch (e) { setProblem(e.message); setBusy(false); }
  };

  const preview = useMemo(() => (doc ? normalizeCourse({ ...doc, status: 'mine' }) : null), [doc]);
  const from = doc && doc.based_on ? courseBySlug(doc.based_on) : null;

  let body;
  if (state === 'signed-out') body = <SignInFirst />;
  else if (state === 'missing') body = <div className="card-form"><h2>Not found</h2><p>This course is not one of yours, or it was deleted.</p><a className="btn btn-solid" href="/teach/courses">Your courses</a></div>;
  else if (!doc) body = <><p className="teach-wait">Loading the course…</p><Problem>{problem}</Problem></>;
  else {
    body = (
      <div className="editor">
        <div className="editor-bar">
          <button type="button" className="btn btn-solid" onClick={save} disabled={busy || !dirty}>{busy ? 'Saving…' : id === 'new' ? 'Save the course' : 'Save'}</button>
          <span className="saved" role="status">{id === 'new' ? 'Not saved yet.' : dirty ? 'Unsaved changes.' : 'All changes saved.'}</span>
          <span className="push">
            <button type="button" className="btn btn-line" onClick={() => setView(!view)}>{view ? 'Back to editing' : 'See the syllabus'}</button>
            {view && <button type="button" className="btn btn-line" onClick={() => window.print()}>Print</button>}
          </span>
        </div>
        <Problem>{problem}</Problem>

        {view ? (
          <div className="editor-panel">
            <div className="view-head"><h2>{doc.title || 'Untitled course'}</h2></div>
            {doc.summary && <p className="lede">{doc.summary}</p>}
            <Syllabus course={preview} linkCourse={false} />
          </div>
        ) : (
          <>
            <section className="editor-panel" aria-labelledby="ed-course">
              <h2 id="ed-course">The course</h2>
              {from && <p className="fine">Started from the catalog course <a href={`/courses/${from.slug}`}>{from.title}</a>. Changes here stay in your copy.</p>}
              <div className="editor-grid">
                <Field label="Title"><input value={doc.title} onChange={set('title')} maxLength={120} required /></Field>
                <Field label="Subject">
                  <select value={doc.subject} onChange={set('subject')}>
                    <option value="">No subject</option>
                    {SUBJECTS.map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}
                  </select>
                </Field>
                <Field label="Who it's for" hint="For example: Grades 10 to 12, period 3."><input value={doc.level} onChange={set('level')} maxLength={120} /></Field>
                <Field label="One-line summary"><input value={doc.summary} onChange={set('summary')} maxLength={300} /></Field>
              </div>
            </section>

            <section className="editor-panel" aria-labelledby="ed-syllabus">
              <h2 id="ed-syllabus">The syllabus</h2>
              <Field label="About this course" hint="Leave a blank line to start a new paragraph."><textarea value={doc.overview} onChange={set('overview')} maxLength={6000} rows={5} /></Field>
              <Field label="By the end, students can" hint="One per line."><textarea value={doc.outcomes} onChange={set('outcomes')} maxLength={3000} rows={5} /></Field>
              <div className="editor-grid">
                <Field label="Before this course"><input value={doc.prerequisites} onChange={set('prerequisites')} maxLength={300} /></Field>
                <Field label="The story" hint="The story across the whole course, in a sentence or two."><textarea value={doc.story} onChange={set('story')} maxLength={2000} rows={3} /></Field>
              </div>
              <Field label="Grading and class policies"><textarea value={doc.policies} onChange={set('policies')} maxLength={4000} rows={4} /></Field>
              <Field label="Pacing" hint="For example: one journey every three weeks."><textarea value={doc.pacing} onChange={set('pacing')} maxLength={3000} rows={3} /></Field>
            </section>

            <section className="editor-panel" aria-labelledby="ed-journeys">
              <h2 id="ed-journeys">Journeys</h2>
              <p className="fine">A journey is one story arc, usually one unit. Add chapters from the catalog, put them in order, and add a line of story to each if you like.</p>
              {doc.journeys.map((j, i) => (
                <JourneyEditor key={j.id + i} j={j} i={i} count={doc.journeys.length}
                  change={(patch) => setJourney(i, patch)}
                  shift={(by) => setJourneys((js) => move(js, i, by))}
                  drop={() => setJourneys((js) => js.filter((_, n) => n !== i))} />
              ))}
              <p><button type="button" className="btn btn-line" disabled={doc.journeys.length >= 30}
                onClick={() => setJourneys((js) => [...js, blankJourney(js.length + 1)])}>Add a journey</button></p>
            </section>

            {id !== 'new' && (
              <section className="editor-panel" aria-labelledby="ed-delete">
                <h2 id="ed-delete">Delete this course</h2>
                <p className="fine">This deletes your course only. Assignments you made from it, and their results, stay.</p>
                <p>
                  {sure
                    ? <><button type="button" className="link danger" onClick={remove} disabled={busy}>Yes, delete {doc.title || 'this course'}</button><button type="button" className="link" onClick={() => setSure(false)}>Keep it</button></>
                    : <button type="button" className="link" onClick={() => setSure(true)}>Delete the course</button>}
                </p>
              </section>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <>
      <Nav here="teach" />
      <main id="main">
        <div className="page-head"><div className="wrap">
          <p className="crumb"><a href="/teach">For teachers</a> / <a href="/teach/courses">Your courses</a></p>
          <h1>{doc && doc.title ? doc.title : id === 'new' ? 'New course' : 'Course'}</h1>
        </div></div>
        <div className="band band-tight"><div className="wrap">{body}</div></div>
      </main>
      <Footer />
    </>
  );
}

function JourneyEditor({ j, i, count, change, shift, drop }) {
  const [picking, setPicking] = useState(false);
  const [sure, setSure] = useState(false);
  const setText = (k) => (e) => change({ [k]: e.target.value });
  const setChapters = (fn) => change((cur) => ({ chapters: fn(cur.chapters) }));
  const name = j.title || `journey ${i + 1}`;
  return (
    <div className="ed-journey">
      <div className="ed-journey-head">
        <div className="ed-journey-top">
          <span className="journey-num">Journey {i + 1}</span>
          <span className="ed-tools">
            <button type="button" className="icon-btn" onClick={() => shift(-1)} disabled={i === 0} aria-label={`Move ${name} up`}>Up</button>
            <button type="button" className="icon-btn" onClick={() => shift(1)} disabled={i === count - 1} aria-label={`Move ${name} down`}>Down</button>
            {sure
              ? <><button type="button" className="icon-btn danger" onClick={drop}>Remove it</button><button type="button" className="icon-btn" onClick={() => setSure(false)}>Keep</button></>
              : <button type="button" className="icon-btn danger" onClick={() => (j.chapters.length ? setSure(true) : drop())} aria-label={`Remove ${name}`}>Remove</button>}
          </span>
        </div>
        <Field label="Journey title"><input value={j.title} onChange={setText('title')} maxLength={120} /></Field>
        <div className="editor-grid">
          <Field label="Story" hint="What happens across this journey."><textarea value={j.story} onChange={setText('story')} maxLength={1500} rows={2} /></Field>
          <Field label="Goal" hint="What students can do when it ends."><textarea value={j.goal} onChange={setText('goal')} maxLength={300} rows={2} /></Field>
        </div>
      </div>
      {j.chapters.length === 0 && <p className="ed-empty">No chapters yet.</p>}
      <ol className="ed-chapters">
        {j.chapters.map((it, n) => {
          const ch = chapterBySlug(it.chapter);
          const title = ch ? ch.title : 'A chapter that is no longer in the catalog';
          return (
            <li className="ed-chapter" key={it.chapter + n}>
              <span className={`chapter-num${ch && !isLive(ch) ? ' is-planned' : ''}`} aria-hidden="true">{n + 1}</span>
              <div>
                <p className="chapter-name">{ch ? <a href={chapterHref(ch)} target="_blank" rel="noreferrer">{title}</a> : title}</p>
                <p className="chapter-meta">
                  {ch && KINDS[ch.kind] && <span className={`kind kind-${ch.kind}`}>{KINDS[ch.kind].label}</span>}
                  {ch && (isLive(ch) ? <span className="mins">{ch.minutes} min</span> : <span className="tag tag-coming">Coming</span>)}
                </p>
                <input value={it.beat} maxLength={300} placeholder="Story note for this chapter (optional)" aria-label={`Story note for ${title}`}
                  onChange={(e) => setChapters((cs) => cs.map((c, k) => (k === n ? { ...c, beat: e.target.value } : c)))} />
              </div>
              <span className="ed-tools">
                {ch && ch.resources && ch.resources.length > 0 && <a className="icon-btn" href={`/teach/resources/${ch.slug}`} target="_blank" rel="noreferrer" aria-label={`Teacher materials for ${title}`}>Materials</a>}
                {ch && isLive(ch) && <a className="icon-btn" href={`/teach?assign=${ch.slug}`} aria-label={`Assign ${title}`}>Assign</a>}
                <button type="button" className="icon-btn" onClick={() => setChapters((cs) => move(cs, n, -1))} disabled={n === 0} aria-label={`Move ${title} up`}>Up</button>
                <button type="button" className="icon-btn" onClick={() => setChapters((cs) => move(cs, n, 1))} disabled={n === j.chapters.length - 1} aria-label={`Move ${title} down`}>Down</button>
                <button type="button" className="icon-btn danger" onClick={() => setChapters((cs) => cs.filter((_, k) => k !== n))} aria-label={`Remove ${title}`}>Remove</button>
              </span>
            </li>
          );
        })}
      </ol>
      {picking
        ? <Picker inJourney={new Set(j.chapters.map((c) => c.chapter))} full={j.chapters.length >= 40} onAdd={(slug) => setChapters((cs) => [...cs, { chapter: slug, beat: '' }])} onClose={() => setPicking(false)} />
        : <p className="ed-add"><button type="button" className="btn btn-line" onClick={() => setPicking(true)}>Add chapters</button></p>}
    </div>
  );
}

/** Built chapters from the catalog, searchable, each with an Add button. */
function Picker({ inJourney, full, onAdd, onClose }) {
  const [q, setQ] = useState('');
  const [subject, setSubject] = useState('all');
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = liveChapters().filter((c) => (subject === 'all' || c.subject === subject)
    && words.every((w) => `${c.title} ${c.summary} ${(c.skills || []).join(' ')}`.toLowerCase().includes(w)));
  return (
    <div className="picker" role="group" aria-label="Add chapters">
      <div className="picker-row">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chapters: DHCP, SQL, hashes" aria-label="Search chapters" autoFocus />
        <select value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Subject">
          <option value="all">All subjects</option>
          {SUBJECTS.map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}
        </select>
      </div>
      {full && <p className="warn">This journey has 40 chapters, the most it can hold.</p>}
      <ul className="picker-list">
        {list.length === 0 && <li><span className="fine">No built chapter matches.</span></li>}
        {list.map((c) => (
          <li key={c.slug}>
            <span><strong>{c.title}</strong><span className="fine">{KINDS[c.kind].label}, {c.minutes} min. {c.summary}</span></span>
            {inJourney.has(c.slug)
              ? <span className="fine">Added</span>
              : <button type="button" className="icon-btn" disabled={full} onClick={() => onAdd(c.slug)} aria-label={`Add ${c.title}`}>Add</button>}
          </li>
        ))}
      </ul>
      <p><button type="button" className="link" style={{ marginLeft: 0 }} onClick={onClose}>Done adding</button></p>
    </div>
  );
}

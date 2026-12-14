import { useMemo, useState } from 'react';
import { Nav, Footer, useTitle } from './Layout.jsx';
import { ChapterCard, FloatStage, Row, chapterScreen, courseShots } from './Cards.jsx';
import {
  FEATURED, KINDS, SPOTLIGHT, SUBJECTS, chapterBySlug, chapterHref, courseBySlug, courseHref, courseSequence,
  courseStats, hours, isLive, normalizeCourse, subjectBySlug, visibleChapters, visibleCourses,
} from '../data/catalog.js';

/** Filters live in the address (?subject=&kind=&built=&q=) so a filtered list can be shared. */
function readFilters() {
  const q = new URLSearchParams(window.location.search);
  const subject = SUBJECTS.some((s) => s.slug === q.get('subject')) ? q.get('subject') : 'all';
  const kind = KINDS[q.get('kind')] ? q.get('kind') : 'all';
  const built = ['yes', 'no'].includes(q.get('built')) ? q.get('built') : 'all';
  return { subject, kind, built, q: (q.get('q') || '').slice(0, 60) };
}
function writeFilters(f) {
  const q = new URLSearchParams();
  if (f.subject !== 'all') q.set('subject', f.subject);
  if (f.kind !== 'all') q.set('kind', f.kind);
  if (f.built !== 'all') q.set('built', f.built);
  if (f.q.trim()) q.set('q', f.q.trim());
  const s = q.toString();
  window.history.replaceState(null, '', s ? `/chapters?${s}` : '/chapters');
}

function Chips({ label, value, options, onPick }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map(([id, text]) => (
        <button key={id} type="button" className="chip" aria-pressed={value === id} onClick={() => onPick(id)}>{text}</button>
      ))}
    </div>
  );
}

const CLEAR = { subject: 'all', kind: 'all', built: 'all', q: '' };

/**
 * The billboard at the top of a catalog page: the spotlight chapter (or, with focus="course", its
 * course), with the course's screens floating beside it.
 */
export function Spotlight({ heading, intro, focus = 'chapter' }) {
  const chapter = chapterBySlug(SPOTLIGHT.chapter);
  const raw = courseBySlug(SPOTLIGHT.course);
  const course = raw && visibleCourses().includes(raw) ? normalizeCourse(raw) : null;
  const playable = Boolean(chapter && isLive(chapter));
  const others = course ? courseShots(course, 4).filter((c) => !chapter || c.slug !== chapter.slug).slice(0, 2) : [];
  const chs = playable ? [...others, chapter] : others;   // the last one floats in front
  const first = course && courseSequence(course).find((x) => x.chapter && isLive(x.chapter));
  let spot = null;
  if (focus === 'course' && course) {
    spot = (
      <div className="spot">
        <p className="spot-label">{SPOTLIGHT.label}{chapter ? `: ${chapter.title}` : ''}</p>
        <h2>{course.title}</h2>
        <p>{course.summary}</p>
        <p className="spot-actions">
          {first && <a className="btn btn-bright" href={chapterHref(first.chapter, course)}>Start chapter 1</a>}
          <a className="btn btn-line" href={courseHref(course)}>See the syllabus</a>
        </p>
      </div>
    );
  } else if (playable) {
    spot = (
      <div className="spot">
        <p className="spot-label">{SPOTLIGHT.label}{course ? ` in ${course.title}` : ''}</p>
        <h2>{chapter.title}</h2>
        <p>{chapter.summary}</p>
        <p className="spot-actions">
          <a className="btn btn-bright" href={chapterHref(chapter, course)}>Play it now</a>
          {course && <a className="btn btn-line" href={courseHref(course)}>See the course</a>}
        </p>
      </div>
    );
  }
  return (
    <section className="billboard">
      <div className="wrap billboard-grid">
        <div>{heading}{intro}{spot}</div>
        {chs.length > 0 && <FloatStage shots={chs.map(chapterScreen)} eager label={`Screens from ${chs.map((c) => c.title).join(', ')}.`} />}
      </div>
    </section>
  );
}

/** /chapters: every chapter in rows by category, Netflix style. A search shows one grid of results. */
export default function Chapters() {
  useTitle('Chapters');
  const [f, setF] = useState(readFilters);
  const set = (patch) => setF((old) => { const next = { ...old, ...patch }; writeFilters(next); return next; });
  const all = visibleChapters();
  const live = all.filter(isLive);
  const anyPlanned = all.length > live.length;
  const searching = f.q.trim() !== '';
  const filtered = f.subject !== 'all' || f.kind !== 'all' || f.built !== 'all' || searching;

  const { rows, results } = useMemo(() => {
    const fits = (c) => (f.subject === 'all' || c.subject === f.subject)
      && (f.kind === 'all' || c.kind === f.kind)
      && !(f.built === 'yes' && !isLive(c)) && !(f.built === 'no' && isLive(c));
    const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
    const found = (c) => words.every((x) => `${c.title} ${c.summary} ${c.about || ''} ${(c.skills || []).join(' ')} ${(c.standards || []).join(' ')}`.toLowerCase().includes(x));
    const visible = new Set(all.map((c) => c.slug));
    const courses = visibleCourses().map(normalizeCourse).filter((c) => f.subject === 'all' || c.subject === f.subject);
    const list = [
      { id: 'start-here', title: 'Start here', sub: 'The four doors in the town on the home page.',
        cards: FEATURED.map(chapterBySlug).filter((c) => c && visible.has(c.slug) && fits(c)).map((c) => ({ chapter: c })) },
      ...courses.map((course) => {
        const s = courseStats(course), subject = subjectBySlug(course.subject);
        const seen = new Set();
        return {
          id: `course-${course.slug}`, title: course.title, numbered: true,
          sub: `${subject ? `${subject.title}. ` : ''}${s.chapters} ${s.chapters === 1 ? 'chapter' : 'chapters'}${s.minutes ? `, about ${hours(s.minutes)}` : ''}, in order.`,
          more: <a className="row-more" href={courseHref(course)}>See the syllabus</a>,
          cards: courseSequence(course).map((x, i) => ({ ...x, number: i + 1 }))
            .filter((x) => x.chapter && visible.has(x.slug) && fits(x.chapter) && !seen.has(x.slug) && seen.add(x.slug))
            .map((x) => ({ chapter: x.chapter, number: x.number, beat: x.beat, course })),
        };
      }),
      { id: 'walkable-worlds', title: 'Walkable worlds', sub: KINDS.walk.blurb, cards: live.filter((c) => c.kind === 'walk' && fits(c)).map((c) => ({ chapter: c })) },
      { id: 'labs', title: 'Labs', sub: KINDS.lab.blurb, cards: live.filter((c) => c.kind === 'lab' && fits(c)).map((c) => ({ chapter: c })) },
      { id: 'coming-soon', title: 'Coming soon', sub: 'Chapters being written. Each card says what it will be.', cards: all.filter((c) => !isLive(c) && fits(c)).map((c) => ({ chapter: c })) },
    ];
    return { rows: list.filter((r) => r.cards.length), results: words.length ? all.filter((c) => fits(c) && found(c)) : [] };
  }, [f, all]);

  return (
    <div className="site site-dark">
      <Nav here="chapters" />
      <main id="main">
        <Spotlight
          heading={<h1>Chapters</h1>}
          intro={<p className="billboard-intro">{live.length} chapters to play now, about {hours(live.reduce((n, c) => n + c.minutes, 0))} of class time. All of them are open in practice mode, and each one sits in a <a href="/courses">course</a>.</p>}
        />

        <div className="theater">
          <div className="wrap">
            <div className="filters">
              <Chips label="Subject" value={f.subject} onPick={(subject) => set({ subject })}
                options={[['all', 'All subjects'], ...SUBJECTS.map((s) => [s.slug, s.title])]} />
              <Chips label="Kind of chapter" value={f.kind} onPick={(kind) => set({ kind })}
                options={[['all', 'Both kinds'], ...Object.entries(KINDS).map(([id, k]) => [id, `${k.label}s`])]} />
              {anyPlanned && (
                <Chips label="Built or coming" value={f.built} onPick={(built) => set({ built })}
                  options={[['all', 'Built and coming'], ['yes', 'Built'], ['no', 'Coming']]} />
              )}
              <label className="search">
                <span>Search</span>
                <input type="search" value={f.q} onChange={(e) => set({ q: e.target.value })} placeholder="DHCP, SQL, hashes" maxLength={60} />
              </label>
            </div>
            {filtered && !searching && (
              <p className="count" role="status">Filtered. <button type="button" className="link" onClick={() => set(CLEAR)}>Show every chapter</button></p>
            )}
          </div>

          {searching ? (
            <div className="wrap">
              <div className="results-head">
                <h2 className="row-title">Results for “{f.q.trim()}”</h2>
                <p className="count" role="status">{results.length} {results.length === 1 ? 'chapter' : 'chapters'}. <button type="button" className="link" onClick={() => set(CLEAR)}>Clear the search</button></p>
              </div>
              {results.length
                ? <div className="cards-grid">{results.map((c) => <ChapterCard key={c.slug} chapter={c} />)}</div>
                : <div className="empty"><p>No chapter matches that yet.</p><button type="button" className="btn btn-bright" onClick={() => set(CLEAR)}>Show every chapter</button></div>}
            </div>
          ) : rows.length === 0 ? (
            <div className="wrap empty">
              <p>No chapter matches those filters yet.</p>
              <button type="button" className="btn btn-bright" onClick={() => set(CLEAR)}>Show every chapter</button>
            </div>
          ) : rows.map((r) => (
            <Row key={r.id} id={r.id} title={r.title} sub={r.sub} more={r.more} numbered={r.numbered}>
              {r.cards.map((x) => <ChapterCard key={x.chapter.slug} chapter={x.chapter} number={x.number ?? null} beat={x.beat || ''} course={x.course || null} />)}
            </Row>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}

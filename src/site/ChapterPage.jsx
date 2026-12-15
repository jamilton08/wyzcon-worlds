import { useRef, useState } from 'react';
import { Nav, Footer, useTitle } from './Layout.jsx';
import NotFound from './NotFound.jsx';
import { ChapterCard, Row } from './Cards.jsx';
import {
  KINDS, RESOURCE_KINDS, chapterBySlug, chapterFile, chapterHref, courseHref, courseSequence, isDraft, isPlayable,
  placements, resourcesHref, subjectBySlug, visibleChapters,
} from '../data/catalog.js';
import { token } from './teach/api.js';

/**
 * /chapters/<chapter>: one chapter, played inside the page. The chapter itself is a
 * self-contained HTML file (public/world-files/...), shown in an iframe so its styles and
 * keys stay its own.
 *
 * A chapter can sit in several courses. ?course=<slug> says which one the student came from,
 * so the crumbs and the Previous / Next buttons follow that course. Without it, the first
 * course that lists the chapter is used.
 */
export default function ChapterPage({ slug }) {
  const chapter = chapterBySlug(slug);
  const visible = chapter && visibleChapters().includes(chapter);
  useTitle(visible ? chapter.title : 'Not found');
  const frame = useRef(null);
  const [loaded, setLoaded] = useState(false);
  if (!visible) return <NotFound what="chapter" />;

  const live = isPlayable(chapter);
  const kind = KINDS[chapter.kind];
  const subject = subjectBySlug(chapter.subject);
  const where = placements(slug);
  const wanted = new URLSearchParams(window.location.search).get('course');
  const here = where.find((p) => p.course.slug === wanted) || where[0] || null;

  let prev = null, next = null, journeyMates = [];
  if (here) {
    const seq = courseSequence(here.course);
    const i = seq.findIndex((x) => x.journey.id === here.journey.id && x.index === here.index);
    prev = seq.slice(0, i).reverse().find((x) => x.chapter) || null;
    next = seq.slice(i + 1).find((x) => x.chapter) || null;
    journeyMates = here.journey.items.map((x, n) => ({ ...x, number: n + 1 })).filter((x) => x.chapter && x.slug !== slug);
  }

  const fullscreen = () => {
    const el = frame.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen();
  };

  return (
    <div className="site">
      <Nav here={here ? 'courses' : 'chapters'} />
      <main id="main">
        <div className="world-bar">
          <div className="wrap world-bar-row">
            <div>
              <p className="crumb">
                {here
                  ? <><a href="/courses">Courses</a> / <a href={courseHref(here.course)}>{here.course.title}</a> / <a href={`${courseHref(here.course)}#${here.journey.id}`}>{here.journey.title}</a></>
                  : <><a href="/chapters">Chapters</a>{subject && <> / <a href={`/chapters?subject=${subject.slug}`}>{subject.title}</a></>}</>}
              </p>
              <h1>{chapter.title}</h1>
            </div>
            <div className="world-tools">
              {prev && <a className="btn btn-line" href={chapterHref(prev.chapter, here.course)}>Previous</a>}
              {next && <a className="btn btn-line" href={chapterHref(next.chapter, here.course)}>Next</a>}
              {live && <button type="button" className="btn btn-line" onClick={fullscreen}>Fullscreen</button>}
              {live && <a className="btn btn-bright" href={chapterFile(chapter)} target="_blank" rel="noreferrer">Open in a new tab</a>}
            </div>
          </div>
        </div>

        {live ? (
          <>
            {isDraft(chapter) && <p className="drafts-note"><span className="wrap">This world is a draft. Students don't see it until its status is live.</span></p>}
            <p className="practice"><span className="wrap">Practice mode: you get a score at the end. Your name and your work stay in this browser.</span></p>
            <div className={`world-frame${loaded ? ' is-loaded' : ''}`}>
              {!loaded && <p className="world-wait" role="status">Loading the world</p>}
              <iframe ref={frame} src={chapterFile(chapter)} title={chapter.title} allow="fullscreen; clipboard-write" onLoad={() => setLoaded(true)} />
            </div>
          </>
        ) : (
          <div className="planned-note"><div className="wrap">
            <span className="tag tag-coming">Coming</span>
            <p>This chapter is on the map but not built yet. {chapter.summary}</p>
          </div></div>
        )}

        <section className="band band-about">
          <div className="wrap about">
            <div className="about-text">
              {here && here.beat && <p className="chapter-beat-lg">{here.beat}</p>}
              <h2>{live ? 'What happens in this chapter' : 'What this chapter will cover'}</h2>
              <p>{chapter.about || chapter.summary}</p>
              {where.length > 0 && (
                <>
                  <h3 className="in-courses">In {where.length === 1 ? 'this course' : 'these courses'}</h3>
                  <ul className="in-course-list">
                    {where.map((p) => (
                      <li key={p.course.slug + p.journey.id + p.index}>
                        <a href={chapterHref(chapter, p.course)}>{p.course.title}</a>: {p.journey.title}, chapter {p.index + 1} of {p.of}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            <aside className="about-side">
              <dl className="specs">
                {kind && <div><dt>Kind</dt><dd>{kind.label}</dd></div>}
                {live && chapter.minutes > 0 && <div><dt>Time</dt><dd>About {chapter.minutes} minutes</dd></div>}
                {subject && <div><dt>Subject</dt><dd>{subject.title}</dd></div>}
                {chapter.standards && chapter.standards.length > 0 && <div><dt>Standards</dt><dd>{chapter.standards.join(', ')}</dd></div>}
              </dl>
              {chapter.skills && chapter.skills.length > 0 && (
                <>
                  <h3>Students practice</h3>
                  <ul className="skills">{chapter.skills.map((s) => <li key={s}>{s}</li>)}</ul>
                </>
              )}
              {chapter.resources && chapter.resources.length > 0 && <TeacherMaterials chapter={chapter} />}
            </aside>
          </div>
        </section>

        {journeyMates.length > 0 && (
          <div className="theater">
            <Row id="more-in-journey" title={`More in ${here.journey.title}`} numbered
              more={<a className="row-more" href={courseHref(here.course)}>See the syllabus</a>}>
              {journeyMates.map((x) => <ChapterCard key={x.slug} chapter={x.chapter} number={x.number} course={here.course} beat={x.beat} />)}
            </Row>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

/**
 * What a teacher gets with this chapter. Everyone sees the list; only a signed-in teacher gets
 * links, and the files themselves are checked again when they are fetched.
 */
function TeacherMaterials({ chapter }) {
  const signedIn = Boolean(token.get());
  return (
    <div className="materials">
      <h3>For teachers</h3>
      <ul className="materials-list">
        {chapter.resources.map((r) => (
          <li key={r.file}>
            <span className="materials-kind">{RESOURCE_KINDS[r.kind] || RESOURCE_KINDS.other}</span>
            {signedIn ? <a href={resourcesHref(chapter, r)}>{r.title}</a> : <span>{r.title}</span>}
          </li>
        ))}
      </ul>
      {signedIn
        ? <a className="btn btn-solid" href={resourcesHref(chapter)}>Open the teacher materials</a>
        : (
          <>
            <p className="fine">These come with a teacher account. Students can't open them.</p>
            <a className="btn btn-solid" href={`/teach?next=${encodeURIComponent(resourcesHref(chapter))}`}>Sign in or create a teacher account</a>
          </>
        )}
    </div>
  );
}

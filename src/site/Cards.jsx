import { useEffect, useRef, useState } from 'react';
import { KINDS, chapterHref, chapterShot, courseHref, courseSequence, courseStats, hours, isDraft, isLive, subjectBySlug } from '../data/catalog.js';

/*
  The catalog's 3D parts:
    ChapterCard   a chapter's picture that pops out of its row and leans toward the pointer
    CourseCard    a course poster: its chapters' screens fanned in 3D, spreading on hover
    Row           a category that scrolls sideways, with arrows on the sides
    Screen        a screenshot in a browser frame
    FloatStage    screens floating at angles in 3D space, drifting (the cruzstats hero idea)
  Motion only runs where the visitor allows it, and the lean only with a mouse.
*/

const canLean = () => typeof window !== 'undefined' && window.matchMedia
  && window.matchMedia('(hover: hover) and (pointer: fine)').matches
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Leans an element toward the pointer: sets --rx and --ry (degrees) and --gx, --gy (where the shine sits). */
export function useLean(max = 7) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !canLean()) return undefined;
    let raf = 0;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--ry', `${((x - 0.5) * 2 * max).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${((0.5 - y) * 2 * max).toFixed(2)}deg`);
        el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
        el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
      });
    };
    const leave = () => { cancelAnimationFrame(raf); ['--rx', '--ry', '--gx', '--gy'].forEach((p) => el.style.removeProperty(p)); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { leave(); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, [max]);
  return ref;
}

/** A screenshot in a browser frame, like a window floating on a desk. */
export function Screen({ src, url, alt = '', eager = false }) {
  return (
    <span className="screen">
      <span className="screen-bar" aria-hidden="true"><i /><i /><i />{url && <span className="screen-url">{url}</span>}</span>
      <img src={src} alt={alt} width="960" height="600" loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </span>
  );
}

/** The screen for a chapter: its card picture, with its address in the bar. */
export const chapterScreen = (ch) => ({ src: chapterShot(ch), url: `worlds.wyzcon.com/chapters/${ch.slug}` });

/**
 * Up to three screens floating at slight angles in 3D, drifting. The first sits at the back.
 * `label` describes them for screen readers; without one they are decoration.
 */
export function FloatStage({ shots, label = '', className = '', eager = false }) {
  const list = shots.slice(0, 3);
  return (
    <div className={`stage stage-${list.length} ${className}`} role={label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : 'true'}>
      <div className="stage-space">
        {list.map((s, i) => (
          <div className={`float float-${i + 1}`} key={`${s.src}-${i}`}><Screen {...s} eager={eager} /></div>
        ))}
      </div>
    </div>
  );
}

/** A category that scrolls sideways. Arrows page through it; they hide at either end. */
export function Row({ title, sub = '', more = null, id, numbered = false, posters = false, children }) {
  const track = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: true });
  useEffect(() => {
    const el = track.current;
    if (!el) return undefined;
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const imgs = [...el.querySelectorAll('img')];
    imgs.forEach((i) => i.addEventListener('load', update));
    return () => { el.removeEventListener('scroll', update); window.removeEventListener('resize', update); imgs.forEach((i) => i.removeEventListener('load', update)); };
  }, [children]);
  const page = (dir) => {
    const el = track.current;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: smooth ? 'smooth' : 'auto' });
  };
  return (
    <section className={`row${numbered ? ' row-numbered' : ''}${posters ? ' row-posters' : ''}`} id={id} aria-labelledby={id ? `${id}-title` : undefined}>
      <div className="wrap row-head">
        <div>
          <h2 className="row-title" id={id ? `${id}-title` : undefined}>{title}</h2>
          {sub && <p className="row-sub">{sub}</p>}
        </div>
        {more}
      </div>
      <div className="row-rail">
        <button type="button" className="row-arrow row-prev" onClick={() => page(-1)} hidden={edge.start} aria-label={`Scroll ${title} back`} tabIndex={-1}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <div className="row-track" ref={track}>{children}</div>
        <button type="button" className="row-arrow row-next" onClick={() => page(1)} hidden={edge.end} aria-label={`Scroll ${title} forward`} tabIndex={-1}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    </section>
  );
}

/** One chapter: its picture pops out of the row, leans toward the pointer and shows what happens in it. */
export function ChapterCard({ chapter, number = null, course = null, beat = '' }) {
  const kind = KINDS[chapter.kind];
  const live = isLive(chapter);
  const lean = useLean(6);
  const text = beat || chapter.summary;
  return (
    <a className={`card${live ? '' : ' is-planned'}${number != null ? ' has-num' : ''}`} href={chapterHref(chapter, course)}>
      <span className="card-lift" ref={lean}>
        <span className="card-shot">
          {live
            ? <img src={chapterShot(chapter)} alt="" loading="lazy" decoding="async" width="960" height="600" />
            : <span className="card-blank" aria-hidden="true"><span>{chapter.title}</span></span>}
          {number != null && <span className="card-num" aria-hidden="true">{number}</span>}
          <span className="card-shine" aria-hidden="true" />
          <span className="card-peek" aria-hidden="true">
            <span className="card-peek-text">{text}</span>
            <span className="card-play">
              <svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" /></svg>
              {live ? 'Play' : isDraft(chapter) ? 'Open the draft' : 'See what it will be'}
            </span>
          </span>
        </span>
        <span className="card-body">
          <strong className="card-title">{number != null && <span className="sr">Chapter {number}: </span>}{chapter.title}</strong>
          <span className="card-meta">
            {kind && <span className={`kind kind-${chapter.kind}`}>{kind.label}</span>}
            {live ? <span className="mins">{chapter.minutes} min</span> : <span className="tag tag-coming">{isDraft(chapter) ? 'Draft' : 'Coming'}</span>}
          </span>
          <span className="card-text">{text}</span>
        </span>
      </span>
    </a>
  );
}

/** The counts under a course: journeys, chapters (and how many are built), class time. */
export function CourseNumbers({ course }) {
  const s = courseStats(course);
  return (
    <span className="course-numbers">
      <span>{s.journeys} {s.journeys === 1 ? 'journey' : 'journeys'}</span>
      <span>{s.live === s.chapters ? `${s.chapters} ${s.chapters === 1 ? 'chapter' : 'chapters'}` : `${s.live} of ${s.chapters} chapters built`}</span>
      {s.minutes > 0 && <span>About {hours(s.minutes)}</span>}
    </span>
  );
}

/** The built chapters of a normalized course, in order, each once. */
export function courseShots(course, n = 3) {
  return [...new Map(courseSequence(course).filter((x) => x.chapter && isLive(x.chapter)).map((x) => [x.slug, x.chapter])).values()].slice(0, n);
}

/** One course as a poster: its first chapters' screens fanned in 3D, spreading apart on hover. Takes a normalized course. */
export function CourseCard({ course, href }) {
  const subject = subjectBySlug(course.subject);
  const shots = courseShots(course);
  const lean = useLean(5);
  return (
    <a className="poster" href={href || courseHref(course)}>
      <span className="poster-lift" ref={lean}>
        <span className={`poster-stage poster-stage-${shots.length}`} aria-hidden="true">
          {shots.length
            ? shots.map((ch, i) => <span className={`poster-screen poster-screen-${i + 1}`} key={ch.slug}><img src={chapterShot(ch)} alt="" loading="lazy" decoding="async" width="960" height="600" /></span>)
            : <span className="poster-empty">No chapters built yet</span>}
        </span>
        <span className="poster-body">
          <span className="course-card-top">
            <span className="course-subject">{subject ? subject.title : 'Your course'}</span>
            {course.status === 'draft' && <span className="tag tag-draft">Draft</span>}
          </span>
          <strong className="course-card-title">{course.title || 'Untitled course'}</strong>
          {course.level && <span className="course-level">{course.level}</span>}
          {course.summary && <span className="card-text">{course.summary}</span>}
          <CourseNumbers course={course} />
        </span>
      </span>
    </a>
  );
}

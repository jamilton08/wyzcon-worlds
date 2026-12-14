import { KINDS, chapterHref, chapterShot, courseHref, courseStats, hours, isDraft, isLive, subjectBySlug } from '../data/catalog.js';

/** One chapter in a grid: its picture (or a "Coming" tile), its kind and length, and one line about it. */
export function ChapterCard({ chapter, number = null, course = null, beat = '' }) {
  const kind = KINDS[chapter.kind];
  const live = isLive(chapter);
  return (
    <a className={`card${live ? '' : ' is-planned'}`} href={chapterHref(chapter, course)}>
      <span className="card-shot">
        {live
          ? <img src={chapterShot(chapter)} alt="" loading="lazy" width="640" height="400" />
          : <span className="card-blank" aria-hidden="true">{isDraft(chapter) ? 'Draft' : 'Not built yet'}</span>}
        {number != null && <span className="card-num" aria-hidden="true">{number}</span>}
      </span>
      <span className="card-body">
        <span className="card-meta">
          {kind && <span className={`kind kind-${chapter.kind}`}>{kind.label}</span>}
          {live ? <span className="mins">{chapter.minutes} min</span> : <span className="tag tag-coming">{isDraft(chapter) ? 'Draft' : 'Coming'}</span>}
        </span>
        <strong className="card-title">{number != null && <span className="sr">Chapter {number}: </span>}{chapter.title}</strong>
        <span className="card-text">{beat || chapter.summary}</span>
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

/** One course in a grid. Takes a normalized course (see normalizeCourse). */
export function CourseCard({ course, href }) {
  const subject = subjectBySlug(course.subject);
  return (
    <a className="course-card" href={href || courseHref(course)}>
      <span className="course-card-top">
        <span className="course-subject">{subject ? subject.title : 'Your course'}</span>
        {course.status === 'draft' && <span className="tag tag-draft">Draft</span>}
      </span>
      <strong className="course-card-title">{course.title || 'Untitled course'}</strong>
      {course.level && <span className="course-level">{course.level}</span>}
      {course.summary && <span className="card-text">{course.summary}</span>}
      <CourseNumbers course={course} />
    </a>
  );
}

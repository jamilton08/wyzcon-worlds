import { Nav, Footer, useTitle } from './Layout.jsx';
import NotFound from './NotFound.jsx';
import Syllabus from './Syllabus.jsx';
import { FloatStage, chapterScreen, courseShots } from './Cards.jsx';
import { chapterHref, courseSequence, draftsShown, isLive, normalizeCourse, subjectBySlug, visibleCourses } from '../data/catalog.js';

/** /courses/<course>: the syllabus, with a way in for students and one for teachers. */
export default function CoursePage({ slug }) {
  const raw = visibleCourses().find((c) => c.slug === slug);
  useTitle(raw ? raw.title : 'Not found');
  if (!raw) return <NotFound what="course" />;
  const course = normalizeCourse(raw);
  const subject = subjectBySlug(course.subject);
  const first = courseSequence(course).find((x) => isLive(x.chapter));
  const shots = courseShots(course).reverse();   // chapter 1 floats in front

  const side = (
    <div className="syl-actions">
      {first && <a className="btn btn-bright" href={chapterHref(first.chapter, course)}>Start chapter 1</a>}
      <button type="button" className="btn btn-line" onClick={() => window.print()}>Print the syllabus</button>
      <div className="syl-teach">
        <h3>Teaching this?</h3>
        <p>Assign any chapter with one link, or make your own copy of this course and change it: add, remove and reorder chapters, and write your own syllabus.</p>
        <a className="btn btn-solid" href={`/teach/courses/new?from=${encodeURIComponent(course.slug)}`}>Make my own version</a>
      </div>
    </div>
  );

  return (
    <div className="site">
      <Nav here="courses" />
      <main id="main">
        <section className={`page-head${shots.length ? ' page-head-stage' : ''}`}>
          <div className="wrap">
            <div>
              <p className="crumb"><a href="/courses">Courses</a>{subject && <> / <a href={`/courses#${subject.slug}`}>{subject.title}</a></>}</p>
              <h1>{course.title}{course.status === 'draft' && <span className="tag tag-draft head-tag">Draft</span>}</h1>
              <p>{course.summary}</p>
            </div>
            {shots.length > 0 && <FloatStage shots={shots.map(chapterScreen)} eager />}
          </div>
        </section>
        {course.status === 'draft' && draftsShown() && <p className="drafts-note"><span className="wrap">This course is a draft. Students don't see it.</span></p>}
        <section className="band band-white band-tight">
          <div className="wrap"><Syllabus course={course} side={side} /></div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

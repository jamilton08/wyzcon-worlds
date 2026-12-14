import { Nav, Footer, useTitle } from './Layout.jsx';
import { CourseCard } from './Cards.jsx';
import { SUBJECTS, draftsShown, normalizeCourse, visibleCourses } from '../data/catalog.js';

/** /courses: every course students can see, by subject. */
export default function Courses() {
  useTitle('Courses');
  const courses = visibleCourses().map(normalizeCourse);
  return (
    <div className="site">
      <Nav here="courses" />
      <main id="main">
        <section className="page-head">
          <div className="wrap">
            <h1>Courses</h1>
            <p>Each course is a few journeys, and each journey is one story told in chapters. Assign a single chapter, run a whole course, or build your own from the chapters.</p>
          </div>
        </section>
        {draftsShown() && <p className="drafts-note"><span className="wrap">Drafts are showing. Students don't see them. <a href="?drafts=0">Hide drafts</a></span></p>}
        <section className="band band-white band-tight">
          <div className="wrap">
            {SUBJECTS.map((s) => {
              const mine = courses.filter((c) => c.subject === s.slug);
              return (
                <div className="subject" key={s.slug} id={s.slug}>
                  <div className="subject-head">
                    <h2>{s.title}</h2>
                    <p className="lede">{s.blurb}</p>
                  </div>
                  {mine.length
                    ? <div className="course-cards">{mine.map((c) => <CourseCard key={c.slug} course={c} />)}</div>
                    : <p className="subject-empty">No course here yet. It's being written.</p>}
                </div>
              );
            })}
            <p className="see-chapters"><a className="btn btn-solid" href="/chapters">Browse every chapter</a></p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

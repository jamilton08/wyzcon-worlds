import { Nav, Footer, useTitle } from './Layout.jsx';
import { CourseCard, Row } from './Cards.jsx';
import { Spotlight } from './Chapters.jsx';
import { SUBJECTS, draftsShown, normalizeCourse, visibleCourses } from '../data/catalog.js';

/** /courses: every course students can see, a row of posters per subject. */
export default function Courses() {
  useTitle('Courses');
  const courses = visibleCourses().map(normalizeCourse);
  return (
    <div className="site site-dark">
      <Nav here="courses" />
      <main id="main">
        <Spotlight
          focus="course"
          heading={<h1>Courses</h1>}
          intro={<p className="billboard-intro">Each course is a few journeys, and each journey is one story told in chapters. Assign a single chapter, run a whole course, or build your own from the chapters.</p>}
        />
        {draftsShown() && <p className="drafts-note"><span className="wrap">Drafts are showing. Students don't see them. <a href="?drafts=0">Hide drafts</a></span></p>}
        <div className="theater">
          {SUBJECTS.map((s) => {
            const mine = courses.filter((c) => c.subject === s.slug);
            if (!mine.length) {
              return (
                <section className="row row-quiet" id={s.slug} key={s.slug} aria-labelledby={`${s.slug}-title`}>
                  <div className="wrap row-head">
                    <div>
                      <h2 className="row-title" id={`${s.slug}-title`}>{s.title}</h2>
                      <p className="row-sub">{s.blurb} No course here yet. It's being written.</p>
                    </div>
                  </div>
                </section>
              );
            }
            return (
              <Row key={s.slug} id={s.slug} title={s.title} sub={s.blurb} posters>
                {mine.map((c) => <CourseCard key={c.slug} course={c} />)}
              </Row>
            );
          })}
          <p className="wrap see-chapters"><a className="btn btn-bright" href="/chapters">Browse every chapter</a></p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

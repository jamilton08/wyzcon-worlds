import { useEffect, useState } from 'react';
import { Nav, Footer, useTitle } from '../Layout.jsx';
import { CourseCard } from '../Cards.jsx';
import { normalizeCourse, visibleCourses } from '../../data/catalog.js';
import { call, token } from './api.js';
import { Problem } from './Teach.jsx';

/** Shown on a teacher page when nobody is signed in in this browser. */
export function SignInFirst() {
  return (
    <div className="card-form">
      <h2>Sign in first</h2>
      <p>Your courses are kept with your teacher account.</p>
      <a className="btn btn-solid" href="/teach">Sign in</a>
    </div>
  );
}

/**
 * /teach/courses: the teacher's own courses, and the catalog's courses to start a copy from.
 * A course here is private to the teacher who made it.
 */
export default function MyCourses() {
  useTitle('Your courses');
  const [rows, setRows] = useState(token.get() ? undefined : null);   // undefined: loading · null: signed out
  const [problem, setProblem] = useState('');
  useEffect(() => {
    if (!token.get()) return;
    call('GET', '/api/courses/').then(setRows).catch((e) => {
      if (e.status === 401) setRows(null);
      else { setProblem(e.message); setRows([]); }
    });
  }, []);
  const catalog = visibleCourses().filter((c) => c.status === 'live').map(normalizeCourse);

  return (
    <>
      <Nav here="teach" />
      <main id="main">
        <div className="page-head"><div className="wrap">
          <p className="crumb"><a href="/teach">For teachers</a></p>
          <h1>Your courses</h1>
          <p>Build a course from the chapters, write your own syllabus, and assign chapters from it. Only you see your courses.</p>
        </div></div>
        <div className="band"><div className="wrap">
          {rows === undefined && <p className="teach-wait">Loading your courses…</p>}
          {rows === null && <SignInFirst />}
          {Array.isArray(rows) && (
            <>
              <section className="mine-section" aria-labelledby="mine">
                <div className="mine-head">
                  <h2 id="mine">Your own</h2>
                  <a className="btn btn-solid" href="/teach/courses/new">New blank course</a>
                </div>
                <Problem>{problem}</Problem>
                {rows.length === 0 && !problem && <p className="teach-wait">None yet. Start a blank one, or copy a course below and change it.</p>}
                <div className="course-cards">
                  {rows.map((c) => <CourseCard key={c.id} course={normalizeCourse(c)} href={`/teach/courses/${c.id}`} />)}
                </div>
              </section>
              <section className="mine-section" aria-labelledby="copy">
                <div className="mine-head">
                  <div>
                    <h2 id="copy">Start from a catalog course</h2>
                    <p className="lede">Pick one to copy into your courses. You can change all of it, and the catalog course stays as it is.</p>
                  </div>
                </div>
                <div className="course-cards">
                  {catalog.map((c) => <CourseCard key={c.slug} course={c} href={`/teach/courses/new?from=${encodeURIComponent(c.slug)}`} />)}
                </div>
              </section>
            </>
          )}
        </div></div>
      </main>
      <Footer />
    </>
  );
}

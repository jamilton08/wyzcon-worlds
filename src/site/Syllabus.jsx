import { KINDS, chapterHref, coverage, courseStats, hours, isLive, subjectBySlug } from '../data/catalog.js';

/**
 * A course's syllabus: what it is, what students will be able to do, the story, every journey
 * with its chapters in order, and which standards those chapters cover.
 *
 * Used for the catalog's courses (/courses/<course>) and for a teacher's own course
 * (/teach/courses/<id>). `course` is normalized (see normalizeCourse). `linkCourse` adds
 * ?course= to chapter links so the chapter page can show where it sits; leave it off for a
 * teacher's own course, which the public chapter page does not know about. `side` is extra
 * content for the bottom of the side column, such as buttons.
 */
export default function Syllabus({ course, linkCourse = true, side = null }) {
  const stats = courseStats(course);
  const subject = subjectBySlug(course.subject);
  const cover = coverage(course);
  let n = 0;

  return (
    <div className="syllabus">
      <div className="syl-main">
        {course.overview.length > 0 && (
          <section className="syl-section">
            <h2>About this course</h2>
            {course.overview.map((p, i) => <p key={i}>{p}</p>)}
          </section>
        )}

        {course.outcomes.length > 0 && (
          <section className="syl-section">
            <h2>By the end, students can</h2>
            <ul className="outcomes">{course.outcomes.map((o, i) => <li key={i}>{o}</li>)}</ul>
          </section>
        )}

        {course.story && (
          <section className="syl-section">
            <h2>The story</h2>
            <p className="syl-story">{course.story}</p>
          </section>
        )}

        <section className="syl-section">
          <h2>Journeys</h2>
          {course.journeys.length === 0 && <p className="fine">No journeys yet.</p>}
          <ol className="journeys">
            {course.journeys.map((j, ji) => (
              <li className="journey" id={j.id} key={j.id + ji}>
                <div className="journey-head">
                  <span className="journey-num">Journey {ji + 1}</span>
                  <h3>{j.title || 'Untitled journey'}</h3>
                  {j.story && <p className="journey-story">{j.story}</p>}
                  {j.goal && <p className="journey-goal"><strong>Goal:</strong> {j.goal}</p>}
                </div>
                {j.items.length === 0
                  ? <p className="fine journey-empty">No chapters yet.</p>
                  : (
                    <ol className="chapter-list">
                      {j.items.map((it, i) => {
                        n += 1;
                        const ch = it.chapter;
                        if (!ch) {
                          return (
                            <li className="chapter-row is-missing" key={it.slug + i}>
                              <span className="chapter-num" aria-hidden="true">{n}</span>
                              <div><p className="chapter-name">A chapter that is no longer in the catalog</p><p className="fine">{it.slug}</p></div>
                            </li>
                          );
                        }
                        const live = isLive(ch);
                        return (
                          <li className={`chapter-row${live ? '' : ' is-planned'}`} key={it.slug + i}>
                            <span className="chapter-num" aria-hidden="true">{n}</span>
                            <div>
                              <p className="chapter-name"><span className="sr">Chapter {n}: </span><a href={chapterHref(ch, linkCourse ? course : null)}>{ch.title}</a></p>
                              {it.beat && <p className="chapter-beat">{it.beat}</p>}
                              <p className="chapter-meta">
                                {KINDS[ch.kind] && <span className={`kind kind-${ch.kind}`}>{KINDS[ch.kind].label}</span>}
                                {live ? <span className="mins">{ch.minutes} min</span> : <span className="tag tag-coming">Coming</span>}
                              </p>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  )}
              </li>
            ))}
          </ol>
        </section>

        {course.policies && (
          <section className="syl-section">
            <h2>Grading and class policies</h2>
            {String(course.policies).split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
          </section>
        )}

        {course.pacing && (
          <section className="syl-section">
            <h2>Pacing</h2>
            {String(course.pacing).split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
          </section>
        )}

        {cover.length > 0 && (
          <section className="syl-section">
            <h2>Standards</h2>
            <p className="fine">{cover.filter((s) => s.chapters.length).length} of {cover.length} standards have a chapter.</p>
            <div className="table-scroll">
              <table className="coverage">
                <thead><tr><th scope="col">Standard</th><th scope="col">What it asks</th><th scope="col">Chapters</th></tr></thead>
                <tbody>
                  {cover.map((s) => (
                    <tr key={s.code} className={s.chapters.length ? '' : 'is-open'}>
                      <th scope="row">{s.code}</th>
                      <td>{s.text}</td>
                      <td>{s.chapters.length ? s.chapters.map((c) => c.title).join(', ') : 'None yet'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {course.credits.length > 0 && (
          <section className="syl-section syl-credits">
            <h2>Credits</h2>
            {course.credits.map((c, i) => <p key={i}>{c}</p>)}
          </section>
        )}
      </div>

      <aside className="syl-side">
        <dl className="specs">
          {subject && <div><dt>Subject</dt><dd>{subject.title}</dd></div>}
          {course.level && <div><dt>For</dt><dd>{course.level}</dd></div>}
          <div><dt>Journeys</dt><dd>{stats.journeys}</dd></div>
          <div><dt>Chapters</dt><dd>{stats.live === stats.chapters ? stats.chapters : `${stats.live} built, ${stats.chapters - stats.live} coming`}</dd></div>
          {stats.minutes > 0 && <div><dt>Class time</dt><dd>About {hours(stats.minutes)}</dd></div>}
          {course.prerequisites && <div><dt>Before this</dt><dd>{course.prerequisites}</dd></div>}
          {course.framework && <div><dt>Follows</dt><dd>{course.framework}</dd></div>}
        </dl>
        {side}
      </aside>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { Nav, Footer, useTitle } from './Layout.jsx';
import SpinningHat from './SpinningHat.jsx';
import { ChapterCard, CourseCard } from './Cards.jsx';
import { BRAND, mailto } from './brand.js';
import { COMING, FEATURED, KINDS, chapterBySlug, chapterShot, liveChapters, normalizeCourse, visibleCourses } from '../data/catalog.js';

/**
 * The live town in the hero, with the Wyzcon hat turning on top of its screen.
 * The town is a real world (public/town.html) in an iframe.
 * The frame grows to fit when a door card is taller than the map (phones).
 */
function Town() {
  const frame = useRef(null);
  useEffect(() => {
    const el = frame.current;
    if (!el) return undefined;
    let watch;
    const fit = () => {
      try {
        const town = el.contentDocument && el.contentDocument.getElementById('town');
        if (!town) return;
        const map = Math.round(el.clientWidth * 0.6);   // the map is 5:3
        el.style.height = `${Math.max(map, town.offsetHeight)}px`;
      } catch (e) { /* not ready yet */ }
    };
    const onLoad = () => {
      fit();
      try {
        watch = new ResizeObserver(fit);
        watch.observe(el.contentDocument.getElementById('town'));
      } catch (e) { /* the map still shows at 5:3 */ }
    };
    el.addEventListener('load', onLoad);
    window.addEventListener('resize', fit);
    if (el.contentDocument && el.contentDocument.readyState === 'complete') onLoad();
    return () => { el.removeEventListener('load', onLoad); window.removeEventListener('resize', fit); if (watch) watch.disconnect(); };
  }, []);
  return (
    <figure className="town">
      <SpinningHat className="town-hat" />
      <div className="town-screen">
        <iframe ref={frame} src="/town.html" title="Wyzcon Town, a small world you can walk around" loading="eager" />
      </div>
      <figcaption>This town is live. Walk with the arrow keys or tap where you want to go, then step through a door.</figcaption>
    </figure>
  );
}

export default function Landing() {
  useTitle('');
  const chapters = liveChapters();
  const featured = FEATURED.map(chapterBySlug).filter(Boolean);
  const courses = visibleCourses().filter((c) => c.status === 'live').map(normalizeCourse);
  const count = (kind) => chapters.filter((c) => c.kind === kind).length;
  const sample = (kind) => chapters.find((c) => c.kind === kind);
  const custom = mailto('A custom world for my class');

  return (
    <div className="site">
      <Nav />
      <main id="main">
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-text">
              <h1>Classes you can walk into.</h1>
              <p>
                {BRAND.name} are lessons that run in a browser. Students cable the network, work the case
                and build the game, then get a score for what they did. There is nothing to install and
                students never make an account.
              </p>
              <p className="hero-actions">
                <a className="btn btn-bright" href="/courses">Browse the courses</a>
                <a className="btn btn-line" href="#teachers">For teachers</a>
              </p>
            </div>
            <Town />
          </div>
        </section>

        <section className="band">
          <div className="wrap">
            <h2>Two kinds of world</h2>
            <div className="kinds">
              {['walk', 'lab'].map((k) => {
                const s = sample(k);
                return (
                  <a className="kind-row" key={k} href={`/chapters?kind=${k}`}>
                    {s && <img src={chapterShot(s)} alt="" loading="lazy" width="640" height="400" />}
                    <span>
                      <strong>{KINDS[k].label}</strong>
                      <span>{KINDS[k].blurb}</span>
                      <span className="kind-count">{count(k)} in the catalog</span>
                    </span>
                  </a>
                );
              })}
            </div>
            <ul className="facts">
              <li>Each world is one web page.</li>
              <li>Progress saves in the browser, or to a file the student keeps.</li>
              <li>Every world ends with a score.</li>
            </ul>
          </div>
        </section>

        <section className="band band-white">
          <div className="wrap">
            <div className="band-head">
              <div>
                <h2>Courses are journeys</h2>
                <p className="lede">A course is a few journeys, and a journey is one story told in chapters. Every chapter can also be assigned on its own.</p>
              </div>
              <a className="btn btn-solid" href="/courses">See every course</a>
            </div>
            <div className="course-cards">
              {courses.map((c) => <CourseCard key={c.slug} course={c} />)}
            </div>
          </div>
        </section>

        <section className="band">
          <div className="wrap">
            <div className="band-head">
              <div>
                <h2>Start with these four</h2>
                <p>They are the four doors in the town at the top of this page.</p>
              </div>
              <a className="btn btn-solid" href="/chapters">See all {chapters.length} chapters</a>
            </div>
            <div className="cards cards-4">
              {featured.map((c) => <ChapterCard key={c.slug} chapter={c} />)}
            </div>
            <div className="coming">
              <h3>Coming next</h3>
              <dl>
                {COMING.map((c) => (<div key={c.title}><dt>{c.title}</dt><dd>{c.text}</dd></div>))}
              </dl>
            </div>
          </div>
        </section>

        <section className="band band-white" id="teachers">
          <div className="wrap">
            <h2>For teachers: where this stands</h2>
            <p className="lede">{BRAND.name} is new. This is what works today and what is being built.</p>
            <div className="status">
              <div className="status-col status-now">
                <h3>Today</h3>
                <ul>
                  <li>Every chapter in the catalog is open. Share the link and your class can play.</li>
                  <li>Students type a name to start. There is no account, sign-in or email.</li>
                  <li>Opened from the catalog, a chapter runs in practice mode: students see their score, and their name and work stay in the browser.</li>
                  <li>Progress saves in the browser. A student can also download a save file and continue on another computer.</li>
                  <li>Teacher accounts, by invite while this is new. <a href="/teach">Sign in or create one.</a></li>
                  <li>Assign a chapter to a class with one link. Results come back sealed, and only you can open them.</li>
                  <li>Make your own course from the chapters, with your own syllabus.</li>
                </ul>
              </div>
              <div className="status-col status-next">
                <h3>Next</h3>
                <ul>
                  <li>Sign-up without an invite.</li>
                  <li>A live board for worlds that teams play together.</li>
                  <li>A privacy notice and terms a school can sign off on.</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="band band-dark" id="custom">
          <div className="wrap custom">
            <div>
              <h2>Need a world for your own unit?</h2>
              <p>
                Custom worlds are built to order around your topic, your vocabulary and the skills you grade.
                You say what students should be able to do at the end, and the world is built around that.
              </p>
              {custom
                ? <p><a className="btn btn-bright" href={custom}>Ask about a custom world</a></p>
                : <p className="soon">Ordering opens soon. Until then, the catalog shows what a custom world can do.</p>}
            </div>
            <img className="custom-wizzy" src="/wizzy.png" width="483" height="580" loading="lazy"
              alt="Wizzy, the Wyzcon mascot: a smiling blue wizard hat holding up a wand" />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

import { useRef, useState } from 'react';
import { Nav, Footer, useTitle } from './Layout.jsx';
import NotFound from './NotFound.jsx';
import WorldCard from './WorldCard.jsx';
import { KINDS, findWorld, worldFile, worldHref } from '../data/worlds.js';

/**
 * One world, played inside the page. The world itself is a self-contained HTML file
 * (public/world-files/...), shown in an iframe so its styles and keys stay its own.
 */
export default function WorldPage({ track: trackSlug, world: worldSlug }) {
  const hit = findWorld(trackSlug, worldSlug);
  useTitle(hit ? hit.world.title : 'Not found');
  const frame = useRef(null);
  const [loaded, setLoaded] = useState(false);
  if (!hit) return <NotFound what="world" />;

  const { track, unit, world, number, prev, next } = hit;
  const kind = KINDS[world.kind];
  const src = worldFile(track, world);
  const others = unit.worlds.map((w, i) => ({ world: w, number: unit.series ? i + 1 : null })).filter((x) => x.world.slug !== world.slug);

  const fullscreen = () => {
    const el = frame.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen();
  };

  return (
    <div className="site">
      <Nav here="worlds" />
      <main id="main">
        <div className="world-bar">
          <div className="wrap world-bar-row">
            <div>
              <p className="crumb">
                <a href="/worlds">Worlds</a> / <a href={`/worlds?track=${track.slug}`}>{track.title}</a> / <a href={`/worlds?track=${track.slug}#${unit.id}`}>{unit.title}</a>
              </p>
              <h1>{world.title}</h1>
            </div>
            <div className="world-tools">
              {prev && <a className="btn btn-line" href={worldHref(track, prev)}>Previous</a>}
              {next && <a className="btn btn-line" href={worldHref(track, next)}>Next</a>}
              <button type="button" className="btn btn-line" onClick={fullscreen}>Fullscreen</button>
              <a className="btn btn-bright" href={src} target="_blank" rel="noreferrer">Open in a new tab</a>
            </div>
          </div>
        </div>
        <p className="practice"><span className="wrap">Practice mode: you get a score at the end. Your name and your work stay in this browser.</span></p>

        <div className={`world-frame${loaded ? ' is-loaded' : ''}`}>
          {!loaded && <p className="world-wait" role="status">Loading the world</p>}
          <iframe ref={frame} src={src} title={world.title} allow="fullscreen; clipboard-write" onLoad={() => setLoaded(true)} />
        </div>

        <section className="band band-white">
          <div className="wrap about">
            <div className="about-text">
              <h2>What happens in this world</h2>
              <p>{world.about}</p>
            </div>
            <aside className="about-side">
              <dl className="specs">
                <div><dt>Kind</dt><dd>{kind.label}</dd></div>
                <div><dt>Time</dt><dd>About {world.minutes} minutes</dd></div>
                <div><dt>Unit</dt><dd>{unit.title}{number != null ? `, part ${number} of ${unit.worlds.length}` : ''}</dd></div>
              </dl>
              <h3>Students practice</h3>
              <ul className="skills">{world.skills.map((s) => <li key={s}>{s}</li>)}</ul>
            </aside>
          </div>
        </section>

        {others.length > 0 && (
          <section className="band">
            <div className="wrap">
              <h2>More in {unit.title}</h2>
              <div className="cards">
                {others.map((x) => <WorldCard key={x.world.slug} track={track} world={x.world} number={x.number} />)}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}

import { KINDS, worldHref, worldShot } from '../data/worlds.js';

/** One world in a grid: its screenshot, what kind it is, how long, and one line about it. */
export default function WorldCard({ track, world, number }) {
  const kind = KINDS[world.kind];
  return (
    <a className="card" href={worldHref(track, world)}>
      <span className="card-shot">
        <img src={worldShot(world)} alt="" loading="lazy" width="640" height="400" />
        {number != null && <span className="card-num" aria-hidden="true">{number}</span>}
      </span>
      <span className="card-body">
        <span className="card-meta">
          <span className={`kind kind-${world.kind}`}>{kind.label}</span>
          <span className="mins">{world.minutes} min</span>
        </span>
        <strong className="card-title">{number != null && <span className="sr">Part {number}: </span>}{world.title}</strong>
        <span className="card-text">{world.summary}</span>
      </span>
    </a>
  );
}

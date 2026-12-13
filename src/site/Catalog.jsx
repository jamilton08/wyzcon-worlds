import { useMemo, useState } from 'react';
import { Nav, Footer, useTitle } from './Layout.jsx';
import WorldCard from './WorldCard.jsx';
import { COMING, KINDS, TRACKS, allWorlds, totalMinutes } from '../data/worlds.js';

const hours = (min) => {
  const h = Math.floor(min / 60), m = min % 60;
  return [h ? `${h} hour${h === 1 ? '' : 's'}` : '', m ? `${m} minutes` : ''].filter(Boolean).join(' ');
};

/** Filters live in the address (?track=&kind=&q=) so a filtered catalog can be shared as a link. */
function readFilters() {
  const q = new URLSearchParams(window.location.search);
  const track = TRACKS.some((t) => t.slug === q.get('track')) ? q.get('track') : 'all';
  const kind = KINDS[q.get('kind')] ? q.get('kind') : 'all';
  return { track, kind, q: (q.get('q') || '').slice(0, 60) };
}
function writeFilters(f) {
  const q = new URLSearchParams();
  if (f.track !== 'all') q.set('track', f.track);
  if (f.kind !== 'all') q.set('kind', f.kind);
  if (f.q.trim()) q.set('q', f.q.trim());
  const s = q.toString();
  window.history.replaceState(null, '', s ? `/worlds?${s}` : '/worlds');
}

function Chips({ label, value, options, onPick }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map(([id, text]) => (
        <button key={id} type="button" className="chip" aria-pressed={value === id} onClick={() => onPick(id)}>{text}</button>
      ))}
    </div>
  );
}

export default function Catalog() {
  useTitle('Worlds');
  const [f, setF] = useState(readFilters);
  const set = (patch) => setF((old) => { const next = { ...old, ...patch }; writeFilters(next); return next; });
  const total = allWorlds().length;

  const groups = useMemo(() => {
    const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
    const hit = (w) => {
      if (f.kind !== 'all' && w.kind !== f.kind) return false;
      if (!words.length) return true;
      const hay = `${w.title} ${w.summary} ${w.about} ${w.skills.join(' ')}`.toLowerCase();
      return words.every((x) => hay.includes(x));
    };
    return TRACKS.filter((t) => f.track === 'all' || t.slug === f.track).map((track) => ({
      track,
      units: track.units.map((unit) => ({
        unit,
        worlds: unit.worlds.map((world, i) => ({ world, number: unit.series ? i + 1 : null })).filter((x) => hit(x.world)),
      })).filter((u) => u.worlds.length),
    })).filter((g) => g.units.length);
  }, [f]);

  const shown = groups.reduce((n, g) => n + g.units.reduce((k, u) => k + u.worlds.length, 0), 0);
  const filtered = f.track !== 'all' || f.kind !== 'all' || f.q.trim() !== '';

  return (
    <div className="site">
      <Nav here="worlds" />
      <main id="main">
        <section className="page-head">
          <div className="wrap">
            <h1>Worlds</h1>
            <p>{total} worlds, about {hours(totalMinutes())} of class time. All of them are open to play in practice mode.</p>
          </div>
        </section>

        <section className="band band-white band-tight">
          <div className="wrap">
            <div className="filters">
              <Chips label="Track" value={f.track} onPick={(track) => set({ track })}
                options={[['all', 'All tracks'], ...TRACKS.map((t) => [t.slug, t.title])]} />
              <Chips label="Kind of world" value={f.kind} onPick={(kind) => set({ kind })}
                options={[['all', 'Both kinds'], ...Object.entries(KINDS).map(([id, k]) => [id, `${k.label}s`])]} />
              <label className="search">
                <span>Search</span>
                <input type="search" value={f.q} onChange={(e) => set({ q: e.target.value })} placeholder="DHCP, SQL, hashes" maxLength={60} />
              </label>
            </div>
            <p className="count" role="status">
              {filtered ? `Showing ${shown} of ${total} worlds.` : ''}
              {filtered && <button type="button" className="link" onClick={() => set({ track: 'all', kind: 'all', q: '' })}>Clear the filters</button>}
            </p>

            {groups.length === 0 && (
              <div className="empty">
                <p>No world matches those filters yet.</p>
                <button type="button" className="btn btn-solid" onClick={() => set({ track: 'all', kind: 'all', q: '' })}>Show every world</button>
              </div>
            )}

            {groups.map(({ track, units }) => (
              <div className="track" key={track.slug} id={track.slug}>
                <h2>{track.title}</h2>
                <p className="lede">{track.blurb}</p>
                {units.map(({ unit, worlds }) => (
                  <div className="unit" key={unit.id} id={unit.id}>
                    <div className="unit-head">
                      <h3>{unit.title}</h3>
                      <p>{unit.blurb}{unit.series ? ' Do them in order.' : ''}</p>
                    </div>
                    <div className="cards">
                      {worlds.map((x) => <WorldCard key={x.world.slug} track={track} world={x.world} number={x.number} />)}
                    </div>
                  </div>
                ))}
              </div>
            ))}

            <div className="coming">
              <h3>Coming next</h3>
              <dl>
                {COMING.map((c) => (<div key={c.title}><dt>{c.title}</dt><dd>{c.text}</dd></div>))}
              </dl>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

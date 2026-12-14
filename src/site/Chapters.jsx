import { useMemo, useState } from 'react';
import { Nav, Footer, useTitle } from './Layout.jsx';
import { ChapterCard } from './Cards.jsx';
import { KINDS, SUBJECTS, hours, isLive, visibleChapters } from '../data/catalog.js';

/** Filters live in the address (?subject=&kind=&built=&q=) so a filtered list can be shared. */
function readFilters() {
  const q = new URLSearchParams(window.location.search);
  const subject = SUBJECTS.some((s) => s.slug === q.get('subject')) ? q.get('subject') : 'all';
  const kind = KINDS[q.get('kind')] ? q.get('kind') : 'all';
  const built = ['yes', 'no'].includes(q.get('built')) ? q.get('built') : 'all';
  return { subject, kind, built, q: (q.get('q') || '').slice(0, 60) };
}
function writeFilters(f) {
  const q = new URLSearchParams();
  if (f.subject !== 'all') q.set('subject', f.subject);
  if (f.kind !== 'all') q.set('kind', f.kind);
  if (f.built !== 'all') q.set('built', f.built);
  if (f.q.trim()) q.set('q', f.q.trim());
  const s = q.toString();
  window.history.replaceState(null, '', s ? `/chapters?${s}` : '/chapters');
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

const CLEAR = { subject: 'all', kind: 'all', built: 'all', q: '' };

/** /chapters: every chapter, built or coming, by subject. */
export default function Chapters() {
  useTitle('Chapters');
  const [f, setF] = useState(readFilters);
  const set = (patch) => setF((old) => { const next = { ...old, ...patch }; writeFilters(next); return next; });
  const all = visibleChapters();
  const live = all.filter(isLive);
  const anyPlanned = all.length > live.length;

  const groups = useMemo(() => {
    const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
    const hit = (c) => {
      if (f.kind !== 'all' && c.kind !== f.kind) return false;
      if (f.built === 'yes' && !isLive(c)) return false;
      if (f.built === 'no' && isLive(c)) return false;
      if (!words.length) return true;
      const hay = `${c.title} ${c.summary} ${c.about || ''} ${(c.skills || []).join(' ')} ${(c.standards || []).join(' ')}`.toLowerCase();
      return words.every((x) => hay.includes(x));
    };
    return SUBJECTS.filter((s) => f.subject === 'all' || s.slug === f.subject)
      .map((subject) => ({ subject, chapters: all.filter((c) => c.subject === subject.slug && hit(c)) }))
      .filter((g) => g.chapters.length);
  }, [f, all]);

  const shown = groups.reduce((n, g) => n + g.chapters.length, 0);
  const filtered = f.subject !== 'all' || f.kind !== 'all' || f.built !== 'all' || f.q.trim() !== '';

  return (
    <div className="site">
      <Nav here="chapters" />
      <main id="main">
        <section className="page-head">
          <div className="wrap">
            <h1>Chapters</h1>
            <p>{live.length} chapters to play now, about {hours(live.reduce((n, c) => n + c.minutes, 0))} of class time. All of them are open in practice mode. Each one also sits in a <a className="on-dark" href="/courses">course</a>.</p>
          </div>
        </section>

        <section className="band band-white band-tight">
          <div className="wrap">
            <div className="filters">
              <Chips label="Subject" value={f.subject} onPick={(subject) => set({ subject })}
                options={[['all', 'All subjects'], ...SUBJECTS.map((s) => [s.slug, s.title])]} />
              <Chips label="Kind of chapter" value={f.kind} onPick={(kind) => set({ kind })}
                options={[['all', 'Both kinds'], ...Object.entries(KINDS).map(([id, k]) => [id, `${k.label}s`])]} />
              {anyPlanned && (
                <Chips label="Built or coming" value={f.built} onPick={(built) => set({ built })}
                  options={[['all', 'Built and coming'], ['yes', 'Built'], ['no', 'Coming']]} />
              )}
              <label className="search">
                <span>Search</span>
                <input type="search" value={f.q} onChange={(e) => set({ q: e.target.value })} placeholder="DHCP, SQL, hashes" maxLength={60} />
              </label>
            </div>
            <p className="count" role="status">
              {filtered ? `Showing ${shown} of ${all.length} chapters.` : ''}
              {filtered && <button type="button" className="link" onClick={() => set(CLEAR)}>Clear the filters</button>}
            </p>

            {groups.length === 0 && (
              <div className="empty">
                <p>No chapter matches those filters yet.</p>
                <button type="button" className="btn btn-solid" onClick={() => set(CLEAR)}>Show every chapter</button>
              </div>
            )}

            {groups.map(({ subject, chapters }) => (
              <div className="track" key={subject.slug} id={subject.slug}>
                <h2>{subject.title}</h2>
                <p className="lede">{subject.blurb}</p>
                <div className="cards">{chapters.map((c) => <ChapterCard key={c.slug} chapter={c} />)}</div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

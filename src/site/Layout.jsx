import { useEffect } from 'react';
import { BRAND } from './brand.js';

/**
 * Wizzy, the Wyzcon mascot, as the small mark beside the name.
 * The picture is public/wizzy-96.png (80 x 96); `height` is how tall to show it.
 */
export function Wizzy({ height = 44 }) {
  return <img className="wizzy-mark" src="/wizzy-96.png" alt="" width="80" height="96" style={{ height, width: 'auto' }} />;
}

export function useTitle(title) {
  useEffect(() => { document.title = title ? `${title} | ${BRAND.name}` : BRAND.name; }, [title]);
}

export function Nav({ here }) {
  return (
    <header className="nav">
      <a className="skip" href="#main">Skip to the page</a>
      <div className="wrap nav-row">
        <a className="brand" href="/"><Wizzy /><span>{BRAND.name}</span></a>
        <nav aria-label="Site">
          <a href="/courses" aria-current={here === 'courses' ? 'page' : undefined}>Courses</a>
          <a href="/chapters" aria-current={here === 'chapters' ? 'page' : undefined}>Chapters</a>
          <a href="/#teachers">For teachers</a>
          <a href="/#custom">Custom worlds</a>
          <a href="/teach" aria-current={here === 'teach' ? 'page' : undefined}>Teacher sign-in</a>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-row">
        <a className="brand" href="/"><Wizzy height={30} /><span>{BRAND.name}</span></a>
        <p>Worlds run in the browser. Students never make an account.</p>
        <p className="foot-fine">© {new Date().getFullYear()} {BRAND.company}</p>
      </div>
    </footer>
  );
}

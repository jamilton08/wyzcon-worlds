import { useEffect } from 'react';
import { BRAND } from './brand.js';

/** Wizzy's hat, drawn on a 16-pixel grid so it matches the tile worlds. */
export function Hat({ size = 28 }) {
  return (
    <svg className="hat" width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#7c3aed" d="M9 1h2v1h-1v1H9zM8 3h2v2H8zM7 5h4v2H7zM6 7h6v2H6zM5 9h8v2H5z" />
      <path fill="#a78bfa" d="M8 3h1v2H8zM7 5h1v2H7zM6 7h1v2H6zM5 9h1v2H5z" />
      <path fill="#21d4fd" d="M2 11h13v2H2z" />
      <path fill="#f8fafc" d="M11 1h1v1h-1zM9 6h1v1H9z" />
    </svg>
  );
}

export function useTitle(title) {
  useEffect(() => { document.title = title ? `${title} | ${BRAND.name}` : BRAND.name; }, [title]);
}

export function Nav({ here }) {
  return (
    <header className="nav">
      <a className="skip" href="#main">Skip to the page</a>
      <div className="wrap nav-row">
        <a className="brand" href="/"><Hat /><span>{BRAND.name}</span></a>
        <nav aria-label="Site">
          <a href="/worlds" aria-current={here === 'worlds' ? 'page' : undefined}>Worlds</a>
          <a href="/#teachers">For teachers</a>
          <a href="/#custom">Custom worlds</a>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-row">
        <a className="brand" href="/"><Hat size={22} /><span>{BRAND.name}</span></a>
        <p>Worlds run in the browser. Students never make an account.</p>
        <p className="foot-fine">© {new Date().getFullYear()} {BRAND.company}</p>
      </div>
    </footer>
  );
}

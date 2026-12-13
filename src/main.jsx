import { createRoot } from 'react-dom/client';
import Landing from './site/Landing.jsx';
import Catalog from './site/Catalog.jsx';
import WorldPage from './site/WorldPage.jsx';
import NotFound from './site/NotFound.jsx';
// Fonts ship with the site (no request to a font service).
import '@fontsource-variable/pixelify-sans/wght.css';
import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import './site/site.css';

// Tiny path router. Cloudflare Pages serves index.html for any address that is not a
// real file (as long as there is no top-level 404.html), so this also runs on a direct visit.
//   /                            home
//   /worlds                      the catalog (?track=, ?kind=, ?q= are optional filters)
//   /worlds/<track>/<world>      one world, played in the page
// Links are plain <a> tags, so every page change is a normal page load.
const path = window.location.pathname.replace(/\/+$/, '') || '/';
let m;
let page = <NotFound />;
if (path === '/') page = <Landing />;
else if (path === '/worlds') page = <Catalog />;
else if ((m = path.match(/^\/worlds\/([\w-]+)\/([\w-]+)$/))) page = <WorldPage track={m[1]} world={m[2]} />;

createRoot(document.getElementById('root')).render(page);

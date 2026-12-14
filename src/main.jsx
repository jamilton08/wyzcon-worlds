import { createRoot } from 'react-dom/client';
import Landing from './site/Landing.jsx';
import Catalog from './site/Catalog.jsx';
import WorldPage from './site/WorldPage.jsx';
import NotFound from './site/NotFound.jsx';
import Teach from './site/teach/Teach.jsx';
import Grader from './site/teach/Grader.jsx';
import AssignmentPage from './site/teach/AssignmentPage.jsx';
import Reset from './site/teach/Reset.jsx';
// Fonts ship with the site (no request to a font service).
import '@fontsource-variable/oxanium/wght.css';
import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import './site/site.css';

// Tiny path router. Cloudflare serves index.html for any address that is not a real file
// (wrangler.jsonc: not_found_handling), so this also runs on a direct visit.
//   /                            home
//   /worlds                      the catalog (?track=, ?kind=, ?q= are optional filters)
//   /worlds/<track>/<world>      one world, played in the page
//   /a/<code>                    an assignment: the world, with the result sent to the teacher
//   /teach                       a teacher's page: sign in, grading key, assignments
//   /teach/<assignment>          the grader for one assignment
//   /teach/reset                 where a password-reset email's link lands
// Links are plain <a> tags, so every page change is a normal page load.
const path = window.location.pathname.replace(/\/+$/, '') || '/';
let m;
let page = <NotFound />;
if (path === '/') page = <Landing />;
else if (path === '/worlds') page = <Catalog />;
else if ((m = path.match(/^\/worlds\/([\w-]+)\/([\w-]+)$/))) page = <WorldPage track={m[1]} world={m[2]} />;
else if ((m = path.match(/^\/a\/([A-Za-z0-9]{4,12})$/))) page = <AssignmentPage code={m[1].toUpperCase()} />;
else if (path === '/teach') page = <Teach />;
else if (path === '/teach/reset') page = <Reset />;
else if ((m = path.match(/^\/teach\/(\d+)$/))) page = <Grader id={m[1]} />;

createRoot(document.getElementById('root')).render(page);

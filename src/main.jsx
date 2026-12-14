import { createRoot } from 'react-dom/client';
import Landing from './site/Landing.jsx';
import Courses from './site/Courses.jsx';
import CoursePage from './site/CoursePage.jsx';
import Chapters from './site/Chapters.jsx';
import ChapterPage from './site/ChapterPage.jsx';
import NotFound from './site/NotFound.jsx';
import Teach from './site/teach/Teach.jsx';
import Grader from './site/teach/Grader.jsx';
import AssignmentPage from './site/teach/AssignmentPage.jsx';
import Reset from './site/teach/Reset.jsx';
import MyCourses from './site/teach/MyCourses.jsx';
import Resources from './site/teach/Resources.jsx';
import CourseEditor from './site/teach/CourseEditor.jsx';
// Fonts ship with the site (no request to a font service).
import '@fontsource-variable/oxanium/wght.css';
import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import './site/site.css';

// Tiny path router. Cloudflare serves index.html for any address that is not a real file
// (wrangler.jsonc: not_found_handling), so this also runs on a direct visit.
//   /                            home
//   /courses                     every course, by subject
//   /courses/<course>            a course's syllabus
//   /chapters                    every chapter (?subject=, ?kind=, ?built=, ?q= are optional filters)
//   /chapters/<chapter>          one chapter, played in the page (?course= says which course it was opened from)
//   /a/<code>                    an assignment: the chapter, with the result sent to the teacher
//   /teach                       a teacher's page: sign in, grading key, assignments
//   /teach/courses               a teacher's own courses
//   /teach/courses/<id|new>      edit one (?from=<course> starts from a catalog course)
//   /teach/resources/<chapter>   a chapter's teacher materials (lecture files, answer keys)
//   /teach/<assignment>          the grader for one assignment
//   /teach/reset                 where a password-reset email's link lands
// The old addresses (/worlds, /worlds/<track>/<world>) move to the new ones.
// Links are plain <a> tags, so every page change is a normal page load.
const path = window.location.pathname.replace(/\/+$/, '') || '/';
const OLD_TRACKS = { networking: 'it-networking', 'computer-science': 'computer-science' };
let m;
if (path === '/worlds') {
  const t = OLD_TRACKS[new URLSearchParams(window.location.search).get('track')];
  window.location.replace(t ? `/chapters?subject=${t}` : '/chapters');
} else if ((m = path.match(/^\/worlds\/[\w-]+\/([\w-]+)$/))) {
  window.location.replace(`/chapters/${m[1]}`);
}
let page = <NotFound />;
if (path === '/') page = <Landing />;
else if (path === '/courses') page = <Courses />;
else if ((m = path.match(/^\/courses\/([\w-]+)$/))) page = <CoursePage slug={m[1]} />;
else if (path === '/chapters') page = <Chapters />;
else if ((m = path.match(/^\/chapters\/([\w-]+)$/))) page = <ChapterPage slug={m[1]} />;
else if ((m = path.match(/^\/a\/([A-Za-z0-9]{4,12})$/))) page = <AssignmentPage code={m[1].toUpperCase()} />;
else if (path === '/teach') page = <Teach />;
else if (path === '/teach/reset') page = <Reset />;
else if (path === '/teach/courses') page = <MyCourses />;
else if ((m = path.match(/^\/teach\/resources\/([\w-]+)$/))) page = <Resources slug={m[1]} />;
else if ((m = path.match(/^\/teach\/courses\/(\d+|new)$/))) page = <CourseEditor id={m[1]} />;
else if ((m = path.match(/^\/teach\/(\d+)$/))) page = <Grader id={m[1]} />;

createRoot(document.getElementById('root')).render(page);

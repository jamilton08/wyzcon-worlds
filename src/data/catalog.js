/**
 * THE CATALOG: subjects → courses → journeys → chapters.
 *
 *   src/data/subjects.js        the four subjects
 *   src/data/chapters/*.js      every chapter, built or planned. A chapter can sit in many courses.
 *   src/data/courses/*.js       one file per course: its syllabus and its journeys.
 *                               Start one with: npm run new-course -- <slug> <subject> "<Title>"
 *
 * Pages: /courses, /courses/<course> (the syllabus), /chapters, /chapters/<chapter>.
 * A teacher's own course (from the API) has the same shape as a course file, so the same
 * helpers read both. `npm run check` catches broken links between these files.
 */
import { SUBJECTS } from './subjects.js';
import { CHAPTERS } from './chapters/index.js';
import { COURSES } from './courses/index.js';

export { SUBJECTS, CHAPTERS, COURSES };

export const KINDS = {
  walk: { label: 'Walkable world', blurb: 'Make a character and walk the map. The work happens at desks, racks and doors.' },
  lab: { label: 'Lab', blurb: 'One screen of hands-on work: cable it, configure it, code it, fix it.' },
};

/**
 * Teacher materials for a chapter: lecture files and answer keys. A chapter lists them as
 *   resources: [{ file: 'lecture.html', title: 'Lecture slides', kind: 'lecture' }, ...]
 * and the files themselves live in R2 at teachers/<chapter slug>/<file>, never in git or in
 * public/. Only a signed-in teacher can fetch them (worker/index.js). The titles are public.
 */
export const RESOURCE_KINDS = { lecture: 'Lecture', key: 'Answer key', handout: 'Handout', other: 'Material' };
export const resourceUrl = (ch, r) => `/teacher-files/${ch.slug}/${r.file}`;
export const resourcesHref = (ch, r) => `/teach/resources/${ch.slug}${r ? `?file=${encodeURIComponent(r.file)}` : ''}`;

/** The four chapters shown first on the home page. They are also the four doors in public/town.html. */
export const FEATURED = ['home-network-setup', 'manolo-house-network', 'seized-drive-forensics', 'save-point-build-a-game'];

/**
 * The billboard at the top of /chapters and /courses: one chapter and the course it belongs to,
 * shown with that course's screens floating beside it. Keep the label honest: when a newer
 * world ships, point this at it (or change the label).
 */
export const SPOTLIGHT = { chapter: 'inside-the-cloud', course: 'networking-fundamentals', label: 'Newest world' };

/** What is coming, shown on the home page. Keep this honest: move a line out when it ships. */
export const COMING = [
  { title: 'Algebra I', text: 'Walkable worlds with checked steps and a step-by-step calculator.' },
  { title: 'Data science', text: 'Cleaning, charting and questioning data, and what AI does with it.' },
  { title: 'More tech chapters', text: 'The networking, security and computer science courses keep growing.' },
];

/* ---------- lookups ---------- */

const bySlug = new Map(CHAPTERS.map((c) => [c.slug, c]));
const byFile = new Map(CHAPTERS.filter((c) => c.file).map((c) => [c.file, c]));

export const subjectBySlug = (slug) => SUBJECTS.find((s) => s.slug === slug) || null;
export const courseBySlug = (slug) => COURSES.find((c) => c.slug === slug) || null;
export const chapterBySlug = (slug) => bySlug.get(slug) || null;
/** An assignment stores a chapter's `file` ("networking/home-network-setup"). A bare slug works too. */
export const chapterByRef = (ref) => { const s = String(ref || ''); return byFile.get(s) || bySlug.get(s.split('/').pop()) || null; };

export const isLive = (ch) => Boolean(ch && ch.status === 'live');
/** A draft is a world being built: it has a file but students never see it (see draftsShown). */
export const isDraft = (ch) => Boolean(ch && ch.status === 'draft');
/** Whether the chapter page shows the world: every live chapter, and drafts while drafts are showing. */
export const isPlayable = (ch) => isLive(ch) || (isDraft(ch) && Boolean(ch.file) && draftsShown());
export const chapterHref = (ch, course) => `/chapters/${ch.slug}${course && course.slug ? `?course=${encodeURIComponent(course.slug)}` : ''}`;
export const chapterFile = (ch) => `/world-files/${ch.file}.html`;
export const chapterShot = (ch) => `/shots/${ch.slug}.jpg`;
export const courseHref = (course) => `/courses/${course.slug}`;
export const liveChapters = () => CHAPTERS.filter(isLive);

/* ---------- drafts ---------- */

/**
 * Draft courses (and planned chapters no visible course lists) show in `npm run dev`,
 * or on the live site after visiting any page with ?drafts=1. ?drafts=0 hides them again.
 */
export function draftsShown() {
  if (typeof window === 'undefined') return false;
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.get('drafts') === '1') sessionStorage.setItem('wyz:drafts', '1');
    if (q.get('drafts') === '0') sessionStorage.removeItem('wyz:drafts');
    return Boolean(import.meta.env && import.meta.env.DEV) || sessionStorage.getItem('wyz:drafts') === '1';
  } catch { return false; }
}

const slugOf = (item) => (typeof item === 'string' ? item : item && item.chapter);

export const visibleCourses = () => { const d = draftsShown(); return COURSES.filter((c) => c.status === 'live' || d); };

/** Chapters students can see: every built one, plus planned ones that a visible course lists. Drafts only while drafts are showing. */
export function visibleChapters() {
  if (draftsShown()) return CHAPTERS;
  const listed = new Set(visibleCourses().flatMap((c) => c.journeys.flatMap((j) => j.chapters.map(slugOf))));
  return CHAPTERS.filter((c) => isLive(c) || (!isDraft(c) && listed.has(c.slug)));
}

/* ---------- reading a course ---------- */

const paragraphs = (v) => (Array.isArray(v) ? v : String(v || '').split(/\n\s*\n/)).map((s) => String(s).trim()).filter(Boolean);
const lines = (v) => (Array.isArray(v) ? v : String(v || '').split('\n')).map((s) => String(s).trim()).filter(Boolean);

/**
 * A course with its chapters looked up. Works for a course file and for a teacher's own course.
 * Each journey gets `items`: [{ slug, beat, chapter }] where chapter is null if the slug is unknown.
 */
export function normalizeCourse(raw) {
  const journeys = (raw.journeys || []).map((j, i) => ({
    ...j,
    id: j.id || `journey-${i + 1}`,
    items: (j.chapters || []).map((item) => {
      const slug = slugOf(item);
      return { slug, beat: typeof item === 'string' ? '' : String(item.beat || ''), chapter: chapterBySlug(slug) };
    }),
  }));
  return {
    ...raw,
    overview: paragraphs(raw.overview),
    outcomes: lines(raw.outcomes),
    credits: lines(raw.credits),
    standards: Array.isArray(raw.standards) ? raw.standards : [],
    journeys,
  };
}

/** Counts for a normalized course. A chapter listed twice counts once. */
export function courseStats(course) {
  const chapters = [...new Map(course.journeys.flatMap((j) => j.items).filter((i) => i.chapter).map((i) => [i.slug, i.chapter])).values()];
  const live = chapters.filter(isLive);
  return { journeys: course.journeys.length, chapters: chapters.length, live: live.length, minutes: live.reduce((n, c) => n + (c.minutes || 0), 0) };
}

/** For each standard the course lists, the chapters in the course that tag it. */
export function coverage(course) {
  const chapters = [...new Map(course.journeys.flatMap((j) => j.items).filter((i) => i.chapter).map((i) => [i.slug, i.chapter])).values()];
  return course.standards.map((s) => ({ ...s, chapters: chapters.filter((c) => (c.standards || []).includes(s.code)) }));
}

/** Every chapter of a normalized course in order, journey by journey. */
export const courseSequence = (course) => course.journeys.flatMap((j) => j.items.map((item, index) => ({ ...item, journey: j, index, of: j.items.length })));

/** Where a chapter sits: every visible course that lists it. */
export function placements(slug) {
  return visibleCourses().map(normalizeCourse).flatMap((course) => courseSequence(course).filter((x) => x.slug === slug).map((x) => ({ ...x, course })));
}

export const hours = (min) => {
  const h = Math.floor(min / 60), m = min % 60;
  return [h ? `${h} hour${h === 1 ? '' : 's'}` : '', m ? `${m} minutes` : ''].filter(Boolean).join(' ') || '0 minutes';
};

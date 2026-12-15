#!/usr/bin/env node
/**
 * Start a new walkable world:   npm run new-world -- <subject> <slug> "<Title>"
 *   e.g.                        npm run new-world -- it-networking wifi-detective "The Wi-Fi detective"
 *
 * 1. Copies the template (kit/starters/walkable-world-starter.html) to
 *    public/world-files/<folder>/<slug>.html, with Step 1's id, course and title filled in.
 * 2. Lists it in src/data/chapters/<subject>.js as a draft chapter. Drafts are hidden from
 *    students: you see them in `npm run dev`, or on the site after visiting ?drafts=1.
 *    A chapter already on the map as 'planned' (no file yet) keeps its entry: it becomes a
 *    draft with the new file, and its summary and standards stay.
 *
 * Then open the new file and fill in Steps 1 to 7. The guide is "How to build a Wyzcon world".
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/kits.mjs';
import { SUBJECTS } from '../src/data/subjects.js';
import { CHAPTERS } from '../src/data/chapters/index.js';

/** The folder under public/world-files/ for each subject (networking predates the subject's name). */
const FOLDER = { 'it-networking': 'networking' };

const [subject, slug, ...rest] = process.argv.slice(2);
const title = rest.join(' ').trim();
const stop = (msg) => { console.error(msg); process.exit(1); };
const subjectList = SUBJECTS.map((s) => s.slug).join(', ');
if (!subject || !slug || !title) stop(`Usage: npm run new-world -- <subject> <slug> "<Title>"\nSubjects: ${subjectList}`);
const subj = SUBJECTS.find((s) => s.slug === subject);
if (!subj) stop(`"${subject}" is not a subject. Use one of: ${subjectList}`);
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) stop('The slug must be lowercase words joined by dashes, like wifi-detective.');
const planned = CHAPTERS.find((c) => c.slug === slug && c.status === 'planned' && !c.file);
if (!planned && CHAPTERS.some((c) => c.slug === slug)) stop(`There is already a chapter called "${slug}" in src/data/chapters/.`);
if (planned && planned.subject !== subject) stop(`"${slug}" is planned under ${planned.subject}, not ${subject}.`);

const folder = FOLDER[subject] || subject;
const dir = join(ROOT, 'public', 'world-files', folder);
const file = join(dir, `${slug}.html`);
if (existsSync(file)) stop(`public/world-files/${folder}/${slug}.html already exists.`);
const chapters = join(ROOT, 'src', 'data', 'chapters', `${subject}.js`);
if (!existsSync(chapters)) stop(`src/data/chapters/${subject}.js does not exist.`);

/* 1. the world file */
const js = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const html = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
let world = readFileSync(join(ROOT, 'kit', 'starters', 'walkable-world-starter.html'), 'utf8');
const swaps = [
  ["  id: 'world-template',", `  id: '${slug}',`],
  ["  course: 'starter',", `  course: '${folder}',`],
  ["  title: 'Help desk, day one',", `  title: '${js(title)}',`],
  ["  kicker: 'Wyzcon world template',", `  kicker: '${js(subj.title)}',`],
  ['<title>Help desk, day one — Wyzcon Worlds</title>', `<title>${html(title)} — Wyzcon Worlds</title>`],
];
for (const [from, to] of swaps) {
  if (!world.includes(from)) stop(`The template has changed: could not find ${JSON.stringify(from)}. Update scripts/new-world.mjs.`);
  world = world.replace(from, to);
}
mkdirSync(dir, { recursive: true });
writeFileSync(file, world);

/* 2. the draft chapter */
const entry = `  {
    slug: '${slug}',
    subject: '${subject}',
    status: 'draft',   // only you see it (npm run dev, or ?drafts=1 on the site). See the guide before setting 'live'.
    file: '${folder}/${slug}',
    title: '${js(title)}',
    kind: 'walk',
    summary: 'One or two sentences for the chapter card: what happens and why it matters.',
  },
];
`;
const list = readFileSync(chapters, 'utf8');
if (planned) {
  /* a planned chapter: make it a draft that points at the new file, and keep the rest of its entry */
  const at = list.indexOf(`slug: '${slug}',`), st = list.indexOf("status: 'planned',", at);
  if (at < 0 || st < 0 || list.lastIndexOf('slug:', st) !== at) stop(`Could not find the planned entry for "${slug}" in src/data/chapters/${subject}.js. Set status: 'draft' and file: '${folder}/${slug}' by hand.`);
  writeFileSync(chapters, list.slice(0, st) + `status: 'draft',   // only you see it (npm run dev, or ?drafts=1 on the site). See the guide before setting 'live'.\n    file: '${folder}/${slug}',` + list.slice(st + "status: 'planned',".length));
} else {
  if (!/\n\];\s*$/.test(list)) stop(`src/data/chapters/${subject}.js does not end with "];". Add the chapter by hand.`);
  writeFileSync(chapters, list.replace(/\n\];\s*$/, '\n' + entry));
}

console.log(`Made public/world-files/${folder}/${slug}.html and listed it as a draft in src/data/chapters/${subject}.js.

Next:
  1. Open the new file and fill in Steps 1 to 7 (they are near the end of the file).
  2. npm run dev, then open /chapters/${slug}. A red box on the start screen lists anything
     in the steps that needs fixing.
  3. When it is ready: a card picture at public/shots/${slug}.jpg (960 × 600), then in
     src/data/chapters/${subject}.js set status: 'live' and add minutes, about and skills.
     Put it in a course's journey in src/data/courses/. npm run check says what is missing.`);

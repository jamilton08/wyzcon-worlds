#!/usr/bin/env node
/**
 * Start a new course:   npm run new-course -- <slug> <subject> "<Title>"
 *   e.g.                npm run new-course -- algebra-2 mathematics "Algebra II"
 *
 * Copies src/data/courses/_template.js to src/data/courses/<slug>.js as a draft, fills in the
 * slug, subject and title, and lists it in src/data/courses/index.js. Then open the new file
 * and write the syllabus and journeys. It stays hidden until you set status: 'live'.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/kits.mjs';
import { SUBJECTS } from '../src/data/subjects.js';

const [slug, subject, ...rest] = process.argv.slice(2);
const title = rest.join(' ').trim();
const stop = (msg) => { console.error(msg); process.exit(1); };
if (!slug || !subject || !title) stop('Usage: npm run new-course -- <slug> <subject> "<Title>"\nSubjects: ' + SUBJECTS.map((s) => s.slug).join(', '));
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) stop('The slug must be lowercase words joined by dashes, like algebra-2.');
if (!SUBJECTS.some((s) => s.slug === subject)) stop(`"${subject}" is not a subject. Use one of: ${SUBJECTS.map((s) => s.slug).join(', ')}`);

const dir = join(ROOT, 'src', 'data', 'courses');
const file = join(dir, `${slug}.js`);
if (existsSync(file)) stop(`src/data/courses/${slug}.js already exists.`);

const quoted = title.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const template = readFileSync(join(dir, '_template.js'), 'utf8');
const body = template
  .replace(/^\/\*\*[\s\S]*?\*\/\n/, `/** DRAFT: ${title.replace(/\*\//g, '')}. src/data/courses/_template.js explains every field. */\n`)
  .replace("slug: 'course-slug'", `slug: '${slug}'`)
  .replace("subject: 'mathematics',          // a slug from src/data/subjects.js", `subject: '${subject}',`)
  .replace("title: 'Course title'", `title: '${quoted}'`);
writeFileSync(file, body);

const name = slug.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase()).replace(/^(\d)/, '_$1');
const index = readFileSync(join(dir, 'index.js'), 'utf8')
  .replace(/(\nexport const COURSES)/, `import ${name} from './${slug}.js';\n$1`)
  .replace(/\n\];\s*$/, `\n  ${name},\n];\n`);
writeFileSync(join(dir, 'index.js'), index);

console.log(`Made src/data/courses/${slug}.js (a draft) and listed it in index.js.`);
console.log('Run npm run dev to see it at /courses/' + slug + ', then npm run check before you push.');

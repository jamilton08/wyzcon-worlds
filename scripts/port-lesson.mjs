#!/usr/bin/env node
/**
 * Ports a lesson built on the HSCT kits (TechHub) into a Wyzcon world.
 *
 *   node scripts/port-lesson.mjs <lesson.html> --course networking
 *   node scripts/port-lesson.mjs <lesson.html> --course networking --out some/where.html
 *   node scripts/port-lesson.mjs <lesson.html> --course networking --dry     # report only, write nothing
 *
 * What it does:
 *   1. swaps the inlined HSCT kit block(s) for the current Wyzcon kits in kit/
 *   2. renames the lesson's own calls and hooks: HSCT.x → WYZ.x, HSCTWorld → WYZWorld,
 *      #hsct-result → #wyz-result, --hsct-color → --wyz-color, hsct:merged → wyz:merged
 *   3. rewrites the few lines of school wording every TechHub lesson carries (the page
 *      title, "on HSCT TechHub", "submit it in Google Classroom")
 *   4. sets the world's course to --course
 *   5. prints every line that still names a school, a teacher or a classroom system, so
 *      a person can rewrite it. The script never guesses at those.
 *
 * Output: public/world-files/<course>/<world id>.html unless --out is given.
 * Exit code 0 when clean, 2 when there are lines to review (the file is still written).
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { ROOT, KITS, findBlock, blockFor, rel } from './lib/kits.mjs';

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(`--${name}`); return i < 0 ? null : args[i + 1]; };
const dry = args.includes('--dry');
const course = flag('course');
const outArg = flag('out');
const input = args.find((a, i) => !a.startsWith('--') && !['--course', '--out'].includes(args[i - 1]));
if (!input || !course || !/^[a-z0-9-]+$/.test(course)) {
  console.error('usage: node scripts/port-lesson.mjs <lesson.html> --course <course-slug> [--out file] [--dry]');
  process.exit(1);
}

let html = readFileSync(resolve(input), 'utf8');

/* 1. kits: cut the old blocks out first so step 2 never touches kit code */
const HOLE = (tag) => `\u0000WYZ-${tag}-BLOCK\u0000`;
const found = [];
for (const k of KITS) {
  const b = findBlock(html, 'HSCT', k.tag) || findBlock(html, 'WYZ', k.tag);
  if (!b) continue;
  const had = (html.slice(b.bodyStart, b.bodyEnd).match(/var KIT = '([^']+)'/) || html.slice(b.bodyStart, b.bodyEnd).match(/version: '([^']+)' \};/) || [])[1] || '?';
  html = html.slice(0, b.start) + HOLE(k.tag) + html.slice(b.end);
  found.push(`${k.name} ${had} → ${k.version}`);
}
if (!found.length) { console.error(`${input}: no HSCT KIT markers found. Is this a kit lesson?`); process.exit(1); }

/* 2 + 3. the lesson's own code and words */
const RULES = [
  [/(—|-)\s*HSCT\s*<\/title>/g, '$1 Wyzcon Worlds</title>'],
  [/HSCT TechHub/g, 'Wyzcon Worlds'],
  [/HSCT LESSON KIT/g, 'WYZCON LESSON KIT'],
  [/HSCT WORLD KIT/g, 'WYZCON WORLD KIT'],
  [/HSCT LESSON:/g, 'WYZCON WORLD:'],
  [/\bHSCT result\b/g, 'Wyzcon result'],
  [/download a result file and submit it in Google Classroom/g, 'see your score, and if your teacher assigned this world you download a result file to turn in'],
  [/download a result file for Google Classroom/g, 'see your score, and if your teacher assigned this world you download a result file to turn in'],
  [/\bHSCTWorld\b/g, 'WYZWorld'],
  [/\bHSCT_API\b/g, 'WYZ_API'],
  [/\bwindow\.HSCT\b/g, 'window.WYZ'],
  [/\bHSCT\./g, 'WYZ.'],
  [/\bhsct([-:])/g, 'wyz$1'],
  [/\.hsctsave\b/g, '.wyzsave'],
  [/\.hsct\b/g, '.wyz'],
];
const counts = {};
for (const [re, to] of RULES) html = html.replace(re, (...m) => { counts[re.source] = (counts[re.source] || 0) + 1; return to.replace('$1', m[1] ?? ''); });

/* 4. course */
const lessonCall = html.match(/WYZ\.lesson\(\{[\s\S]*?\}\)/);
if (!lessonCall) { console.error(`${input}: no HSCT.lesson({...}) call found.`); process.exit(1); }
const id = (lessonCall[0].match(/\bid:\s*'([^']+)'/) || [])[1];
if (!id) { console.error(`${input}: the lesson call has no id.`); process.exit(1); }
const withCourse = /\bcourse:\s*'[^']*'/.test(lessonCall[0])
  ? lessonCall[0].replace(/\bcourse:\s*'[^']*'/, `course: '${course}'`)
  : lessonCall[0].replace(/\}\)$/, `, course: '${course}' })`);
html = html.replace(lessonCall[0], withCourse);

/* kits back in, and the pieces every world carries (the look) before the block they name */
for (const k of KITS) {
  if (html.includes(HOLE(k.tag))) html = html.replace(HOLE(k.tag), () => blockFor(k));
  else if (k.before && html.includes(HOLE(k.before))) { html = html.replace(HOLE(k.before), () => `${blockFor(k)}\n\n${HOLE(k.before)}`); found.push(`${k.name} added ${k.version}`); }
}

/* 5. what a person still has to look at: every line outside the kit blocks */
const WATCH = /\bHSCT\b|hsct|TechHub|Classroom|\bMr\.? ?Cruz\b|\bMr\.? ?O\b|Ocansey|Cordero|Garces|Room 333|High School of Computers/;
const lineOf = (offset) => html.slice(0, offset).split('\n').length;
const kitLines = KITS.map((k) => findBlock(html, 'WYZ', k.tag)).filter(Boolean).map((b) => [lineOf(b.start), lineOf(b.end)]);
const review = [];
html.split('\n').forEach((line, i) => {
  const n = i + 1;
  if (kitLines.some(([a, z]) => n >= a && n <= z)) return;
  const m = line.match(WATCH);
  if (m) review.push({ line: n, word: m[0], text: line.slice(Math.max(0, m.index - 60), m.index + 80).trim() });
});

const out = outArg ? resolve(outArg) : join(ROOT, 'public', 'world-files', course, `${id}.html`);
if (!dry) { mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, html); }

console.log(`${dry ? 'would write' : 'wrote'} ${rel(out)}  (${(html.length / 1024).toFixed(0)} KB)`);
console.log(`  kits: ${found.join(' · ')}`);
console.log(`  world id: ${id} · course: ${course}`);
console.log(`  renamed: ${Object.values(counts).reduce((a, b) => a + b, 0)} places`);
if (review.length) {
  console.log(`  REVIEW ${review.length} line(s) that still name a school, a teacher or a classroom system:`);
  for (const r of review.slice(0, 40)) console.log(`    line ${r.line} [${r.word}]  …${r.text}…`);
  if (review.length > 40) console.log(`    …and ${review.length - 40} more`);
  process.exitCode = 2;
} else {
  console.log('  clean: nothing left that names a school, a teacher or a classroom system');
}

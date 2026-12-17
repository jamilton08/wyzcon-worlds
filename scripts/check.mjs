#!/usr/bin/env node
/**
 * npm run check: the things that break quietly.
 *
 *   1. Every world file, both starters and the town carry the current kits.
 *   2. Every built chapter has its HTML file and its card picture, and every HTML file in
 *      public/world-files belongs to a built or draft chapter. A draft needs only its file.
 *      (npm run new-world makes a draft.)
 *   3. Chapter and course slugs are unique, each has the fields the site reads, and every
 *      chapter a course lists exists. Every course file is listed in src/data/courses/index.js.
 *   4. Every door in public/town.html, and every FEATURED slug, points at a built chapter.
 *   5. The 3D view's files are in place. Every Rig release is whole and unedited, and every
 *      bench question opens a lab its release has.
 *   6. No private key has been left in the repo.
 *
 * It runs before every build (see package.json), so a broken catalog cannot ship.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { ROOT, rel } from './lib/kits.mjs';
import { CHAPTERS, COURSES, FEATURED, KINDS, RESOURCE_KINDS, SUBJECTS, chapterFile, chapterShot } from '../src/data/catalog.js';

const problems = [];
const bad = (msg) => problems.push(msg);
const pub = (p) => join(ROOT, 'public', p);

/* 1. kits */
const kits = spawnSync(process.execPath, [join(ROOT, 'scripts', 'update-kit.mjs'), '--check'], { encoding: 'utf8' });
if (kits.status !== 0) bad('Some files carry an old kit. Run: npm run kits\n' + (kits.stdout || '').split('\n').filter((l) => /^(old|stale|differs|needs)/i.test(l.trim())).join('\n'));

/* 2 and 3. the catalog */
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const subjects = new Set(SUBJECTS.map((x) => x.slug));
const chapters = new Map();
const listed = new Set();
for (const ch of CHAPTERS) {
  const where = `chapter ${ch.slug || '(no slug)'}`;
  if (!SLUG.test(ch.slug || '')) bad(`${where}: slug must be lowercase words joined by dashes`);
  if (chapters.has(ch.slug)) bad(`${where}: the slug is used twice`);
  chapters.set(ch.slug, ch);
  if (!subjects.has(ch.subject)) bad(`${where}: subject "${ch.subject}" is not in src/data/subjects.js`);
  if (!['live', 'planned', 'draft'].includes(ch.status)) bad(`${where}: status must be "live", "draft" or "planned"`);
  if (!KINDS[ch.kind]) bad(`${where}: kind "${ch.kind}" is not one of ${Object.keys(KINDS).join(', ')}`);
  for (const f of ['title', 'summary']) if (!String(ch[f] || '').trim()) bad(`${where}: "${f}" is empty`);
  if (ch.standards && !Array.isArray(ch.standards)) bad(`${where}: "standards" must be a list of codes`);
  if (ch.resources !== undefined) {
    if (!Array.isArray(ch.resources)) bad(`${where}: "resources" must be a list`);
    else {
      const seen = new Set();
      for (const r of ch.resources) {
        if (!r || !/^[A-Za-z0-9][A-Za-z0-9._-]*\.[a-z0-9]+$/.test(r.file || '')) bad(`${where}: a resource needs file: a plain file name like "answer-key.html" (no folders or spaces)`);
        if (!String((r && r.title) || '').trim()) bad(`${where}: resource "${r && r.file}" needs a title`);
        if (r && r.kind && !RESOURCE_KINDS[r.kind]) bad(`${where}: resource kind "${r.kind}" is not one of ${Object.keys(RESOURCE_KINDS).join(', ')}`);
        if (r && seen.has(r.file)) bad(`${where}: resource file "${r.file}" is listed twice`);
        if (r) seen.add(r.file);
      }
    }
  }
  if (ch.status === 'draft') {
    if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(ch.file || '')) { bad(`${where}: a draft needs file: "<folder>/<name>"`); continue; }
    listed.add(chapterFile(ch));
    if (!existsSync(pub(chapterFile(ch)))) bad(`${where}: missing file public${chapterFile(ch)}`);
    continue;
  }
  if (ch.status !== 'live') continue;
  if (!(Number.isInteger(ch.minutes) && ch.minutes > 0)) bad(`${where}: minutes must be a whole number`);
  if (!String(ch.about || '').trim()) bad(`${where}: "about" is empty`);
  if (!Array.isArray(ch.skills) || !ch.skills.length) bad(`${where}: "skills" needs at least one entry`);
  if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(ch.file || '')) { bad(`${where}: a built chapter needs file: "<folder>/<name>"`); continue; }
  const file = chapterFile(ch), shot = chapterShot(ch);
  listed.add(file);
  if (!existsSync(pub(file))) bad(`${where}: missing file public${file}`);
  else if (!/WYZ KIT START/.test(readFileSync(pub(file), 'utf8'))) bad(`${where}: public${file} does not carry the Wyzcon kit (port it with scripts/port-lesson.mjs)`);
  if (!existsSync(pub(shot))) bad(`${where}: missing card picture public${shot}`);
}
const filesDir = pub('world-files');
if (existsSync(filesDir)) {
  for (const t of readdirSync(filesDir)) {
    const dir = join(filesDir, t);
    if (!statSync(dir).isDirectory()) continue;
    for (const f of readdirSync(dir)) {
      if (f.endsWith('.html') && !listed.has(`/world-files/${t}/${f}`)) bad(`public/world-files/${t}/${f} is not the file of any built chapter, so no page links to it`);
    }
  }
}

const courseSlugs = new Set();
const inACourse = new Set();
for (const c of COURSES) {
  const where = `course ${c.slug || '(no slug)'}`;
  if (!SLUG.test(c.slug || '')) bad(`${where}: slug must be lowercase words joined by dashes`);
  if (courseSlugs.has(c.slug)) bad(`${where}: the slug is used twice`);
  courseSlugs.add(c.slug);
  if (!subjects.has(c.subject)) bad(`${where}: subject "${c.subject}" is not in src/data/subjects.js`);
  if (!['live', 'draft'].includes(c.status)) bad(`${where}: status must be "live" or "draft"`);
  for (const f of ['title', 'summary']) if (!String(c[f] || '').trim()) bad(`${where}: "${f}" is empty`);
  if (!Array.isArray(c.journeys) || !c.journeys.length) { bad(`${where}: needs at least one journey`); continue; }
  const ids = new Set();
  let built = 0;
  for (const j of c.journeys) {
    const jw = `${where} / journey ${j.id || '(no id)'}`;
    if (!SLUG.test(j.id || '')) bad(`${jw}: id must be lowercase words joined by dashes`);
    if (ids.has(j.id)) bad(`${jw}: the id is used twice in this course`);
    ids.add(j.id);
    if (!String(j.title || '').trim()) bad(`${jw}: "title" is empty`);
    if (!Array.isArray(j.chapters)) { bad(`${jw}: "chapters" must be a list`); continue; }
    if (c.status === 'live' && !j.chapters.length) bad(`${jw}: a live course cannot have an empty journey`);
    for (const item of j.chapters) {
      const slug = typeof item === 'string' ? item : item && item.chapter;
      const ch = chapters.get(slug);
      if (!ch) { bad(`${jw}: lists "${slug}", which is not a chapter`); continue; }
      if (c.status === 'live') inACourse.add(slug);
      if (ch.status === 'live') built += 1;
    }
  }
  if (c.status === 'live' && !built) bad(`${where}: a live course needs at least one built chapter`);
  const codes = new Set((c.standards || []).map((s) => s.code));
  if ((c.standards || []).some((s) => !s.code || !s.text)) bad(`${where}: every standard needs a code and a text`);
  if (codes.size !== (c.standards || []).length) bad(`${where}: a standard code is listed twice`);
}
const courseFiles = readdirSync(join(ROOT, 'src', 'data', 'courses')).filter((f) => f.endsWith('.js') && !f.startsWith('_') && f !== 'index.js');
const indexText = readFileSync(join(ROOT, 'src', 'data', 'courses', 'index.js'), 'utf8');
for (const f of courseFiles) if (!indexText.includes(`'./${f}'`)) bad(`src/data/courses/${f} is not imported in src/data/courses/index.js, so the site never shows it`);
const loose = CHAPTERS.filter((ch) => ch.status === 'live' && !inACourse.has(ch.slug)).map((ch) => ch.slug);

// Teacher materials belong in R2 (teachers/), where only a signed-in teacher can fetch them.
for (const dir of ['teacher-files', 'teachers']) if (existsSync(pub(dir))) bad(`public/${dir}/ exists: anything in public/ is open to everyone. Teacher materials go in the R2 bucket under teachers/ (see README).`);

/* 4. doors and featured */
const town = readFileSync(pub('town.html'), 'utf8');
const doors = [...town.matchAll(/href:\s*'\/chapters\/([^']+)'/g)].map((m) => m[1]);
if (!doors.length) bad('public/town.html: found no doors (looked for href: \'/chapters/...\')');
for (const d of doors) if (!(chapters.get(d) && chapters.get(d).status === 'live')) bad(`public/town.html: a door opens /chapters/${d}, which is not a built chapter`);
for (const slug of FEATURED) if (!(chapters.get(slug) && chapters.get(slug).status === 'live')) bad(`FEATURED lists "${slug}", which is not a built chapter`);

/* 4b. the 3D view: its renderer, and three.js copied in beside it by `npm install` */
for (const f of ['kit3d/wyz-world-3d.js', 'kit3d/vendor/three.module.min.js', 'kit3d/vendor/three.core.min.js']) {
  if (!existsSync(pub(f))) bad(`public/${f} is missing${f.includes('vendor') ? '. Run: npm install (it copies three.js into place)' : ''}`);
}

/* 4c. Rig releases (public/rig/v<version>/): every file a release's manifest lists is there and
   unchanged, and every bench question in a world names a lab its release has. A release is
   copied in whole from the wyzcon-rig repo (`pnpm release` there) and never edited here. */
const rigDir = pub('rig');
const rigLabs = new Map();
if (existsSync(rigDir)) {
  for (const v of readdirSync(rigDir)) {
    const dir = join(rigDir, v);
    if (!statSync(dir).isDirectory()) continue;
    const where = `public/rig/${v}`;
    if (!existsSync(join(dir, 'manifest.json'))) { bad(`${where}: no manifest.json. Copy the whole release folder from wyzcon-rig.`); continue; }
    const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
    if (`v${manifest.version}` !== v) bad(`${where}: the manifest says version ${manifest.version}, so the folder should be v${manifest.version}`);
    if (manifest.dirty) bad(`${where}: this release was cut from changes that were never committed (the manifest says dirty). Commit in wyzcon-rig, run pnpm release and copy it again.`);
    for (const f of manifest.files || []) {
      const path = join(dir, f.path);
      if (!existsSync(path)) { bad(`${where}/${f.path} is missing`); continue; }
      const hash = createHash('sha256').update(readFileSync(path)).digest('hex');
      if (hash !== f.sha256) bad(`${where}/${f.path} is not the file the release shipped. Releases are never edited: copy the folder again, or publish a new version.`);
    }
    rigLabs.set(`/rig/${v}/`, new Set((manifest.files || []).map((f) => (f.path.match(/^scenarios\/(.+)\.json$/) || [])[1]).filter((id) => id && id !== 'index')));
  }
}
const benchToolbox = existsSync(pub('toolbox/wyz-bench.js')) ? readFileSync(pub('toolbox/wyz-bench.js'), 'utf8') : '';
const newestRig = (benchToolbox.match(/var NEWEST = '([^']+)'/) || [])[1];
if (benchToolbox && !rigLabs.has(newestRig)) bad(`public/toolbox/wyz-bench.js opens ${newestRig || '(no release)'}, which is not a release in public/rig/`);
for (const file of listed) {
  if (!existsSync(pub(file))) continue;
  const text = readFileSync(pub(file), 'utf8');
  const benches = [...text.matchAll(/kind:\s*'bench'[^}]*?lab:\s*'([^']+)'/g)].map((m) => m[1]);
  if (!benches.length) continue;
  if (!/<script src="\/toolbox\/wyz-bench\.js"><\/script>/.test(text)) bad(`public${file}: has bench questions but does not load /toolbox/wyz-bench.js`);
  const pinned = (text.match(/window\.WYZ_RIG_URL\s*=\s*'([^']+)'/) || [])[1];
  if (!pinned) bad(`public${file}: has bench questions but does not pin its Rig release (window.WYZ_RIG_URL = '/rig/v…/')`);
  const labs = rigLabs.get(pinned || newestRig);
  if (!labs) { if (pinned) bad(`public${file}: pins ${pinned}, which is not a release in public/rig/`); continue; }
  for (const lab of benches) if (!labs.has(lab)) bad(`public${file}: a bench question opens "${lab}", which is not a lab in ${pinned || newestRig} (it has: ${[...labs].join(', ')})`);
}

/* 5. private keys */
const SKIP = new Set(['node_modules', 'dist', '.git']);
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) { walk(p); continue; }
    if (/private[-_]?key/i.test(name) || /\.pem$/i.test(name)) { bad(`${rel(p)}: looks like a private key file. Keep it out of the repo.`); continue; }
    if (st.size < 200000 && /\.(jwk|json|js|mjs|jsx|html|md|txt|env)$/i.test(name) && !p.includes(join('public', 'world-files'))) {
      const text = readFileSync(p, 'utf8');
      // A private RSA key as a JWK has a long "d" (the fields can come in any order).
      const jwkPrivate = /"kty"\s*:\s*"RSA"/.test(text) && /"d"\s*:\s*"[\w-]{100,}"/.test(text);
      if (jwkPrivate || /-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(text)) bad(`${rel(p)}: contains a private key`);
    }
  }
})(ROOT);

if (problems.length) {
  console.error(`\n${problems.length} problem${problems.length === 1 ? '' : 's'}:\n`);
  for (const p of problems) console.error('  - ' + p);
  console.error('');
  process.exit(1);
}
const live = CHAPTERS.filter((c) => c.status === 'live').length;
const liveCourses = COURSES.filter((c) => c.status === 'live').length;
console.log(`Catalog is sound: ${CHAPTERS.length} chapters (${live} built), ${COURSES.length} courses (${liveCourses} live), ${doors.length} town doors, kits current, ${rigLabs.size} Rig release${rigLabs.size === 1 ? '' : 's'}.`);
if (loose.length) console.log(`Note: these built chapters are in no live course yet: ${loose.join(', ')}`);

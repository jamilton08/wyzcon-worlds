#!/usr/bin/env node
/**
 * npm run check: the things that break quietly.
 *
 *   1. Every world file, both starters and the town carry the current kits.
 *   2. Every world in src/data/worlds.js has its HTML file and its card picture,
 *      and every HTML file in public/world-files is listed in the catalog.
 *   3. World slugs are unique, and each world has the fields the site reads.
 *   4. Every door in public/town.html, and every FEATURED slug, points at a real world.
 *   5. The 3D view's files are in place.
 *   6. No private key has been left in the repo.
 *
 * It runs before every build (see package.json), so a broken catalog cannot ship.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, rel } from './lib/kits.mjs';
import { FEATURED, KINDS, TRACKS, allWorlds, worldFile, worldHref, worldShot } from '../src/data/worlds.js';

const problems = [];
const bad = (msg) => problems.push(msg);
const pub = (p) => join(ROOT, 'public', p);

/* 1. kits */
const kits = spawnSync(process.execPath, [join(ROOT, 'scripts', 'update-kit.mjs'), '--check'], { encoding: 'utf8' });
if (kits.status !== 0) bad('Some files carry an old kit. Run: npm run kits\n' + (kits.stdout || '').split('\n').filter((l) => /^(old|stale|differs|needs)/i.test(l.trim())).join('\n'));

/* 2 and 3. the catalog */
const worlds = allWorlds();
const seen = new Map();
const listed = new Set();
for (const { track, unit, world } of worlds) {
  const where = `${track.slug} / ${unit.id} / ${world.slug || '(no slug)'}`;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(world.slug || '')) bad(`${where}: slug must be lowercase words joined by dashes`);
  if (seen.has(world.slug)) bad(`${where}: the slug is also used in ${seen.get(world.slug)}`);
  seen.set(world.slug, where);
  if (!KINDS[world.kind]) bad(`${where}: kind "${world.kind}" is not one of ${Object.keys(KINDS).join(', ')}`);
  if (!(Number.isInteger(world.minutes) && world.minutes > 0)) bad(`${where}: minutes must be a whole number`);
  for (const f of ['title', 'summary', 'about']) if (!String(world[f] || '').trim()) bad(`${where}: "${f}" is empty`);
  if (!Array.isArray(world.skills) || !world.skills.length) bad(`${where}: "skills" needs at least one entry`);
  const file = worldFile(track, world), shot = worldShot(world);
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
      if (f.endsWith('.html') && !listed.has(`/world-files/${t}/${f}`)) bad(`public/world-files/${t}/${f} is not in src/data/worlds.js, so no page links to it`);
    }
  }
}

/* 4. doors and featured */
const hrefs = new Set(worlds.map(({ track, world }) => worldHref(track, world)));
const town = readFileSync(pub('town.html'), 'utf8');
const doors = [...town.matchAll(/href:\s*'(\/worlds\/[^']+)'/g)].map((m) => m[1]);
if (!doors.length) bad('public/town.html: found no doors (looked for href: \'/worlds/...\')');
for (const d of doors) if (!hrefs.has(d)) bad(`public/town.html: a door opens ${d}, which is not in the catalog`);
for (const slug of FEATURED) if (!seen.has(slug)) bad(`FEATURED lists "${slug}", which is not in the catalog`);

/* 4b. the 3D view: its renderer, and three.js copied in beside it by `npm install` */
for (const f of ['kit3d/wyz-world-3d.js', 'kit3d/vendor/three.module.min.js', 'kit3d/vendor/three.core.min.js']) {
  if (!existsSync(pub(f))) bad(`public/${f} is missing${f.includes('vendor') ? '. Run: npm install (it copies three.js into place)' : ''}`);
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
console.log(`Catalog is sound: ${worlds.length} worlds in ${TRACKS.length} tracks, ${doors.length} town doors, kits current.`);

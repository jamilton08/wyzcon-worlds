#!/usr/bin/env node
/**
 * Re-copies kit/wyz-look.js, kit/wyz-lesson.js and kit/wyz-world.js into every
 * world that inlines them (between the WYZ LOOK / WYZ KIT / WYZ WORLD START and
 * END marker comments), so a kit upgrade reaches every world without touching
 * the world's own code. A world with the lesson kit but no look gets the look
 * added before the lesson kit.
 *
 *   node scripts/update-kit.mjs                     # every world under public/world-files, the starters in kit/starters, and public/town.html
 *   node scripts/update-kit.mjs path/to/world.html  # just these
 *   node scripts/update-kit.mjs --check             # list files and their kit versions, change nothing
 *                                                   # (exits 1 if any world is behind: use it in CI)
 *
 * A file with no markers is left alone and reported.
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, KITS, findBlock, blockFor, rel } from './lib/kits.mjs';

const args = process.argv.slice(2);
const check = args.includes('--check');
let files = args.filter((a) => !a.startsWith('--'));
if (!files.length) {
  const walk = (d) => (existsSync(d) ? readdirSync(d) : []).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : []; });
  files = [...walk(join(ROOT, 'public', 'world-files')), ...walk(join(ROOT, 'kit', 'starters')), join(ROOT, 'public', 'town.html')].filter((f) => existsSync(f));
}

let changed = 0, skipped = 0, behind = 0;
for (const f of files) {
  let src = readFileSync(f, 'utf8');
  const notes = [];
  let touched = false;
  for (const k of KITS) {
    const b = findBlock(src, 'WYZ', k.tag);
    if (!b) {
      // A piece every world should carry (the look) goes in before the block it names.
      const host = k.before && findBlock(src, 'WYZ', k.before);
      if (!host) continue;
      if (check) { behind++; notes.push(`${k.name} missing`); continue; }
      src = src.slice(0, host.start) + blockFor(k) + '\n\n' + src.slice(host.start);
      touched = true; notes.push(`${k.name} added ${k.version}`);
      continue;
    }
    const have = (src.slice(b.bodyStart, b.bodyEnd).match(k.ver) || [])[1] || '—';
    const next = src.slice(0, b.start) + blockFor(k) + src.slice(b.end);
    const same = next === src;
    if (check) { if (!same) behind++; notes.push(`${k.name} ${have}${same ? '' : ' (differs from kit/)'}`); continue; }
    if (!same) { src = next; touched = true; notes.push(`${k.name} ${have} → ${k.version}`); } else notes.push(`${k.name} ${have}`);
  }
  if (!notes.length) { console.log(`skip   ${rel(f)}  (no kit markers)`); skipped++; continue; }
  if (touched) { writeFileSync(f, src); changed++; }
  console.log(`${check ? 'ok    ' : touched ? 'update' : 'same  '} ${rel(f)}  ${notes.join(' · ')}`);
}
const kits = KITS.map((k) => `${k.name} ${k.version}`).join(', ');
if (check) { console.log(`\n${behind ? behind + ' kit block(s) differ from kit/. Run: node scripts/update-kit.mjs' : 'Every world carries the current kits.'} (${kits})`); process.exit(behind ? 1 : 0); }
console.log(`\n${changed} updated, ${skipped} skipped (no markers). Kits: ${kits}.`);

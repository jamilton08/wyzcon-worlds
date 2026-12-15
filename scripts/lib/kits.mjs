// Shared by update-kit.mjs and port-lesson.mjs: where the kits live and how a
// kit block is found inside a world file.
import { readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

export const KITS = [
  // The 3D look for a world's pages. Every world carries it: npm run kits adds it before the
  // lesson kit in a world that does not have it yet.
  { name: 'look', file: 'wyz-look.js', tag: 'LOOK', ver: /var LOOK = '([^']+)'/, before: 'KIT' },
  { name: 'kit', file: 'wyz-lesson.js', tag: 'KIT', ver: /var KIT = '([^']+)'/ },
  { name: 'world', file: 'wyz-world.js', tag: 'WORLD', ver: /version: '([^']+)' \};/ },
].map((k) => {
  const src = readFileSync(join(ROOT, 'kit', k.file), 'utf8').trim();
  // A kit is inlined in a script element, so a closing script tag anywhere in it (even in a
  // comment) would end the script early and break every world.
  if (/<\/script/i.test(src)) throw new Error(`kit/${k.file} contains a closing script tag. Reword it: it would end the inlined script.`);
  return { ...k, src, version: (src.match(k.ver) || [])[1] };
});

/**
 * Finds one kit block in `html`. `family` is the marker prefix: 'WYZ' in this
 * repo, 'HSCT' in a file that comes from TechHub.
 * The real START is the first marker on a line of its own (it may carry a
 * "do not edit" note); the real END is the LAST one, because the kits' own
 * header comments mention the markers too.
 * Returns { start, bodyStart, bodyEnd, end } as string offsets, or null.
 */
export function findBlock(html, family, tag) {
  const startRe = new RegExp(`^<!-- ${family} ${tag} START[^\\n]*-->[ \\t]*$`, 'm');
  const endMark = `<!-- ${family} ${tag} END -->`;
  const m = html.match(startRe);
  if (!m) return null;
  const bodyStart = m.index + m[0].length;
  const bodyEnd = html.lastIndexOf(endMark);
  if (bodyEnd < bodyStart) return null;
  return { start: m.index, bodyStart, bodyEnd, end: bodyEnd + endMark.length };
}

/** The block as it is written into a world file. */
export function blockFor(kit) {
  return `<!-- WYZ ${kit.tag} START — do not edit; copy the whole block from kit/${kit.file} (node scripts/update-kit.mjs) -->\n<script>\n${kit.src}\n</script>\n<!-- WYZ ${kit.tag} END -->`;
}

export function rel(p) { return p.startsWith(ROOT) ? p.slice(ROOT.length + 1) : p; }

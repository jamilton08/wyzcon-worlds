#!/usr/bin/env node
/**
 * Copies three.js from node_modules into public/kit3d/vendor/, where the 3D view loads it.
 *
 * The 3D renderer (public/kit3d/wyz-world-3d.js) is not bundled with the site: worlds load
 * it straight from /kit3d/ when someone turns 3D on. So three.js has to sit at a fixed
 * address too. This runs after every `npm install` (see package.json) and the copies are
 * not kept in git; package.json pins the version.
 */
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const from = join(root, 'node_modules', 'three', 'build');
const to = join(root, 'public', 'kit3d', 'vendor');
// three.module.min.js imports ./three.core.min.js, so both are needed, side by side.
const files = ['three.module.min.js', 'three.core.min.js'];

if (!existsSync(from)) {
  console.warn('copy-three: node_modules/three is missing, so the 3D view will not load. Run npm install.');
  process.exit(0);
}
mkdirSync(to, { recursive: true });
for (const f of files) copyFileSync(join(from, f), join(to, f));
copyFileSync(join(root, 'node_modules', 'three', 'LICENSE'), join(to, 'LICENSE-three.txt'));
console.log(`copy-three: ${files.join(', ')} -> public/kit3d/vendor/`);

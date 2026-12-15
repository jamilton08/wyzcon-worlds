#!/usr/bin/env node
/**
 * Teacher materials: lecture slides, answer keys, handouts. They are NOT part of the site build
 * and never go in public/. Each chapter's sources live in materials/<chapter slug>/<name>.src.html;
 * this script turns them into self-contained files and puts them in R2 under teachers/<chapter>/,
 * where only a signed-in teacher can fetch them (worker/index.js).
 *
 *   npm run materials                          build every chapter into materials/out/
 *   npm run materials -- build <chapter>       build one chapter
 *   npm run materials -- upload <chapter>      build, then upload to the real bucket (run `npx wrangler login` once first)
 *   npm run materials -- local <chapter>       build, then put in wrangler's local test bucket
 *
 * In a source file, these lines are replaced by the build:
 *   <!-- WYZ THEME -->     the embedded fonts, materials/_shared/theme.css and the faceted backdrop script
 *   <!-- WYZ DECK -->      the slide deck: materials/_shared/deck.css and deck.js (WYZDeck.start)
 *   <!-- WYZ VECTORS -->   the vector board (public/toolbox/wyz-vectors.js), so the file works anywhere
 *   <!-- WYZ PY -->        the small Python (public/toolbox/wyz-py.js), for live code boxes
 *   <!-- WYZ TOOL name --> any toolbox piece, public/toolbox/<name>.js: <!-- WYZ TOOL wyz-balance -->
 * List each file on its chapter as resources: [{ file: '<name>.html', title, kind }].
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/kits.mjs';

const BUCKET = 'wyzbucket-works';
const SRC = join(ROOT, 'materials'), OUT = join(SRC, 'out');
const read = (...p) => readFileSync(join(ROOT, ...p));
const b64 = (...p) => read(...p).toString('base64');

function theme() {
  const fonts = [
    ['Oxanium', '200 800', 'node_modules/@fontsource-variable/oxanium/files/oxanium-latin-wght-normal.woff2'],
    ['Atkinson Hyperlegible', '400', 'node_modules/@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff2'],
    ['Atkinson Hyperlegible', '700', 'node_modules/@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2'],
  ].map(([family, weight, file]) => `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${b64(file)}) format("woff2")}`).join('\n');
  return `<style>\n${fonts}\n${read('materials', '_shared', 'theme.css')}</style>\n<script>\n${String(read('materials', '_shared', 'facets.js')).replace(/<\/script/gi, '<\\/script')}</script>`;
}

function build(chapter) {
  const dir = join(SRC, chapter);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) throw new Error(`No materials for "${chapter}" (looked in materials/${chapter}/).`);
  const out = join(OUT, chapter);
  mkdirSync(out, { recursive: true });
  const made = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.src.html'))) {
    let html = readFileSync(join(dir, f), 'utf8');
    html = html.replace('<!-- WYZ THEME -->', () => theme());
    // A "</script>" anywhere inside inlined code (even in a comment) would end the tag early.
    const inline = (js) => String(js).replace(/<\/script/gi, '<\\/script');
    html = html.replace('<!-- WYZ DECK -->', () => `<style>\n${read('materials', '_shared', 'deck.css')}</style>\n<script>\n${inline(read('materials', '_shared', 'deck.js'))}</script>`);
    html = html.replace('<!-- WYZ VECTORS -->', () => `<script>\n${inline(read('public', 'toolbox', 'wyz-vectors.js'))}</script>`);
    html = html.replace('<!-- WYZ PY -->', () => `<script>\n${inline(read('public', 'toolbox', 'wyz-py.js'))}</script>`);
    html = html.replace(/<!-- WYZ TOOL ([a-z0-9-]+) -->/g, (m, name) => `<script>\n${inline(read('public', 'toolbox', name + '.js'))}</script>`);
    if (/<!-- WYZ [A-Z]+[^>]*-->/.test(html)) throw new Error(`${chapter}/${f}: an unknown <!-- WYZ ... --> marker is left.`);
    if (/<(script|link|img)[^>]+(src|href)=["']https?:/i.test(html)) throw new Error(`${chapter}/${f}: loads something from the web. Materials must be self-contained.`);
    const name = f.replace(/\.src\.html$/, '.html');
    writeFileSync(join(out, name), html);
    made.push({ name, path: join(out, name), kb: Math.round(Buffer.byteLength(html) / 1024) });
  }
  return made;
}

function put(chapter, files, where) {
  for (const f of files) {
    const key = `${BUCKET}/teachers/${chapter}/${f.name}`;
    console.log(`  ${where === '--remote' ? 'uploading' : 'local'}: ${key}`);
    execFileSync('npx', ['--yes', 'wrangler@4', 'r2', 'object', 'put', key, '--file', f.path, '--content-type', 'text/html; charset=utf-8', where], { stdio: ['ignore', 'ignore', 'inherit'] });
  }
}

const [cmd = 'build', chapter] = process.argv.slice(2);
const chapters = chapter ? [chapter] : readdirSync(SRC).filter((d) => !d.startsWith('_') && d !== 'out' && statSync(join(SRC, d)).isDirectory());
if (!['build', 'upload', 'local'].includes(cmd)) { console.error('Use: npm run materials -- [build|upload|local] [chapter]'); process.exit(1); }
if (cmd !== 'build' && !chapter) { console.error(`Name the chapter: npm run materials -- ${cmd} <chapter>`); process.exit(1); }
for (const c of chapters) {
  const files = build(c);
  console.log(`${c}: built ${files.map((f) => `${f.name} (${f.kb} KB)`).join(', ')} in materials/out/${c}/`);
  if (cmd === 'upload') put(c, files, '--remote');
  if (cmd === 'local') put(c, files, '--local');
}
if (cmd === 'upload') console.log('Uploaded. Teachers see them on the chapter once the chapter lists them in resources.');

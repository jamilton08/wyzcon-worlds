#!/usr/bin/env node
/**
 * Draws the faceted backdrop behind the home page's hero: a low-poly surface in the Wyzcon
 * colors, lit from the top left like the worlds are. The result is a plain SVG file that the
 * stylesheet uses as a background, so the page runs no code to show it.
 *
 *   node scripts/make-facets.mjs        # writes src/site/facets.svg
 *
 * The same seed gives the same picture. Change SEED, COLS or ROWS for another one.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const W = 1600, H = 900, COLS = 13, ROWS = 8, SEED = 20261213;
const STOPS = [[0, '#1e1b4b'], [0.45, '#312e81'], [1, '#7c3aed']];   // the hero's own gradient, top left to bottom right
const BUMP = 80;            // how tall the surface's bumps are; more = stronger light and dark facets
const LIGHT = [-0.5, -0.62, 0.6];

let s = SEED >>> 0;
const rnd = () => { s += 0x6d2b79f5; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function ramp(t) {
  t = Math.max(0, Math.min(1, t));
  for (let i = 1; i < STOPS.length; i++) if (t <= STOPS[i][0]) return mix(hex(STOPS[i - 1][1]), hex(STOPS[i][1]), (t - STOPS[i - 1][0]) / (STOPS[i][0] - STOPS[i - 1][0]));
  return hex(STOPS[STOPS.length - 1][1]);
}
const len = (v) => Math.hypot(...v);
const L = LIGHT.map((v) => v / len(LIGHT));

/* A grid of points, each nudged off its place and given a height. Edge points stay on the edge. */
const cw = W / COLS, ch = H / ROWS, pts = [];
for (let r = 0; r <= ROWS; r++) for (let c = 0; c <= COLS; c++) {
  const edgeX = c === 0 || c === COLS, edgeY = r === 0 || r === ROWS;
  pts.push([c * cw + (edgeX ? 0 : (rnd() - 0.5) * cw * 0.72), r * ch + (edgeY ? 0 : (rnd() - 0.5) * ch * 0.72), rnd() * BUMP]);
}
const P = (c, r) => pts[r * (COLS + 1) + c];

const out = [];
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
  const a = P(c, r), b = P(c + 1, r), d = P(c, r + 1), e = P(c + 1, r + 1);
  const tris = rnd() < 0.5 ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]];
  for (const [p, q, t] of tris) {
    const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [t[0] - p[0], t[1] - p[1], t[2] - p[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (n[2] < 0) n = n.map((x) => -x);
    const k = len(n), lit = (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / k;       // 0..1, flat ground is about 0.6
    const cx = (p[0] + q[0] + t[0]) / 3, cy = (p[1] + q[1] + t[1]) / 3;
    const base = ramp((cx / W) * 0.62 + (cy / H) * 0.38);
    const f = 0.8 + (lit - 0.6) * 1.15;                                         // darker than the plain gradient more often than lighter: the text on top is white
    const col = base.map((x) => Math.max(0, Math.min(255, Math.round(x * Math.max(0.62, Math.min(1.12, f + 0.2))))));
    const fill = '#' + col.map((x) => x.toString(16).padStart(2, '0')).join('');
    const d2 = (x) => Math.round(x * 10) / 10;
    out.push(`<path d="M${d2(p[0])} ${d2(p[1])}L${d2(q[0])} ${d2(q[1])}L${d2(t[0])} ${d2(t[1])}Z" fill="${fill}" stroke="${fill}"/>`);
  }
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" stroke-width="1" stroke-linejoin="round">${out.join('')}</svg>\n`;
const file = fileURLToPath(new URL('../src/site/facets.svg', import.meta.url));
writeFileSync(file, svg);
console.log(`facets: ${out.length} triangles, ${(svg.length / 1024).toFixed(1)} kB -> src/site/facets.svg`);

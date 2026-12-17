/**
 * WYZCON WORLD KIT: THE HD VIEW  (renderer 1.0, for world kit 0.9 and later)
 *
 * The same contract as the low-poly view (wyz-world-3d.js), drawn for real: a sun with
 * shadows, textured ground (grass, asphalt, concrete, wood), grass that moves in the wind,
 * smooth people who swing their arms and legs and turn as they walk, cars with wheels that
 * turn, houses with windows and roofs, and models for the tiles a world adds itself (server
 * racks, cooling units, generators). A world does not change at all: same maps, same
 * objects, same walking, same saves. This file only draws.
 *
 * A world picks it by setting, before the world and the character picker are made:
 *
 *     window.WYZ_3D_URL = '/kit3d/wyz-world-hd.js';
 *
 * (or cfg.view3dUrl on WYZWorld.create). The kit then loads it exactly like the low-poly view:
 *
 *     create(host)             the view: frame, pick, project, anchor, dispose
 *     portrait(canvas, opts)   one person, for the character picker
 *
 * `host` is the read-only window into the world (host3d() in kit/wyz-world.js).
 * 1.2: planes on the floor (world kit 0.13). A plane's grid is painted over the grass like a
 * sports field, the world's arrows lie on it as raised 3D arrows with their names, targets are
 * rings, and rovers drive across it at any position. On a plane the camera rises above the
 * whole grid, north up, so a move of ⟨3, 2⟩ reads like it does on paper.
 * 1.3: balance scales (world kit 0.14). 1.4: balloons on a scale's pans (world kit 0.15),
 * floating on strings and bobbing: each one lifts 1 lb, a −1.
 *
 * Coordinates: tile (x, y) covers x..x+1 across and y..y+1 away from the camera's side.
 * In 3D that is X = x, Z = y, and Y is up. One tile is one unit. The camera never turns,
 * so north on the map is always away from you, as in 2D.
 */
import * as THREE from './vendor/three.module.min.js';

export const version = '1.4-hd';
/* Walking freely (world kit 0.11, cfg.roam): the kit hands each frame a `roam` camera, and this
   view puts the camera behind the player. `view.roam = true` tells the kit it can. */
const ROAM_FOV = 55;

const PITCH = (50 * Math.PI) / 180;      // how far the camera looks down
const FOV = 34;
const ZOOM = 0.74;                       // share of the 2D view's width shown at the player's row
const SLACK = 1.2;
const HEADROOM = 2.6;
const AHEAD = 0.7;
const TURN = { down: 0, up: Math.PI, left: -Math.PI / 2, right: Math.PI / 2 };
const SLOW_MS = 66, SLOW_FOR = 3000, WARM_MS = 2500, GAP_MS = 250;

/* ------------------------------------------------------------------ small tools */

function rng(seed) {          // mulberry32
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const col = (hex) => new THREE.Color(hex);
const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();

/** Collects many small solid parts into a few meshes: one per material. Parts keep their own
    smooth normals, so a ball stays round and a box stays sharp. */
class Parts {
  constructor() { this.b = { std: [], shiny: [], glow: [] }; this.m = null; }
  moved(matrix, fn) { const old = this.m; this.m = old ? old.clone().multiply(matrix) : matrix; fn(); this.m = old; }
  add(geo, hex, matrix, bucket = 'std') {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    const m = matrix ? (this.m ? this.m.clone().multiply(matrix) : matrix) : this.m;
    if (m) g.applyMatrix4(m);
    const c = col(hex), n = g.attributes.position.count, arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') g.deleteAttribute(k);
    this.b[bucket].push(g);
    return this;
  }
  box(cx, cy, cz, sx, sy, sz, hex, bucket, ry = 0) { return this.add(GEO.box, hex, TRS(cx, cy, cz, ry, sx, sy, sz), bucket); }
  ball(cx, cy, cz, rx, ry, rz, hex, bucket, geo = GEO.ball) { return this.add(geo, hex, TRS(cx, cy, cz, 0, rx, ry, rz), bucket); }
  cyl(cx, y0, cz, rTop, rBot, h, hex, seg = 16, bucket) { return this.add(cylGeo(rTop, rBot, seg), hex, TRS(cx, y0 + h / 2, cz, 0, 1, h, 1), bucket); }
  cone(cx, y0, cz, r, h, hex, seg = 16, bucket) { return this.add(coneGeo(seg), hex, TRS(cx, y0 + h / 2, cz, 0, r, h, r), bucket); }
  get empty() { return !this.b.std.length && !this.b.shiny.length && !this.b.glow.length; }
  /** The meshes, one per material that has parts. */
  meshes(mats, shadows = true) {
    const out = [];
    for (const k of ['std', 'shiny', 'glow']) {
      if (!this.b[k].length) continue;
      const g = merge(this.b[k]);
      const mesh = new THREE.Mesh(g, mats[k]);
      if (shadows && k !== 'glow') { mesh.castShadow = true; mesh.receiveShadow = true; }
      out.push(mesh);
    }
    return out;
  }
  group(mats, shadows) { const g = new THREE.Group(); this.meshes(mats, shadows).forEach((m) => g.add(m)); return g; }
}
function merge(list) {
  let n = 0;
  for (const g of list) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), cl = new Float32Array(n * 3);
  let o = 0;
  for (const g of list) {
    pos.set(g.attributes.position.array, o * 3);
    if (g.attributes.normal) nor.set(g.attributes.normal.array, o * 3);
    cl.set(g.attributes.color.array, o * 3);
    o += g.attributes.position.count;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.BufferAttribute(cl, 3));
  out.computeBoundingSphere();
  return out;
}
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
/** Translate, turn (y, then optional x and z), scale. */
function TRS(x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) {
  _e.set(rx, ry, rz, 'YXZ'); _q.setFromEuler(_e);
  return new THREE.Matrix4().compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
}
const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  ball: new THREE.SphereGeometry(1, 18, 12),
  lump: new THREE.IcosahedronGeometry(1, 2),
  rock: new THREE.IcosahedronGeometry(1, 1),
};
const cylCache = new Map(), coneCache = new Map();
function cylGeo(rTop, rBot, seg) { const k = `${rTop}|${rBot}|${seg}`; let g = cylCache.get(k); if (!g) { g = new THREE.CylinderGeometry(rTop, rBot, 1, seg); cylCache.set(k, g); } return g; }
function coneGeo(seg) { let g = coneCache.get(seg); if (!g) { g = new THREE.ConeGeometry(1, 1, seg); coneCache.set(seg, g); } return g; }

/** The three materials every merged part uses. Colors live on the parts. */
function makeMats() {
  return {
    std: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 }),
    shiny: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.18, metalness: 0.35 }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
  };
}

/* ------------------------------------------------------------------ the person */

/** A person from a look ({ skin, hair, shirt, pants, hat }), facing the camera (+z).
    Arms and legs hang from pivots so walk() can swing them. About one tile tall. */
function personModel(look, mats) {
  const g = new THREE.Group(), rig = new THREE.Group();
  g.add(rig); g.userData.rig = rig;
  const skin = look.skin, shoes = '#26232b';
  const body = new Parts();
  body.add(new THREE.CapsuleGeometry(0.13, 0.17, 6, 14), look.shirt, TRS(0, 0.585, 0, 0, 1, 1, 0.78));      // torso
  body.cyl(0, 0.41, 0, 0.13, 0.12, 0.07, look.pants, 14);                                                      // hips
  body.cyl(0, 0.72, 0, 0.05, 0.055, 0.08, skin, 10);                                                           // neck
  body.ball(0, 0.88, 0, 0.155, 0.16, 0.15, skin);                                                              // head
  body.add(new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), look.hair, TRS(0, 0.89, -0.012, 0, 0.165, 0.17, 0.162, -0.32));   // hair
  body.ball(0, 0.87, -0.06, 0.15, 0.13, 0.12, look.hair);                                                      // the back of the head
  body.ball(-0.055, 0.885, 0.142, 0.022, 0.03, 0.015, '#1b1b22'); body.ball(0.055, 0.885, 0.142, 0.022, 0.03, 0.015, '#1b1b22');   // eyes
  body.ball(0, 0.84, 0.15, 0.018, 0.012, 0.01, shade(skin, 0.82));                                            // nose
  if (look.hat) { body.cyl(0, 0.99, 0.0, 0.175, 0.17, 0.09, look.hat, 18); body.cyl(0, 0.985, 0.08, 0.15, 0.15, 0.02, look.hat, 18); }
  body.meshes(mats).forEach((m) => rig.add(m));
  const limb = (x, y, r, len, hex, tip, tipHex, tipScale) => {
    const pivot = new THREE.Group(); pivot.position.set(x, y, 0);
    const p = new Parts();
    p.add(new THREE.CapsuleGeometry(r, len, 4, 10), hex, TRS(0, -len / 2 - r * 0.4, 0));
    if (tip === 'shoe') p.ball(0, -len - r * 1.2, 0.03, tipScale[0], tipScale[1], tipScale[2], tipHex);
    else p.ball(0, -len - r * 1.3, 0, r * 1.15, r * 1.15, r * 1.15, tipHex);
    p.meshes(mats).forEach((m) => pivot.add(m));
    rig.add(pivot);
    return pivot;
  };
  g.userData.legs = [limb(-0.065, 0.42, 0.058, 0.27, look.pants, 'shoe', shoes, [0.065, 0.045, 0.1]), limb(0.065, 0.42, 0.058, 0.27, look.pants, 'shoe', shoes, [0.065, 0.045, 0.1])];
  g.userData.arms = [limb(-0.17, 0.69, 0.042, 0.2, look.shirt, 'hand', skin), limb(0.17, 0.69, 0.042, 0.2, look.shirt, 'hand', skin)];
  return g;
}
/** 0 stands still; about 0.6 is a full stride. bob lifts the body a little each step. */
function walkPose(p, swing, bob = 0) {
  const { legs, arms } = p.userData;
  if (!legs) return;
  legs[0].rotation.x = swing; legs[1].rotation.x = -swing;
  arms[0].rotation.x = -swing * 0.85; arms[1].rotation.x = swing * 0.85;
  arms[0].rotation.z = -0.06; arms[1].rotation.z = 0.06;
  p.userData.bob = bob;
}

function lights(scene, indoors) {
  const hemi = new THREE.HemisphereLight(indoors ? '#fff4e6' : '#eaf4ff', indoors ? '#3d3a55' : '#5f6e48', indoors ? 1.25 : 1.05);
  const sun = new THREE.DirectionalLight(indoors ? '#fff0dc' : '#fff1d6', indoors ? 1.7 : 2.5);
  scene.add(hemi, sun, sun.target);
  return { hemi, sun };
}

/**
 * The character picker's picture: one person, drawn the way the world will draw them.
 *   const p = portrait(canvas, { onLost });   p.set(look, facing, swing);   p.dispose();
 */
export function portrait(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const { sun } = lights(scene, false);
  sun.position.set(-1.2, 2.4, 2.2);
  const mats = makeMats();
  const camera = new THREE.PerspectiveCamera(24, 0.75, 0.5, 60);
  const TALL = 1.4, MID = 0.52, TILT = (14 * Math.PI) / 180;
  let node = null, sig = '', lost = false, lastW = 0, lastH = 0;
  function fit() {
    const w = canvas.clientWidth || 96, h = canvas.clientHeight || 128;
    if (w === lastW && h === lastH) return;
    lastW = w; lastH = h;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const dist = TALL / 2 / Math.tan((24 * Math.PI) / 360);
    camera.position.set(0, MID + Math.sin(TILT) * dist, Math.cos(TILT) * dist);
    camera.lookAt(0, MID, 0);
    camera.updateProjectionMatrix();
  }
  function drop() { if (!node) return; scene.remove(node); node.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); node = null; }
  function set(look, facing, swing) {
    const next = [look.skin, look.hair, look.shirt, look.pants, look.hat || ''].join('|');
    if (next !== sig) { drop(); node = personModel(look, mats); scene.add(node); sig = next; }
    node.rotation.y = TURN[facing] || 0;
    walkPose(node, (swing || 0) * 0.85);
    if (lost) return;
    fit();
    renderer.render(scene, camera);
  }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; if (opts.onLost) opts.onLost(); });
  function dispose() { drop(); Object.values(mats).forEach((m) => m.dispose()); renderer.dispose(); }
  return { set, dispose };
}

/* ------------------------------------------------------------------ ground textures */

/** Seamless value noise, size × size, with `cells` lumps across (and `cy` down, if given). */
function noise(size, cells, seed, cy = cells) {
  const r = rng(seed), g = new Float32Array(cells * cy);
  for (let i = 0; i < g.length; i++) g[i] = r();
  const out = new Float32Array(size * size);
  const sm = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) {
    const fy = (y / size) * cy, iy = Math.floor(fy), ty = sm(fy - iy), y0 = iy % cy, y1 = (iy + 1) % cy;
    for (let x = 0; x < size; x++) {
      const fx = (x / size) * cells, ix = Math.floor(fx), tx = sm(fx - ix), x0 = ix % cells, x1 = (ix + 1) % cells;
      const a = g[y0 * cells + x0], b = g[y0 * cells + x1], c = g[y1 * cells + x0], d = g[y1 * cells + x1];
      out[y * size + x] = (a + (b - a) * tx) + ((c + (d - c) * tx) - (a + (b - a) * tx)) * ty;
    }
  }
  return out;
}
const SW = 512;
/** A seamless SW × SW picture of one ground material. */
function swatch(kind) {
  const cv = document.createElement('canvas'); cv.width = cv.height = SW;
  const c = cv.getContext('2d'), img = c.createImageData(SW, SW), d = img.data;
  const spec = {
    grass: ['#3d7a31', '#69a64a', 7, 0.5], dirt: ['#a07a50', '#c8a26b', 9, 0.35], asphalt: ['#33373e', '#4a4f57', 11, 0.5],
    concrete: ['#b2b2ab', '#cfcfc8', 13, 0.3], lot: ['#3a3e46', '#50555e', 17, 0.45], water: ['#1f5a96', '#3d82c4', 19, 0.4],
    wood: ['#a26d3e', '#c99463', 23, 0.6], sand: ['#c9b07c', '#e0cb98', 29, 0.3],
  }[kind];
  const [lo, hi, seed, fine] = spec;
  const A = col(lo), B = col(hi);
  const n1 = kind === 'wood' ? noise(SW, 3, seed, 48) : noise(SW, 6, seed), n2 = noise(SW, 24, seed + 1), n3 = noise(SW, 128, seed + 2);
  const tmp = new THREE.Color();
  for (let i = 0; i < SW * SW; i++) {
    let t = n1[i] * 0.55 + n2[i] * 0.3 + n3[i] * 0.15 * (1 + fine);
    t = Math.min(1, Math.max(0, (t - 0.25) * 1.6));
    tmp.copy(A).lerp(B, t);
    tmp.convertLinearToSRGB();
    d[i * 4] = tmp.r * 255; d[i * 4 + 1] = tmp.g * 255; d[i * 4 + 2] = tmp.b * 255; d[i * 4 + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  const r = rng(seed + 9);
  if (kind === 'grass') {                     // blades
    for (let i = 0; i < 2600; i++) { const x = r() * SW, y = r() * SW, l = 3 + r() * 6; c.strokeStyle = r() < 0.5 ? 'rgba(140,200,100,.35)' : 'rgba(30,70,25,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 3, y - l); c.stroke(); }
  } else if (kind === 'dirt' || kind === 'sand') {   // pebbles
    for (let i = 0; i < 900; i++) { c.fillStyle = r() < 0.5 ? 'rgba(90,65,40,.45)' : 'rgba(235,215,170,.45)'; c.beginPath(); c.arc(r() * SW, r() * SW, 0.8 + r() * 1.8, 0, 7); c.fill(); }
  } else if (kind === 'asphalt' || kind === 'lot') { // grit
    for (let i = 0; i < 5000; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.12)'; c.fillRect(r() * SW, r() * SW, 1, 1); }
  } else if (kind === 'water') {               // glints
    for (let i = 0; i < 260; i++) { c.strokeStyle = 'rgba(200,230,255,.25)'; c.lineWidth = 1.2; const x = r() * SW, y = r() * SW; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 6, y - 2, x + 12 + r() * 10, y); c.stroke(); }
  }
  return cv;
}
/** Ripples that slide over the water, drawn on top. */
function rippleCanvas() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const c = cv.getContext('2d'), r = rng(77);
  c.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 140; i++) {
    const x = r() * 256, y = r() * 256, w = 8 + r() * 22;
    c.strokeStyle = `rgba(255,255,255,${0.25 + r() * 0.35})`; c.lineWidth = 1 + r();
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 3, x + w, y); c.stroke();
  }
  return cv;
}

/* ------------------------------------------------------------------ the renderer */

export function create(host) {
  const canvas = host.canvas, T = host.T;
  const keep = /[?&]keep3d\b/.test(location.search);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 5 / 3, 1, 400);
  const { hemi, sun } = lights(scene, false);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 70 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025;
  const SUN = new THREE.Vector3(-7, 16, 9);

  const mats = makeMats();
  const owned = new Set(Object.values(mats));
  const clock = { t: 0 };
  const blobMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.16, depthWrite: false });
  const blobGeo = new THREE.CircleGeometry(0.26, 20).rotateX(-Math.PI / 2);
  owned.add(blobMat); owned.add(blobGeo);
  const blob = (size = 1) => { const m = new THREE.Mesh(blobGeo, blobMat); m.position.y = 0.012; m.scale.setScalar(size); m.renderOrder = 1; return m; };

  function canvasTex(cv, pixel) {
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    if (pixel) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; }
    else { t.anisotropy = maxAniso; t.minFilter = THREE.LinearMipmapLinearFilter; }
    return t;
  }
  function pixelCanvas(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; paint(g); return c; }
  function standee(source, tall = source.height / T) {
    const tex = canvasTex(source, true);
    const mat = new THREE.SpriteMaterial({ map: tex, alphaTest: 0.5 });
    const s = new THREE.Sprite(mat); s.center.set(0.5, 0); s.scale.set((tall * source.width) / source.height, tall, 1);
    s.userData.free = [tex, mat];
    return s;
  }
  const markerMats = {};
  function markerMat(kind) {
    if (markerMats[kind]) return markerMats[kind];
    const cv = pixelCanvas(12, 12, (c) => {
      c.translate(0, 2);
      if (kind === 'done') { c.fillStyle = '#1f7a3d'; c.fillRect(2, 0, 8, 8); c.fillStyle = '#fff'; c.fillRect(4, 4, 1, 2); c.fillRect(5, 5, 1, 1); c.fillRect(6, 3, 1, 2); c.fillRect(7, 2, 1, 1); }
      else if (kind === 'locked') { c.fillStyle = '#5b6485'; c.fillRect(3, 3, 6, 5); c.fillStyle = '#9aa3c4'; c.fillRect(4, 1, 1, 3); c.fillRect(7, 1, 1, 3); c.fillRect(4, 1, 4, 1); }
      else { c.fillStyle = '#ffd84d'; c.fillRect(4, 0, 4, 5); c.fillRect(4, 6, 4, 2); }
    });
    const tex = canvasTex(cv, true);
    const mat = new THREE.SpriteMaterial({ map: tex, alphaTest: 0.5, depthTest: false, fog: false });
    owned.add(tex); owned.add(mat);
    return (markerMats[kind] = mat);
  }

  /* ---------------------------------------------------------------- models */

  const person = (look) => { const g = personModel(look, mats); g.add(blob()); return g; };

  function wizzy() {
    const g = new THREE.Group(), p = new Parts();
    p.cyl(0, 0.03, 0, 0.47, 0.51, 0.07, '#123f8c', 40);
    p.cone(0, 0.09, 0, 0.37, 0.95, '#3fa2f0', 40);
    p.add(new THREE.TorusGeometry(0.345, 0.035, 10, 40), '#ffd84d', TRS(0, 0.15, 0, 0, 1, 1, 1, Math.PI / 2), 'shiny');
    for (const [a, y] of [[2.3, 0.62], [3.6, 0.5], [4.6, 0.72], [0.9, 0.78]]) { const rr = 0.37 * (1 - (y - 0.09) / 0.95) - 0.005; p.ball(Math.cos(a) * rr, y, Math.sin(a) * rr, 0.035, 0.035, 0.012, '#ffe066', 'glow'); }
    p.add(new THREE.ConeGeometry(0.1, 0.3, 20), '#7fd3fb', TRS(-0.08, 1.05, 0, 0, 1, 1, 1, 0, 1.0));
    p.ball(-0.1, 0.44, 0.21, 0.085, 0.1, 0.06, '#ffffff'); p.ball(0.1, 0.44, 0.21, 0.085, 0.1, 0.06, '#ffffff');
    p.ball(-0.09, 0.43, 0.27, 0.04, 0.045, 0.02, '#10131f'); p.ball(0.11, 0.43, 0.27, 0.04, 0.045, 0.02, '#10131f');
    p.add(new THREE.TorusGeometry(0.08, 0.02, 8, 20, Math.PI), '#10131f', TRS(0, 0.3, 0.292, 0, 1, 1, 1, 0, Math.PI));
    p.ball(-0.36, 0.3, 0.08, 0.07, 0.07, 0.07, '#3aa3ee'); p.ball(0.38, 0.42, 0.1, 0.07, 0.07, 0.07, '#3aa3ee');
    p.add(cylGeo(0.02, 0.02, 8), '#7a4a25', TRS(0.4, 0.68, 0.1, 0, 1, 0.6, 1, 0, -0.16));
    p.meshes(mats).forEach((m) => g.add(m));
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), new THREE.MeshBasicMaterial({ color: '#ffe066' }));
    star.position.set(0.46, 1.03, 0.1); g.add(star); g.userData.star = star; star.userData.free = [star.material];
    g.add(blob(1.8)); g.scale.setScalar(0.86);
    return g;
  }

  /** A car (or a ship) facing +z. Body from a side profile, so it has a real shape. */
  const carShape = (() => {
    const s = new THREE.Shape();
    s.moveTo(-0.45, 0.13); s.lineTo(0.45, 0.13); s.lineTo(0.47, 0.25); s.quadraticCurveTo(0.46, 0.32, 0.36, 0.33);
    s.lineTo(0.22, 0.35); s.lineTo(0.12, 0.51); s.lineTo(-0.2, 0.52); s.lineTo(-0.36, 0.37); s.lineTo(-0.46, 0.34); s.lineTo(-0.47, 0.2); s.closePath();
    return s;
  })();
  const glassShape = (() => { const s = new THREE.Shape(); s.moveTo(0.25, 0.369); s.lineTo(0.168, 0.5); s.lineTo(-0.273, 0.5); s.lineTo(-0.384, 0.396); s.closePath(); return s; })();
  const bodyGeo = new THREE.ExtrudeGeometry(carShape, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 3, curveSegments: 6 });
  const glassGeo = new THREE.ExtrudeGeometry(glassShape, { depth: 0.56, bevelEnabled: false });
  const wheelGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.09, 18).rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.095, 12).rotateZ(Math.PI / 2);
  [bodyGeo, glassGeo, wheelGeo, hubGeo].forEach((x) => owned.add(x));
  function vehicle(color, ship) {
    const g = new THREE.Group(), p = new Parts();
    const side = (geo, depth) => new THREE.Matrix4().makeTranslation(depth / 2, 0, 0).multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2));
    p.add(bodyGeo, color, side(bodyGeo, 0.5));
    p.add(glassGeo, '#1d2a44', side(glassGeo, 0.56), 'shiny');
    p.box(-0.18, 0.27, 0.49, 0.12, 0.06, 0.02, '#fff6c8', 'glow'); p.box(0.18, 0.27, 0.49, 0.12, 0.06, 0.02, '#fff6c8', 'glow');
    p.box(-0.2, 0.27, -0.49, 0.1, 0.05, 0.02, '#ff3b3b', 'glow'); p.box(0.2, 0.27, -0.49, 0.1, 0.05, 0.02, '#ff3b3b', 'glow');
    p.box(0, 0.17, 0.5, 0.52, 0.06, 0.03, '#2a2a30'); p.box(0, 0.17, -0.5, 0.52, 0.06, 0.03, '#2a2a30');
    if (ship) {
      p.box(-0.42, 0.26, -0.08, 0.26, 0.05, 0.42, color); p.box(0.42, 0.26, -0.08, 0.26, 0.05, 0.42, color);
      p.cyl(0, 0.24, -0.52, 0.12, 0.14, 0.08, '#39e6ff', 16, 'glow');
    }
    p.meshes(mats).forEach((m) => { m.position.y = 0; g.add(m); });
    g.userData.wheels = [];
    if (!ship) for (const [x, z] of [[-0.29, 0.28], [0.29, 0.28], [-0.29, -0.28], [0.29, -0.28]]) {
      const w = new THREE.Group(); w.position.set(x, 0.115, z);
      const tire = new THREE.Mesh(wheelGeo, mats.std); tire.castShadow = true; w.add(tire);
      const hub = new THREE.Mesh(hubGeo, mats.shiny); w.add(hub);
      g.add(w); g.userData.wheels.push(w);
    }
    g.add(blob(2.2));
    return g;
  }
  /* The tires and hubs share the merged materials, which take their color from the vertices:
     give those two shapes their colors once. */
  for (const [geo, hex] of [[wheelGeo, '#1b1b22'], [hubGeo, '#c9ced8']]) {
    const c = col(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  }

  /** The things a student sits down at, built into `p` at the tile's center. Returns false
      for an icon with no model (it gets a standee). */
  function fixture(p, icon, cx, cz) {
    const desk = () => {
      p.box(cx, 0.5, cz, 0.9, 0.06, 0.52, '#9a6a3c');
      for (const [x, z] of [[-0.4, 0.2], [0.4, 0.2], [-0.4, -0.2], [0.4, -0.2]]) p.cyl(cx + x, 0, cz + z, 0.03, 0.03, 0.47, '#3b2a1a', 8);
    };
    if (icon === 'desk') { desk(); p.box(cx - 0.12, 0.54, cz + 0.04, 0.34, 0.02, 0.24, '#fff8e6'); p.box(cx + 0.18, 0.56, cz - 0.05, 0.06, 0.06, 0.06, '#d94e3b'); }
    else if (icon === 'pc') {
      desk();
      p.cyl(cx, 0.53, cz - 0.08, 0.02, 0.03, 0.12, '#2a2a35', 10); p.box(cx, 0.56, cz - 0.08, 0.16, 0.02, 0.1, '#2a2a35');
      p.box(cx, 0.8, cz - 0.1, 0.56, 0.34, 0.04, '#23232c'); p.box(cx, 0.8, cz - 0.077, 0.5, 0.28, 0.005, '#39d0ff', 'glow');
      p.box(cx, 0.537, cz + 0.12, 0.38, 0.015, 0.12, '#d9d9e2'); p.box(cx + 0.27, 0.537, cz + 0.12, 0.06, 0.015, 0.09, '#d9d9e2');
    } else if (icon === 'board') {
      p.box(cx, 0.88, cz, 0.94, 0.62, 0.05, '#5a5a66'); p.box(cx, 0.88, cz + 0.028, 0.86, 0.54, 0.005, '#f6f6ff', 'shiny');
      p.box(cx - 0.08, 0.98, cz + 0.032, 0.46, 0.03, 0.004, '#1f3fae'); p.box(cx - 0.14, 0.86, cz + 0.032, 0.34, 0.03, 0.004, '#1f3fae');
      p.cyl(cx - 0.36, 0, cz, 0.025, 0.03, 0.58, '#5a5a66', 8); p.cyl(cx + 0.36, 0, cz, 0.025, 0.03, 0.58, '#5a5a66', 8);
    } else if (icon === 'chest') { p.box(cx, 0.2, cz, 0.7, 0.38, 0.46, '#8a5a30'); p.add(new THREE.CylinderGeometry(0.24, 0.24, 0.7, 16, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), '#b8864e', TRS(cx, 0.39, cz, 0, 1, 1, 0.96)); p.box(cx, 0.35, cz + 0.24, 0.09, 0.12, 0.03, '#ffd84d', 'shiny'); }
    else if (icon === 'flag') { p.cyl(cx - 0.2, 0, cz, 0.025, 0.03, 1.3, '#5c4838', 8); p.box(cx + 0.08, 1.08, cz, 0.52, 0.34, 0.02, '#ff6fd8'); }
    else if (icon === 'kiosk') {
      p.box(cx, 0.45, cz, 0.62, 0.9, 0.44, '#6d3aa6'); p.box(cx, 0.91, cz + 0.02, 0.66, 0.06, 0.5, '#8a52c8');
      p.add(GEO.box, '#1a1a24', TRS(cx, 0.68, cz + 0.225, 0, 0.46, 0.32, 0.03, -0.2)); p.add(GEO.box, '#7fe3ff', TRS(cx, 0.68, cz + 0.243, 0, 0.4, 0.26, 0.005, -0.2), 'glow');
    } else if (icon === 'gate') { p.box(cx - 0.32, 0.5, cz, 0.14, 1, 0.14, '#5b6485'); p.box(cx + 0.32, 0.5, cz, 0.14, 1, 0.14, '#5b6485'); for (const y of [0.25, 0.52, 0.8]) p.box(cx, y, cz, 0.5, 0.08, 0.06, '#9aa3c4'); }
    else return false;
    return true;
  }
  /* v1.3: a balance scale. The post and base never move; the beam turns to the world's tilt,
     the pans hang level from its ends, and what is on them is rebuilt when it changes. */
  const SACK = '#b07a43', SACK_DARK = '#7a5230', BLOCK = '#aab3d4';
  const BALLOONS = ['#ef4444', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#22c55e'];
  /* v1.4: balloons (world kit 0.15) float above their pan on strings: each lifts 1 lb. */
  function panBalloons(side, seed) {
    const g = new THREE.Group(), n = Math.min(12, Math.max(0, side.balloons | 0));
    if (!n) return g;
    const p = new Parts(), pts = [];
    for (let q = 0; q < n; q++) {
      const ring = q < 6 ? 0 : 1, a = (q % 6) / 6 * Math.PI * 2 + ring * 0.5, r = 0.16 + ring * 0.1;
      const x = Math.cos(a) * r, z = Math.sin(a) * r, y = 0.95 + ring * 0.24 + ((q * 37) % 7) * 0.02;
      p.ball(x, y, z, 0.12, 0.15, 0.12, BALLOONS[(q + seed) % BALLOONS.length], 'shiny');
      p.cone(x, y - 0.16, z, 0.025, 0.04, BALLOONS[(q + seed) % BALLOONS.length], 6);
      pts.push(new THREE.Vector3(x, y - 0.18, z), new THREE.Vector3(x * 0.3, 0.06, z * 0.3));
    }
    p.meshes(mats).forEach((m) => g.add(m));
    const lm = new THREE.LineBasicMaterial({ color: 0xdde3f0 }), lg = new THREE.BufferGeometry().setFromPoints(pts);
    g.add(new THREE.LineSegments(lg, lm));
    g.userData.free = [lm];   // free() disposes it with the pan's contents
    return g;
  }
  function panContents(side) {
    const p = new Parts(), sacks = Math.max(0, side.sacks | 0), blocks = Math.max(0, side.blocks | 0);
    const perRow = 3, sackRows = Math.ceil(Math.min(sacks, 6) / perRow);
    for (let i = 0; i < Math.min(sacks, 6); i++) {
      const row = Math.floor(i / perRow), inRow = Math.min(perRow, sacks - row * perRow), x = (i % perRow - (inRow - 1) / 2) * 0.27, z = -0.13 + row * 0.24;
      p.ball(x, 0.15, z, 0.13, 0.16, 0.12, SACK, 'std', GEO.lump);
      p.cone(x, 0.27, z, 0.06, 0.09, SACK_DARK, 8); p.ball(x, 0.37, z, 0.035, 0.03, 0.035, '#e8cf9a');
    }
    const full = !sacks, cols = 4, rows = full ? 4 : 2, z0 = full ? -0.2 : 0.1 + (sackRows - 1) * 0.12, per = cols * rows;
    for (let k = 0; k < Math.min(blocks, 48); k++) {
      const layer = Math.floor(k / per), i = k % per, c = i % cols, r = Math.floor(i / cols);
      p.box((c - 1.5) * 0.13, 0.065 + layer * 0.125, z0 + r * 0.13, 0.115, 0.115, 0.115, BLOCK, 'shiny');
    }
    const out = p.empty ? new THREE.Group() : p.group(mats);
    if ((side.balloons | 0) > 0) { const bl = panBalloons(side, 0); bl.name = 'balloons'; out.add(bl); }
    return out;
  }
  function balanceNode(o) {
    const cx = o.x + 0.5, cz = o.y + 0.5, H = 1.5, HANG = 0.85;
    const node = new THREE.Group();
    const st = new Parts();
    st.box(cx, 0.05, cz, 0.9, 0.1, 0.6, '#5c3b1e'); st.cyl(cx, 0.1, cz, 0.07, 0.09, H - 0.1, '#8a5a30', 12);
    st.ball(cx, H, cz, 0.08, 0.08, 0.08, '#ffd84d', 'shiny');
    st.meshes(mats).forEach((m) => node.add(m));
    const beam = new Parts();
    beam.box(0, 0, 0, 4.1, 0.09, 0.1, '#6b4423'); beam.box(0, 0.06, 0, 0.5, 0.05, 0.12, '#8a5a30');
    for (const x of [-2, 2]) beam.ball(x, 0, 0, 0.06, 0.06, 0.06, '#ffd84d', 'shiny');
    const beamG = beam.group(mats); beamG.position.set(cx, H, cz); node.add(beamG);
    const lineMat = new THREE.LineBasicMaterial({ color: 0xe6dcbe });
    node.userData.free = [lineMat];
    const pans = [-1, 1].map(() => {
      const g = new THREE.Group(), dish = new Parts();
      dish.cyl(0, 0, 0, 0.46, 0.4, 0.05, '#c0c6d8', 24, 'shiny'); dish.cyl(0, 0.05, 0, 0.47, 0.47, 0.02, '#5b6485', 24);
      dish.meshes(mats).forEach((m) => g.add(m));
      const pts = [];
      for (const a of [Math.PI / 2, Math.PI * 7 / 6, Math.PI * 11 / 6]) pts.push(new THREE.Vector3(Math.cos(a) * 0.42, 0.06, Math.sin(a) * 0.42), new THREE.Vector3(0, HANG, 0));
      const lg = new THREE.BufferGeometry().setFromPoints(pts); g.add(new THREE.LineSegments(lg, lineMat));
      const holder = new THREE.Group(); holder.position.y = 0.06; g.add(holder); g.userData.holder = holder;
      node.add(g); return g;
    });
    let sig = '';
    const tick = () => {
      const B = host.balance ? host.balance() : null, d = (B && B.by[o.id]) || {};
      const th = (o._tilt || 0) * 0.16;
      beamG.rotation.z = th;
      pans.forEach((g, i) => { const sgn = i ? 1 : -1; g.position.set(cx + sgn * 2 * Math.cos(th), H + sgn * 2 * Math.sin(th) - HANG, cz); });
      const now = JSON.stringify([d.left || {}, d.right || {}]);
      if (now !== sig) {
        sig = now;
        pans.forEach((g, i) => { const h = g.userData.holder; while (h.children.length) { const c = h.children[0]; h.remove(c); free(c); } h.add(panContents((i ? d.right : d.left) || {})); });
      }
      const t = performance.now();   /* v1.4: the balloons bob */
      pans.forEach((g, i) => { const h = g.userData.holder, c = h.children[0], bl = c && c.getObjectByName('balloons'); if (bl) { bl.position.y = Math.sin(t / 650 + i * 2) * 0.035; bl.rotation.y = Math.sin(t / 2300 + i) * 0.15; } });
    };
    tick();
    return { node, tick };
  }
  function iconStandee(icon) { return standee(pixelCanvas(T, T, (c) => host.paintIcon(c, icon)), 0.9); }

  /* The average color of a tile kind, as the 2D map paints it: for kinds a world adds. */
  const avgCache = new Map();
  function avgColor(k) {
    if (avgCache.has(k)) return avgCache.get(k);
    const cv = pixelCanvas(T, T, (c) => host.paintTile(c, k, 0, 0));
    const d = cv.getContext('2d').getImageData(0, 0, T, T).data;
    let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 0) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
    const hex = n ? '#' + [r, g, b].map((v) => Math.round(v / n).toString(16).padStart(2, '0')).join('') : '#7d7a8c';
    avgCache.set(k, hex);
    return hex;
  }

  /* ---------------------------------------------------------------- the map */

  let mapRef = null, built = null, hiddenKey = '';
  const actors = new Map();
  const RAISED = { tree: 1.5, bush: 0.55, wall: 1.0, iwall: 1.3, low: 0.3, fence: 0.7, shelf: 1.15, counter: 0.62, block: 0.85, rack: 1.55, crac: 1.75, gen: 1.0, rock: 0.7 };
  const GREEN = /^(grass|flowers|tallgrass|tree|fence)$/;
  const DRIVE = /^(road|roadline|lot)$/;

  function free(node) {
    node.traverse((n) => {
      if (n.geometry && !owned.has(n.geometry)) n.geometry.dispose();
      if (n.userData && n.userData.free) n.userData.free.forEach((x) => x.dispose());
    });
    scene.remove(node);
  }

  /** What a solid tile a world added looks like in 3D, by its kind's name. */
  function modelFor(k) {
    if (/rack|server/.test(k)) return 'rack';
    if (/crac|cool|hvac/.test(k)) return 'crac';
    if (/gen/.test(k)) return 'gen';
    if (/asteroid|rock|boulder/.test(k)) return 'rock';
    return 'block';
  }

  /* ---------------------------------------------------------------- planes on the floor (world kit 0.13) */
  const PX = 64;   // texture pixels per tile on a plane's painted grid
  /** A plane's grid as a decal lying on the grass: mowed stripes, lines through the tile centers,
      the axes in bold with arrowheads, and numbers along them. */
  function planeDecal(p) {
    const o = host.planeOrigin(p), W = p.w, H = p.h;
    const cv = document.createElement('canvas'); cv.width = W * PX; cv.height = H * PX;
    const g = cv.getContext('2d');
    for (let r = 0; r < H; r++) { g.fillStyle = r % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,40,0,.06)'; g.fillRect(0, r * PX, W * PX, PX); }
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2;
    for (let x = 0; x < W; x++) { g.beginPath(); g.moveTo(x * PX + PX / 2, 0); g.lineTo(x * PX + PX / 2, H * PX); g.stroke(); }
    for (let y = 0; y < H; y++) { g.beginPath(); g.moveTo(0, y * PX + PX / 2); g.lineTo(W * PX, y * PX + PX / 2); g.stroke(); }
    const ax = (o.x - p.x) * PX + PX / 2, ay = (o.y - p.y) * PX + PX / 2;
    g.strokeStyle = '#ffffff'; g.fillStyle = '#ffffff'; g.lineWidth = 6;
    const head = (x, y, dx, dy) => { g.beginPath(); g.moveTo(x + dx * 16, y + dy * 16); g.lineTo(x - dy * 11, y + dx * 11); g.lineTo(x + dy * 11, y - dx * 11); g.closePath(); g.fill(); };
    if (ay >= 0 && ay <= H * PX) { g.beginPath(); g.moveTo(0, ay); g.lineTo(W * PX - 14, ay); g.stroke(); head(W * PX - 18, ay, 1, 0); }
    if (ax >= 0 && ax <= W * PX) { g.beginPath(); g.moveTo(ax, H * PX); g.lineTo(ax, 14); g.stroke(); head(ax, 18, 0, -1); }
    g.font = '700 22px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const label = (t, x, y) => { g.lineWidth = 5; g.strokeStyle = 'rgba(20,40,20,.75)'; g.strokeText(t, x, y); g.fillStyle = '#ffffff'; g.fillText(t, x, y); };
    for (let x = 0; x < W; x++) { const n = p.x + x - o.x; if (n !== 0 && n % 1 === 0) label(String(n), x * PX + PX / 2, Math.min(H * PX - 14, Math.max(14, ay + 22))); }
    for (let y = 0; y < H; y++) { const n = o.y - (p.y + y); if (n !== 0) label(String(n), Math.min(W * PX - 16, Math.max(16, ax - 22)), y * PX + PX / 2); }
    g.font = '800 26px system-ui, sans-serif';
    if (ay >= 0 && ay <= H * PX) label('x', W * PX - 18, ay - 26);
    if (ax >= 0 && ax <= W * PX) label('y', ax + 26, 20);
    label('0', ax - 16, ay + 18);
    const tex = canvasTex(cv);
    const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2), mat);
    m.position.set(p.x + W / 2, 0.006, p.y + H / 2); m.receiveShadow = true; m.renderOrder = 1;
    m.userData.free = [tex, mat];
    return m;
  }
  /** World position of a plane point: the center of its tile. */
  const onPlane = (p, q) => { const w = host.fromPlane(p, q[0], q[1]); return [w[0] + 0.5, w[1] + 0.5]; };
  /** A word that floats over the floor, facing the camera. */
  function tag(text, color) {
    const cv = document.createElement('canvas'), g = cv.getContext('2d');
    g.font = '800 44px system-ui, sans-serif';
    const w = Math.ceil(g.measureText(text).width) + 28; cv.width = w; cv.height = 64;
    g.font = '800 44px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 9; g.strokeStyle = 'rgba(8,10,30,.85)'; g.strokeText(text, w / 2, 34);
    g.fillStyle = color || '#ffffff'; g.fillText(text, w / 2, 34);
    const tex = canvasTex(cv), mat = new THREE.SpriteMaterial({ map: tex, depthWrite: false });
    const sp = new THREE.Sprite(mat); sp.scale.set((0.42 * w) / 64, 0.42, 1); sp.renderOrder = 6;
    sp.userData.free = [tex, mat];
    return sp;
  }
  /** An arrow lying on the floor: a raised flat shaft and head, with a dot at its tail. */
  function floorArrow(a, b, color) {
    const g = new THREE.Group(), dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
    const mat = new THREE.MeshStandardMaterial({ color: col(color), roughness: 0.45, metalness: 0.05, emissive: col(color), emissiveIntensity: 0.18 });
    const parts = [mat];
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 18), mat); dot.position.set(a[0], 0.035, a[1]); dot.castShadow = true; g.add(dot); parts.push(dot.geometry);
    if (len > 0.05) {
      const headL = Math.min(0.42, len * 0.45), shaftL = len - headL;
      const sh = new THREE.Shape();
      sh.moveTo(0, -0.07); sh.lineTo(shaftL, -0.07); sh.lineTo(shaftL, -0.2); sh.lineTo(len, 0); sh.lineTo(shaftL, 0.2); sh.lineTo(shaftL, 0.07); sh.lineTo(0, 0.07); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 });
      geo.rotateX(Math.PI / 2);   // the shape's y becomes the floor's z; extruded upward... then lifted
      const m = new THREE.Mesh(geo, mat);
      m.position.set(a[0], 0.085, a[1]); m.rotation.y = -Math.atan2(dz, dx); m.castShadow = true;
      g.add(m); parts.push(geo);
    }
    g.userData.free = parts;
    return g;
  }
  function floorRing(at, r, color) {
    const mat = new THREE.MeshStandardMaterial({ color: col(color), roughness: 0.5, emissive: col(color), emissiveIntensity: 0.25 });
    const geo = new THREE.TorusGeometry(r, 0.05, 8, 40).rotateX(Math.PI / 2);
    const m = new THREE.Mesh(geo, mat); m.position.set(at[0], 0.05, at[1]); m.castShadow = true;
    m.userData.free = [geo, mat];
    return m;
  }
  let floorV = -1, floorRoot = null;
  /** Rebuild what lies on the floor when the world changes it; rovers move every frame. */
  function drawFloor(map, dt, time) {
    const F = host.floor ? host.floor() : null;
    const planes = map.objs.filter((o) => o.type === 'plane');
    if (!F || !planes.length) return;
    if (F.v !== floorV || !floorRoot || floorRoot.parent !== built.root) {
      floorV = F.v;
      if (floorRoot) { if (floorRoot.parent) floorRoot.parent.remove(floorRoot); free(floorRoot); }
      floorRoot = new THREE.Group(); built.root.add(floorRoot);
      for (const p of planes) {
        const d = F.by[p.id]; if (!d) continue;
        for (const q of d.trail || []) { const w = onPlane(p, q); const m = blob(0.32); m.position.set(w[0], 0.02, w[1]); floorRoot.add(m); }
        for (const r of d.rings || []) {
          const w = onPlane(p, r.at); floorRoot.add(floorRing(w, r.r || 0.45, r.color || '#ffd84d'));
          if (r.label) { const t = tag(r.label, r.color || '#ffd84d'); t.position.set(w[0], 0.75, w[1]); floorRoot.add(t); }
        }
        for (const v of d.arrows || []) {
          const a = onPlane(p, v.from), b = onPlane(p, v.to);
          floorRoot.add(floorArrow(a, b, v.color || '#21d4fd'));
          if (v.label) { const t = tag(v.label, v.color || '#21d4fd'); t.position.set((a[0] + b[0]) / 2, 0.55, (a[1] + b[1]) / 2 - 0.18); floorRoot.add(t); }
        }
      }
    }
    for (const p of planes) {
      const d = F.by[p.id]; if (!d) continue;
      for (const r of d.rovers || []) {
        const color = r.color || '#ef4444';
        const a = actor('rover:' + p.id + ':' + r.id, 'rover|' + color, () => { const n = vehicle(color, false); n.scale.setScalar(0.62); return n; });
        const w = onPlane(p, r.at), h = r.heading || 0;
        a.node.position.set(w[0], 0, w[1]); a.node.rotation.y = Math.atan2(Math.cos(h), -Math.sin(h));
        if (r.moving) a.node.userData.wheels.forEach((wh) => { wh.rotation.x += dt / 60; });
        a.seen = frameNo;
      }
    }
  }

  function setMap() {
    const map = host.map();
    if (built) { free(built.root); actors.forEach((a) => free(a.node)); actors.clear(); }
    mapRef = map;
    const root = new THREE.Group(); scene.add(root);
    const W = map.w, H = map.h;
    const tile = (x, y) => host.tileAt(x, y);
    const kind = (x, y) => tile(x, y).k;
    const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
    const walkable = (x, y) => inside(x, y) && !tile(x, y).solid;

    /* Outdoors or in? Count what the map's edge is made of. */
    let green = 0, edge = 0;
    for (let x = 0; x < W; x++) for (const y of [0, H - 1]) { edge++; if (/tree|grass|flowers|water|path|road|walk|lot/.test(kind(x, y))) green++; }
    for (let y = 0; y < H; y++) for (const x of [0, W - 1]) { edge++; if (/tree|grass|flowers|water|path|road|walk|lot/.test(kind(x, y))) green++; }
    const outdoors = green > edge / 2;
    hemi.color.set(outdoors ? '#eaf4ff' : '#fff4e6'); hemi.groundColor.set(outdoors ? '#5f6e48' : '#3d3a55'); hemi.intensity = outdoors ? 1.05 : 1.3;
    sun.intensity = outdoors ? 2.5 : 1.6;
    const sky = outdoors ? '#bcd9e8' : '#07060f';
    scene.background = new THREE.Color(sky);
    scene.fog = outdoors ? new THREE.Fog(sky, 30, 75) : null;

    /* What stands on each tile, and how tall. Trees and walls with open ground behind them and
       nothing in front are cut low, so they never hide the player. */
    const shape = new Array(W * H).fill(null), height = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const t = tile(x, y), k = t.k;
      let s = null;
      const front = walkable(x, y - 1) && (!inside(x, y + 1) || tile(x, y + 1).solid);
      if (k === 'tree') s = front ? 'bush' : 'tree';
      else if (k === 'wall' || k === 'iwall') s = front ? 'low' : k;
      else if (k === 'fence' || k === 'shelf' || k === 'counter') s = k;
      else if (t.solid && !t.vehicleOnly && k !== 'water' && k !== 'void') s = modelFor(k);
      shape[y * W + x] = s; height[y * W + x] = s ? RAISED[s] : 0;
    }

    /* ---- the ground: one big texture, painted tile by tile from seamless swatches */
    const P = Math.max(16, Math.min(64, Math.floor(4096 / Math.max(W, H))));
    const gcv = document.createElement('canvas'); gcv.width = W * P; gcv.height = H * P;
    const g = gcv.getContext('2d');
    const pat = {};
    const pattern = (name) => pat[name] || (pat[name] = g.createPattern(swatch(name), 'repeat'));
    const known = { grass: 'grass', flowers: 'grass', tallgrass: 'grass', tree: 'grass', fence: 'grass', path: 'dirt', road: 'asphalt', roadline: 'asphalt', lot: 'lot', walk: 'concrete', water: 'water', floor: 'wood', shelf: 'wood', counter: 'wood', iwall: 'wood' };
    /* A solid tile shows whatever it stands on: its first walkable neighbor's ground. */
    const under = (x, y) => {
      const k = kind(x, y);
      if (known[k] || !tile(x, y).solid) return k;
      for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0]]) if (walkable(x + dx, y + dy)) { const n = kind(x + dx, y + dy); if (!tile(x + dx, y + dy).solid) return n; }
      return k;
    };
    const ground = new Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) ground[y * W + x] = under(x, y);
    const gk = (x, y) => (inside(x, y) ? ground[y * W + x] : null);
    const r = rng(1234);
    const band = (px, py, side, depth, fill) => {   // a wavy strip along one edge of a tile
      g.save(); g.beginPath();
      const pts = 7;
      if (side === 'n' || side === 's') {
        const y0 = side === 'n' ? py : py + P, dir = side === 'n' ? 1 : -1;
        g.moveTo(px, y0);
        for (let i = 0; i <= pts; i++) g.lineTo(px + (i / pts) * P, y0 + dir * depth * (0.35 + r() * 0.75));
        g.lineTo(px + P, y0);
      } else {
        const x0 = side === 'w' ? px : px + P, dir = side === 'w' ? 1 : -1;
        g.moveTo(x0, py);
        for (let i = 0; i <= pts; i++) g.lineTo(x0 + dir * depth * (0.35 + r() * 0.75), py + (i / pts) * P);
        g.lineTo(x0, py + P);
      }
      g.closePath(); g.fillStyle = fill; g.fill(); g.restore();
    };
    const NB = [['n', 0, -1], ['s', 0, 1], ['w', -1, 0], ['e', 1, 0]];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = ground[y * W + x], px = x * P, py = y * P;
      const sw = known[k];
      if (sw) { g.fillStyle = pattern(sw); g.fillRect(px, py, P, P); }
      else if (k === 'void') { g.fillStyle = '#05040f'; g.fillRect(px, py, P, P); }
      else {   // a kind the world added, or one with no texture here: the 2D painting, sharp
        g.save(); g.imageSmoothingEnabled = false;
        g.drawImage(pixelCanvas(T, T, (c) => host.paintTile(c, k, 0, 0)), px, py, P, P);
        g.restore();
      }
      if (k === 'tallgrass') { g.fillStyle = 'rgba(15,50,15,.28)'; g.fillRect(px, py, P, P); }
      if (k === 'flowers') for (let i = 0; i < 6; i++) { g.fillStyle = ['#ff6fa8', '#ffd84d', '#ffffff', '#b28dff'][Math.floor(r() * 4)]; g.beginPath(); g.arc(px + r() * P, py + r() * P, P * 0.035, 0, 7); g.fill(); }
      if (k === 'path') for (const [s, dx, dy] of NB) if (GREEN.test(gk(x + dx, y + dy) || '')) band(px, py, s, P * 0.16, pattern('grass'));
      if (k === 'water') for (const [s, dx, dy] of NB) { const n = gk(x + dx, y + dy); if (n && n !== 'water') band(px, py, s, P * 0.14, pattern('sand')); }
      if (DRIVE.test(k) || k === 'walk') for (const [s, dx, dy] of NB) {   // curbs where the hard surface meets something else
        const n = gk(x + dx, y + dy);
        if (!n || DRIVE.test(n) || n === k) continue;
        if (k === 'walk') { if (!DRIVE.test(n) && !GREEN.test(n)) continue; g.fillStyle = GREEN.test(n) ? 'rgba(60,60,55,.35)' : '#dcdcd5'; }
        else g.fillStyle = n === 'walk' ? 'rgba(0,0,0,.4)' : '#a3a39b';
        const c = Math.max(2, P * (k === 'walk' ? 0.04 : 0.06));
        if (s === 'n') g.fillRect(px, py, P, c); if (s === 's') g.fillRect(px, py + P - c, P, c);
        if (s === 'w') g.fillRect(px, py, c, P); if (s === 'e') g.fillRect(px + P - c, py, c, P);
      }
      if (k === 'roadline') {
        const horiz = DRIVE.test(gk(x - 1, y) || '') || DRIVE.test(gk(x + 1, y) || '');
        g.fillStyle = '#f2c94c';
        if (horiz) { g.fillRect(px + P * 0.1, py + P * 0.47, P * 0.35, P * 0.06); g.fillRect(px + P * 0.6, py + P * 0.47, P * 0.35, P * 0.06); }
        else { g.fillRect(px + P * 0.47, py + P * 0.1, P * 0.06, P * 0.35); g.fillRect(px + P * 0.47, py + P * 0.6, P * 0.06, P * 0.35); }
      }
      if (k === 'lot' && gk(x - 1, y) === 'lot') { g.fillStyle = 'rgba(245,245,240,.85)'; g.fillRect(px - P * 0.02, py + P * 0.08, P * 0.04, P * 0.84); }
      if (k === 'walk') { g.fillStyle = 'rgba(70,70,64,.35)'; g.fillRect(px, py, P, 1); g.fillRect(px, py, 1, P); g.fillRect(px + P / 2, py, 1, P); }
      if (known[k] === 'wood') {   // planks, four to a tile, joints staggered
        g.fillStyle = 'rgba(60,35,15,.35)';
        for (let i = 0; i < 4; i++) { g.fillRect(px, py + (i * P) / 4, P, 1); g.fillRect(px + ((x * 3 + i * 5 + y) % 4) * (P / 4), py + (i * P) / 4, 1, P / 4); }
      }
    }
    const groundTex = canvasTex(gcv);
    const groundMat = new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.94 });
    const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2), groundMat);
    groundMesh.position.set(W / 2, 0, H / 2); groundMesh.receiveShadow = true;
    groundMesh.userData.free = [groundTex, groundMat];
    root.add(groundMesh);
    for (const o of map.objs) if (o.type === 'plane') root.add(planeDecal(o));
    if (outdoors) {
      const lawnTex = canvasTex(swatch('grass'));
      lawnTex.wrapS = lawnTex.wrapT = THREE.RepeatWrapping; lawnTex.repeat.set((W + 160) / (SW / P), (H + 160) / (SW / P));
      const lawnMat = new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 0.95 });
      const lawn = new THREE.Mesh(new THREE.PlaneGeometry(W + 160, H + 160).rotateX(-Math.PI / 2), lawnMat);
      lawn.position.set(W / 2, -0.02, H / 2); lawn.receiveShadow = true;
      lawn.userData.free = [lawnTex, lawnMat];
      root.add(lawn);
    }

    /* ---- water that moves */
    const ripples = [];
    {
      const quads = [];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (kind(x, y) === 'water') quads.push([x, y]);
      if (quads.length) {
        const pos = [], uv = [];
        for (const [x, y] of quads) {
          const a = [x, 0.012, y], b = [x + 1, 0.012, y], c = [x + 1, 0.012, y + 1], d = [x, 0.012, y + 1];
          pos.push(...a, ...d, ...c, ...a, ...c, ...b);
          uv.push(x / 3, y / 3, x / 3, (y + 1) / 3, (x + 1) / 3, (y + 1) / 3, x / 3, y / 3, (x + 1) / 3, (y + 1) / 3, (x + 1) / 3, y / 3);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        geo.computeVertexNormals();
        const tex = canvasTex(rippleCanvas()); tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, opacity: 0.55, roughness: 0.12, metalness: 0.2, depthWrite: false });
        const m = new THREE.Mesh(geo, mat); m.userData.free = [tex, mat]; root.add(m);
        ripples.push(tex);
      }
    }

    /* ---- grass that stands up and sways */
    let grassMat = null;
    {
      const spots = [];
      const houseAt = (x, y) => map.objs.some((o) => (o.type === 'building' || o.type === 'plane') && x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h);   // planes are mowed
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const k = kind(x, y);
        if (!(k === 'grass' || k === 'flowers' || k === 'tallgrass') || houseAt(x, y)) continue;
        spots.push([x, y, k]);
      }
      if (spots.length) {
        const blade = new THREE.BufferGeometry();
        blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.022, 0, 0, 0.022, 0, 0, 0.003, 0.16, 0.012], 3));
        blade.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0.4, 1, 0, 0.4, 1, 0, 0.6, 0.8], 3));
        blade.setAttribute('color', new THREE.Float32BufferAttribute([0.45, 0.6, 0.45, 0.45, 0.6, 0.45, 1, 1, 1], 3));
        grassMat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.85 });
        grassMat.onBeforeCompile = (sh) => {
          sh.uniforms.uTime = { get value() { return clock.t; } };
          sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
            #ifdef USE_INSTANCING
              float ph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.45;
              transformed.x += sin(uTime * 1.7 + ph) * 0.035 * position.y / 0.16;
              transformed.z += cos(uTime * 1.3 + ph) * 0.015 * position.y / 0.16;
            #endif`);
        };
        const per = (k) => (k === 'tallgrass' ? 16 : 7);
        const count = spots.reduce((n, s) => n + per(s[2]), 0);
        const inst = new THREE.InstancedMesh(blade, grassMat, count);
        const m = new THREE.Matrix4(), c = new THREE.Color(), rr = rng(99);
        let i = 0;
        for (const [x, y, k] of spots) for (let j = 0; j < per(k); j++) {
          const tall = k === 'tallgrass' ? 2.3 + rr() : 0.7 + rr() * 0.7;
          inst.setMatrixAt(i, TRS(x + 0.05 + rr() * 0.9, 0, y + 0.05 + rr() * 0.9, rr() * Math.PI * 2, 1, tall, 1, (rr() - 0.5) * 0.3));
          c.copy(mix('#3f7d31', '#8cc85c', rr())); if (k === 'tallgrass') c.multiplyScalar(0.8);
          inst.setColorAt(i, c); i++;
        }
        inst.receiveShadow = true;
        inst.userData.free = [blade, grassMat];
        root.add(inst);
        /* Flowers. */
        const fl = spots.filter((s) => s[2] === 'flowers');
        if (fl.length) {
          const fg = new THREE.IcosahedronGeometry(0.035, 0), fm = new THREE.MeshStandardMaterial({ roughness: 0.6 });
          const fi = new THREE.InstancedMesh(fg, fm, fl.length * 4);
          let j = 0;
          for (const [x, y] of fl) for (let n = 0; n < 4; n++) { fi.setMatrixAt(j, TRS(x + 0.1 + rr() * 0.8, 0.1 + rr() * 0.05, y + 0.1 + rr() * 0.8)); fi.setColorAt(j, col(['#ff6fa8', '#ffd84d', '#ffffff', '#b28dff'][Math.floor(rr() * 4)])); j++; }
          fi.userData.free = [fg, fm]; root.add(fi);
        }
      }
    }

    /* ---- everything that stands still, merged */
    const s = new Parts();
    const same = (x, y, want) => inside(x, y) && shape[y * W + x] === want;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const what = shape[y * W + x]; if (!what) continue;
      const cx = x + 0.5, cz = y + 0.5, h1 = host.hash(x, y, 7), h2 = host.hash(y, x, 11), k = kind(x, y);
      if (what === 'tree') {
        const sc = 0.85 + h1 * 0.35, ox = (h2 - 0.5) * 0.2, oz = (h1 - 0.5) * 0.2;
        s.cyl(cx + ox, 0, cz + oz, 0.06 * sc, 0.1 * sc, 0.62 * sc, '#5a3d22', 10);
        if (h2 < 0.28) {   // a pine
          for (let i = 0; i < 3; i++) s.cone(cx + ox, (0.42 + i * 0.3) * sc, cz + oz, (0.46 - i * 0.11) * sc, 0.55 * sc, mix('#24592c', '#3a7d3c', i * 0.4).getStyle(), 12);
        } else {
          const n = 3 + Math.floor(h1 * 2);
          for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2 + h1 * 6, rad = i === 0 ? 0 : 0.17 * sc;
            const rb = (0.3 + host.hash(x + i, y, 31) * 0.12) * sc;
            s.ball(cx + ox + Math.cos(a) * rad, (0.88 + (i === 0 ? 0.12 : 0) + host.hash(x, y + i, 41) * 0.12) * sc, cz + oz + Math.sin(a) * rad, rb, rb * 0.92, rb, mix('#2f6e2c', '#5aa045', host.hash(x, y, 50 + i)).getStyle(), 'std', GEO.lump);
          }
        }
      } else if (what === 'bush') {
        const sc = 0.85 + h1 * 0.3;
        s.ball(cx - 0.12, 0.2 * sc, cz, 0.3 * sc, 0.24 * sc, 0.28 * sc, mix('#2f6e2c', '#4f9a40', h1).getStyle(), 'std', GEO.lump);
        s.ball(cx + 0.15, 0.17 * sc, cz + 0.05, 0.24 * sc, 0.2 * sc, 0.24 * sc, mix('#2f6e2c', '#4f9a40', h2).getStyle(), 'std', GEO.lump);
      } else if (what === 'fence') {
        const along = same(x - 1, y, 'fence') || same(x + 1, y, 'fence') || !(same(x, y - 1, 'fence') || same(x, y + 1, 'fence'));
        s.moved(TRS(cx, 0, cz, along ? 0 : Math.PI / 2), () => {
          s.cyl(-0.42, 0, 0, 0.05, 0.055, 0.72, '#7d5230', 8); s.cone(-0.42, 0.72, 0, 0.055, 0.06, '#7d5230', 8);
          s.box(0, 0.55, 0, 1.0, 0.08, 0.05, '#b8864e'); s.box(0, 0.28, 0, 1.0, 0.08, 0.05, '#b8864e');
        });
      } else if (what === 'shelf') {
        s.box(cx, 0.575, cz, 0.98, 1.15, 0.6, '#6b4a2b');
        const books = ['#b3261e', '#1f3fae', '#1f7a3d', '#e0a000', '#7a3fb0'];
        for (let row = 0; row < 3; row++) {
          s.box(cx, 0.08 + row * 0.36, cz + 0.02, 0.9, 0.03, 0.56, '#8a6038');
          for (let i = 0; i < 6; i++) s.box(x + 0.12 + i * 0.15, 0.24 + row * 0.36, cz + 0.22, 0.12, 0.26 - host.hash(x + i, y, row) * 0.08, 0.16, books[Math.floor(host.hash(x * 7 + i, y, row + 40) * 5)]);
        }
      } else if (what === 'counter') {
        s.box(cx, 0.29, cz, 1, 0.58, 0.96, '#8a6a52'); s.box(cx, 0.6, cz, 1.02, 0.05, 1.0, '#d8cbbb', 'shiny');
      } else if (what === 'rack') {
        s.box(cx, 0.78, cz, 0.98, 1.56, 0.96, '#1e2230');
        for (const face of [-1, 1]) {
          s.box(cx, 0.8, cz + face * 0.485, 0.86, 1.42, 0.01, '#2b3142');
          for (let u = 0; u < 9; u++) {
            s.box(cx, 0.16 + u * 0.15, cz + face * 0.492, 0.8, 0.11, 0.008, '#3a4256');
            for (let l = 0; l < 3; l++) if (host.hash(x * 3 + l, y * 9 + u, face + 5) < 0.6) s.box(cx - 0.32 + l * 0.06, 0.16 + u * 0.15, cz + face * 0.497, 0.025, 0.025, 0.006, host.hash(x + l, y + u, 9) < 0.7 ? '#36f28b' : '#39c7ff', 'glow');
          }
        }
      } else if (what === 'crac') {
        s.box(cx, 0.875, cz, 0.96, 1.75, 0.9, '#d9dde6');
        for (let i = 0; i < 9; i++) s.box(cx - 0.485, 0.35 + i * 0.13, cz, 0.01, 0.05, 0.75, '#9aa1b2');
        s.box(cx - 0.486, 1.5, cz, 0.01, 0.12, 0.3, '#39c7ff', 'glow');
      } else if (what === 'gen') {
        s.box(cx, 0.48, cz, 0.96, 0.9, 0.9, '#6b717f'); s.box(cx, 0.95, cz, 0.98, 0.08, 0.92, '#e6c647');
        s.cyl(cx + 0.3, 1.0, cz - 0.2, 0.06, 0.06, 0.32, '#3c414d', 10);
        for (let i = 0; i < 5; i++) s.box(cx, 0.25 + i * 0.12, cz + 0.455, 0.7, 0.04, 0.01, '#4c515d');
      } else if (what === 'rock') {
        s.add(GEO.rock, '#77747f', TRS(cx, 0.32, cz, h1 * 6, 0.45, 0.36, 0.42));
      } else {
        const hgt = RAISED[what];
        if (what === 'block') {
          const hex = avgColor(k);
          s.box(cx, hgt / 2, cz, 0.98, hgt, 0.98, hex); s.box(cx, hgt + 0.02, cz, 1, 0.04, 1, shade(hex, 1.15));
        } else {
          const stone = what === 'wall' || kind(x, y) === 'wall';
          const hex = stone ? '#8a8f9a' : '#eee2cf';
          s.box(cx, hgt / 2, cz, 1, hgt, 1, hex);
          s.box(cx, hgt + 0.025, cz, 1.02, 0.05, 1.02, stone ? '#a6abb6' : '#cdbfa8');
          if (!stone && hgt > 1) s.box(cx, 0.05, cz, 1.01, 0.1, 1.01, '#a8957a');
        }
      }
    }

    /* ---- houses: walls with windows and a door, a real roof */
    const houses = [];
    hiddenKey = '';
    map.objs.forEach((o) => {
      if (o.type !== 'building') return;
      const gone = !!host.evalProp(o.hidden);
      hiddenKey += gone ? '1' : '0';
      const depth = Math.max(0.6, Math.min(o.h - 0.8, 2.2)), z1 = o.y + o.h - 0.75, z0 = z1 - depth, x0 = o.x + 0.06, x1 = o.x + o.w - 0.06, wallH = 1.65;
      const rise = Math.min(1.05, 0.5 + depth * 0.22), over = 0.2;
      houses.push({ o, x0: o.x, x1: o.x + o.w, y0: o.y, y1: o.y + o.h, top: wallH + rise, cx: o.x + o.w / 2, cz: (z0 + z1) / 2, front: z1, gone });
      if (gone) return;
      const wall = o.wall || '#efe4d0', roofHex = o.color || '#b3463c';
      const cxh = (x0 + x1) / 2, czh = (z0 + z1) / 2, wid = x1 - x0;
      s.box(cxh, wallH / 2, czh, wid, wallH, depth, wall);
      s.box(cxh, 0.09, czh, wid + 0.04, 0.18, depth + 0.04, shade(wall, 0.72));                      // the foundation
      /* The roof: two thick slabs meeting at the ridge, and the gables filled in. */
      const half = depth / 2 + over, slope = Math.hypot(half, rise), ang = Math.atan2(rise, half);
      for (const side of [1, -1]) s.add(GEO.box, roofHex, TRS(cxh, wallH + rise / 2, czh + side * half / 2, 0, wid + over * 2, 0.09, slope + 0.05, side * ang));
      s.box(cxh, wallH + rise + 0.02, czh, wid + over * 2 + 0.02, 0.07, 0.12, shade(roofHex, 0.7));
      const gable = new THREE.Shape(); gable.moveTo(-depth / 2, 0); gable.lineTo(depth / 2, 0); gable.lineTo(0, rise); gable.closePath();
      const gg = new THREE.ExtrudeGeometry(gable, { depth: wid - 0.02, bevelEnabled: false });
      s.add(gg, wall, new THREE.Matrix4().makeTranslation(x0 + 0.01, wallH, czh).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)));
      gg.dispose();
      if (o.w >= 5 && host.hash(o.x, o.y, 3) < 0.6) s.box(x1 - 0.7, wallH + rise * 0.7, czh - depth * 0.15, 0.24, rise * 0.9, 0.24, '#8b5a44');
      /* The front: a door at the door's tile, windows everywhere else. */
      for (let i = 0; i < o.w; i++) {
        const wx = o.x + i + 0.5;
        if (o.door && o.door.x === o.x + i) {
          s.box(wx, 0.56, z1 + 0.01, 0.72, 1.12, 0.06, '#f6f1e6');
          s.box(wx, 0.54, z1 + 0.03, 0.6, 1.04, 0.05, '#6b4226');
          s.box(wx + 0.2, 0.55, z1 + 0.07, 0.05, 0.05, 0.04, '#e8c15a', 'shiny');
          s.box(wx, 0.04, z1 + 0.2, 0.86, 0.08, 0.34, '#b8b2a6');
        } else if (o.w > 1) {
          s.box(wx, 0.98, z1 + 0.012, 0.54, 0.52, 0.04, '#f8f6f0');
          s.box(wx, 0.98, z1 + 0.03, 0.46, 0.44, 0.02, '#4f78b8', 'shiny');
          s.box(wx, 0.98, z1 + 0.042, 0.03, 0.44, 0.01, '#f8f6f0'); s.box(wx, 0.98, z1 + 0.042, 0.46, 0.03, 0.01, '#f8f6f0');
          s.box(wx, 0.7, z1 + 0.05, 0.6, 0.04, 0.1, '#d8d2c4');
        }
      }
    });
    houses.forEach((b) => { if (b.gone) return; for (let y = b.y0; y < b.y1; y++) for (let x = b.x0; x < b.x1; x++) if (inside(x, y) && !(b.o.door && b.o.door.x === x && b.o.door.y === y)) height[y * W + x] = Math.max(height[y * W + x], b.top); });

    /* ---- signs and fixtures that never move go into the same merge */
    const things = [];
    map.objs.forEach((o) => {
      const cx = o.x + 0.5, cz = o.y + 0.5;
      if (o.type === 'sign') {
        s.cyl(cx - 0.3, 0, cz, 0.04, 0.045, 0.72, '#5c4838', 8); s.cyl(cx + 0.3, 0, cz, 0.04, 0.045, 0.72, '#5c4838', 8);
        s.box(cx, 0.66, cz, 0.8, 0.42, 0.06, '#b8864e'); s.box(cx, 0.66, cz + 0.032, 0.72, 0.34, 0.005, '#d9b27a');
        s.box(cx - 0.05, 0.72, cz + 0.036, 0.5, 0.04, 0.005, '#5c4838'); s.box(cx - 0.1, 0.62, cz + 0.036, 0.4, 0.04, 0.005, '#5c4838');
      }
    });
    if (!s.empty) s.meshes(mats).forEach((m) => root.add(m));

    /* ---- things that appear, vanish, bob or turn: each its own small node */
    map.objs.forEach((o) => {
      let node = null, tick = null, mark = null;
      const cx = o.x + 0.5, cz = o.y + 0.5, base = inside(o.x, o.y) ? height[o.y * W + o.x] : 0;
      if (o.type === 'npc') {
        if (o.art && o.art === host.WIZZY) {
          node = wizzy(); node.position.set(cx, 0, cz);
          tick = (time) => { node.position.y = 0.04 + Math.sin(time / 500) * 0.04; node.userData.star.rotation.y = time / 400; node.userData.star.rotation.z = time / 900; };
        } else if (o.art) {
          const g2 = new THREE.Group(); g2.add(standee(host.artSprite(o.art))); g2.add(blob(1.2)); g2.position.set(cx, 0, cz); node = g2;
        } else {
          node = person(Object.assign({}, host.defaultLook, o.look || {})); node.position.set(cx, 0, cz);
          const ph = host.hash(o.x, o.y, 5) * 6;
          tick = (time) => { node.rotation.y = TURN[o._face || o.facing || 'down'] || 0; node.userData.rig.position.y = Math.sin(time / 700 + ph) * 0.006; const a = node.userData.arms; if (a) { a[0].rotation.x = Math.sin(time / 900 + ph) * 0.05; a[1].rotation.x = -a[0].rotation.x; } };
        }
      } else if (o.type === 'hotspot') {
        node = new THREE.Group(); node.position.set(0, 0, 0);
        if (base > 0) { /* it sits on something solid already: just the marker */ }
        else {
          const p = new Parts();
          if (fixture(p, o.icon || 'desk', cx, cz)) p.meshes(mats).forEach((m) => node.add(m));
          else { const st = iconStandee(o.icon); st.position.set(cx, 0, cz); node.add(st); }
        }
        mark = { y: base > 0 ? base + 0.45 : 1.5, x: cx, z: cz };
      } else if (o.type === 'item') {
        node = new THREE.Group();
        const icon = o.icon || 'coin';
        if (icon === 'coin') {
          const c = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 24).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#ffcc33', metalness: 0.8, roughness: 0.25 }));
          c.userData.free = [c.material]; c.castShadow = true; c.position.y = 0.5; node.add(c);
          tick = (time) => { c.rotation.y = time / 300; c.position.y = 0.5 + Math.sin(time / 250 + o.x) * 0.06; };
        } else { const st = iconStandee(icon); st.scale.multiplyScalar(0.8); node.add(st); tick = (time) => { st.position.y = 0.12 + Math.sin(time / 250 + o.x) * 0.06; }; }
        node.add(blob(0.8)); node.position.set(cx, 0, cz);
      } else if (o.type === 'balance') {
        const b = balanceNode(o); node = b.node; tick = b.tick;
      } else if (o.type === 'portal' && o.to && o.to.panel) {
        node = new THREE.Group();
        const b = houses.find((h) => h.o.door && h.o.door.x === o.x && h.o.door.y === o.y);
        mark = { y: b ? 1.45 : 1.2, x: cx, z: cz - (b ? 0.12 : 0) };
      }
      if (!node) return;
      if (mark) { const sp = new THREE.Sprite(markerMat('todo')); sp.scale.set(0.46, 0.46, 1); sp.position.set(mark.x, mark.y, mark.z); sp.userData.base = mark.y; sp.renderOrder = 5; node.add(sp); node.userData.mark = sp; }
      root.add(node); things.push({ o, node, tick });
    });

    built = { root, W, H, height, houses, things, outdoors, ripples };
    floorV = -1; floorRoot = null;
  }

  /* ---------------------------------------------------------------- per frame */

  function actor(key, sig, make) {
    let a = actors.get(key);
    if (a && a.sig !== sig) { free(a.node); a = null; }
    if (!a) { a = { sig, node: make(), seen: 0, yaw: null, stride: 0 }; scene.add(a.node); actors.set(key, a); }
    return a;
  }
  const lookSig = (l) => [l.skin, l.hair, l.shirt, l.pants, l.hat || ''].join('|');
  /** Turn smoothly toward a facing, the short way round. */
  function face(a, facing, dt) {
    const want = TURN[facing] || 0;
    if (a.yaw == null) a.yaw = want;
    let d = want - a.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    a.yaw += d * Math.min(1, (dt || 16) / 70);
    a.node.rotation.y = a.yaw;
  }
  /** Swing arms and legs while moving; ease back to standing when stopped. */
  function stride(a, moving, time, dt) {
    a.stride += ((moving ? 1 : 0) - a.stride) * Math.min(1, (dt || 16) / 90);
    const sw = Math.sin(time / 85) * 0.62 * a.stride;
    walkPose(a.node, sw);
    if (a.node.userData.rig) a.node.userData.rig.position.y = Math.abs(Math.sin(time / 85)) * 0.025 * a.stride;
  }

  let lastW = 0, lastH = 0, frameNo = 0, slowSince = 0, lastNow = 0, warmFrom = 0, avg = 16;
  let onScreen = true;
  const watcher = typeof IntersectionObserver === 'function' ? new IntersectionObserver((es) => { onScreen = es[es.length - 1].isIntersecting; if (!onScreen) { lastNow = 0; slowSince = 0; } }) : null;
  if (watcher) watcher.observe(host.view);
  function fit() {
    const w = host.view.clientWidth, h = host.view.clientHeight;
    if (!w || !h || (w === lastW && h === lastH)) return;
    lastW = w; lastH = h;
    let ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (w * h * ratio * ratio > 2600000) ratio = Math.sqrt(2600000 / (w * h));
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
  }
  const target = new THREE.Vector3(), want = new THREE.Vector3();
  let aimed = null;
  function aim(px, pz, dt) {
    if (roamWas) { roamWas = false; camera.fov = FOV; aimed = null; }
    const size = host.size(), W = built.W, H = built.H;
    const halfV = (FOV * Math.PI) / 360, halfW = (size.w * ZOOM) / 2;
    const dist = halfW / (Math.tan(halfV) * camera.aspect);
    const up = Math.sin(PITCH) * dist, back = Math.cos(PITCH) * dist;
    const north = up / Math.tan(PITCH - halfV) - back, south = back - up / Math.tan(PITCH + halfV);
    const clamp = (val, lo, hi) => (lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, val)));
    const slack = built.outdoors ? SLACK + 2 : SLACK;
    want.set(clamp(px, halfW - slack, W - halfW + slack), 0, clamp(pz - AHEAD, north - HEADROOM - (built.outdoors ? 2 : 0), H - south + slack * 0.5));
    if (aimed !== mapRef || target.distanceTo(want) > 6) { target.copy(want); aimed = mapRef; }
    else target.lerp(want, Math.min(1, (dt || 16) / 160));
    camera.position.set(target.x, up, target.z + back);
    camera.near = Math.max(0.5, dist - 40); camera.far = dist + 120;
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    /* The sun's shadows cover the part of the map the camera sees. */
    sun.position.copy(target).add(SUN); sun.target.position.copy(target); sun.target.updateMatrixWorld();
    const span = Math.max(12, halfW * 1.5);
    const sc = sun.shadow.camera; if (sc.right !== span) { sc.left = -span; sc.right = span; sc.top = span; sc.bottom = -span; sc.updateProjectionMatrix(); }
  }

  /* Walking freely: the camera sits behind the player and looks a little ahead. Anything tall
     between them (a wall, a tree, a house) pulls the camera in, so the player stays in sight. */
  let camDist = null, roamWas = false;
  const ahead = new THREE.Vector3();
  function aimBehind(px, pz, R, dt) {
    const fx = Math.sin(R.yaw), fz = Math.cos(R.yaw), cosP = Math.cos(R.pitch), sinP = Math.sin(R.pitch);
    const headY = R.driving ? 0.55 : 0.8;
    let d = R.dist;
    for (let t = 0.5; t <= R.dist; t += 0.2) {
      const x = px - fx * t * cosP, z = pz - fz * t * cosP, y = headY + t * sinP;
      const tx = Math.floor(x), tz = Math.floor(z);
      if (tx < 0 || tz < 0 || tx >= built.W || tz >= built.H) continue;
      if (built.height[tz * built.W + tx] > y - 0.2) { d = Math.max(1.1, t - 0.3); break; }
    }
    if (!roamWas || camDist == null) camDist = d;
    else camDist += (d - camDist) * Math.min(1, dt / (d < camDist ? 50 : 320));
    roamWas = true;
    if (camera.fov !== ROAM_FOV) camera.fov = ROAM_FOV;
    /* Pulled in close (a wall behind you), the camera rises and looks over your head instead. */
    const lift = Math.max(0, R.dist - camDist) * 0.5;
    camera.position.set(px - fx * camDist * cosP, headY + camDist * sinP + lift, pz - fz * camDist * cosP);
    ahead.set(px + fx * (1.1 + lift * 0.5), headY * 0.85 - lift * 0.1, pz + fz * (1.1 + lift * 0.5));
    camera.near = 0.08; camera.far = 140;
    camera.lookAt(ahead);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    target.set(px, 0, pz);
    sun.position.copy(target).add(SUN); sun.target.position.copy(target); sun.target.updateMatrixWorld();
    const sc = sun.shadow.camera; if (sc.right !== 18) { sc.left = -18; sc.right = 18; sc.top = 18; sc.bottom = -18; sc.updateProjectionMatrix(); }
  }

  /* On a plane (a mini game), the camera rises above the whole grid, north up, and eases there. */
  const FOCUS_PITCH = (60 * Math.PI) / 180;
  const fLook = new THREE.Vector3(), fPos = new THREE.Vector3(), fWantPos = new THREE.Vector3(), fWantLook = new THREE.Vector3();
  let focusing = false;
  function aimFocus(f, dt) {
    if (camera.fov !== FOV) { camera.fov = FOV; }
    const halfV = (FOV * Math.PI) / 360;
    const d = Math.max((f.w / 2 + 1.2) / (Math.tan(halfV) * camera.aspect), ((f.h / 2 + 1.4) * Math.sin(FOCUS_PITCH)) / Math.tan(halfV));
    fWantLook.set(f.x + f.w / 2, 0, f.y + f.h / 2 + 0.3);
    fWantPos.set(fWantLook.x, Math.sin(FOCUS_PITCH) * d, fWantLook.z + Math.cos(FOCUS_PITCH) * d);
    if (!focusing) { fPos.copy(camera.position); const dir = new THREE.Vector3(); camera.getWorldDirection(dir); fLook.copy(camera.position).addScaledVector(dir, 6); focusing = true; }
    const k = Math.min(1, (dt || 16) / 240);
    fPos.lerp(fWantPos, k); fLook.lerp(fWantLook, k);
    camera.position.copy(fPos);
    camera.near = 0.3; camera.far = d + 80;
    camera.lookAt(fLook);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    roamWas = false; aimed = null;
    target.copy(fLook);
    sun.position.copy(fLook).add(SUN); sun.target.position.copy(fLook); sun.target.updateMatrixWorld();
    const span = Math.max(12, f.w * 0.8, f.h * 0.8);
    const sc = sun.shadow.camera; if (sc.right !== span) { sc.left = -span; sc.right = span; sc.top = span; sc.bottom = -span; sc.updateProjectionMatrix(); }
  }

  function frame(info) {
    if (!view.on) return;
    if (!info.focus) focusing = false;
    const now = performance.now();
    fit();
    const map = host.map();
    if (map !== mapRef) setMap();
    else {
      let key = '';
      for (const o of map.objs) if (o.type === 'building') key += host.evalProp(o.hidden) ? '1' : '0';
      if (key !== hiddenKey) setMap();
    }
    const time = host.clock(), S = host.state(), dt = info.dt || 16;
    clock.t = time / 1000;
    frameNo++;
    for (const t of built.ripples) { t.offset.x = (time / 9000) % 1; t.offset.y = (time / 14000) % 1; }

    for (const t of built.things) {
      const o = t.o;
      const showIt = !host.evalProp(o.hidden) && !(o.type === 'item' && host.isPicked(o));
      t.node.visible = showIt;
      if (!showIt) continue;
      if (t.tick) t.tick(time);
      const sp = t.node.userData.mark;
      if (sp) { sp.material = markerMat(host.markerOf(o) || 'todo'); sp.position.y = sp.userData.base + Math.sin(time / 300) * 0.05; }
    }

    for (const o of host.cars()) {
      if (host.evalProp(o.hidden) || S.driving === o.id || host.peerDriving(o.id)) continue;
      const p = host.carPos(o); if (p.map !== map.id) continue;
      const color = o.color || '#b3261e';
      const a = actor('car:' + o.id, color + (o.sprite || ''), () => vehicle(color, o.sprite === 'ship'));
      a.node.position.set(p.x + 0.5, 0, p.y + 0.5); a.node.rotation.y = TURN[p.facing || o.facing || 'down']; a.seen = frameNo;
    }

    const pl = host.player, car = host.driving(), R = info.roam;
    const moving = R ? R.moving : !!pl.moving;
    let me;
    if (car) {
      const color = car.color || '#b3261e';
      me = actor('me', 'car|' + color + (car.sprite || ''), () => vehicle(color, car.sprite === 'ship'));
      me.node.position.set(info.x + 0.5, moving ? Math.abs(Math.sin(time / 60)) * 0.012 : 0, info.y + 0.5);
      if (moving) me.node.userData.wheels.forEach((w) => { w.rotation.x += dt / 60; });
    } else {
      const look = Object.assign({}, host.defaultLook, S.look || {});
      me = actor('me', lookSig(look), () => person(look));
      const gx = pl.moving ? pl.moving.tx : pl.x, gy = pl.moving ? pl.moving.ty : pl.y;
      const deep = host.tileAt(gx, gy).grass && (!pl.moving || pl.moving.t > 0.5);
      me.node.position.set(info.x + 0.5, (deep ? -0.16 : 0) + (R ? R.z : 0), info.y + 0.5);
      stride(me, moving, time, dt);
    }
    if (R) { me.yaw = R.heading; me.node.rotation.y = R.heading; } else face(me, pl.facing, dt);
    me.seen = frameNo;

    for (const p of info.peers || []) {
      const a = p.driving
        ? actor('peer:' + p.id, 'car|' + p.car + p.vehicle, () => vehicle(p.car, p.vehicle === 'ship'))
        : actor('peer:' + p.id, lookSig(p.look), () => person(p.look));
      a.node.position.set(p.x + 0.5, !p.driving && p.grass ? -0.16 : 0, p.y + 0.5);
      face(a, p.facing, dt); a.seen = frameNo;
      if (!p.driving) stride(a, p.walking, time, dt);
    }
    drawFloor(map, dt, time);
    actors.forEach((a, key) => { if (a.seen !== frameNo) { free(a.node); actors.delete(key); } });

    if (info.focus) aimFocus(info.focus, dt); else if (R) aimBehind(info.x + 0.5, info.y + 0.5, R, dt); else aim(info.x + 0.5, info.y + 0.5, dt);
    if (!onScreen) return;
    renderer.render(scene, camera);

    if (lastNow) avg += (Math.min(now - lastNow, GAP_MS) - avg) * 0.08; else warmFrom = now;
    lastNow = now;
    if (!keep && now - warmFrom > WARM_MS && document.visibilityState === 'visible') {
      if (avg > SLOW_MS) { if (!slowSince) slowSince = now; else if (now - slowSince > SLOW_FOR) { slowSince = 0; host.fail('slow'); } }
      else slowSince = 0;
    }
  }

  /* ---------------------------------------------------------------- pointing and labels */

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(clientX, clientY) {
    if (!built) return null;
    const rect = canvas.getBoundingClientRect();
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction;
    if (d.y >= -1e-4) return null;
    const { W, H, height, houses } = built;
    const tEnd = -o.y / d.y, tStart = Math.max(0, (3 - o.y) / d.y);
    for (let t = tStart; t < tEnd; t += 0.05) {
      const y = o.y + d.y * t, tx = Math.floor(o.x + d.x * t), ty = Math.floor(o.z + d.z * t);
      if (tx < 0 || ty < 0 || tx >= W || ty >= H) continue;
      const top = height[ty * W + tx];
      if (top > 0 && y <= top) {
        const b = top > 1 && houses.find((h) => !h.gone && tx >= h.x0 && tx < h.x1 && ty >= h.y0 && ty < h.y1);
        return b && b.o.door ? { x: b.o.door.x, y: b.o.door.y } : { x: tx, y: ty };
      }
    }
    const gx = Math.floor(o.x + d.x * tEnd), gy = Math.floor(o.z + d.z * tEnd);
    return gx < 0 || gy < 0 || gx >= W || gy >= H ? null : { x: gx, y: gy };
  }
  const v = new THREE.Vector3(), vc = new THREE.Vector3();
  function project(x, y, h = 0) {
    vc.set(x, h, y).applyMatrix4(camera.matrixWorldInverse);
    if (vc.z > -0.15) return { x: -9999, y: -9999 };   // behind the camera
    v.set(x, h, y).project(camera);
    return { x: ((v.x + 1) / 2) * (host.view.clientWidth || 1), y: ((1 - v.y) / 2) * (host.view.clientHeight || 1) };
  }
  /** Where a building's name goes. A building whose whole front is past the top of the view
      gets no name, so far-off names do not pile up along the top edge. */
  function anchor(o) {
    const b = built && built.houses.find((h) => h.o === o);
    if (!b) return project(o.x + (o.w || 1) / 2, o.y, 1.6);
    if (b.gone) return { x: -9999, y: -9999 };
    if (roamWas) { if (Math.hypot(b.cx - target.x, b.cz - target.z) > 16) return { x: -9999, y: -9999 }; }
    else if (project(b.cx, b.front, 0.3).y < 0) return { x: -9999, y: -9999 };
    return project(b.cx, b.cz, b.top + 0.3);
  }

  function dispose() {
    view.on = false;
    if (built) free(built.root);
    actors.forEach((a) => free(a.node)); actors.clear();
    owned.forEach((x) => x.dispose());
    if (watcher) watcher.disconnect();
    renderer.dispose();
  }

  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); host.fail('lost'); });

  const view = { on: false, roam: true, version, frame, pick, project, anchor, dispose, get info() { return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, frameMs: Math.round(avg) }; } };
  fit(); setMap(); aim(host.player.x + 0.5, host.player.y + 0.5, 0);
  canvas._wyz3d = view;
  return view;
}

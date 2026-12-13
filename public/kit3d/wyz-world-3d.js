/**
 * WYZCON WORLD KIT: THE 3D VIEW  (renderer 0.2, for world kit 0.9 and later)
 *
 * Draws a world as low-poly 3D. It reads the same maps and objects the 2D view reads and
 * changes nothing about how a world works: the world kit still does the walking, the doors,
 * the talking and the saves. This file only draws.
 *
 * The world kit loads it when someone turns 3D on:
 *
 *     import('/kit3d/wyz-world-3d.js').then((m) => m.create(host))
 *     m.portrait(canvas) draws one person for the character picker.
 *
 * `host` is the read-only window into the world that the kit hands over (see host3d() in
 * kit/wyz-world.js). The renderer gives back:
 *
 *     frame({ x, y, dt, peers })   draw one frame; x, y are the player's position in tiles
 *     pick(clientX, clientY)       the tile under a click, or null
 *     project(x, y, height)        a point in the world as a position inside the view, in CSS pixels
 *     anchor(building)             where a building's name label goes
 *     dispose()
 *     on                           the kit sets this; false means "do not draw"
 *
 * The look: the ground is the 2D map itself, pixel for pixel, laid flat. Everything that
 * stands up (trees, walls, houses, people, Wizzy) is built from a few flat-colored shapes.
 * The whole static scene is two draw calls, so it runs on a school laptop. If it still runs
 * too slowly it tells the kit, and the kit goes back to 2D.
 *
 * Coordinates: tile (x, y) covers x..x+1 across and y..y+1 away from the camera's side.
 * In 3D that is X = x, Z = y, and Y is up. One tile is one unit.
 */
import * as THREE from './vendor/three.module.min.js';

export const version = '0.2';

const PITCH = (48 * Math.PI) / 180;      // how far the camera looks down
const FOV = 20;                          // narrow, so the map reads like a model on a table
const ZOOM = 0.8;                        // share of the 2D view's width shown at the player's row
const SLACK = 1.2;                       // how many tiles past the map's edge the camera may show
const HEADROOM = 2.2;                    // extra shown past the far edge, so roofs there fit
const AHEAD = 0.8;                       // the player sits this far below the middle, to see more ahead
const TURN = { down: 0, up: Math.PI, left: -Math.PI / 2, right: Math.PI / 2 };   // models face the camera by default
const SLOW_MS = 66;                      // slower than this per frame for SLOW_FOR ms means "too slow"
const SLOW_FOR = 3000;
const WARM_MS = 1500;                    // the first moments (loading, building the map) are not judged
const GAP_MS = 250;                      // a longer gap (a hidden tab, a new map) counts as one frame this long

/* ------------------------------------------------------------------ shapes */

const colorCache = new Map();
function rgb(hex) {
  let c = colorCache.get(hex);
  if (!c) { const k = new THREE.Color(hex); c = [k.r, k.g, k.b]; colorCache.set(hex, c); }
  return c;
}

/** Collects flat-colored triangles into one geometry. Faces are shaded flat, so no normals. */
class Shapes {
  constructor() { this.p = []; this.c = []; this.m = null; }
  /** Everything added inside fn is moved by the matrix first. */
  moved(matrix, fn) { const old = this.m; this.m = old ? old.clone().multiply(matrix) : matrix; fn(); this.m = old; }
  tri(a, b, c, hex) {
    const col = rgb(hex);
    for (const v of [a, b, c]) {
      if (this.m) { const q = new THREE.Vector3(v[0], v[1], v[2]).applyMatrix4(this.m); this.p.push(q.x, q.y, q.z); }
      else this.p.push(v[0], v[1], v[2]);
      this.c.push(col[0], col[1], col[2]);
    }
  }
  quad(a, b, c, d, hex) { this.tri(a, b, c, hex); this.tri(a, c, d, hex); }
  /** A box centered on (cx, cy, cz). `skip` names faces to leave out: 'px', 'nx', 'pz', 'nz', 'ny'. */
  box(cx, cy, cz, sx, sy, sz, hex, skip = '', top = hex) {
    const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
    this.quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], top);
    if (!skip.includes('pz')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], hex);
    if (!skip.includes('nz')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], hex);
    if (!skip.includes('px')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], hex);
    if (!skip.includes('nx')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], hex);
    if (!skip.includes('ny')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], hex);
  }
  cone(cx, y0, cz, r, h, seg, hex, turn = 0) {
    for (let i = 0; i < seg; i++) {
      const a = turn + (i / seg) * Math.PI * 2, b = turn + ((i + 1) / seg) * Math.PI * 2;
      this.tri([cx, y0 + h, cz], [cx + Math.cos(a) * r, y0, cz + Math.sin(a) * r], [cx + Math.cos(b) * r, y0, cz + Math.sin(b) * r], hex);
    }
  }
  cyl(cx, y0, cz, rTop, rBot, h, seg, hex, top = hex) {
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2, b = ((i + 1) / seg) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      this.quad([cx + ca * rBot, y0, cz + sa * rBot], [cx + cb * rBot, y0, cz + sb * rBot], [cx + cb * rTop, y0 + h, cz + sb * rTop], [cx + ca * rTop, y0 + h, cz + sa * rTop], hex);
      this.tri([cx, y0 + h, cz], [cx + ca * rTop, y0 + h, cz + sa * rTop], [cx + cb * rTop, y0 + h, cz + sb * rTop], top);
      this.tri([cx, y0, cz], [cx + cb * rBot, y0, cz + sb * rBot], [cx + ca * rBot, y0, cz + sa * rBot], top);
    }
  }
  /** A small faceted ball: two pyramids on a ring. */
  ball(cx, cy, cz, r, hex, seg = 6) {
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2, b = ((i + 1) / seg) * Math.PI * 2;
      const pa = [cx + Math.cos(a) * r, cy, cz + Math.sin(a) * r], pb = [cx + Math.cos(b) * r, cy, cz + Math.sin(b) * r];
      this.tri([cx, cy + r, cz], pa, pb, hex);
      this.tri([cx, cy - r, cz], pb, pa, hex);
    }
  }
  /** A pitched roof over x0..x1, z0..z1, sitting at y0, ridge running left to right. */
  roof(x0, x1, z0, z1, y0, rise, hex, gable) {
    const zm = (z0 + z1) / 2, y1 = y0 + rise;
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, zm], [x0, y1, zm], hex);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, zm], [x1, y1, zm], hex);
    this.tri([x0, y0, z0], [x0, y0, z1], [x0, y1, zm], gable);
    this.tri([x1, y0, z1], [x1, y0, z0], [x1, y1, zm], gable);
  }
  get empty() { return this.p.length === 0; }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    return g;
  }
}

const at = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
const turned = (ry) => new THREE.Matrix4().makeRotationY(ry);

/* ------------------------------------------------------------------ the person */

/** A blocky person from a look ({ skin, hair, shirt, pants, hat }). Faces the camera.
    mesh() and shadow() come from whoever draws it: a world, or the character picker's portrait. */
function personModel(look, mesh, shadow) {
  const g = new THREE.Group();
  const body = new Shapes();
  body.box(0, 0.47, 0, 0.4, 0.34, 0.24, look.shirt);
  body.box(0, 0.81, 0, 0.36, 0.32, 0.32, look.skin);
  body.box(0, 0.95, -0.01, 0.4, 0.12, 0.36, look.hair);
  body.box(0, 0.82, -0.15, 0.4, 0.3, 0.08, look.hair);
  body.box(-0.08, 0.82, 0.162, 0.05, 0.07, 0.02, '#1b1b1b');
  body.box(0.08, 0.82, 0.162, 0.05, 0.07, 0.02, '#1b1b1b');
  if (look.hat) { body.box(0, 1.04, 0, 0.44, 0.1, 0.4, look.hat); body.box(0, 0.995, 0.2, 0.36, 0.04, 0.14, look.hat); }
  g.add(mesh(body));
  const limb = (x, y, w, h, d, hex, tip, tipH) => {
    const s = new Shapes();
    s.box(0, -h / 2, 0, w, h, d, hex);
    s.box(0, -h - tipH / 2 + 0.001, 0, w, tipH, d, tip);
    const m = mesh(s); m.position.set(x, y, 0); g.add(m); return m;
  };
  g.userData.legs = [limb(-0.1, 0.32, 0.15, 0.24, 0.17, look.pants, '#2a2a2a', 0.08), limb(0.1, 0.32, 0.15, 0.24, 0.17, look.pants, '#2a2a2a', 0.08)];
  g.userData.arms = [limb(-0.26, 0.63, 0.1, 0.22, 0.14, look.shirt, look.skin, 0.08), limb(0.26, 0.63, 0.1, 0.22, 0.14, look.shirt, look.skin, 0.08)];
  g.add(shadow());
  return g;
}
/** Swing the legs and arms: 0 stands still, about 0.7 is a full stride. */
function walkPose(p, swing) {
  const { legs, arms } = p.userData;
  if (!legs) return;
  legs[0].rotation.x = swing; legs[1].rotation.x = -swing;
  arms[0].rotation.x = -swing * 0.8; arms[1].rotation.x = swing * 0.8;
}

/**
 * The character picker's picture: one person, drawn the way the world will draw them.
 *   const p = portrait(canvas, { onLost });   p.set(look, facing, swing);   p.dispose();
 * It draws only when set() is called, so it costs nothing while nobody changes anything.
 */
export function portrait(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9a94c4, 1.7));
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.9);
  sun.position.set(-0.55, 1, 0.62);
  scene.add(sun);
  const flat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
  const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2, depthWrite: false });
  const shadowGeo = new THREE.CircleGeometry(0.3, 14).rotateX(-Math.PI / 2);
  const mesh = (shapes) => new THREE.Mesh(shapes.geometry(), flat);
  const shadow = () => { const m = new THREE.Mesh(shadowGeo, shadowMat); m.position.y = 0.012; m.renderOrder = 1; return m; };
  const camera = new THREE.PerspectiveCamera(FOV, 0.75, 0.5, 60);
  const TALL = 1.5, MID = 0.56, TILT = (22 * Math.PI) / 180;   // the slice of height shown, its middle, and how far the camera looks down
  let node = null, sig = '', lost = false, lastW = 0, lastH = 0;
  function fit() {
    const w = canvas.clientWidth || 96, h = canvas.clientHeight || 128;
    if (w === lastW && h === lastH) return;
    lastW = w; lastH = h;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const dist = TALL / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.position.set(0, MID + Math.sin(TILT) * dist, Math.cos(TILT) * dist);
    camera.lookAt(0, MID, 0);
    camera.updateProjectionMatrix();
  }
  function drop() {
    if (!node) return;
    scene.remove(node);
    node.traverse((o) => { if (o.geometry && o.geometry !== shadowGeo) o.geometry.dispose(); });
    node = null;
  }
  function set(look, facing, swing) {
    const next = [look.skin, look.hair, look.shirt, look.pants, look.hat || ''].join('|');
    if (next !== sig) { drop(); node = personModel(look, mesh, shadow); scene.add(node); sig = next; }
    node.rotation.y = TURN[facing] || 0;
    walkPose(node, swing || 0);
    if (lost) return;
    fit();
    renderer.render(scene, camera);
  }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; if (opts.onLost) opts.onLost(); });
  function dispose() { drop(); flat.dispose(); shadowMat.dispose(); shadowGeo.dispose(); renderer.dispose(); }
  return { set, dispose };
}

/* ------------------------------------------------------------------ the renderer */

export function create(host) {
  const canvas = host.canvas, T = host.T;
  const keep = /[?&]keep3d\b/.test(location.search);   // tests: never fall back for being slow

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'default' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 5 / 3, 1, 400);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9a94c4, 1.7));
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.9);
  sun.position.set(-0.55, 1, 0.62);
  scene.add(sun);

  /* One material for every flat-colored shape, one for shadows, a few for markers. */
  const flat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
  const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2, depthWrite: false });
  const shadowGeo = new THREE.CircleGeometry(0.3, 14).rotateX(-Math.PI / 2);
  const owned = new Set([flat, shadowMat, shadowGeo]);   // things to free in dispose()

  function pixelTexture(source) {
    const t = new THREE.CanvasTexture(source);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  function pixelCanvas(w, h, paint) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; paint(g);
    return c;
  }
  /** A flat picture that always faces the camera, standing on its bottom edge. */
  function standee(source, tall = source.height / T) {
    const tex = pixelTexture(source);
    const mat = new THREE.SpriteMaterial({ map: tex, alphaTest: 0.5 });
    const s = new THREE.Sprite(mat);
    s.center.set(0.5, 0);
    s.scale.set((tall * source.width) / source.height, tall, 1);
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
    const tex = pixelTexture(cv);
    const mat = new THREE.SpriteMaterial({ map: tex, alphaTest: 0.5, depthTest: false });
    owned.add(tex); owned.add(mat);
    return (markerMats[kind] = mat);
  }

  const mesh = (shapes) => new THREE.Mesh(shapes.geometry(), flat);
  const shadow = (size = 1) => { const m = new THREE.Mesh(shadowGeo, shadowMat); m.position.y = 0.012; m.scale.setScalar(size); m.renderOrder = 1; return m; };

  /* ---------------------------------------------------------------- models */

  const person = (look) => personModel(look, mesh, shadow);
  const walk = (p, moving, time) => walkPose(p, moving ? Math.sin(time / 70) * 0.7 : 0);

  /** Wizzy, the Wyzcon mascot: the blue wizard hat with a face and a wand. */
  function wizzy() {
    const g = new THREE.Group();
    const s = new Shapes();
    s.cyl(0, 0.03, 0, 0.5, 0.54, 0.07, 12, '#1c5fc4', '#2b7fe0');            // brim
    s.cone(0, 0.1, 0, 0.37, 0.78, 10, '#3aa3ee', Math.PI / 10);              // the hat
    s.moved(at(-0.02, 0.8, 0).multiply(new THREE.Matrix4().makeRotationZ(1.05)), () => s.cone(0, 0, 0, 0.1, 0.26, 6, '#7fd3fb'));   // the bent tip
    s.ball(-0.1, 0.43, 0.2, 0.09, '#ffffff'); s.ball(0.1, 0.43, 0.2, 0.09, '#ffffff');   // eyes
    s.ball(-0.09, 0.43, 0.27, 0.042, '#10131f'); s.ball(0.11, 0.43, 0.27, 0.042, '#10131f');
    s.box(0, 0.27, 0.27, 0.2, 0.08, 0.05, '#10131f'); s.box(0.01, 0.25, 0.285, 0.09, 0.04, 0.04, '#f47c6c');   // the smile
    s.box(-0.36, 0.3, 0.08, 0.12, 0.1, 0.12, '#3aa3ee');                     // left hand
    s.box(0.38, 0.42, 0.1, 0.12, 0.12, 0.12, '#3aa3ee');                     // right hand, holding the wand
    s.moved(at(0.38, 0.36, 0.1).multiply(new THREE.Matrix4().makeRotationZ(-0.16)), () => s.cyl(0, 0, 0, 0.022, 0.022, 0.62, 5, '#7a4a25'));
    g.add(mesh(s));
    const star = new Shapes();
    for (let i = 0; i < 4; i++) star.moved(new THREE.Matrix4().makeRotationZ((i * Math.PI) / 2), () => star.cone(0, 0.03, 0, 0.045, 0.12, 4, '#ffd84d'));
    star.ball(0, 0, 0, 0.055, '#fff3b0', 4);
    const sm = mesh(star); sm.position.set(0.48, 1.03, 0.1); g.add(sm);
    g.userData.star = sm;
    g.add(shadow(1.7));
    g.scale.setScalar(0.86);
    return g;
  }

  function vehicle(color, ship) {
    const s = new Shapes();
    s.box(0, 0.26, 0, 0.66, 0.26, 0.94, color);
    s.box(0, 0.48, -0.06, 0.56, 0.2, 0.46, '#dfe6f5');
    s.box(0, 0.48, 0.175, 0.5, 0.15, 0.02, '#2a3a5c'); s.box(0, 0.48, -0.295, 0.5, 0.15, 0.02, '#2a3a5c');
    s.box(-0.2, 0.3, 0.475, 0.14, 0.08, 0.02, '#ffe98a'); s.box(0.2, 0.3, 0.475, 0.14, 0.08, 0.02, '#ffe98a');
    if (ship) { s.box(0, 0.3, -0.5, 0.4, 0.14, 0.08, '#39e6ff'); s.box(-0.42, 0.24, -0.1, 0.2, 0.06, 0.5, color); s.box(0.42, 0.24, -0.1, 0.2, 0.06, 0.5, color); }
    else for (const [x, z] of [[-0.33, 0.28], [0.33, 0.28], [-0.33, -0.28], [0.33, -0.28]]) s.box(x, 0.11, z, 0.12, 0.22, 0.24, '#1b1b22');
    const g = new THREE.Group(); g.add(mesh(s)); g.add(shadow(1.9));
    return g;
  }

  /** The things a student sits down at. Returns null for an icon with no model (it gets a standee). */
  function fixture(icon) {
    const s = new Shapes();
    const desk = () => { s.box(0, 0.5, 0, 0.9, 0.07, 0.52, '#8a5a30', '', '#a06a3a'); for (const [x, z] of [[-0.4, 0.2], [0.4, 0.2], [-0.4, -0.2], [0.4, -0.2]]) s.box(x, 0.235, z, 0.07, 0.47, 0.07, '#5c3b1e'); };
    if (icon === 'desk') { desk(); s.box(-0.12, 0.545, 0.04, 0.34, 0.02, 0.24, '#fff8e6'); }
    else if (icon === 'pc') { desk(); s.box(0, 0.6, -0.08, 0.08, 0.14, 0.08, '#2a2a35'); s.box(0, 0.8, -0.08, 0.56, 0.36, 0.05, '#2a2a35'); s.box(0, 0.8, -0.05, 0.48, 0.28, 0.01, '#39e6ff'); s.box(0, 0.55, 0.14, 0.4, 0.02, 0.12, '#d9d9e2'); }
    else if (icon === 'board') { s.box(0, 0.86, 0, 0.92, 0.62, 0.06, '#4b4b55'); s.box(0, 0.86, 0.035, 0.82, 0.52, 0.01, '#f6f6ff'); s.box(-0.08, 0.96, 0.045, 0.46, 0.04, 0.01, '#1f3fae'); s.box(-0.14, 0.84, 0.045, 0.34, 0.04, 0.01, '#1f3fae'); s.box(-0.36, 0.275, 0, 0.06, 0.55, 0.06, '#4b4b55'); s.box(0.36, 0.275, 0, 0.06, 0.55, 0.06, '#4b4b55'); }
    else if (icon === 'chest') { s.box(0, 0.2, 0, 0.7, 0.4, 0.48, '#8a5a30'); s.box(0, 0.47, 0, 0.72, 0.14, 0.5, '#b8864e'); s.box(0, 0.36, 0.25, 0.1, 0.14, 0.03, '#ffd84d'); }
    else if (icon === 'flag') { s.box(-0.2, 0.62, 0, 0.07, 1.24, 0.07, '#5c4838'); s.box(0.1, 1.02, 0, 0.54, 0.36, 0.04, '#ff6fd8'); }
    else if (icon === 'kiosk') { s.box(0, 0.48, 0, 0.7, 0.96, 0.5, '#7a3fb0'); s.box(0, 0.62, 0.255, 0.48, 0.38, 0.01, '#f0e3cf'); }
    else if (icon === 'gate') { s.box(-0.32, 0.5, 0, 0.16, 1, 0.16, '#5b6485'); s.box(0.32, 0.5, 0, 0.16, 1, 0.16, '#5b6485'); for (const y of [0.25, 0.52, 0.8]) s.box(0, y, 0, 0.5, 0.1, 0.08, '#9aa3c4'); }
    else return null;
    return mesh(s);
  }
  function iconStandee(icon) { return standee(pixelCanvas(T, T, (c) => host.paintIcon(c, icon)), 0.9); }

  /* ---------------------------------------------------------------- the map */

  let mapRef = null, built = null;          // built: everything made for the current map
  let hiddenKey = '';
  const actors = new Map();                 // player, teammates and cars, kept between frames

  const RAISED = { tree: 1.3, bush: 0.5, wall: 1.0, iwall: 1.25, low: 0.3, fence: 0.7, shelf: 1.1, counter: 0.62, block: 0.8 };

  function free(node) {
    node.traverse((n) => {
      if (n.geometry && !owned.has(n.geometry)) n.geometry.dispose();
      if (n.userData && n.userData.free) n.userData.free.forEach((x) => x.dispose());
    });
    scene.remove(node);
  }

  function setMap() {
    const map = host.map();
    if (built) { free(built.root); actors.forEach((a) => free(a.node)); actors.clear(); }
    mapRef = map;
    const root = new THREE.Group(); scene.add(root);
    const W = map.w, H = map.h;
    const kind = (x, y) => host.tileAt(x, y).k;
    const walkable = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !host.tileAt(x, y).solid;
    const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

    /* What stands on each tile, and how tall. Things with open ground behind them and
       nothing in front (the camera's side) are cut low so they do not hide the player. */
    const shape = new Array(W * H).fill(null), height = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const t = host.tileAt(x, y), k = t.k;
      let s = null;
      const front = walkable(x, y - 1) && (!inside(x, y + 1) || host.tileAt(x, y + 1).solid);
      if (k === 'tree') s = front ? 'bush' : 'tree';
      else if (k === 'wall' || k === 'iwall') s = front ? 'low' : k;
      else if (k === 'fence' || k === 'shelf' || k === 'counter') s = k;
      else if (t.solid && !t.vehicleOnly && k !== 'water' && k !== 'void') s = 'block';
      shape[y * W + x] = s; height[y * W + x] = s ? RAISED[s] : 0;
    }

    /* The ground: the 2D map, painted once, laid flat. Trees and fences stand on grass. */
    const groundCv = pixelCanvas(W * T, H * T, (c) => {
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const k = kind(x, y);
        host.paintTile(c, k === 'tree' || k === 'fence' ? 'grass' : k, x, y);
      }
    });
    const groundTex = pixelTexture(groundCv);
    const groundMat = new THREE.MeshLambertMaterial({ map: groundTex });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2), groundMat);
    ground.position.set(W / 2, 0, H / 2);
    ground.userData.free = [groundTex, groundMat];
    root.add(ground);

    /* Past the edge of the map: more grass outdoors, darkness indoors. */
    let green = 0, edge = 0;
    for (let x = 0; x < W; x++) for (const y of [0, H - 1]) { edge++; if (/tree|grass|flowers|water|path|road|walk|lot/.test(kind(x, y))) green++; }
    for (let y = 0; y < H; y++) for (const x of [0, W - 1]) { edge++; if (/tree|grass|flowers|water|path|road|walk|lot/.test(kind(x, y))) green++; }
    const outdoors = green > edge / 2;
    scene.background = new THREE.Color(outdoors ? '#4f9a44' : '#05040f');
    if (outdoors) {
      const lawnCv = pixelCanvas(4 * T, 4 * T, (c) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) host.paintTile(c, 'grass', x, y); });
      const lawnTex = pixelTexture(lawnCv);
      lawnTex.wrapS = lawnTex.wrapT = THREE.RepeatWrapping; lawnTex.repeat.set((W + 80) / 4, (H + 80) / 4);
      const lawnMat = new THREE.MeshLambertMaterial({ map: lawnTex });
      const lawn = new THREE.Mesh(new THREE.PlaneGeometry(W + 80, H + 80).rotateX(-Math.PI / 2), lawnMat);
      lawn.position.set(W / 2, -0.02, H / 2);
      lawn.userData.free = [lawnTex, lawnMat];
      root.add(lawn);
    }

    /* Everything that stands still, in one mesh. */
    const s = new Shapes();
    const same = (x, y, want) => inside(x, y) && shape[y * W + x] === want;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const what = shape[y * W + x]; if (!what) continue;
      const cx = x + 0.5, cz = y + 0.5, r = host.hash(x, y, 7), r2 = host.hash(y, x, 11);
      if (what === 'tree') {
        const k = 0.9 + r * 0.25, ox = (r2 - 0.5) * 0.16, oz = (r - 0.5) * 0.16;
        s.box(cx + ox, 0.22, cz + oz, 0.2, 0.44, 0.2, '#5a3d1e');
        s.cone(cx + ox, 0.36, cz + oz, 0.5 * k, 0.7 * k, 6, '#2f7a3a', r * 3);
        s.cone(cx + ox, 0.36 + 0.42 * k, cz + oz, 0.36 * k, 0.6 * k, 6, '#3f9a4a', r2 * 3);
      } else if (what === 'bush') {
        const k = 0.9 + r * 0.2;
        s.cone(cx, 0, cz, 0.5 * k, 0.5 * k, 6, '#2f7a3a', r * 3);
        s.cone(cx + (r2 - 0.5) * 0.3, 0, cz + 0.1, 0.32 * k, 0.4 * k, 5, '#3f9a4a', r2 * 3);
      } else if (what === 'fence') {
        const along = same(x - 1, y, 'fence') || same(x + 1, y, 'fence') || !(same(x, y - 1, 'fence') || same(x, y + 1, 'fence'));
        s.moved(at(cx, 0, cz).multiply(turned(along ? 0 : Math.PI / 2)), () => {
          s.box(-0.3, 0.35, 0, 0.14, 0.7, 0.14, '#8f6236'); s.box(0.3, 0.35, 0, 0.14, 0.7, 0.14, '#8f6236');
          s.box(0, 0.5, 0, 1, 0.09, 0.07, '#b8864e'); s.box(0, 0.27, 0, 1, 0.09, 0.07, '#b8864e');
        });
      } else if (what === 'shelf') {
        s.box(cx, 0.55, cz, 1, 1.1, 0.8, '#6b4a2b');
        const books = ['#b3261e', '#1f3fae', '#1f7a3d', '#e0a000', '#7a3fb0'];
        for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) s.box(x + 0.2 + i * 0.2, 0.42 + row * 0.42, cz + 0.4, 0.16, 0.28, 0.06, books[Math.floor(host.hash(x * 7 + i, y, row + 40) * 5)]);
      } else if (what === 'counter') {
        s.box(cx, 0.31, cz, 1, 0.62, 1, '#a0785a', hide(x, y, what), '#c99b78');
      } else {
        const h = RAISED[what];
        const hex = what === 'wall' ? '#8a8f9a' : what === 'iwall' ? '#f0e3cf' : what === 'low' ? (kind(x, y) === 'wall' ? '#8a8f9a' : '#f0e3cf') : '#7d7a8c';
        const cap = what === 'wall' || kind(x, y) === 'wall' ? '#a3a8b3' : what === 'block' ? '#9794a6' : '#7a6350';
        s.box(cx, h / 2, cz, 1, h, 1, hex, hide(x, y, what), cap);
      }
    }
    /* Sides that touch a neighbor of the same height are never seen, so leave them out. */
    function hide(x, y, what) {
      return (same(x + 1, y, what) ? 'px' : '') + (same(x - 1, y, what) ? 'nx' : '') + (same(x, y + 1, what) ? 'pz' : '') + (same(x, y - 1, what) ? 'nz' : '') + 'ny';
    }

    /* Tall grass: a few blades a tile, so it reads as something you wade into. */
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!host.tileAt(x, y).grass) continue;
      for (let i = 0; i < 4; i++) s.cone(x + 0.15 + host.hash(x, y, 60 + i) * 0.7, 0, y + 0.15 + host.hash(y, x, 70 + i) * 0.7, 0.1, 0.34, 4, i % 2 ? '#2f7a2a' : '#3f8f35');
    }

    /* Houses. The front wall stands back from the door's tile, so the player walks up to it. */
    const houses = [];
    hiddenKey = '';
    map.objs.forEach((o) => {
      if (o.type !== 'building') return;
      const gone = !!host.evalProp(o.hidden);
      hiddenKey += gone ? '1' : '0';
      /* In 2D a house is a front view, so its tiles are mostly roof. In 3D it is a real box:
         as wide as its tiles, only a couple of tiles deep, standing at the door end. */
      const depth = Math.max(0.6, Math.min(o.h - 0.8, 2.2)), z1 = o.y + o.h - 0.75, z0 = z1 - depth, x0 = o.x + 0.06, x1 = o.x + o.w - 0.06, wallH = 1.6;
      const rise = Math.min(1.0, 0.45 + depth * 0.2);
      houses.push({ o, x0: o.x, x1: o.x + o.w, y0: o.y, y1: o.y + o.h, top: wallH + rise, cx: o.x + o.w / 2, cz: (z0 + z1) / 2, gone });
      if (gone) return;
      const wall = o.wall || '#f3e6cf';
      s.box((x0 + x1) / 2, wallH / 2, (z0 + z1) / 2, x1 - x0, wallH, depth, wall, 'ny');
      s.box((x0 + x1) / 2, 0.06, z1 + 0.012, x1 - x0, 0.12, 0.02, '#c9b89a');
      const roofHex = o.color || '#b3463c', eave = '#' + new THREE.Color(roofHex).multiplyScalar(0.72).getHexString();
      s.roof(x0 - 0.16, x1 + 0.16, z0 - 0.16, z1 + 0.2, wallH, rise, roofHex, wall);
      s.box((x0 + x1) / 2, wallH - 0.01, z1 + 0.2, x1 - x0 + 0.36, 0.09, 0.07, eave);
      s.box((x0 + x1) / 2, wallH + rise, (z0 + z1) / 2 + 0.02, x1 - x0 + 0.36, 0.07, 0.1, eave);
      for (let i = 0; i < o.w; i++) {
        const wx = o.x + i + 0.5;
        if (o.door && o.door.x === o.x + i) {
          s.box(wx, 0.5, z1 + 0.02, 0.62, 1.0, 0.05, '#5c3b1e');
          s.box(wx + 0.2, 0.5, z1 + 0.05, 0.07, 0.07, 0.03, '#ffd84d');
        } else if (o.w > 1) {
          s.box(wx, 0.9, z1 + 0.015, 0.46, 0.42, 0.03, '#5f8fd9');
          s.box(wx, 0.9, z1 + 0.035, 0.04, 0.42, 0.01, '#ffffff'); s.box(wx, 0.9, z1 + 0.035, 0.46, 0.04, 0.01, '#ffffff');
        }
      }
    });
    houses.forEach((b) => { if (b.gone) return; for (let y = b.y0; y < b.y1; y++) for (let x = b.x0; x < b.x1; x++) if (inside(x, y) && !(b.o.door && b.o.door.x === x && b.o.door.y === y)) height[y * W + x] = Math.max(height[y * W + x], b.top); });
    if (!s.empty) root.add(mesh(s));

    /* Things that can appear, vanish, bob or turn: each gets its own small node. */
    const things = [];
    map.objs.forEach((o) => {
      let node = null, tick = null, mark = null;
      const cx = o.x + 0.5, cz = o.y + 0.5;
      if (o.type === 'sign') {
        const g = new Shapes();
        g.box(0, 0.3, 0, 0.1, 0.6, 0.1, '#5c4838'); g.box(0, 0.66, 0, 0.78, 0.42, 0.08, '#b8864e');
        g.box(-0.05, 0.72, 0.045, 0.5, 0.05, 0.01, '#5c4838'); g.box(-0.1, 0.6, 0.045, 0.4, 0.05, 0.01, '#5c4838');
        node = mesh(g); node.position.set(cx, 0, cz);
      } else if (o.type === 'npc') {
        if (o.art && o.art === host.WIZZY) {
          node = wizzy(); node.position.set(cx, 0, cz);
          tick = (time) => { node.position.y = 0.03 + Math.sin(time / 500) * 0.03; node.userData.star.rotation.z = time / 600; };   // Wizzy always faces the camera
        } else if (o.art) {
          const g = new THREE.Group(); g.add(standee(host.artSprite(o.art))); g.add(shadow(1.2)); g.position.set(cx, 0, cz); node = g;
        } else {
          node = person(Object.assign({}, host.defaultLook, o.look || {})); node.position.set(cx, 0, cz);
          tick = (time) => { node.rotation.y = TURN[o._face || o.facing || 'down'] || 0; node.position.y = Math.floor(time / 600) % 2 ? 0.015 : 0; };
        }
      } else if (o.type === 'hotspot') {
        node = new THREE.Group(); node.add(fixture(o.icon || 'desk') || iconStandee(o.icon)); node.position.set(cx, 0, cz);
        mark = { y: 1.45, x: 0, z: 0 };
      } else if (o.type === 'item') {
        node = new THREE.Group();
        const icon = o.icon || 'coin';
        if (icon === 'coin') { const g = new Shapes(); g.moved(new THREE.Matrix4().makeRotationX(Math.PI / 2), () => g.cyl(0, -0.03, 0, 0.2, 0.2, 0.06, 10, '#b8964a', '#ffd84d')); const m = mesh(g); m.position.y = 0.5; node.add(m); tick = (time) => { m.rotation.y = time / 300; m.position.y = 0.5 + Math.sin(time / 250 + o.x) * 0.06; }; }
        else { const st = iconStandee(icon); st.scale.multiplyScalar(0.8); node.add(st); tick = (time) => { st.position.y = 0.12 + Math.sin(time / 250 + o.x) * 0.06; }; }
        node.add(shadow(0.8)); node.position.set(cx, 0, cz);
      } else if (o.type === 'portal' && o.to && o.to.panel) {
        node = new THREE.Group(); node.position.set(cx, 0, cz);
        const b = houses.find((h) => h.o.door && h.o.door.x === o.x && h.o.door.y === o.y);
        mark = { y: b ? 1.3 : 1.2, x: 0, z: b ? -0.1 : 0 };
      }
      if (!node) return;
      if (mark) { const sp = new THREE.Sprite(markerMat('todo')); sp.scale.set(0.5, 0.5, 1); sp.position.set(mark.x, mark.y, mark.z); sp.userData.base = mark.y; sp.renderOrder = 5; node.add(sp); node.userData.mark = sp; }
      root.add(node); things.push({ o, node, tick });
    });

    built = { root, W, H, height, houses, things, outdoors };
  }

  /* ---------------------------------------------------------------- per frame */

  function actor(key, sig, make) {
    let a = actors.get(key);
    if (a && a.sig !== sig) { free(a.node); a = null; }
    if (!a) { a = { sig, node: make(), seen: 0 }; scene.add(a.node); actors.set(key, a); }
    return a;
  }
  const lookSig = (l) => [l.skin, l.hair, l.shirt, l.pants, l.hat || ''].join('|');

  let lastW = 0, lastH = 0, frameNo = 0, slowSince = 0, lastNow = 0, warmFrom = 0, avg = 16;
  /* Scrolled out of sight (the town on the home page, say): draw nothing and time nothing. */
  let onScreen = true;
  const watcher = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver((es) => { onScreen = es[es.length - 1].isIntersecting; if (!onScreen) { lastNow = 0; slowSince = 0; } })
    : null;
  if (watcher) watcher.observe(host.view);
  function fit() {
    const w = host.view.clientWidth, h = host.view.clientHeight;
    if (!w || !h || (w === lastW && h === lastH)) return;
    lastW = w; lastH = h;
    let ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (w * h * ratio * ratio > 2400000) ratio = Math.sqrt(2400000 / (w * h));   // keep big screens affordable
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
  }
  /* The camera follows the player, and stops near the map's edges so it shows the map and
     not what is past it. A new map, or a jump, moves it at once. */
  const target = new THREE.Vector3(), want = new THREE.Vector3();
  let aimed = null;
  function aim(px, pz, dt) {
    const size = host.size(), W = built.W, H = built.H;
    const halfV = (FOV * Math.PI) / 360, halfW = (size.w * ZOOM) / 2;
    const dist = halfW / (Math.tan(halfV) * camera.aspect);
    const up = Math.sin(PITCH) * dist, back = Math.cos(PITCH) * dist;
    const north = up / Math.tan(PITCH - halfV) - back, south = back - up / Math.tan(PITCH + halfV);   // ground seen each way from the target
    const clamp = (val, lo, hi) => (lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, val)));
    want.set(clamp(px, halfW - SLACK, W - halfW + SLACK), 0, clamp(pz - AHEAD, north - HEADROOM, H - south + SLACK * 0.4));
    if (aimed !== mapRef || target.distanceTo(want) > 6) { target.copy(want); aimed = mapRef; }
    else target.lerp(want, Math.min(1, (dt || 16) / 140));
    camera.position.set(target.x, up, target.z + back);
    camera.near = Math.max(1, dist - 40); camera.far = dist + 90;
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  function frame(info) {
    if (!view.on) return;
    const now = performance.now();
    fit();
    const map = host.map();
    if (map !== mapRef) setMap();
    else {   // a house that appears or disappears means rebuilding the still scene
      let key = '';
      for (const o of map.objs) if (o.type === 'building') key += host.evalProp(o.hidden) ? '1' : '0';
      if (key !== hiddenKey) setMap();
    }
    const time = host.clock(), S = host.state();
    frameNo++;

    for (const t of built.things) {
      const o = t.o;
      const show = !host.evalProp(o.hidden) && !(o.type === 'item' && host.isPicked(o));
      t.node.visible = show;
      if (!show) continue;
      if (t.tick) t.tick(time);
      const sp = t.node.userData.mark;
      if (sp) { sp.material = markerMat(host.markerOf(o) || 'todo'); sp.position.y = sp.userData.base + Math.sin(time / 300) * 0.04; }
    }

    /* Parked cars on this map. */
    for (const o of host.cars()) {
      if (host.evalProp(o.hidden) || S.driving === o.id || host.peerDriving(o.id)) continue;
      const p = host.carPos(o); if (p.map !== map.id) continue;
      const color = o.color || '#b3261e';
      const a = actor('car:' + o.id, color + (o.sprite || ''), () => vehicle(color, o.sprite === 'ship'));
      a.node.position.set(p.x + 0.5, 0, p.y + 0.5); a.node.rotation.y = TURN[o.facing || 'down']; a.seen = frameNo;
    }

    /* The player: on foot, or in whatever they are driving. */
    const pl = host.player, car = host.driving();
    const moving = !!pl.moving;
    let me;
    if (car) {
      const color = car.color || '#b3261e';
      me = actor('me', 'car|' + color + (car.sprite || ''), () => vehicle(color, car.sprite === 'ship'));
      me.node.position.set(info.x + 0.5, moving && Math.floor(time / 90) % 2 ? 0.02 : 0, info.y + 0.5);
    } else {
      const look = Object.assign({}, host.defaultLook, S.look || {});
      me = actor('me', lookSig(look), () => person(look));
      const gx = moving ? pl.moving.tx : pl.x, gy = moving ? pl.moving.ty : pl.y;
      const deep = host.tileAt(gx, gy).grass && (!moving || pl.moving.t > 0.5);
      me.node.position.set(info.x + 0.5, deep ? -0.16 : 0, info.y + 0.5);
      walk(me.node, moving, time);
    }
    me.node.rotation.y = TURN[pl.facing] || 0; me.seen = frameNo;

    /* Teammates. */
    for (const p of info.peers || []) {
      const a = p.driving
        ? actor('peer:' + p.id, 'car|' + p.car + p.vehicle, () => vehicle(p.car, p.vehicle === 'ship'))
        : actor('peer:' + p.id, lookSig(p.look), () => person(p.look));
      a.node.position.set(p.x + 0.5, !p.driving && p.grass ? -0.16 : 0, p.y + 0.5);
      a.node.rotation.y = TURN[p.facing] || 0; a.seen = frameNo;
      if (!p.driving) walk(a.node, p.walking, time);
    }
    actors.forEach((a, key) => { if (a.seen !== frameNo) { free(a.node); actors.delete(key); } });

    aim(info.x + 0.5, info.y + 0.5, info.dt);
    if (!onScreen) return;
    renderer.render(scene, camera);

    /* Too slow for too long? Hand the map back to 2D. */
    if (lastNow) avg += (Math.min(now - lastNow, GAP_MS) - avg) * 0.08; else warmFrom = now;
    lastNow = now;
    if (!keep && now - warmFrom > WARM_MS && document.visibilityState === 'visible') {
      if (avg > SLOW_MS) { if (!slowSince) slowSince = now; else if (now - slowSince > SLOW_FOR) { slowSince = 0; host.fail('slow'); } }
      else slowSince = 0;
    }
  }

  /* ---------------------------------------------------------------- pointing and labels */

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  /** The tile under a click: the first thing the line of sight runs into, else the ground. */
  function pick(clientX, clientY) {
    if (!built) return null;
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction;
    if (d.y >= -1e-4) return null;
    const { W, H, height, houses } = built;
    const tEnd = -o.y / d.y, tStart = Math.max(0, (3 - o.y) / d.y);
    /* Step down the line of sight and stop at the first tile whose top it passes under. */
    for (let t = tStart; t < tEnd; t += 0.06) {
      const y = o.y + d.y * t, tx = Math.floor(o.x + d.x * t), ty = Math.floor(o.z + d.z * t);
      if (tx < 0 || ty < 0 || tx >= W || ty >= H) continue;
      const top = height[ty * W + tx];
      if (top > 0 && y <= top) {
        const b = top > 1 && houses.find((h) => !h.gone && tx >= h.x0 && tx < h.x1 && ty >= h.y0 && ty < h.y1);
        return b && b.o.door ? { x: b.o.door.x, y: b.o.door.y } : { x: tx, y: ty };
      }
    }
    /* Nothing in the way: the tile where it meets the ground. */
    const gx = Math.floor(o.x + d.x * tEnd), gy = Math.floor(o.z + d.z * tEnd);
    return gx < 0 || gy < 0 || gx >= W || gy >= H ? null : { x: gx, y: gy };
  }
  const v = new THREE.Vector3();
  function project(x, y, h = 0) {
    v.set(x, h, y).project(camera);
    return { x: ((v.x + 1) / 2) * (host.view.clientWidth || 1), y: ((1 - v.y) / 2) * (host.view.clientHeight || 1) };
  }
  function anchor(o) {
    const b = built && built.houses.find((h) => h.o === o);
    return b ? project(b.cx, b.cz, b.top + 0.25) : project(o.x + (o.w || 1) / 2, o.y, 1.5);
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

  const view = { on: false, version, frame, pick, project, anchor, dispose, get info() { return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, frameMs: Math.round(avg) }; } };
  fit(); setMap(); aim(host.player.x + 0.5, host.player.y + 0.5, 0);
  canvas._wyz3d = view;   // a handle for the browser console and the tests; the kit does not use it
  return view;
}

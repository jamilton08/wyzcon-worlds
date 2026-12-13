/**
 * THE WYZCON HAT: the spinning wizard hat made of points.
 *
 * It is the same hat as wyzcon.com (wyzcon-landing/src/views/WizardHat.js): the same
 * points (cone, brim, band, sparkles), the same tilt, the same camera, the same color and
 * the same 40-second turn. The only difference is how it is drawn. The original uses
 * three.js and WebGL; this one projects the points itself onto a plain 2D canvas, so the
 * site does not ship three.js and the hat still shows on a computer with WebGL turned off.
 *
 *   const stop = mountHat(canvas);      // starts it; call stop() to remove it
 *
 * Drag it with a mouse to turn it, like the original. Touch is left alone so a phone can
 * still scroll the page. With "reduce motion" on, it stands still until it is dragged.
 */

const COLOR = '#989db5';
const POINT = 1.5;                    // PointsMaterial size
const FOV = 45;                       // PerspectiveCamera
const CAM = { y: 30, z: 280 };        // camera.position
const TILT = { x: 0.12, z: 0.06 };    // hatPoints.rotation
const TURN = (2 * Math.PI) / 40;      // autoRotateSpeed 1.5 = one turn in 40 seconds
const DAMPING = 0.05;                 // OrbitControls dampingFactor

/** The points, exactly as WizardHat.js builds them. `random` places the sparkles. */
export function hatPoints(random = Math.random) {
  const points = [];

  // Cone (main hat body)
  const coneHeight = 120, coneBaseRadius = 55, ringsVertical = 40, pointsPerRing = 60;
  for (let i = 0; i < ringsVertical; i++) {
    const t = i / ringsVertical;
    const y = t * coneHeight - 35;
    const radius = coneBaseRadius * (1 - t * 0.92);
    for (let j = 0; j < pointsPerRing; j++) {
      const angle = (j / pointsPerRing) * Math.PI * 2;
      if (radius > 3) points.push(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    }
  }

  // Brim (flat ring)
  const brimInner = 48, brimOuter = 90, brimRings = 18, brimPointsPerRing = 70;
  for (let i = 0; i < brimRings; i++) {
    const radius = brimInner + (i / brimRings) * (brimOuter - brimInner);
    const y = -35 + Math.sin((i / brimRings) * Math.PI) * 5;
    for (let j = 0; j < brimPointsPerRing; j++) {
      const angle = (j / brimPointsPerRing) * Math.PI * 2;
      points.push(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    }
  }

  // Band around hat
  const bandY = -8, bandRadius = 44, bandPoints = 55;
  for (let j = 0; j < bandPoints; j++) {
    const angle = (j / bandPoints) * Math.PI * 2;
    const x = Math.cos(angle) * bandRadius, z = Math.sin(angle) * bandRadius;
    points.push(x, bandY, z);
    points.push(x, bandY + 4, z);
  }

  // Sparkles around hat
  for (let i = 0; i < 100; i++) {
    const angle = random() * Math.PI * 2;
    const radius = 35 + random() * 75;
    const y = -55 + random() * 160;
    points.push(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
  }

  // The tilt never changes, so apply it once: Euler XYZ = turn about z, then about x.
  const cz = Math.cos(TILT.z), sz = Math.sin(TILT.z), cx = Math.cos(TILT.x), sx = Math.sin(TILT.x);
  const out = new Float32Array(points.length);
  for (let i = 0; i < points.length; i += 3) {
    const x = points[i], y = points[i + 1], z = points[i + 2];
    const x1 = x * cz - y * sz, y1 = x * sz + y * cz;
    out[i] = x1;
    out[i + 1] = y1 * cx - z * sx;
    out[i + 2] = y1 * sx + z * cx;
  }
  return out;
}

export function mountHat(canvas, { random, still = false, minPoint = 1 } = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const pts = hatPoints(random);
  const radius = Math.hypot(CAM.y, CAM.z);
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The camera orbits the hat (OrbitControls): theta is the angle around, phi the angle from the top.
  let theta = 0, phi = Math.acos(CAM.y / radius);
  let dTheta = 0, dPhi = 0;           // the damped motion still to apply
  let w = 0, h = 0, dpr = 1;
  let drag = null, raf = 0, last = 0, seen = true, alive = true;

  function size() {
    const box = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, Math.round(box.width)); h = Math.max(1, Math.round(box.height));
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  }

  function draw() {
    const focal = (h / 2) / Math.tan((FOV * Math.PI) / 360);
    const st = Math.sin(theta), ct = Math.cos(theta), sp = Math.sin(phi), cp = Math.cos(phi);
    // Camera position, and its right / up / forward directions (it looks at the middle of the hat).
    const ex = radius * sp * st, ey = radius * cp, ez = radius * sp * ct;
    const fx = -sp * st, fy = -cp, fz = -sp * ct;
    const rx = ct, rz = -st;
    const ux = -cp * st, uy = sp, uz = -cp * ct;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = COLOR;
    for (let i = 0; i < pts.length; i += 3) {
      const px = pts[i] - ex, py = pts[i + 1] - ey, pz = pts[i + 2] - ez;
      const depth = px * fx + py * fy + pz * fz;
      if (depth < 1) continue;
      const s = Math.max(minPoint, (POINT * (h / 2)) / depth);
      const x = w / 2 + ((px * rx + pz * rz) * focal) / depth;
      const y = h / 2 - ((px * ux + py * uy + pz * uz) * focal) / depth;
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
  }

  function frame(now) {
    raf = 0;
    if (!alive) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (!drag && !still && !reduce) theta -= TURN * dt;      // the steady turn (it pauses while you hold the hat)
    const k = 1 - Math.pow(1 - DAMPING, dt * 60);            // OrbitControls damps once per 60 Hz frame
    theta += dTheta * k; phi += dPhi * k;
    dTheta *= 1 - k; dPhi *= 1 - k;
    phi = Math.min(Math.PI - 0.01, Math.max(0.01, phi));
    draw();
    const moving = Math.abs(dTheta) + Math.abs(dPhi) > 1e-5;
    if (seen && (moving || drag || (!still && !reduce))) raf = requestAnimationFrame(frame);
    else last = 0;
  }
  const wake = () => { if (!raf && alive) raf = requestAnimationFrame(frame); };

  // Drag to turn, with a mouse or a pen. A finger scrolls the page instead.
  function down(e) {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture?.(e.pointerId);
    canvas.style.cursor = 'grabbing';
    wake();
  }
  function move(e) {
    if (!drag) return;
    dTheta -= (2 * Math.PI * (e.clientX - drag.x)) / h;
    dPhi -= (2 * Math.PI * (e.clientY - drag.y)) / h;
    drag = { x: e.clientX, y: e.clientY };
    wake();
  }
  function up() { if (!drag) return; drag = null; canvas.style.cursor = 'grab'; wake(); }

  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);

  const onResize = () => { size(); draw(); };
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(onResize) : null;
  if (ro) ro.observe(canvas); else window.addEventListener('resize', onResize);
  // Stop drawing while the hat is scrolled out of view.
  const io = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver((entries) => { seen = entries[0].isIntersecting; if (seen) wake(); })
    : null;
  if (io) io.observe(canvas);

  size(); draw(); wake();

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    canvas.removeEventListener('pointerdown', down);
    canvas.removeEventListener('pointermove', move);
    canvas.removeEventListener('pointerup', up);
    canvas.removeEventListener('pointercancel', up);
    if (ro) ro.disconnect(); else window.removeEventListener('resize', onResize);
    if (io) io.disconnect();
  };
}

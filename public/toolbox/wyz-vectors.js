/*!
 * Wyzcon vector board v0.2 — a toolbox piece.
 *
 * A grid with vectors on it that can be moved two ways:
 *   - like a drawing tool: drag an arrow's tip with the mouse or a finger, and it snaps to the grid
 *   - with a character: walk into a tip to push it, or grab it (E) and walk to pull it along
 * Everything that depends on a vector (a sum, a multiple, a span, a goal) updates as it moves.
 *
 * It mounts on any element, so it works in a lab, or in a walkable world's panel:
 *   <script src="/toolbox/wyz-vectors.js"></script>
 *   var board = WYZVectors.create({ mount: el, vectors: [...], ... });
 * Everything it knows is plain JSON in board.state(), so a lesson can save it and log moves.
 * README: kit/README-vectors.md
 */
(function () {
  'use strict';
  var VERSION = '0.2';
  var DIRS = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] };
  var KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
  var COLORS = ['#7c3aed', '#2152ff', '#0e7490', '#be185d', '#15803d'];
  var CSS = [
    '.wv{--wv-ink:#0f172a;--wv-soft:#475569;--wv-line:#d8d5f5;--wv-paper:#f8fafc;--wv-white:#fff;--wv-main:#7c3aed;--wv-dark:#1e1b4b;--wv-good:#15803d;display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;color:var(--wv-ink);font-family:inherit;font-size:16px;line-height:1.5}',
    '.wv *{box-sizing:border-box}',
    '.wv-stage{flex:1 1 380px;min-width:0;position:relative}',
    '.wv-canvas{display:block;width:100%;background:var(--wv-white);border:2px solid var(--wv-line);touch-action:none;cursor:crosshair;outline-offset:2px}',
    '.wv-canvas:focus-visible{outline:3px solid var(--wv-main)}',
    '.wv-side{flex:1 1 240px;max-width:340px;display:grid;gap:10px}',
    '.wv-goal{border:2px solid var(--wv-line);border-left:5px solid var(--wv-main);background:var(--wv-white);padding:8px 12px;font-weight:700}',
    '.wv-goal.is-done{border-left-color:var(--wv-good);color:var(--wv-good)}',
    '.wv-rows{display:grid;gap:6px;list-style:none;margin:0;padding:0}',
    '.wv-row{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;width:100%;text-align:left;font:inherit;font-size:1rem;color:inherit;background:var(--wv-white);border:2px solid var(--wv-line);border-left-width:5px;padding:7px 10px;cursor:pointer}',
    '.wv-row[aria-pressed=true]{border-color:var(--wv-dark);border-left-color:inherit}',
    '.wv-row:focus-visible,.wv-btn:focus-visible,.wv-step:focus-visible{outline:3px solid var(--wv-main);outline-offset:2px}',
    'div.wv-row{cursor:default}',
    '.wv-name{font-weight:700}',
    '.wv-mag{color:var(--wv-soft);font-size:.9em}',
    '.wv-lock{color:var(--wv-soft);font-size:.8em;font-weight:700}',
    '.wv-ks{display:flex;gap:10px;flex-wrap:wrap;width:100%}',
    '.wv-k{display:inline-flex;align-items:center;gap:4px;font-size:.95em}',
    '.wv-step{width:32px;height:32px;font-family:inherit;font-weight:700;font-size:1rem;line-height:1;background:var(--wv-white);color:var(--wv-ink);border:2px solid var(--wv-line);cursor:pointer}',
    '.wv-step:hover{border-color:var(--wv-main)}',
    '.wv-note{font-size:.92em;color:var(--wv-soft)}',
    '.wv-status{min-height:1.5em;font-size:.95em}',
    '.wv-tools{display:flex;gap:8px;flex-wrap:wrap}',
    '.wv-btn{font-family:inherit;font-weight:700;font-size:1rem;line-height:1;padding:11px 16px;background:var(--wv-white);color:var(--wv-ink);border:2px solid var(--wv-dark);cursor:pointer}',
    '.wv-btn.is-main{background:var(--wv-main);border-color:var(--wv-main);color:#fff}',
    '.wv-btn:disabled{background:var(--wv-paper);border-color:var(--wv-line);color:var(--wv-soft);cursor:default}',
    '.wv-help{font-size:.85em;color:var(--wv-soft)}',
  ].join('\n');

  function num(n) { var r = Math.round(n * 100) / 100; return (r < 0 ? '−' : '') + String(Math.abs(r)); }
  function pair(p) { return '⟨' + num(p[0]) + ', ' + num(p[1]) + '⟩'; }
  function same(a, b) { return Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9; }
  function magText(v) {
    var m2 = v[0] * v[0] + v[1] * v[1], m = Math.sqrt(m2);
    if (Math.abs(m - Math.round(m)) < 1e-9) return String(Math.round(m));
    return (Number.isInteger(m2) ? '√' + m2 + ' ≈ ' : '') + (Math.round(m * 100) / 100);
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function create(cfg) {
    var mount = typeof cfg.mount === 'string' ? document.querySelector(cfg.mount) : cfg.mount;
    if (!mount) throw new Error('WYZVectors: no mount element');
    if (!document.getElementById('wyz-vectors-css')) { var st = el('style'); st.id = 'wyz-vectors-css'; st.textContent = CSS; document.head.appendChild(st); }

    var range = cfg.range || { x: [-6, 6], y: [-4, 4] };
    var snap = cfg.snap || 1;
    var PAD = 0.75;
    var startJson = null;

    // ---- the model -------------------------------------------------------------------------
    var vecs = (cfg.vectors || []).map(function (v, i) {
      return { id: v.id, label: v.label || v.id, color: v.color || COLORS[i % COLORS.length], at: v.at == null ? [0, 0] : v.at, v: v.v.slice(), locked: !!v.locked, hidden: !!v.hidden };
    });
    var byId = {}; vecs.forEach(function (v) { byId[v.id] = v; });
    var shows = (cfg.show || []).map(function (s) {
      return { id: s.id, label: s.label || s.id, of: s.of.slice(), k: (s.k || s.of.map(function () { return 1; })).slice(), from: s.from || [0, 0], color: s.color || '#1e1b4b', adjust: !!s.adjust, kRange: s.kRange || [-4, 4] };
    });
    var showById = {}; shows.forEach(function (s) { showById[s.id] = s; });
    var targets = cfg.targets || [];
    var goals = cfg.goals || [];
    var me = cfg.character ? { at: (cfg.character.at || [0, 0]).slice(), facing: 'down', frame: 0 } : null;
    var holding = null, selected = null, moves = 0, solved = false, told = false, dragging = null, walk = null;

    function tailOf(v) { return typeof v.at === 'string' ? tipOf(byId[v.at]) : v.at; }
    function tipOf(v) { var t = tailOf(v); return [t[0] + v.v[0], t[1] + v.v[1]]; }
    function valueOf(s) { var x = 0, y = 0; s.of.forEach(function (id, i) { x += s.k[i] * byId[id].v[0]; y += s.k[i] * byId[id].v[1]; }); return [x, y]; }
    function endOf(s) { var v = valueOf(s); return [s.from[0] + v[0], s.from[1] + v[1]]; }
    function inRange(p) { return p[0] >= range.x[0] && p[0] <= range.x[1] && p[1] >= range.y[0] && p[1] <= range.y[1]; }
    function allTipsIn() { return vecs.every(function (v) { return inRange(tipOf(v)); }); }

    /** Put a vector's tip on a point. Refused (false) if it, or one chained to it, would leave the grid. */
    function setTip(v, p) {
      var t = tailOf(v), old = v.v;
      if (same([t[0] + old[0], t[1] + old[1]], p)) return false;
      v.v = [p[0] - t[0], p[1] - t[1]];
      if (!inRange(p) || !allTipsIn()) { v.v = old; return false; }
      return true;
    }
    function tipAt(p) { for (var i = vecs.length - 1; i >= 0; i--) if (!vecs[i].locked && same(tipOf(vecs[i]), p)) return vecs[i]; return null; }

    function goalMet(g) {
      var v = byId[g.what], s = showById[g.what];
      if (!v && !s) return false;
      if (g.tip) return same(v ? tipOf(v) : endOf(s), g.tip);
      if (g.is) return same(v ? v.v : valueOf(s), g.is);
      return false;
    }
    function state() {
      var out = { v: {}, k: {}, moves: moves, solved: solved };
      vecs.forEach(function (v) { out.v[v.id] = v.v.slice(); });
      shows.forEach(function (s) { if (s.adjust) out.k[s.id] = s.k.slice(); });
      if (me) out.me = me.at.slice();
      return out;
    }
    function load(s) {
      if (!s) return;
      Object.keys(s.v || {}).forEach(function (id) { if (byId[id] && Array.isArray(s.v[id])) byId[id].v = [Number(s.v[id][0]) || 0, Number(s.v[id][1]) || 0]; });
      Object.keys(s.k || {}).forEach(function (id) { if (showById[id] && Array.isArray(s.k[id])) showById[id].k = s.k[id].map(Number); });
      if (me && Array.isArray(s.me)) me.at = [Number(s.me[0]) || 0, Number(s.me[1]) || 0];
      moves = Number(s.moves) || 0; solved = !!s.solved; holding = null;
      render();
    }

    /** Something changed for good: count it, tell the host, check the goals. */
    function commit(how, id, to) {
      moves += 1;
      var was = solved;
      solved = goals.length > 0 && goals.every(goalMet);
      if (was && !solved) say('');
      render();
      if (cfg.onChange) cfg.onChange({ how: how, id: id, to: to }, state());
      if (solved && !was) { say(cfg.solvedText || 'That’s it.'); if (cfg.onSolve && !told) { told = true; cfg.onSolve(state()); } }   // onSolve fires once
    }

    // ---- the page --------------------------------------------------------------------------
    var root = el('div', 'wv');
    var stage = el('div', 'wv-stage');
    var canvas = el('canvas', 'wv-canvas');
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'application');
    canvas.setAttribute('aria-label', (cfg.title || 'Vector board') + (me ? '. Arrow keys walk. Walk into an arrow tip to push it. E grabs or lets go.' : '. Drag an arrow tip, or pick a vector in the list and use the arrow keys.'));
    stage.appendChild(canvas);
    var side = el('div', 'wv-side');
    var goalBox = el('div', 'wv-goal');
    var rows = el('ul', 'wv-rows');
    var note = el('p', 'wv-note');
    var status = el('p', 'wv-status'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
    var tools = el('div', 'wv-tools');
    var grabBtn = el('button', 'wv-btn is-main', 'Grab'); grabBtn.type = 'button';
    var resetBtn = el('button', 'wv-btn', 'Start over'); resetBtn.type = 'button';
    if (me) tools.appendChild(grabBtn);
    tools.appendChild(resetBtn);
    var help = el('p', 'wv-help', me
      ? 'Walk with the arrow keys or click a spot. Walk into a tip to push it. Press E at a tip to grab it, walk to pull it, press E to let go. You can also drag a tip.'
      : 'Drag a tip. Or pick a vector in the list and move it with the arrow keys.');
    var movable = !!me || vecs.some(function (v) { return !v.locked; }) || shows.some(function (s) { return s.adjust; });
    if (cfg.goalText || goals.length) side.appendChild(goalBox);
    side.appendChild(rows); side.appendChild(note); side.appendChild(status);
    if (movable) { side.appendChild(tools); side.appendChild(help); }
    else canvas.setAttribute('aria-label', (cfg.title || 'Vector board') + '. A picture of the arrows listed beside it.');
    root.appendChild(stage); root.appendChild(side);
    mount.appendChild(root);
    var ctx = canvas.getContext('2d');
    var unit = 40, W = 0, H = 0;

    function say(text) { status.textContent = text || ''; }
    function px(p) { return [(p[0] - range.x[0] + PAD) * unit, (range.y[1] - p[1] + PAD) * unit]; }
    function fromPx(x, y) {
      var gx = Math.round((x / unit - PAD + range.x[0]) / snap) * snap, gy = Math.round((range.y[1] + PAD - y / unit) / snap) * snap;
      return [Math.min(range.x[1], Math.max(range.x[0], gx)), Math.min(range.y[1], Math.max(range.y[0], gy))];
    }

    function size() {
      var w = Math.max(240, Math.floor(stage.clientWidth));
      var cols = range.x[1] - range.x[0] + 2 * PAD, rws = range.y[1] - range.y[0] + 2 * PAD;
      unit = w / cols; W = w; H = Math.round(rws * unit);
      var dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function arrow(a, b, color, width, dash) {
      var A = px(a), B = px(b), dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy);
      ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width; ctx.lineCap = 'butt';
      if (len < 1) { ctx.beginPath(); ctx.arc(A[0], A[1], width + 1, 0, 7); ctx.fill(); ctx.restore(); return; }
      var ux = dx / len, uy = dy / len, head = Math.min(14, len * 0.5);
      if (dash) ctx.setLineDash(dash);
      ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0] - ux * head * 0.8, B[1] - uy * head * 0.8); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(B[0], B[1]); ctx.lineTo(B[0] - ux * head - uy * head * 0.5, B[1] - uy * head + ux * head * 0.5); ctx.lineTo(B[0] - ux * head + uy * head * 0.5, B[1] - uy * head - ux * head * 0.5); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    function tag(text, p, color, dx, dy) {
      var P = px(p); ctx.save(); ctx.font = '700 ' + Math.max(12, Math.min(16, unit * 0.42)) + 'px ' + (getComputedStyle(root).fontFamily || 'sans-serif');
      var w = ctx.measureText(text).width + 8, x = Math.min(W - w - 2, Math.max(2, P[0] + (dx || 8))), y = Math.min(H - 4, Math.max(16, P[1] + (dy || -8)));
      ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.fillRect(x, y - 14, w, 19);
      ctx.fillStyle = color; ctx.fillText(text, x + 4, y); ctx.restore();
    }

    function drawPerson() {
      var P = px(me.at), h = unit * 1.25;
      var world = window.WYZWorld;
      if (world && world.sprite) {
        try {
          var sp = world.sprite(cfg.character.look || world.DEFAULT_LOOK, me.facing, me.frame), w = h * sp.width / sp.height;
          ctx.imageSmoothingEnabled = false; ctx.drawImage(sp, Math.round(P[0] - w / 2), Math.round(P[1] - h * 0.86), Math.round(w), Math.round(h)); return;
        } catch (e) { /* fall through to the plain figure */ }
      }
      var u = h / 16, x = P[0], top = P[1] - h * 0.86, step = me.frame ? u : 0;
      ctx.save();
      ctx.fillStyle = 'rgba(15,23,42,.18)'; ctx.beginPath(); ctx.ellipse(x, P[1] + u, u * 5, u * 1.6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#312e81'; ctx.fillRect(x - u * 3, top + u * 11, u * 2.5, u * 4 - step); ctx.fillRect(x + u * 0.5, top + u * 11, u * 2.5, u * 4 - (u - step));
      ctx.fillStyle = '#21d4fd'; ctx.fillRect(x - u * 4, top + u * 5.5, u * 8, u * 6);
      ctx.fillStyle = '#e8b98a'; ctx.fillRect(x - u * 3, top, u * 6, u * 5.5);
      ctx.fillStyle = '#1e1b4b'; ctx.fillRect(x - u * 3, top, u * 6, u * 1.6);
      if (me.facing !== 'up') { ctx.fillStyle = '#0f172a'; var ex = me.facing === 'left' ? -1.6 : me.facing === 'right' ? 1.6 : 0; ctx.fillRect(x - u * 1.6 + ex * u * 0.5, top + u * 2.8, u, u); if (me.facing === 'down') ctx.fillRect(x + u * 0.6, top + u * 2.8, u, u); }
      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      var x, y, P;
      // grid
      ctx.lineWidth = 1; ctx.strokeStyle = '#e6e4f7';
      for (x = range.x[0]; x <= range.x[1]; x++) { P = px([x, 0]); ctx.beginPath(); ctx.moveTo(Math.round(P[0]) + 0.5, px([0, range.y[1]])[1]); ctx.lineTo(Math.round(P[0]) + 0.5, px([0, range.y[0]])[1]); ctx.stroke(); }
      for (y = range.y[0]; y <= range.y[1]; y++) { P = px([0, y]); ctx.beginPath(); ctx.moveTo(px([range.x[0], 0])[0], Math.round(P[1]) + 0.5); ctx.lineTo(px([range.x[1], 0])[0], Math.round(P[1]) + 0.5); ctx.stroke(); }
      // axes and numbers
      ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 2; ctx.fillStyle = '#475569'; ctx.font = Math.max(10, Math.min(12, unit * 0.3)) + 'px sans-serif'; ctx.textAlign = 'center';
      if (range.y[0] <= 0 && range.y[1] >= 0) { ctx.beginPath(); ctx.moveTo(px([range.x[0], 0])[0], px([0, 0])[1]); ctx.lineTo(px([range.x[1], 0])[0], px([0, 0])[1]); ctx.stroke(); for (x = range.x[0]; x <= range.x[1]; x++) if (x && (unit > 26 || x % 2 === 0)) { P = px([x, 0]); ctx.fillText(num(x), P[0], P[1] + 14); } }
      if (range.x[0] <= 0 && range.x[1] >= 0) { ctx.beginPath(); ctx.moveTo(px([0, 0])[0], px([0, range.y[0]])[1]); ctx.lineTo(px([0, 0])[0], px([0, range.y[1]])[1]); ctx.stroke(); ctx.textAlign = 'right'; for (y = range.y[0]; y <= range.y[1]; y++) if (y && (unit > 26 || y % 2 === 0)) { P = px([0, y]); ctx.fillText(num(y), P[0] - 6, P[1] + 4); } }
      ctx.textAlign = 'left';
      // span: every whole-number mix of the two vectors that lands on the grid
      if (cfg.span && byId[cfg.span[0]] && byId[cfg.span[1]]) {
        var su = byId[cfg.span[0]].v, sv = byId[cfg.span[1]].v, a, b, q;
        ctx.fillStyle = 'rgba(124,58,237,.38)';
        for (a = -12; a <= 12; a++) for (b = -12; b <= 12; b++) { q = [a * su[0] + b * sv[0], a * su[1] + b * sv[1]]; if (inRange(q)) { P = px(q); ctx.fillRect(P[0] - 3, P[1] - 3, 6, 6); } }
      }
      // targets
      targets.forEach(function (t) {
        P = px(t.at); ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#fff7e0'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 3; var r = Math.max(7, unit * 0.24); ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.strokeRect(-r, -r, 2 * r, 2 * r); ctx.restore();
        if (t.label) tag(t.label, t.at, '#7a4b00', 12, 20);
      });
      // what is built from the vectors: the legs tip to tail, then the result
      shows.forEach(function (s) {
        var at = s.from.slice();
        s.of.forEach(function (id, i) { var v = byId[id], to = [at[0] + s.k[i] * v.v[0], at[1] + s.k[i] * v.v[1]]; if (!same(at, to) && !(s.of.length === 1)) arrow(at, to, v.color, 2, [5, 5]); at = to; });
        arrow(s.from, endOf(s), s.color, 4);
        tag(s.label, [(s.from[0] + endOf(s)[0]) / 2, (s.from[1] + endOf(s)[1]) / 2], s.color, 8, 18);
      });
      // the vectors and their tips
      vecs.forEach(function (v) {
        var t = tailOf(v), tip = tipOf(v);
        arrow(t, tip, v.color, selected === v.id || holding === v.id ? 5 : 4);
        tag(v.label, [(t[0] + tip[0]) / 2, (t[1] + tip[1]) / 2], v.color);
        if (!v.locked) { P = px(tip); var r = Math.max(6, unit * 0.17); ctx.fillStyle = holding === v.id || (dragging && dragging.id === v.id) ? v.color : '#fff'; ctx.strokeStyle = v.color; ctx.lineWidth = 3; ctx.fillRect(P[0] - r, P[1] - r, 2 * r, 2 * r); ctx.strokeRect(P[0] - r, P[1] - r, 2 * r, 2 * r); }
      });
      if (me) drawPerson();
    }

    function renderSide() {
      if (cfg.goalText || goals.length) {
        goalBox.className = 'wv-goal' + (solved ? ' is-done' : '');
        goalBox.textContent = (solved ? 'Done: ' : 'Goal: ') + (cfg.goalText || goals.map(function (g) { return ((byId[g.what] || showById[g.what] || {}).label || g.what) + (g.tip ? ' ends at (' + num(g.tip[0]) + ', ' + num(g.tip[1]) + ')' : ' = ' + pair(g.is)); }).join(' and '));
      }
      var focus = document.activeElement && document.activeElement.getAttribute ? document.activeElement.getAttribute('data-wv') : null;
      rows.textContent = '';
      vecs.forEach(function (v) {
        var li = el('li'), b = el(v.locked ? 'div' : 'button', 'wv-row');
        b.style.borderLeftColor = v.color;
        if (!v.locked) { b.type = 'button'; b.setAttribute('aria-pressed', String(selected === v.id)); b.setAttribute('data-wv', 'v:' + v.id); b.setAttribute('aria-label', v.label + ' = ' + (v.hidden ? 'unknown' : pair(v.v)) + '. Arrow keys move its tip.'); }
        b.appendChild(el('span', 'wv-name', v.label + ' = ' + (v.hidden ? '\u27E8?, ?\u27E9' : pair(v.v))));
        if (!v.hidden) b.appendChild(el('span', 'wv-mag', 'length ' + magText(v.v)));
        if (v.locked && movable) b.appendChild(el('span', 'wv-lock', 'fixed'));   // where nothing moves, "fixed" says nothing
        li.appendChild(b); rows.appendChild(li);
      });
      shows.forEach(function (s) {
        var li = el('li'), b = el('div', 'wv-row'), val = valueOf(s);
        b.style.borderLeftColor = s.color;
        b.appendChild(el('span', 'wv-name', s.label + ' = ' + pair(val)));
        b.appendChild(el('span', 'wv-mag', 'length ' + magText(val)));
        if (s.adjust) {
          var ks = el('span', 'wv-ks');
          s.of.forEach(function (id, i) {
            var k = el('span', 'wv-k'), minus = el('button', 'wv-step', '−'), plus = el('button', 'wv-step', '+');
            minus.type = plus.type = 'button';
            minus.setAttribute('aria-label', 'One less ' + byId[id].label); plus.setAttribute('aria-label', 'One more ' + byId[id].label);
            minus.setAttribute('data-wv', 'k:' + s.id + ':' + i + ':-1'); plus.setAttribute('data-wv', 'k:' + s.id + ':' + i + ':1');
            k.appendChild(minus); k.appendChild(el('span', null, num(s.k[i]) + ' × ' + byId[id].label)); k.appendChild(plus); ks.appendChild(k);
          });
          b.appendChild(ks);
        }
        li.appendChild(b); rows.appendChild(li);
      });
      if (cfg.span && byId[cfg.span[0]] && byId[cfg.span[1]]) {
        var u = byId[cfg.span[0]], w = byId[cfg.span[1]], det = u.v[0] * w.v[1] - u.v[1] * w.v[0];
        var zero = (u.v[0] === 0 && u.v[1] === 0) || (w.v[0] === 0 && w.v[1] === 0);
        note.textContent = zero ? 'One of them is the zero vector, so together they reach at most a line.'
          : det === 0 ? u.label + ' and ' + w.label + ' point along the same line. Mixing them only reaches that line.'
          : u.label + ' and ' + w.label + ' point in different directions. Mixing them can reach the whole plane.' + (Math.abs(det) === 1 ? '' : ' Whole-number mixes land on the dots.');
      } else note.textContent = '';
      if (me) {
        var near = holding ? byId[holding] : nearTip();
        grabBtn.textContent = holding ? 'Let go of ' + byId[holding].label : near ? 'Grab ' + near.label : 'Grab';
        grabBtn.disabled = !holding && !near;
      }
      if (focus) { var again = rows.querySelector('[data-wv="' + focus + '"]'); if (again) again.focus(); }
    }
    function render() { draw(); renderSide(); }

    // ---- moving things ---------------------------------------------------------------------
    function nudge(v, dir, how) {
      var t = tipOf(v), d = DIRS[dir];
      if (setTip(v, [t[0] + d[0] * snap, t[1] + d[1] * snap])) { commit(how || 'nudge', v.id, tipOf(v)); return true; }
      say('It won’t go further that way.'); return false;
    }
    function nearTip() { var d = DIRS[me.facing]; return tipAt([me.at[0] + d[0] * snap, me.at[1] + d[1] * snap]) || tipAt(me.at); }
    function grab() {
      if (!me) return;
      if (holding) { var was = byId[holding]; holding = null; say('Let go of ' + was.label + '.'); render(); return; }
      var v = nearTip();
      if (!v) { say('Nothing to grab here. Walk up to an arrow’s tip.'); return; }
      holding = v.id; selected = v.id; say('Holding ' + v.label + '. Walk to move it.'); render();
    }
    /** One step for the character. Holding a tip, the tip comes along. Walking into a tip pushes it. */
    function step(dir) {
      var d = DIRS[dir], to = [me.at[0] + d[0] * snap, me.at[1] + d[1] * snap];
      if (!holding) me.facing = dir;
      if (!inRange(to)) { render(); return false; }
      if (holding) {
        var h = byId[holding], t = tipOf(h);
        if (!setTip(h, [t[0] + d[0] * snap, t[1] + d[1] * snap])) { say('It won’t go further that way.'); render(); return false; }
        me.at = to; me.frame ^= 1;
        commit(dir === me.facing ? 'push' : 'pull', h.id, tipOf(h)); return true;
      }
      var hit = tipAt(to);
      if (hit && !same(tipOf(hit), me.at)) {
        if (!setTip(hit, [to[0] + d[0] * snap, to[1] + d[1] * snap])) { say('It won’t go further that way. Grab it and pull instead.'); render(); return false; }
        me.at = to; me.frame ^= 1; selected = hit.id;
        commit('push', hit.id, tipOf(hit)); return true;
      }
      me.at = to; me.frame ^= 1; say(''); render(); return true;
    }
    function stopWalk() { if (walk) { clearInterval(walk); walk = null; } }
    function walkTo(p) {
      stopWalk();
      walk = setInterval(function () {
        var dx = p[0] - me.at[0], dy = p[1] - me.at[1];
        if (Math.abs(dx) < 1e-9 && Math.abs(dy) < 1e-9) { stopWalk(); return; }
        var dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'up' : 'down');
        if (!step(dir)) stopWalk();
      }, 120);
    }

    // ---- input -----------------------------------------------------------------------------
    function where(e) { var r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function tipNear(x, y) {
      var best = null, bestD = Math.max(18, unit * 0.45);
      vecs.forEach(function (v) { if (v.locked) return; var P = px(tipOf(v)), dd = Math.hypot(P[0] - x, P[1] - y); if (dd <= bestD) { best = v; bestD = dd; } });
      return best;
    }
    canvas.addEventListener('pointerdown', function (e) {
      var p = where(e), v = tipNear(p[0], p[1]);
      canvas.focus({ preventScroll: true });
      if (v) { stopWalk(); holding = null; dragging = { id: v.id, from: v.v.slice() }; selected = v.id; canvas.setPointerCapture(e.pointerId); render(); e.preventDefault(); return; }
      if (me) walkTo(fromPx(p[0], p[1]));
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!dragging) { canvas.style.cursor = tipNear.apply(null, where(e)) ? 'grab' : me ? 'pointer' : 'crosshair'; return; }
      var p = where(e); if (setTip(byId[dragging.id], fromPx(p[0], p[1]))) { solved = solved && goals.every(goalMet); render(); }
    });
    function endDrag() {
      if (!dragging) return;
      var v = byId[dragging.id], moved = !same(v.v, dragging.from); dragging = null;
      if (moved) commit('drag', v.id, tipOf(v)); else render();
    }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var dir = KEYS[e.key];
      if (dir) { e.preventDefault(); stopWalk(); if (me) step(dir); else if (selected && byId[selected]) nudge(byId[selected], dir); else say('Pick a vector in the list first.'); return; }
      if (me && (e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); grab(); }
    });
    rows.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-wv]') : null; if (!b) return;
      var parts = b.getAttribute('data-wv').split(':');
      if (parts[0] === 'v') { selected = selected === parts[1] ? null : parts[1]; render(); }
      if (parts[0] === 'k') {
        var s = showById[parts[1]], i = Number(parts[2]), next = s.k[i] + Number(parts[3]);
        if (next < s.kRange[0] || next > s.kRange[1]) { say('That is as far as it goes.'); return; }
        s.k[i] = next; commit('scalar', s.id, endOf(s));
      }
    });
    rows.addEventListener('keydown', function (e) {
      var b = e.target.getAttribute ? e.target.getAttribute('data-wv') : null, dir = KEYS[e.key];
      if (!b || b.indexOf('v:') !== 0 || !dir || e.key.length === 1) return;      // arrow keys only here, so letters still type nothing odd
      e.preventDefault(); selected = b.slice(2); nudge(byId[selected], dir);
    });
    grabBtn.addEventListener('click', function () { grab(); canvas.focus({ preventScroll: true }); });
    resetBtn.addEventListener('click', function () { stopWalk(); var n = moves; load(JSON.parse(startJson)); moves = n; solved = false; say('Back to the start.'); render(); if (cfg.onChange) cfg.onChange({ how: 'reset' }, state()); });

    var ro = window.ResizeObserver ? new ResizeObserver(function () { size(); draw(); }) : null;
    if (ro) ro.observe(stage); else window.addEventListener('resize', function () { size(); draw(); });

    startJson = JSON.stringify(state());
    size();
    if (cfg.state) load(cfg.state); else render();

    return {
      state: state, load: load, version: VERSION,
      reset: function () { resetBtn.click(); },
      get solved() { return solved; },
      destroy: function () { stopWalk(); if (ro) ro.disconnect(); root.remove(); },
    };
  }

  window.WYZVectors = { create: create, version: VERSION };
})();

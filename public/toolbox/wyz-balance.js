/*
 * WYZCON BALANCE  v1.2: an equation on a balance scale, for the scales in a world (world kit 0.14).
 *
 * A sack weighs x and a block weighs 1, so 2x + 3 = 11 is two sacks and three blocks on the left
 * pan and eleven blocks on the right. The student walks to a pan, presses E, and takes blocks
 * or sacks off (or puts them on). The beam tips the moment the two sides differ. When it is
 * level again and both pans got exactly the same change, that is one step, written to the log:
 *   2x + 3 = 11  →  take 3 blocks off both sides  →  2x = 8
 * At the post, the student splits both pans into equal groups (dividing both sides). A move
 * that levels the scale with different changes on each side (a lucky guess) is logged as not
 * fair, and a scale solved that way does not count until it is done again.
 *
 * A piece, like Lego. A world loads it with
 *   <script src="/toolbox/wyz-balance.js"></script>
 * and puts one on a scale:
 *   var b = WYZBalance.create({
 *     world: world, id: 'scale',          // the scale: { type: 'balance', id: 'scale', x, y } on a map
 *     x: 4,                               // what one sack weighs; students never see it
 *     left: [2, 3], right: [0, 11],       // [sacks, blocks] on each pan
 *     unit: 'lb',                         // optional, for the messages: "One sack weighs 4 lb."
 *     put: true, sacks: true, split: true,// optional: hide putting things on, sack moves, or splitting
 *     state: saved,                       // optional: what save() returned earlier
 *     onChange: function (b) {},          // after every change: a good place to save b.save()
 *     onStep: function (step, b) {},      // each logged step: { from, move, to, fair }
 *     onSolved: function (b) {},          // the sack is alone, every step fair: b.value is x
 *     locked: function () { return false } // optional: a reason string refuses every move
 *   });
 *   world kit: cfg.onBalance = function (id, part) { if (id === 'scale') b.use(part); }
 * Then:
 *   b.use('left' | 'right' | 'post')   open that part's card
 *   b.equation()   the scale as text: '2x + 3 = 11', or '2x < 11' while it is tipped
 *   b.steps        [{ from, move, to, fair }]   b.solved   b.value   b.fair   b.level
 *   b.save() / b.reset() / b.attach(world) / b.draw()
 *   b.spec('left' | 'right' | 'post')   that part's card as data ({ title, html, buttons }), without
 *        opening it, and b.note, the last message: for a page that shows the controls its own way
 *        (the lecture slides do). Its world only needs balance(id, drawing); card() can do nothing.
 *   WYZBalance.side([2, 3]) -> '2x + 3'    WYZBalance.version
 *
 * NEW IN v1.2: balloons, for negatives. A world opts in with balloons: true.
 *   A balloon lifts 1 lb, so it counts as −1. A pan holds sacks and either blocks or
 *   balloons, written [sacks, number]: left: [1, -4] is a sack and 4 balloons, x − 4.
 *   Putting a block on a pan with balloons pops one (a block and a balloon are a zero pair,
 *   1 + (−1) = 0), and a balloon put on a pan with blocks cancels a block. Taking a balloon
 *   off adds 1, just like putting a block on, so "4 balloons off the left pan, 4 blocks on
 *   the right" is fair: both sides went up by 4. With balloons on, steps are written the
 *   algebra way:  x − 4 = 6  →  add 4 to both sides  →  x = 10.
 *   The pan cards get Take a balloon off and Put a balloon on (keys 3 and 4; sacks move to
 *   5 and 6). Worlds without balloons: true work exactly as in v1.1.
 *   WYZBalance.picture(left, right, { tilt, letter, width }) draws a scale as an SVG
 *   string, for a page with no map: the step writer's hint and the slides use it.
 */
(function (root) {
  'use strict';
  var VERSION = '1.2';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : many || one + 's'); };
  var MINUS = '\u2212';
  function sideText(s, letter) {
    var k = s[0] | 0, c = s[1] | 0, out = k ? (k === 1 ? letter : k + letter) : '';
    if (c > 0) out += (out ? ' + ' : '') + c;
    else if (c < 0) out += (out ? ' ' + MINUS + ' ' : MINUS) + (-c);
    return out || '0';
  }
  /** v1.2: a change to a side, the algebra way: 'add 4', 'subtract x', 'add 2x − 3'. */
  function changeText(d, letter) {
    var k = d[0] | 0, c = d[1] | 0, xs = function (n) { return n === 1 ? letter : n + letter; };
    if (!k) return c > 0 ? 'add ' + c + ' to both sides' : 'subtract ' + (-c) + ' from both sides';
    if (!c) return k > 0 ? 'add ' + xs(k) + ' to both sides' : 'subtract ' + xs(-k) + ' from both sides';
    return 'add ' + sideText(d, letter) + ' to both sides';
  }
  function contents(s) {   // [1, -4] -> 'a sack and 4 balloons'
    var parts = [], k = s[0] | 0, c = s[1] | 0;
    if (k) parts.push(plural(k, 'sack'));
    if (c > 0) parts.push(plural(c, 'block')); else if (c < 0) parts.push(plural(-c, 'balloon'));
    return parts.join(' and ') || 'empty';
  }
  function what(ds, db, letter) {   // a change in words: 'a sack and 3 blocks'
    var parts = [];
    if (ds) parts.push(Math.abs(ds) === 1 ? 'a sack' : plural(Math.abs(ds), 'sack'));
    if (db) parts.push(Math.abs(db) === 1 ? 'a block' : plural(Math.abs(db), 'block'));
    return parts.join(' and ');
  }
  function create(cfg) {
    if (!cfg || !cfg.id || cfg.x == null) throw new Error('WYZBalance.create needs { world, id, x, left, right }');
    var L0 = [cfg.left[0] | 0, cfg.left[1] | 0], R0 = [cfg.right[0] | 0, cfg.right[1] | 0];
    var letter = cfg.letter || 'x', unit = cfg.unit ? ' ' + cfg.unit : '';
    var world = cfg.world || null, open = null, note = '';
    var st = { L: L0.slice(), R: R0.slice(), from: { L: L0.slice(), R: R0.slice() }, steps: [], solved: false, unfairSolve: false };
    if (cfg.state && cfg.state.L) st = JSON.parse(JSON.stringify(cfg.state));
    var weight = function (s) { return s[0] * cfg.x + s[1]; };
    var tiltOf = function () { var d = weight(st.L) - weight(st.R); return d > 0 ? 1 : d < 0 ? -1 : 0; };
    var eqOf = function (Lx, Rx) { var d = weight(Lx) - weight(Rx); return sideText(Lx, letter) + (d === 0 ? ' = ' : d > 0 ? ' > ' : ' < ') + sideText(Rx, letter); };
    var allFair = function () { return st.steps.every(function (s) { return s.fair; }); };
    var isSolvedShape = function () {
      if (tiltOf()) return false;
      var one = function (a, b) { return a[0] === 1 && a[1] === 0 && b[0] === 0; };
      return one(st.L, st.R) || one(st.R, st.L);
    };
    var api;

    function draw() {
      if (!world) return;
      var solvedNow = st.solved;
      world.balance(cfg.id, {
        left: { sacks: st.L[0], blocks: Math.max(0, st.L[1]), balloons: Math.max(0, -st.L[1]) }, right: { sacks: st.R[0], blocks: Math.max(0, st.R[1]), balloons: Math.max(0, -st.R[1]) },
        tilt: tiltOf(), text: solvedNow ? letter + ' = ' + (st.L[0] ? st.R[1] : st.L[1]) + (cfg.unit ? ' ' + cfg.unit : '') : eqOf(st.L, st.R), done: solvedNow,
        prompts: { left: 'Use the left pan', right: 'Use the right pan', post: cfg.split === false ? 'Look at the scale' : 'Split both pans, or see the steps' },
      });
    }
    function changed() { draw(); if (open) card(open); if (cfg.onChange) cfg.onChange(api); }

    /** After any move: a level scale that is not where it was is a step. */
    function settle() {
      if (tiltOf()) return;
      var f = st.from, dL = [st.L[0] - f.L[0], st.L[1] - f.L[1]], dR = [st.R[0] - f.R[0], st.R[1] - f.R[1]];
      if (!dL[0] && !dL[1] && !dR[0] && !dR[1]) { note = 'Level again, back where it was.'; return; }
      var fair = dL[0] === dR[0] && dL[1] === dR[1], from = eqOf(f.L, f.R), to = eqOf(st.L, st.R), how;
      if (fair && cfg.balloons) {
        how = changeText(dL, letter);
        note = 'Level again. Both sides changed the same way: you ' + how.replace(' to both sides', ' to each side').replace(' from both sides', ' from each side') + '. ' + from + ' became ' + to + '.';
      } else if (fair) {
        var verb = (dL[0] <= 0 && dL[1] <= 0) ? 'take' : (dL[0] >= 0 && dL[1] >= 0) ? 'put' : null;
        how = verb ? (verb === 'take' ? 'take ' + what(dL[0], dL[1]) + ' off both sides' : 'put ' + what(dL[0], dL[1]) + ' on both sides') : 'change both sides the same way';
        note = 'Level again. You did the same to both sides: ' + how + '. ' + from + ' became ' + to + '.';
      } else if (cfg.balloons) {
        how = 'not the same change on both sides';
        note = 'Level, but the two sides didn’t change the same way. That only works if you already know what a sack weighs. It goes in the log as a guess.';
      } else {
        how = 'the left pan lost ' + (what(-dL[0], -dL[1]) || 'nothing') + ', the right pan lost ' + (what(-dR[0], -dR[1]) || 'nothing');
        if (dL[0] > 0 || dL[1] > 0 || dR[0] > 0 || dR[1] > 0) how = 'different changes on each side';
        note = 'Level, but not with the same move on both sides. That only works if you already know what a sack weighs. It goes in the log as a guess.';
      }
      var step = { from: from, move: how, to: to, fair: fair };
      st.steps.push(step);
      st.from = { L: st.L.slice(), R: st.R.slice() };
      if (cfg.onStep) cfg.onStep(step, api);
      checkSolved();
    }
    function checkSolved() {
      if (st.solved || !isSolvedShape()) return;
      if (allFair()) {
        st.solved = true; st.unfairSolve = false;
        note = 'The sack is alone: ' + letter + ' = ' + api.value + '. One sack weighs ' + api.value + unit + '.';
        if (cfg.onSolved) cfg.onSolved(api);
      } else {
        st.unfairSolve = true;
        note = 'The sack is alone, but one move was a guess, not the same on both sides. Go to the post and start over to do it fair.';
      }
    }
    function refuse() { var why = cfg.locked && cfg.locked(); if (why) { note = typeof why === 'string' ? why : 'Not yet.'; return true; } if (st.solved) { note = 'Solved: ' + letter + ' = ' + api.value + '. Nothing more to do on this scale.'; return true; } return false; }
    function move(side, ds, db, thing) {
      if (refuse()) return changed();
      var s = st[side];
      if (s[0] + ds < 0) return;
      if (!cfg.balloons && s[1] + db < 0) return;
      if (thing === 'block' && db < 0 && s[1] <= 0) return;      // no block to take
      if (thing === 'balloon' && db > 0 && s[1] >= 0) return;    // no balloon to take
      var wasTilt = tiltOf(), before = s[1];
      s[0] += ds; s[1] += db;
      var name = side === 'L' ? 'left' : 'right', other = side === 'L' ? 'right' : 'left';
      var pair = thing === 'block' && db > 0 && before < 0 ? 'The block cancels a balloon: they’re a zero pair, 1 + (' + MINUS + '1) = 0. '
        : thing === 'balloon' && db < 0 && before > 0 ? 'The balloon cancels a block: they’re a zero pair, 1 + (' + MINUS + '1) = 0. ' : '';
      note = '';
      settle();
      if (note) note = pair + note;
      if (!note && cfg.balloons) {
        var t2 = tiltOf(), heavy = t2 > 0 ? 'left' : 'right', f0 = st.from[side];
        var putOn = thing === 'balloon' ? db < 0 : thing === 'block' ? db > 0 : ds > 0;
        var did2 = 'You ' + (putOn ? 'put' : 'took') + ' a ' + (thing || 'sack') + (putOn ? ' on' : ' off') + ' the ' + name + ' pan. ';
        note = did2 + pair + 'Since the scale was level, the ' + name + ' side went from ' + sideText(f0, letter) + ' to ' + sideText(s, letter) + '. ' + (wasTilt ? '' : 'The scale tips: the ' + heavy + ' side is heavier. ') + 'To keep it fair, make the same change to the ' + other + ' pan.';
      }
      if (!note) {
        var t = tiltOf(), heavier = t > 0 ? 'left' : 'right';
        var f = st.from[side], d = [s[0] - f[0], s[1] - f[1]];
        var did = (d[0] < 0 || d[1] < 0) && d[0] <= 0 && d[1] <= 0 ? 'You took ' + what(d[0], d[1]) + ' off the ' + name + ' pan. ' : (d[0] > 0 || d[1] > 0) && d[0] >= 0 && d[1] >= 0 ? 'You put ' + what(d[0], d[1]) + ' on the ' + name + ' pan. ' : '';
        note = did + (wasTilt ? '' : 'The scale tips. ') + 'The ' + heavier + ' side is heavier now. To keep it fair, do the same to the ' + other + ' pan.';
      }
      changed();
    }
    function split(n) {
      if (refuse()) return changed();
      if (tiltOf()) { note = 'Level the scale first: do the same to the other pan.'; return changed(); }
      var all = [st.L[0], st.L[1], st.R[0], st.R[1]], bad = null;
      all.forEach(function (v, i) { if (v % n && bad === null) bad = i; });
      if (bad !== null) {
        var v = all[bad];
        note = plural(Math.abs(v), bad % 2 ? (v < 0 ? 'balloon' : 'block') : 'sack') + ' on the ' + (bad < 2 ? 'left' : 'right') + ' pan won’t split into ' + n + ' equal groups. ' + (bad % 2 ? (cfg.balloons ? 'Clear the blocks or balloons next to the sacks first.' : 'Take blocks off both sides first.') : '');
        return changed();
      }
      if (!st.L[0] && !st.R[0]) { note = 'There are no sacks to work out.'; return changed(); }
      var from = eqOf(st.L, st.R);
      st.L = [st.L[0] / n, st.L[1] / n]; st.R = [st.R[0] / n, st.R[1] / n];
      var step = { from: from, move: 'split both sides into ' + n + ' equal groups and keep one (divide both sides by ' + n + ')', to: eqOf(st.L, st.R), fair: true };
      st.steps.push(step); st.from = { L: st.L.slice(), R: st.R.slice() };
      note = 'Split both pans into ' + n + ' groups and kept one of each. ' + step.from + ' became ' + step.to + '.';
      if (cfg.onStep) cfg.onStep(step, api);
      checkSolved();
      changed();
    }
    function reset(silent) {
      st = { L: L0.slice(), R: R0.slice(), from: { L: L0.slice(), R: R0.slice() }, steps: [], solved: false, unfairSolve: false };
      note = silent ? '' : 'Back to the start: ' + eqOf(st.L, st.R) + '.';
      changed();
    }
    function stepsHtml(max) {
      if (!st.steps.length) return '<p class="wb-steps-none">No steps yet. A step counts when the scale is level again.</p>';
      var list = st.steps.slice(-(max || 99));
      return '<ol class="wb-steps" start="' + (st.steps.length - list.length + 1) + '">' + list.map(function (s) { return '<li' + (s.fair ? '' : ' class="guess"') + '><span>' + esc(s.move) + (s.fair ? '' : ' (a guess)') + '</span> → <b>' + esc(s.to) + '</b></li>'; }).join('') + '</ol>';
    }
    function card(part) {
      if (!world) return;
      open = part;
      var spec = specFor(part);
      spec.onClose = function () { open = null; };
      world.card(spec);
    }
    function specFor(part) {
      var eq = '<p class="wb-eq' + (tiltOf() ? ' tipped' : '') + '">' + esc(st.solved ? letter + ' = ' + api.value : eqOf(st.L, st.R)) + '</p>' + (note ? '<p class="wb-note">' + esc(note) + '</p>' : '');
      var spec;
      if (part === 'post') {
        var buttons = [];
        if (cfg.split !== false && !st.solved) [2, 3, 4, 5].forEach(function (n) { buttons.push({ key: String(n), label: 'Split both into ' + n, onClick: function () { split(n); } }); });
        buttons.push({ key: '0', label: 'Start over', onClick: function () { reset(); } });
        spec = { title: 'The scale: ' + st.steps.length + (st.steps.length === 1 ? ' step' : ' steps') + ' so far', html: eq + '<p class="wb-from">Started as <b>' + esc(eqOf(L0, R0)) + '</b></p>' + stepsHtml(6), buttons: buttons };
      } else {
        var side = part === 'left' ? 'L' : 'R', s = st[side], b = [], kb = cfg.balloons ? 2 : 0;
        b.push({ key: '1', label: 'Take a block off', disabled: s[1] <= 0, onClick: function () { move(side, 0, -1, 'block'); } });
        if (cfg.put !== false) b.push({ key: '2', label: 'Put a block on', onClick: function () { move(side, 0, 1, 'block'); } });
        if (cfg.balloons) {
          b.push({ key: '3', label: 'Take a balloon off', disabled: s[1] >= 0, onClick: function () { move(side, 0, 1, 'balloon'); } });
          if (cfg.put !== false) b.push({ key: '4', label: 'Put a balloon on', onClick: function () { move(side, 0, -1, 'balloon'); } });
        }
        if (cfg.sacks !== false) {
          b.push({ key: String(3 + kb), label: 'Take a sack off', disabled: !s[0], onClick: function () { move(side, -1, 0, 'sack'); } });
          if (cfg.put !== false) b.push({ key: String(4 + kb), label: 'Put a sack on', onClick: function () { move(side, 1, 0, 'sack'); } });
        }
        spec = { title: (part === 'left' ? 'Left' : 'Right') + ' pan: ' + contents(s), html: eq + stepsHtml(2), buttons: b };
      }
      return spec;
    }

    api = {
      use: function (part) { note = ''; card(part); },
      spec: function (part) { return specFor(part); },
      get note() { return note; },
      equation: function () { return eqOf(st.L, st.R); },
      get steps() { return st.steps.slice(); },
      get solved() { return st.solved; },
      get fair() { return allFair(); },
      get level() { return !tiltOf(); },
      get value() { return st.L[0] === 1 && !st.L[1] ? st.R[1] : st.R[0] === 1 && !st.R[1] ? st.L[1] : null; },
      get left() { return st.L.slice(); }, get right() { return st.R.slice(); },
      save: function () { return JSON.parse(JSON.stringify(st)); },
      reset: function () { reset(true); },
      attach: function (w) { world = w; draw(); },
      draw: draw,
      stepsText: function () { return st.steps.map(function (s, i) { return (i + 1) + '. ' + s.move + ': ' + s.from + ' → ' + s.to + (s.fair ? '' : ' (a guess)'); }).join('\n'); },
    };
    injectCss();
    draw();
    return api;
  }
  function injectCss() {
    if (document.getElementById('wyz-balance-css')) return;
    var s = document.createElement('style'); s.id = 'wyz-balance-css';
    s.textContent = '.wb-eq{font:800 20px "IBM Plex Mono",ui-monospace,monospace;margin:0 0 2px;color:#065f46}.wb-eq.tipped{color:#b45309}'
      + '.wb-note{margin:0 0 4px}.wb-from{margin:0;font-size:13px;color:#5a6488}'
      + '.wb-steps{margin:4px 0 0;padding-left:1.4em;font-size:13.5px;max-height:7.5em;overflow:auto}.wb-steps li{margin:1px 0}.wb-steps b{font-family:"IBM Plex Mono",ui-monospace,monospace}.wb-steps span{color:#5a6488}.wb-steps li.guess span{color:#b42318}'
      + '.wb-steps-none{margin:2px 0 0;font-size:13px;color:#5a6488}';
    document.head.appendChild(s);
  }
  /** v1.2: a scale as an SVG string, for a page with no map. left and right are [sacks, number]. */
  var BALLOON = ['#ef4444', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#22c55e'];
  function picture(left, right, o) {
    o = o || {};
    var W = 320, H = 196, cx = 160, top = 70, Lh = 108, th = (o.tilt || 0) * 0.16, out = [];
    var ends = [[cx - Lh * Math.cos(th), top + Lh * Math.sin(th)], [cx + Lh * Math.cos(th), top - Lh * Math.sin(th)]];
    out.push('<rect x="' + (cx - 34) + '" y="182" width="68" height="9" rx="3" fill="#5c3b1e"/>');
    out.push('<rect x="' + (cx - 4) + '" y="' + top + '" width="8" height="' + (182 - top) + '" fill="#8a5a30"/>');
    out.push('<line x1="' + ends[0][0].toFixed(1) + '" y1="' + ends[0][1].toFixed(1) + '" x2="' + ends[1][0].toFixed(1) + '" y2="' + ends[1][1].toFixed(1) + '" stroke="#6b4423" stroke-width="7" stroke-linecap="round"/>');
    out.push('<circle cx="' + cx + '" cy="' + top + '" r="6" fill="#ffd84d"/>');
    [[left, ends[0]], [right, ends[1]]].forEach(function (pe, side) {
      var s = pe[0] || [0, 0], ex = pe[1][0], ey = pe[1][1], py = ey + 74, k = Math.max(0, s[0] | 0), c = s[1] | 0;
      out.push('<path d="M' + ex.toFixed(1) + ' ' + ey.toFixed(1) + ' L' + (ex - 40).toFixed(1) + ' ' + py.toFixed(1) + ' M' + ex.toFixed(1) + ' ' + ey.toFixed(1) + ' L' + (ex + 40).toFixed(1) + ' ' + py.toFixed(1) + '" stroke="#b8ad90" stroke-width="1.5" fill="none"/>');
      var items = [], bx = ex - 38;
      for (var i = 0; i < Math.min(k, 4); i++) items.push('<g transform="translate(' + (bx + i * 19).toFixed(1) + ' ' + (py - 24).toFixed(1) + ')"><path d="M2 8 Q0 24 9 24 Q18 24 16 8 Z" fill="#b07a43" stroke="#7a5230" stroke-width="1.2"/><path d="M5 9 L9 2 L13 9" fill="#7a5230"/><text x="9" y="20" font-size="9" font-weight="800" text-anchor="middle" fill="#fff8e7" font-family="ui-monospace,monospace">' + (o.letter || 'x') + '</text></g>');
      var bx0 = bx + Math.min(k, 4) * 19 + (k ? 2 : 0), cols = Math.max(1, Math.floor((ex + 38 - bx0) / 10)), nb = Math.max(0, c);
      for (var j = 0; j < Math.min(nb, 40); j++) items.push('<rect x="' + (bx0 + (j % cols) * 10).toFixed(1) + '" y="' + (py - 10 - Math.floor(j / cols) * 10).toFixed(1) + '" width="9" height="9" rx="1.5" fill="#aab3d4" stroke="#5b6485" stroke-width="1"/>');
      var nl = Math.max(0, -c), per = 6;
      for (var q = 0; q < Math.min(nl, 18); q++) {
        var col = q % per, row = Math.floor(q / per), bxq = ex - 30 + col * 12 + (row % 2) * 6, byq = py - 42 - row * 14;
        items.push('<path d="M' + bxq.toFixed(1) + ' ' + (byq + 7).toFixed(1) + ' Q' + (bxq + 3).toFixed(1) + ' ' + (byq + 22).toFixed(1) + ' ' + (ex - 20 + col * 8).toFixed(1) + ' ' + (py - 2).toFixed(1) + '" stroke="#94a3b8" stroke-width="0.8" fill="none"/>');
        items.push('<ellipse cx="' + bxq.toFixed(1) + '" cy="' + byq.toFixed(1) + '" rx="5.5" ry="7" fill="' + BALLOON[(q + side) % BALLOON.length] + '"/>');
      }
      out.push(items.join(''));
      out.push('<rect x="' + (ex - 44).toFixed(1) + '" y="' + py.toFixed(1) + '" width="88" height="6" rx="3" fill="#c0c6d8" stroke="#5b6485" stroke-width="1"/>');
    });
    var w = o.width || W;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + w + '" height="' + Math.round(w * H / W) + '" role="img" aria-label="A balance scale: ' + esc(sideText(left || [0, 0], o.letter || 'x')) + ' on the left, ' + esc(sideText(right || [0, 0], o.letter || 'x')) + ' on the right">' + out.join('') + '</svg>';
  }
  root.WYZBalance = { version: VERSION, create: create, picture: picture, side: function (s, letter) { return sideText(s, letter || 'x'); } };
})(typeof window !== 'undefined' ? window : globalThis);

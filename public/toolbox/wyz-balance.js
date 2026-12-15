/*
 * WYZCON BALANCE  v1.1: an equation on a balance scale, for the scales in a world (world kit 0.14).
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
 */
(function (root) {
  'use strict';
  var VERSION = '1.1';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : many || one + 's'); };
  function sideText(s, letter) {
    var t = [], k = s[0] | 0, c = s[1] | 0;
    if (k) t.push(k === 1 ? letter : k + letter);
    if (c) t.push(String(c));
    return t.length ? t.join(' + ') : '0';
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
        left: { sacks: st.L[0], blocks: st.L[1] }, right: { sacks: st.R[0], blocks: st.R[1] },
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
      if (fair) {
        var verb = (dL[0] <= 0 && dL[1] <= 0) ? 'take' : (dL[0] >= 0 && dL[1] >= 0) ? 'put' : null;
        how = verb ? (verb === 'take' ? 'take ' + what(dL[0], dL[1]) + ' off both sides' : 'put ' + what(dL[0], dL[1]) + ' on both sides') : 'change both sides the same way';
        note = 'Level again. You did the same to both sides: ' + how + '. ' + from + ' became ' + to + '.';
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
    function move(side, ds, db) {
      if (refuse()) return changed();
      var s = st[side];
      if (s[0] + ds < 0 || s[1] + db < 0) return;
      var wasTilt = tiltOf();
      s[0] += ds; s[1] += db;
      var name = side === 'L' ? 'left' : 'right', other = side === 'L' ? 'right' : 'left';
      note = '';
      settle();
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
        note = plural(v, bad % 2 ? 'block' : 'sack') + ' on the ' + (bad < 2 ? 'left' : 'right') + ' pan won’t split into ' + n + ' equal groups. ' + (bad % 2 ? 'Take blocks off both sides first.' : '');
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
        var side = part === 'left' ? 'L' : 'R', s = st[side], b = [];
        b.push({ key: '1', label: 'Take a block off', disabled: !s[1], onClick: function () { move(side, 0, -1); } });
        if (cfg.put !== false) b.push({ key: '2', label: 'Put a block on', onClick: function () { move(side, 0, 1); } });
        if (cfg.sacks !== false) {
          b.push({ key: '3', label: 'Take a sack off', disabled: !s[0], onClick: function () { move(side, -1, 0); } });
          if (cfg.put !== false) b.push({ key: '4', label: 'Put a sack on', onClick: function () { move(side, 1, 0); } });
        }
        spec = { title: (part === 'left' ? 'Left' : 'Right') + ' pan: ' + (s[0] || s[1] ? [s[0] ? plural(s[0], 'sack') : '', s[1] ? plural(s[1], 'block') : ''].filter(Boolean).join(' and ') : 'empty'), html: eq + stepsHtml(2), buttons: b };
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
  root.WYZBalance = { version: VERSION, create: create, side: function (s, letter) { return sideText(s, letter || 'x'); } };
})(typeof window !== 'undefined' ? window : globalThis);

/*
 * WYZCON STEPS  v1.0: solve an equation on paper, one line at a time, the way the Regents wants it.
 *
 * The student types each next line. Every line is checked as it goes in: it has to say the same
 * thing as the line before (the same solution), and the piece names the move it sees there
 * ("add 5 to both sides", "divide both sides by −3", "combined like terms"). A line that isn't
 * equal to the one before is refused with what went wrong: only one side changed, a sign
 * flipped on one side, a side divided by 3 and the other by −3, a constant left undivided.
 * The equation is solved when the last line is x = n (or n = x), with the work shown.
 * Every line, every slip and every hint is kept, so the teacher sees how a student got there.
 *
 * A piece, like Lego. It needs the algebra core, and the balance scale only for its picture:
 *   <script src="/toolbox/wyz-algebra.js"></script>
 *   <script src="/toolbox/wyz-balance.js"></script>   (optional: the scale picture in hints)
 *   <script src="/toolbox/wyz-steps.js"></script>
 *   var s = WYZSteps.create({
 *     host: element,                  // where it draws (a panel's body, a slide)
 *     equation: '−3x + 4 = 19',       // the first line
 *     letter: 'x',                    // optional
 *     minLines: 1,                    // optional: lines to write before the answer (default: 1
 *                                     //   when it takes two or more moves, else 0)
 *     picture: true,                  // optional: hints show the line on a balance scale when it fits
 *     firstLabel: 'the ticket',       // optional: the note beside the first line (default 'the equation')
 *     state: saved,                   // optional: what save() returned earlier
 *     locked: function () { return false },   // optional: a reason string refuses every line
 *     onLine: function (line, s) {},  // every line tried: { text, ok, move, slip, unreadable }
 *     onHint: function (text, s) {},
 *     onSolved: function (s) {},      // s.value is the answer
 *     onChange: function (s) {},      // after every change: a good place to save s.save()
 *   });
 * Then:
 *   s.lines     [{ text, move }]   the lines that went in, after the first
 *   s.slips     lines refused for being wrong (a line that can't be read costs nothing)
 *   s.hints     hints taken (one per line at most)
 *   s.solved    s.value    s.save()    s.reset()    s.draw()    s.focus()
 *   s.stepsText()   the work as text, for a result: '1. add 5 to both sides: 3x = 15 ...'
 *   WYZSteps.version
 */
(function (root) {
  'use strict';
  var VERSION = '1.0';
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /** How many moves an equation takes: combine a side, clear the number, divide. */
  function movesNeeded(e) {
    var A = root.WYZAlgebra, n = 0, P = e.parts;
    ['L', 'R'].forEach(function (k) {
      var xs = P[k].filter(function (t) { return t.a !== 0; }).length, cs = P[k].filter(function (t) { return t.b !== 0; }).length;
      if (xs > 1 || cs > 1) n++;
    });
    if (A.solved(e) !== null) return n;
    var xs2 = e.L[0] !== 0 ? 'L' : 'R';
    if (e.L[0] !== 0 && e.R[0] !== 0) n++;
    if (e[xs2][1] !== 0) n++;
    if (e[xs2][0] !== 1) n++;
    return n;
  }

  function create(cfg) {
    var A = root.WYZAlgebra;
    if (!A) throw new Error('WYZSteps needs /toolbox/wyz-algebra.js loaded first');
    if (!cfg || !cfg.host || !cfg.equation) throw new Error('WYZSteps.create needs { host, equation }');
    var letter = cfg.letter || 'x', first = A.parse(cfg.equation, letter);
    if (!first) throw new Error('WYZSteps: cannot read the equation "' + cfg.equation + '"');
    var answer = A.solve(first), minLines = cfg.minLines != null ? cfg.minLines : Math.min(1, Math.max(0, movesNeeded(first) - 1));
    var st = { lines: [], slips: 0, hints: 0, hinted: {}, solved: false, tried: [] };
    if (cfg.state && cfg.state.lines) st = JSON.parse(JSON.stringify(cfg.state));
    var host = cfg.host, fb = { kind: '', text: '' }, shownHint = null, api;
    if (st.solved) { var v0 = A.solved(A.parse(st.lines[st.lines.length - 1].text, letter)); fb = { kind: 'good', text: letter + ' = ' + A.num(v0) + '. ' + A.check(first, v0, letter).text }; }

    var current = function () { return st.lines.length ? A.parse(st.lines[st.lines.length - 1].text, letter) : first; };
    var refuseWhy = function () { var w = cfg.locked && cfg.locked(); return w ? (typeof w === 'string' ? w : 'Not yet.') : ''; };

    function submit(text) {
      text = String(text || '').trim();
      var why = refuseWhy();
      if (why) { fb = { kind: '', text: why }; return draw(); }
      if (st.solved) return;
      var e = A.parse(text, letter);
      if (!e) {
        fb = { kind: '', text: A.why(text, letter) };
        if (cfg.onLine) cfg.onLine({ text: text, ok: false, unreadable: true }, api);
        return draw(true);
      }
      var from = current(), m = A.move(from, e, letter);
      if (m.kind === 'same') { fb = { kind: '', text: 'That’s the same line as before. Make one move: do the same thing to both sides.' }; return draw(true); }
      if (!m.equivalent) {
        st.slips++;
        st.tried.push({ after: st.lines.length, text: A.pretty(e, letter), slip: m.slip ? m.slip.kind : 'wrong' });
        fb = { kind: 'bad', text: (m.slip ? m.slip.text : 'That line isn’t equal to the one before.') };
        if (cfg.onLine) cfg.onLine({ text: text, ok: false, slip: m.slip }, api);
        if (cfg.onChange) cfg.onChange(api);
        return draw(true);
      }
      var val = A.solved(e);
      if (val !== null && st.lines.length < minLines) {
        fb = { kind: '', text: 'That’s the answer, but show your work: write the line in between first, then the answer.' };
        return draw(true);
      }
      st.lines.push({ text: A.pretty(e, letter), move: m.text });
      if (val !== null) {
        st.solved = true;
        fb = { kind: 'good', text: letter + ' = ' + A.num(val) + '. ' + A.check(first, val, letter).text };
      } else fb = { kind: 'good', text: 'Good line: ' + m.text + '.' };
      shownHint = null;
      if (cfg.onLine) cfg.onLine({ text: text, ok: true, move: m.text }, api);
      if (st.solved && cfg.onSolved) cfg.onSolved(api);
      if (cfg.onChange) cfg.onChange(api);
      draw(!st.solved);
    }
    function hint() {
      if (st.solved || refuseWhy()) return;
      var e = current(), at = String(st.lines.length), html = '<p>' + esc(A.hint(e, letter)) + '</p>';
      if (cfg.picture && root.WYZBalance && root.WYZBalance.picture) {
        if (A.fitsScale(e, answer.kind === 'one' ? answer.x : null)) html += '<div class="ws-pic">' + root.WYZBalance.picture(e.L, e.R, { letter: letter, width: 300 }) + '<p class="ws-cap">The line on the scale: a sack is ' + letter + ', a block is 1, a balloon is ' + A.num(-1) + '.</p></div>';
        else html += '<p class="ws-cap">' + (e.L[0] < 0 || e.R[0] < 0 ? 'The scale can’t show this line: you can’t put a negative number of sacks on a pan.' : 'The scale can’t show this one: here ' + letter + ' is below zero, and a sack can’t weigh less than nothing. On paper the moves work the same way.') + '</p>';
      }
      if (!st.hinted[at]) { st.hinted[at] = true; st.hints++; if (cfg.onHint) cfg.onHint(A.hint(e, letter), api); if (cfg.onChange) cfg.onChange(api); }
      shownHint = html;
      draw();
    }
    function undo() {
      if (st.solved || !st.lines.length || refuseWhy()) return;
      st.lines.pop(); fb = { kind: '', text: 'Took back the last line.' }; shownHint = null;
      if (cfg.onChange) cfg.onChange(api);
      draw(true);
    }
    function reset() { st = { lines: [], slips: 0, hints: 0, hinted: {}, solved: false, tried: [] }; fb = { kind: '', text: '' }; shownHint = null; draw(); }

    function draw(focus) {
      injectCss();
      var rows = '<li class="ws-first"><b>' + esc(A.pretty(first, letter)) + '</b><span>' + esc(cfg.firstLabel || 'the equation') + '</span></li>'
        + st.lines.map(function (l, i) { return '<li' + (st.solved && i === st.lines.length - 1 ? ' class="ws-done"' : '') + '><b>' + esc(l.text) + '</b><span>' + esc(l.move) + '</span></li>'; }).join('');
      var cost = st.slips + st.hints;
      host.innerHTML = '<div class="ws">'
        + '<ol class="ws-lines">' + rows + '</ol>'
        + (st.solved ? '' : '<div class="ws-in"><input type="text" autocomplete="off" spellcheck="false" maxlength="60" aria-label="Your next line" placeholder="Next line, like ' + esc(minLines ? '3' + letter + ' = 15' : letter + ' = 10') + '"><button type="button" class="btn small" data-go>Check line</button></div>')
        + (fb.text ? '<p class="fb ' + fb.kind + '">' + esc(fb.text) + '</p>' : '')
        + (shownHint ? '<div class="ws-hint">' + shownHint + '</div>' : '')
        + (st.solved ? '' : '<div class="ws-tools"><button type="button" class="btn ghost small" data-hint>Hint' + (st.hinted[String(st.lines.length)] ? '' : ' (costs a point)') + '</button><button type="button" class="btn ghost small" data-undo' + (st.lines.length ? '' : ' disabled') + '>Take back a line</button><span class="ws-cost">' + (cost ? cost + (cost === 1 ? ' slip or hint so far' : ' slips and hints so far') : 'No slips yet') + '</span></div>')
        + '</div>';
      var inp = host.querySelector('input');
      if (inp) {
        inp.addEventListener('keydown', function (ev) { ev.stopPropagation(); if (ev.key === 'Enter') { ev.preventDefault(); submit(inp.value); } });
        host.querySelector('[data-go]').onclick = function () { submit(inp.value); };
        if (focus) setTimeout(function () { try { inp.focus(); } catch (e) { /* not on screen */ } }, 0);
      }
      var h = host.querySelector('[data-hint]'); if (h) h.onclick = hint;
      var u = host.querySelector('[data-undo]'); if (u) u.onclick = undo;
    }

    api = {
      get lines() { return st.lines.slice(); },
      get slips() { return st.slips; },
      get hints() { return st.hints; },
      get solved() { return st.solved; },
      get value() { return st.solved ? A.solved(current()) : null; },
      get equation() { return A.pretty(first, letter); },
      get minLines() { return minLines; },
      submit: submit, hint: hint, undo: undo,
      save: function () { return JSON.parse(JSON.stringify(st)); },
      reset: reset, draw: draw,
      focus: function () { var i = host.querySelector('input'); if (i) i.focus(); },
      stepsText: function () {
        return A.pretty(first, letter) + '\n' + st.lines.map(function (l, i) { return (i + 1) + '. ' + l.move + ': ' + l.text; }).join('\n')
          + (st.tried.length ? '\nRefused: ' + st.tried.map(function (t) { return t.text + ' (' + t.slip + ')'; }).join('; ') : '');
      },
    };
    draw();
    return api;
  }
  function injectCss() {
    if (typeof document === 'undefined' || document.getElementById('wyz-steps-css')) return;
    var s = document.createElement('style'); s.id = 'wyz-steps-css';
    s.textContent = '.ws-lines{list-style:none;margin:0 0 10px;padding:0;counter-reset:ws}.ws-lines li{display:flex;align-items:baseline;gap:12px;padding:5px 10px;border-left:3px solid #c7d2fe;margin:3px 0;background:rgba(99,102,241,.05);border-radius:0 8px 8px 0}'
      + '.ws-lines b{font:800 19px "IBM Plex Mono",ui-monospace,monospace;color:#1e1b4b;white-space:nowrap}.ws-lines span{font-size:13px;color:#5a6488}'
      + '.ws-lines li.ws-first{border-left-color:#f59e0b;background:rgba(245,158,11,.08)}.ws-lines li.ws-done{border-left-color:#10b981;background:rgba(16,185,129,.1)}.ws-lines li.ws-done b{color:#065f46}'
      + '.ws-in{display:flex;gap:8px;align-items:center}.ws-in input{flex:1;min-width:0;font:700 18px "IBM Plex Mono",ui-monospace,monospace;padding:8px 10px;border-radius:10px;border:2px solid #c7d2fe;background:#fff;color:#1e1b4b}'
      + '.ws-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}.ws-cost{font-size:12.5px;color:#5a6488;margin-left:auto}'
      + '.ws-hint{margin-top:8px;padding:8px 12px;border-radius:10px;background:#fffbeb;border:1px solid #fcd34d}.ws-hint p{margin:2px 0}.ws-pic{text-align:center}.ws-pic svg{max-width:100%;height:auto}.ws-cap{font-size:13px;color:#6b5a2b}';
    document.head.appendChild(s);
  }
  root.WYZSteps = { version: VERSION, create: create, movesNeeded: function (text, letter) { var e = root.WYZAlgebra.parse(text, letter); return e ? movesNeeded(e) : null; } };
})(typeof window !== 'undefined' ? window : globalThis);

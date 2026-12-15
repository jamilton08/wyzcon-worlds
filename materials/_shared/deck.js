/*
 * WYZDeck: the slide deck for Wyzcon teacher materials. A piece, like Lego: a lecture puts
 * the WYZ DECK marker after the WYZ THEME marker, writes its slides as <section class="slide">,
 * and ends with
 *
 *   WYZDeck.start({ widgets: { name: function (host) { ... } } });
 *
 * Any element with data-widget="name" is handed to that function the first time its slide shows.
 * Keys: → / Space / PageDown next, ← / PageUp back, Home / End, N speaker notes, F fullscreen.
 * A slide's .step items appear one Next at a time before the deck moves on.
 *
 * Helpers for widgets (all on WYZDeck):
 *   Plane(host, [x0, x1], [y0, y1])  a small coordinate plane in SVG, y up. Returns
 *        { svg, X, Y, toGrid(event), arrow(a, b, color, width, dash), label(text, p, color, dx, dy),
 *          dot(p, color, r), handle(p, color), clear(), mk(tag, attrs, parent), layer }
 *   draggable(plane, el, set(p), onStart(p))   drag on whole grid points
 *   el(tag, cls, html), button(row, text, fn), num(n), vec(v), lenText(v)
 *   pyEditor(host, code, { rows, runLabel, quiet, onRun(run), onReset() })   a Python box with Run and
 *        Start over (quiet: no output box when the code ran and printed nothing); needs
 *        the WYZ PY marker in the file. onRun gets WYZPy's run result after the output is shown.
 * Built-in widget: data-widget="py" around a <textarea> of code makes a pyEditor of it.
 */
(function (root) {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  var num = function (n) { var r = Math.round(n * 100) / 100; return (r < 0 ? '−' : '') + Math.abs(r); };
  var vec = function (v) { return '⟨' + num(v[0]) + ', ' + num(v[1]) + '⟩'; };
  function lenText(v) { var m2 = v[0] * v[0] + v[1] * v[1], m = Math.sqrt(m2); return Math.abs(m - Math.round(m)) < 1e-9 ? String(Math.round(m)) : '√' + (Math.round(m2 * 1e6) / 1e6) + ' ≈ ' + (Math.round(m * 100) / 100); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function button(row, text, fn) { var b = el('button', 'btn', text); b.type = 'button'; b.onclick = fn; row.appendChild(b); return b; }
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

  /* ---------- a small coordinate plane in SVG ---------- */
  function Plane(host, xr, yr) {
    var U = 40, pad = 0.7, W = (xr[1] - xr[0] + 2 * pad) * U, H = (yr[1] - yr[0] + 2 * pad) * U;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('class', 'plane');
    svg.setAttribute('preserveAspectRatio', 'xMinYMin meet');   // a short screen shrinks the grid from the right, in line with the text below it
    host.appendChild(svg);
    var X = function (x) { return (x - xr[0] + pad) * U; }, Y = function (y) { return (yr[1] - y + pad) * U; };
    function mk(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); (parent || svg).appendChild(e); return e; }
    mk('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff', stroke: '#d8d5f5', 'stroke-width': 3 });
    for (var x = xr[0]; x <= xr[1]; x++) mk('line', { x1: X(x), y1: Y(yr[1]), x2: X(x), y2: Y(yr[0]), stroke: '#e6e4f7', 'stroke-width': 1 });
    for (var y = yr[0]; y <= yr[1]; y++) mk('line', { x1: X(xr[0]), y1: Y(y), x2: X(xr[1]), y2: Y(y), stroke: '#e6e4f7', 'stroke-width': 1 });
    if (yr[0] <= 0 && yr[1] >= 0) mk('line', { x1: X(xr[0]), y1: Y(0), x2: X(xr[1]), y2: Y(0), stroke: '#1e1b4b', 'stroke-width': 2.5 });
    if (xr[0] <= 0 && xr[1] >= 0) mk('line', { x1: X(0), y1: Y(yr[0]), x2: X(0), y2: Y(yr[1]), stroke: '#1e1b4b', 'stroke-width': 2.5 });
    var step = (xr[1] - xr[0] > 14 || yr[1] - yr[0] > 14) ? 2 : 1;           // axis numbers
    if (yr[0] <= 0 && yr[1] >= 0) for (x = xr[0]; x <= xr[1]; x++) if (x && x % step === 0) { var tx = mk('text', { x: X(x), y: Y(0) + 17, 'text-anchor': 'middle', 'font-size': 13, fill: '#64748b' }); tx.textContent = (x < 0 ? '−' : '') + Math.abs(x); }
    if (xr[0] <= 0 && xr[1] >= 0) for (y = yr[0]; y <= yr[1]; y++) if (y && y % step === 0) { var ty = mk('text', { x: X(0) - 6, y: Y(y) + 4, 'text-anchor': 'end', 'font-size': 13, fill: '#64748b' }); ty.textContent = (y < 0 ? '−' : '') + Math.abs(y); }
    var layer = mk('g', {});
    function toGrid(e) {
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      var p = pt.matrixTransform(svg.getScreenCTM().inverse());
      var gx = Math.round(p.x / U - pad + xr[0]), gy = Math.round(yr[1] + pad - p.y / U);
      return [Math.max(xr[0], Math.min(xr[1], gx)), Math.max(yr[0], Math.min(yr[1], gy))];
    }
    function arrow(a, b, color, width, dash, parent) {
      var g = mk('g', {}, parent || layer), ax = X(a[0]), ay = Y(a[1]), bx = X(b[0]), by = Y(b[1]), dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy);
      if (l < 1) { mk('circle', { cx: ax, cy: ay, r: width + 2, fill: color }, g); return g; }
      var ux = dx / l, uy = dy / l, h = Math.min(18, l * 0.45);
      var line = mk('line', { x1: ax, y1: ay, x2: bx - ux * h * 0.8, y2: by - uy * h * 0.8, stroke: color, 'stroke-width': width }, g);
      if (dash) line.setAttribute('stroke-dasharray', dash);
      mk('polygon', { points: [bx, by, bx - ux * h - uy * h * 0.55, by - uy * h + ux * h * 0.55, bx - ux * h + uy * h * 0.55, by - uy * h - ux * h * 0.55].join(','), fill: color }, g);
      return g;
    }
    function label(text, p, color, dx, dy, parent) { var t = mk('text', { x: X(p[0]) + (dx == null ? 8 : dx), y: Y(p[1]) + (dy == null ? -8 : dy), fill: color, 'font-size': 18, 'font-weight': 700 }, parent || layer); t.textContent = text; return t; }
    function dot(p, color, r, parent) { return mk('circle', { cx: X(p[0]), cy: Y(p[1]), r: r || 7, fill: color }, parent || layer); }
    function handle(p, color) { return mk('rect', { x: X(p[0]) - 11, y: Y(p[1]) - 11, width: 22, height: 22, fill: '#fff', stroke: color, 'stroke-width': 4, class: 'handle', tabindex: 0 }, layer); }
    function clear() { while (layer.firstChild) layer.removeChild(layer.firstChild); }
    return { svg: svg, X: X, Y: Y, toGrid: toGrid, arrow: arrow, label: label, dot: dot, handle: handle, clear: clear, mk: mk, layer: layer, U: U };
  }
  /** Drag something on a plane. set(p) moves it to grid point p and redraws. */
  function draggable(plane, target, set, onStart) {
    // The svg holds the drag, not the shape: shapes are redrawn while they move.
    target.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (onStart) onStart(plane.toGrid(e));
      var svg = plane.svg; svg.setPointerCapture(e.pointerId);
      var move = function (ev) { set(plane.toGrid(ev)); };
      var up = function () { svg.removeEventListener('pointermove', move); svg.removeEventListener('pointerup', up); svg.removeEventListener('pointercancel', up); };
      svg.addEventListener('pointermove', move); svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    });
  }

  /* ---------- a Python box (needs the WYZ PY marker) ---------- */
  function pyEditor(host, code, opts) {
    opts = opts || {};
    var box = host.appendChild(el('div', 'pyed'));
    if (!root.WYZPy) { box.textContent = 'The Python runner did not load.'; return null; }
    var ta = box.appendChild(el('textarea'));
    ta.spellcheck = false; ta.setAttribute('autocapitalize', 'off'); ta.setAttribute('aria-label', 'Python code'); ta.setAttribute('wrap', 'off');
    ta.value = code; ta.rows = opts.rows || Math.min(14, code.split('\n').length + 1);
    var row = box.appendChild(el('div', 'toolrow')), out = box.appendChild(el('pre', 'pyout'));
    out.hidden = true;
    ta.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      e.preventDefault();
      var s = ta.selectionStart, v = ta.value;
      if (e.shiftKey) { var ls = v.lastIndexOf('\n', s - 1) + 1; if (v.slice(ls, ls + 4) === '    ') { ta.value = v.slice(0, ls) + v.slice(ls + 4); ta.selectionStart = ta.selectionEnd = Math.max(ls, s - 4); } }
      else { ta.value = v.slice(0, s) + '    ' + v.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = s + 4; }
    });
    var api = { textarea: ta, output: out, last: null };
    api.run = function () {
      var r = root.WYZPy.run(ta.value, { maxSteps: 200000 });
      api.last = r;
      out.hidden = !!(opts.quiet && r.ok && !r.output);   // quiet: a box whose code only defines functions shows output only when there is some
      out.innerHTML = (r.output ? esc(r.output) : '') + (r.ok ? '' : '<span class="bad">' + esc(root.WYZPy.describe(r.error)) + '</span>') || '(it ran and printed nothing)';
      if (opts.onRun) opts.onRun(r);
      return r;
    };
    button(row, opts.runLabel || 'Run', api.run).classList.add('solid');
    button(row, 'Start over', function () { ta.value = code; out.hidden = true; if (opts.onReset) opts.onReset(); });
    return api;
  }

  /* ---------- the deck ---------- */
  function start(cfg) {
    cfg = cfg || {};
    var widgets = Object.assign({
      py: function (host) { var t = $('textarea', host), code = t ? t.value.replace(/^\n/, '') : ''; if (t) t.remove(); pyEditor(host, code); },
    }, cfg.widgets || {});
    var chrome = el('div', null,
      '<div class="progress" id="progress"></div>'
      + '<div class="notes-box" id="notes-box" aria-live="polite"><h4>Speaker notes</h4><div id="notes-text"></div></div>'
      + '<nav class="bar" aria-label="Slides"><button class="btn" id="prev" type="button" aria-label="Previous">←</button><span class="count" id="count"></span>'
      + '<button class="btn" id="next" type="button" aria-label="Next">→</button><span class="ttl" id="ttl"></span>'
      + '<button class="btn" id="notes-btn" type="button" aria-pressed="false">Notes (N)</button><button class="btn" id="fs-btn" type="button">Fullscreen (F)</button></nav>');
    while (chrome.firstChild) document.body.appendChild(chrome.firstChild);
    var slides = $$('.slide'), at = 0, notesOn = false, mounted = {};
    slides.forEach(function (s, i) {
      if (!root.WYZFacets) return;
      if (s.dataset.facets === 'dark') root.WYZFacets(s, { seed: 41 + i });
      if (s.dataset.facets === 'light') root.WYZFacets(s, { seed: 7 + i, bump: 30, cols: 10, rows: 6, stops: [[0, '#f8fafc'], [0.6, '#f1eefc'], [1, '#e4ddfb']] });
    });
    function mount(s) {
      var i = slides.indexOf(s); if (mounted[i]) return; mounted[i] = true;
      $$('[data-widget]', s).forEach(function (w) {
        var f = widgets[w.dataset.widget];
        if (!f) { w.textContent = 'Missing widget: ' + w.dataset.widget; return; }
        if (/^board/.test(w.dataset.widget) && !root.WYZVectors) { w.textContent = 'The vector board did not load.'; return; }
        try { f(w); } catch (e) { w.textContent = 'This widget stopped: ' + e.message; if (root.console) console.error(e); }
      });
    }
    function show(i, fromEnd) {
      at = Math.max(0, Math.min(slides.length - 1, i));
      slides.forEach(function (s, k) { s.classList.toggle('on', k === at); });
      var s = slides[at];
      $$('.step', s).forEach(function (st) { st.classList.toggle('shown', !!fromEnd); });
      mount(s);
      $('#count').textContent = (at + 1) + ' / ' + slides.length;
      $('#ttl').textContent = s.dataset.title || '';
      $('#progress').style.width = ((at + 1) / slides.length * 100) + '%';
      var n = $('aside.notes', s); $('#notes-text').textContent = n ? n.textContent : '';
      $('#prev').disabled = at === 0; refresh();
      try { history.replaceState(null, '', '#' + (at + 1)); } catch (e) { /* a sandboxed frame may refuse */ }
      s.scrollTop = 0;
      document.dispatchEvent(new CustomEvent('wyzdeck:slide', { detail: { index: at, slide: s } }));
    }
    function refresh() { $('#next').disabled = at === slides.length - 1 && !$('.step:not(.shown)', slides[at]); }
    function next() { var st = $('.step:not(.shown)', slides[at]); if (st) { st.classList.add('shown'); refresh(); return; } if (at < slides.length - 1) show(at + 1); }
    function prev() { var shown = $$('.step.shown', slides[at]); if (shown.length) { shown[shown.length - 1].classList.remove('shown'); refresh(); return; } if (at > 0) show(at - 1, true); }
    function notes(on) { notesOn = on == null ? !notesOn : on; $('#notes-box').classList.toggle('on', notesOn); $('#notes-btn').setAttribute('aria-pressed', String(notesOn)); }
    function fullscreen() { var d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(function () {}); }
    $('#next').onclick = next; $('#prev').onclick = prev; $('#notes-btn').onclick = function () { notes(); }; $('#fs-btn').onclick = fullscreen;
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target;
      if (t && t.closest && (t.closest('.wv') || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;   // boards and code boxes use these keys
      if (t && t.closest && t.closest('.code.pick') && (e.key === ' ' || e.key === 'Enter')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
      else if (e.key === 'Home') show(0); else if (e.key === 'End') show(slides.length - 1, true);
      else if (e.key === 'n' || e.key === 'N') notes(); else if (e.key === 'f' || e.key === 'F') fullscreen();
    });
    var fromHash = function () { var n = parseInt((location.hash || '').slice(1), 10); return n > 0 ? n - 1 : 0; };
    window.addEventListener('hashchange', function () { if (fromHash() !== at) show(fromHash()); });
    show(fromHash());
    return { show: show, next: next, prev: prev, get at() { return at; } };
  }

  root.WYZDeck = { version: '1.0', start: start, Plane: Plane, draggable: draggable, pyEditor: pyEditor, el: el, button: button, num: num, vec: vec, lenText: lenText, esc: esc, $: $, $$: $$ };
})(window);

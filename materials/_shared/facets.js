/* Wyzcon low-poly backdrop: paints a faceted surface behind an element, lit from the top left
   like the worlds. WYZFacets(el, { stops, cols, rows, seed, bump }). Same seed, same picture. */
window.WYZFacets = function (el, o) {
  o = o || {};
  var W = 1600, H = 900, C = o.cols || 12, R = o.rows || 7, BUMP = o.bump == null ? 70 : o.bump;
  var STOPS = o.stops || [[0, '#1e1b4b'], [0.45, '#312e81'], [1, '#7c3aed']];
  var s = (o.seed || 20261214) >>> 0;
  var rnd = function () { s += 0x6d2b79f5; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  var hex = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); };
  var ramp = function (t) {
    t = Math.max(0, Math.min(1, t));
    for (var i = 1; i < STOPS.length; i++) if (t <= STOPS[i][0]) { var a = hex(STOPS[i - 1][1]), b = hex(STOPS[i][1]), k = (t - STOPS[i - 1][0]) / (STOPS[i][0] - STOPS[i - 1][0]); return a.map(function (v, j) { return v + (b[j] - v) * k; }); }
    return hex(STOPS[STOPS.length - 1][1]);
  };
  var L = [-0.5, -0.62, 0.6], ll = Math.hypot(L[0], L[1], L[2]); L = L.map(function (v) { return v / ll; });
  var P = [];
  for (var j = 0; j <= R; j++) { var row = []; for (var i = 0; i <= C; i++) { var ex = i === 0 || i === C, ey = j === 0 || j === R; row.push([i * W / C + (ex ? 0 : (rnd() - 0.5) * W / C * 0.7), j * H / R + (ey ? 0 : (rnd() - 0.5) * H / R * 0.7), rnd() * BUMP]); } P.push(row); }
  var out = [];
  var tri = function (a, b, c) {
    var u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    var n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], nl = Math.hypot(n[0], n[1], n[2]) || 1;
    n = n.map(function (x) { return x / nl; }); if (n[2] < 0) n = n.map(function (x) { return -x; });
    var lit = 0.86 + 0.34 * (n[0] * L[0] + n[1] * L[1] + n[2] * L[2] - 0.6);
    var cx = (a[0] + b[0] + c[0]) / 3, cy = (a[1] + b[1] + c[1]) / 3;
    var col = ramp(cx / W * 0.62 + cy / H * 0.38).map(function (x) { return Math.max(0, Math.min(255, Math.round(x * lit))); });
    out.push('<polygon points="' + [a, b, c].map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" fill="rgb(' + col.join(',') + ')" stroke="rgb(' + col.join(',') + ')" stroke-width="1"/>');
  };
  for (j = 0; j < R; j++) for (i = 0; i < C; i++) {
    var p00 = P[j][i], p10 = P[j][i + 1], p01 = P[j + 1][i], p11 = P[j + 1][i + 1];
    if ((i + j) % 2) { tri(p00, p10, p11); tri(p00, p11, p01); } else { tri(p00, p10, p01); tri(p10, p11, p01); }
  }
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice">' + out.join('') + '</svg>';
  el.style.backgroundImage = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  el.style.backgroundSize = 'cover'; el.style.backgroundPosition = 'center';
};

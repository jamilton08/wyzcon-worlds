/*
 * WYZCON ALGEBRA  v1.0: the math behind equations in one letter, for the worlds and the slides.
 *
 * It reads what a student types ("3x - 5 = 10", "−3x+4=19", "x + -4 = 6", "4x − 9 − x = 6"),
 * solves it, tells whether two lines say the same thing, names the move between them, finds
 * the slip when a line is wrong, suggests the next move, and makes each student their own
 * equations from a seed. It does no drawing: the step writer (/toolbox/wyz-steps.js) and the
 * balance scale (/toolbox/wyz-balance.js) are the pieces students see.
 *
 * A piece, like Lego. A world or a slide deck loads it with
 *   <script src="/toolbox/wyz-algebra.js"></script>
 * and uses
 *   var e = WYZAlgebra.parse('3x - 5 = 10');   // { L: [3, -5], R: [0, 10], parts, text } or null
 *   WYZAlgebra.why('3(x + 1) = 9')              // why a line can't be read, in words
 *   WYZAlgebra.solve(e)        { kind: 'one', x: 5 } | { kind: 'none' } | { kind: 'all' }
 *   WYZAlgebra.same(e1, e2)    true when the two lines have the same solutions
 *   WYZAlgebra.solved(e)       the answer when the line is x = n or n = x, else null
 *   WYZAlgebra.move(e1, e2)    { equivalent, kind, text, slip }: kind is same, simplify, swap,
 *                              add, scale or several; slip is { kind, text } when e2 is wrong
 *   WYZAlgebra.hint(e)         the next move in words: 'Add 5 to both sides to clear the − 5.'
 *   WYZAlgebra.check(e, x)     putting x back in: '−3(−5) + 4 = 19, and the right side is 19.'
 *   WYZAlgebra.fitsScale(e, x) true when the line can be drawn on a balance scale
 *   WYZAlgebra.side([3, -5])   '3x − 5'      WYZAlgebra.num(-4) '−4'   (a real minus sign)
 *   WYZAlgebra.format(e)       '3x − 5 = 10', each side added up
 *   WYZAlgebra.pretty(e)       the line as the student wrote it, tidied: '4x − 9 − x = 6'
 * Equations for each student:
 *   var rnd = WYZAlgebra.rng('K7Q2M');         // the same seed always gives the same numbers
 *   WYZAlgebra.make('ax-minus', rnd, { a: 2 }) // { kind, text: '2x − 3 = 9', eq, x: 6 }
 *   WYZAlgebra.KINDS           every kind, with an example and what it practises
 *   WYZAlgebra.code()          a fresh 5-letter ticket code to seed with
 * Every number a student sees uses a real minus sign (−); typing - works the same.
 */
(function (root) {
  'use strict';
  var VERSION = '1.0';
  var EPS = 1e-9, MINUS = '\u2212';
  var near = function (p, q) { return Math.abs(p - q) < EPS; };
  var nearF = function (f, g) { return near(f[0], g[0]) && near(f[1], g[1]); };
  var zeroF = function (f) { return near(f[0], 0) && near(f[1], 0); };
  var subF = function (f, g) { return [f[0] - g[0], f[1] - g[1]]; };
  var negF = function (f) { return [-f[0], -f[1]]; };

  /* ---------------------------------------------------------------- numbers and sides */
  /** A number as a student reads it: −4, 2.5, or 10/3 for a fraction with a small bottom. */
  function num(n) {
    if (near(n, Math.round(n))) n = Math.round(n);
    if (Number.isInteger(n)) return (n < 0 ? MINUS : '') + Math.abs(n);
    for (var d = 2; d <= 12; d++) { var t = n * d; if (near(t, Math.round(t))) return (n < 0 ? MINUS : '') + Math.abs(Math.round(t)) + '/' + d; }
    return (n < 0 ? MINUS : '') + String(Math.abs(Math.round(n * 100) / 100));
  }
  /** 3 → '3x', 1 → 'x', −1 → '−x' */
  function term(a, letter) { letter = letter || 'x'; return near(a, 1) ? letter : near(a, -1) ? MINUS + letter : num(a) + letter; }
  /** [3, −5] → '3x − 5'; [0, −4] → '−4'; [0, 0] → '0' */
  function side(f, letter) {
    var a = f[0], b = f[1], s = '';
    if (!near(a, 0)) s = term(a, letter);
    if (!near(b, 0)) s += s ? (b < 0 ? ' ' + MINUS + ' ' : ' + ') + num(Math.abs(b)) : num(b);
    return s || '0';
  }
  function format(e, letter) { return side(e.L, letter) + ' = ' + side(e.R, letter); }
  /** A line the way the student wrote it, tidied: terms in their order, real minus signs. */
  function pretty(e, letter) {
    var one = function (ts) {
      return ts.map(function (t, i) {
        var neg = near(t.a, 0) ? t.b < 0 : t.a < 0, mag = near(t.a, 0) ? num(Math.abs(t.b)) : term(Math.abs(t.a), letter);
        return i === 0 ? (neg ? MINUS : '') + mag : (neg ? ' ' + MINUS + ' ' : ' + ') + mag;
      }).join('');
    };
    return one(e.parts.L) + ' = ' + one(e.parts.R);
  }

  /* ---------------------------------------------------------------- reading a line */
  function norm(text) { return String(text == null ? '' : text).toLowerCase().replace(/[\u2212\u2013\u2014]/g, '-').replace(/[\s*\u00b7\u00d7]/g, ''); }
  /** One side into its terms, in order: [{ a, b }], or null. */
  function terms(str, letter) {
    if (!str) return null;
    var re = new RegExp('([+-]*)(\\d+(?:\\.\\d+)?)?(' + letter + ')?', 'y'), out = [], i = 0;
    while (i < str.length) {
      re.lastIndex = i;
      var m = re.exec(str);
      if (!m || m[0] === '' || (!m[2] && !m[3])) return null;
      if (out.length && !m[1]) return null;   // two terms need a + or − between them
      var sign = (m[1].match(/-/g) || []).length % 2 ? -1 : 1;
      if (m[3]) out.push({ a: sign * (m[2] ? parseFloat(m[2]) : 1), b: 0 });
      else out.push({ a: 0, b: sign * parseFloat(m[2]) });
      i = re.lastIndex;
    }
    return out.length ? out : null;
  }
  var sum = function (ts) { return ts.reduce(function (f, t) { return [f[0] + t.a, f[1] + t.b]; }, [0, 0]); };
  function parse(text, letter) {
    letter = (letter || 'x').toLowerCase();
    var t = norm(text), sides = t.split('=');
    if (sides.length !== 2) return null;
    var l = terms(sides[0], letter), r = terms(sides[1], letter);
    if (!l || !r) return null;
    return { L: sum(l), R: sum(r), parts: { L: l, R: r }, text: String(text).trim() };
  }
  /** Why a line can't be read, in words a student can act on. */
  function why(text, letter) {
    letter = (letter || 'x').toLowerCase();
    var t = norm(text);
    if (!t) return 'Type the next line first.';
    var eqs = (t.match(/=/g) || []).length;
    if (eqs === 0) return 'A line needs an = sign, like 3' + letter + ' = 15.';
    if (eqs > 1) return 'One = sign per line. Write each step on its own line.';
    if (/[()]/.test(t)) return 'Write the terms out without parentheses.';
    if (/\//.test(t)) return 'No fractions in this chapter: every answer here is a whole number.';
    var other = t.replace(new RegExp(letter, 'g'), '').match(/[a-z]/);
    if (other) return 'Use ' + letter + ' for the unknown, not ' + other[0] + '.';
    var sides = t.split('=');
    if (!sides[0] || !sides[1]) return 'Both sides of the = need something on them.';
    return 'That line can’t be read. Write it like 3' + letter + ' − 5 = 10, with + or − between terms.';
  }

  /* ---------------------------------------------------------------- solving */
  function solve(e) {
    var A = e.L[0] - e.R[0], B = e.R[1] - e.L[1];
    if (near(A, 0)) return near(B, 0) ? { kind: 'all' } : { kind: 'none' };
    return { kind: 'one', x: B / A };
  }
  function same(e1, e2) {
    var a = solve(e1), b = solve(e2);
    return a.kind === b.kind && (a.kind !== 'one' || near(a.x, b.x));
  }
  /** x = n or n = x, with nothing else on either side: n. Otherwise null. */
  function solved(e) {
    var one = function (f) { return near(f[0], 1) && near(f[1], 0); }, num0 = function (f) { return near(f[0], 0); };
    if (one(e.L) && num0(e.R) && e.parts.L.length === 1 && e.parts.R.length === 1) return e.R[1];
    if (one(e.R) && num0(e.L) && e.parts.L.length === 1 && e.parts.R.length === 1) return e.L[1];
    return null;
  }

  /* ---------------------------------------------------------------- moves and slips */
  /** k when f2 = k·f1, else null (f1 must not be 0). */
  function ratio(f2, f1) {
    if (zeroF(f1)) return null;
    var i = near(f1[0], 0) ? 1 : 0, k = f2[i] / f1[i];
    return near(f2[1 - i], k * f1[1 - i]) ? k : null;
  }
  function addText(d, letter) {
    var a = d[0], b = d[1];
    if (near(a, 0)) return b > 0 ? 'add ' + num(b) + ' to both sides' : 'subtract ' + num(-b) + ' from both sides';
    if (near(b, 0)) return a > 0 ? 'add ' + term(a, letter) + ' to both sides' : 'subtract ' + term(-a, letter) + ' from both sides';
    return 'add ' + side(d, letter) + ' to both sides';
  }
  function scaleText(k) {
    var m = 1 / k;
    if (near(k, -1)) return 'multiply both sides by ' + MINUS + '1 (every sign flips)';
    if (Math.abs(m) > 1 && near(m, Math.round(m))) return 'divide both sides by ' + num(Math.round(m));
    return 'multiply both sides by ' + num(k);
  }
  var flat = function (s) { return norm(s).replace(/^\+/, ''); };
  /** Did a line put like terms together? (A side had two x terms or two numbers, and now none does.) */
  function combined(e1, e2) {
    var most = function (e, x) { return Math.max.apply(null, ['L', 'R'].map(function (k) { return e.parts[k].filter(function (t) { return x ? !near(t.a, 0) : !near(t.b, 0); }).length; })); };
    return (most(e1, true) > 1 && most(e2, true) <= 1) || (most(e1, false) > 1 && most(e2, false) <= 1);
  }
  /** What changed between two lines. See the header. */
  function move(e1, e2, letter) {
    var L1 = e1.L, R1 = e1.R, L2 = e2.L, R2 = e2.R, eq = same(e1, e2), k, both = combined(e1, e2);
    var res = function (kind, text) { return { equivalent: eq, kind: kind, text: both && kind !== 'simplify' && kind !== 'several' ? 'combined like terms and ' + text : text, slip: null }; };
    if (eq) {
      if (nearF(L2, L1) && nearF(R2, R1)) {
        if (flat(e1.text) === flat(e2.text)) return res('same', 'the same line again');
        var fewer = e2.parts.L.length + e2.parts.R.length < e1.parts.L.length + e1.parts.R.length;
        return res('simplify', fewer ? 'combined like terms' : 'rewrote the same line');
      }
      if (nearF(L2, R1) && nearF(R2, L1)) return res('swap', 'switched the two sides');
      var d = subF(L2, L1), dd = subF(R2, R1);
      if (nearF(d, dd)) return res('add', addText(d, letter));
      k = ratio(L2, L1);
      if (k !== null && ratio(R2, R1) !== null && near(k, ratio(R2, R1))) return res('scale', scaleText(k));
      if (zeroF(L1) && zeroF(L2) && (k = ratio(R2, R1)) !== null) return res('scale', scaleText(k));
      if (zeroF(R1) && zeroF(R2) && (k = ratio(L2, L1)) !== null) return res('scale', scaleText(k));
      var s1 = subF(L2, R1), s2 = subF(R2, L1);
      if (nearF(s1, s2) && !zeroF(s1)) return res('add', addText(s1, letter) + ' and switched the sides');
      k = ratio(L2, R1);
      if (k !== null && ratio(R2, L1) !== null && near(k, ratio(R2, L1)) && !near(k, 1)) return res('scale', scaleText(k) + ' and switched the sides');
      return res('several', 'did more than one move in one line');
    }
    var out = { equivalent: false, kind: 'wrong', text: '', slip: null };
    var slip = function (kind, text) { out.slip = { kind: kind, text: text }; return out; };
    if (nearF(L2, L1) && !nearF(R2, R1)) return slip('one-side', 'You changed the right side but not the left. Whatever you do to one side, do to the other.');
    if (nearF(R2, R1) && !nearF(L2, L1)) return slip('one-side', 'You changed the left side but not the right. Whatever you do to one side, do to the other.');
    var kL = ratio(L2, L1), kR = ratio(R2, R1);
    if (kL !== null && kR !== null && !near(kL, kR)) {
      var did = function (k3) { var m3 = 1 / k3; return Math.abs(m3) > 1 && near(m3, Math.round(m3)) ? 'divided it by ' + num(Math.round(m3)) : 'multiplied it by ' + num(k3); };
      if (near(kL, -kR)) return slip('divide-sign', 'On the left you ' + did(kL) + ', but on the right you ' + did(kR) + '. Use the same number on both sides, sign and all.');
      return slip('unequal-scale', 'On the left you ' + did(kL) + ', but on the right you ' + did(kR) + '. Both sides need the same number.');
    }
    var partial = function (Xa, Xb, Ya, Yb) {   // Y was divided right; X got only its x term divided
      var k2 = ratio(Yb, Ya);
      if (k2 === null || near(k2, 1) || near(Xa[0], 0)) return false;
      return near(Xb[0], Xa[0] * k2) && !near(Xb[1], Xa[1] * k2) && !near(Xa[1], 0);
    };
    if (partial(L1, L2, R1, R2)) return slip('partial', 'When you divide a side, divide every term on it, the number on its own too. Check the left side.');
    if (partial(R1, R2, L1, L2)) return slip('partial', 'When you divide a side, divide every term on it, the number on its own too. Check the right side.');
    var dL = subF(L2, L1), dR = subF(R2, R1);
    if (nearF(dL, negF(dR))) {
      var t = addText(dL, letter);
      return slip('sign', 'On the left you did “' + t.replace(' to both sides', '').replace(' from both sides', '') + '”, but on the right you did the opposite. Do the same move on both sides, and watch the sign.');
    }
    if (near(dL[0], 0) && near(dR[0], 0)) return slip('unequal-add', 'The left side changed by ' + num(dL[1]) + ' but the right side by ' + num(dR[1]) + '. Both sides have to change by the same amount. Check the arithmetic.');
    return slip('wrong', 'This line isn’t equal to the one before. Go one move at a time.');
  }

  /* ---------------------------------------------------------------- the next move */
  function hint(e, letter) {
    letter = letter || 'x';
    var P = e.parts, names = { L: 'left', R: 'right' }, k;
    for (k in names) {
      var xs = P[k].filter(function (t) { return !near(t.a, 0); }).length, cs = P[k].filter(function (t) { return !near(t.b, 0); }).length;
      if (xs > 1) return 'Combine like terms on the ' + names[k] + ' first: put its ' + letter + ' terms together into one, ' + term(e[k][0], letter) + '.';
      if (cs > 1) return 'Combine the numbers on the ' + names[k] + ' first: they make ' + num(e[k][1]) + '.';
    }
    if (solved(e) !== null) return letter + ' is alone. That’s the answer.';
    if (!near(e.L[0], 0) && !near(e.R[0], 0)) {
      var r = e.R[0];
      return 'Get the ' + letter + ' terms on one side: ' + (r > 0 ? 'subtract ' + term(r, letter) + ' from both sides.' : 'add ' + term(-r, letter) + ' to both sides.');
    }
    if (near(e.L[0], 0) && near(e.R[0], 0)) return 'There is no ' + letter + ' left. Is this line true or false?';
    var xs2 = near(e.L[0], 0) ? 'R' : 'L', f = e[xs2], b = f[1], a = f[0];
    if (!near(b, 0)) return b < 0 ? 'The ' + letter + ' side has a ' + MINUS + ' ' + num(-b) + '. Add ' + num(-b) + ' to both sides to clear it.' : 'The ' + letter + ' side has a + ' + num(b) + '. Subtract ' + num(b) + ' from both sides to clear it.';
    if (near(a, -1)) return 'You have ' + MINUS + letter + ', not ' + letter + '. Divide both sides by ' + MINUS + '1: every sign flips.';
    return 'Divide both sides by ' + num(a) + (a < 0 ? ', the minus sign too.' : '.');
  }

  /** Putting the answer back in, in words a student can follow. */
  function check(e, x, letter) {
    var sub = function (ts) {
      var s = '';
      ts.forEach(function (t, i) {
        var neg = near(t.a, 0) ? t.b < 0 : t.a < 0, mag = near(t.a, 0) ? num(Math.abs(t.b)) : (near(Math.abs(t.a), 1) ? '' : num(Math.abs(t.a))) + '(' + num(x) + ')';
        s += i === 0 ? (neg ? MINUS : '') + mag : (neg ? ' ' + MINUS + ' ' : ' + ') + mag;
      });
      return s;
    };
    var val = function (f) { return f[0] * x + f[1]; };
    var l = val(e.L), r = val(e.R), ok = near(l, r), show = function (ts, v) { return ts.length === 1 && near(ts[0].a, 0) ? num(v) : sub(ts) + ' = ' + num(v); };
    return { ok: ok, text: 'Left side: ' + show(e.parts.L, l) + '. Right side: ' + show(e.parts.R, r) + '. ' + (ok ? 'They match.' : 'They don’t match.') };
  }

  /** Can this line go on a balance scale? Sacks can't be negative, and here x must weigh something. */
  function fitsScale(e, x) {
    var whole = function (f) { return near(f[0], Math.round(f[0])) && near(f[1], Math.round(f[1])); };
    return e.L[0] >= 0 && e.R[0] >= 0 && whole(e.L) && whole(e.R) && e.L[0] + e.R[0] > 0 && e.L[0] <= 6 && e.R[0] <= 6
      && Math.abs(e.L[1]) <= 30 && Math.abs(e.R[1]) <= 30 && (x == null || x > 0);
  }

  /* ---------------------------------------------------------------- equations for each student */
  /** A seeded random number generator: the same seed always gives the same numbers. */
  function rng(seed) {
    var h = 1779033703 ^ String(seed).length;
    for (var i = 0; i < String(seed).length; i++) { h = Math.imul(h ^ String(seed).charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    var a = h >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  function code() {
    var out = '', buf = new Uint32Array(5);
    if (root.crypto && root.crypto.getRandomValues) root.crypto.getRandomValues(buf); else for (var i = 0; i < 5; i++) buf[i] = Math.floor(Math.random() * 4294967296);
    for (var j = 0; j < 5; j++) out += LETTERS[buf[j] % LETTERS.length];
    return out;
  }
  var pick = function (rnd, lo, hi, not) { for (var n = 0; n < 50; n++) { var v = lo + Math.floor(rnd() * (hi - lo + 1)); if (!not || not.indexOf(v) < 0) return v; } return lo; };
  var n = num;
  /* Each kind: what it practises, an example, and how to make one. make(rnd, o) returns [text, x]. */
  var KINDS = {
    'x-minus': { about: 'A balloon side: x − b = c, with x positive.', example: 'x − 4 = 6',
      make: function (r) { var x = pick(r, 6, 13), b = pick(r, 2, Math.min(7, x - 2)); return ['x − ' + b + ' = ' + (x - b), x]; } },
    'ax-minus': { about: 'Two steps with balloons: ax − b = c, with x positive. o.a sets a.', example: '2x − 3 = 9',
      make: function (r, o) { var a = o.a || pick(r, 2, 3), x, b, c; do { x = pick(r, 2, 7); b = pick(r, 1, 9); c = a * x - b; } while (c < 1 || c > 21 || b % a === 0); return [a + 'x − ' + b + ' = ' + c, x]; } },
    'ax-minus-neg': { about: 'Balloons on both pans: ax − b = −c, with x positive.', example: '3x − 11 = −2',
      make: function (r, o) { var a = o.a || pick(r, 2, 3), x, c, b; do { x = pick(r, 2, 4); c = pick(r, 1, 5); b = a * x + c; } while (b > 15); return [a + 'x − ' + b + ' = ' + n(-c), x]; } },
    'x-plus-neg': { about: 'A negative answer: x + b = c with c < b.', example: 'x + 9 = 4',
      make: function (r) { var x = pick(r, -9, -2), b = pick(r, -x + 1, -x + 9); return ['x + ' + b + ' = ' + (x + b), x]; } },
    'ax-plus-neg': { about: 'Two steps to a negative answer: ax + b = c.', example: '3x + 10 = 4',
      make: function (r) { var a, x, b, c; do { a = pick(r, 2, 4); x = pick(r, -6, -2); b = pick(r, 2, 14); c = a * x + b; } while (c === 0); return [a + 'x + ' + b + ' = ' + n(c), x]; } },
    'b-minus-x': { about: 'The number comes first, and x is subtracted: b − x = c.', example: '12 − x = 5',
      make: function (r) { var b, x, c; do { b = pick(r, 6, 15); x = pick(r, -4, 12, [0, 1, -1]); c = b - x; } while (c === 0 || x === b); return [b + ' − x = ' + n(c), x]; } },
    'neg-ax-plus': { about: 'A negative coefficient: −ax + b = c.', example: '−3x + 4 = 19',
      make: function (r) { var a, x, b, c; do { a = pick(r, 2, 5); x = pick(r, -6, 6, [0, 1, -1]); b = pick(r, 2, 12); c = -a * x + b; } while (c === 0 || Math.abs(c) > 30); return [MINUS + a + 'x + ' + b + ' = ' + n(c), x]; } },
    'x-on-right': { about: 'x on the right side: c = ax − b.', example: '11 = 2x − 5',
      make: function (r) { var a, x, b, c; do { a = pick(r, 2, 4); x = pick(r, 3, 9); b = pick(r, 1, 9); c = a * x - b; } while (c < 1 || b % a === 0); return [c + ' = ' + a + 'x − ' + b, x]; } },
    'neg-ax-minus': { about: 'Everything negative: −ax − b = c.', example: '−2x − 7 = 9',
      make: function (r) { var a, x, b, c; do { a = pick(r, 2, 5); x = pick(r, -8, 8, [0, 1, -1]); b = pick(r, 2, 9); c = -a * x - b; } while (c === 0 || Math.abs(c) > 30); return [MINUS + a + 'x − ' + b + ' = ' + n(c), x]; } },
    'combine': { about: 'Combine like terms first: px − b − qx = c.', example: '4x − 9 − x = 6',
      make: function (r) { var p, q, a, x, b, c; do { p = pick(r, 4, 6); q = pick(r, 1, 2); a = p - q; x = pick(r, -5, 7, [0, 1, -1]); b = pick(r, 3, 12); c = a * x - b; } while (c === 0 || a < 2); return [p + 'x − ' + b + ' − ' + (q === 1 ? '' : q) + 'x = ' + n(c), x]; } },
    'b-minus-ax-neg': { about: 'A negative coefficient and a negative right side: b − ax = −c.', example: '5 − 4x = −11',
      make: function (r) { var a, x, b, c; do { a = pick(r, 2, 5); x = pick(r, 2, 6); b = pick(r, 1, 9); c = b - a * x; } while (c >= 0); return [b + ' − ' + a + 'x = ' + n(c), x]; } },
    'c-eq-b-minus-ax': { about: 'x on the right, after a number: c = b − ax.', example: '−13 = 7 − 5x',
      make: function (r) { var a, x, b, c; do { a = pick(r, 2, 6); x = pick(r, 2, 6); b = pick(r, 3, 12); c = b - a * x; } while (c === 0); return [n(c) + ' = ' + b + ' − ' + a + 'x', x]; } },
    'neg-b-minus-ax': { about: 'Starts with a negative number: −b − ax = c.', example: '−6 − 2x = 10',
      make: function (r) { var a, x, b, c; do { a = pick(r, 2, 4); x = pick(r, -7, -2); b = pick(r, 2, 9); c = -b - a * x; } while (c === 0); return [MINUS + b + ' − ' + a + 'x = ' + n(c), x]; } },
    'neg-combine': { about: 'Combine like terms to a negative coefficient: −px + b + qx = c.', example: '−4x + 6 + x = −9',
      make: function (r) { var p, q, a, x, b, c; do { p = pick(r, 3, 5); q = pick(r, 1, 2); a = q - p; x = pick(r, -6, 6, [0, 1, -1]); b = pick(r, 2, 9); c = a * x + b; } while (c === 0 || a > -2); return [MINUS + p + 'x + ' + b + ' + ' + (q === 1 ? '' : q) + 'x = ' + n(c), x]; } },
  };
  function make(kind, rnd, opts) {
    var k = KINDS[kind];
    if (!k) throw new Error('WYZAlgebra.make: no kind "' + kind + '". Kinds: ' + Object.keys(KINDS).join(', '));
    var got = k.make(rnd, opts || {}), e = parse(got[0]);
    if (!e) throw new Error('WYZAlgebra.make(' + kind + ') made a line it cannot read: ' + got[0]);
    var s = solve(e);
    if (s.kind !== 'one' || !near(s.x, got[1])) throw new Error('WYZAlgebra.make(' + kind + ') made ' + got[0] + ', which is not x = ' + got[1]);
    return { kind: kind, text: got[0], eq: e, x: got[1] };
  }

  root.WYZAlgebra = {
    version: VERSION, parse: parse, why: why, solve: solve, same: same, solved: solved, move: move, hint: hint,
    check: check, fitsScale: fitsScale, side: side, term: term, num: num, format: format, pretty: pretty,
    rng: rng, code: code, make: make, KINDS: KINDS,
  };
})(typeof window !== 'undefined' ? window : globalThis);

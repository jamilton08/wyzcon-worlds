/*
 * WYZCON PY  v1.0: a small Python for the computers inside the worlds.
 *
 * It runs the part of Python a first course needs, in the browser, instantly and offline:
 *   numbers (int and float, so 7 / 2 is 3.5 and 7 // 2 is 3), strings, True, False, None,
 *   tuples, lists, indexing, + - * / // % **, comparisons (chained too), and, or, not,
 *   x if c else y, f-strings, if / elif / else, while, for, break, continue, pass,
 *   def and return, tuple unpacking (x, y = v), += and friends,
 *   print, range, len, abs, min, max, round, int, float, str, sum, list, tuple,
 *   import math (sqrt, hypot, atan2, sin, cos, tan, pi, degrees, radians, floor, ceil).
 * It behaves like Python where students meet it: (1, 2) + (3, 4) glues the tuples into
 * (1, 2, 3, 4), round() rounds halves to even, and errors are Python's errors with the line.
 * Not supported (each says so plainly): classes, dicts, list comprehensions, slices, lambdas.
 *
 * A piece, like Lego: worlds load it with
 *   <script src="/toolbox/wyz-py.js"></script>
 * and use
 *   var r = WYZPy.run(source, { globals: { position: WYZPy.tuple([0, 0]) }, maxSteps: 200000 });
 *   r.ok        true when the code ran to the end
 *   r.error     { kind: 'NameError', message: "name 'x' is not defined", line: 3 } when it didn't
 *   r.output    everything print() wrote, as one string
 *   r.env       the variables afterward: r.get('velocity'), r.call('update', [a, b])
 *   WYZPy.toJS(value)     tuples and lists become arrays, floats become numbers
 *   WYZPy.fromJS(value)   arrays become tuples, numbers stay numbers (ints when whole)
 *   WYZPy.repr(value)     how Python would print it
 * A loop that never ends stops after maxSteps with a RuntimeError instead of freezing the page.
 */
(function (root) {
  'use strict';
  var VERSION = '1.0';

  /* ---------------------------------------------------------------- values */
  function Float(v) { this.v = v; }
  function Tuple(items) { this.items = items; }
  function Func(name, params, defaults, body, closure) { this.name = name; this.params = params; this.defaults = defaults; this.body = body; this.closure = closure; }
  function Builtin(name, fn) { this.name = name; this.fn = fn; }
  function Module(name, attrs) { this.name = name; this.attrs = attrs; }
  var NONE = null;

  function PyError(kind, message, line) { this.kind = kind; this.message = message; this.line = line; }
  function err(kind, message) { throw new PyError(kind, message, null); }

  var num = function (x) { return typeof x === 'number' ? x : x instanceof Float ? x.v : typeof x === 'boolean' ? (x ? 1 : 0) : NaN; };
  var isNum = function (x) { return typeof x === 'number' || x instanceof Float || typeof x === 'boolean'; };
  var isFloat = function (x) { return x instanceof Float; };
  var mkNum = function (v, float) { return float ? new Float(v) : v; };

  function typeName(x) {
    if (x === null || x === undefined) return 'NoneType';
    if (typeof x === 'boolean') return 'bool';
    if (typeof x === 'number') return 'int';
    if (x instanceof Float) return 'float';
    if (typeof x === 'string') return 'str';
    if (x instanceof Tuple) return 'tuple';
    if (Array.isArray(x)) return 'list';
    if (x instanceof Func || x instanceof Builtin) return 'function';
    if (x instanceof Module) return 'module';
    return 'object';
  }
  function fmtFloat(v) {
    if (v !== v) return 'nan';
    if (v === Infinity) return 'inf';
    if (v === -Infinity) return '-inf';
    if (Object.is(v, -0)) return '-0.0';
    if (Number.isInteger(v) && Math.abs(v) < 1e16) return v.toFixed(1);
    var s = String(v);
    return s.replace(/e([+-])(\d)$/, 'e$10$2');
  }
  function repr(x) {
    if (x === null || x === undefined) return 'None';
    if (x === true) return 'True';
    if (x === false) return 'False';
    if (typeof x === 'number') return String(x);
    if (x instanceof Float) return fmtFloat(x.v);
    if (typeof x === 'string') return "'" + x.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'";
    if (x instanceof Tuple) return '(' + x.items.map(repr).join(', ') + (x.items.length === 1 ? ',' : '') + ')';
    if (Array.isArray(x)) return '[' + x.map(repr).join(', ') + ']';
    if (x instanceof Func || x instanceof Builtin) return '<function ' + x.name + '>';
    if (x instanceof Module) return "<module '" + x.name + "'>";
    return String(x);
  }
  var str = function (x) { return typeof x === 'string' ? x : repr(x); };
  function truthy(x) {
    if (x === null || x === undefined || x === false) return false;
    if (typeof x === 'number') return x !== 0;
    if (x instanceof Float) return x.v !== 0;
    if (typeof x === 'string') return x.length > 0;
    if (x instanceof Tuple) return x.items.length > 0;
    if (Array.isArray(x)) return x.length > 0;
    return true;
  }
  function seqItems(x, what) {
    if (x instanceof Tuple) return x.items;
    if (Array.isArray(x)) return x;
    if (typeof x === 'string') return x.split('');
    err('TypeError', "'" + typeName(x) + "' object is not iterable" + (what ? ' (' + what + ')' : ''));
  }
  function eq(a, b) {
    if (isNum(a) && isNum(b)) return num(a) === num(b);
    if (a instanceof Tuple && b instanceof Tuple) return a.items.length === b.items.length && a.items.every(function (v, i) { return eq(v, b.items[i]); });
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every(function (v, i) { return eq(v, b[i]); });
    return a === b;
  }
  function cmp(a, b, op) {
    if (isNum(a) && isNum(b)) { a = num(a); b = num(b); }
    else if (!(typeof a === 'string' && typeof b === 'string')) {
      if ((a instanceof Tuple && b instanceof Tuple) || (Array.isArray(a) && Array.isArray(b))) {
        var A = seqItems(a), B = seqItems(b);
        for (var i = 0; i < Math.min(A.length, B.length); i++) if (!eq(A[i], B[i])) return cmp(A[i], B[i], op);
        a = A.length; b = B.length;
      } else err('TypeError', "'" + op + "' not supported between instances of '" + typeName(a) + "' and '" + typeName(b) + "'");
    }
    return op === '<' ? a < b : op === '>' ? a > b : op === '<=' ? a <= b : a >= b;
  }
  function binop(op, a, b) {
    var na = isNum(a), nb = isNum(b), fl = isFloat(a) || isFloat(b);
    switch (op) {
      case '+':
        if (na && nb) return mkNum(num(a) + num(b), fl);
        if (typeof a === 'string' && typeof b === 'string') return a + b;
        if (a instanceof Tuple && b instanceof Tuple) return new Tuple(a.items.concat(b.items));
        if (Array.isArray(a) && Array.isArray(b)) return a.concat(b);
        if (a instanceof Tuple || Array.isArray(a) || typeof a === 'string') err('TypeError', 'can only concatenate ' + typeName(a) + ' (not "' + typeName(b) + '") to ' + typeName(a));
        break;
      case '-': if (na && nb) return mkNum(num(a) - num(b), fl); break;
      case '*':
        if (na && nb) return mkNum(num(a) * num(b), fl);
        if ((typeof a === 'number' || typeof a === 'boolean') && !nb) { var t = a; a = b; b = t; na = isNum(a); nb = true; }
        if (typeof b === 'number' || typeof b === 'boolean') {
          var n = Math.max(0, num(b));
          if (typeof a === 'string') return a.repeat(n);
          if (a instanceof Tuple) { var out = []; for (var i = 0; i < n; i++) out = out.concat(a.items); return new Tuple(out); }
          if (Array.isArray(a)) { var o2 = []; for (var j = 0; j < n; j++) o2 = o2.concat(a); return o2; }
        }
        if ((a instanceof Tuple || Array.isArray(a)) && b instanceof Float) err('TypeError', "can't multiply sequence by non-int of type 'float'");
        break;
      case '/': if (na && nb) { if (num(b) === 0) err('ZeroDivisionError', 'division by zero'); return new Float(num(a) / num(b)); } break;
      case '//': if (na && nb) { if (num(b) === 0) err('ZeroDivisionError', 'integer division or modulo by zero'); return mkNum(Math.floor(num(a) / num(b)), fl); } break;
      case '%':
        if (na && nb) { if (num(b) === 0) err('ZeroDivisionError', 'integer division or modulo by zero'); var m = num(a) % num(b); if (m !== 0 && (m < 0) !== (num(b) < 0)) m += num(b); return mkNum(m, fl); }
        break;
      case '**':
        if (na && nb) { var r = Math.pow(num(a), num(b)); return mkNum(r, fl || num(b) < 0); }
        break;
    }
    err('TypeError', "unsupported operand type(s) for " + op + ": '" + typeName(a) + "' and '" + typeName(b) + "'");
  }

  /* ---------------------------------------------------------------- tokens */
  var KEYWORDS = ['and', 'or', 'not', 'if', 'elif', 'else', 'while', 'for', 'in', 'def', 'return', 'break', 'continue', 'pass', 'True', 'False', 'None', 'import', 'from', 'as', 'is',
    'class', 'lambda', 'try', 'except', 'finally', 'with', 'global', 'nonlocal', 'yield', 'del', 'assert', 'raise'];
  var OPS = ['**=', '//=', '**', '//', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '->', '+', '-', '*', '/', '%', '<', '>', '=', '(', ')', '[', ']', '{', '}', ',', ':', '.', ';'];

  function tokenize(src) {
    var toks = [], lines = src.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n');
    var indents = [0], depth = 0;
    for (var ln = 0; ln < lines.length; ln++) {
      var line = lines[ln], i = 0, lineNo = ln + 1;
      if (depth === 0) {
        var m = line.match(/^ */)[0].length;
        var rest = line.slice(m);
        if (rest === '' || rest[0] === '#') continue;
        if (m > indents[indents.length - 1]) { indents.push(m); toks.push({ t: 'INDENT', line: lineNo }); }
        while (m < indents[indents.length - 1]) { indents.pop(); toks.push({ t: 'DEDENT', line: lineNo }); }
        if (m !== indents[indents.length - 1]) throw new PyError('IndentationError', 'unindent does not match any outer indentation level', lineNo);
        i = m;
      }
      while (i < line.length) {
        var c = line[i];
        if (c === ' ') { i++; continue; }
        if (c === '#') break;
        if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(line[i + 1] || ''))) {
          var nm = line.slice(i).match(/^(\d+\.\d*|\.\d+|\d+)([eE][+-]?\d+)?/)[0];
          var isF = /[.eE]/.test(nm);
          toks.push({ t: 'NUM', v: isF ? new Float(parseFloat(nm)) : parseInt(nm, 10), line: lineNo });
          i += nm.length; continue;
        }
        var fpre = /^[fF](?=['"])/.test(line.slice(i)) ? 1 : 0;
        if (c === '"' || c === "'" || fpre) {
          var q = line[i + fpre], j = i + fpre + 1, s = '';
          while (j < line.length && line[j] !== q) {
            if (line[j] === '\\' && j + 1 < line.length) { var e = line[j + 1]; s += e === 'n' ? '\n' : e === 't' ? '\t' : e; j += 2; }
            else s += line[j++];
          }
          if (j >= line.length) throw new PyError('SyntaxError', 'unterminated string', lineNo);
          toks.push({ t: fpre ? 'FSTR' : 'STR', v: s, line: lineNo }); i = j + 1; continue;
        }
        if (/[A-Za-z_]/.test(c)) {
          var w = line.slice(i).match(/^[A-Za-z_]\w*/)[0];
          toks.push({ t: KEYWORDS.indexOf(w) >= 0 ? 'KW' : 'NAME', v: w, line: lineNo }); i += w.length; continue;
        }
        var op = null;
        for (var k = 0; k < OPS.length; k++) if (line.substr(i, OPS[k].length) === OPS[k]) { op = OPS[k]; break; }
        if (!op) throw new PyError('SyntaxError', "invalid character '" + c + "'", lineNo);
        if (op === '(' || op === '[' || op === '{') depth++;
        if (op === ')' || op === ']' || op === '}') depth = Math.max(0, depth - 1);
        toks.push({ t: 'OP', v: op, line: lineNo }); i += op.length;
      }
      if (depth === 0 && toks.length && toks[toks.length - 1].t !== 'NEWLINE') toks.push({ t: 'NEWLINE', line: lineNo });
    }
    if (depth > 0) throw new PyError('SyntaxError', "'(' was never closed", lines.length);
    while (indents.length > 1) { indents.pop(); toks.push({ t: 'DEDENT', line: lines.length }); }
    toks.push({ t: 'EOF', line: lines.length });
    return toks;
  }

  /* ---------------------------------------------------------------- parser */
  function parse(src) {
    var toks = tokenize(src), p = 0;
    var peek = function () { return toks[p]; };
    var next = function () { return toks[p++]; };
    var is = function (t, v) { var k = toks[p]; return k.t === t && (v === undefined || k.v === v); };
    var isOp = function (v) { return is('OP', v); };
    var isKw = function (v) { return is('KW', v); };
    function fail(msg, tok) { throw new PyError('SyntaxError', msg, (tok || peek()).line); }
    function expect(t, v, msg) { if (!is(t, v)) fail(msg || ('expected ' + (v || t))); return next(); }

    var NOT_HERE = { 'class': 'classes', 'lambda': 'lambda', 'try': 'try/except', 'except': 'try/except', 'finally': 'try/except', 'with': 'with', 'global': 'global', 'nonlocal': 'nonlocal', 'yield': 'yield', 'del': 'del', 'assert': 'assert', 'raise': 'raise' };

    function block() {
      expect('OP', ':', "expected ':'");
      if (!is('NEWLINE')) { var simple = [statement()]; return simple; }
      next();
      if (!is('INDENT')) fail('expected an indented block', peek());
      next();
      var body = [];
      while (!is('DEDENT') && !is('EOF')) body.push(statement());
      if (is('DEDENT')) next();
      return body;
    }
    function statement() {
      var tok = peek(), line = tok.line, s;
      if (tok.t === 'INDENT') throw new PyError('IndentationError', 'unexpected indent', line);
      if (tok.t === 'KW' && NOT_HERE[tok.v]) throw new PyError('SyntaxError', NOT_HERE[tok.v] + " isn't supported in this Python", line);
      if (isKw('if')) {
        next(); var branches = [{ test: expr(), body: block() }], orelse = null;
        while (isKw('elif')) { next(); branches.push({ test: expr(), body: block() }); }
        if (isKw('else')) { next(); orelse = block(); }
        return { k: 'if', branches: branches, orelse: orelse, line: line };
      }
      if (isKw('while')) { next(); var wt = expr(); return { k: 'while', test: wt, body: block(), line: line }; }
      if (isKw('for')) {
        next(); var target = targetList(); expect('KW', 'in', "expected 'in'");
        var it = exprList(); return { k: 'for', target: target, iter: it, body: block(), line: line };
      }
      if (isKw('def')) {
        next(); var name = expect('NAME', undefined, 'expected a function name').v;
        expect('OP', '(', "expected '('"); var params = [], defaults = [];
        while (!isOp(')')) {
          params.push(expect('NAME', undefined, 'expected a parameter name').v);
          if (isOp('=')) { next(); defaults.push(expr()); } else if (defaults.length) fail('a parameter without a default follows one with a default');
          if (isOp(',')) next(); else break;
        }
        expect('OP', ')', "expected ')'");
        if (isOp('->')) { next(); expr(); }
        return { k: 'def', name: name, params: params, defaults: defaults, body: block(), line: line };
      }
      if (isKw('return')) { next(); s = { k: 'return', value: is('NEWLINE') || is('EOF') || isOp(';') ? null : exprList(), line: line }; }
      else if (isKw('break')) { next(); s = { k: 'break', line: line }; }
      else if (isKw('continue')) { next(); s = { k: 'continue', line: line }; }
      else if (isKw('pass')) { next(); s = { k: 'pass', line: line }; }
      else if (isKw('import')) {
        next(); var mod = expect('NAME', undefined, 'expected a module name').v, as = mod;
        if (isKw('as')) { next(); as = expect('NAME').v; }
        s = { k: 'import', mod: mod, as: as, line: line };
      } else if (isKw('from')) {
        next(); var fm = expect('NAME', undefined, 'expected a module name').v; expect('KW', 'import', "expected 'import'");
        var names = [];
        if (isOp('*')) { next(); names = ['*']; }
        else { do { if (isOp(',')) next(); names.push(expect('NAME').v); } while (isOp(',')); }
        s = { k: 'from', mod: fm, names: names, line: line };
      } else {
        var left = exprList();
        if (isOp('=')) {
          var targets = [left];
          while (isOp('=')) { next(); targets.push(exprList()); }
          var value = targets.pop();
          targets.forEach(checkTarget);
          s = { k: 'assign', targets: targets, value: value, line: line };
        } else if (['+=', '-=', '*=', '/=', '//=', '%=', '**='].indexOf(peek().v) >= 0 && is('OP')) {
          var aop = next().v.slice(0, -1); checkTarget(left);
          if (left.k === 'tuple') fail("'tuple' is an illegal expression for augmented assignment");
          s = { k: 'aug', target: left, op: aop, value: exprList(), line: line };
        } else s = { k: 'expr', value: left, line: line };
      }
      if (isOp(';')) next();
      if (!is('NEWLINE') && !is('EOF') && !is('DEDENT')) fail('invalid syntax');
      if (is('NEWLINE')) next();
      return s;
    }
    function checkTarget(t) {
      if (t.k === 'name' || t.k === 'index') return;
      if (t.k === 'tuple' || t.k === 'list') { t.items.forEach(checkTarget); return; }
      throw new PyError('SyntaxError', 'cannot assign to ' + (t.k === 'call' ? 'function call' : t.k === 'num' || t.k === 'str' ? 'literal' : 'expression'), t.line);
    }
    function targetList() {
      var line = peek().line, items = [primary()];
      if (!isOp(',')) return items[0];
      while (isOp(',')) { next(); if (isKw('in')) break; items.push(primary()); }
      return { k: 'tuple', items: items, line: line };
    }
    function exprList() {
      var line = peek().line, first = expr();
      if (!isOp(',')) return first;
      var items = [first];
      while (isOp(',')) { next(); if (is('NEWLINE') || is('EOF') || isOp('=') || isOp(')')) break; items.push(expr()); }
      return { k: 'tuple', items: items, line: line };
    }
    function expr() {
      var line = peek().line, body = orExpr();
      if (isKw('if')) { next(); var test = orExpr(); expect('KW', 'else', "expected 'else'"); var orelse = expr(); return { k: 'ifexp', test: test, body: body, orelse: orelse, line: line }; }
      return body;
    }
    function orExpr() { var l = andExpr(); while (isKw('or')) { var line = next().line; l = { k: 'or', a: l, b: andExpr(), line: line }; } return l; }
    function andExpr() { var l = notExpr(); while (isKw('and')) { var line = next().line; l = { k: 'and', a: l, b: notExpr(), line: line }; } return l; }
    function notExpr() { if (isKw('not')) { var line = next().line; return { k: 'not', a: notExpr(), line: line }; } return comparison(); }
    function comparison() {
      var line = peek().line, first = arith(), ops = [], rest = [];
      for (;;) {
        var op = null;
        if (is('OP') && ['==', '!=', '<', '>', '<=', '>='].indexOf(peek().v) >= 0) op = next().v;
        else if (isKw('in')) { next(); op = 'in'; }
        else if (isKw('not') && toks[p + 1].t === 'KW' && toks[p + 1].v === 'in') { next(); next(); op = 'not in'; }
        else if (isKw('is')) { next(); op = 'is'; if (isKw('not')) { next(); op = 'is not'; } }
        if (!op) break;
        ops.push(op); rest.push(arith());
      }
      return ops.length ? { k: 'cmp', first: first, ops: ops, rest: rest, line: line } : first;
    }
    function arith() {
      var l = term();
      while (isOp('+') || isOp('-')) { var t = next(); l = { k: 'bin', op: t.v, a: l, b: term(), line: t.line }; }
      return l;
    }
    function term() {
      var l = unary();
      while (isOp('*') || isOp('/') || isOp('//') || isOp('%')) { var t = next(); l = { k: 'bin', op: t.v, a: l, b: unary(), line: t.line }; }
      return l;
    }
    function unary() {
      if (isOp('-') || isOp('+')) { var t = next(); return { k: 'neg', op: t.v, a: unary(), line: t.line }; }
      return power();
    }
    function power() {
      var b = primary();
      if (isOp('**')) { var t = next(); return { k: 'bin', op: '**', a: b, b: unary(), line: t.line }; }
      return b;
    }
    function primary() {
      var e = atom();
      for (;;) {
        if (isOp('(')) {
          var line = next().line, args = [], kwargs = [];
          while (!isOp(')')) {
            if (is('NAME') && toks[p + 1].t === 'OP' && toks[p + 1].v === '=') { var kn = next().v; next(); kwargs.push({ name: kn, value: expr() }); }
            else { if (kwargs.length) fail('positional argument follows keyword argument'); args.push(expr()); }
            if (is('KW', 'for')) fail("list comprehensions and generators aren't supported in this Python");
            if (isOp(',')) next(); else break;
          }
          expect('OP', ')', "expected ')'");
          e = { k: 'call', fn: e, args: args, kwargs: kwargs, line: line };
        } else if (isOp('[')) {
          var l2 = next().line;
          if (isOp(':')) fail("slices aren't supported in this Python");
          var idx = exprList();
          if (isOp(':')) fail("slices aren't supported in this Python");
          expect('OP', ']', "expected ']'");
          e = { k: 'index', obj: e, index: idx, line: l2 };
        } else if (isOp('.')) {
          var l3 = next().line; e = { k: 'attr', obj: e, name: expect('NAME', undefined, 'expected a name after .').v, line: l3 };
        } else break;
      }
      return e;
    }
    function atom() {
      var t = peek();
      if (t.t === 'NUM') { next(); return { k: 'num', v: t.v, line: t.line }; }
      if (t.t === 'STR') { next(); var s = t.v; while (is('STR')) s += next().v; return { k: 'str', v: s, line: t.line }; }
      if (t.t === 'FSTR') { next(); return fstring(t); }
      if (t.t === 'NAME') { next(); return { k: 'name', id: t.v, line: t.line }; }
      if (t.t === 'KW' && t.v === 'True') { next(); return { k: 'const', v: true, line: t.line }; }
      if (t.t === 'KW' && t.v === 'False') { next(); return { k: 'const', v: false, line: t.line }; }
      if (t.t === 'KW' && t.v === 'None') { next(); return { k: 'const', v: null, line: t.line }; }
      if (t.t === 'KW' && NOT_HERE[t.v]) throw new PyError('SyntaxError', NOT_HERE[t.v] + " isn't supported in this Python", t.line);
      if (isOp('(')) {
        next();
        if (isOp(')')) { next(); return { k: 'tuple', items: [], line: t.line }; }
        var first = expr();
        if (is('KW', 'for')) fail("generators aren't supported in this Python");
        if (isOp(')')) { next(); return first; }
        var items = [first];
        while (isOp(',')) { next(); if (isOp(')')) break; items.push(expr()); }
        expect('OP', ')', "expected ')'");
        return { k: 'tuple', items: items, line: t.line };
      }
      if (isOp('[')) {
        next(); var li = [];
        while (!isOp(']')) { li.push(expr()); if (is('KW', 'for')) fail("list comprehensions aren't supported in this Python"); if (isOp(',')) next(); else break; }
        expect('OP', ']', "expected ']'");
        return { k: 'list', items: li, line: t.line };
      }
      if (isOp('{')) fail("dictionaries and sets aren't supported in this Python");
      if (t.t === 'NEWLINE' || t.t === 'EOF') fail('invalid syntax: something is missing at the end of the line', t);
      fail('invalid syntax', t);
    }
    function fstring(t) {
      var parts = [], s = t.v, i = 0, buf = '';
      while (i < s.length) {
        if (s[i] === '{' && s[i + 1] === '{') { buf += '{'; i += 2; continue; }
        if (s[i] === '}' && s[i + 1] === '}') { buf += '}'; i += 2; continue; }
        if (s[i] === '{') {
          var j = s.indexOf('}', i); if (j < 0) throw new PyError('SyntaxError', "f-string: expecting '}'", t.line);
          if (buf) { parts.push({ k: 'str', v: buf }); buf = ''; }
          var inner = s.slice(i + 1, j), spec = '';
          var colon = inner.lastIndexOf(':'); if (colon > 0 && !/[\])]/.test(inner.slice(colon))) { spec = inner.slice(colon + 1); inner = inner.slice(0, colon); }
          var sub = parse(inner);
          if (sub.length !== 1 || sub[0].k !== 'expr') throw new PyError('SyntaxError', 'f-string: invalid expression', t.line);
          parts.push({ k: 'fmt', e: sub[0].value, spec: spec });
          i = j + 1; continue;
        }
        buf += s[i++];
      }
      if (buf) parts.push({ k: 'str', v: buf });
      return { k: 'fstr', parts: parts, line: t.line };
    }

    var prog = [];
    while (!is('EOF')) { if (is('NEWLINE')) { next(); continue; } if (is('DEDENT')) { next(); continue; } prog.push(statement()); }
    return prog;
  }

  /* ---------------------------------------------------------------- builtins */
  function argc(name, args, lo, hi) {
    if (args.length < lo || args.length > hi) err('TypeError', name + '() takes ' + (lo === hi ? lo : lo + ' to ' + hi) + ' argument' + (hi === 1 ? '' : 's') + ' (' + args.length + ' given)');
  }
  function needNum(name, x) { if (!isNum(x)) err('TypeError', name + "() needs a number, not '" + typeName(x) + "'"); return num(x); }
  function roundHalfEven(x) { var r = Math.round(x); if (Math.abs(x % 1) === 0.5 && r % 2 !== 0) r -= 1; return r; }
  function mathFn(name, f) { return new Builtin(name, function (args) { argc(name, args, 1, 1); return new Float(f(needNum(name, args[0]))); }); }
  var MATH = new Module('math', {
    pi: new Float(Math.PI), e: new Float(Math.E), tau: new Float(2 * Math.PI), inf: new Float(Infinity),
    sqrt: new Builtin('sqrt', function (args) { argc('sqrt', args, 1, 1); var v = needNum('sqrt', args[0]); if (v < 0) err('ValueError', 'math domain error'); return new Float(Math.sqrt(v)); }),
    hypot: new Builtin('hypot', function (args) { return new Float(Math.hypot.apply(null, args.map(function (a) { return needNum('hypot', a); }))); }),
    atan2: new Builtin('atan2', function (args) { argc('atan2', args, 2, 2); return new Float(Math.atan2(needNum('atan2', args[0]), needNum('atan2', args[1]))); }),
    sin: mathFn('sin', Math.sin), cos: mathFn('cos', Math.cos), tan: mathFn('tan', Math.tan),
    asin: mathFn('asin', Math.asin), acos: mathFn('acos', Math.acos), atan: mathFn('atan', Math.atan),
    degrees: mathFn('degrees', function (r) { return (r * 180) / Math.PI; }), radians: mathFn('radians', function (d) { return (d * Math.PI) / 180; }),
    floor: new Builtin('floor', function (args) { argc('floor', args, 1, 1); return Math.floor(needNum('floor', args[0])); }),
    ceil: new Builtin('ceil', function (args) { argc('ceil', args, 1, 1); return Math.ceil(needNum('ceil', args[0])); }),
    isclose: new Builtin('isclose', function (args) { argc('isclose', args, 2, 2); var a = needNum('isclose', args[0]), b = needNum('isclose', args[1]); return Math.abs(a - b) <= Math.max(1e-9 * Math.max(Math.abs(a), Math.abs(b)), 0); }),
  });
  var MODULES = { math: MATH };

  function makeBuiltins(out) {
    var B = {};
    var def = function (name, fn) { B[name] = new Builtin(name, fn); };
    def('print', function (args, kw) {
      var sep = kw.sep != null ? str(kw.sep) : ' ', end = kw.end != null ? str(kw.end) : '\n';
      out.push(args.map(str).join(sep) + end);
      return NONE;
    });
    def('range', function (args) {
      argc('range', args, 1, 3);
      args.forEach(function (a) { if (typeof a !== 'number' && typeof a !== 'boolean') err('TypeError', "'" + typeName(a) + "' object cannot be interpreted as an integer"); });
      var a = args.length === 1 ? 0 : num(args[0]), b = args.length === 1 ? num(args[0]) : num(args[1]), s = args.length === 3 ? num(args[2]) : 1;
      if (s === 0) err('ValueError', 'range() arg 3 must not be zero');
      var r = [];
      for (var i = a; s > 0 ? i < b : i > b; i += s) { r.push(i); if (r.length > 1000000) err('RuntimeError', 'range is too long'); }
      return new Tuple(r);
    });
    def('len', function (args) { argc('len', args, 1, 1); var x = args[0]; if (typeof x === 'string') return x.length; if (x instanceof Tuple) return x.items.length; if (Array.isArray(x)) return x.length; err('TypeError', "object of type '" + typeName(x) + "' has no len()"); });
    def('abs', function (args) { argc('abs', args, 1, 1); var x = args[0]; return mkNum(Math.abs(needNum('abs', x)), isFloat(x)); });
    var pick = function (name, better) {
      return function (args) {
        var list = args.length === 1 ? seqItems(args[0]) : args;
        if (!list.length) err('ValueError', name + '() arg is an empty sequence');
        return list.reduce(function (m, x) { return cmp(x, m, better) ? x : m; });
      };
    };
    def('min', pick('min', '<')); def('max', pick('max', '>'));
    def('round', function (args) {
      argc('round', args, 1, 2); var v = needNum('round', args[0]);
      if (args.length === 1 || args[1] === null) return roundHalfEven(v);
      var d = num(args[1]), f = Math.pow(10, d);
      return new Float(roundHalfEven(v * f) / f);
    });
    def('int', function (args) {
      argc('int', args, 0, 1); if (!args.length) return 0; var x = args[0];
      if (typeof x === 'string') { if (!/^\s*[+-]?\d+\s*$/.test(x)) err('ValueError', "invalid literal for int() with base 10: " + repr(x)); return parseInt(x, 10); }
      return Math.trunc(needNum('int', x));
    });
    def('float', function (args) {
      argc('float', args, 0, 1); if (!args.length) return new Float(0); var x = args[0];
      if (typeof x === 'string') { var f = parseFloat(x); if (isNaN(f) || !/^\s*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?\s*$/.test(x)) err('ValueError', 'could not convert string to float: ' + repr(x)); return new Float(f); }
      return new Float(needNum('float', x));
    });
    def('str', function (args) { argc('str', args, 0, 1); return args.length ? str(args[0]) : ''; });
    def('sum', function (args) {
      argc('sum', args, 1, 2); var total = args.length > 1 ? args[1] : 0;
      seqItems(args[0], 'sum').forEach(function (x) { total = binop('+', total, x); });
      return total;
    });
    def('list', function (args) { argc('list', args, 0, 1); return args.length ? seqItems(args[0]).slice() : []; });
    def('tuple', function (args) { argc('tuple', args, 0, 1); return new Tuple(args.length ? seqItems(args[0]).slice() : []); });
    def('bool', function (args) { argc('bool', args, 0, 1); return args.length ? truthy(args[0]) : false; });
    def('type', function (args) { argc('type', args, 1, 1); return "<class '" + typeName(args[0]) + "'>"; });
    return B;
  }

  /* ---------------------------------------------------------------- the interpreter */
  function BreakSignal() {} function ContinueSignal() {} function ReturnSignal(v) { this.v = v; }

  function Machine(opts) {
    this.out = [];
    this.maxSteps = opts.maxSteps || 200000;
    this.steps = 0;
    this.builtins = makeBuiltins(this.out);
    this.globals = Object.create(null);
    this.depth = 0;
  }
  Machine.prototype.tick = function () { if (++this.steps > this.maxSteps) err('RuntimeError', 'your code ran too long. Is there a loop with no way to stop?'); };
  Machine.prototype.lookup = function (name, scope) {
    if (scope && name in scope) return scope[name];
    if (name in this.globals) return this.globals[name];
    if (name in this.builtins) return this.builtins[name];
    err('NameError', "name '" + name + "' is not defined");
  };
  Machine.prototype.assign = function (t, v, scope) {
    var self = this;
    if (t.k === 'name') { (scope || this.globals)[t.id] = v; return; }
    if (t.k === 'index') {
      var obj = this.eval(t.obj, scope), i = this.eval(t.index, scope);
      if (obj instanceof Tuple) err('TypeError', "'tuple' object does not support item assignment. Tuples can't change: build a new one, like (x, y)");
      if (!Array.isArray(obj)) err('TypeError', "'" + typeName(obj) + "' object does not support item assignment");
      obj[this.idx(obj, i)] = v; return;
    }
    if (t.k === 'tuple' || t.k === 'list') {
      var items = seqItems(v, 'unpacking');
      if (items.length !== t.items.length) err('ValueError', items.length > t.items.length ? 'too many values to unpack (expected ' + t.items.length + ')' : 'not enough values to unpack (expected ' + t.items.length + ', got ' + items.length + ')');
      t.items.forEach(function (tt, k) { self.assign(tt, items[k], scope); });
    }
  };
  Machine.prototype.idx = function (seq, i) {
    if (typeof i !== 'number' && typeof i !== 'boolean') err('TypeError', typeName(seq) + " indices must be integers, not '" + typeName(i) + "'");
    var n = typeof seq === 'string' ? seq.length : seq instanceof Tuple ? seq.items.length : seq.length, k = num(i);
    if (k < 0) k += n;
    if (k < 0 || k >= n) err('IndexError', typeName(seq) + ' index out of range');
    return k;
  };
  Machine.prototype.exec = function (body, scope) {
    for (var i = 0; i < body.length; i++) {
      var s = body[i];
      try { this.stmt(s, scope); }
      catch (e) { if (e instanceof PyError && e.line == null) e.line = s.line; throw e; }
    }
  };
  Machine.prototype.stmt = function (s, scope) {
    this.tick();
    var self = this;
    switch (s.k) {
      case 'expr': this.eval(s.value, scope); return;
      case 'assign': { var v = this.eval(s.value, scope); s.targets.forEach(function (t) { self.assign(t, v, scope); }); return; }
      case 'aug': {
        var cur = this.eval(s.target, scope), rhs = this.eval(s.value, scope);
        if (Array.isArray(cur) && s.op === '+') { cur.push.apply(cur, seqItems(rhs)); return; }   /* a list grows in place, like Python */
        this.assign(s.target, binop(s.op, cur, rhs), scope); return;
      }
      case 'if': {
        for (var i = 0; i < s.branches.length; i++) if (truthy(this.eval(s.branches[i].test, scope))) { this.exec(s.branches[i].body, scope); return; }
        if (s.orelse) this.exec(s.orelse, scope); return;
      }
      case 'while':
        while (truthy(this.eval(s.test, scope))) {
          this.tick();
          try { this.exec(s.body, scope); } catch (e) { if (e instanceof BreakSignal) break; if (e instanceof ContinueSignal) continue; throw e; }
        }
        return;
      case 'for': {
        var items = seqItems(this.eval(s.iter, scope), 'for').slice();
        for (var j = 0; j < items.length; j++) {
          this.tick(); this.assign(s.target, items[j], scope);
          try { this.exec(s.body, scope); } catch (e2) { if (e2 instanceof BreakSignal) break; if (e2 instanceof ContinueSignal) continue; throw e2; }
        }
        return;
      }
      case 'def': (scope || this.globals)[s.name] = new Func(s.name, s.params, s.defaults.map(function (d) { return self.eval(d, scope); }), s.body, scope); return;
      case 'return': if (!scope) err('SyntaxError', "'return' outside function"); throw new ReturnSignal(s.value ? this.eval(s.value, scope) : NONE);
      case 'break': throw new BreakSignal();
      case 'continue': throw new ContinueSignal();
      case 'pass': return;
      case 'import': { var m = MODULES[s.mod]; if (!m) err('ModuleNotFoundError', "No module named '" + s.mod + "' (this Python has math)"); (scope || this.globals)[s.as] = m; return; }
      case 'from': {
        var mod = MODULES[s.mod]; if (!mod) err('ModuleNotFoundError', "No module named '" + s.mod + "' (this Python has math)");
        var names = s.names[0] === '*' ? Object.keys(mod.attrs) : s.names;
        names.forEach(function (n) { if (!(n in mod.attrs)) err('ImportError', "cannot import name '" + n + "' from '" + s.mod + "'"); (scope || self.globals)[n] = mod.attrs[n]; });
        return;
      }
    }
  };
  Machine.prototype.call = function (fn, args, kwargs) {
    kwargs = kwargs || {};
    if (fn instanceof Builtin) return fn.fn(args, kwargs);
    if (!(fn instanceof Func)) err('TypeError', "'" + typeName(fn) + "' object is not callable");
    var scope = Object.create(null), P = fn.params, nd = P.length - fn.defaults.length;
    if (args.length > P.length) err('TypeError', fn.name + '() takes ' + P.length + ' positional argument' + (P.length === 1 ? '' : 's') + ' but ' + args.length + ' were given');
    for (var i = 0; i < P.length; i++) {
      if (i < args.length) scope[P[i]] = args[i];
      else if (P[i] in kwargs) scope[P[i]] = kwargs[P[i]];
      else if (i >= nd) scope[P[i]] = fn.defaults[i - nd];
      else err('TypeError', fn.name + "() missing required argument: '" + P[i] + "'");
    }
    Object.keys(kwargs).forEach(function (k) { if (P.indexOf(k) < 0) err('TypeError', fn.name + "() got an unexpected keyword argument '" + k + "'"); });
    if (fn.closure) Object.keys(fn.closure).forEach(function (k) { if (!(k in scope)) scope[k] = fn.closure[k]; });
    if (++this.depth > 200) { this.depth = 0; err('RecursionError', 'maximum recursion depth exceeded'); }
    try { this.exec(fn.body, scope); }
    catch (e) { if (e instanceof ReturnSignal) { this.depth--; return e.v; } this.depth--; throw e; }
    this.depth--;
    return NONE;
  };
  Machine.prototype.eval = function (e, scope) {
    var self = this;
    switch (e.k) {
      case 'num': return e.v;
      case 'str': return e.v;
      case 'const': return e.v;
      case 'name': return this.lookup(e.id, scope);
      case 'tuple': return new Tuple(e.items.map(function (x) { return self.eval(x, scope); }));
      case 'list': return e.items.map(function (x) { return self.eval(x, scope); });
      case 'fstr': return e.parts.map(function (pt) {
        if (pt.k === 'str') return pt.v;
        var v = self.eval(pt.e, scope);
        var m = /^\.(\d+)f$/.exec(pt.spec || '');
        if (m) return needNum('format', v).toFixed(+m[1]);
        return str(v);
      }).join('');
      case 'bin': return binop(e.op, this.eval(e.a, scope), this.eval(e.b, scope));
      case 'neg': { var v = this.eval(e.a, scope); if (!isNum(v)) err('TypeError', "bad operand type for unary " + e.op + ": '" + typeName(v) + "'"); return e.op === '-' ? mkNum(-num(v), isFloat(v)) : v; }
      case 'not': return !truthy(this.eval(e.a, scope));
      case 'and': { var a = this.eval(e.a, scope); return truthy(a) ? this.eval(e.b, scope) : a; }
      case 'or': { var o = this.eval(e.a, scope); return truthy(o) ? o : this.eval(e.b, scope); }
      case 'ifexp': return truthy(this.eval(e.test, scope)) ? this.eval(e.body, scope) : this.eval(e.orelse, scope);
      case 'cmp': {
        var left = this.eval(e.first, scope);
        for (var i = 0; i < e.ops.length; i++) {
          var right = this.eval(e.rest[i], scope), op = e.ops[i], ok;
          if (op === '==') ok = eq(left, right);
          else if (op === '!=') ok = !eq(left, right);
          else if (op === 'is') ok = left === right || (left == null && right == null);
          else if (op === 'is not') ok = !(left === right || (left == null && right == null));
          else if (op === 'in' || op === 'not in') {
            var has = typeof right === 'string' ? (typeof left === 'string' && right.indexOf(left) >= 0) : seqItems(right).some(function (x) { return eq(x, left); });
            ok = op === 'in' ? has : !has;
          } else ok = cmp(left, right, op);
          if (!ok) return false;
          left = right;
        }
        return true;
      }
      case 'index': {
        var obj = this.eval(e.obj, scope), i2 = this.eval(e.index, scope);
        if (typeof obj === 'string') return obj[this.idx(obj, i2)];
        if (obj instanceof Tuple) return obj.items[this.idx(obj, i2)];
        if (Array.isArray(obj)) return obj[this.idx(obj, i2)];
        err('TypeError', "'" + typeName(obj) + "' object is not subscriptable");
      }
      case 'attr': {
        var ob = this.eval(e.obj, scope);
        if (ob instanceof Module) { if (!(e.name in ob.attrs)) err('AttributeError', "module '" + ob.name + "' has no attribute '" + e.name + "'"); return ob.attrs[e.name]; }
        if (Array.isArray(ob) && e.name === 'append') return new Builtin('append', function (args) { argc('append', args, 1, 1); ob.push(args[0]); return NONE; });
        if (Array.isArray(ob) && e.name === 'pop') return new Builtin('pop', function (args) { argc('pop', args, 0, 1); if (!ob.length) err('IndexError', 'pop from empty list'); var k = args.length ? self.idx(ob, args[0]) : ob.length - 1; return ob.splice(k, 1)[0]; });
        if (ob instanceof Tuple && (e.name === 'append' || e.name === 'pop')) err('AttributeError', "'tuple' object has no attribute '" + e.name + "'. Tuples can't change: use a list, or build a new tuple");
        err('AttributeError', "'" + typeName(ob) + "' object has no attribute '" + e.name + "'");
      }
      case 'call': {
        var fn = this.eval(e.fn, scope), args = e.args.map(function (x) { return self.eval(x, scope); }), kw = {};
        e.kwargs.forEach(function (k) { kw[k.name] = self.eval(k.value, scope); });
        try { return this.call(fn, args, kw); }
        catch (er) { if (er instanceof PyError && er.line == null) er.line = e.line; throw er; }
      }
    }
    err('SyntaxError', 'invalid syntax');
  };

  /* ---------------------------------------------------------------- conversions and the public face */
  function fromJS(v) {
    if (v === undefined || v === null) return NONE;
    if (typeof v === 'number') return Number.isInteger(v) ? v : new Float(v);
    if (Array.isArray(v)) return new Tuple(v.map(fromJS));
    return v;
  }
  function toJS(v) {
    if (v instanceof Float) return v.v;
    if (v instanceof Tuple) return v.items.map(toJS);
    if (Array.isArray(v)) return v.map(toJS);
    return v;
  }
  function friendly(e) {
    if (e instanceof PyError) return { kind: e.kind, message: e.message, line: e.line };
    if (e instanceof BreakSignal || e instanceof ContinueSignal) return { kind: 'SyntaxError', message: "'break' or 'continue' outside a loop", line: null };
    if (e instanceof ReturnSignal) return { kind: 'SyntaxError', message: "'return' outside function", line: null };
    return { kind: 'Error', message: String(e && e.message || e), line: null };
  }

  function run(source, opts) {
    opts = opts || {};
    var M = new Machine(opts), result = { ok: false, error: null, output: '' };
    Object.keys(opts.globals || {}).forEach(function (k) { M.globals[k] = opts.globals[k]; });
    try {
      var prog = parse(String(source || ''));
      M.exec(prog, null);
      result.ok = true;
    } catch (e) { result.error = friendly(e); }
    result.output = M.out.join('');
    result.env = M.globals;
    result.get = function (name) { return name in M.globals ? M.globals[name] : undefined; };
    result.has = function (name) { return name in M.globals; };
    /* Call a function the student wrote. Returns { ok, value, error }; print output is added to result.output. */
    result.call = function (name, args) {
      var before = M.out.length;
      try {
        var fn = M.globals[name];
        if (fn === undefined) err('NameError', "name '" + name + "' is not defined. Write def " + name + '(...):');
        M.steps = 0;
        var v = M.call(fn, (args || []).map(function (a) { return a instanceof Tuple || a instanceof Float || typeof a !== 'object' ? a : fromJS(a); }));
        return { ok: true, value: v, output: M.out.slice(before).join('') };
      } catch (e) { return { ok: false, error: friendly(e), output: M.out.slice(before).join('') }; }
    };
    return result;
  }
  /** "line 3: NameError: name 'x' is not defined" */
  function describe(error) { return error ? (error.line ? 'Line ' + error.line + ': ' : '') + error.kind + ': ' + error.message : ''; }

  root.WYZPy = { version: VERSION, run: run, parse: parse, repr: repr, str: str, toJS: toJS, fromJS: fromJS, describe: describe, typeName: typeName,
    tuple: function (a) { return new Tuple(a.map(fromJS)); }, float: function (v) { return new Float(v); }, Tuple: Tuple, Float: Float };
})(typeof window !== 'undefined' ? window : globalThis);

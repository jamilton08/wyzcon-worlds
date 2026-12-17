/*
 * WYZCON RUSH  v1.0: a line of customers, a till and a clock, for a world where work comes in as orders.
 *
 * Customers stand in a line that ends at a counter. The one at the counter opens the world's
 * order panel when the student talks to them; the rest wait their turn and say so. Serving an
 * order pays its price plus a tip that shrinks the longer it took, and orders served clean in a
 * row build a streak that pays a bonus. The clock on the wall moves from opening to closing as
 * the orders go out. The rush only keeps the line, the till and the clock: what an order asks
 * (a scale, a step writer, a question) is the world's.
 *
 * A piece, like Lego. A world loads it with
 *   <script src="/toolbox/wyz-rush.js"></script>
 * and makes one:
 *   var rush = WYZRush.create({
 *     orders: [{ id: 'o1', who: 'Mrs. Ortiz', price: 12, tipFor: 120, tip: 5 }, ...],   // in the order
 *                                    //   they come; the full tip (tip, else maxTip) if served within tipFor seconds
 *     looks: [look, look, ...],      // what customers look like: order i wears looks[i % looks.length]
 *                                    //   (or looks[order.look] when it says)
 *     slots: [{ x: 9, y: 8, facing: 'up' }, { x: 9, y: 9 }, { x: 9, y: 10 }],   // the counter, then the line
 *     panel: 'order', label: 'Take the order',   // what the customer at the counter opens (panel can
 *                                                //   be a function of the order: one panel per kind of order)
 *     locked: function (ctx) { return false },   // optional: a reason refuses the counter
 *     waiting: function (order, place) { return ['I’m next!'] },   // optional: what the line says
 *     day: { start: 540, end: 1020 },            // optional: minutes after midnight (9 AM to 5 PM)
 *     maxTip: 5, streakFrom: 3, streakBonus: 2,  // optional: dollars, and when a streak starts paying
 *     state: saved, onChange: function (r) {}, onServe: function (order, pay, r) {},
 *     now: function () { return Date.now() },     // optional, for tests
 *   });
 *   THINGS.shop = [ ... ].concat(rush.people())  // the customers: one person per slot and look,
 *                                                //   and the world kit shows the right one (world kit 0.15)
 * Then:
 *   rush.current         the order at the counter, or null when everyone is served
 *   rush.open(id)        start that order's clock: the tip shrinks from here (only the first call counts)
 *   rush.tipNow(id)      the tip if it were served now
 *   rush.serve(id, { clean })   pays { price, tip, bonus, total }; the next customer steps up.
 *                        clean: no slips or hints, so the streak grows (a slip ends it)
 *   rush.isServed(id)    rush.served (how many)   rush.coins   rush.streak   rush.best
 *   rush.clock()         '10:30 AM'    rush.waiting (how many in line)
 *   rush.hud()           one line for the world's HUD: '$34 in the till · 10:30 AM · 3 in line'
 *   rush.receipt()       every served order: [{ id, who, price, tip, bonus, seconds, clean }]
 *   rush.save()          plain JSON: restore with state:, or later with rush.load(saved)
 *                        (load(null) starts the day over; people() made earlier keep working)
 *   WYZRush.version
 * A clock started in an earlier visit starts again when the world is opened again, so coming
 * back the next day doesn't cost a tip.
 */
(function (root) {
  'use strict';
  var VERSION = '1.0';
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

  function create(cfg) {
    if (!cfg || !Array.isArray(cfg.orders) || !cfg.orders.length) throw new Error('WYZRush.create needs { orders: [...] }');
    if (!Array.isArray(cfg.slots) || !cfg.slots.length) throw new Error('WYZRush.create needs { slots: [{ x, y }] }, the counter first');
    var now = cfg.now || function () { return Date.now(); };
    var looks = cfg.looks && cfg.looks.length ? cfg.looks : [{}];
    var maxTip = cfg.maxTip != null ? cfg.maxTip : 5, streakFrom = cfg.streakFrom || 3, streakBonus = cfg.streakBonus != null ? cfg.streakBonus : 2;
    var day = cfg.day || { start: 9 * 60, end: 17 * 60 };
    var st = { served: {}, opened: {}, coins: 0, streak: 0, best: 0, log: [] };
    function load(saved) {
      st = saved && saved.served ? JSON.parse(JSON.stringify(saved)) : { served: {}, opened: {}, coins: 0, streak: 0, best: 0, log: [] };
      st.opened = {};   // a new visit: open orders start their clock again
    }
    if (cfg.state) load(cfg.state);
    var api;
    var byId = function (id) { return cfg.orders.filter(function (o) { return o.id === id; })[0] || null; };
    var line = function () { return cfg.orders.filter(function (o) { return !st.served[o.id]; }); };
    var lookOf = function (o) { var i = cfg.orders.indexOf(o); return o.look != null ? o.look % looks.length : i % looks.length; };
    var changed = function () { if (cfg.onChange) cfg.onChange(api); };

    function tipNow(id) {
      var o = byId(id); if (!o) return 0;
      var t0 = st.opened[id]; if (t0 == null) return o.tip != null ? o.tip : maxTip;
      var sec = (now() - t0) / 1000, full = o.tipFor || 120, top = o.tip != null ? o.tip : maxTip;
      if (sec <= full) return top;
      return Math.max(0, Math.round(top * (1 - (sec - full) / (2 * full))));
    }
    function serve(id, opts) {
      var o = byId(id);
      if (!o || st.served[id]) return null;
      var clean = !!(opts && opts.clean), tip = tipNow(id), sec = st.opened[id] != null ? Math.round((now() - st.opened[id]) / 1000) : null;
      st.streak = clean ? st.streak + 1 : 0;
      st.best = Math.max(st.best, st.streak);
      var bonus = st.streak >= streakFrom ? streakBonus : 0, pay = { price: o.price || 0, tip: tip, bonus: bonus, total: (o.price || 0) + tip + bonus };
      st.coins += pay.total;
      st.served[id] = true;
      st.log.push({ id: id, who: o.who, price: pay.price, tip: tip, bonus: bonus, seconds: sec, clean: clean });
      if (cfg.onServe) cfg.onServe(o, pay, api);
      changed();
      return pay;
    }
    function clock() {
      var n = cfg.orders.length, done = Object.keys(st.served).length, m = Math.round(day.start + (day.end - day.start) * done / n);
      m = Math.round(m / 5) * 5;
      var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? 'PM' : 'AM', h12 = h % 12 || 12;
      return h12 + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ap;
    }
    /** The customers as people on the map: one per slot and look; each shows only when it's their turn there. */
    function people() {
      var out = [];
      cfg.slots.forEach(function (slot, si) {
        looks.forEach(function (look, li) {
          var at = function () { return line()[si] || null; };
          var p = {
            type: 'npc', x: slot.x, y: slot.y, facing: slot.facing || 'up', look: look,
            hidden: function () { var o = at(); return !o || lookOf(o) !== li; },
            name: function () { var o = at(); return o ? o.who : ''; },
          };
          if (si === 0) {
            p.panel = function () { var o = at(); return o ? (typeof cfg.panel === 'function' ? cfg.panel(o) : cfg.panel) : null; };
            p.label = function () { var o = at(); return (cfg.label || 'Take the order') + (o ? ' from ' + o.who : ''); };
            if (cfg.locked) p.locked = cfg.locked;
            p.say = function () { return ['Thanks, that’s everything!']; };
          } else {
            p.say = function () { var o = at(); return o ? (cfg.waiting ? cfg.waiting(o, si, api) : ['I’m number ' + (si + 1) + ' in line. I’ll wait for the counter.']) : null; };
          }
          out.push(p);
        });
      });
      return out;
    }

    api = {
      get current() { return line()[0] || null; },
      get waiting() { return Math.max(0, line().length - 1); },
      get served() { return Object.keys(st.served).length; },
      get coins() { return st.coins; },
      get streak() { return st.streak; },
      get best() { return st.best; },
      open: function (id) { if (st.opened[id] == null && !st.served[id]) { st.opened[id] = now(); changed(); } },
      opened: function (id) { return st.opened[id] != null; },
      tipNow: tipNow, serve: serve, clock: clock, people: people,
      isServed: function (id) { return !!st.served[id]; },
      receipt: function () { return st.log.slice(); },
      hud: function () {
        var w = line().length;
        return '<b>$' + st.coins + '</b> in the till · ' + esc(clock()) + ' · ' + (w ? w + ' in line' : 'nobody in line') + (st.streak >= 2 ? ' · streak ' + st.streak : '');
      },
      save: function () { return JSON.parse(JSON.stringify(st)); },
      load: function (saved) { load(saved); changed(); },
    };
    return api;
  }
  root.WYZRush = { version: VERSION, create: create };
})(typeof window !== 'undefined' ? window : globalThis);

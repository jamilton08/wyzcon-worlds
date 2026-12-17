/* ============================================================================
   WYZCON BENCH  v1.0      a toolbox piece: /toolbox/wyz-bench.js

   Opens Wyzcon Rig, the PC workbench, over a world. Rig is its own project: a desktop
   PC simulated in the browser that students build, cable, power on and fix. This file
   is the small part that lives in Wyzcon Worlds. It loads a Rig release from this site,
   shows it over the whole page, and hands back what the student did.

   A world loads it with one line, before its own script:
       <script src="/toolbox/wyz-bench.js"></script>
   Rig itself (about 80 KB, and 150 KB more for the 3D room) is fetched only when a bench
   is first opened.

   The world template does all of this for you: a question with kind: 'bench' and a lab
   opens the bench, keeps its save with the lesson and turns its score into points. Use
   this file directly only for a page of your own.

   WYZBench.open({ lab, save, title, leave, mode, onChange, onGoal, onClose })
       -> Promise<bench>, settled once the bench is on the page
     lab       the lab to open: a scenario in the Rig release, like 'lab-no-power'
     save      the string an earlier onChange gave you, to pick the bench up where it
               was left. Leave it out to start the lab fresh.
     title     what the bench is called to a screen reader ('Dana's PC')
     leave     the words on the button that brings the student back. Default:
               'Leave the bench'.
     mode      'room' (the 3D office, the default) or 'full' (the flat workspace)
     onChange(save, report)   the student did something (at most once a second), met a
               goal, or is leaving. Keep `save`: it is the whole bench as a string.
     onGoal(id, points, report)   a goal was just met
     onClose(report)   the student left and the bench is off the page. report is null
               if the bench never opened.

   A report is plain data:
     { done, earned, possible, goals: [{ id, text, points, met }], hints, replaced, simMs }
       done      every goal is met
       earned    the lab's score out of `possible`: goal points, less what hints and
                 replaced good parts cost (the lab says how much)
       hints     how many hints were used
       replaced  how many parts that worked were swapped for another
       simMs     simulated time on the bench, in milliseconds

   bench.report()   the report now
   bench.close()    close it from code (onChange and onClose are still called)

   WYZBench.release   the address of the Rig release this page uses
   WYZBench.version   this file's version

   Which Rig: a release is a folder on this site, /rig/v<version>/, that is never changed
   once published. This file names the newest one. A world that must keep the Rig it was
   written against (so saves made in it always open) pins it before loading this file:
       window.WYZ_RIG_URL = '/rig/v0.3.0/';

   While the bench is open the world behind it gets no keys, and the page does not scroll.
   Nothing here talks to a server: Rig runs in the page, and the save is yours to keep.
   ============================================================================ */
(function () {
  'use strict';
  var VERSION = '1.0';
  var NEWEST = '/rig/v0.3.0/';

  function release() {
    var url = String(window.WYZ_RIG_URL || NEWEST);
    return url.charAt(url.length - 1) === '/' ? url : url + '/';
  }

  var CSS = '.wyz-bench{position:fixed;inset:0;z-index:2147483000;overflow:auto;background:#0b1026;color:#fff;font:16px/1.5 system-ui,sans-serif;outline:0}'
    + '.wyz-bench-host{display:block;width:100%;height:100%}'
    + '.wyz-bench-note{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:14px;padding:24px;text-align:center}'
    + '.wyz-bench-note[hidden]{display:none}'
    + '.wyz-bench-note p{margin:0;max-width:46ch}'
    + '.wyz-bench-note .wyz-bench-row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}'
    + '.wyz-bench-note button{font:600 15px/1.2 inherit;padding:10px 16px;border-radius:9px;border:0;background:#7c3aed;color:#fff;cursor:pointer}'
    + '.wyz-bench-note button.plain{background:#ede9fe;color:#1e1b4b}'
    + '.wyz-bench-note button:focus-visible{outline:3px solid #fff;outline-offset:2px}';
  function css() {
    if (document.getElementById('wyz-bench-css')) return;
    var s = document.createElement('style');
    s.id = 'wyz-bench-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* Rig is an ES module. It is fetched once, the first time a bench opens. */
  var loading = null;
  function load() {
    if (!loading) {
      /* import() by way of Function, as the world kit does, so an old browser can still read this file. */
      loading = (new Function('u', 'return import(u)'))(release() + 'rig.js').then(function (m) {
        var rig = (m && (m.WYZRig || m)) || window.WYZRig;
        if (!rig || typeof rig.mount !== 'function') throw new Error('The file at ' + release() + 'rig.js is not Wyzcon Rig.');
        return rig;
      });
      loading.catch(function () { loading = null; });   // a failed load can be tried again
    }
    return loading;
  }

  function summary(r) {
    return {
      done: !!r.done,
      earned: r.earned,
      possible: r.possible,
      goals: r.goals.map(function (g) { return { id: g.id, text: g.text, points: g.points, met: !!g.met }; }),
      hints: r.hints.length,
      replaced: r.replacedGood.length,
      simMs: r.simMs,
    };
  }

  var current = null;

  function open(opts) {
    opts = opts || {};
    if (current) return Promise.reject(new Error('A bench is already open. Close it first.'));
    if (!opts.lab || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(opts.lab)) return Promise.reject(new Error('WYZBench.open needs lab: the id of a lab, like "lab-no-power".'));
    css();

    var back = document.activeElement;
    var scroll = document.documentElement.style.overflow;
    var shade = document.createElement('div');
    shade.className = 'wyz-bench';
    shade.setAttribute('role', 'dialog');
    shade.setAttribute('aria-modal', 'true');
    shade.setAttribute('aria-label', opts.title || 'The workbench');
    shade.tabIndex = -1;
    /* The world behind must not walk, open doors or scroll while the student types here. */
    ['keydown', 'keyup', 'keypress', 'wheel'].forEach(function (type) {
      shade.addEventListener(type, function (e) { e.stopPropagation(); });
    });
    var host = document.createElement('div');
    host.className = 'wyz-bench-host';
    var note = document.createElement('div');
    note.className = 'wyz-bench-note';
    note.setAttribute('role', 'status');
    note.innerHTML = '<p>Getting the workbench ready…</p>';
    shade.appendChild(host);
    shade.appendChild(note);
    document.body.appendChild(shade);
    document.documentElement.style.overflow = 'hidden';
    shade.focus();

    var handle = null, last = null, gone = false, quiet = false;
    var state = { close: close };
    current = state;

    function report() {
      if (handle) { try { last = summary(handle.report()); } catch (e) { /* still loading */ } }
      return last;
    }
    function tell(save) {
      var r = report();
      if (r && opts.onChange) opts.onChange(JSON.stringify(save), r);
    }
    /* Takes the overlay away. Rig calls this once it has unmounted itself. */
    function closed() {
      if (gone || quiet) return;
      gone = true;
      current = null;
      report();
      shade.remove();
      document.documentElement.style.overflow = scroll;
      if (back && typeof back.focus === 'function' && back.isConnected) back.focus();
      if (opts.onClose) opts.onClose(last);
    }
    function close() {
      if (gone) return;
      if (handle) handle.unmount(); else closed();
    }
    /** Something went wrong: say what, and give a way back that always works. */
    function fail(error, canRestart) {
      var p = document.createElement('p'), row = document.createElement('div');
      p.textContent = (error && error.message) || 'The workbench could not open.';
      row.className = 'wyz-bench-row';
      note.setAttribute('role', 'alert');
      note.replaceChildren(p, row);
      note.hidden = false;
      if (canRestart) {
        var again = document.createElement('button');
        again.type = 'button';
        again.className = 'plain';
        again.textContent = 'Start this bench over';
        again.onclick = function () { note.innerHTML = '<p>Getting the workbench ready…</p>'; start(null).catch(function () {}); };
        row.appendChild(again);
      }
      var leave = document.createElement('button');
      leave.type = 'button';
      leave.textContent = 'Go back';
      leave.onclick = close;
      row.appendChild(leave);
      leave.focus();
    }

    function start(saved) {
      return load().then(function (rig) {
        if (gone) return bench;
        var options = {
          scenario: release() + 'scenarios/' + opts.lab + '.json',
          mode: opts.mode || 'room',
          closeLabel: opts.leave || 'Leave the bench',
          onClose: closed,
          onChange: tell,
          onGoal: function (id, points) {
            /* A goal can be met by time passing, with no action to trigger a save: send one now. */
            if (handle) tell(handle.save());
            if (opts.onGoal) opts.onGoal(id, points, last);
          },
        };
        if (saved) options.save = saved;
        var mounted = rig.mount(host, options);
        return mounted.ready.then(function () {
          handle = mounted;
          note.hidden = true;
          report();
          return bench;
        }, function (error) {
          /* Rig has drawn its own error into the host. Clear it: ours has the way back. */
          quiet = true; mounted.unmount(); quiet = false;
          throw error;
        });
      }).catch(function (error) {
        if (!gone) fail(error, !!saved);
        throw error;
      });
    }

    var bench = { report: report, close: close };
    var saved = null;
    if (opts.save) {
      try { saved = typeof opts.save === 'string' ? JSON.parse(opts.save) : opts.save; }
      catch (e) { fail(new Error('This bench\'s save could not be read.'), true); return Promise.reject(new Error('The save is not a Rig save.')); }
    }
    return start(saved);
  }

  window.WYZBench = {
    open: open,
    get release() { return release(); },
    version: VERSION,
  };
})();

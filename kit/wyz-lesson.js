/* ============================================================================
   WYZCON LESSON KIT  v2.1
   Every world on Wyzcon Worlds inlines this block unchanged (between the
   WYZ KIT START and WYZ KIT END marker comments). Edit kit/wyz-lesson.js, then
   run `node scripts/update-kit.mjs` to re-copy it into every world. It gives a
   world five things:

     1. A clock.   WYZ.start(name) when the student begins. The kit records
                   wall-clock time and "active" time (tab visible).
     2. A log.     WYZ.log(type, data) for anything worth remembering —
                   answers, hints, retries. Ends up inside the result file.
     3. A result.  WYZ.endScreen(el, {...scores}) renders the standard result
                   card: name, score, time taken and a badge code. When the run
                   has a teacher's key (see "Whose key") it also seals the
                   encrypted result file the student turns in. With no key the
                   run is a PRACTICE RUN: same card, same score, no file, and
                   nothing leaves the browser.
     4. Saves.     WYZ.saveable({ get, set }) tells the kit how to snapshot
                   and restore the world's own state. The kit then offers
                   save files (.wyzsave) and codes the student can bring
                   back to the world, an optional autosave in this browser,
                   and two ready-made cards: WYZ.resumeUI(el) for the intro
                   screen and WYZ.saveUI(el) for the work screen.
     5. Teams.     When the page has a Wyzcon API (window.WYZ_API) and a
                   teacher has posted the world as an assignment, students can
                   make or join a team with a code. Everyone in the team then
                   sees the same state live (the kit shares what `get()`
                   returns and calls `set()` on the others), every WYZ.log
                   is tagged with who did it and streamed to the server, a
                   floating status board shows who's in, the team's progress
                   and the class leaderboard, and the team turns in ONE result
                   file that every member can download. Nothing changes for a
                   student working alone: no code, no server.
                   The world needs no new calls; it can opt out with
                   WYZ.lesson({ team: false }) or place the cards itself with
                   WYZ.teamUI(el) (intro) and WYZ.boardUI(el) (work).

   Whose key (new in 2.0). Kits before 2.0 carried one teacher's public key
   inside every file. This kit carries none. A result is sealed to whichever
   teacher's key the run was given:
       WYZ.teacherKey(jwk)           set from code (an RSA-OAEP public key, JWK)
       team.assignment.teacherKey    or it arrives with the assignment a team joined
   and a run with no key is a practice run. Sealing is RSA-OAEP wrapping an
   AES-256-GCM key; the file opens only with that teacher's private key.
   Students can't read or edit it.

   A save file is different: the world itself has to open it again, so its
   AES key is wrapped with a key derived from the student's name and the
   world id (the world can re-derive it) and, when there is a teacher key,
   once more with that (so a teacher can open a save for partial credit).
   Encryption keeps a save from being casually read or edited; it cannot stop
   a determined student with the console, which is the same limit the result
   file has.

   `keep` (opt-in, per world): finish({ keep: {...} }) seals a second copy of
   whatever the world passes — typically its own draft object — encrypted with
   the student-derived key, as a SEPARATE blob with its own key. The student
   can get that part back with WYZ.open(file) (so a world can accept its own
   .wyz as a draft); they still cannot read or alter the graded payload, which
   stays wrapped to the teacher only. In a practice run the file holds only
   that student copy. What makes a run checkable is the event log: the result
   file records every resume (which save, when it was taken, how far along it
   was).

   API (all on window.WYZ):
     WYZ.lesson({ id, title, version, course, possible })   once, at load
     WYZ.start(name)                                        when work begins
     WYZ.log(type, data)                                    any time
     WYZ.changed()        the state changed without a log (typing): autosave/sharing catch up
     WYZ.elapsed()   -> { seconds, activeSeconds }
     WYZ.teacherKey(jwk)  seal this run's result to this teacher (null = practice)
     WYZ.practice    -> true when the run has no teacher key
     WYZ.finish({ earned, possible, sections, tier, extra, keep }) -> Promise<result>
     WYZ.endScreen(el, { earned, possible, sections, tier, extra, keep, note })
                      -> Promise<result>   (calls finish, renders the card)
     WYZ.download()  / WYZ.copyCode()                      after finish (not in a practice run)
     WYZ.open(textOrEnvelope) -> Promise<{ keep, student, finished, badge }>
                      opens the student-readable `keep` part of a result file

     WYZ.saveable({ get, set, summary, autosave, shared, merge })   once, at load
        get()        -> plain JSON-able object: the world's state
        set(state)   -> restore it and show the work screen
        summary()    -> optional { earned, possible, label } a teacher sees for a save
        autosave     -> true: keep the latest save in this browser too
        shared()     -> optional (teams): the part of the state to share live (default get())
        merge(s)     -> optional (teams): take a teammate's shared part in (default set())
     WYZ.save()          -> Promise<{ id, filename, text }>   seal a save
     WYZ.downloadSave()  / WYZ.copySave()                    after save()
     WYZ.restore(textOrEnvelope) -> Promise<info>   open a save, call set()
     WYZ.localSave()     -> header of the save kept in this browser, or null
     WYZ.resumeLocal()   -> Promise<info>
     WYZ.resumeUI(el)    render the "pick up where you left off" card
     WYZ.saveUI(el)      render the "save and continue later" card

     WYZ.teamUI(el)      render the "work as a team" card (intro screen)
     WYZ.boardUI(el)     render the team status board inline (work screen)
     WYZ.team            -> null, or { code, name, members, you, assignment,
                                       version, leaderboard, connected, submitted }
     WYZ.joinTeam(code, name, role) / WYZ.createTeam(assignmentId, name, teamName, role)
     WYZ.leaveTeam()

     Live presence for walkable worlds and other "see each other" pages:
     WYZ.sendPos(data)   send where this student's character is (coalesced, ~12/s max);
                         relayed to teammates as-is, never stored
     WYZ.onPeer(cb)      cb(member, data) on every teammate position; cb(member, null) when
                         one goes offline. Returns an unsubscribe function.
     WYZ.peers           -> { memberId: { member, data, at } } for teammates currently placed
     WYZ.registerWorld({ state, refresh, privateKeys })
                         the world kit tells this kit which object is the world's state,
                         so team sharing leaves the player's position/look alone (see below)
     WYZ.mergeInto(target, incoming)   the additive merge used for team state

   Team state in a walkable world: with a world registered and no `shared`/`merge` of
   its own on WYZ.saveable, the kit shares get() MINUS the world's private keys
   (map, x, y, facing, look, visited, steps, cars, driving) and merges a teammate's
   copy INTO the local state additively (objects recurse, arrays fill element by
   element, picked/flags union; incoming wins where both have a value), then calls
   the world's refresh() and dispatches a `wyz:merged` event on document. Nobody
   gets teleported; coins, parts and answers are the team's.

   History: 2.0 is the Wyzcon port of the HSCT lesson kit 1.3 (same clock, log,
   saves, teams and presence), with per-teacher keys, practice runs, .wyz files
   and no built-in server address.
   ========================================================================== */
(function () {
  'use strict';
  var KIT = '2.1';

  /* The teacher's public key for this run (RSA-OAEP, JWK), or null. None is built in:
     see "Whose key" in the header. */
  var teacherJwk = null;

  /* v2.1: an assignment for one student. The Wyzcon site's assignment page frames this world and
     leaves the assignment on its own window: the code, the teacher's public key and its id, a run
     id from the server, and the server's address. It is read from the framing page only, and only
     when that page is on this same site (reading a page on another site throws), so a link can
     never aim a student's result at somebody else's key or server. */
  var solo = null;
  try {
    var pa = window.parent !== window ? window.parent.WYZ_ASSIGNMENT : null;
    if (pa && typeof pa === 'object' && pa.code && pa.run && pa.kid && /^https?:\/\//.test(String(pa.api || '')) && cleanJwk(pa.public_jwk)) {
      solo = { code: String(pa.code), run: String(pa.run), kid: String(pa.kid), api: String(pa.api).replace(/\/+$/, ''), key: cleanJwk(pa.public_jwk) };
    }
  } catch (e) { solo = null; }

  var SAVE_SALT = 'wyzcon-worlds-save-v1';   // part of the student-side key derivation

  /* The Wyzcon API (teams, assignments). Set window.WYZ_API before the kit loads. With no
     API (the public catalog, or a file opened from a folder) the team features simply don't
     appear. ?api= is honoured on localhost only: a link must never be able to aim a
     student's browser at somebody else's server. */
  var QS = {};
  try { location.search.slice(1).split('&').forEach(function (p) { if (!p) return; var i = p.indexOf('='); QS[decodeURIComponent(p.slice(0, i < 0 ? p.length : i))] = i < 0 ? '' : decodeURIComponent(p.slice(i + 1).replace(/\+/g, ' ')); }); } catch (e) {}
  var IS_LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = String(window.WYZ_API || (IS_LOCAL && QS.api) || '').replace(/\/+$/, '');
  var WS_API = API.replace(/^http/, 'ws');
  var HAS_API = !!API && /^https?:/.test(location.protocol);

  var cfg = null;      // lesson config
  var ses = null;      // current session
  var ticker = null;   // active-time interval
  var result = null;   // { badge, filename, text, envelope, payload }
  var saver = null;    // { get, set, summary, autosave } from WYZ.saveable
  var lastSave = null; // { id, filename, text, envelope }
  var autoTimer = null;
  var team = null;     // { code, name, token, you, members, assignment, version, state, leaderboard, status, connected, submitted, startedAt, elapsedSeconds }
  var peers = {};      // memberId -> { member, data, at }
  var peerCbs = [];
  var worldReg = null; // { state: () => S, refresh, privateKeys }
  var posPending = null, posTimer = null, lastPos = null, posKeepTimer = null;

  /* ---------- small helpers ---------- */
  var enc = new TextEncoder();
  var dec = new TextDecoder();
  function b64(buf) {
    var bytes = new Uint8Array(buf), s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s);
  }
  function b64d(s) { var bin = atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), out = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmtDuration(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h) return h + ' h ' + pad(m) + ' min';
    if (m) return m + ' min ' + pad(s) + ' s';
    return s + ' s';
  }
  function fmtDate(iso) {
    try { return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }); }
    catch (e) { return iso; }
  }
  function slug(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'student'; }
  function stamp(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '_' + pad(d.getHours()) + pad(d.getMinutes()); }
  function normName(name) { return String(name || '').trim().replace(/\s+/g, ' '); }

  /* Badge code: 8 characters from a SHA-256 of the result, shown on screen
     so a screenshot can be matched to its file. Save ids use the same form. */
  var ALPHABET = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';
  function badgeFrom(hashBuf) {
    var bytes = new Uint8Array(hashBuf), out = '';
    for (var i = 0; i < 8; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
    return out.slice(0, 4) + '-' + out.slice(4);
  }

  function needSubtle() {
    if (!(window.crypto && crypto.subtle)) {
      throw new Error('This page needs to be opened over https to seal results and saves. Open this world from the Wyzcon Worlds site and try again.');
    }
  }

  /* ---------- whose key ---------- */
  function cleanJwk(k) {
    /* 2048-bit RSA or better; only the public parts are ever copied */
    if (!(k && typeof k === 'object' && k.kty === 'RSA' && typeof k.n === 'string' && k.n.length >= 340 && typeof k.e === 'string')) return null;
    return { kty: 'RSA', n: k.n, e: k.e, alg: 'RSA-OAEP-256', ext: true };
  }
  function setTeacherKey(jwk) {
    if (jwk == null) { teacherJwk = null; return WYZ; }
    var k = cleanJwk(jwk);
    if (!k) throw new Error('WYZ.teacherKey needs an RSA public key as a JWK ({ kty, n, e }), 2048 bits or more');
    teacherJwk = k;
    return WYZ;
  }
  /* The key this run seals to: the one set from code, else the one that came with the team's assignment. */
  function currentTeacherKey() {
    if (solo) return solo.key;
    if (teacherJwk) return teacherJwk;
    return (team && team.assignment && cleanJwk(team.assignment.teacherKey)) || null;
  }
  function importTeacherKey(jwk) { return crypto.subtle.importKey('jwk', jwk, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['wrapKey']); }

  /* ---------- public API ---------- */
  function lesson(c) {
    if (!c || !c.id || !c.title) throw new Error('WYZ.lesson needs { id, title }');
    cfg = { version: '1.0', course: '', possible: 100, team: true };
    for (var k in c) cfg[k] = c[k];
    teamBoot();
    return WYZ;
  }

  function start(name) {
    if (!cfg) throw new Error('Call WYZ.lesson({...}) before WYZ.start(name)');
    name = normName(name);
    if (name.length < 2) throw new Error('WYZ.start needs the student\'s name');
    ses = { name: name, started: new Date().toISOString(), t0: Date.now(), active: 0, events: [], resumes: [], saves: 0 };
    result = null; lastSave = null;
    clearInterval(ticker);
    ticker = setInterval(function () { if (document.visibilityState === 'visible') ses.active += 1; }, 1000);
    if (team) teamStarted();   // the team's clock, the live connection, the shared state
    log('start');
    return WYZ;
  }

  function log(type, data) {
    if (!ses) return WYZ;
    var e = { t: Math.round((Date.now() - ses.t0) / 100) / 10, type: String(type) };
    if (data && typeof data === 'object') for (var k in data) if (k !== 't' && k !== 'type') e[k] = data[k];
    if (team && team.you) e.who = team.you.name;
    if (ses.events.length < 800) ses.events.push(e);
    scheduleAutosave();
    teamLogged(e);
    return WYZ;
  }

  function elapsed() {
    if (!ses) return { seconds: 0, activeSeconds: 0 };
    return { seconds: Math.round((Date.now() - ses.t0) / 1000), activeSeconds: ses.active };
  }

  /* Build, seal, and keep the result. Resolves to { badge, filename, text, payload }. */
  async function finish(opts) {
    if (!cfg || !ses) throw new Error('WYZ.start(name) was never called');
    needSubtle();
    opts = opts || {};
    if (team && team.submitted && result) return result;   // a teammate already turned the team in: same file for everyone
    var tjwk = currentTeacherKey();
    if (!tjwk && team) throw new Error('This assignment has no teacher key yet, so the team\'s result can\'t be sealed. Tell your teacher.');
    clearInterval(ticker);
    clearTimeout(autoTimer);
    var finished = new Date();
    var el = elapsed();
    var earned = Number(opts.earned || 0), possible = Number(opts.possible || cfg.possible || 0);
    var payload = {
      kit: KIT,
      lesson: { id: cfg.id, title: cfg.title, version: cfg.version, course: cfg.course },
      student: { name: ses.name },
      started: ses.started,
      finished: finished.toISOString(),
      seconds: el.seconds,
      activeSeconds: el.activeSeconds,
      score: { earned: earned, possible: possible, percent: possible ? Math.round(1000 * earned / possible) / 10 : null },
      tier: opts.tier || null,
      sections: (opts.sections || []).map(function (s) { return { id: s.id, title: s.title, earned: s.earned, possible: s.possible, status: s.status }; }),
      extra: opts.extra || null,
      events: ses.events,
      resumes: ses.resumes,
      team: team ? teamForFile() : null,
      assignment: solo && !team ? { code: solo.code, run: solo.run } : null,
      practice: !tjwk,
      env: { tz: Intl.DateTimeFormat().resolvedOptions().timeZone, ua: navigator.userAgent, url: location.href.split('?')[0] },
    };
    var hash = await crypto.subtle.digest('SHA-256', enc.encode(JSON.stringify(payload)));
    var badge = badgeFrom(hash);
    payload.badge = badge;

    /* header travels in the clear but is authenticated (AES-GCM additional data) */
    var header = { wyz: 1, kit: KIT, lesson: cfg.id, title: cfg.title, student: ses.name, finished: payload.finished, badge: badge };
    if (team) { header.team = team.code; header.teamName = team.name; }
    /* v2.1: a result that is sent to the server carries no name outside the seal. The name is in
       the sealed part (payload.student). The header gains the key id and the server's run id. */
    if (solo && !team) header = { wyz: 1, kit: KIT, lesson: cfg.id, title: cfg.title, finished: payload.finished, badge: badge, kid: solo.kid, run: solo.run };
    var fname = 'WYZ_' + cfg.id + '_' + (team ? 'TEAM-' + slug(team.name) : slug(ses.name)) + '_' + stamp(finished) + '.wyz';
    if (!tjwk) {
      /* PRACTICE RUN: no teacher key, so nothing is sealed for a teacher and nothing is sent.
         The score and badge are on screen. If the world asked to `keep` a student copy, that
         (and only that) goes in a file the student can bring back with WYZ.open. */
      var ptext = null;
      if (opts.keep !== undefined && opts.keep !== null) {
        header.practice = true;
        var psk = await studentKey(ses.name);
        var pIv = crypto.getRandomValues(new Uint8Array(12));
        var pData = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: pIv, additionalData: enc.encode(JSON.stringify(header)) }, psk, enc.encode(JSON.stringify(opts.keep)));
        var penv = {};
        for (var pk in header) penv[pk] = header[pk];
        penv.keep = b64(pData); penv.keepIv = b64(pIv);
        ptext = JSON.stringify(penv);
      }
      result = { badge: badge, practice: true, filename: ptext ? fname : null, text: ptext, payload: payload };
      clearLocalSave();   // the run is over; no resuming into a finished run
      return result;
    }
    var pub = await importTeacherKey(tjwk);
    var aes = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv, additionalData: enc.encode(JSON.stringify(header)) }, aes, enc.encode(JSON.stringify(payload)));
    var wrapped = await crypto.subtle.wrapKey('raw', aes, pub, { name: 'RSA-OAEP' });
    var envelope = {};
    for (var k in header) envelope[k] = header[k];
    envelope.key = b64(wrapped); envelope.iv = b64(iv); envelope.data = b64(data);
    if (opts.keep !== undefined && opts.keep !== null) {
      /* a separate blob, separate key: the student can read this part back, nothing else */
      var sk = await studentKey(ses.name);
      var keepIv = crypto.getRandomValues(new Uint8Array(12));
      var keepData = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: keepIv, additionalData: enc.encode(JSON.stringify(header)) }, sk, enc.encode(JSON.stringify(opts.keep)));
      envelope.keep = b64(keepData); envelope.keepIv = b64(keepIv);
    }

    result = {
      badge: badge,
      practice: false,
      filename: fname,
      text: JSON.stringify(envelope),
      payload: payload,
    };
    clearLocalSave();   // the run is over; no resuming into a finished run
    if (team) await teamSubmit(envelope, payload);
    else if (solo) await soloSubmit();
    return result;
  }

  /* v2.1: send the sealed file for a one-student assignment. It never throws: when sending fails the
     result still exists, and the end card offers the file to download and hand in. */
  async function soloSubmit() {
    result.sent = null; result.sendError = null;
    try {
      var r = await fetch(solo.api + '/api/a/' + encodeURIComponent(solo.code) + '/submissions/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: result.text });
      var j = {};
      try { j = await r.json(); } catch (e) { j = {}; }
      if (!r.ok) throw new Error(j.detail || ('The server answered ' + r.status + '.'));
      result.sent = { receipt: j.receipt, at: j.received_at };
    } catch (e) {
      result.sendError = (e && e.message) || String(e);
    }
    return result;
  }

  function downloadBlob(text, filename) {
    var blob = new Blob([text], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    return filename;
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e2) {}
      ta.remove(); return ok;
    }
  }
  function download() {
    if (!result) throw new Error('Nothing to download yet — call WYZ.finish first');
    if (!result.text) throw new Error('This was a practice run: there is no result file.');
    return downloadBlob(result.text, result.filename);
  }
  async function copyCode() {
    if (!result) throw new Error('Nothing to copy yet — call WYZ.finish first');
    if (!result.text) throw new Error('This was a practice run: there is no result code.');
    return copyText(result.text);
  }

  /* ---------- saves ---------- */
  function saveable(o) {
    if (!o || typeof o.get !== 'function' || typeof o.set !== 'function') throw new Error('WYZ.saveable needs { get, set }');
    saver = { get: o.get, set: o.set, summary: typeof o.summary === 'function' ? o.summary : null, autosave: !!o.autosave,
      /* optional: what to SHARE with a team (default: get()) and how to take a teammate's copy in
         (default: set()). A walkable-world lesson shares the work but not the avatar's position, say. */
      shared: typeof o.shared === 'function' ? o.shared : null, merge: typeof o.merge === 'function' ? o.merge : null };
    return WYZ;
  }
  /* The state changed without a WYZ.log (typing in a box, a slider): let the autosave and the team catch up. */
  function changed() { scheduleAutosave(); scheduleShare(); return WYZ; }
  function localKey() { return 'wyz:save:' + (cfg ? cfg.id : ''); }
  function clearLocalSave() { try { localStorage.removeItem(localKey()); } catch (e) {} }
  function scheduleAutosave() {
    if (!saver || !saver.autosave || !ses || result || team) return;   // in a team the shared state lives on the server
    clearTimeout(autoTimer);
    autoTimer = setTimeout(function () {
      buildSave().then(function (s) { try { localStorage.setItem(localKey(), s.text); } catch (e) {} }).catch(function () {});
    }, 1500);
  }
  /* The student-side wrapping key: derived from name + lesson id, so the lesson can re-derive it. */
  async function studentKey(name) {
    var base = await crypto.subtle.importKey('raw', enc.encode(normName(name).toLowerCase() + '|' + cfg.id + '|' + SAVE_SALT), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode(SAVE_SALT + '|' + cfg.id), iterations: 50000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey', 'encrypt', 'decrypt']);
  }
  async function buildSave() {
    if (!cfg || !ses) throw new Error('WYZ.start(name) was never called');
    if (!saver) throw new Error('WYZ.saveable({ get, set }) was never called');
    if (result) throw new Error('This run is finished — nothing left to save');
    needSubtle();
    var el = elapsed(), saved = new Date();
    var payload = {
      kit: KIT, kind: 'save',
      lesson: { id: cfg.id, title: cfg.title, version: cfg.version, course: cfg.course },
      student: { name: ses.name },
      started: ses.started, saved: saved.toISOString(),
      seconds: el.seconds, activeSeconds: el.activeSeconds,
      n: ses.saves + 1,
      summary: saver.summary ? (saver.summary() || null) : null,
      state: JSON.parse(JSON.stringify(saver.get())),
      events: ses.events,
      resumes: ses.resumes,
    };
    var hash = await crypto.subtle.digest('SHA-256', enc.encode(JSON.stringify(payload)));
    var id = badgeFrom(hash);
    payload.id = id;
    var header = { wyz: 1, kind: 'save', kit: KIT, lesson: cfg.id, title: cfg.title, student: ses.name, saved: payload.saved, id: id };
    var aes = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv, additionalData: enc.encode(JSON.stringify(header)) }, aes, enc.encode(JSON.stringify(payload)));
    var sk = await studentKey(ses.name);
    var kiv = crypto.getRandomValues(new Uint8Array(12));
    var skey = await crypto.subtle.wrapKey('raw', aes, sk, { name: 'AES-GCM', iv: kiv });
    var tjwk = currentTeacherKey(), tkey = null;   // with a teacher key, the teacher can open the save too (partial credit)
    if (tjwk) tkey = await crypto.subtle.wrapKey('raw', aes, await importTeacherKey(tjwk), { name: 'RSA-OAEP' });
    var envelope = {};
    for (var k in header) envelope[k] = header[k];
    envelope.key = b64(skey); envelope.kiv = b64(kiv); if (tkey) envelope.tkey = b64(tkey); envelope.iv = b64(iv); envelope.data = b64(data);
    return { id: id, filename: 'WYZ-SAVE_' + cfg.id + '_' + slug(ses.name) + '_' + stamp(saved) + '.wyzsave', text: JSON.stringify(envelope), envelope: envelope, payload: payload };
  }
  async function save() {
    var s = await buildSave();
    ses.saves = s.payload.n;
    lastSave = s;
    log('save', { id: s.id });
    if (saver.autosave) { try { localStorage.setItem(localKey(), s.text); } catch (e) {} }
    return { id: s.id, filename: s.filename, text: s.text };
  }
  function downloadSave() { if (!lastSave) throw new Error('Nothing saved yet — call WYZ.save first'); return downloadBlob(lastSave.text, lastSave.filename); }
  async function copySave() { if (!lastSave) throw new Error('Nothing saved yet — call WYZ.save first'); return copyText(lastSave.text); }

  var CRYPTO_FIELDS = { key: 1, kiv: 1, tkey: 1, iv: 1, data: 1, keep: 1, keepIv: 1 };
  function headerOf(env) { var h = {}; for (var k in env) if (!CRYPTO_FIELDS[k]) h[k] = env[k]; return h; }
  /* Open the student-readable part of a finished result file (sealed with finish({ keep })). */
  async function open(input) {
    if (!cfg) throw new Error('Call WYZ.lesson({...}) first');
    needSubtle();
    var env = parseEnvelope(input);
    if (!env || env.wyz !== 1 || !(env.data || env.keep)) throw new Error('That is not a result file.');
    if (env.kind === 'save') throw new Error('That is a save file, not a result.');
    if (env.lesson !== cfg.id) throw new Error('That result is from a different lesson (' + esc(env.title || env.lesson) + ').');
    if (!env.keep) throw new Error('That result file has no student copy inside it (it was made before this lesson kept one).');
    try {
      var sk = await studentKey(env.student);
      var plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(env.keepIv), additionalData: enc.encode(JSON.stringify(headerOf(env))) }, sk, b64d(env.keep));
      return { keep: JSON.parse(dec.decode(plain)), student: env.student, finished: env.finished, badge: env.badge };
    } catch (e) {
      throw new Error('Could not open that result file: it was changed after it was made.');
    }
  }
  function parseEnvelope(input) {
    if (input && typeof input === 'object') return input;
    var t = String(input || '').trim();
    var i = t.indexOf('{"wyz"'); if (i > 0) t = t.slice(i);
    try { return JSON.parse(t); } catch (e) { throw new Error('That is not a save file or save code.'); }
  }
  /* Open a save made by this lesson and hand its state to the lesson. */
  async function restore(input) {
    if (!cfg) throw new Error('Call WYZ.lesson({...}) first');
    if (!saver) throw new Error('WYZ.saveable({ get, set }) was never called');
    needSubtle();
    var env = parseEnvelope(input);
    if (!env || env.wyz !== 1 || !env.data) throw new Error('That is not a save file or save code.');
    if (env.kind !== 'save') throw new Error('That is a finished result file, not a save. Results can\'t be resumed.');
    if (env.lesson !== cfg.id) throw new Error('That save is from a different lesson (' + esc(env.title || env.lesson) + ').');
    var header = headerOf(env);
    var payload;
    try {
      var sk = await studentKey(env.student);
      var aes = await crypto.subtle.unwrapKey('raw', b64d(env.key), sk, { name: 'AES-GCM', iv: b64d(env.kiv) }, { name: 'AES-GCM' }, false, ['decrypt']);
      var plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(env.iv), additionalData: enc.encode(JSON.stringify(header)) }, aes, b64d(env.data));
      payload = JSON.parse(dec.decode(plain));
    } catch (e) {
      throw new Error('Could not open that save. It was changed after it was made, or it belongs to a different lesson.');
    }
    if (payload.id !== env.id) throw new Error('Could not open that save: its id does not match its contents.');
    /* rebuild the session so the clock keeps counting from where it stopped */
    var now = Date.now();
    ses = {
      name: payload.student.name, started: payload.started,
      t0: now - Number(payload.seconds || 0) * 1000, active: Number(payload.activeSeconds || 0),
      events: Array.isArray(payload.events) ? payload.events : [],
      resumes: (Array.isArray(payload.resumes) ? payload.resumes : []).concat([{ id: payload.id, savedAt: payload.saved, savedSeconds: payload.seconds, savedEvents: (payload.events || []).length, n: payload.n, version: payload.lesson && payload.lesson.version, resumedAt: new Date(now).toISOString() }]),
      saves: Number(payload.n || 0),
    };
    result = null; lastSave = null;
    clearInterval(ticker);
    ticker = setInterval(function () { if (document.visibilityState === 'visible') ses.active += 1; }, 1000);
    log('resume', { id: payload.id, savedAt: payload.saved });
    saver.set(payload.state);
    return { id: payload.id, name: ses.name, savedAt: payload.saved, seconds: payload.seconds, summary: payload.summary || null, resumes: ses.resumes.length };
  }
  function localSave() {
    if (!cfg) return null;
    try {
      var t = localStorage.getItem(localKey()); if (!t) return null;
      var env = JSON.parse(t);
      if (!env || env.kind !== 'save' || env.lesson !== cfg.id) return null;
      return { id: env.id, student: env.student, savedAt: env.saved, text: t };
    } catch (e) { return null; }
  }
  function resumeLocal() { var l = localSave(); if (!l) return Promise.reject(new Error('No save in this browser.')); return restore(l.text); }

  /* ======================================================================
     TEAMS
     A team is a room on the Wyzcon API with a join code. Joining happens on
     the intro screen (REST); once the student presses Start the kit opens a
     websocket to the room and from then on:
       - every WYZ.log is also sent to the room (tagged with the member)
       - after any log, the lesson's get() state is shared (debounced); when a
         teammate's state arrives, set() is called here, so every screen shows
         the same thing. Last write wins; a write based on an old version
         gets the current state back instead.
       - presence, the team's progress (summary()) and the class leaderboard
         feed the status board
       - finish() seals ONE file for the team, posts it, and every member's
         kit receives it and can download it
     ====================================================================== */
  var SOCK = null, sockTimer = null, sockTries = 0, heartTimer = null, stateTimer = null, pollTimer = null, applying = false, lastShared = '';
  var feed = [];            // last few events from the room, for the board
  var openAssignments = null;  // for this lesson, from the API (null = not asked yet)
  var boardEls = [];        // every element showing the board (inline + floating)
  var teamCardEl = null;

  function teamKey() { return 'wyz:team:' + (cfg ? cfg.id : ''); }
  function teamOn() { return !!(cfg && cfg.team !== false && HAS_API); }
  function api(path, opts) {
    opts = opts || {};
    var init = { method: opts.method || 'GET', headers: { 'Accept': 'application/json' }, credentials: 'omit', mode: 'cors' };
    if (opts.body !== undefined) { init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(opts.body); }
    return fetch(API + '/api' + path, init).then(function (r) {
      return r.text().then(function (t) {
        var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
        if (!r.ok) { var msg = (j && (j.detail || j.non_field_errors || firstError(j))) || ('Request failed (' + r.status + ')'); var err = new Error(Array.isArray(msg) ? msg[0] : msg); err.status = r.status; throw err; }
        return j;
      });
    });
  }
  function firstError(j) { if (!j || typeof j !== 'object') return null; for (var k in j) { var v = j[k]; return (Array.isArray(v) ? v[0] : v); } return null; }

  function setTeam(data) {
    var t = data.team || {};
    team = {
      code: t.code, name: t.name, token: data.token, you: data.member, members: t.members || [],
      assignment: data.assignment || null, version: t.version || 0, state: t.state === undefined ? null : t.state,
      leaderboard: data.leaderboard || null, status: t.status, progress: t.progress || null,
      startedAt: t.startedAt, elapsedSeconds: t.elapsedSeconds || 0, connected: false, submitted: t.status === 'submitted',
    };
    try { sessionStorage.setItem(teamKey(), JSON.stringify({ code: team.code, token: team.token, name: team.you && team.you.name })); } catch (e) {}
    renderTeamCard(); renderBoards();
    return team;
  }
  function forgetTeam() {
    try { sessionStorage.removeItem(teamKey()); } catch (e) {}
    closeSocket();
    team = null; feed = [];
    Object.keys(peers).forEach(function (id) { var pm = peers[id].member; delete peers[id]; firePeer(pm, null); });
    renderTeamCard(); renderBoards();
  }

  /* On load: a code in the URL, or a team this browser joined earlier (a refresh). */
  function teamBoot() {
    if (!teamOn()) return;
    var saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(teamKey()) || 'null'); } catch (e) {}
    if (saved && saved.code && saved.token) {
      api('/teams/' + saved.code + '/?token=' + encodeURIComponent(saved.token)).then(function (d) {
        setTeam(d);
        if (ses) teamStarted();   // already started (hot reload of the kit) — unlikely, harmless
      }).catch(function () { try { sessionStorage.removeItem(teamKey()); } catch (e) {} renderTeamCard(); });
    }
    api('/assignments/open/?lesson=' + encodeURIComponent(cfg.id)).then(function (list) {
      openAssignments = Array.isArray(list) ? list : [];
      renderTeamCard();
    }).catch(function () { openAssignments = []; renderTeamCard(); });
  }

  function createTeam(assignmentId, name, teamName, role) {
    return api('/teams/', { method: 'POST', body: { assignment: assignmentId, name: name, team: teamName || '', role: role || '' } }).then(setTeam);
  }
  function joinTeam(code, name, role) {
    var saved = null; try { saved = JSON.parse(sessionStorage.getItem(teamKey()) || 'null'); } catch (e) {}
    var body = { code: code, name: name, role: role || '' };
    if (saved && saved.token) body.token = saved.token;
    return api('/teams/join/', { method: 'POST', body: body }).then(setTeam);
  }
  function leaveTeam() {
    if (!team) return Promise.resolve();
    var t = team;
    forgetTeam();
    return api('/teams/' + t.code + '/leave/', { method: 'POST', body: { token: t.token } }).catch(function () {});
  }

  /* Start pressed while in a team: use the team clock, connect, apply the shared state. */
  function teamStarted() {
    if (!team || !ses) return;
    if (team.you && normName(team.you.name).toLowerCase() !== ses.name.toLowerCase()) {
      ses.events.push({ t: 0, type: 'name-mismatch', typed: ses.name, member: team.you.name });
      ses.name = team.you.name;   // the file is the team's; the member name is what the room knows
    }
    ses.t0 = Date.now() - Number(team.elapsedSeconds || 0) * 1000;
    ses.started = team.startedAt || ses.started;
    openSocket();
    if (team.state != null && saver) {
      var s = team.state;
      setTimeout(function () { applyState(s); }, 0);   // after the lesson's own Start handler has rendered
    }
  }

  function applyState(state) {
    if (!saver) return;
    applying = true;
    try {
      lastShared = JSON.stringify(state);
      var incoming = JSON.parse(lastShared);
      if (saver.merge) saver.merge(incoming);
      else if (worldReg) { mergeInto(saver.get(), incoming); if (worldReg.refresh) worldReg.refresh(); try { document.dispatchEvent(new CustomEvent('wyz:merged', { detail: incoming })); } catch (e2) {} }
      else saver.set(incoming);
    } catch (e) { console.warn('WYZ team: could not apply shared state', e); }
    applying = false;
    renderBoards();
  }

  function openSocket() {
    if (!team || SOCK) return;
    var url = WS_API + '/ws/team/' + team.code + '/?token=' + encodeURIComponent(team.token);
    var ws;
    try { ws = new WebSocket(url); } catch (e) { return; }
    SOCK = ws;
    ws.onopen = function () {
      sockTries = 0; team.connected = true; sendStatus(ses ? 'work' : 'intro'); renderBoards();
      clearInterval(heartTimer); heartTimer = setInterval(function () { send({ type: 'heartbeat', activeSeconds: ses ? ses.active : 0 }); }, 15000);
      /* changes a lesson makes without logging (a "Next" button, a slider) still reach the team */
      clearInterval(pollTimer); pollTimer = setInterval(function () { if (!applying && !stateTimer) shareState(true); }, 2500);
      /* my position again every few seconds, so a teammate who reconnects sees me */
      clearInterval(posKeepTimer); posKeepTimer = setInterval(function () { if (lastPos) sendPosNow(lastPos); expirePeers(); }, 4000);
      if (lastPos) sendPosNow(lastPos);
    };
    ws.onmessage = function (ev) { var m; try { m = JSON.parse(ev.data); } catch (e) { return; } onRoom(m); };
    ws.onclose = function (ev) {
      if (SOCK === ws) SOCK = null;
      clearInterval(heartTimer);
      if (team) team.connected = false;
      renderBoards();
      if (!team || ev.code === 4401 || ev.code === 4403 || ev.code === 4404) return;
      var wait = Math.min(15000, 1000 * Math.pow(2, sockTries++));
      clearTimeout(sockTimer); sockTimer = setTimeout(openSocket, wait);
    };
    ws.onerror = function () {};
  }
  function closeSocket() { clearTimeout(sockTimer); clearInterval(heartTimer); clearInterval(pollTimer); clearInterval(posKeepTimer); clearTimeout(stateTimer); clearTimeout(posTimer); stateTimer = null; posTimer = null; if (SOCK) { var s = SOCK; SOCK = null; try { s.close(); } catch (e) {} } }
  function send(m) { if (SOCK && SOCK.readyState === 1) { try { SOCK.send(JSON.stringify(m)); return true; } catch (e) {} } return false; }
  function sendStatus(phase) { send({ type: 'status', phase: phase }); }

  function onRoom(m) {
    if (!team) return;
    switch (m.type) {
      case 'hello':
        team.members = m.members || team.members; team.leaderboard = m.leaderboard || team.leaderboard;
        if (m.team) { team.name = m.team.name || team.name; team.status = m.team.status; team.progress = m.team.progress || team.progress; }
        if (m.version > team.version && m.state != null) { team.version = m.version; team.state = m.state; if (ses) applyState(m.state); }
        else team.version = Math.max(team.version, m.version || 0);
        break;
      case 'presence':
        team.members = m.members || team.members; if (m.status) team.status = m.status;
        (team.members || []).forEach(function (mem) { if ((!mem.online || mem.leftAt) && peers[mem.id]) { delete peers[mem.id]; firePeer(mem, null); } });
        if (lastPos) sendPosNow(lastPos);   // a newcomer needs to see where I am
        break;
      case 'pos':
        if (m.member && team.you && m.member.id !== team.you.id) {
          var pd = {}; for (var pk in m) if (pk !== 'type' && pk !== 'member') pd[pk] = m[pk];
          peers[m.member.id] = { member: m.member, data: pd, at: Date.now() };
          firePeer(m.member, pd);
        }
        return;   // positions don't redraw the board
      case 'event':
        if (!(m.member && team.you && m.member.id === team.you.id)) pushFeed(m);
        break;
      case 'state':
        if (m.by && team.you && m.by.id === team.you.id && !m.stale) { team.version = m.version; team.progress = m.summary || team.progress; break; }
        team.version = m.version; team.state = m.state; team.progress = m.summary || team.progress;
        if (ses && m.state != null) applyState(m.state);
        if (m.stale) pushFeed({ member: { name: 'Team' }, kind: 'synced', data: null, at: new Date().toISOString() });
        break;
      case 'leaderboard': team.leaderboard = m.teams; break;
      case 'submitted': onTeamSubmitted(m); break;
      case 'closed': pushFeed({ member: { name: 'Teacher' }, kind: 'closed', data: { reason: m.reason } }); team.status = 'closed'; closeSocket(); break;
      case 'error': console.warn('WYZ team:', m.detail); break;
    }
    renderBoards();
  }
  function pushFeed(m) { feed.push({ who: m.member ? m.member.name : '', kind: m.kind, data: m.data, at: m.at || new Date().toISOString() }); if (feed.length > 8) feed.shift(); }

  /* Called by log(): stream the event, then share the state a moment later. */
  function teamLogged(e) {
    if (!team || !ses || applying) return;
    send({ type: 'event', t: e.t, kind: e.type, data: eventData(e), activeSeconds: ses.active });
    if (e.type === 'start') sendStatus('work');
    scheduleShare();
  }
  function eventData(e) { var d = {}; for (var k in e) if (k !== 't' && k !== 'type' && k !== 'who') d[k] = e[k]; return d; }
  function scheduleShare() {
    if (!team || !saver || !ses || result || team.submitted) return;
    clearTimeout(stateTimer);
    stateTimer = setTimeout(function () { stateTimer = null; shareState(); }, 400);
  }
  function shareState(onlyIfChanged) {
    if (!team || !saver || !ses || applying || result || team.submitted) return;
    var json; try { json = JSON.stringify(saver.shared ? saver.shared() : worldReg ? stripWorld(saver.get()) : saver.get()); } catch (e) { return; }
    if (json === undefined || (onlyIfChanged && json === lastShared)) return;
    lastShared = json;
    var state = JSON.parse(json);
    var summary = null; try { summary = saver.summary ? saver.summary() : null; } catch (e) {}
    team.state = state; if (summary) team.progress = summary;
    send({ type: 'state', version: team.version, state: state, summary: summary });
  }

  function teamForFile() {
    return {
      code: team.code, name: team.name, assignment: team.assignment ? { id: team.assignment.id, title: team.assignment.title } : null,
      submittedBy: team.you ? team.you.name : null, version: team.version,
      members: (team.members || []).map(function (m) { return { name: m.name, role: m.role || null, joinedAt: m.joinedAt, leftAt: m.leftAt || null, events: m.events, activeSeconds: m.activeSeconds }; }),
    };
  }
  async function teamSubmit(envelope, payload) {
    if (!team) return;
    var summary = { earned: payload.score.earned, possible: payload.score.possible, percent: payload.score.percent, tier: payload.tier, seconds: payload.seconds, activeSeconds: payload.activeSeconds };
    try {
      await api('/teams/' + team.code + '/submit/', { method: 'POST', body: { token: team.token, envelope: envelope, summary: summary } });
      team.submitted = true; team.status = 'submitted';
    } catch (e) {
      /* the file is still good; the student submits it by hand */
      ses.events.push({ t: 0, type: 'team-submit-failed', error: String(e.message || e) });
      throw new Error('Your result file is ready, but it could not be sent to your team\'s room (' + (e.message || e) + '). Download it and turn it in to your teacher.');
    }
    sendStatus('end');
    renderBoards();
  }
  /* A teammate finished: everyone gets the same file. */
  function onTeamSubmitted(m) {
    team.submitted = true; team.status = 'submitted';
    pushFeed({ member: m.by, kind: 'submitted', data: { badge: m.badge }, at: m.at });
    if (!result && m.envelope) {
      var env = m.envelope;
      result = { badge: env.badge, filename: 'WYZ_' + env.lesson + '_TEAM-' + slug(env.teamName || team.name) + '_' + stamp(new Date(env.finished || Date.now())) + '.wyz', text: JSON.stringify(env), payload: null, byTeammate: m.by ? m.by.name : null };
      clearInterval(ticker); clearTimeout(autoTimer); clearLocalSave();
    }
  }

  /* ---------- peers (live positions) ---------- */
  function firePeer(member, data) { peerCbs.forEach(function (cb) { try { cb(member, data); } catch (e) { console.warn('WYZ onPeer callback failed', e); } }); }
  function expirePeers() {
    var now = Date.now();
    Object.keys(peers).forEach(function (id) { if (now - peers[id].at > 15000) { var pm = peers[id].member; delete peers[id]; firePeer(pm, null); } });
  }
  function sendPosNow(data) { lastPos = data; var m = { type: 'pos' }; for (var k in data) m[k] = data[k]; send(m); }
  /* coalesced: the last position in any 80 ms window is the one that goes out */
  function sendPos(data) {
    if (!team || !data) return WYZ;
    posPending = data;
    if (!posTimer) posTimer = setTimeout(function () { posTimer = null; var d = posPending; posPending = null; if (d) sendPosNow(d); }, 80);
    return WYZ;
  }
  function onPeer(cb) {
    if (typeof cb !== 'function') return function () {};
    peerCbs.push(cb);
    Object.keys(peers).forEach(function (id) { cb(peers[id].member, peers[id].data); });   // catch up
    return function () { var i = peerCbs.indexOf(cb); if (i >= 0) peerCbs.splice(i, 1); };
  }
  var WORLD_PRIVATE = ['map', 'x', 'y', 'facing', 'look', 'visited', 'steps', 'cars', 'driving'];
  function registerWorld(o) {
    if (!o || typeof o.state !== 'function') return WYZ;
    worldReg = { state: o.state, refresh: o.refresh || null, privateKeys: o.privateKeys || WORLD_PRIVATE };
    return WYZ;
  }
  /* a deep copy of the lesson state with the world's private keys left out */
  function stripWorld(full) {
    var ws = worldReg && worldReg.state();
    var priv = (worldReg && worldReg.privateKeys) || WORLD_PRIVATE;
    function copy(v) {
      if (v === null || typeof v !== 'object') return v;
      if (Array.isArray(v)) return v.map(copy);
      var out = {};
      for (var k in v) { if (v === ws && priv.indexOf(k) >= 0) continue; out[k] = copy(v[k]); }
      return out;
    }
    return copy(full);
  }
  /* Merge `incoming` into `target` in place. Objects recurse; arrays fill element by element;
     a value in incoming replaces the local one, but a missing/null incoming value never erases
     a local one. Returns target. Used for team state so two students' work adds up. */
  function mergeInto(target, incoming) {
    if (target === null || typeof target !== 'object' || incoming === null || typeof incoming !== 'object') return target;
    if (Array.isArray(target) && Array.isArray(incoming)) {
      for (var i = 0; i < incoming.length; i++) {
        var iv = incoming[i];
        if (iv == null) continue;
        if (typeof iv === 'object' && target[i] && typeof target[i] === 'object') mergeInto(target[i], iv);
        else target[i] = iv;
      }
      return target;
    }
    for (var k in incoming) {
      var v = incoming[k];
      if (v == null) { if (!(k in target)) target[k] = v; continue; }
      if (typeof v === 'object' && target[k] && typeof target[k] === 'object' && Array.isArray(v) === Array.isArray(target[k])) mergeInto(target[k], v);
      else target[k] = (typeof v === 'object') ? JSON.parse(JSON.stringify(v)) : v;
    }
    return target;
  }

  /* ---------- team UI: the intro card ---------- */
  function nameField() { return document.querySelector('#name, input[name="name"], input[name="student"], #student-name, #fullname'); }
  function roleOptions(sel) { return ['', 'Programmer', 'Presenter', 'Project Manager'].map(function (r) { return '<option value="' + esc(r) + '"' + (r === sel ? ' selected' : '') + '>' + (r || 'Role (optional)') + '</option>'; }).join(''); }

  function teamUI(el) {
    el = elOf(el, 'WYZ.teamUI');
    teamCardEl = el;
    renderTeamCard();
    return WYZ;
  }
  function renderTeamCard() {
    var el = teamCardEl;
    if (!el || !teamOn()) { if (el) el.innerHTML = ''; return; }
    injectCss();
    var hasAssignments = openAssignments && openAssignments.length > 0;
    var urlCode = (QS.team || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (urlCode.length === 6) urlCode = urlCode.slice(0, 3) + '-' + urlCode.slice(3);
    var wantsTeam = !!(team || urlCode || QS.assignment || hasAssignments);
    if (!wantsTeam) { el.innerHTML = ''; return; }   // nothing posted for this lesson: stay out of the way
    var nf = nameField(), typed = nf ? normName(nf.value) : '';
    if (team) {
      var mem = (team.members || []).filter(function (m) { return !m.leftAt; });
      el.innerHTML = '<div class="wyz-card wyz-team">'
        + '<h3>Your team: ' + esc(team.name) + '</h3>'
        + '<p class="wyz-sub">' + (team.assignment ? esc(team.assignment.title) + ' · ' : '') + 'Team code <code class="wyz-code">' + esc(team.code) + '</code> <button type="button" class="wyz-btn wyz-alt wyz-sm wyz-team-copy">Copy code</button></p>'
        + '<div class="wyz-members">' + mem.map(function (m) { return '<span class="wyz-member' + (m.online ? ' on' : '') + (team.you && m.id === team.you.id ? ' me' : '') + '"><i></i>' + esc(m.name) + (m.role ? ' <small>' + esc(m.role) + '</small>' : '') + '</span>'; }).join('') + '</div>'
        + '<p class="wyz-sub">' + (team.submitted ? 'This team has already turned in its result.' : 'Share the code with your teammates. When everyone is in, press <b>Start</b>: you all see the same lesson, live. You can also start now and they can join as you go.') + '</p>'
        + '<div class="wyz-actions"><button type="button" class="wyz-btn wyz-alt wyz-sm wyz-team-leave">Leave this team</button></div>'
        + '<p class="wyz-status" aria-live="polite"></p></div>';
      el.querySelector('.wyz-team-copy').onclick = function () { copyText(team.code).then(function (ok) { var s = el.querySelector('.wyz-status'); s.className = 'wyz-status ' + (ok ? 'ok' : 'bad'); s.textContent = ok ? 'Code copied.' : 'Copy failed — read it out: ' + team.code; }); };
      el.querySelector('.wyz-team-leave').onclick = function () { if (ses) { if (!confirm('Leave the team? Your teammates keep going without you.')) return; } leaveTeam(); };
      if (nf && team.you && !typed) nf.value = team.you.name;
      return;
    }
    var pick = '';
    if (hasAssignments) {
      var pre = QS.assignment || '';
      pick = openAssignments.length === 1
        ? '<input type="hidden" class="wyz-team-asg" value="' + esc(openAssignments[0].id) + '">'
        : '<select class="wyz-team-asg" aria-label="Assignment">' + openAssignments.map(function (a) { return '<option value="' + esc(a.id) + '"' + (a.id === pre ? ' selected' : '') + '>' + esc(a.title) + (a.klass ? ' — ' + esc(a.klass) : '') + '</option>'; }).join('') + '</select>';
    }
    var single = hasAssignments && openAssignments.every(function (a) { return !a.groupMode; });
    el.innerHTML = '<div class="wyz-card wyz-team">'
      + '<h3>' + (single ? 'Join the assignment' : 'Work as a team') + '</h3>'
      + '<p class="wyz-sub">' + (hasAssignments ? esc(openAssignments[0].title) + (openAssignments.length > 1 ? ' and ' + (openAssignments.length - 1) + ' more' : '') + ' is open for this lesson. ' : '') + (single ? 'Your teacher will see your progress live.' : 'One of you makes the team and shares the code; the others join with it. Everyone sees the same screen, and the team turns in one result.') + '</p>'
      + '<div class="wyz-resume-row"><input type="text" class="wyz-team-name" placeholder="Your full name" value="' + esc(typed) + '" aria-label="Your full name" autocomplete="off"><select class="wyz-team-role" aria-label="Role">' + roleOptions('') + '</select></div>'
      + (single ? '' : '<div class="wyz-resume-row"><input type="text" class="wyz-team-code" placeholder="Team code, like K7P-3QX" value="' + esc(urlCode) + '" maxlength="7" aria-label="Team code" autocomplete="off" spellcheck="false"><button type="button" class="wyz-btn wyz-sm wyz-team-join">Join team</button></div>')
      + (hasAssignments ? '<div class="wyz-resume-row">' + pick + (single ? '' : '<input type="text" class="wyz-team-team" placeholder="Team name (optional)" maxlength="60" aria-label="Team name">') + '<button type="button" class="wyz-btn wyz-alt wyz-sm wyz-team-create">' + (single ? 'Join' : 'Create a team') + '</button></div>' : '<p class="wyz-sub">No team assignment is posted for this lesson right now; you can still join a team with a code.</p>')
      + '<p class="wyz-status" aria-live="polite"></p></div>';
    var status = el.querySelector('.wyz-status');
    var nameIn = el.querySelector('.wyz-team-name'), roleIn = el.querySelector('.wyz-team-role');
    function myName() { var n = normName(nameIn.value); if (n.length < 2) { status.className = 'wyz-status bad'; status.textContent = 'Type your full name first.'; nameIn.focus(); return null; } if (nf) nf.value = n; return n; }
    function fail(e) { status.className = 'wyz-status bad'; status.textContent = e && e.message ? e.message : String(e); }
    var jb = el.querySelector('.wyz-team-join');
    if (jb) jb.onclick = function () { var n = myName(); if (!n) return; var c = el.querySelector('.wyz-team-code').value; if (!c.trim()) { fail(new Error('Enter the team code your teammate shared.')); return; } status.className = 'wyz-status'; status.textContent = 'Joining…'; joinTeam(c, n, roleIn.value).then(function () { renderTeamCard(); }).catch(fail); };
    var cb = el.querySelector('.wyz-team-create');
    if (cb) cb.onclick = function () { var n = myName(); if (!n) return; var a = el.querySelector('.wyz-team-asg').value; var tn = el.querySelector('.wyz-team-team'); status.className = 'wyz-status'; status.textContent = 'Making your team…'; createTeam(a, n, tn ? tn.value : '', roleIn.value).then(function () { renderTeamCard(); }).catch(fail); };
    if (nf) nf.addEventListener('input', function () { if (!team) nameIn.value = nf.value; });
    if (urlCode && jb && typed) jb.focus();
  }

  /* ---------- team UI: the status board ---------- */
  function boardUI(el) {
    el = elOf(el, 'WYZ.boardUI');
    if (boardEls.indexOf(el) < 0) boardEls.push(el);
    renderBoards();
    return WYZ;
  }
  function fmtEvent(f) {
    var bits = [];
    if (f.data && typeof f.data === 'object') for (var k in f.data) { var v = f.data[k]; if (v == null || typeof v === 'object') continue; bits.push(k + ' ' + String(v).slice(0, 18)); if (bits.length >= 3) break; }
    return esc(f.who ? f.who + ' · ' : '') + '<b>' + esc(f.kind) + '</b>' + (bits.length ? ' <span>' + esc(bits.join(', ')) + '</span>' : '');
  }
  function boardHtml() {
    if (!team) return '';
    var p = team.progress || {}, pct = p.possible ? Math.round(100 * (p.earned || 0) / p.possible) : null;
    var mem = (team.members || []).filter(function (m) { return !m.leftAt; });
    var lb = team.leaderboard;
    var html = '<div class="wyz-board-head"><span><b>' + esc(team.name) + '</b> <code>' + esc(team.code) + '</code></span><span class="wyz-conn ' + (team.connected ? 'on' : '') + '">' + (team.submitted ? 'Submitted' : team.connected ? 'Live' : 'Reconnecting…') + '</span></div>'
      + '<div class="wyz-members">' + mem.map(function (m) { return '<span class="wyz-member' + (m.online ? ' on' : '') + (team.you && m.id === team.you.id ? ' me' : '') + '" title="' + esc(m.events) + ' actions"><i></i>' + esc(m.name.split(' ')[0]) + (m.role ? ' <small>' + esc(m.role) + '</small>' : '') + '<em>' + esc(m.events) + '</em></span>'; }).join('') + '</div>';
    if (pct != null || p.label) html += '<div class="wyz-prog"><div class="wyz-prog-bar"><i style="width:' + (pct || 0) + '%"></i></div><span>' + (pct != null ? esc(p.earned) + ' / ' + esc(p.possible) + ' (' + pct + '%)' : '') + (p.label ? ' · ' + esc(p.label) : '') + '</span></div>';
    if (lb && lb.length) {
      html += '<table class="wyz-lb"><thead><tr><th>#</th><th>Team</th><th>Progress</th><th></th></tr></thead><tbody>' + lb.slice(0, 10).map(function (r, i) {
        var mine = r.name === team.name;
        return '<tr' + (mine ? ' class="me"' : '') + '><td>' + (i + 1) + '</td><td>' + esc(r.name) + ' <small>' + esc(r.online) + '/' + esc(r.members) + ' on</small></td><td>' + (r.percent != null ? esc(r.percent) + '%' : '—') + (r.label ? ' <small>' + esc(r.label) + '</small>' : '') + '</td><td>' + (r.status === 'submitted' ? '✓ done' : r.status === 'working' ? 'working' : '') + '</td></tr>';
      }).join('') + '</tbody></table>';
    }
    if (feed.length) html += '<ul class="wyz-feed">' + feed.slice().reverse().map(function (f) { return '<li>' + fmtEvent(f) + '</li>'; }).join('') + '</ul>';
    if (team.submitted && result) html += '<div class="wyz-actions"><button type="button" class="wyz-btn wyz-sm wyz-board-dl">Download the team\'s result file</button></div><p class="wyz-sub">' + (result.byTeammate ? esc(result.byTeammate) + ' turned the team in. ' : '') + 'Code <code>' + esc(result.badge) + '</code>. Turn it in to your teacher (every member can turn in the same file).</p>';
    return html;
  }
  function renderBoards() {
    var html = boardHtml();
    boardEls.forEach(function (el) {
      if (!document.body.contains(el)) return;
      el.innerHTML = html ? '<div class="wyz-card wyz-board">' + html + '</div>' : '';
      var b = el.querySelector('.wyz-board-dl'); if (b) b.onclick = function () { download(); };
    });
    renderFloat(html);
  }
  var floatEl = null, floatOpen = true;
  /* when a lesson puts part of itself full screen (a world), the panel has to live inside that element to stay visible */
  document.addEventListener('fullscreenchange', function () { if (floatEl) (document.fullscreenElement || document.body).appendChild(floatEl); });
  function renderFloat(html) {
    if (!html || !ses) { if (floatEl) floatEl.style.display = 'none'; return; }
    if (!floatEl) {
      injectCss();
      floatEl = document.createElement('div'); floatEl.className = 'wyz-float'; floatEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(floatEl);
    }
    floatEl.style.display = '';
    var pct = team && team.progress && team.progress.possible ? Math.round(100 * (team.progress.earned || 0) / team.progress.possible) : null;
    var online = (team.members || []).filter(function (m) { return m.online && !m.leftAt; }).length;
    floatEl.innerHTML = '<button type="button" class="wyz-float-tab"><i class="' + (team.connected ? 'on' : '') + '"></i>Team · ' + online + ' online' + (pct != null ? ' · ' + pct + '%' : '') + (team.submitted ? ' · submitted' : '') + '<span>' + (floatOpen ? '▾' : '▴') + '</span></button>'
      + '<div class="wyz-float-body"' + (floatOpen ? '' : ' hidden') + '><div class="wyz-card wyz-board">' + html + '</div></div>';
    floatEl.querySelector('.wyz-float-tab').onclick = function () { floatOpen = !floatOpen; renderFloat(html); };
    var b = floatEl.querySelector('.wyz-board-dl'); if (b) b.onclick = function () { download(); };
  }

  /* ---------- the standard end screen ---------- */
  var CSS = '.wyz-card{--wyz-ink:#1e1b4b;--wyz-mute:#5b6485;--wyz-line:#d9d6ee;--wyz-accent:var(--wyz-color,#7c3aed);--wyz-ok:#1f7a3d;--wyz-bad:#b3261e;'
    + 'font-family:"IBM Plex Sans","Segoe UI",system-ui,sans-serif;color:var(--wyz-ink);background:#fff;border:1px solid var(--wyz-line);border-left:6px solid var(--wyz-accent);border-radius:12px;padding:20px 22px;margin:20px 0;line-height:1.45}'
    + '.wyz-card *{box-sizing:border-box}.wyz-head{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:13px;color:var(--wyz-mute)}.wyz-head b{color:var(--wyz-accent)}'
    + '.wyz-name{font-size:22px;font-weight:700;margin:6px 0 2px}.wyz-score{font-size:15px;margin:0 0 12px}.wyz-score b{font-size:28px;font-weight:700}.wyz-score .wyz-tier{display:inline-block;margin-left:8px;padding:2px 10px;border-radius:999px;background:var(--wyz-accent);color:#fff;font-size:13px;font-weight:600;vertical-align:middle}'
    + '.wyz-facts{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:0 0 14px;font-size:14px}.wyz-facts dt{color:var(--wyz-mute)}.wyz-facts dd{margin:0}.wyz-facts code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:15px;letter-spacing:.08em;font-weight:600}'
    + '.wyz-secs{width:100%;border-collapse:collapse;font-size:14px;margin:0 0 14px}.wyz-secs td{padding:5px 0;border-top:1px solid var(--wyz-line)}.wyz-secs td:last-child{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}'
    + '.wyz-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.wyz-btn{font:600 15px "IBM Plex Sans","Segoe UI",system-ui,sans-serif;padding:11px 18px;border-radius:8px;border:2px solid var(--wyz-accent);background:var(--wyz-accent);color:#fff;cursor:pointer}.wyz-btn:hover{filter:brightness(.92)}.wyz-btn.wyz-alt{background:transparent;color:var(--wyz-accent)}.wyz-btn:focus-visible{outline:3px solid #c4b5fd;outline-offset:2px}.wyz-btn:disabled{opacity:.55;cursor:wait}'
    + '.wyz-note{margin:12px 0 0;font-size:13.5px;color:var(--wyz-mute)}.wyz-status{margin:8px 0 0;font-size:14px;min-height:1.4em}.wyz-status.ok{color:var(--wyz-ok)}.wyz-status.bad{color:var(--wyz-bad)}'
    /* save / resume cards */
    + '.wyz-card.wyz-save{border-left-color:var(--wyz-mute)}.wyz-card h3{margin:0 0 4px;font-size:17px}.wyz-card .wyz-sub{margin:0 0 10px;font-size:13.5px;color:var(--wyz-mute)}'
    + '.wyz-resume-local{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 12px;border:1px solid var(--wyz-line);border-radius:8px;margin:0 0 10px;font-size:14px}'
    + '.wyz-resume-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}.wyz-resume-row input[type=file]{font-size:13px;max-width:100%}.wyz-resume-row textarea{flex:1;min-width:200px;min-height:40px;font:13px ui-monospace,Menlo,Consolas,monospace;padding:6px 8px;border:1px solid var(--wyz-line);border-radius:6px;resize:vertical}'
    + '.wyz-btn.wyz-sm{font-size:13.5px;padding:7px 12px}'
    /* teams */
    + '.wyz-card.wyz-team{border-left-color:var(--wyz-accent)}.wyz-code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:17px;font-weight:700;letter-spacing:.12em;padding:2px 8px;border:1px dashed var(--wyz-line);border-radius:6px}'
    + '.wyz-resume-row input[type=text],.wyz-resume-row select{font:14px "IBM Plex Sans","Segoe UI",system-ui,sans-serif;padding:8px 10px;border:1px solid var(--wyz-line);border-radius:6px;min-width:0}.wyz-resume-row input[type=text]{flex:1;min-width:140px}.wyz-team-code{text-transform:uppercase;letter-spacing:.1em;font-family:ui-monospace,Menlo,Consolas,monospace;max-width:170px}'
    + '.wyz-members{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.wyz-member{display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 8px;border:1px solid var(--wyz-line);border-radius:999px;font-size:13.5px;background:#fff}.wyz-member i{width:8px;height:8px;border-radius:50%;background:#c3c9dd}.wyz-member.on i{background:var(--wyz-ok);box-shadow:0 0 0 3px rgba(31,122,61,.15)}.wyz-member.me{border-color:var(--wyz-accent)}.wyz-member small{color:var(--wyz-mute)}.wyz-member em{font-style:normal;font-size:11px;color:var(--wyz-mute);background:var(--wyz-line);border-radius:999px;padding:0 6px}'
    + '.wyz-board{font-size:14px;padding:14px 16px;margin:0}.wyz-board-head{display:flex;justify-content:space-between;gap:10px;align-items:center}.wyz-board-head code{font-size:12px;letter-spacing:.08em;color:var(--wyz-mute)}.wyz-conn{font-size:12px;color:var(--wyz-mute)}.wyz-conn.on{color:var(--wyz-ok)}'
    + '.wyz-prog{display:flex;align-items:center;gap:10px;margin:6px 0 8px;font-size:13px}.wyz-prog-bar{flex:1;height:8px;background:var(--wyz-line);border-radius:999px;overflow:hidden}.wyz-prog-bar i{display:block;height:100%;background:var(--wyz-accent);transition:width .4s}'
    + '.wyz-lb{width:100%;border-collapse:collapse;font-size:13px;margin:4px 0 8px}.wyz-lb th{text-align:left;font-weight:600;color:var(--wyz-mute);padding:2px 4px;border-bottom:1px solid var(--wyz-line)}.wyz-lb td{padding:3px 4px;border-bottom:1px solid var(--wyz-line)}.wyz-lb tr.me td{background:rgba(124,58,237,.07);font-weight:600}.wyz-lb small{color:var(--wyz-mute);font-weight:400}'
    + '.wyz-feed{list-style:none;margin:4px 0 0;padding:0;font-size:12.5px;color:var(--wyz-mute);max-height:120px;overflow:auto}.wyz-feed li{padding:2px 0;border-top:1px dotted var(--wyz-line)}.wyz-feed b{color:var(--wyz-ink);font-weight:600}'
    + '.wyz-float{position:fixed;right:12px;bottom:12px;z-index:9999;width:min(360px,calc(100vw - 24px));font-family:"IBM Plex Sans","Segoe UI",system-ui,sans-serif;color:#1e1b4b}.wyz-float-tab{width:100%;display:flex;align-items:center;gap:8px;font:600 13.5px "IBM Plex Sans","Segoe UI",system-ui,sans-serif;padding:9px 12px;border:1px solid #d3d9ee;border-radius:10px 10px 0 0;background:var(--wyz-color,#7c3aed);color:#fff;cursor:pointer}.wyz-float-tab i{width:8px;height:8px;border-radius:50%;background:#f3b43d}.wyz-float-tab i.on{background:#5ee08a}.wyz-float-tab span{margin-left:auto}.wyz-float-body{background:#fff;border:1px solid #d3d9ee;border-top:0;border-radius:0 0 10px 10px;max-height:min(60vh,520px);overflow:auto;box-shadow:0 14px 40px rgba(16,26,63,.18)}.wyz-float-body .wyz-board{border:0;border-radius:0}'
    + '@media (max-width:480px){.wyz-float{right:6px;bottom:6px}}'
    + '@media print{.wyz-actions,.wyz-note,.wyz-status,.wyz-save,.wyz-float{display:none}}';
  function injectCss() {
    if (document.getElementById('wyz-kit-css')) return;
    var s = document.createElement('style'); s.id = 'wyz-kit-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function elOf(el, what) { if (typeof el === 'string') el = document.querySelector(el); if (!el) throw new Error(what + ' needs an element'); return el; }

  /* Renders the card into `el` and seals the result. Resolves with the result. */
  async function endScreen(el, opts) {
    el = elOf(el, 'WYZ.endScreen');
    injectCss();
    opts = opts || {};
    var elp = elapsed();
    var possible = Number(opts.possible || cfg.possible || 0), earned = Number(opts.earned || 0);
    var pct = possible ? Math.round(100 * earned / possible) : null;
    var secs = (opts.sections || []).map(function (s) {
      var right = s.status != null ? esc(s.status) : (s.possible != null ? esc(s.earned) + ' / ' + esc(s.possible) : esc(s.earned));
      return '<tr><td>' + esc(s.title) + '</td><td>' + right + '</td></tr>';
    }).join('');
    var resumed = ses && ses.resumes.length ? '<dt>Resumed</dt><dd>' + ses.resumes.length + ' time' + (ses.resumes.length === 1 ? '' : 's') + ' from a save</dd>' : '';
    var teamLine = team ? '<dt>Team</dt><dd>' + esc(team.name) + ' <code>' + esc(team.code) + '</code> — ' + esc((team.members || []).filter(function (m) { return !m.leftAt; }).map(function (m) { return m.name; }).join(', ')) + '</dd>' : '';
    var practice = !currentTeacherKey();
    var hasKeep = opts.keep !== undefined && opts.keep !== null;
    var note = practice
      ? 'Practice run: your score is shown here and nothing was sent or stored anywhere. When a teacher assigns this world, you get a result file to turn in.' + (hasKeep ? ' The file below is your own copy of your work, which this world can open again.' : '')
      : (opts.note || (solo && !team ? 'Your result is sent to your teacher when this card appears. It is encrypted: only your teacher can open it. You can also download the file as your own copy.' : team ? 'This is the team\'s result: one file, every member can download it and turn it in. The file is encrypted: only your teacher can open it.' : 'Turn the file in where your teacher asked. If downloads are blocked, copy the code and paste it instead. The file is encrypted: only your teacher can open it.'));
    el.innerHTML = '<div class="wyz-card">'
      + '<div class="wyz-head"><span><b>Wyzcon Worlds</b> ' + (practice ? 'practice run' : 'result') + '</span><span>' + esc(cfg.title) + '</span></div>'
      + '<div class="wyz-name">' + esc(team ? team.name : (ses ? ses.name : '')) + '</div>'
      + '<div class="wyz-score"><b>' + esc(earned) + '</b> / ' + esc(possible) + (pct != null ? ' <span>(' + pct + '%)</span>' : '') + (opts.tier ? '<span class="wyz-tier">' + esc(opts.tier) + '</span>' : '') + '</div>'
      + '<dl class="wyz-facts"><dt>Finished</dt><dd>' + esc(fmtDate(new Date().toISOString())) + '</dd>'
      + '<dt>Time taken</dt><dd>' + esc(fmtDuration(elp.seconds)) + (elp.activeSeconds < elp.seconds - 60 ? ' <span style="color:var(--wyz-mute)">(' + esc(fmtDuration(elp.activeSeconds)) + ' with the tab open)</span>' : '') + '</dd>'
      + resumed + teamLine
      + '<dt>Code</dt><dd><code class="wyz-badge">........</code></dd></dl>'
      + (secs ? '<table class="wyz-secs"><tbody>' + secs + '</tbody></table>' : '')
      + (practice
        ? (hasKeep ? '<div class="wyz-actions"><button type="button" class="wyz-btn wyz-alt wyz-dl" disabled>Download your copy</button></div>' : '')
        : '<div class="wyz-actions"><button type="button" class="wyz-btn wyz-dl" disabled>Download your result file</button><button type="button" class="wyz-btn wyz-alt wyz-copy" disabled>Copy result code</button></div>')
      + '<p class="wyz-note">' + esc(note) + '</p>'
      + '<p class="wyz-status" aria-live="polite">' + (practice ? 'Adding up your score…' : 'Preparing your result file…') + '</p>'
      + '</div>';
    var status = el.querySelector('.wyz-status'), dl = el.querySelector('.wyz-dl'), cp = el.querySelector('.wyz-copy');
    try {
      var r = await finish(opts);
      el.querySelector('.wyz-badge').textContent = r.badge;
      if (r.practice) {
        status.className = 'wyz-status ok'; status.textContent = 'Practice run complete.';
        if (dl) { dl.disabled = false; dl.onclick = function () { try { download(); status.textContent = 'Downloaded ' + r.filename + '.'; } catch (e) { status.className = 'wyz-status bad'; status.textContent = e.message; } }; }
        return r;
      }
      status.textContent = (r.byTeammate ? r.byTeammate + ' turned the team in. ' : '') + 'Ready: ' + r.filename;
      if (solo && !team) {
        var again = function () {
          if (r.sent) { status.className = 'wyz-status ok'; status.textContent = 'Sent to your teacher. Receipt: ' + r.sent.receipt; return; }
          status.className = 'wyz-status bad';
          status.innerHTML = esc('It could not be sent (' + r.sendError + '). ') + '<button type="button" class="wyz-btn wyz-alt wyz-sm wyz-resend">Try again</button> ' + esc('or download the file and hand it in.');
          status.querySelector('.wyz-resend').onclick = async function () { status.textContent = 'Sending…'; await soloSubmit(); again(); };
        };
        again();
      }
      if (team) sendStatus('end');
      dl.disabled = false; cp.disabled = false;
      dl.onclick = function () { try { download(); status.className = 'wyz-status ok'; status.textContent = 'Downloaded ' + r.filename + ' — now turn it in.'; } catch (e) { status.className = 'wyz-status bad'; status.textContent = e.message; } };
      cp.onclick = async function () { var ok = await copyCode(); status.className = 'wyz-status ' + (ok ? 'ok' : 'bad'); status.textContent = ok ? 'Code copied — paste it where your teacher asked.' : 'Copy failed. Use the download instead.'; };
      return r;
    } catch (e) {
      status.className = 'wyz-status bad';
      status.textContent = e.message || String(e);
      throw e;
    }
  }

  /* ---------- the standard resume card (intro screen) ---------- */
  /* opts.onResume(info) runs after a successful restore (the lesson's set() has already run). */
  function resumeUI(el, opts) {
    el = elOf(el, 'WYZ.resumeUI');
    injectCss();
    opts = opts || {};
    var local = localSave();
    el.innerHTML = '<div class="wyz-card wyz-save">'
      + '<h3>Pick up where you left off</h3>'
      + '<p class="wyz-sub">Saved earlier? Open your save file, paste your save code' + (local ? ', or continue the save kept in this browser' : '') + '. The clock continues from where it stopped.</p>'
      + (local ? '<div class="wyz-resume-local"><span><b>' + esc(local.student) + '</b> · saved ' + esc(fmtDate(local.savedAt)) + ' · <code>' + esc(local.id) + '</code></span><span><button type="button" class="wyz-btn wyz-sm wyz-res-local">Continue</button> <button type="button" class="wyz-btn wyz-alt wyz-sm wyz-res-forget">Forget it</button></span></div>' : '')
      + '<div class="wyz-resume-row"><input type="file" class="wyz-res-file" accept=".wyzsave,.json,.txt" aria-label="Save file"></div>'
      + '<div class="wyz-resume-row"><textarea class="wyz-res-code" placeholder="…or paste a save code here" aria-label="Save code"></textarea><button type="button" class="wyz-btn wyz-alt wyz-sm wyz-res-paste">Open code</button></div>'
      + '<p class="wyz-status" aria-live="polite"></p>'
      + '</div>';
    var status = el.querySelector('.wyz-status');
    function go(text) {
      status.className = 'wyz-status'; status.textContent = 'Opening…';
      return restore(text).then(function (info) {
        status.className = 'wyz-status ok'; status.textContent = 'Welcome back, ' + info.name + '. Continuing from ' + fmtDate(info.savedAt) + '.';
        if (opts.onResume) opts.onResume(info);
      }).catch(function (e) { status.className = 'wyz-status bad'; status.textContent = e.message || String(e); });
    }
    var f = el.querySelector('.wyz-res-file');
    f.onchange = function () { var file = f.files && f.files[0]; if (!file) return; file.text().then(go); f.value = ''; };
    el.querySelector('.wyz-res-paste').onclick = function () { var t = el.querySelector('.wyz-res-code').value.trim(); if (t) go(t); };
    if (local) {
      el.querySelector('.wyz-res-local').onclick = function () { go(local.text); };
      el.querySelector('.wyz-res-forget').onclick = function () { clearLocalSave(); resumeUI(el, opts); };
    }
    /* the team card lives right under the resume card unless the lesson placed it itself */
    if (teamOn() && !teamCardEl) {
      var tc = document.getElementById('wyz-team');
      if (!tc) { tc = document.createElement('div'); tc.id = 'wyz-team'; el.insertAdjacentElement('afterend', tc); }
      teamCardEl = tc;
      renderTeamCard();
    }
    return WYZ;
  }

  /* ---------- the standard save card (work screen) ---------- */
  function saveUI(el) {
    el = elOf(el, 'WYZ.saveUI');
    injectCss();
    if (team) {   // a team's progress lives on the server and on every member's screen; nothing to save
      el.innerHTML = '<div class="wyz-card wyz-save"><h3>Team mode</h3><p class="wyz-sub">You\'re working as <b>' + esc(team.name) + '</b>. Everything you do here shows up on your teammates\' screens and is kept on the server, so there is nothing to save: close the tab and come back to the lesson, join with the same code, and you\'re where the team is.</p></div>';
      return WYZ;
    }
    var auto = saver && saver.autosave;
    el.innerHTML = '<div class="wyz-card wyz-save">'
      + '<h3>Save and continue later</h3>'
      + '<p class="wyz-sub">' + (auto ? 'Your progress is also kept in this browser automatically. To continue on another device, ' : 'To continue later, ') + 'download a save file or copy a save code, then open it from the lesson\'s start screen. Saves are encrypted; every resume is recorded in your result file.</p>'
      + '<div class="wyz-actions"><button type="button" class="wyz-btn wyz-sm wyz-sv-dl">Download save file</button><button type="button" class="wyz-btn wyz-alt wyz-sm wyz-sv-copy">Copy save code</button></div>'
      + '<p class="wyz-status" aria-live="polite">' + (ses && ses.saves ? 'Last save: #' + ses.saves : '') + '</p>'
      + '</div>';
    var status = el.querySelector('.wyz-status');
    el.querySelector('.wyz-sv-dl').onclick = function () {
      save().then(function (s) { downloadSave(); status.className = 'wyz-status ok'; status.textContent = 'Saved: ' + s.filename + ' (' + s.id + '). Keep that file.'; })
        .catch(function (e) { status.className = 'wyz-status bad'; status.textContent = e.message || String(e); });
    };
    el.querySelector('.wyz-sv-copy').onclick = function () {
      save().then(function (s) { return copySave().then(function (ok) { status.className = 'wyz-status ' + (ok ? 'ok' : 'bad'); status.textContent = ok ? 'Save code copied (' + s.id + '). Paste it somewhere you can find it — a doc, an email to yourself.' : 'Copy failed. Use the download instead.'; }); })
        .catch(function (e) { status.className = 'wyz-status bad'; status.textContent = e.message || String(e); });
    };
    return WYZ;
  }

  var WYZ = {
    kit: KIT,
    lesson: lesson, start: start, log: log, changed: changed, elapsed: elapsed,
    teacherKey: setTeacherKey,
    get practice() { return !currentTeacherKey(); },
    finish: finish, download: download, copyCode: copyCode, endScreen: endScreen, open: open,
    saveable: saveable, save: save, downloadSave: downloadSave, copySave: copySave, restore: restore,
    localSave: localSave, resumeLocal: resumeLocal, clearLocalSave: clearLocalSave, resumeUI: resumeUI, saveUI: saveUI,
    teamUI: teamUI, boardUI: boardUI, joinTeam: joinTeam, createTeam: createTeam, leaveTeam: leaveTeam, api: API,
    sendPos: sendPos, onPeer: onPeer, registerWorld: registerWorld, mergeInto: mergeInto,
    get peers() { return peers; },
    get team() { return team ? { code: team.code, name: team.name, members: team.members, you: team.you, assignment: team.assignment, version: team.version, leaderboard: team.leaderboard, connected: team.connected, submitted: team.submitted } : null; },
    get result() { return result; },
    get session() { return ses ? { name: ses.name, started: ses.started, resumes: ses.resumes.length, saves: ses.saves, team: team ? team.code : null } : null; },
    fmtDuration: fmtDuration,
  };
  window.WYZ = WYZ;
})();

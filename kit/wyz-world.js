/* ============================================================================
   WYZCON WORLD KIT  v0.15  (goes with WYZCON LESSON KIT v2.0)
   A lesson's work screen as a small top-down world: the student makes a
   character, walks a tile map Pokémon-style, talks to NPCs, reads signs,
   enters buildings, and sits down at a desk, whiteboard or computer to do a
   PART of the lesson there (a "panel": the same kind of builder function the
   levels already use). Finishing panels unlocks doors. The lesson kit still
   does the clock, log, saves and the result file; this kit only replaces
   "click Next" with "walk there".

   Inline this block in a lesson between <!-- WYZ WORLD START --> and
   <!-- WYZ WORLD END -->, after the lesson kit. No images: every tile and
   sprite is drawn in code, so a lesson stays one self-contained HTML file.

   ---------------------------------------------------------------------------
   A WORLD IS: maps (tile grids + objects), panels (work), one player.

     const world = WYZWorld.create({
       mount: '#world',                 // element that gets the stage
       state: () => L.world,            // plain JSON object the kit reads/writes:
                                        //   { map, x, y, facing, look, name, visited, opened, flags }
       start: { map: 'campus', x: 5, y: 9, facing: 'down' },
       maps: { campus: {...}, hall: {...} },
       panels: { quiz: {...}, notes: {...} },
       objective: () => 'Find the Team Hall',     // text in the HUD (optional)
       onPanelOpen: (id) => {}, onPanelClose: (id) => {},
       onEnterMap: (id) => {},
     });

   A MAP:
     { title: 'Campus', rows: [ 'TTTT...', ... ], objects: [ ... ] }
     rows are strings, one char per tile. Legend (built in):
       .  grass      ,  grass + flowers    =  path       ~  water (solid)
       T  tree (solid)   #  stone wall (solid)   f  fence (solid)
       _  wood floor     r  rug on floor        W  interior wall (solid)
       b  bookshelf (solid)   c  counter (solid)   x  nothing / black (solid)
     objects (x, y in tiles):
       { type: 'building', x, y, w, h, label, color, door: { x, y } }
           a house drawn over the tiles; its body is solid except the door tile
       { type: 'portal', x, y, to: { map, x, y, facing } }      step on → go there
       { type: 'portal', x, y, to: { panel: 'quiz' } }          step on → open a panel
       { type: 'npc', x, y, name, look, facing, say }           press A facing it
           say: 'text' | ['line', 'line'] | (ctx) => string|array   (ctx = { state, world })
           art: { rows: ['..BB..', ...], colors: { B: '#3aa3ee' } }   (v0.8) the NPC's own sprite in
           place of a person: one character per pixel, '.' is empty, up to 16 wide. It stands
           on its tile, centered.
       { type: 'npc', x, y, name: 'Wizzy', art: WYZWorld.WIZZY, say }   Wizzy, the Wyzcon mascot
       { type: 'sign', x, y, text }                             press A facing it
       { type: 'hotspot', x, y, panel, label, icon,             press A facing it → panel
         locked: (ctx) => false | 'why it is locked' }          icon: desk | pc | board | chest | flag
     Any object can carry `locked`; a locked portal or hotspot says why instead of opening.
     Any object can carry `hidden: (ctx) => bool` to disappear (e.g. after a quest).

   A PANEL:
     { title, subtitle, build(host, api), done: (ctx) => bool|number, rebuild: false }
       build renders the work into `host` (a div) the first time it opens
       (every time, if rebuild: true). api = { close(), world, state }.
       done drives the ✓ / ★ markers on the map (true, or a fraction 0..1).

   PLAYER LOOK (a plain object the character creator edits):
     { skin: '#f1c27d', hair: '#3b2a1a', shirt: '#1f3fae', pants: '#2f3b5c', hat: null|'#b3261e' }
     WYZWorld.characterPicker(el, { look, onChange })  renders a creator with a live sprite
     WYZWorld.randomLook()

   METHODS: world.sync() after a save is restored · world.refresh() after XP changes
            world.say(name, lines) · world.openPanel(id) · world.closePanel()
            world.teleport(map, x, y, facing) · world.setLook(look) · world.focus()
            world.pause() / world.resume() · world.toast(text) (non-blocking, v0.2)

   NEW IN v0.2 — tall grass, items, encounters, toasts, a HUD slot:
     tile  g  tall grass: walkable; the player sinks into it (Pokémon-style) and
              every step onto it can roll an ENCOUNTER (see cfg.grass).
     object { type: 'item', x, y, icon: 'coin'|'chip'|'chest'|..., id, label,
              hidden, onPick: (ctx, item) => string|void }
              walkable; stepping on it picks it up ONCE (S.picked[id] = true, so a
              save remembers), calls onPick, and toasts whatever it returns.
              id defaults to map:x,y.
     cfg.grass = { chance: 0.18, cooldown: 2, onFind: (ctx, where) => string|void }
              rolled on every arrival onto a g tile, at most once per `cooldown`
              steps; the kit draws the sparkle, the lesson decides what was found
              (give a coin, log it) and returns the toast text. `where` = { map, x, y }.
     cfg.onPick(item, ctx)   global fallback when an item has no onPick of its own
     cfg.hud = (ctx) => 'html'   extra HUD text (coins, parts built), re-read on refresh()
     S.steps  counts tiles walked (the lesson can use it for pacing)

   NEW IN v0.3 — the drive module:
     tiles  R  road   Y  road with a dashed center line   L  parking lot   S  sidewalk
            R, Y and L are drivable (and walkable). Everything else is on foot only.
     object { type: 'car', id, x, y, color, label, parked, locked }
            a car on the map. Face it and press A to get in; the player becomes the
            car: faster, only on drivable tiles, and doors refuse it ("park first")
            unless the portal has `drive: true` (a road out of town, a parking garage).
            A again gets out onto the nearest walkable tile and leaves the car there.
            Where every car is lives in S.cars[id] = { map, x, y } and S.driving = id|null,
            so a save remembers the car exactly where it was parked. `parked: true`
            cars are scenery (solid, "Not your car."); `locked: (ctx) => 'why'` refuses.
     cfg.onDrive(driving, carId)   called on get in / get out
     world.driving → the car id or null · world.carAt(id) → { map, x, y }

   NEW IN v0.4 — teammates in the world (needs a team):
     Nothing to configure. When the student is in a team (WYZ.team), every
     teammate on the same map is drawn as a live sprite with their own look and
     a name tag, walking tile to tile as they move (cars too); a teammate at a
     desk shows ✎ on the tag; teammates on other maps are listed in the HUD
     ("With you: Hal · Elsewhere: Gia — Team Hall"). Teammates are not solid.
     Positions travel over the team websocket and are never stored.
     The kit registers its state with the lesson kit (WYZ.registerWorld), so
     team sharing leaves map/x/y/facing/look/visited/steps/cars/driving alone and
     merges the rest (picked items, opened panels, the lesson's own fields)
     additively — see the lesson kit header. A lesson that wants to react to a
     merge (re-render an XP counter) listens to `document` for `wyz:merged`.
     cfg.peers: false  turns the drawing off for a lesson.

   THE 3D VIEW (v0.9, the default since v0.10). A world is drawn as low-poly 3D. Nothing
   about a world changes: same maps, same objects, same walking, same saves. The 3D
   drawing is not in this file. It is a renderer the site serves (/kit3d/wyz-world-3d.js),
   so a world stays one small file. A world starts in 3D when the browser has WebGL and
   the page comes from a web address, and the HUD has a 3D / 2D button. If the renderer
   cannot load, cannot start, or runs too slowly, the world goes back to the 2D map, and
   that browser then starts in 2D. A world opened from a file on disk is always 2D.
     cfg.view: '3d' | '2d'   which view to start in (default: the player's last choice,
                             else 3D). ?view=3d or ?view=2d in the address wins.
     cfg.view3d: false       no 3D for this world, and no button.
     The character picker shows the low-poly person too, whenever the world would start in 3D
     (characterPicker(el, { view3d: false }) keeps the 2D sprite).
     world.view              '2d' or '3d' right now · world.setView('3d' | '2d')

   NEW IN v0.6 — a lesson can add tiles, and vehicles can be ships:
     cfg.legend = { '*': { k: 'space', drive: true, vehicleOnly: true }, 'M': { k: 'deck' } }
         extra map letters. Flags: solid (nobody), drive (a vehicle may enter),
         vehicleOnly (on foot it's solid: open space, deep water), grass (hides
         finds like tall grass).
     cfg.paint = { space: function (c, x, y) {...}, deck: function (c) {...} }
         how to draw each new kind on a 16×16 canvas (see TILE_PAINT below for
         the style; hash(x, y, seed) gives stable per-tile noise).
     car objects take sprite: 'ship' (or 'car', the default): a ship is drawn
         with a cockpit and engine glow instead of wheels. Everything else in
         the drive module is unchanged: a ship flies on drive tiles, parks on a
         lot, and can't enter a building.

   NEW IN v0.15 — people who open panels, and balloons on a balance scale:
     { type: 'npc', ..., panel: 'order', label: 'Take the order' }   talking to them opens that
       panel instead of a dialogue (locked works as on a hotspot). panel, name and label may be
       functions of ctx, like say: a customer at a counter can stand for whoever is next.
     Balloons, for negatives:
       world.balance('scale', { left: { sacks: 1, balloons: 4 }, right: { blocks: 6 }, ... })
     A balloon lifts 1 lb: it floats above its pan on a string. The 2D map and the HD view
     draw up to 12 balloons a pan. The rules are /toolbox/wyz-balance.js's (balloons: true).

   NEW IN v0.14 — balance scales and action cards: mini games where equations live
     { type: 'balance', id: 'scale', x, y, label }   on a map's objects
     A scale five tiles wide on row y: the post at x, the left pan at x - 2, the right pan at
     x + 2 (leave the five tiles floor or grass; the scale makes them solid). Press E at a
     pan or at the post and cfg.onBalance(id, 'left' | 'right' | 'post', ctx) hears it.
     What is on it is the world's to say:
       world.balance('scale', {
         left:  { sacks: 2, blocks: 3 },     // sacks are x, blocks are 1
         right: { sacks: 0, blocks: 11 },
         tilt: 0,                            // 1: the left pan is heavier (down), -1: the right is, 0: level
         text: '2x + 3 = 11',                // shown over the scale; tipped scales show it in amber
         prompts: { left: 'Use the left pan', right: 'Use the right pan', post: 'Split both pans' },
       });
     The beam swings to the new tilt. The 2D map and the HD view draw the scale; the
     low-poly view draws the plain map. The rules (what a move is, the step log) are the
     world's or a toolbox piece's: /toolbox/wyz-balance.js runs a whole equation on a scale.
     world.card({ title, html, buttons: [{ key: '1', label, onClick, disabled }], onClose })
     opens a small card over the bottom of the map, for choosing what to do at a thing
     without leaving the map. Number keys press its buttons; E, Esc or walking away closes
     it. world.card(null) closes it, world.cardOpen says whether one is open.

   NEW IN v0.13 — planes on the floor: mini games where vectors live
     { type: 'plane', id: 'field1', x, y, w, h, origin: { x, y }, label }   on a map's objects
     A coordinate grid painted on the ground over the tiles x..x+w-1, y..y+h-1 (leave them
     grass). origin is the tile that is (0, 0); it defaults to the bottom-left tile. Plane
     coordinates count right for +x and up (north) for +y, like a math class.
     Stepping onto a plane starts its mini game: the camera rises above the whole grid, the
     arrows walk one unit north, south, east or west, and a badge shows where you stand, (3, 2).
     Stepping off goes back to free walking. game: false makes a plane a plain painted grid.
     What lies on the floor is the world's to say, in plane coordinates (decimals are fine):
       world.floor('field1', {
         arrows: [{ id: 'v', from: [0, 0], to: [4, 2], color: '#21d4fd', label: 'v', grab: true }],
         rings:  [{ at: [6, 3], r: 0.45, color: '#ffd84d', label: 'Depot' }],
         trail:  [[0, 0], [2, 1], [4, 2]],
         rovers: [{ id: 'r1', at: [2.5, 1.25], heading: 0.46, color: '#ef4444' }],   // heading in radians, 0 = +x
       });
     An arrow with grab: true can be picked up by its tip: stand on the tip and press E, walk,
     and E again puts it down. cfg.onFloor(planeId, arrow, 'grab' | 'move' | 'drop', ctx) hears
     each change; cfg.onPlane(planeId | null, ctx) hears the player step on or off a plane.
     world.plane (the plane you stand on), world.planeCoords() and world.toPlane(id, x, y) /
     world.fromPlane(id, px, py) convert between tiles and plane coordinates.
     The 2D map and the HD 3D view draw all of it; the low-poly view draws the plain map.

   NEW IN v0.12 — fly or drive on the map (cfg.roam: { drive: 'map' }):
     A world that walks freely can still steer its car or ship on the map: while the
     player is driving, the camera goes back to the view from above and the arrows mean
     north, south, east and west again, as in a world without roam. Getting out goes back
     to free walking behind the player. First Landing flies its shuttle this way, so a
     move of 6 right and 3 up is 6 presses of right and 3 of up.

   NEW IN v0.11 — free walking with the camera behind you (cfg.roam: true):
     In a 3D view that supports it (the HD view, /kit3d/wyz-world-hd.js), the player
     walks freely instead of tile to tile: W or up walks forward, S or down backs up,
     A/D or left/right turn, Shift runs, Space jumps, E or Enter talks and uses things.
     The camera stays behind the player; dragging the view looks around and the wheel
     zooms. A compass shows north. Underneath nothing changes: the player is always on
     one tile (player.x, player.y), and stepping onto a new tile does exactly what a step
     did before (doors, items, tall grass, cfg.onMove). Talking and using things pick
     the nearest thing in front of you. Cars still drive tile to tile on drive tiles, but
     left and right turn at the next corner (relative to the car) and down turns around.
     In 2D, or in a 3D view without roam support, a world with cfg.roam walks tile to tile
     as always. world.player also reports fx, fy (the free position), heading and roaming.

   NEW IN v0.5 — full screen:
     The ⛶ button in the HUD (or the F key on the map) puts the world on the
     whole screen: the view widens to the screen's shape (more tiles across),
     the HUD stays on top, desks/panels open inside it, the Team panel stays
     reachable, Esc or ⛶ leaves. world.fullscreen(on?) does it from code.
     cfg.fullscreen: false hides the button.
   ========================================================================== */
(function () {
  'use strict';
  var T = 16;                 // tile size in sprite pixels
  var VIEW_W = 20, VIEW_H = 12;   // tiles on screen
  var STEP_MS = 150;          // one tile of walking
  /* the prompt names the key that works here: E on a keyboard (A is WASD-left), the A button on touch */
  var KEY_LABEL = (typeof matchMedia === 'function' && matchMedia('(hover:hover) and (pointer:fine)').matches) ? 'E' : 'A';
  var LEGEND = {
    '.': { k: 'grass' }, ',': { k: 'flowers' }, '=': { k: 'path' }, '~': { k: 'water', solid: true },
    'T': { k: 'tree', solid: true }, '#': { k: 'wall', solid: true }, 'f': { k: 'fence', solid: true },
    '_': { k: 'floor' }, 'r': { k: 'rug' }, 'W': { k: 'iwall', solid: true }, 'b': { k: 'shelf', solid: true },
    'c': { k: 'counter', solid: true }, 'x': { k: 'void', solid: true }, ' ': { k: 'void', solid: true },
    'g': { k: 'tallgrass', grass: true },
    'R': { k: 'road', drive: true }, 'Y': { k: 'roadline', drive: true }, 'L': { k: 'lot', drive: true }, 'S': { k: 'walk' },
  };
  var DRIVE_MS = 70;
  /* v0.11: free walking (cfg.roam). Speeds in tiles a second, turns in radians a second. */
  var ROAM = { walk: 3.3, run: 5.4, back: 0.55, turn: 2.9, accel: 12, r: 0.27, driveMs: 105, jumpMs: 460, jumpH: 0.42 };
  var FACE_ANG = { down: 0, up: Math.PI, left: -Math.PI / 2, right: Math.PI / 2 };   // heading 0 faces +y (down); forward is (sin h, cos h)
  var TURN_LEFT = { up: 'left', left: 'down', down: 'right', right: 'up' }, TURN_RIGHT = { up: 'right', right: 'down', down: 'left', left: 'up' }, BACK = { up: 'down', down: 'up', left: 'right', right: 'left' };
  function angWrap(a) { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; }
  function snapFacing(a) { var best = 'down', bd = 9; for (var k in FACE_ANG) { var d = Math.abs(angWrap(a - FACE_ANG[k])); if (d < bd) { bd = d; best = k; } } return best; }
  var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function hash(x, y, s) { var h = (x * 374761393 + y * 668265263 + (s || 0) * 1274126177) | 0; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967295; }

  /* ---------------------------------------------------------------- tiles */
  var TILE_PAINT = {
    grass: function (c, x, y) { c.fillStyle = '#5fae4b'; c.fillRect(0, 0, T, T); c.fillStyle = '#54a042'; for (var i = 0; i < 5; i++) { var px = Math.floor(hash(x, y, i) * 15), py = Math.floor(hash(y, x, i + 9) * 15); c.fillRect(px, py, 2, 1); } },
    flowers: function (c, x, y) { TILE_PAINT.grass(c, x, y); var cols = ['#ffd84d', '#ff7aa8', '#ffffff']; for (var i = 0; i < 3; i++) { c.fillStyle = cols[Math.floor(hash(x, y, 30 + i) * 3)]; c.fillRect(2 + Math.floor(hash(x, y, 40 + i) * 12), 2 + Math.floor(hash(y, x, 50 + i) * 12), 2, 2); } },
    path: function (c, x, y) { c.fillStyle = '#d8b878'; c.fillRect(0, 0, T, T); c.fillStyle = '#c9a765'; for (var i = 0; i < 4; i++) c.fillRect(Math.floor(hash(x, y, i + 3) * 14), Math.floor(hash(y, x, i + 7) * 14), 2, 2); },
    water: function (c, x, y) { c.fillStyle = '#3f7fd6'; c.fillRect(0, 0, T, T); c.fillStyle = '#6fa3ec'; c.fillRect(2 + Math.floor(hash(x, y, 1) * 6), 3 + Math.floor(hash(x, y, 2) * 4), 6, 1); c.fillRect(1 + Math.floor(hash(x, y, 3) * 8), 10 + Math.floor(hash(x, y, 4) * 4), 5, 1); },
    tree: function (c, x, y) { TILE_PAINT.grass(c, x, y); c.fillStyle = '#5a3d1e'; c.fillRect(6, 11, 4, 5); c.fillStyle = '#2f7a3a'; c.fillRect(2, 3, 12, 9); c.fillRect(4, 1, 8, 2); c.fillRect(1, 5, 14, 5); c.fillStyle = '#3f9a4a'; c.fillRect(4, 3, 5, 3); c.fillRect(3, 7, 3, 2); },
    wall: function (c) { c.fillStyle = '#8a8f9a'; c.fillRect(0, 0, T, T); c.fillStyle = '#6f7480'; c.fillRect(0, 7, T, 1); c.fillRect(0, 15, T, 1); c.fillRect(7, 0, 1, 7); c.fillRect(3, 8, 1, 7); c.fillRect(11, 8, 1, 7); },
    fence: function (c, x, y) { TILE_PAINT.grass(c, x, y); c.fillStyle = '#b8864e'; c.fillRect(0, 6, T, 2); c.fillRect(0, 11, T, 2); c.fillStyle = '#8f6236'; c.fillRect(3, 3, 3, 12); c.fillRect(10, 3, 3, 12); },
    floor: function (c, x, y) { c.fillStyle = '#c9a775'; c.fillRect(0, 0, T, T); c.fillStyle = '#b8955f'; c.fillRect(0, 3, T, 1); c.fillRect(0, 11, T, 1); c.fillRect(Math.floor(hash(x, y, 5) * 12), 4, 1, 7); },
    rug: function (c, x, y) { TILE_PAINT.floor(c, x, y); c.fillStyle = '#b3463c'; c.fillRect(1, 1, 14, 14); c.fillStyle = '#d9705f'; c.fillRect(3, 3, 10, 10); c.fillStyle = '#b3463c'; c.fillRect(5, 5, 6, 6); },
    iwall: function (c) { c.fillStyle = '#7a6350'; c.fillRect(0, 0, T, T); c.fillStyle = '#f0e3cf'; c.fillRect(0, 9, T, 7); c.fillStyle = '#5c4838'; c.fillRect(0, 8, T, 1); c.fillStyle = '#8c745f'; c.fillRect(0, 0, T, 2); },
    shelf: function (c, x, y) { c.fillStyle = '#6b4a2b'; c.fillRect(0, 0, T, T); var cols = ['#b3261e', '#1f3fae', '#1f7a3d', '#e0a000', '#7a3fb0']; for (var r = 0; r < 2; r++) for (var i = 0; i < 4; i++) { c.fillStyle = cols[Math.floor(hash(x + i, y + r, 11) * 5)]; c.fillRect(2 + i * 3, 2 + r * 7, 2, 5); } },
    counter: function (c) { c.fillStyle = '#a0785a'; c.fillRect(0, 0, T, T); c.fillStyle = '#c99b78'; c.fillRect(0, 0, T, 5); c.fillStyle = '#7d5b43'; c.fillRect(0, 5, T, 1); },
    void: function (c) { c.fillStyle = '#05040f'; c.fillRect(0, 0, T, T); },
    tallgrass: function (c, x, y) { c.fillStyle = '#3f8f35'; c.fillRect(0, 0, T, T); c.fillStyle = '#2f7a2a'; for (var i = 0; i < 6; i++) { var px = Math.floor(hash(x, y, 60 + i) * 14), py = 3 + Math.floor(hash(y, x, 70 + i) * 10); c.fillRect(px, py, 2, 4); c.fillRect(px + 1, py - 2, 1, 2); } c.fillStyle = '#5fae4b'; for (var j = 0; j < 4; j++) c.fillRect(Math.floor(hash(x, y, 80 + j) * 15), Math.floor(hash(y, x, 90 + j) * 15), 1, 2); },
  };
  TILE_PAINT.road = function (c, x, y) { c.fillStyle = '#3d3f48'; c.fillRect(0, 0, T, T); c.fillStyle = '#474a54'; for (var i = 0; i < 3; i++) c.fillRect(Math.floor(hash(x, y, 100 + i) * 14), Math.floor(hash(y, x, 110 + i) * 14), 2, 1); };
  TILE_PAINT.roadline = function (c, x, y) { TILE_PAINT.road(c, x, y); c.fillStyle = '#e8c547'; c.fillRect(7, 2, 2, 5); c.fillRect(7, 10, 2, 5); };
  TILE_PAINT.lot = function (c, x, y) { c.fillStyle = '#4a4d57'; c.fillRect(0, 0, T, T); c.fillStyle = '#f0f0f0'; if (hash(x, y, 120) < 0.5) c.fillRect(0, 0, 1, T); };
  TILE_PAINT.walk = function (c, x, y) { c.fillStyle = '#b9b6ae'; c.fillRect(0, 0, T, T); c.fillStyle = '#a7a49c'; c.fillRect(0, 0, T, 1); c.fillRect(0, 0, 1, T); c.fillStyle = '#c6c3bb'; c.fillRect(Math.floor(hash(x, y, 130) * 12), Math.floor(hash(y, x, 140) * 12), 3, 2); };
  /* cars: 16×16 per direction, body color from the object */
  var carCache = {};
  function carSprite(color, dir) {
    var key = color + '|' + dir;
    if (carCache[key]) return carCache[key];
    var cv = document.createElement('canvas'); cv.width = 16; cv.height = 16;
    var c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    var dark = 'rgba(0,0,0,.35)', glass = '#9fd8ff', wheel = '#15151a', light = '#fff7c2', tail = '#ff4d4d';
    if (dir === 'up' || dir === 'down') {
      c.fillStyle = wheel; c.fillRect(2, 2, 2, 4); c.fillRect(12, 2, 2, 4); c.fillRect(2, 10, 2, 4); c.fillRect(12, 10, 2, 4);
      c.fillStyle = color; c.fillRect(4, 1, 8, 14);
      c.fillStyle = dark; c.fillRect(4, 1, 1, 14); c.fillRect(11, 1, 1, 14);
      c.fillStyle = glass; if (dir === 'up') c.fillRect(5, 3, 6, 3); else c.fillRect(5, 10, 6, 3);
      c.fillStyle = light; if (dir === 'up') { c.fillRect(4, 1, 2, 1); c.fillRect(10, 1, 2, 1); } else { c.fillRect(4, 14, 2, 1); c.fillRect(10, 14, 2, 1); }
      c.fillStyle = tail; if (dir === 'up') { c.fillRect(4, 14, 2, 1); c.fillRect(10, 14, 2, 1); } else { c.fillRect(4, 1, 2, 1); c.fillRect(10, 1, 2, 1); }
    } else {
      var mirror = dir === 'left';
      c.fillStyle = wheel; c.fillRect(2, 2, 4, 2); c.fillRect(10, 2, 4, 2); c.fillRect(2, 12, 4, 2); c.fillRect(10, 12, 4, 2);
      c.fillStyle = color; c.fillRect(1, 4, 14, 8);
      c.fillStyle = dark; c.fillRect(1, 4, 14, 1); c.fillRect(1, 11, 14, 1);
      c.fillStyle = glass; c.fillRect(mirror ? 3 : 10, 5, 3, 6);
      c.fillStyle = light; c.fillRect(mirror ? 1 : 14, 5, 1, 2); c.fillRect(mirror ? 1 : 14, 9, 1, 2);
      c.fillStyle = tail; c.fillRect(mirror ? 14 : 1, 5, 1, 2); c.fillRect(mirror ? 14 : 1, 9, 1, 2);
    }
    carCache[key] = cv;
    return cv;
  }
  /* v0.6: a small ship, same footprint as the car */
  function shipSprite(color, dir) {
    var key = 'ship|' + color + '|' + dir;
    if (carCache[key]) return carCache[key];
    var cv = document.createElement('canvas'); cv.width = 16; cv.height = 16;
    var c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    var dark = 'rgba(0,0,0,.35)', glass = '#9fe8ff', glow = '#ffb347', glow2 = '#ff5c3a', fin = '#d9dde8';
    if (dir === 'up' || dir === 'down') {
      var nose = dir === 'up';
      c.fillStyle = fin; c.fillRect(1, nose ? 9 : 3, 3, 5); c.fillRect(12, nose ? 9 : 3, 3, 5);
      c.fillStyle = color; c.fillRect(5, 1, 6, 14); c.fillRect(4, nose ? 4 : 2, 8, 10);
      c.fillStyle = dark; c.fillRect(4, nose ? 4 : 2, 1, 10); c.fillRect(11, nose ? 4 : 2, 1, 10);
      c.fillStyle = glass; if (nose) c.fillRect(6, 3, 4, 3); else c.fillRect(6, 10, 4, 3);
      c.fillStyle = glow; if (nose) { c.fillRect(5, 15, 2, 1); c.fillRect(9, 15, 2, 1); } else { c.fillRect(5, 0, 2, 1); c.fillRect(9, 0, 2, 1); }
      c.fillStyle = glow2; if (nose) c.fillRect(7, 15, 2, 1); else c.fillRect(7, 0, 2, 1);
    } else {
      var m = dir === 'left';
      c.fillStyle = fin; c.fillRect(m ? 9 : 3, 1, 5, 3); c.fillRect(m ? 9 : 3, 12, 5, 3);
      c.fillStyle = color; c.fillRect(1, 5, 14, 6); c.fillRect(m ? 4 : 2, 4, 10, 8);
      c.fillStyle = dark; c.fillRect(m ? 4 : 2, 4, 10, 1); c.fillRect(m ? 4 : 2, 11, 10, 1);
      c.fillStyle = glass; c.fillRect(m ? 3 : 10, 6, 3, 4);
      c.fillStyle = glow; c.fillRect(m ? 15 : 0, 5, 1, 2); c.fillRect(m ? 15 : 0, 9, 1, 2);
      c.fillStyle = glow2; c.fillRect(m ? 15 : 0, 7, 1, 2);
    }
    carCache[key] = cv;
    return cv;
  }
  function vehicleSprite(o, color, dir) { return (o && o.sprite === 'ship') ? shipSprite(color, dir) : carSprite(color, dir); }
  /* the top of the grass, drawn over the player's legs when they stand in it */
  function paintGrassOver(c, x, y) { c.fillStyle = '#3f8f35'; c.fillRect(0, 10, T, 6); c.fillStyle = '#2f7a2a'; for (var i = 0; i < 6; i++) { var px = Math.floor(hash(x, y, 60 + i) * 14), py = 3 + Math.floor(hash(y, x, 70 + i) * 10); if (py + 4 > 10) c.fillRect(px, Math.max(10, py), 2, py + 4 - Math.max(10, py)); } }
  var ICON_PAINT = {
    desk: function (c) { c.fillStyle = '#8a5a30'; c.fillRect(1, 5, 14, 8); c.fillStyle = '#5c3b1e'; c.fillRect(2, 13, 2, 3); c.fillRect(12, 13, 2, 3); c.fillStyle = '#fff8e6'; c.fillRect(3, 7, 6, 4); c.fillStyle = '#1f3fae'; c.fillRect(4, 8, 4, 1); },
    pc: function (c) { c.fillStyle = '#8a5a30'; c.fillRect(1, 9, 14, 5); c.fillStyle = '#2a2a35'; c.fillRect(3, 2, 10, 8); c.fillStyle = '#39e6ff'; c.fillRect(4, 3, 8, 5); c.fillStyle = '#5c3b1e'; c.fillRect(2, 14, 2, 2); c.fillRect(12, 14, 2, 2); },
    board: function (c) { c.fillStyle = '#4b4b55'; c.fillRect(1, 1, 14, 11); c.fillStyle = '#f6f6ff'; c.fillRect(2, 2, 12, 9); c.fillStyle = '#1f3fae'; c.fillRect(4, 4, 7, 1); c.fillRect(4, 6, 5, 1); c.fillStyle = '#b3261e'; c.fillRect(4, 8, 8, 1); c.fillStyle = '#4b4b55'; c.fillRect(3, 12, 2, 4); c.fillRect(11, 12, 2, 4); },
    chest: function (c) { c.fillStyle = '#8a5a30'; c.fillRect(2, 5, 12, 9); c.fillStyle = '#b8864e'; c.fillRect(2, 5, 12, 3); c.fillStyle = '#ffd84d'; c.fillRect(7, 8, 2, 3); },
    flag: function (c) { c.fillStyle = '#5c4838'; c.fillRect(4, 2, 2, 13); c.fillStyle = '#ff6fd8'; c.fillRect(6, 2, 8, 6); },
    coin: function (c) { c.fillStyle = '#b8964a'; c.fillRect(4, 3, 8, 10); c.fillRect(3, 4, 10, 8); c.fillStyle = '#ffd84d'; c.fillRect(4, 3, 7, 9); c.fillRect(3, 4, 9, 7); c.fillStyle = '#fff3b0'; c.fillRect(5, 4, 2, 2); c.fillStyle = '#b8964a'; c.fillRect(7, 6, 2, 4); },
    chip: function (c) { c.fillStyle = '#2a2a35'; c.fillRect(3, 3, 10, 10); c.fillStyle = '#39e6ff'; c.fillRect(5, 5, 6, 6); c.fillStyle = '#9aa3c4'; for (var i = 0; i < 4; i++) { c.fillRect(4 + i * 2.5, 1, 1, 2); c.fillRect(4 + i * 2.5, 13, 1, 2); c.fillRect(1, 4 + i * 2.5, 2, 1); c.fillRect(13, 4 + i * 2.5, 2, 1); } },
    kiosk: function (c) { c.fillStyle = '#7a3fb0'; c.fillRect(2, 2, 12, 12); c.fillStyle = '#f0e3cf'; c.fillRect(4, 4, 8, 6); c.fillStyle = '#7a3fb0'; c.fillRect(7, 5, 2, 3); c.fillRect(7, 9, 2, 1); c.fillStyle = '#4b2a70'; c.fillRect(2, 14, 12, 2); },
    gate: function (c) { c.fillStyle = '#5b6485'; c.fillRect(2, 1, 3, 15); c.fillRect(11, 1, 3, 15); c.fillStyle = '#9aa3c4'; c.fillRect(5, 3, 6, 2); c.fillRect(5, 8, 6, 2); c.fillRect(5, 13, 6, 2); c.fillStyle = '#b3261e'; c.fillRect(7, 5, 2, 3); },
  };
  function paintTile(c, kind, x, y) { c.save(); c.translate(x * T, y * T); (TILE_PAINT[kind] || TILE_PAINT.void)(c, x, y); c.restore(); }

  /* ------------------------------------------------------------- sprites */
  /* 12×16 pixel templates. H hair, S skin, E eye, C shirt, P pants, B boots, A hat, . clear. */
  var TPL = {
    down: [
      '....AAAA....', '...AAAAAA...', '...HHHHHH...', '..HHHHHHHH..', '..HSSSSSSH..', '..HSESSESH..', '...SSSSSS...', '....SSSS....',
      '...CCCCCC...', '..SCCCCCCS..', '..SCCCCCCS..', '...CCCCCC...', '...PPPPPP...', '...PPP.PP...', '...PP..PP...', '...BB..BB...'],
    down2: [
      '....AAAA....', '...AAAAAA...', '...HHHHHH...', '..HHHHHHHH..', '..HSSSSSSH..', '..HSESSESH..', '...SSSSSS...', '....SSSS....',
      '...CCCCCC...', '..SCCCCCCS..', '..SCCCCCCS..', '...CCCCCC...', '...PPPPPP...', '...PP.PPP...', '...PP..PP...', '...BB..BB...'],
    up: [
      '....AAAA....', '...AAAAAA...', '...HHHHHH...', '..HHHHHHHH..', '..HHHHHHHH..', '..HHHHHHHH..', '...SHHHHS...', '....SSSS....',
      '...CCCCCC...', '..SCCCCCCS..', '..SCCCCCCS..', '...CCCCCC...', '...PPPPPP...', '...PPP.PP...', '...PP..PP...', '...BB..BB...'],
    up2: [
      '....AAAA....', '...AAAAAA...', '...HHHHHH...', '..HHHHHHHH..', '..HHHHHHHH..', '..HHHHHHHH..', '...SHHHHS...', '....SSSS....',
      '...CCCCCC...', '..SCCCCCCS..', '..SCCCCCCS..', '...CCCCCC...', '...PPPPPP...', '...PP.PPP...', '...PP..PP...', '...BB..BB...'],
    right: [
      '....AAAA....', '...AAAAAA...', '...HHHHHH...', '...HHHHHH...', '...HHSSSS...', '...HHSSES...', '....SSSS....', '.....SSS....',
      '....CCCCC...', '....CCCCCS..', '....CCCCCS..', '....CCCCC...', '....PPPPP...', '....PPPPP...', '.....PPP....', '.....BBB....'],
    right2: [
      '....AAAA....', '...AAAAAA...', '...HHHHHH...', '...HHHHHH...', '...HHSSSS...', '...HHSSES...', '....SSSS....', '.....SSS....',
      '....CCCCC...', '...SCCCCC...', '...SCCCCC...', '....CCCCC...', '....PPPPP...', '...PP..PP...', '...PP..PP...', '...BB..BB...'],
  };
  var DEFAULT_LOOK = { skin: '#f1c27d', hair: '#3b2a1a', shirt: '#1f3fae', pants: '#2f3b5c', hat: null };
  var SKINS = ['#ffe0c2', '#f1c27d', '#d9a066', '#b07a45', '#8d5524', '#5c3a1e'];
  var HAIRS = ['#1b1b1b', '#3b2a1a', '#8a5a30', '#d9a53c', '#b3261e', '#f0f0f0', '#1f3fae', '#ff6fd8'];
  var SHIRTS = ['#1f3fae', '#b3261e', '#1f7a3d', '#e0a000', '#7a3fb0', '#ff6fd8', '#39b6c6', '#f0f0f0', '#2a2a35'];
  var PANTS = ['#2f3b5c', '#1b1b1b', '#5c4838', '#7a1f3d', '#355e3b', '#c9c9c9'];
  var HATS = [null, '#b3261e', '#1f3fae', '#1b1b1b', '#ffd84d'];
  var spriteCache = {};
  function spriteKey(look, dir, frame) { return [look.skin, look.hair, look.shirt, look.pants, look.hat || '', dir, frame].join('|'); }
  function sprite(look, dir, frame) {
    var key = spriteKey(look, dir, frame);
    if (spriteCache[key]) return spriteCache[key];
    var mirror = dir === 'left';
    var tpl = TPL[(mirror ? 'right' : dir) + (frame ? '2' : '')];
    var cv = document.createElement('canvas'); cv.width = 12; cv.height = 16;
    var c = cv.getContext('2d');
    var map = { H: look.hair, S: look.skin, E: '#1b1b1b', C: look.shirt, P: look.pants, B: '#2a2a2a', A: look.hat || look.hair };
    for (var y = 0; y < 16; y++) for (var x = 0; x < 12; x++) {
      var ch = tpl[y][x];
      if (ch === '.') continue;
      if (ch === 'A' && !look.hat) { if (y < 2) continue; }
      c.fillStyle = map[ch]; c.fillRect(mirror ? 11 - x : x, y, 1, 1);
    }
    spriteCache[key] = cv;
    return cv;
  }
  function drawSprite(c, look, dir, frame, px, py) { c.drawImage(sprite(look, dir, frame), Math.round(px + 2), Math.round(py - 6)); }
  /* v0.8: an NPC's own sprite (npc.art). Painted once from its rows, then reused. */
  var artCache = typeof WeakMap === 'function' ? new WeakMap() : null;
  function artSprite(art) {
    var hit = artCache && artCache.get(art);
    if (hit) return hit;
    var rows = Array.isArray(art.rows) ? art.rows : [], w = 1;
    rows.forEach(function (r) { w = Math.max(w, String(r).length); });
    var cv = document.createElement('canvas'); cv.width = w; cv.height = Math.max(1, rows.length);
    var c = cv.getContext('2d'), colors = art.colors || {};
    rows.forEach(function (r, y) { r = String(r); for (var x = 0; x < r.length; x++) { var col = colors[r[x]]; if (col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); } } });
    if (artCache) artCache.set(art, cv);
    return cv;
  }
  /* Wizzy, the Wyzcon mascot: a blue wizard hat with a face and a wand. */
  var WIZZY = {
    rows: [
      '..............Y.',
      '....LB.......YYY',
      '...LBB........Y.',
      '...LBBB.......S.',
      '....LBBB......S.',
      '....LBBBB.....S.',
      '...LBBBBBB...BS.',
      '...LWWBWWBB..BB.',
      '..LBWKBWKBBBBB..',
      '..LBBBBBBBBB....',
      '..LBKKKKKKBBB...',
      '.LBBBKRRKBBBB...',
      '.LBBBBBBBBBBBB..',
      'DBBBBBBBBBBBBBBD',
      '.DDDDDDDDDDDDDD.'
    ],
    colors: { B: '#3aa3ee', L: '#7fd3fb', D: '#1c5fc4', W: '#ffffff', K: '#10131f', R: '#f47c6c', Y: '#ffd84d', S: '#7a4a25' }
  };

  /* ------------------------------------------------------------ the world */
  function create(cfg) {
    if (!cfg || !cfg.mount || !cfg.maps || !cfg.state) throw new Error('WYZWorld.create needs { mount, maps, state }');
    var mount = typeof cfg.mount === 'string' ? document.querySelector(cfg.mount) : cfg.mount;
    if (!mount) throw new Error('WYZWorld: mount element not found');
    injectCss();
    var panels = cfg.panels || {};
    var S = null;                 // the saved state object (from cfg.state())
    var map = null, mapId = null; // current map
    var staticCv = null;          // the map painted once
    var player = { x: 0, y: 0, facing: 'down', moving: null, path: [] };
    /* v0.11: the free position and the camera (only used while roamOn()) */
    var roam = { fx: 0.5, fy: 0.5, heading: 0, yaw: 0, yawOff: 0, pitch: 0.42, dist: 4.4, speed: 0, z: 0, jumpT: -1e9, prev: null, wps: [], wpEnd: null, moving: false, was: false, drag: null, dragged: false };
    var cam = { x: 0, y: 0 };
    var held = {};
    var paused = false, panelOpen = null, dialog = null, transition = 0, lastT = 0, frameClock = 0;
    var prompt = null;
    var effects = [], sinceFind = 99, toastQ = [], toastTimer = null;   // v0.2: sparkles, encounter cooldown, toasts
    /* v0.3: every car in every map, with the map it started on */
    var cars = [];
    Object.keys(cfg.maps).forEach(function (mid) { (cfg.maps[mid].objects || []).forEach(function (o) { if (o.type === 'car') { o.id = o.id || (mid + ':car:' + o.x + ',' + o.y); o._home = mid; cars.push(o); } }); });
    function carPos(o) { var p = S.cars && S.cars[o.id]; return p ? p : { map: o._home, x: o.x, y: o.y }; }
    function carById(id) { return cars.filter(function (c) { return c.id === id; })[0] || null; }
    function driving() { return S.driving ? carById(S.driving) : null; }
    function stepMs() { return driving() ? (roamOn() ? ROAM.driveMs : DRIVE_MS) : STEP_MS; }
    var VW = VIEW_W, VH = VIEW_H;   // tiles on screen; smaller on phones so the sprites stay big
    /* v0.4: teammates. id -> { member, data, prev:{x,y}, cur:{x,y}, t0, tag } */
    var peers = {}, unsubPeer = null, lastSig = '';
    /* v0.6: a car a teammate is driving right now is drawn as their sprite, not parked */
    function peerDriving(carId) { for (var k in peers) { var d = peers[k].data; if (d && d.driving === carId && d.map === mapId) return true; } return false; }
    var HS = window.WYZ || null;
    /* v0.6: lesson-defined tiles */
    if (cfg.legend) for (var lk in cfg.legend) LEGEND[lk] = cfg.legend[lk];
    if (cfg.paint) for (var pk in cfg.paint) TILE_PAINT[pk] = cfg.paint[pk];

    mount.innerHTML = '<div class="hw-stage" tabindex="0" aria-label="The map. Arrow keys or WASD walk, Space or Enter talks and uses things.">'
      + '<div class="hw-hud"><span class="hw-map"></span><span class="hw-obj"></span><span class="hw-extra"></span><span class="hw-peers"></span><button type="button" class="hw-3d-btn" hidden>3D</button><button type="button" class="hw-fs-btn" title="Full screen (F)" aria-label="Full screen">⛶</button><button type="button" class="hw-tasks-btn">Tasks</button></div>'
      + '<div class="hw-view"><canvas class="hw-cv" width="' + (VW * T) + '" height="' + (VH * T) + '"></canvas><div class="hw-labels"></div><div class="hw-fade"></div><div class="hw-toast" hidden></div><div class="hw-compass" hidden aria-hidden="true"><b>N</b></div><div class="hw-coords" hidden></div>'
      + '<div class="hw-card" hidden role="group" aria-live="polite"><div class="hw-card-head"><b class="hw-card-title"></b><button type="button" class="hw-card-x" aria-label="Close">✕</button></div><div class="hw-card-body"></div><div class="hw-card-btns"></div><div class="hw-card-hint"></div></div>'
      + '<div class="hw-dialog" hidden><div class="hw-dname"></div><div class="hw-dtext"></div><div class="hw-dmore">▼</div></div>'
      + '<div class="hw-prompt" hidden></div>'
      + '<div class="hw-pad"><button type="button" data-d="up" aria-label="Walk up">▲</button><button type="button" data-d="left" aria-label="Walk left">◀</button><button type="button" data-d="right" aria-label="Walk right">▶</button><button type="button" data-d="down" aria-label="Walk down">▼</button></div>'
      + '<button type="button" class="hw-a" aria-label="Talk or use (A)">A</button>'
      + '<div class="hw-tasks" hidden><div class="hw-tasks-in"><h4>Where to go</h4><ul></ul><button type="button" class="hw-tasks-close">Close</button></div></div>'
      + '</div><p class="hw-help">Arrows / WASD walk · click a spot to walk there · <b>Space</b>, <b>Enter</b> or <b>E</b> talks, reads and sits down (the <b>A</b> button on a phone) · <b>Esc</b> closes</p></div>'
      + '<div class="hw-panel" hidden><div class="hw-panel-bar"><button type="button" class="hw-back">← Back to the map</button><div class="hw-panel-title"></div></div><div class="hw-panel-body"></div></div>';
    var stage = mount.querySelector('.hw-stage'), view = mount.querySelector('.hw-view'), cv = mount.querySelector('.hw-cv'), ctx = cv.getContext('2d');
    var labels = mount.querySelector('.hw-labels'), fade = mount.querySelector('.hw-fade');
    var dlg = mount.querySelector('.hw-dialog'), dname = mount.querySelector('.hw-dname'), dtext = mount.querySelector('.hw-dtext'), dmore = mount.querySelector('.hw-dmore');
    var promptEl = mount.querySelector('.hw-prompt');
    var panelEl = mount.querySelector('.hw-panel'), panelBody = mount.querySelector('.hw-panel-body'), panelTitle = mount.querySelector('.hw-panel-title');
    var hudMap = mount.querySelector('.hw-map'), hudObj = mount.querySelector('.hw-obj'), hudExtra = mount.querySelector('.hw-extra'), hudPeers = mount.querySelector('.hw-peers'), toastEl = mount.querySelector('.hw-toast');
    var tasksEl = mount.querySelector('.hw-tasks'), fsBtn = mount.querySelector('.hw-fs-btn');
    var coordsEl = mount.querySelector('.hw-coords');
    var cardEl = mount.querySelector('.hw-card'), cardTitle = mount.querySelector('.hw-card-title'), cardBody = mount.querySelector('.hw-card-body'), cardBtns = mount.querySelector('.hw-card-btns'), cardHint = mount.querySelector('.hw-card-hint');
    var compassEl = mount.querySelector('.hw-compass'), helpEl = mount.querySelector('.hw-help'), helpTile = helpEl ? helpEl.innerHTML : '';
    ctx.imageSmoothingEnabled = false;
    var panelNodes = {};
    mount.classList.add('hw-mount');
    function isFull() { return document.fullscreenElement === mount; }
    function fitView() {
      var narrow = !isFull() && view.clientWidth > 0 && view.clientWidth < 560;
      var w = narrow ? 12 : VIEW_W, h = narrow ? 8 : VIEW_H;
      if (isFull()) {   // v0.5: as many tiles across as the screen's shape allows, same height
        var hudH = (mount.querySelector('.hw-hud') || {}).offsetHeight || 0;
        var aspect = Math.max(1, window.innerWidth / Math.max(1, window.innerHeight - hudH));
        w = Math.max(16, Math.min(32, Math.round(VIEW_H * aspect)));
      }
      if (w === VW && h === VH && cv.width === w * T) return;
      VW = w; VH = h; cv.width = w * T; cv.height = h * T; ctx.imageSmoothingEnabled = false;
      view.style.aspectRatio = w + ' / ' + h;
      if (map) snapCamera();
    }
    window.addEventListener('resize', fitView);
    /* v0.5: full screen */
    function fullscreen(on) {
      if (on === undefined) on = !isFull();
      if (on && !isFull()) { var p = mount.requestFullscreen && mount.requestFullscreen(); if (p && p.catch) p.catch(function () {}); }
      else if (!on && isFull()) document.exitFullscreen && document.exitFullscreen();
    }
    if (fsBtn) {
      if (cfg.fullscreen === false || !mount.requestFullscreen) fsBtn.hidden = true;
      fsBtn.addEventListener('click', function () { fullscreen(); stage.focus(); });
    }
    document.addEventListener('fullscreenchange', function () {
      var on = isFull();
      if (fsBtn) { fsBtn.textContent = on ? '⤢' : '⛶'; fsBtn.title = on ? 'Leave full screen (Esc)' : 'Full screen (F)'; }
      setTimeout(fitView, 50);
    });

    var ctxOf = function () { return { state: S, world: api }; };
    /* v0.13: planes on the floor */
    var floor = { v: 0, by: {} }, grab = null, planeWas = null;
    function planeAt(x, y) { var os = map ? map.objs : []; for (var i = 0; i < os.length; i++) { var o = os[i]; if (o.type === 'plane' && x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h) return o; } return null; }
    function planeNow() { if (!S || S.driving || !map) return null; var p = planeAt(player.x, player.y); return p && p.game !== false ? p : null; }
    function planeOrigin(p) { return p.origin || { x: p.x, y: p.y + p.h - 1 }; }
    function toPlane(p, x, y) { var o = planeOrigin(p); return [x - o.x, o.y - y]; }
    function fromPlane(p, px, py) { var o = planeOrigin(p); return [o.x + px, o.y - py]; }
    function planeById(id) { var os = map ? map.objs : []; for (var i = 0; i < os.length; i++) if (os[i].type === 'plane' && os[i].id === id) return os[i]; for (var mk in cfg.maps) { var ob = (cfg.maps[mk].objects || []).filter(function (o) { return o.type === 'plane' && o.id === id; })[0]; if (ob) return ob; } return null; }
    function tipHere() {
      var p = planeNow(); if (!p) return null;
      var d = floor.by[p.id]; if (!d || !d.arrows) return null;
      var at = toPlane(p, player.x, player.y);
      for (var i = 0; i < d.arrows.length; i++) { var a = d.arrows[i]; if (a.grab && a.to[0] === at[0] && a.to[1] === at[1]) return { plane: p, arrow: a }; }
      return null;
    }
    function dropGrab() { var g = grab; grab = null; if (g && cfg.onFloor) cfg.onFloor(g.plane.id, g.arrow, 'drop', ctxOf()); renderCoords(); updatePrompt(); }
    function renderCoords() {
      if (!coordsEl) return;
      var p = planeNow();
      if (!p) { coordsEl.hidden = true; return; }
      var at = toPlane(p, player.x, player.y), held = grab ? grab.arrow : null;
      coordsEl.innerHTML = 'You are at <b>(' + at[0] + ', ' + at[1] + ')</b>' + (held ? ' · holding <b>' + esc(held.label || 'the tip') + '</b> = ⟨' + (held.to[0] - held.from[0]) + ', ' + (held.to[1] - held.from[1]) + '⟩' : '');
      coordsEl.hidden = false;
    }
    var evalProp = function (v) { return typeof v === 'function' ? v(ctxOf()) : v; };
    /* v0.14: balance scales, and the action card */
    var bal = { v: 0, by: {} }, card = null;
    var onBalanceRow = function (o, x, y) { return y === o.y && x >= o.x - 2 && x <= o.x + 2; };
    function balancePart(o, x) {
      if (!o._parts) o._parts = ['left', 'post', 'right'].reduce(function (m, k) { m[k] = { type: 'balance-part', balance: o, part: k, x: o.x + (k === 'left' ? -2 : k === 'right' ? 2 : 0), y: o.y }; return m; }, {});
      return x < o.x ? o._parts.left : x > o.x ? o._parts.right : o._parts.post;
    }
    function openCard(spec) {
      if (dialog) closeDialog();
      card = spec;
      cardTitle.textContent = spec.title || '';
      cardBody.innerHTML = spec.html || '';
      cardBtns.innerHTML = '';
      (spec.buttons || []).forEach(function (b, i) {
        var el = document.createElement('button'); el.type = 'button'; el.className = 'hw-card-btn' + (b.primary ? ' primary' : '');
        el.innerHTML = (b.key ? '<kbd>' + esc(b.key) + '</kbd> ' : '') + esc(b.label); el.disabled = !!b.disabled; if (b.title) el.title = b.title;
        el.addEventListener('click', function () { pressCard(i); });
        cardBtns.appendChild(el);
      });
      cardHint.textContent = spec.hint != null ? spec.hint : ((spec.buttons || []).some(function (b) { return b.key; }) ? 'Number keys pick. ' : '') + KEY_LABEL + ' or Esc closes, or just walk away.';
      cardEl.hidden = false;
      updatePrompt();
    }
    function pressCard(i) { var b = card && card.buttons && card.buttons[i]; if (!b || b.disabled) return; if (b.onClick) b.onClick(ctxOf()); focus(); }
    function closeCard() { var c = card; card = null; cardEl.hidden = true; if (c && c.onClose) c.onClose(ctxOf()); updatePrompt(); }
    function balanceVerb(pt) { var d = bal.by[pt.balance.id] || {}, pr = d.prompts || {}; return pr[pt.part] || (pt.part === 'post' ? 'Use the scale' : 'Use the ' + pt.part + ' pan'); }

    /* ---- map helpers ---- */
    function tileAt(x, y) { if (!map || y < 0 || y >= map.h || x < 0 || x >= map.w) return LEGEND['x']; return LEGEND[map.rows[y][x]] || LEGEND['x']; }
    function itemId(o) { return o.id || (mapId + ':' + o.x + ',' + o.y); }
    function isPicked(o) { return o.type === 'item' && S.picked && S.picked[itemId(o)]; }
    function objectsAt(x, y) {
      var out = map.objs.filter(function (o) { return o.type !== 'car' && !evalProp(o.hidden) && !isPicked(o) && (o.type === 'building' ? (x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h) : o.type === 'balance' ? onBalanceRow(o, x, y) : (o.x === x && o.y === y)); });
      cars.forEach(function (o) { if (evalProp(o.hidden) || S.driving === o.id) return; var p = carPos(o); if (p.map === mapId && p.x === x && p.y === y) out.push(o); });
      return out;
    }
    function itemAt(x, y) { return objectsAt(x, y).filter(function (o) { return o.type === 'item'; })[0] || null; }
    function solidAt(x, y) {
      var t = tileAt(x, y);
      if (t.solid) return true;
      if (S.driving && !t.drive) return true;   /* v0.3: a car stays on the road */
      if (!S.driving && t.vehicleOnly) return true;   /* v0.6: open space, deep water */
      var os = objectsAt(x, y);
      for (var i = 0; i < os.length; i++) {
        var o = os[i];
        if (o.type === 'building') { if (!(o.door && o.door.x === x && o.door.y === y)) return true; }
        else if (o.type === 'npc' || o.type === 'sign' || o.type === 'hotspot' || o.type === 'car' || o.type === 'balance') return true;
      }
      return false;
    }
    /* walkable on foot, regardless of the car */
    function footFree(x, y) { var t = tileAt(x, y); if (t.solid || t.vehicleOnly) return false; var os = objectsAt(x, y); for (var i = 0; i < os.length; i++) { var o = os[i]; if (o.type === 'building' ? !(o.door && o.door.x === x && o.door.y === y) : (o.type === 'npc' || o.type === 'sign' || o.type === 'hotspot' || o.type === 'car' || o.type === 'balance')) return false; } return !portalAt(x, y); }
    function portalAt(x, y) { return objectsAt(x, y).filter(function (o) { return o.type === 'portal'; })[0] || null; }
    function interactableAt(x, y) { var o = objectsAt(x, y).filter(function (o) { return o.type === 'npc' || o.type === 'sign' || o.type === 'hotspot' || o.type === 'car' || o.type === 'balance'; })[0] || null; return o && o.type === 'balance' ? balancePart(o, x) : o; }
    /* v0.3: get in / get out */
    function getIn(car) {
      var why = evalProp(car.locked);
      if (car.parked) { say(null, why || 'Not your car.'); return; }
      if (why) { say(null, typeof why === 'string' ? why : 'You can\'t take that car right now.'); return; }
      var p = carPos(car), pf = p.facing || car.facing || player.facing;
      S.driving = car.id; S.cars = S.cars || {}; S.cars[car.id] = { map: mapId, x: p.x, y: p.y, facing: pf };
      player.x = p.x; player.y = p.y; player.moving = null; player.path = []; S.x = p.x; S.y = p.y;
      if (roamOn()) { player.facing = pf; S.facing = pf; roamSync(); }
      toast((car.label || 'The car') + (roamOn() ? ' — up drives, left and right turn at the next corner, down turns around, ' + KEY_LABEL + ' gets out.' : ' — arrows drive, ' + KEY_LABEL + ' gets out.'));
      if (cfg.onDrive) cfg.onDrive(true, car.id);
      refresh(); updatePrompt();
    }
    function getOut() {
      var car = driving(); if (!car) return;
      var order = [player.facing].concat(Object.keys(DIRS).filter(function (k) { return k !== player.facing; }));
      for (var i = 0; i < order.length; i++) {
        var d = DIRS[order[i]], nx = player.x + d[0], ny = player.y + d[1];
        if (footFree(nx, ny)) {
          S.cars[car.id] = { map: mapId, x: player.x, y: player.y, facing: player.facing };
          S.driving = null;
          player.x = nx; player.y = ny; player.facing = order[i]; S.x = nx; S.y = ny; S.facing = order[i]; player.moving = null; player.path = [];
          if (roamOn()) roamSync();
          if (cfg.onDrive) cfg.onDrive(false, car.id);
          refresh(); updatePrompt();
          return;
        }
      }
      toast('Nowhere to get out here. Park beside a path or a pad first.');
    }

    function loadMap(id) {
      var m = cfg.maps[id];
      if (!m) throw new Error('WYZWorld: no map "' + id + '"');
      mapId = id;
      map = { id: id, title: m.title || id, rows: m.rows, h: m.rows.length, w: Math.max.apply(null, m.rows.map(function (r) { return r.length; })), objs: m.objects || [] };
      map.rows = m.rows.map(function (r) { while (r.length < map.w) r += 'x'; return r; });
      staticCv = document.createElement('canvas'); staticCv.width = map.w * T; staticCv.height = map.h * T;
      var c = staticCv.getContext('2d'); c.imageSmoothingEnabled = false;
      for (var y = 0; y < map.h; y++) for (var x = 0; x < map.w; x++) paintTile(c, tileAt(x, y).k, x, y);
      map.objs.forEach(function (o) { if (o.type === 'plane') paintPlane2D(c, o); });
      map.objs.forEach(function (o) { if (o.type === 'building') paintBuilding(c, o); });
      map.objs.forEach(function (o) {
        if (o.type === 'sign') { c.save(); c.translate(o.x * T, o.y * T); c.fillStyle = '#5c4838'; c.fillRect(7, 8, 2, 8); c.fillStyle = '#b8864e'; c.fillRect(2, 2, 12, 7); c.fillStyle = '#5c4838'; c.fillRect(4, 4, 8, 1); c.fillRect(4, 6, 6, 1); c.restore(); }
        if (o.type === 'portal' && !o.quiet) { c.save(); c.translate(o.x * T, o.y * T); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(2, 13, 12, 2); c.restore(); }
      });
      S.visited = S.visited || {}; S.visited[id] = true;
      hudMap.textContent = map.title;
      labels.innerHTML = '';
      map.objs.forEach(function (o) { if (o.type === 'building' && o.label) { var d = document.createElement('div'); d.className = 'hw-label'; d.textContent = o.label; d._o = o; labels.appendChild(d); } });
      map.objs.forEach(function (o) { if (o.type === 'balance') { var d = document.createElement('div'); d.className = 'hw-label hw-eq'; d._bal = o; d.hidden = true; labels.appendChild(d); } });   /* v0.14 */
      if (cfg.onEnterMap) cfg.onEnterMap(id);
      renderTasks();
      renderPeersHud();
    }
    function paintBuilding(c, o) {
      var x0 = o.x * T, y0 = o.y * T, w = o.w * T, h = o.h * T, roofH = Math.max(T, Math.round(h * 0.42));
      c.fillStyle = o.wall || '#f3e6cf'; c.fillRect(x0, y0 + roofH, w, h - roofH);
      c.fillStyle = '#c9b89a'; c.fillRect(x0, y0 + h - 2, w, 2);
      c.fillStyle = o.color || '#b3463c'; c.fillRect(x0 - 2, y0, w + 4, roofH);
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x0 - 2, y0 + roofH - 3, w + 4, 3);
      c.fillStyle = 'rgba(255,255,255,.18)'; for (var i = 2; i < w + 2; i += 8) c.fillRect(x0 - 2 + i, y0 + 2, 3, roofH - 7);
      for (var wx = x0 + 6; wx < x0 + w - 10; wx += 16) { if (o.door && Math.abs(wx - (o.door.x * T + 4)) < 10) continue; c.fillStyle = '#5f8fd9'; c.fillRect(wx, y0 + roofH + 4, 8, 7); c.fillStyle = '#fff'; c.fillRect(wx + 3, y0 + roofH + 4, 1, 7); c.fillRect(wx, y0 + roofH + 7, 8, 1); }
      if (o.door) { var dx = o.door.x * T, dy = o.door.y * T; c.fillStyle = '#5c3b1e'; c.fillRect(dx + 3, dy + 2, 10, 14); c.fillStyle = '#ffd84d'; c.fillRect(dx + 10, dy + 9, 2, 2); }
    }

    /* v0.13: a plane's grid, painted once with the map: lines through the tile centers, the axes brighter */
    function paintPlane2D(c, p) {
      var o = planeOrigin(p), x0 = p.x * T, y0 = p.y * T, w = p.w * T, h = p.h * T;
      c.save();
      c.fillStyle = 'rgba(255,255,255,.07)'; for (var r = 0; r < p.h; r += 2) c.fillRect(x0, y0 + r * T, w, T);
      c.fillStyle = 'rgba(255,255,255,.38)';
      for (var gx = 0; gx < p.w; gx++) c.fillRect(x0 + gx * T + T / 2, y0, 1, h);
      for (var gy = 0; gy < p.h; gy++) c.fillRect(x0, y0 + gy * T + T / 2, w, 1);
      c.fillStyle = 'rgba(255,255,255,.95)';
      if (o.x >= p.x && o.x < p.x + p.w) c.fillRect(o.x * T + T / 2 - 1, y0, 2, h);
      if (o.y >= p.y && o.y < p.y + p.h) c.fillRect(x0, o.y * T + T / 2 - 1, w, 2);
      c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(o.x * T + T / 2 - 2, o.y * T + T / 2 - 2, 4, 4);
      c.restore();
    }
    function drawFloor2D(ox, oy) {
      map.objs.forEach(function (p) {
        if (p.type !== 'plane') return;
        var d = floor.by[p.id]; if (!d) return;
        var at = function (q) { var w = fromPlane(p, q[0], q[1]); return [w[0] * T + T / 2 - ox, w[1] * T + T / 2 - oy]; };
        ctx.save();
        (d.trail || []).forEach(function (q) { var a = at(q); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(Math.round(a[0]) - 1, Math.round(a[1]) - 1, 2, 2); });
        (d.rings || []).forEach(function (g) { var a = at(g.at); ctx.strokeStyle = g.color || '#ffd84d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(a[0], a[1], (g.r || 0.45) * T, 0, 7); ctx.stroke(); });
        (d.arrows || []).forEach(function (v) {
          var a = at(v.from), b = at(v.to), dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
          ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(a[0] + 1, a[1] + 1); ctx.lineTo(b[0] + 1, b[1] + 1); ctx.stroke();
          ctx.strokeStyle = v.color || '#21d4fd'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
          if (len > 0.5) { var ux = dx / len, uy = dy / len, hs = 6; ctx.fillStyle = v.color || '#21d4fd'; ctx.beginPath(); ctx.moveTo(b[0] + ux * 2, b[1] + uy * 2); ctx.lineTo(b[0] - ux * hs - uy * hs * 0.7, b[1] - uy * hs + ux * hs * 0.7); ctx.lineTo(b[0] - ux * hs + uy * hs * 0.7, b[1] - uy * hs - ux * hs * 0.7); ctx.closePath(); ctx.fill(); }
          ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(a[0]) - 1, Math.round(a[1]) - 1, 3, 3);
        });
        (d.rovers || []).forEach(function (r) {
          var a = at(r.at), h = r.heading || 0, dir = Math.abs(Math.cos(h)) >= Math.abs(Math.sin(h)) ? (Math.cos(h) >= 0 ? 'right' : 'left') : (Math.sin(h) >= 0 ? 'up' : 'down');
          ctx.drawImage(vehicleSprite({}, r.color || '#ef4444', dir), Math.round(a[0] - T / 2), Math.round(a[1] - T / 2));
        });
        ctx.restore();
      });
    }

    var BALLOON_2D = ['#ef4444', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#22c55e'];
    /* v0.14: a balance scale in 2D: the post, the beam at its tilt, two pans and what is on them */
    function drawBalance2D(o, ox, oy) {
      var d = bal.by[o.id] || {}, th = (o._tilt || 0) * 0.16, cx = (o.x + 0.5) * T - ox, top = o.y * T - oy - 5, L = 2 * T;
      var c = ctx;
      c.save();
      c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(Math.round(cx - L - 7), Math.round((o.y + 1) * T - oy - 3), 2 * L + 14, 2);
      c.fillStyle = '#5c3b1e'; c.fillRect(Math.round(cx - 4), Math.round((o.y + 1) * T - oy - 4), 8, 3);
      c.fillStyle = '#8a5a30'; c.fillRect(Math.round(cx - 1), Math.round(top), 3, Math.round((o.y + 1) * T - oy - 4 - top));
      var ends = [[cx - L * Math.cos(th), top + L * Math.sin(th)], [cx + L * Math.cos(th), top - L * Math.sin(th)]];
      c.strokeStyle = '#3b2412'; c.lineWidth = 3; c.beginPath(); c.moveTo(ends[0][0], ends[0][1]); c.lineTo(ends[1][0], ends[1][1]); c.stroke();
      c.strokeStyle = '#c08a4a'; c.lineWidth = 1; c.beginPath(); c.moveTo(ends[0][0], ends[0][1] - 1); c.lineTo(ends[1][0], ends[1][1] - 1); c.stroke();
      c.fillStyle = '#ffd84d'; c.fillRect(Math.round(cx - 1), Math.round(top - 2), 3, 3);
      [['left', ends[0]], ['right', ends[1]]].forEach(function (pe) {
        var side = d[pe[0]] || {}, px = Math.round(pe[1][0]), py = Math.round(pe[1][1] + 11);
        c.strokeStyle = 'rgba(230,220,190,.85)'; c.lineWidth = 1; c.beginPath(); c.moveTo(pe[1][0], pe[1][1]); c.lineTo(px - 6, py); c.moveTo(pe[1][0], pe[1][1]); c.lineTo(px + 6, py); c.stroke();
        c.fillStyle = '#5b6485'; c.fillRect(px - 8, py, 16, 3); c.fillStyle = '#c0c6d8'; c.fillRect(px - 7, py, 14, 1);
        var sacks = Math.max(0, side.sacks | 0), blocks = Math.max(0, side.blocks | 0), x0 = px - 7, yb = py;
        for (var i = 0; i < Math.min(sacks, 3); i++) { var sx = x0 + i * 5; c.fillStyle = '#7a5230'; c.fillRect(sx, yb - 7, 5, 7); c.fillStyle = '#b07a43'; c.fillRect(sx + 1, yb - 6, 3, 5); c.fillStyle = '#e8cf9a'; c.fillRect(sx + 2, yb - 8, 1, 2); }
        if (sacks > 3) { c.fillStyle = '#fff'; c.fillRect(x0 + 15, yb - 6, 1, 1); }
        var bx0 = sacks ? x0 + Math.min(sacks, 3) * 5 + 1 : x0, cols = Math.max(1, Math.floor((x0 + 15 - bx0) / 3));
        for (var k = 0; k < Math.min(blocks, 36); k++) { var col = k % cols, row = Math.floor(k / cols); c.fillStyle = '#5b6485'; c.fillRect(bx0 + col * 3, yb - 3 - row * 3, 3, 3); c.fillStyle = '#c9cfe3'; c.fillRect(bx0 + col * 3, yb - 3 - row * 3, 2, 2); }
        /* v0.15: balloons float above the pan on strings */
        var nb = Math.min(12, Math.max(0, side.balloons | 0)), bob = Math.sin(Date.now() / 600 + (pe[0] === 'left' ? 0 : 2)) * 0.8;
        for (var q = 0; q < nb; q++) {
          var qc = q % 4, qr = Math.floor(q / 4), qx = Math.round(px - 6 + qc * 4 + (qr % 2) * 2), qy = Math.round(py - 12 - qr * 4 + bob);
          c.strokeStyle = 'rgba(220,226,240,.75)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(qx + 1, qy + 3); c.lineTo(px - 4 + qc * 2, py); c.stroke();
          c.fillStyle = BALLOON_2D[(q + (pe[0] === 'left' ? 0 : 1)) % BALLOON_2D.length]; c.fillRect(qx, qy, 3, 3); c.fillRect(qx + 1, qy - 1, 1, 1);
          c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(qx, qy, 1, 1);
        }
      });
      c.restore();
    }
    function placeBalanceLabels() {
      var scale = view.clientWidth / cv.width;
      for (var i = 0; i < labels.children.length; i++) {
        var L = labels.children[i], o = L._bal; if (!o) continue;
        var d = bal.by[o.id];
        if (!d || !d.text) { L.hidden = true; continue; }
        if (L.textContent !== d.text) L.textContent = d.text;
        L.classList.toggle('tipped', !!d.tilt); L.classList.toggle('done', !!d.done);
        var q = is3d() ? view3d.project(o.x + 0.5, o.y + 0.5, 2.05) : { x: ((o.x + 0.5) * T - cam.x) * scale, y: (o.y * T - cam.y - 10) * scale };
        L.style.left = q.x + 'px'; L.style.top = Math.max(24, q.y) + 'px'; L.hidden = false;
      }
    }

    /* ---- player placement ---- */
    function place(x, y, facing) { player.x = x; player.y = y; player.facing = facing || player.facing; player.moving = null; player.path = []; S.map = mapId; S.x = x; S.y = y; S.facing = player.facing; snapCamera(); roamSync(); }
    function snapCamera() { cam.x = clampCam(player.x * T + T / 2 - (VW * T) / 2, map.w * T, VW * T); cam.y = clampCam(player.y * T + T / 2 - (VH * T) / 2, map.h * T, VH * T); }
    function clampCam(v, mapPx, viewPx) { if (mapPx <= viewPx) return (mapPx - viewPx) / 2; return Math.max(0, Math.min(mapPx - viewPx, v)); }
    function sync() {
      S = cfg.state();
      if (!S.look) S.look = Object.assign({}, DEFAULT_LOOK);
      var st = cfg.start || { map: Object.keys(cfg.maps)[0], x: 1, y: 1 };
      var id = S.map && cfg.maps[S.map] ? S.map : st.map;
      loadMap(id);
      place(typeof S.x === 'number' ? S.x : st.x, typeof S.y === 'number' ? S.y : st.y, S.facing || st.facing || 'down');
      if (solidAt(player.x, player.y)) place(st.x, st.y, st.facing || 'down');
      refresh();
    }

    /* ---- v0.11: free walking ---- */
    function roamOn() { return !!(cfg.roam && view3d && view3d.on && view3d.roam && !(S && S.driving && cfg.roam.drive === 'map') && !planeNow()); }   /* v0.13: a plane's mini game walks on the grid */   /* v0.12: drive: 'map' steers the car from above */
    function roamSync() { roam.fx = player.x + 0.5; roam.fy = player.y + 0.5; roam.heading = FACE_ANG[player.facing] || 0; roam.yaw = roam.heading; roam.yawOff = 0; roam.speed = 0; roam.wps = []; roam.wpEnd = null; roam.prev = { x: player.x, y: player.y }; roam.moving = false; }
    /* The player is a small circle: blocked when it would overlap a tile you cannot stand on. */
    function roamBlocked(cx, cy) {
      var r = ROAM.r, x0 = Math.floor(cx - r), x1 = Math.floor(cx + r), y0 = Math.floor(cy - r), y1 = Math.floor(cy + r);
      for (var ty = y0; ty <= y1; ty++) for (var tx = x0; tx <= x1; tx++) {
        if (tx === player.x && ty === player.y) continue;
        if (solidAt(tx, ty)) return true;
      }
      return false;
    }
    function roamMove(dx, dy) {
      var moved = false;
      if (dx && !roamBlocked(roam.fx + dx, roam.fy)) { roam.fx += dx; moved = true; }
      if (dy && !roamBlocked(roam.fx, roam.fy + dy)) { roam.fy += dy; moved = true; }
      return moved;
    }
    function roamTile() {
      var tx = Math.floor(roam.fx), ty = Math.floor(roam.fy);
      if (tx === player.x && ty === player.y) return;
      roam.prev = { x: player.x, y: player.y };
      player.x = tx; player.y = ty; S.x = tx; S.y = ty; S.steps = (S.steps || 0) + 1;
      landed();
    }
    function roamWalk(dt) {
      var s = dt / 1000, busy = dialog || panelOpen || paused || transition;
      var fwd = busy ? 0 : (held.up ? 1 : 0) - (held.down ? 1 : 0);
      var turn = busy ? 0 : (held.left ? 1 : 0) - (held.right ? 1 : 0);
      var want = 0;
      if (!busy && roam.wps.length && !fwd && !turn) {   /* walking somewhere that was clicked */
        var w = roam.wps[0], dx = w[0] + 0.5 - roam.fx, dy = w[1] + 0.5 - roam.fy, d = Math.hypot(dx, dy);
        if (d < 0.14) {
          roam.wps.shift();
          if (!roam.wps.length && roam.wpEnd) { roam.heading = FACE_ANG[roam.wpEnd.face]; roam.wpEnd = null; }
        } else {
          var a = Math.atan2(dx, dy);
          roam.heading = angWrap(roam.heading + angWrap(a - roam.heading) * Math.min(1, dt / 80));
          want = ROAM.walk * Math.max(0.15, 1 - Math.abs(angWrap(a - roam.heading)) / 1.2);
        }
      } else {
        if (fwd || turn) { roam.wps = []; roam.wpEnd = null; }
        roam.heading = angWrap(roam.heading + turn * ROAM.turn * s);
        want = fwd > 0 ? (held.run ? ROAM.run : ROAM.walk) : fwd < 0 ? -ROAM.walk * ROAM.back : 0;
      }
      roam.speed += (want - roam.speed) * Math.min(1, ROAM.accel * s);
      if (!want && Math.abs(roam.speed) < 0.03) roam.speed = 0;
      var step = roam.speed * s, moved = false;
      if (step) { moved = roamMove(Math.sin(roam.heading) * step, Math.cos(roam.heading) * step); if (!moved) { roam.speed = 0; roam.wps = []; } }
      roam.moving = moved;
      var t = frameClock - roam.jumpT;
      roam.z = t >= 0 && t < ROAM.jumpMs ? Math.sin((Math.PI * t) / ROAM.jumpMs) * ROAM.jumpH : 0;
      var f = snapFacing(roam.heading);
      if (f !== player.facing) { player.facing = f; S.facing = f; }
      if (moved) roamTile();
      if (moved || turn || roam.wps.length) updatePrompt();
    }
    /* In a car: tile to tile on drive tiles, steered relative to the car. */
    function roamDrive() {
      var f = player.facing, l = TURN_LEFT[f], r = TURN_RIGHT[f], want = null;
      var open = function (d) { return !solidAt(player.x + DIRS[d][0], player.y + DIRS[d][1]); };
      /* left or right: take the next turn that way, and keep rolling until there is one */
      if (held.left) want = open(l) ? l : open(f) ? f : null;
      else if (held.right) want = open(r) ? r : open(f) ? f : null;
      else if (held.up) want = f;
      else if (held.down) want = BACK[f];
      if (want) tryStep(want);
    }
    function roamJump() { if (frameClock - roam.jumpT > ROAM.jumpMs) roam.jumpT = frameClock; }
    function roamUi(on) {
      if (compassEl) compassEl.hidden = !on;
      if (helpEl) helpEl.innerHTML = on ? '<b>W</b> or <b>↑</b> walks forward · <b>A</b> <b>D</b> or <b>←</b> <b>→</b> turn · <b>Shift</b> runs · <b>Space</b> jumps · drag to look around, scroll to zoom · <b>E</b> or <b>Enter</b> talks and uses things · <b>Esc</b> closes' : helpTile;
      stage.setAttribute('aria-label', on ? 'The map. W or up walks forward, A and D or left and right turn, E or Enter talks and uses things.' : 'The map. Arrow keys or WASD walk, Space or Enter talks and uses things.');
    }
    /* What you would talk to or use: the tile in front, or (walking freely) the nearest thing ahead. */
    function target() {
      if (!roamOn() || S.driving) { var f = facingTile(); return interactableAt(f.x, f.y); }
      var best = null, bs = 99;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        var tx = player.x + dx, ty = player.y + dy, o = interactableAt(tx, ty);
        if (!o) continue;
        var vx = tx + 0.5 - roam.fx, vy = ty + 0.5 - roam.fy, d = Math.hypot(vx, vy);
        if (d > 1.4) continue;
        var ang = Math.abs(angWrap(Math.atan2(vx, vy) - roam.heading));
        if (ang > 1.05) continue;
        var sc = d + ang * 0.6;
        if (sc < bs) { bs = sc; best = o; }
      }
      return best;
    }

    /* ---- movement ---- */
    function tryStep(dir) {
      if (player.moving || paused || dialog || panelOpen || transition) return false;
      player.facing = dir; S.facing = dir;
      var d = DIRS[dir], nx = player.x + d[0], ny = player.y + d[1];
      if (solidAt(nx, ny)) { updatePrompt(); return false; }
      player.moving = { fx: player.x, fy: player.y, tx: nx, ty: ny, t: 0 };
      return true;
    }
    function arrive() {
      roam.prev = { x: player.moving.fx, y: player.moving.fy };
      player.x = player.moving.tx; player.y = player.moving.ty; player.moving = null;
      S.x = player.x; S.y = player.y; S.steps = (S.steps || 0) + 1;
      landed();
    }
    /* What stepping onto a tile does, however the player got there. */
    function landed() {
      if (card) closeCard();   /* v0.14: walking away closes the card */
      if (grab) {   /* v0.13: a tip you hold follows you across its plane */
        if (planeAt(player.x, player.y) === grab.plane) { grab.arrow.to = toPlane(grab.plane, player.x, player.y); floor.v++; if (cfg.onFloor) cfg.onFloor(grab.plane.id, grab.arrow, 'move', ctxOf()); }
        else dropGrab();
      }
      renderCoords();
      var p = portalAt(player.x, player.y);
      if (p) { player.path = []; usePortal(p); return; }
      /* v0.2: items are picked up by stepping on them, once */
      var it = itemAt(player.x, player.y);
      if (it) {
        S.picked = S.picked || {}; S.picked[itemId(it)] = true;
        sparkle(player.x, player.y);
        var msg = it.onPick ? it.onPick(ctxOf(), it) : cfg.onPick ? cfg.onPick(it, ctxOf()) : (it.label ? 'Found ' + it.label + '!' : null);
        if (msg) toast(msg);
        refresh();
      }
      /* v0.2: tall grass can hide something */
      sinceFind++;
      if (tileAt(player.x, player.y).grass && cfg.grass && !it) {
        var g = cfg.grass, cd = g.cooldown == null ? 2 : g.cooldown;
        if (sinceFind > cd && Math.random() < (g.chance == null ? 0.18 : g.chance)) {
          sinceFind = 0;
          sparkle(player.x, player.y);
          var found = g.onFind ? g.onFind(ctxOf(), { map: mapId, x: player.x, y: player.y }) : null;
          if (found) toast(found);
          refresh();
        }
      }
      updatePrompt();
      if (cfg.onMove) cfg.onMove(player.x, player.y, mapId);
    }
    function sparkle(x, y) { effects.push({ x: x, y: y, t0: frameClock }); }
    function toast(text, ms) {
      toastQ.push({ text: String(text), ms: ms || 2200 });
      if (!toastTimer) nextToast();
    }
    function nextToast() {
      var t = toastQ.shift();
      if (!t) { toastTimer = null; toastEl.hidden = true; return; }
      toastEl.textContent = t.text; toastEl.hidden = false;
      toastTimer = setTimeout(function () { toastEl.hidden = true; toastTimer = setTimeout(nextToast, 160); }, t.ms);
    }
    function usePortal(p) {
      var why = evalProp(p.locked);
      if (why) { say(null, typeof why === 'string' ? why : 'That way is locked for now.'); stepBack(); return; }
      if (S.driving && !p.drive) { say(null, p.parkMsg || 'Park first. You can\'t drive through a door.'); stepBack(); return; }
      if (p.to && p.to.panel) { openPanel(p.to.panel, function () { stepBack(); }); return; }
      if (p.to && p.to.map) {
        transition = 1;
        fade.style.opacity = 1;
        setTimeout(function () { loadMap(p.to.map); place(p.to.x, p.to.y, p.to.facing || 'down'); if (S.driving) S.cars[S.driving] = { map: mapId, x: player.x, y: player.y }; fade.style.opacity = 0; setTimeout(function () { transition = 0; updatePrompt(); }, 220); }, 220);
      }
    }
    function stepBack() {
      if (roamOn() && !S.driving) { var pv = roam.prev || { x: player.x, y: player.y }; player.x = pv.x; player.y = pv.y; S.x = pv.x; S.y = pv.y; roam.fx = pv.x + 0.5; roam.fy = pv.y + 0.5; roam.speed = 0; roam.wps = []; updatePrompt(); return; }
      var d = DIRS[player.facing]; var bx = player.x - d[0], by = player.y - d[1]; if (!solidAt(bx, by)) { player.moving = { fx: player.x, fy: player.y, tx: bx, ty: by, t: 0 }; player.facing = { up: 'down', down: 'up', left: 'right', right: 'left' }[player.facing]; } }
    function walkTo(tx, ty) {
      if (paused || dialog || panelOpen || transition) return;
      var target = interactableAt(tx, ty);
      var goal = null;
      if (target || solidAt(tx, ty)) {
        var best = null;
        Object.keys(DIRS).forEach(function (k) { var d = DIRS[k], ax = tx + d[0], ay = ty + d[1]; if (!solidAt(ax, ay)) { var dist = Math.abs(ax - player.x) + Math.abs(ay - player.y); if (!best || dist < best.dist) best = { x: ax, y: ay, dist: dist, face: { up: 'down', down: 'up', left: 'right', right: 'left' }[k] }; } });
        if (!best) return;
        goal = best;
      } else goal = { x: tx, y: ty };
      var path = bfs(player.x, player.y, goal.x, goal.y);
      if (!path) return;
      if (roamOn() && !S.driving) {
        var wx = player.x, wy = player.y, wps = [];
        path.forEach(function (dd) { wx += DIRS[dd][0]; wy += DIRS[dd][1]; wps.push([wx, wy]); });
        roam.wps = wps; roam.wpEnd = target ? { face: goal.face } : null; player.path = []; player.pathEnd = null;
        if (!wps.length && roam.wpEnd) { roam.heading = FACE_ANG[roam.wpEnd.face]; roam.wpEnd = null; updatePrompt(); }
        return;
      }
      player.path = path;
      player.pathEnd = target ? { face: goal.face, obj: target } : null;
    }
    function bfs(sx, sy, tx, ty) {
      if (sx === tx && sy === ty) return [];
      var seen = {}; seen[sx + ',' + sy] = null;
      var q = [[sx, sy]], n = 0;
      while (q.length && n++ < 2500) {
        var cur = q.shift();
        var ks = Object.keys(DIRS);
        for (var i = 0; i < ks.length; i++) {
          var d = DIRS[ks[i]], nx = cur[0] + d[0], ny = cur[1] + d[1], key = nx + ',' + ny;
          if (key in seen || solidAt(nx, ny)) continue;
          seen[key] = ks[i];
          if (nx === tx && ny === ty) { var path = [], x = nx, y = ny; while (!(x === sx && y === sy)) { var dir = seen[x + ',' + y]; path.unshift(dir); var dd = DIRS[dir]; x -= dd[0]; y -= dd[1]; } return path; }
          if (portalAt(nx, ny) && !(nx === tx && ny === ty)) continue;   // don't walk through a door on the way somewhere else
          q.push([nx, ny]);
        }
      }
      return null;
    }

    /* ---- interaction ---- */
    function facingTile() { var d = DIRS[player.facing]; return { x: player.x + d[0], y: player.y + d[1] }; }
    function interact() {
      if (paused || panelOpen || transition) return;
      if (dialog) { advanceDialog(); return; }
      if (card) { closeCard(); return; }   /* v0.14 */
      if (player.moving) return;
      if (S.driving) { getOut(); return; }
      if (grab) { dropGrab(); return; }   /* v0.13 */
      var tip = tipHere();
      if (tip) { grab = tip; if (cfg.onFloor) cfg.onFloor(tip.plane.id, tip.arrow, 'grab', ctxOf()); renderCoords(); updatePrompt(); return; }
      var o = target();
      if (!o) return;
      if (o.type === 'car') { getIn(o); return; }
      if (o.type === 'balance-part') { if (cfg.onBalance) cfg.onBalance(o.balance.id, o.part, ctxOf()); return; }   /* v0.14 */
      if (o.type === 'sign') { say(null, evalProp(o.text)); return; }
      if (o.type === 'npc') {
        if (!o.fixed) o._face = roamOn() ? snapFacing(Math.atan2(roam.fx - (o.x + 0.5), roam.fy - (o.y + 0.5))) : { up: 'down', down: 'up', left: 'right', right: 'left' }[player.facing];
        var np = evalProp(o.panel);   /* v0.15: a person who opens a panel */
        if (np) { var nwhy = evalProp(o.locked); if (nwhy) { say(evalProp(o.name), typeof nwhy === 'string' ? nwhy : 'Not yet.'); return; } openPanel(np); return; }
        say(evalProp(o.name), evalProp(o.say)); return;
      }
      if (o.type === 'hotspot') { var why = evalProp(o.locked); if (why) { say(null, typeof why === 'string' ? why : 'Locked for now.'); return; } openPanel(o.panel); }
    }
    function updatePrompt() {
      if (card) { promptEl.hidden = true; prompt = null; return; }   /* v0.14: the card says what to do */
      if (S.driving && !dialog && !panelOpen) { promptEl.innerHTML = '<kbd>' + KEY_LABEL + '</kbd> Get out'; promptEl.hidden = false; prompt = null; return; }
      if (!dialog && !panelOpen && (grab || tipHere())) {   /* v0.13 */
        var ta = grab ? grab.arrow : tipHere().arrow;
        promptEl.innerHTML = '<kbd>' + KEY_LABEL + '</kbd> ' + (grab ? 'Put the tip down' : 'Grab the tip of ' + esc(ta.label || 'the arrow'));
        promptEl.hidden = false; prompt = null; return;
      }
      var o = target();
      if (!o || dialog || panelOpen) { promptEl.hidden = true; prompt = null; return; }
      prompt = o;
      var verb = o.type === 'balance-part' ? balanceVerb(o) : o.type === 'npc' ? (evalProp(o.panel) && o.label ? evalProp(o.label) : 'Talk to ' + (evalProp(o.name) || 'them')) : o.type === 'sign' ? 'Read the sign' : o.type === 'car' ? (o.parked ? 'Look at ' + (o.label || 'the car') : 'Get in ' + (o.label || 'the car')) : (evalProp(o.locked) ? '🔒 ' : '') + (o.label || 'Use');
      promptEl.innerHTML = '<kbd>' + KEY_LABEL + '</kbd> ' + esc(verb);
      promptEl.hidden = false;
    }

    /* ---- dialogue ---- */
    function say(name, lines) {
      if (lines == null) return;
      if (card) closeCard();
      var arr = Array.isArray(lines) ? lines.slice() : [String(lines)];
      arr = arr.filter(function (l) { return l != null && String(l).length; });
      if (!arr.length) return;
      dialog = { name: name, lines: arr, i: 0, shown: 0, done: false };
      dname.textContent = name || ''; dname.hidden = !name;
      dlg.hidden = false; promptEl.hidden = true;
      typeLine();
    }
    function typeLine() {
      var line = dialog.lines[dialog.i];
      dialog.shown = 0; dialog.done = false; dmore.style.visibility = 'hidden';
      clearInterval(dialog.timer);
      dialog.timer = setInterval(function () { dialog.shown += 2; dtext.textContent = line.slice(0, dialog.shown); if (dialog.shown >= line.length) { finishLine(); } }, 16);
    }
    function finishLine() { clearInterval(dialog.timer); dtext.textContent = dialog.lines[dialog.i]; dialog.done = true; dmore.style.visibility = 'visible'; dmore.textContent = dialog.i < dialog.lines.length - 1 ? '▼' : '✕'; }
    function closeDialog() { if (!dialog) return; clearInterval(dialog.timer); dialog = null; dlg.hidden = true; }
    function advanceDialog() {
      if (!dialog) return;
      if (!dialog.done) { finishLine(); return; }
      if (dialog.i < dialog.lines.length - 1) { dialog.i++; typeLine(); return; }
      clearInterval(dialog.timer); dialog = null; dlg.hidden = true; updatePrompt();
    }

    /* ---- panels ---- */
    function openPanel(id, onClose) {
      var p = panels[id];
      if (!p) { say(null, 'Nothing here yet (panel "' + id + '" is not defined).'); return; }
      if (card) closeCard();
      panelOpen = { id: id, onClose: onClose };
      S.opened = S.opened || {}; S.opened[id] = (S.opened[id] || 0) + 1;
      held = {};
      panelTitle.innerHTML = '<b>' + esc(evalProp(p.title) || id) + '</b>' + (p.subtitle ? '<span>' + esc(evalProp(p.subtitle)) + '</span>' : '');
      panelBody.innerHTML = '';
      var node = panelNodes[id];
      if (!node || p.rebuild) { node = document.createElement('div'); node.className = 'hw-panel-host'; p.build(node, { close: closePanel, world: api, state: S, id: id }); panelNodes[id] = node; }
      panelBody.appendChild(node);
      stage.hidden = true; panelEl.hidden = false;
      promptEl.hidden = true;
      announce();   // v0.4: teammates see ✎ on my tag
      window.scrollTo(0, Math.max(0, mount.getBoundingClientRect().top + window.scrollY - 10));
      if (cfg.onPanelOpen) cfg.onPanelOpen(id);
      var first = node.querySelector('input,button,textarea,select,[tabindex]'); if (first) try { first.focus({ preventScroll: true }); } catch (e) {}
    }
    function closePanel() {
      if (!panelOpen) return;
      var id = panelOpen.id, cb = panelOpen.onClose;
      panelOpen = null;
      panelEl.hidden = true; stage.hidden = false;
      if (cfg.onPanelClose) cfg.onPanelClose(id);
      refresh();
      if (cb) cb();
      focus();
      updatePrompt();
    }
    mount.querySelector('.hw-back').onclick = closePanel;

    /* ---- HUD / tasks list ---- */
    function doneOf(id) { var p = panels[id]; if (!p || !p.done) return 0; var v = p.done(ctxOf()); return v === true ? 1 : v === false || v == null ? 0 : Math.max(0, Math.min(1, +v)); }
    function renderTasks() {
      var ul = tasksEl.querySelector('ul'), items = [];
      Object.keys(cfg.maps).forEach(function (mid) {
        (cfg.maps[mid].objects || []).forEach(function (o) {
          var pid = o.type === 'hotspot' ? o.panel : (o.type === 'portal' && o.to && o.to.panel) ? o.to.panel : null;
          if (!pid || !panels[pid] || evalProp(o.hidden)) return;
          var d = doneOf(pid), why = evalProp(o.locked);
          items.push('<li class="' + (d >= 1 ? 'ok' : why ? 'lock' : '') + '"><span class="ic">' + (d >= 1 ? '✓' : why ? '🔒' : d > 0 ? '◐' : '○') + '</span><span><b>' + esc(evalProp(panels[pid].title) || pid) + '</b> <small>' + esc(cfg.maps[mid].title || mid) + (o.label ? ' · ' + o.label : '') + '</small>' + (why && typeof why === 'string' ? '<small class="why">' + esc(why) + '</small>' : '') + '</span></li>');
        });
      });
      ul.innerHTML = items.join('') || '<li>Nothing to do yet.</li>';
      if (cfg.objective) hudObj.textContent = cfg.objective(ctxOf()) || '';
      if (cfg.hud) hudExtra.innerHTML = cfg.hud(ctxOf()) || '';
    }
    mount.querySelector('.hw-tasks-btn').onclick = function () { tasksEl.hidden = false; renderTasks(); };
    mount.querySelector('.hw-tasks-close').onclick = function () { tasksEl.hidden = true; focus(); };

    /* ---- v0.4: teammates ---- */
    function peersOn() { return cfg.peers !== false && HS && HS.team; }
    function onPeerUpdate(member, data) {
      var id = member && member.id; if (!id) return;
      if (!data) { if (peers[id]) { if (peers[id].tag) peers[id].tag.remove(); delete peers[id]; } renderPeersHud(); return; }
      var p = peers[id];
      if (!p) { p = peers[id] = { member: member, data: data, prev: { x: data.x, y: data.y }, cur: { x: data.x, y: data.y }, t0: -9999, tag: null }; }
      else {
        if (p.data.map === data.map && (p.cur.x !== data.x || p.cur.y !== data.y)) { p.prev = { x: p.cur.x, y: p.cur.y }; p.cur = { x: data.x, y: data.y }; p.t0 = frameClock; }
        else if (p.data.map !== data.map) { p.prev = { x: data.x, y: data.y }; p.cur = { x: data.x, y: data.y }; p.t0 = -9999; }
        p.data = data; p.member = member;
      }
      renderPeersHud();
    }
    function renderPeersHud() {
      if (!hudPeers) return;
      var here = [], away = [];
      Object.keys(peers).forEach(function (id) { var p = peers[id], nm = (p.member.name || '').split(' ')[0]; if (p.data.map === mapId) here.push(nm + (p.data['in'] ? ' ✎' : '')); else { var mt = cfg.maps[p.data.map] && cfg.maps[p.data.map].title; away.push(nm + (mt ? ' — ' + mt : '')); } });
      hudPeers.textContent = (here.length ? 'With you: ' + here.join(', ') : '') + (here.length && away.length ? ' · ' : '') + (away.length ? 'Elsewhere: ' + away.join(', ') : '');
      hudPeers.hidden = !here.length && !away.length;
    }
    /* my own position: whenever it changes, tell the team (the lesson kit coalesces) */
    function announce() {
      if (!peersOn() || !S || !mapId) return;
      var tx = player.moving ? player.moving.tx : player.x, ty = player.moving ? player.moving.ty : player.y;
      var car = driving();
      var sig = [mapId, tx, ty, player.facing, !!player.moving || roam.moving, S.driving || '', panelOpen ? panelOpen.id : ''].join('|');
      if (sig === lastSig) return;
      lastSig = sig;
      HS.sendPos({ map: mapId, x: tx, y: ty, facing: player.facing, moving: !!player.moving || roam.moving, look: S.look, driving: S.driving || null, car: car ? (car.color || '#b3261e') : null, vehicle: car ? (car.sprite || 'car') : null, 'in': panelOpen ? panelOpen.id : null });
    }
    function drawPeers(ox, oy, drawables) {
      Object.keys(peers).forEach(function (id) {
        var p = peers[id]; if (p.data.map !== mapId) { if (p.tag) p.tag.hidden = true; return; }
        var dur = p.data.driving ? DRIVE_MS : STEP_MS, e = Math.min(1, (frameClock - p.t0) / dur);
        var x = (p.prev.x + (p.cur.x - p.prev.x) * e) * T, y = (p.prev.y + (p.cur.y - p.prev.y) * e) * T;
        var walking = e < 1 || p.data.moving;
        drawables.push({ y: y - 0.5, f: function () {
          if (p.data.driving) { ctx.drawImage(vehicleSprite({ sprite: p.data.vehicle }, p.data.car || '#b3261e', p.data.facing || 'down'), Math.round(x - ox), Math.round(y - oy)); return; }
          var look = Object.assign({}, DEFAULT_LOOK, p.data.look || {});
          drawSprite(ctx, look, p.data.facing || 'down', walking ? Math.floor(frameClock / 120) % 2 : 0, x - ox, y - oy);
          if (tileAt(p.cur.x, p.cur.y).grass && e > 0.5) { ctx.save(); ctx.translate(p.cur.x * T - ox, p.cur.y * T - oy); paintGrassOver(ctx, p.cur.x, p.cur.y); ctx.restore(); }
        } });
        if (!p.tag) { p.tag = document.createElement('div'); p.tag.className = 'hw-peer-tag'; labels.appendChild(p.tag); }
        p.tag.hidden = false;
        var txt = (p.member.name || '').split(' ')[0] + (p.data['in'] ? ' ✎' : '');
        if (p.tag.textContent !== txt) p.tag.textContent = txt;
        var scale = view.clientWidth / cv.width;
        p.tag.style.left = (x + T / 2 - ox) * scale + 'px'; p.tag.style.top = (y - oy - 8) * scale + 'px';
      });
    }
    if (HS && HS.onPeer) unsubPeer = HS.onPeer(onPeerUpdate);
    if (HS && HS.registerWorld) HS.registerWorld({ state: function () { return S; }, refresh: function () { refresh(); } });

    /* ---- render loop ---- */
    function draw(dt) {
      frameClock += dt;
      announce();
      if (map) map.objs.forEach(function (o) { if (o.type !== 'balance') return; var d = bal.by[o.id], want = d ? Math.max(-1, Math.min(1, +d.tilt || 0)) : 0; o._tilt = (o._tilt || 0) + (want - (o._tilt || 0)) * Math.min(1, dt / 260); });   /* v0.14: the beam swings */
      var plNow = planeNow();
      if (plNow !== planeWas) { planeWas = plNow; if (grab && grab.plane !== plNow) dropGrab(); renderCoords(); updatePrompt(); if (cfg.onPlane) cfg.onPlane(plNow ? plNow.id : null, ctxOf()); }
      var rOn = roamOn();
      if (rOn !== roam.was) { if (rOn) roamSync(); else { roam.moving = false; roam.z = 0; } roam.was = rOn; roamUi(rOn); }
      if (player.moving) {
        player.moving.t += dt / stepMs();
        if (player.moving.t >= 1) arrive();
      }
      if (rOn && !S.driving) roamWalk(dt);
      else if (!player.moving && !dialog && !panelOpen && !paused && !transition) {
        if (player.path.length) { var dir = player.path.shift(); if (!tryStep(dir)) player.path = []; if (!player.path.length && player.pathEnd && !player.moving) { player.facing = player.pathEnd.face; player.pathEnd = null; updatePrompt(); } }
        else if (player.pathEnd) { player.facing = player.pathEnd.face; S.facing = player.facing; player.pathEnd = null; updatePrompt(); }
        else if (rOn) roamDrive();
        else { var ks = ['up', 'down', 'left', 'right']; for (var i = 0; i < ks.length; i++) if (held[ks[i]]) { tryStep(ks[i]); break; } }
      }
      if (rOn) {   /* a car's nose turns smoothly; the camera swings in behind */
        if (S.driving) { roam.heading = angWrap(roam.heading + angWrap(FACE_ANG[player.facing] - roam.heading) * Math.min(1, dt / 110)); roam.moving = !!player.moving; roam.z = 0; }
        if (!roam.drag && roam.moving) roam.yawOff += (0 - roam.yawOff) * Math.min(1, dt / 700);
        roam.yaw = angWrap(roam.yaw + angWrap(roam.heading + roam.yawOff - roam.yaw) * Math.min(1, dt / (S.driving ? 170 : 230)));
        if (compassEl) compassEl.style.transform = 'rotate(' + (roam.yaw - Math.PI) + 'rad)';
      }
      var px = player.x * T, py = player.y * T;
      if (player.moving) { var m = player.moving, e = m.t; px = (m.fx + (m.tx - m.fx) * e) * T; py = (m.fy + (m.ty - m.fy) * e) * T; }
      else if (rOn && !S.driving) { px = (roam.fx - 0.5) * T; py = (roam.fy - 0.5) * T; }
      var cx = clampCam(px + T / 2 - (VW * T) / 2, map.w * T, VW * T), cy = clampCam(py + T / 2 - (VH * T) / 2, map.h * T, VH * T);
      cam.x += (cx - cam.x) * Math.min(1, dt / 80); cam.y += (cy - cam.y) * Math.min(1, dt / 80);
      var ox = Math.round(cam.x), oy = Math.round(cam.y);
      if (is3d()) {   /* v0.9: the renderer draws this frame; labels and name tags follow its camera */
        var ps = peersOn() ? peers3d() : [];
        view3d.frame({ x: px / T, y: py / T, dt: dt, peers: ps, roam: rOn ? { yaw: roam.yaw, pitch: roam.pitch, dist: roam.dist, heading: roam.heading, z: roam.z, moving: roam.moving, driving: !!S.driving } : null,
          focus: plNow ? { x: plNow.x, y: plNow.y, w: plNow.w, h: plNow.h } : null });
        if (!is3d()) return;   /* it gave up during this frame */
        for (var li = 0; li < labels.children.length; li++) { var L3 = labels.children[li], o3 = L3._o; if (!o3) continue; var q3 = view3d.anchor(o3); L3.style.left = q3.x + 'px'; L3.style.top = Math.max(24, q3.y) + 'px'; }   /* a name stays in view when its roof is cut off */
        placeBalanceLabels();   /* v0.14 */
        ps.forEach(function (it) {
          var p = it.p; if (!p.tag) { p.tag = document.createElement('div'); p.tag.className = 'hw-peer-tag'; labels.appendChild(p.tag); }
          p.tag.hidden = false;
          var txt = (p.member.name || '').split(' ')[0] + (p.data['in'] ? ' ✎' : ''); if (p.tag.textContent !== txt) p.tag.textContent = txt;
          var q = view3d.project(it.x + 0.5, it.y + 0.5, 1.3); p.tag.style.left = q.x + 'px'; p.tag.style.top = q.y + 'px';
        });
        return;
      }
      ctx.fillStyle = '#05040f'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(staticCv, -ox, -oy);
      drawFloor2D(ox, oy);
      /* dynamic objects, sorted by y so the player walks in front of/behind things */
      var drawables = [];
      map.objs.forEach(function (o) {
        if (evalProp(o.hidden)) return;
        if (o.type === 'npc') drawables.push({ y: o.y * T, f: function () { var bob = Math.floor(frameClock / 600) % 2; if (o.art) { var a = artSprite(o.art); ctx.drawImage(a, Math.round(o.x * T - ox + (T - a.width) / 2), Math.round(o.y * T - oy + T - a.height - bob)); return; } var look = Object.assign({}, DEFAULT_LOOK, o.look || {}); drawSprite(ctx, look, o._face || o.facing || 'down', 0, o.x * T - ox, o.y * T - oy - bob); } });
        if (o.type === 'hotspot') drawables.push({ y: o.y * T - 1, f: function () { ctx.save(); ctx.translate(o.x * T - ox, o.y * T - oy); (ICON_PAINT[o.icon] || ICON_PAINT.desk)(ctx); ctx.restore(); drawMarker(o, o.x * T - ox, o.y * T - oy); } });
        if (o.type === 'item' && !isPicked(o)) drawables.push({ y: o.y * T - 2, f: function () { var bob = Math.round(Math.sin(frameClock / 250 + o.x) * 1.5); ctx.save(); ctx.translate(o.x * T - ox, o.y * T - oy + bob); (ICON_PAINT[o.icon] || ICON_PAINT.coin)(ctx); ctx.restore(); } });
        if (o.type === 'portal' && o.to && o.to.panel) drawables.push({ y: o.y * T - 1, f: function () { drawMarker(o, o.x * T - ox, o.y * T - oy - 10); } });
        if (o.type === 'balance') drawables.push({ y: o.y * T + 1, f: function () { drawBalance2D(o, ox, oy); } });   /* v0.14 */
        if (o.type === 'building' && o.door) { var pid = portalPanelOf(o); if (pid) drawables.push({ y: 0, f: function () { drawMarkerFor(pid, o, (o.x + o.w / 2) * T - T / 2 - ox, o.y * T - oy - 2); } }); }
      });
      /* v0.3: parked cars on this map */
      cars.forEach(function (o) { if (evalProp(o.hidden) || S.driving === o.id || peerDriving(o.id)) return; var p = carPos(o); if (p.map !== mapId) return; drawables.push({ y: p.y * T, f: function () { ctx.drawImage(vehicleSprite(o, o.color || '#b3261e', o.facing || 'down'), p.x * T - ox, p.y * T - oy); } }); });
      /* v0.4: teammates on this map */
      if (peersOn()) drawPeers(ox, oy, drawables);
      drawables.push({ y: py, f: function () {
        var car = driving();
        if (car) { var bump = player.moving ? (Math.floor(frameClock / 90) % 2) : 0; ctx.drawImage(vehicleSprite(car, car.color || '#b3261e', player.facing), Math.round(px - ox), Math.round(py - oy - bump)); return; }
        var frame = player.moving ? Math.floor(frameClock / 120) % 2 : 0;
        drawSprite(ctx, S.look, player.facing, frame, px - ox, py - oy);
        /* v0.2: in tall grass the player's legs are hidden by the blades */
        var gx = player.moving ? player.moving.tx : player.x, gy = player.moving ? player.moving.ty : player.y;
        if (tileAt(gx, gy).grass && (!player.moving || player.moving.t > 0.5)) { ctx.save(); ctx.translate(gx * T - ox, gy * T - oy); paintGrassOver(ctx, gx, gy); ctx.restore(); }
      } });
      drawables.sort(function (a, b) { return a.y - b.y; }).forEach(function (d) { d.f(); });
      /* v0.2: sparkles for finds and pickups */
      for (var ei = effects.length - 1; ei >= 0; ei--) {
        var ef = effects[ei], age = frameClock - ef.t0;
        if (age > 700) { effects.splice(ei, 1); continue; }
        ctx.save(); ctx.translate(ef.x * T - ox, ef.y * T - oy);
        for (var k = 0; k < 6; k++) { var ang = k * 1.047 + age / 400, r = 3 + age / 60; ctx.fillStyle = k % 2 ? '#ffd84d' : '#fff'; ctx.fillRect(Math.round(8 + Math.cos(ang) * r) - 1, Math.round(6 + Math.sin(ang) * r - age / 90) - 1, 2, 2); }
        ctx.restore();
      }
      /* labels follow the camera */
      var scale = view.clientWidth / cv.width;
      placeBalanceLabels();   /* v0.14 */
      for (var i = 0; i < labels.children.length; i++) { var L = labels.children[i], o = L._o; if (!o) continue; /* v0.4: teammate tags position themselves */ L.style.left = ((o.x + o.w / 2) * T - ox) * scale + 'px'; L.style.top = (o.y * T - oy - 4) * scale + 'px'; }
    }
    function portalPanelOf(b) { var p = map.objs.filter(function (o) { return o.type === 'portal' && o.x === b.door.x && o.y === b.door.y; })[0]; return p && p.to && p.to.panel ? p.to.panel : null; }
    function drawMarker(o, x, y) { var pid = o.panel || (o.to && o.to.panel); if (pid) drawMarkerFor(pid, o, x, y - 10); }
    function drawMarkerFor(pid, o, x, y) {
      var d = doneOf(pid), why = evalProp(o.locked);
      var bob = Math.sin(frameClock / 300) * 1.5;
      ctx.save(); ctx.translate(Math.round(x), Math.round(y + bob));
      if (d >= 1) { ctx.fillStyle = '#1f7a3d'; ctx.fillRect(4, 0, 8, 8); ctx.fillStyle = '#fff'; ctx.fillRect(6, 4, 1, 2); ctx.fillRect(7, 5, 1, 1); ctx.fillRect(8, 3, 1, 2); ctx.fillRect(9, 2, 1, 1); }
      else if (why) { ctx.fillStyle = '#5b6485'; ctx.fillRect(5, 3, 6, 5); ctx.fillStyle = '#9aa3c4'; ctx.fillRect(6, 1, 1, 3); ctx.fillRect(9, 1, 1, 3); ctx.fillRect(6, 1, 4, 1); }
      else { ctx.fillStyle = '#ffd84d'; ctx.fillRect(6, 0, 4, 5); ctx.fillRect(6, 6, 4, 2); }
      ctx.restore();
    }
    function loop(t) { var dt = Math.min(50, t - (lastT || t)); lastT = t; if (!panelOpen && mount.isConnected) draw(dt); api._raf = requestAnimationFrame(loop); }

    /* ---- input ---- */
    var KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
    function onKey(e) {
      if (panelOpen || paused) return;
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'Escape') { if (card) closeCard(); if (dialog) { closeDialog(); updatePrompt(); } if (!tasksEl.hidden) tasksEl.hidden = true; return; }
      if (card && e.type === 'keydown' && /^[0-9]$/.test(e.key)) { var ki = (card.buttons || []).map(function (b) { return b.key; }).indexOf(e.key); if (ki >= 0) { e.preventDefault(); pressCard(ki); } return; }   /* v0.14 */
      if (e.type === 'keydown' && (e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); fullscreen(); return; }   // v0.5
      if (!tasksEl.hidden) return;
      var d = KEYS[e.key];
      if (d) { e.preventDefault(); if (e.type === 'keydown') { held[d] = true; player.path = []; roam.wps = []; if (dialog) return; if (!player.moving && !roamOn()) { player.facing = d; S.facing = d; updatePrompt(); } } else delete held[d]; return; }
      if (e.key === 'Shift') { if (e.type === 'keydown') held.run = true; else delete held.run; return; }
      if (e.type === 'keydown' && e.key === ' ' && roamOn() && !dialog && !S.driving) { e.preventDefault(); roamJump(); return; }
      if (e.type === 'keydown' && (e.key === ' ' || e.key === 'Enter' || e.key === 'e' || e.key === 'E')) { e.preventDefault(); interact(); }
    }
    stage.addEventListener('keydown', onKey); stage.addEventListener('keyup', onKey);
    stage.addEventListener('blur', function () { held = {}; });
    mount.querySelectorAll('.hw-pad button').forEach(function (b) {
      var d = b.dataset.d;
      var down = function (e) { e.preventDefault(); held[d] = true; player.path = []; roam.wps = []; if (!player.moving && !dialog && !roamOn()) { player.facing = d; updatePrompt(); } };
      var up = function (e) { e.preventDefault(); delete held[d]; };
      b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
    });
    mount.querySelector('.hw-a').addEventListener('click', function () { interact(); focus(); });
    cv.addEventListener('click', function (e) {
      if (dialog) { advanceDialog(); return; }
      var r = cv.getBoundingClientRect(), scale = r.width / cv.width;
      var tx = Math.floor((e.clientX - r.left) / scale / T + cam.x / T), ty = Math.floor((e.clientY - r.top) / scale / T + cam.y / T);
      walkTo(tx, ty); focus();
    });
    dlg.addEventListener('click', advanceDialog);
    mount.querySelector('.hw-card-x').addEventListener('click', function () { closeCard(); focus(); });
    function focus() { try { stage.focus({ preventScroll: true }); } catch (e) {} }


    /* ---- v0.9: the 3D view ----
       The renderer is a separate file served by the site. This block only loads it, hands
       it read access to the world, and switches between the two canvases. */
    var view3d = null, cv3 = null, loading3d = false, btn3d = mount.querySelector('.hw-3d-btn');
    var URL_3D = cfg.view3dUrl || window.WYZ_3D_URL || '/kit3d/wyz-world-3d.js';
    function can3d() { return cfg.view3d !== false && /^https?:$/.test(location.protocol) && hasWebGL(); }
    function is3d() { return !!(view3d && view3d.on); }
    function remember3d(v) { try { localStorage.setItem('wyz:view', v); } catch (e) {} }
    function stored3d() { try { return localStorage.getItem('wyz:view'); } catch (e) { return null; } }
    function wanted3d() {
      var q = /[?&]view=(3d|2d)\b/.exec(location.search);
      if (q) { remember3d(q[1]); return q[1] === '3d'; }
      if (cfg.view === '3d' || cfg.view === '2d') return cfg.view === '3d';
      return stored3d() !== '2d';   /* v0.10: 3D unless this browser chose 2D, or fell back to it */
    }
    /* v0.10: while the renderer loads at the start, the 2D map stays hidden so the world does not
       flash from one look to the other. If loading takes longer than this, the 2D map shows meanwhile. */
    var WAIT_3D_MS = 2500, wait3dT = 0;
    function wait3d(on) {
      clearTimeout(wait3dT); view.classList.toggle('is-3d-wait', !!on);
      if (on) wait3dT = setTimeout(function () { view.classList.remove('is-3d-wait'); }, WAIT_3D_MS);
    }
    function markerOf(o) {
      var pid = o.type === 'building' ? (o.door ? portalPanelOf(o) : null) : (o.panel || (o.to && o.to.panel));
      if (!pid) return null;
      return doneOf(pid) >= 1 ? 'done' : evalProp(o.locked) ? 'locked' : 'todo';
    }
    function peers3d() {
      var out = [];
      Object.keys(peers).forEach(function (id) {
        var p = peers[id]; if (p.data.map !== mapId) { if (p.tag) p.tag.hidden = true; return; }
        var dur = p.data.driving ? DRIVE_MS : STEP_MS, e = Math.min(1, (frameClock - p.t0) / dur);
        out.push({ id: id, p: p, x: p.prev.x + (p.cur.x - p.prev.x) * e, y: p.prev.y + (p.cur.y - p.prev.y) * e, facing: p.data.facing || 'down', walking: e < 1 || !!p.data.moving,
          look: Object.assign({}, DEFAULT_LOOK, p.data.look || {}), driving: !!p.data.driving, car: p.data.car || '#b3261e', vehicle: p.data.vehicle || 'car', grass: !!tileAt(p.cur.x, p.cur.y).grass });
      });
      return out;
    }
    /* What the renderer may read. It never writes to the world; tap() and fail() are its only ways back in. */
    function host3d() {
      return {
        api: 1, canvas: cv3, view: view, T: T, hash: hash, WIZZY: WIZZY, defaultLook: DEFAULT_LOOK,
        map: function () { return map; }, tileAt: tileAt, paintTile: paintTile,
        paintIcon: function (c, icon) { (ICON_PAINT[icon] || ICON_PAINT.desk)(c); }, artSprite: artSprite,
        evalProp: evalProp, isPicked: isPicked, markerOf: markerOf,
        cars: function () { return cars; }, carPos: carPos, driving: driving, peerDriving: peerDriving,
        floor: function () { return floor; }, fromPlane: fromPlane, planeOrigin: planeOrigin,
        balance: function () { return bal; },   /* v0.14 */
        player: player, state: function () { return S; }, cam: cam, size: function () { return { w: VW, h: VH }; }, clock: function () { return frameClock; },
        tap: function (tx, ty) { if (dialog) { advanceDialog(); return; } walkTo(tx, ty); focus(); },
        fail: function (why) { set3d(false, true); remember3d('2d'); if (btn3d) btn3d.hidden = true; toast(why === 'slow' ? '3D runs slowly on this computer, so the map is back in 2D.' : 'The 3D view stopped, so the map is back in 2D.', 4200); }
      };
    }
    function show3d(on) {
      if (view3d) view3d.on = on;
      view.classList.toggle('is-3d', on);
      if (cv3) cv3.hidden = !on;
      if (btn3d) { btn3d.textContent = on ? '2D' : '3D'; btn3d.title = on ? 'Switch to the 2D map' : 'Switch to the 3D map'; btn3d.setAttribute('aria-label', btn3d.title); }
    }
    function set3d(on, silent) {
      if (!on) { show3d(false); if (!silent) remember3d('2d'); return; }
      if (view3d) { show3d(true); remember3d('3d'); return; }
      if (loading3d || !can3d()) return;
      loading3d = true;
      if (btn3d) btn3d.textContent = '…';
      cv3 = document.createElement('canvas'); cv3.className = 'hw-cv3'; cv3.hidden = true;
      cv.parentNode.insertBefore(cv3, cv.nextSibling);
      cv3.addEventListener('click', function (e) { if (!is3d()) return; if (roam.dragged) { roam.dragged = false; focus(); return; } if (dialog) { advanceDialog(); return; } var t = view3d.pick(e.clientX, e.clientY); if (t) walkTo(t.x, t.y); focus(); });
      /* v0.11: walking freely, drag the view to look around and use the wheel to zoom */
      cv3.addEventListener('pointerdown', function (e) { if (!roamOn()) return; roam.drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; roam.dragged = false; });
      cv3.addEventListener('pointermove', function (e) {
        var g = roam.drag; if (!g || !roamOn()) return;
        var dx = e.clientX - g.x, dy = e.clientY - g.y;
        if (!roam.dragged && Math.abs(dx) + Math.abs(dy) > 5) { roam.dragged = true; try { cv3.setPointerCapture(g.id); } catch (er) {} }
        if (roam.dragged) { roam.yawOff = angWrap(roam.yawOff - dx * 0.008); roam.pitch = Math.max(0.12, Math.min(1.15, roam.pitch + dy * 0.004)); g.x = e.clientX; g.y = e.clientY; }
      });
      var endDrag = function () { roam.drag = null; };
      cv3.addEventListener('pointerup', endDrag); cv3.addEventListener('pointercancel', endDrag);
      cv3.addEventListener('wheel', function (e) { if (!roamOn()) return; e.preventDefault(); roam.dist = Math.max(2.2, Math.min(9, roam.dist * (1 + e.deltaY * 0.0012))); }, { passive: false });
      var load;
      try { load = (new Function('u', 'return import(u)'))(URL_3D); } catch (e) { load = Promise.reject(e); }
      load.then(function (m) {
        view3d = m.create(host3d());
        loading3d = false; wait3d(false); show3d(true); if (!silent) remember3d('3d');
      }).catch(function (e) {
        loading3d = false; view3d = null; wait3d(false);
        if (cv3) { cv3.remove(); cv3 = null; }
        show3d(false);
        if (btn3d) btn3d.hidden = true;
        if (!silent) toast('The 3D view is not available here, so the map stays 2D.', 4200);
        if (window.console) console.warn('WYZWorld: 3D view not loaded:', e && e.message ? e.message : e);
      });
    }
    var start3d = wanted3d();
    if (btn3d) {
      if (can3d()) { btn3d.hidden = false; show3d(false); }
      btn3d.addEventListener('click', function () { set3d(!is3d()); stage.focus(); });
    }

    /* ---- public ---- */
    function refresh() { renderTasks(); }
    var api = {
      sync: sync, refresh: refresh, say: say, toast: toast, sparkle: sparkle, openPanel: openPanel, closePanel: closePanel, focus: focus,
      getOut: getOut, carAt: function (id) { var c = carById(id); return c ? carPos(c) : null; }, get driving() { return S.driving || null; },
      teleport: function (m, x, y, facing) { closeDialog(); if (m !== mapId) loadMap(m); place(x, y, facing); if (S.driving) S.cars[S.driving] = { map: mapId, x: x, y: y }; updatePrompt(); },
      setLook: function (look) { S.look = Object.assign({}, DEFAULT_LOOK, look || {}); },
      pause: function () { paused = true; held = {}; }, resume: function () { paused = false; },
      get map() { return mapId; }, get player() { return { x: player.x, y: player.y, facing: player.facing, fx: roam.fx, fy: roam.fy, heading: roam.heading, roaming: roamOn() }; }, get state() { return S; },
      destroy: function () { cancelAnimationFrame(api._raf); if (unsubPeer) unsubPeer(); if (view3d) { try { view3d.dispose(); } catch (e) {} view3d = null; } mount.innerHTML = ''; },
      get view() { return is3d() ? '3d' : '2d'; },
      setView: function (v) { set3d(v === '3d'); },
      get peers() { return peers; },
      /* v0.13: planes on the floor */
      floor: function (id, drawing) { floor.by[id] = drawing || {}; floor.v++; if (grab && grab.plane.id === id) { var keep = (floor.by[id].arrows || []).filter(function (a) { return a.id === grab.arrow.id; })[0]; if (keep) grab.arrow = keep; else grab = null; } renderCoords(); updatePrompt(); },
      floorOf: function (id) { return floor.by[id] || null; },
      get plane() { var p = planeNow(); return p ? p.id : null; },
      get grabbing() { return grab ? { plane: grab.plane.id, arrow: grab.arrow.id } : null; },
      planeCoords: function () { var p = planeNow(); return p ? toPlane(p, player.x, player.y) : null; },
      toPlane: function (id, x, y) { var p = planeById(id); return p ? toPlane(p, x, y) : null; },
      fromPlane: function (id, px, py) { var p = planeById(id); return p ? fromPlane(p, px, py) : null; },
      fullscreen: fullscreen,
      get isFullscreen() { return isFull(); },
      /* v0.14: balance scales and the action card */
      balance: function (id, drawing) { bal.by[id] = drawing || {}; bal.v++; updatePrompt(); },
      balanceOf: function (id) { return bal.by[id] || null; },
      card: function (spec) { if (spec) openCard(spec); else if (card) closeCard(); },
      get cardOpen() { return !!card; },
    };
    fitView();
    sync();
    if (start3d && can3d()) { wait3d(true); set3d(true, true); }
    api._raf = requestAnimationFrame(loop);
    return api;
  }

  /* ------------------------------------------------- character creator */
  /* Can this browser draw 3D at all? Asked once. */
  var webglOk;
  function hasWebGL() {
    if (webglOk === undefined) {
      try { var t = document.createElement('canvas'); webglOk = !!(window.WebGLRenderingContext && (t.getContext('webgl2') || t.getContext('webgl'))); } catch (e) { webglOk = false; }
    }
    return webglOk;
  }

  function characterPicker(el, opts) {
    el = typeof el === 'string' ? document.querySelector(el) : el;
    injectCss();
    opts = opts || {};
    var look = Object.assign({}, DEFAULT_LOOK, opts.look || {});
    var dir = 'down', frame = 0;
    var rows = [['skin', 'Skin', SKINS], ['hair', 'Hair', HAIRS], ['shirt', 'Shirt', SHIRTS], ['pants', 'Pants', PANTS], ['hat', 'Hat', HATS]];
    el.innerHTML = '<div class="hw-picker"><div class="hw-preview"><canvas width="48" height="64"></canvas><div class="hw-turn"><button type="button" data-t="-1" aria-label="Turn left">↺</button><button type="button" data-t="1" aria-label="Turn right">↻</button></div></div><div class="hw-swatches">'
      + rows.map(function (r) { return '<div class="hw-row"><span>' + r[1] + '</span><div>' + r[2].map(function (c) { return '<button type="button" data-k="' + r[0] + '" data-c="' + (c || '') + '" class="hw-sw' + (c ? '' : ' none') + '" style="background:' + (c || 'transparent') + '" aria-label="' + r[1] + ' ' + (c || 'none') + '"></button>'; }).join('') + '</div></div>'; }).join('')
      + '<button type="button" class="hw-rand">Surprise me</button></div></div>';
    var cvs = el.querySelector('canvas'), c = cvs.getContext('2d'); c.imageSmoothingEnabled = false;
    var p3 = null;   /* v0.10: the 3D picture of the character, when the world will be 3D too */
    function paint() {
      if (p3) p3.set(look, dir, frame ? 0.5 : -0.5);
      else { c.clearRect(0, 0, 48, 64); c.save(); c.scale(4, 4); c.drawImage(sprite(look, dir, frame), 0, 0); c.restore(); }
      el.querySelectorAll('.hw-sw').forEach(function (b) { b.classList.toggle('on', (look[b.dataset.k] || '') === b.dataset.c); });
      if (opts.onChange) opts.onChange(Object.assign({}, look));
    }
    el.querySelectorAll('.hw-sw').forEach(function (b) { b.onclick = function () { look[b.dataset.k] = b.dataset.c || null; paint(); }; });
    el.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { var order = ['down', 'left', 'up', 'right']; dir = order[(order.indexOf(dir) + (+b.dataset.t) + 4) % 4]; paint(); }; });
    el.querySelector('.hw-rand').onclick = function () { look = randomLook(); paint(); };
    var walk = setInterval(function () { if (!el.isConnected) { clearInterval(walk); if (p3) { try { p3.dispose(); } catch (e) {} p3 = null; } return; } frame = frame ? 0 : 1; paint(); }, 400);
    paint();
    /* The picker shows what the world will show: the low-poly person, unless this browser is on the 2D map
       (its own choice, or a fallback), has no WebGL, or the page is a file on disk. The 2D sprite stays until
       the 3D picture is ready, and comes back if it stops. */
    var stored = null; try { stored = localStorage.getItem('wyz:view'); } catch (e) {}
    var asked = /[?&]view=(3d|2d)\b/.exec(location.search);
    if (opts.view3d !== false && (asked ? asked[1] : stored) !== '2d' && /^https?:$/.test(location.protocol) && hasWebGL()) {
      var load3;
      try { load3 = (new Function('u', 'return import(u)'))(opts.view3dUrl || window.WYZ_3D_URL || '/kit3d/wyz-world-3d.js'); } catch (e) { load3 = Promise.reject(e); }
      load3.then(function (m) {
        if (!m.portrait || !el.isConnected) return;
        var cv3 = document.createElement('canvas'); cv3.className = 'hw-preview3';
        cvs.parentNode.insertBefore(cv3, cvs);
        p3 = m.portrait(cv3, { onLost: function () { p3 = null; cv3.remove(); cvs.hidden = false; paint(); } });
        cvs.hidden = true; paint();
      }).catch(function () { /* the 2D picture is already there */ });
    }
    return { get look() { return Object.assign({}, look); }, set: function (l) { look = Object.assign({}, DEFAULT_LOOK, l || {}); paint(); } };
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function randomLook() { return { skin: pick(SKINS), hair: pick(HAIRS), shirt: pick(SHIRTS), pants: pick(PANTS), hat: Math.random() < 0.3 ? pick(HATS.slice(1)) : null }; }

  /* -------------------------------------------------------------- css */
  var CSS = '.hw-stage [hidden],.hw-stage[hidden],.hw-panel[hidden]{display:none !important}.hw-stage{outline:none !important;position:relative}.hw-stage:focus-visible .hw-view{box-shadow:0 0 0 3px #a9b7ea}'
    + '.hw-hud{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:14px;margin:0 0 8px;color:var(--muted,#5b6485)}.hw-hud .hw-map{font-weight:700;color:var(--ink,#101a3f)}.hw-hud .hw-obj{flex:1;min-width:0}.hw-hud .hw-obj:not(:empty)::before{content:"Objective: ";color:var(--muted,#5b6485);font-weight:600}'
    + '.hw-tasks-btn,.hw-tasks-close{font:600 13px inherit;padding:5px 11px;border-radius:999px;border:1.5px solid var(--line,#d3d9ee);background:#fff;color:var(--ink,#101a3f);cursor:pointer}'
    + '.hw-view{position:relative;width:100%;max-width:960px;aspect-ratio:5/3;background:#05040f;border-radius:12px;overflow:hidden;box-shadow:0 14px 34px -22px rgba(16,26,63,.9);user-select:none;-webkit-user-select:none;touch-action:none}'
    + '.hw-cv{display:block;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;cursor:pointer}'
    + '.hw-cv3{position:absolute;inset:0;display:block;width:100%;height:100%;cursor:pointer}.hw-cv3[hidden]{display:none}.hw-view.is-3d .hw-cv,.hw-view.is-3d-wait .hw-cv,.hw-view.is-3d-wait .hw-labels{visibility:hidden}'
    + '.hw-3d-btn{font:700 12px/1 system-ui,sans-serif;padding:7px 10px;border-radius:999px;border:1.5px solid var(--line,#d3d9ee);background:#fff;color:#101a3f;cursor:pointer}.hw-3d-btn[hidden]{display:none}.hw-mount:fullscreen .hw-3d-btn{background:#1a1933;color:#fff;border-color:#3a3960}'
    + '.hw-labels{position:absolute;inset:0;pointer-events:none}.hw-label{position:absolute;transform:translate(-50%,-100%);font:700 12px "IBM Plex Mono",ui-monospace,monospace;letter-spacing:.04em;color:#fff;background:rgba(5,4,15,.75);padding:2px 7px;border-radius:6px;white-space:nowrap}'
    + '.hw-fade{position:absolute;inset:0;background:#000;opacity:0;transition:opacity .22s;pointer-events:none}'
    + '.hw-toast{position:absolute;left:50%;top:16%;transform:translateX(-50%);background:#ffd84d;color:#101a3f;border:2px solid #101a3f;font:700 14px "IBM Plex Sans",system-ui,sans-serif;padding:7px 14px;border-radius:999px;pointer-events:none;white-space:nowrap;max-width:92%;overflow:hidden;text-overflow:ellipsis;box-shadow:0 6px 18px -8px rgba(0,0,0,.6);animation:hwpop .18s ease-out}'
    + '@keyframes hwpop{from{transform:translateX(-50%) scale(.85);opacity:0}}.hw-hud .hw-extra{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:13px;white-space:nowrap}'
    + '@media (max-width:560px){.hw-hud .hw-obj{flex-basis:100%;order:5;font-size:13px}}'
    /* v0.5: full screen */
    + '.hw-fs-btn{font:16px/1 system-ui,sans-serif;padding:5px 9px;border-radius:999px;border:1.5px solid var(--line,#d3d9ee);background:#fff;color:var(--ink,#101a3f);cursor:pointer}.hw-fs-btn[hidden]{display:none}'
    + '.hw-mount:fullscreen{background:#05040f;display:flex;flex-direction:column;padding:0;margin:0;width:100%;height:100%}'
    + '.hw-mount:fullscreen .hw-stage{flex:1;display:flex;flex-direction:column;min-height:0}'
    + '.hw-mount:fullscreen .hw-hud{margin:0;padding:8px 14px;background:#0b0a1a;color:#cdd3ea;flex:none}.hw-mount:fullscreen .hw-hud .hw-map{color:#fff}.hw-mount:fullscreen .hw-hud .hw-obj:not(:empty)::before{color:#9aa4c7}.hw-mount:fullscreen .hw-hud .hw-peers{color:#9fb0ff}'
    + '.hw-mount:fullscreen .hw-hud .hw-tasks-btn,.hw-mount:fullscreen .hw-fs-btn{background:#1a1933;color:#fff;border-color:#3a3960}'
    + '.hw-mount:fullscreen .hw-view{flex:1;min-height:0;width:100%;max-width:100%;max-height:100%;margin:0 auto;border-radius:0;box-shadow:none;align-self:center}'
    + '.hw-mount:fullscreen .hw-help{display:none}'
    + '.hw-mount:fullscreen .hw-panel{flex:1;min-height:0;overflow:auto;border:0;border-radius:0}.hw-mount:fullscreen .hw-panel-body{max-width:960px;margin:0 auto}'
    + '.hw-hud .hw-peers{font-size:12.5px;color:#1f3fae;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:46%}.hw-hud .hw-peers[hidden]{display:none}'
    + '.hw-peer-tag{position:absolute;transform:translate(-50%,-100%);font:600 11px "IBM Plex Sans",system-ui,sans-serif;color:#fff;background:rgba(31,63,174,.88);padding:1px 6px;border-radius:5px;white-space:nowrap;pointer-events:none;transition:left .12s linear,top .12s linear}.hw-peer-tag[hidden]{display:none}'
    + '.hw-dialog{position:absolute;left:3%;right:3%;bottom:4%;background:rgba(255,255,255,.96);color:#101a3f;border:3px solid #101a3f;border-radius:10px;padding:10px 40px 10px 14px;font:16px "IBM Plex Sans",system-ui,sans-serif;line-height:1.4;min-height:3.6em;cursor:pointer;box-shadow:0 6px 18px -8px rgba(0,0,0,.6)}'
    + '.hw-dname{font-weight:700;color:#1f3fae;font-size:13px;letter-spacing:.06em;text-transform:uppercase;margin-bottom:2px}.hw-dmore{position:absolute;right:12px;bottom:8px;font-size:13px;color:#1f3fae;animation:hwbob 1s infinite}'
    + '@keyframes hwbob{50%{transform:translateY(2px)}}'
    + '.hw-prompt{position:absolute;left:50%;top:6%;transform:translateX(-50%);background:rgba(5,4,15,.8);color:#fff;font:600 13px "IBM Plex Sans",system-ui,sans-serif;padding:5px 11px;border-radius:999px;pointer-events:none;white-space:nowrap}.hw-prompt kbd{font:700 11px ui-monospace,monospace;background:#fff;color:#101a3f;border-radius:4px;padding:1px 5px;margin-right:4px}'
    + '.hw-pad{position:absolute;left:10px;bottom:10px;display:grid;grid-template-columns:repeat(3,38px);grid-template-rows:repeat(3,38px);gap:2px;opacity:.9}.hw-pad button{grid-area:auto;border:0;border-radius:8px;background:rgba(255,255,255,.85);color:#101a3f;font-size:16px;cursor:pointer;touch-action:none}'
    + '.hw-pad [data-d=up]{grid-column:2;grid-row:1}.hw-pad [data-d=left]{grid-column:1;grid-row:2}.hw-pad [data-d=right]{grid-column:3;grid-row:2}.hw-pad [data-d=down]{grid-column:2;grid-row:3}'
    + '.hw-a{position:absolute;right:12px;bottom:14px;width:52px;height:52px;border-radius:50%;border:0;background:#ffd84d;color:#101a3f;font:800 18px "IBM Plex Sans",system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 0 #b8964a}.hw-a:active{transform:translateY(3px);box-shadow:0 1px 0 #b8964a}'
    + '@media (hover:hover) and (pointer:fine){.hw-pad{display:none}.hw-a{display:none}}'
    + '.hw-help{font-size:13px;color:var(--muted,#5b6485);margin:8px 0 0}'
    + '.hw-label.hw-eq{font:800 15px "IBM Plex Mono",ui-monospace,monospace;letter-spacing:0;padding:4px 10px;border:2px solid #34d399;background:rgba(5,30,20,.82)}.hw-label.hw-eq.tipped{border-color:#fbbf24;background:rgba(40,25,0,.85);color:#fde68a}.hw-label.hw-eq.done{border-color:#34d399;background:#065f46}'
    + '.hw-card{position:absolute;left:3%;right:3%;bottom:4%;z-index:4;background:rgba(255,255,255,.97);color:#101a3f;border:3px solid #101a3f;border-radius:10px;padding:9px 12px 8px;font:15px "IBM Plex Sans",system-ui,sans-serif;line-height:1.4;box-shadow:0 6px 18px -8px rgba(0,0,0,.6)}.hw-card-head{display:flex;justify-content:space-between;align-items:center;gap:10px}.hw-card-title{font-size:15.5px}.hw-card-x{border:0;background:none;font-size:16px;cursor:pointer;color:#101a3f;padding:0 4px}.hw-card-body{margin:3px 0 6px;font-size:14.5px}.hw-card-body:empty{display:none}.hw-card-btns{display:flex;flex-wrap:wrap;gap:7px}.hw-card-btn{font:600 14px "IBM Plex Sans",system-ui,sans-serif;border:2px solid #101a3f;background:#fff;color:#101a3f;border-radius:7px;padding:5px 10px;cursor:pointer}.hw-card-btn.primary{background:#101a3f;color:#fff}.hw-card-btn:disabled{opacity:.4;cursor:default}.hw-card-btn kbd{font:700 11px ui-monospace,monospace;background:#e8ebf7;color:#101a3f;border-radius:4px;padding:1px 5px}.hw-card-btn.primary kbd{background:#fff}.hw-card-hint{margin-top:5px;font-size:12px;color:#5a6488}'
    + '.hw-coords{position:absolute;left:12px;top:12px;z-index:3;padding:6px 11px;border-radius:999px;background:rgba(5,4,15,.68);color:#fff;font:600 13.5px/1.2 "IBM Plex Sans","Segoe UI",system-ui,sans-serif;pointer-events:none;box-shadow:0 6px 14px -6px rgba(0,0,0,.6)}.hw-coords b{color:#7fe7ff;font-variant-numeric:tabular-nums}'
    + '.hw-compass{position:absolute;right:12px;top:12px;width:42px;height:42px;border-radius:50%;background:rgba(5,4,15,.55);border:2px solid rgba(255,255,255,.75);pointer-events:none;z-index:3}.hw-compass[hidden]{display:none}.hw-compass b{position:absolute;left:50%;top:1px;transform:translateX(-50%);font:700 12px \"IBM Plex Mono\",ui-monospace,monospace;color:#ff7a7a}.hw-compass::after{content:\"\";position:absolute;left:50%;top:15px;width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-bottom:13px solid #ff7a7a;transform:translateX(-50%)}'
    + '.hw-tasks{position:absolute;inset:0;background:rgba(5,4,15,.6);display:grid;place-items:center;z-index:5}.hw-tasks-in{background:#fff;color:#101a3f;border-radius:12px;padding:16px 18px;min-width:min(90%,420px);max-height:90%;overflow:auto;font:15px "IBM Plex Sans",system-ui,sans-serif}.hw-tasks-in h4{margin:0 0 8px;font-size:16px}.hw-tasks-in ul{list-style:none;margin:0 0 12px;padding:0;display:grid;gap:6px}.hw-tasks-in li{display:grid;grid-template-columns:22px 1fr;gap:6px;align-items:start}.hw-tasks-in li.ok .ic{color:#1f7a3d;font-weight:700}.hw-tasks-in li small{display:block;color:#5b6485;font-size:13px}.hw-tasks-in li small.why{color:#8a5a00}'
    + '.hw-panel{background:#fff;border:1px solid var(--line,#d3d9ee);border-radius:12px;overflow:hidden}.hw-panel-bar{display:flex;gap:12px;align-items:center;padding:10px 14px;background:var(--blue-soft,#e9edf8);border-bottom:1px solid var(--line,#d3d9ee)}.hw-back{font:600 14px inherit;padding:7px 12px;border-radius:8px;border:1.5px solid var(--blue,#1f3fae);background:#fff;color:var(--blue,#1f3fae);cursor:pointer;white-space:nowrap}.hw-panel-title{display:flex;flex-direction:column;min-width:0}.hw-panel-title b{font-size:16px}.hw-panel-title span{font-size:13px;color:var(--muted,#5b6485)}.hw-panel-body{padding:16px 18px}'
    + '.hw-picker{display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap}.hw-preview{display:grid;gap:6px;justify-items:center;background:#5fae4b;border-radius:12px;padding:14px 18px 10px}.hw-preview canvas{image-rendering:pixelated;image-rendering:crisp-edges;width:96px;height:128px}.hw-preview canvas[hidden]{display:none}.hw-preview canvas.hw-preview3{image-rendering:auto}.hw-turn button{border:0;background:rgba(255,255,255,.85);border-radius:6px;width:30px;height:26px;cursor:pointer;margin:0 2px}'
    + '.hw-swatches{display:grid;gap:8px;flex:1;min-width:220px}.hw-row{display:grid;grid-template-columns:52px 1fr;gap:8px;align-items:center;font-size:14px}.hw-row>div{display:flex;flex-wrap:wrap;gap:5px}.hw-sw{width:26px;height:26px;border-radius:50%;border:2px solid rgba(0,0,0,.15);cursor:pointer;padding:0}.hw-sw.none{background:repeating-linear-gradient(45deg,#ddd 0 3px,#fff 3px 6px) !important}.hw-sw.on{border-color:#101a3f;box-shadow:0 0 0 2px #fff,0 0 0 4px #1f3fae}.hw-rand{justify-self:start;font:600 13px inherit;padding:6px 11px;border-radius:999px;border:1.5px solid var(--line,#d3d9ee);background:#fff;cursor:pointer}';
  function injectCss() { if (document.getElementById('wyz-world-css')) return; var s = document.createElement('style'); s.id = 'wyz-world-css'; s.textContent = CSS; document.head.appendChild(s); }

  window.WYZWorld = { create: create, characterPicker: characterPicker, randomLook: randomLook, DEFAULT_LOOK: DEFAULT_LOOK, LOOKS: { skins: SKINS, hairs: HAIRS, shirts: SHIRTS, pants: PANTS, hats: HATS }, sprite: sprite, icons: ICON_PAINT, carSprite: carSprite, shipSprite: shipSprite, hash: hash, WIZZY: WIZZY, version: '0.15' };
})();

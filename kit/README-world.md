# Wyzcon world kit v0.15

Turns a world's work screen into a walkable top-down map. It goes with the Wyzcon lesson kit v2.0
(`kit/README.md`): the lesson kit does the clock, the log, saves and the result; this kit replaces
"click Next" with "walk there".

It began as the HSCT world kit v0.6. The version notes below (v0.2 to v0.6) are kept because they
are still the best description of each feature. v0.7 changed names only: `WYZWorld`, `WYZ`, `wyz-`.

New in v0.15 — people who open panels (`panel` on an npc)
- `{ type: 'npc', x, y, look, name, panel: 'order', label: 'Take the order' }`: talking to them opens
  the panel, the way a hotspot does (`locked` works the same). `panel`, `name` and `label` can be
  functions of ctx, like `say`, so one person can stand for whoever is next in a line.
  Saturday rush's customers work this way (the line itself is `/toolbox/wyz-rush.js`).

New in v0.15 — balloons on a balance scale (`balloons` in `world.balance`)
- A pan can hold balloons as well as sacks and blocks: `{ sacks: 1, balloons: 4 }`. A balloon
  lifts 1 lb, so it stands for −1; it floats above its pan on a string. The 2D view and the HD
  view (1.4-hd) draw up to 12 a pan.
- The rules are the balance piece's: `/toolbox/wyz-balance.js` v1.2 with `balloons: true` (zero
  pairs, and steps written the algebra way, "add 4 to both sides"). Saturday rush uses it.

New in v0.14 — balance scales and action cards (`{ type: 'balance' }`, `world.balance`, `world.card`)
- A scale is one line on a map: `{ type: 'balance', id: 'scale', x, y }`. The post stands at x and
  the pans at x − 2 and x + 2, on row y; the five tiles become solid. E at a pan or the post calls
  `cfg.onBalance(id, 'left' | 'right' | 'post')`.
- `world.balance(id, { left: { sacks, blocks }, right: { sacks, blocks }, tilt, text, prompts })`
  says what is on it. tilt is 1 when the left pan is heavier, −1 when the right is, 0 when level;
  the beam swings to it. text floats over the scale, amber while it's tipped.
- `world.card({ title, html, buttons: [{ key, label, onClick, disabled }], onClose })` opens a small
  card over the bottom of the map, so a student can choose what to do at a thing without leaving
  the map. Number keys press its buttons; E, Esc or walking away closes it. `world.card(null)`
  closes it and `world.cardOpen` says whether one is open.
- The rules of a scale live in a toolbox piece, `/toolbox/wyz-balance.js` (see its header): moves,
  fair steps, splitting both pans, and the step log.
- The 2D view and the HD view (1.3-hd) draw scales. Terms that move uses one.

New in v0.13 — planes on the floor (`{ type: 'plane' }` and `world.floor`)
- A plane is a rectangle of the map with a coordinate grid painted on the grass:
  `{ type: 'plane', id: 'field1', x, y, w, h, origin: { x, y } }`. `origin` is the map tile where
  the axes cross (default: the bottom-left tile). Plane y goes up, map y goes down; the kit turns
  one into the other (`world.toPlane(id, x, y)`, `world.fromPlane(id, px, py)`).
- Walking onto a plane switches to tile steps, so every step is exactly one unit, and the 3D
  camera rises above the plane, north up. A badge shows "You are at (x, y)". `cfg.onPlane(id)`
  runs when the player steps onto a plane, and `cfg.onPlane(null)` when they step off.
- `world.floor(id, drawing)` puts things on a plane, in plane coordinates:
  `{ arrows: [{ id, from, to, color, label, grab }], rings: [{ at, r, color, label }],
  trail: [[x, y]], rovers: [{ id, at, heading, color, moving }] }`. `heading` is in radians,
  0 = +x. Call it again whenever something changes; for an animation, change `rovers[i].at` in
  the drawing `world.floorOf(id)` returns and call `world.floor` once per tick.
- An arrow with `grab: true` can be picked up: stand on its tip and press E, walk, press E to put
  it down. `cfg.onFloor(planeId, arrow, 'grab' | 'move' | 'drop')` runs at each step, with the
  arrow's new `to`. Stepping off the plane drops it.
- Both the 2D view and the HD view draw planes. The low-poly view shows the map without them.
- Rover Trials uses it for three test fields.

New in v0.12 — steer a car or ship on the map (`cfg.roam: { drive: 'map' }`)
- A world that walks freely can still drive on the map: while the player is in a car or ship, the
  camera goes back to the view from above and the arrows mean north, south, east and west again.
  Getting out goes back to free walking behind the player.
- First Landing flies its shuttle this way, so a move of ⟨6, 3⟩ is 6 presses of → and 3 of ↑.
- `roam: true` keeps v0.11's steering relative to the car (Past the router's packet, Manolo's town).

New in v0.11 — walk freely, with the camera behind you (`cfg.roam: true`)
- In a 3D view that supports it (the HD view: `window.WYZ_3D_URL = '/kit3d/wyz-world-hd.js'`), the
  player walks freely: W or ↑ forward, S or ↓ back, A/D or ←/→ turn, Shift runs, Space jumps,
  E or Enter talks and uses things. The camera stays behind; drag to look around, wheel to zoom.
  A compass shows north, so a world can keep saying north, south, east and west.
- The world does not change. The player is always on one tile, and stepping onto a new tile does
  what a step always did: doors, items, tall grass and `cfg.onMove`. Talking and using pick the
  nearest thing in front of you.
- Cars still drive tile to tile on drive tiles, steered relative to the car: ↑ drives, ← or →
  turns at the next corner, ↓ turns around. Parked cars remember which way they face.
- In 2D, or in the low-poly 3D view, a world with `roam` walks tile to tile as before. Worlds
  without `roam` are untouched. `world.player` also reports `fx`, `fy`, `heading` and `roaming`.
- Worlds that use it: Past the router, Inside the cloud, both Manolo worlds, First Landing (with `drive: 'map'`) and the template.

New in v0.10 — 3D is the default view
- A world starts in low-poly 3D whenever the browser can draw it and the page comes from a web
  address. The `2D` / `3D` button is there for everyone. The preview switches are gone:
  `cfg.view3d: true` and `window.WYZ_3D` no longer do anything.
- The start view is: `?view=2d|3d` in the address, else `cfg.view`, else the player's last choice,
  else 3D. A browser that fell back to 2D (too slow, graphics context lost) starts in 2D after that.
- While the renderer loads at the start, the 2D map stays hidden so the world does not flash from
  one look to the other. If loading takes more than 2.5 seconds, the 2D map shows meanwhile.
- The character picker shows the low-poly person whenever the world would start in 3D, and the 2D
  sprite otherwise. `characterPicker(el, { view3d: false })` keeps the sprite.
- Renderer 0.2: a slow computer is noticed in about 4 seconds instead of about 20; time spent
  scrolled out of sight or in a hidden tab is not counted, and nothing is drawn while out of sight.
  `portrait(canvas)` draws one person for the picker.
- `cfg.view3d: false` still turns 3D off for a world. A world opened from a folder is still 2D.
Everything in v0.9 works unchanged.

New in v0.9 — the 3D view
- The same world can be drawn as low-poly 3D. A world does not change at all: same maps, same
  objects, same walking, same saves. The ground is the 2D map laid flat; trees, walls, houses,
  people, cars and Wizzy stand up on it.
- The drawing is NOT in the kit. It is `public/kit3d/wyz-world-3d.js`, served by the site and
  loaded only when someone turns 3D on, with three.js beside it. A world file stays small, and a
  world opened from a folder simply stays 2D.
- A `3D` / `2D` button appears in the HUD. (In v0.9 it was a preview, shown only to someone who had
  opened a world with `?view=3d`. See v0.10.) `cfg.view3d: false` turns 3D off for a world.
- `cfg.view: '3d' | '2d'` picks the starting view. Otherwise it is the player's last choice.
  `world.view` reads it and `world.setView('3d')` sets it.
- It always falls back to 2D: no WebGL, the renderer will not load, the graphics context is lost,
  or it runs too slowly. The player keeps playing; a slow or lost view says so in one line.
- What the kit hands the renderer is in `host3d()` in `wyz-world.js`. The renderer reads; its only
  ways back into the world are `tap(tile)` and `fail(why)`.
- Things with no 3D model yet (some desk icons, custom sprites) stand up as flat pixel cutouts.
Everything in v0.8 works unchanged.

New in v0.8 — Wizzy, and NPCs with their own sprite
- `{ type: 'npc', x, y, name: 'Wizzy', art: WYZWorld.WIZZY, say: [...] }` puts Wizzy, the Wyzcon mascot,
  in a world: the blue wizard hat with a face and a wand, drawn for the tile grid.
- Any NPC can bring its own sprite the same way: `art: { rows: ['..BB..', ...], colors: { B: '#3aa3ee' } }`.
  One character is one pixel, `.` is empty, up to 16 wide. It stands on its tile, centered, and bobs
  like every other NPC. An NPC with `art` ignores `look` and `facing`.
Everything in v0.7 works unchanged.

Files
- kit/wyz-world.js                              the kit (inline it after wyz-lesson.js, between <!-- WYZ WORLD START/END -->)
- kit/starters/walkable-world-starter.html      the template: `npm run new-world` copies it. Steps 1 to 7 inside it are all you edit
- public/world-files/networking/manolo-house-network.html   a full world: a house, rooms, racks, service calls
- public/world-files/networking/manolo-squishy-mafia.html   the drive module: a town, a car, a store, parking (v0.3 features)
- public/town.html                              the home page's town: the world kit with no lesson kit at all

What it gives a world
- Character creator on the intro screen (skin, hair, shirt, pants, hat), saved with the lesson state
- Tile maps from ASCII rows (grass, path, water, trees, walls, floors, rugs, shelves, counters, tall grass)
- Buildings drawn from one object line; doors are portals to interior maps or straight to a panel
- NPCs with dialogue that can change with progress, signs, desks/whiteboards/computers (hotspots)
- Locked doors/desks with a reason ("finish the hall first"), ✓ / 🔒 / flag markers on the map
- Panels: the actual work, built by a function exactly like a level builder; "Back to the map" returns
- Keyboard (arrows/WASD + Space/Enter/E), click-to-walk with pathfinding, touch D-pad + A button
- Tasks overlay ("Where to go"), objective line in the HUD
- Everything the world does (position, map, look, panels opened, items picked) is plain JSON in L.world, so saves/results work unchanged

New in v0.2
- Tile `g` — tall grass. Walkable; the player sinks into it. Every step onto it can roll an encounter:
    grass: { chance: 0.2, cooldown: 2, onFind: (ctx, where) => 'toast text' }
  The kit draws the sparkle and the toast; the lesson decides what was found (give a coin, log it).
- Items: { type: 'item', x, y, icon: 'coin'|'chip'|'chest', id, onPick: (ctx, item) => 'toast text' }
  Stepping on one picks it up once (S.picked[id] = true, so a save remembers). Items are not solid.
- Toasts: world.toast(text, ms) — a non-blocking banner at the top of the map (queued).
- HUD slot: hud: (ctx) => 'html' — extra text in the HUD (coins, parts built), re-read on refresh().
- New hotspot icons: kiosk, gate, coin, chip. S.steps counts tiles walked.
- Phone-width HUD wraps so the objective line gets its own row.
Everything in v0.1 works unchanged; a v0.1 lesson can inline v0.2 as is.

New in v0.3 — the drive module
- Tiles: `R` road, `Y` road with a dashed center line, `L` parking lot, `S` sidewalk. R, Y and L are
  drivable (and walkable); everything else is on foot only.
- Cars: { type: 'car', id, x, y, color, facing, label, parked, locked }
  Face a car and press A to get in: the player becomes the car (faster, roads only). A again gets out
  onto the nearest walkable tile and leaves the car there. Doors refuse a car ("Park first.") unless the
  portal has `drive: true`. `parked: true` cars are scenery (solid; `locked` is what you see when you
  look at them). `locked: (ctx) => 'why'` refuses a drivable car for now.
- State: S.driving = car id or null; S.cars[id] = { map, x, y } — a save remembers where every car is.
- Hooks and API: cfg.onDrive(driving, carId) · world.driving · world.carAt(id) · world.getOut()
- A lesson can gate a task on the car ("the boxes are in the trunk"): check world.carAt('nena') against
  the driveway tiles, and L.world.driving.
Everything in v0.2 works unchanged.

New in v0.6 — your own tiles, ships, and a kinder prompt
- `cfg.legend = { '*': { k: 'space', drive: true, vehicleOnly: true }, 'M': { k: 'deck' } }` adds map
  letters. Flags: `solid` (nobody), `drive` (a vehicle may enter), `vehicleOnly` (on foot it is solid:
  open space, deep water), `grass` (rolls finds like tall grass).
- `cfg.paint = { space: (c, x, y) => {...} }` draws each new kind on a 16×16 canvas; `WYZWorld.hash(x, y, seed)`
  gives stable per-tile noise so stars and rocks don't flicker.
- A `car` object can be a ship: `{ type: 'car', id: 'ship', sprite: 'ship', ... }` — cockpit and engine
  glow instead of wheels; everything in the drive module is unchanged (flies on drive tiles, parks, can't
  enter a building). A car a teammate is driving right now is drawn as their sprite, not as parked.
- Sharing the ship: the kit keeps `cars` private by default (each player's own parking). A lesson with
  one vehicle per team re-registers after `create`:
  `WYZ.registerWorld({ state: () => L.world, refresh: () => world.refresh(), privateKeys: ['map','x','y','facing','look','visited','steps','driving'] })`
  — then where the ship is parked is the team's. (The Spaceverse lesson does this.)
- The action prompt names the key that works: **E** on a keyboard (A is WASD-left), the **A** button on touch.
- "Nowhere to get out here" now says to park beside a path or a pad.
Everything in v0.5 works unchanged.

New in v0.5 — full screen
- The ⛶ button in the HUD (or the **F** key on the map) puts the world on the whole screen: the view
  widens to the screen's shape (16–32 tiles across, same height), the HUD stays on top, desks/panels open
  inside it, the Team panel stays reachable, **Esc** or ⛶ leaves. `world.fullscreen(on?)` from code;
  `cfg.fullscreen: false` hides the button. Inside the site's iframe this works because the frame
  allows fullscreen.

New in v0.4 — teammates in the world (multiplayer)
- Nothing to configure. When the student is in a team (`WYZ.team`; needs a Wyzcon API, which arrives with teacher accounts), every teammate on
  the same map is drawn as a live sprite with their own look and a name tag, walking tile to tile as
  they move; cars too. A teammate sitting at a desk/board shows ✎ on the tag. Teammates on other maps
  are listed in the HUD: "With you: Hal · Elsewhere: Gia — Team Hall". Teammates are not solid, so
  nobody can block a doorway. `cfg.peers: false` turns the drawing off.
- Positions travel over the team websocket as `pos` messages and are never stored on the server.
- The kit registers its state with the lesson kit (`WYZ.registerWorld`), so team sharing leaves
  `map, x, y, facing, look, visited, steps, cars, driving` alone and merges everything else
  (picked items, opened panels, and the lesson's own fields) additively: coins, parts and answers are
  the team's; nobody gets teleported or re-dressed. A lesson that keeps its own HUD (an XP counter)
  re-renders on `document`'s `wyz:merged` event — the world starter does
  `document.addEventListener('wyz:merged', renderXp)`.
- A panel that is open when a teammate's work arrives keeps showing what it showed; its ✓/★ marker on
  the map updates. Use `rebuild: true` on panels that should always show the team's latest.
Everything in v0.3 works unchanged. `node scripts/update-kit.mjs` swaps both kits into every lesson.

Minimal use
  world = WYZWorld.create({ mount: '#world', state: () => L.world, start: {...}, maps: {...}, panels: {...} });
  world.sync() after WYZ restores a save · world.refresh() after XP changes

See the header comment in wyz-world.js for the full map/object/panel reference.

# Wyzcon vector board v0.2

New in v0.2: a vector can be `hidden: true` (its numbers and length show as ?, for "read this arrow"
questions), and a board where nothing can move shows no buttons or help, only the picture and the list.

A toolbox piece: a grid with vectors on it. Students move a vector two ways, and both do the
same thing to the math:

- **Like a drawing tool.** Drag an arrow's tip with the mouse or a finger. It snaps to the grid.
- **With a character.** Walk into a tip to push it one step. Or stand next to a tip, press **E** to
  grab it, and walk: the tip comes along, so walking away pulls it. **E** lets go.

Everything built from the vectors (a sum, a multiple, a mix, the dots two vectors can reach, the
goal) updates as they move.

The code is `public/toolbox/wyz-vectors.js`. Like the 3D view, it is served by the site and
loaded with a script tag; it is not inlined into worlds. Try it at `/toolbox/vector-board.html`.

## Use it

```html
<div id="board"></div>
<script src="/toolbox/wyz-vectors.js"></script>
<script>
  var board = WYZVectors.create({
    mount: '#board',
    range: { x: [-2, 8], y: [-2, 5] },          // the grid, in units
    vectors: [
      { id: 'u', v: [2, 3], locked: true },      // locked: drawn, cannot be moved
      { id: 'v', at: 'u', v: [1, 1] },           // at: 'u' puts its tail on u's tip (tip to tail)
    ],
    show: [{ id: 'sum', label: 'u + v', of: ['u', 'v'] }],
    targets: [{ at: [6, 1], label: 'dock' }],
    goals: [{ what: 'sum', tip: [6, 1] }],
    goalText: 'make u + v end at the dock, (6, 1)',
    character: { at: [0, -1] },                  // leave out for a drawing-only board
    onChange: function (event, state) { /* log it, save it */ },
    onSolve: function (state) { /* give the points */ },
  });
</script>
```

In a walkable world, build it inside a panel: the panel's builder gets an element, and that
element is the `mount`. Inside a world the character is drawn with the student's own look
(`character: { at: [0, 0], look: L.world.look }`); on a page without the world kit it is a plain figure.

## What you can set

| Setting | What it does |
| --- | --- |
| `range` | `{ x: [min, max], y: [min, max] }`. Default −6 to 6 by −4 to 4. |
| `snap` | Grid step. Default 1. The character steps by the same amount. |
| `vectors` | `{ id, v: [x, y], at, label, color, locked, hidden }`. `hidden` shows its numbers as ?. `at` is the tail: a point (default the origin) or another vector's id. |
| `show` | Vectors built from others: `{ id, label, of: ['u','v'], k: [1, 1], from, color, adjust, kRange }`. The value is k₁·u + k₂·v, so `k: [1, 1]` is a sum, `[1, -1]` a difference, and one vector with `k: [2]` a multiple. `adjust: true` adds − and + buttons for each number (within `kRange`, default −4 to 4). |
| `span` | `['u', 'v']`: draws a dot at every whole-number mix of the two that lands on the grid, and says in words whether they reach the whole plane or only a line. |
| `targets` | `{ at: [x, y], label }`: a marker on the grid. |
| `goals` | Each is `{ what, tip: [x, y] }` (where it ends) or `{ what, is: [x, y] }` (its components). `what` is a vector's or a `show`'s id. All must hold. `goalText` is the sentence shown. |
| `character` | `{ at: [x, y], look }`. With a character, a click on the grid walks there. |
| `state` | A saved `board.state()` to start from. |
| `onChange(event, state)` | After every move. `event` is `{ how, id, to }`, where `how` is `drag`, `push`, `pull`, `nudge` (keyboard), `scalar` (a − or + button) or `reset`. |
| `onSolve(state)` | Once, the first time every goal holds. |

`board.state()` returns plain JSON: `{ v: { u: [2, 3] }, k: { w: [2, 1] }, me: [0, -1], moves, solved }`.
`board.load(state)` puts it back. `board.reset()`, `board.solved`, `board.destroy()`.

## Keys and access

- With a character: arrow keys or WASD walk, **E**, Space or Enter grabs and lets go, and a
  Grab button does the same for touch.
- Without one: each movable vector is a button in the list. Tab to it and the arrow keys move its tip.
  That works with a character too.
- What changed is announced in a status line.
- A tip cannot leave the grid, by any of the three ways.

## Not yet

- Vectors are 2D only.
- The board is its own grid. A vector that lives on a world's map, pushed by the world's own
  character, needs the world kit and the 3D view to learn a new kind of object.
- Tails are fixed or chained; a student cannot yet drag a whole vector to a new place.
- No protractor, no angle or dot-product readout, no matrices.

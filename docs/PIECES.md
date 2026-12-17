# Built like Lego

Everything in Wyzcon Worlds is built from pieces that snap together. Far down the line, people
will build their own worlds by snapping those pieces together in a builder, with no code. That
builder is a long way off, but every piece added from now on is shaped so it will fit in it.

## The rule

Before adding something, ask whether it is a piece. When a world needs something new, build it
as a piece first, in the world kit, the lesson kit, the toolbox or the template's engine, and
then use it in the world. Nothing new lives only inside one world.

## What makes something a piece

1. **It is described by data.** A map, a person, a question, a stop, a chapter and a course are
   each a plain object. A builder can write data, but it can't write code, so the engine reads
   the data and draws the piece.
2. **It has one job and a small contract.** The contract is written down where the piece lives:
   what goes in, what comes out, and an example to copy.
3. **It snaps on by name.** Pieces connect through ids and slugs, never by their place in a file
   or by being copied. A door names a stop, a stop lists its questions, a course lists chapters
   by slug, and a world names its renderer by address.
4. **New kinds are registered, not special-cased.** A new question kind, tile, object type, 3D
   model or panel goes into the list the engine reads (for example `ASK` in the template, a
   map's `legend`, the HD renderer's model table). That way every world can use it, not just
   the one that needed it first.
5. **It checks itself.** A piece says plainly when it is used wrong. The template's mistakes box,
   `npm run check` and the kit self-test do this today.
6. **It keeps working.** Pieces carry versions (world kit 0.15, lesson kit 2.1, look 1.0, Python 1.0, balance 1.2, algebra 1.0, steps 1.0, rush 1.0, bench 1.0, Rig 0.3.0). A new version
   never breaks a world built on an older one: worlds opt in to new behavior, the way
   `roam` and `WYZ_3D_URL` work, and a world pins the Rig release it was written against.

## The pieces today

| Layer | The pieces | Where the contract lives |
| --- | --- | --- |
| World | Maps as rows of letters; buildings, doors, people, desks, signs, cars and items; panels; doors between maps | The header of `kit/wyz-world.js`, and `kit/README-world.md` |
| Floor planes | A coordinate grid painted on the grass, with arrows whose tips the player grabs and walks, rings, trails and rovers; the camera rises above it | `{ type: 'plane' }` and `world.floor(id, drawing)` in the world kit (v0.13) |
| Balance scales and cards | A scale with two pans whose beam tips, with balloons for negatives; a small card of choices over the map | `{ type: 'balance' }`, `world.balance(id, drawing)` and `world.card(spec)` in the world kit (v0.14; balloons v0.15) |
| People who open panels | A person whose talk opens a panel; name, panel and label can change, so one person can stand for whoever is next in a line | `{ type: 'npc', panel, label }` in the world kit (v0.15) |
| Lesson | The session, saves, teams and the sealed result | The header of `kit/wyz-lesson.js` |
| Page look | The 3D style for a world's own pages: lifted cards, key-like buttons, sunken fields | The header of `kit/wyz-look.js` |
| Look | 2D, low-poly 3D and HD 3D, swapped with one line | `public/kit3d/`: `create(host)` returns a view |
| Movement | Tile walking, free walking, and driving on the map | `cfg.roam` in the world kit |
| Learning | Stops with tasks and questions; the choice, typed, number, vector, equation, write, code and bench question kinds; ranks; your own panels; hooks for the floor, the scales, the score, the HUD, the result's report and the end screen | Steps 1 to 7 of the template, `kit/starters/walkable-world-starter.html` |
| Tools | The vector board; a small Python that runs in the page; an equation on a balance scale; the algebra core (reading, checking and making equations); the step writer (solving on paper, line by line); the rush (a line of customers, a till and a clock); the PC workbench (Wyzcon Rig) | `kit/README-vectors.md`; the headers of `public/toolbox/wyz-py.js`, `wyz-balance.js`, `wyz-algebra.js`, `wyz-steps.js`, `wyz-rush.js` and `wyz-bench.js` |
| Rig releases | A whole Rig as a folder that is never edited: the workbench, its parts catalog and its labs | `public/rig/v<version>/manifest.json`; "Rig releases" in the README |
| Teacher materials | The slide deck with its plane helper and live Python boxes; the theme; the build that makes one self-contained file | `materials/_shared/deck.js`, `materials/README.md` |
| Catalog | Subjects, courses, journeys and chapters | `src/data/` |
| Site | Chapter cards, course posters, rows and floating screens | `src/site/Cards.jsx` |

## Where it is heading

The goal is a world builder in the browser. You pick a map, drop in people and desks, fill in
questions for each stop, choose the look, and publish the result as a draft chapter. Everything
the builder saves is the same data that Steps 1 to 7 of the template hold today. Until then, the
template is the builder, and `npm run new-world` is its first button.

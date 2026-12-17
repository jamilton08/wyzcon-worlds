# Roadmap

Five steps. Each one ships something a teacher can use.

## 1. Foundation (done)

- The site: home page with a walkable town, the catalog, a page per world.
- The kit, version 2.0, with no teacher's key baked in. No key means a practice run.
- Eight worlds brought over from TechHub: five in Networking and security, three in
  Computer science.
- `npm run check`, a kit self-test, and a port script for the next lessons.

What step 1 does not have, on purpose: accounts, a server, payments, result files.

**Since then: courses.** The catalog is now subjects → courses → journeys → chapters. A course
is a syllabus plus journeys (one story arc each); a chapter is one world and can sit in many
courses. Three live courses (Networking fundamentals, Cybersecurity basics, Game design with
Python) use the eight built chapters. Algebra I and Data and AI literacy are drafts, for mapping.
Teachers can build their own courses from the chapters at `/teach/courses`. See "How the
catalog fits together" in the README.

**Since then: IT support.** A fifth live course, with one built chapter (Three PCs that won't
start) and two on the map. Its PCs are on a 3D workbench, Wyzcon Rig, which is its own project
and is served from this site as a release (`public/rig/`). See "The toolbox" in the README.

## 2. Teachers

**2a is built:** accounts (by invite), a grading key per teacher, assignment links, sealed
results and the grader. The server is `jamilton08/wyzcon-api`; the design and what is left
are in `docs/STEP-2-TEACHERS.md`. Still open from 2a: changing to a new grading key, password
a privacy notice, and a test on real school devices. 2b (teams and the live board): the
server half is on a pull request in wyzcon-api; the site half is not built. The notes below are the original plan.

A teacher signs up, assigns a world to a class with a link, and gets results back.

- Each teacher has a key pair. The public key travels with the assignment; the kit already
  seals results to whichever key the run was given (`WYZ.teacherKey`, or
  `team.assignment.teacherKey`).
- A place for the teacher to open result files and saves.
- The live board for team worlds. The team code is in the kit and needs a server:
  the kit reads its address from `window.WYZ_API`.
- Students still make no account. A class link and a name are all a student needs.

One way to start with no server at all: the class link carries the teacher's public key, and
the teacher opens the files students hand in. Worth trying before building accounts.

## 3. Studio

Custom worlds to order.

- A request form: topic, vocabulary, what students should be able to do at the end.
- Private worlds that only the school that ordered them can open.
- Payment. A payment link is enough to begin with.

## 4. Math

Algebra I first.

- Bring over the pieces the YABC kit has that this kit does not: markdown lessons with
  typeset math, answer checks that compare algebra expressions, the step-by-step
  calculator, and saves kept per student on a shared computer.
- Put them inside walkable worlds as desks and boards.
- The first three Algebra I worlds.

## 5. Wizzy

Wizzy as the guide inside every world: hints, a recap at the end, the same character from the
town on the home page. The sprite is already in the world kit (`WYZWorld.WIZZY`, v0.8); what
is left is what Wizzy says and when.

## Far off: the builder

People build their own worlds by snapping pieces together in the browser, with no code: a map,
people and desks, stops filled with questions, a look, then publish as a draft chapter. Nothing
here is being built yet. Until then, every new piece is shaped to fit in the builder
(`docs/PIECES.md`), and the world template with `npm run new-world` stands in for it.

## The 3D view

Low-poly 3D is the default look of every walkable world and of the town on the home page
(`kit/README-world.md`, v0.10), with the 2D map as the fallback and as a button. Still to do:

- Try it on real school laptops and phones. It has only been run in a test browser.
- Give the things students sit at (racks, desks, screens) proper models; several are flat
  cutouts today.
- Rooms: walls between rooms can hide the row behind them. Lower them or fade them.
- Small rooms sit small in the middle of the view. Bring the camera closer for them.
- The six labs are not low-poly yet. Three of them (Save Point, Stat Check, Smart Moves) have
  small pixel games inside: a tile board and 22 pixel sprites between them (hero, coin, slime,
  bat, door and so on). Redraw those boards and sprites as low-poly models on the same grid, so
  every click and every rule stays as it is. The other three (two cabling labs, the forensics
  case) are diagrams and forms with no art to convert; the cabling ones already have walkable
  versions (Manolo's house, parts 3 and 4).

## Smaller things, any time

- Ship the worlds' fonts with the worlds, so a world makes no outside request at all.
  Today each world loads IBM Plex from Google Fonts.
- An address with no page shows "not found" but answers with status 200, because the host
  serves the app for every path. Fine for people, wrong for search engines.
- The world kit's "Back to the map" button is still the old blue. Pass each world's accent
  through.
- Card pictures are made by hand. A script could take them.
- Move to a newer Vite. `npm install` reports two audit warnings (esbuild, and Vite through
  it). They are about the local dev server, not the deployed site, and the fix is a major
  Vite upgrade.

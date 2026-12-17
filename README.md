# Wyzcon Worlds

Lessons students walk into. Each world is one web page: a student types a name, does the
work (cables a network, works a forensics case, builds a game) and gets a score. Nothing to
install, and students never make an account.

This repo is the public site and the kit every world is built on.

## Where it stands

Step 1 of five is done: the site, the kit and the first eight worlds. The first half of step 2
is built too: teacher accounts, assignment links, and results that come back sealed for the
teacher alone to open. A world opened from the catalog still runs in **practice mode**: the
student sees a score, nothing is sent, and the name and work stay in the browser.
`docs/ROADMAP.md` has the five steps.

## Teachers: accounts, assignments, results

The site talks to the API in `jamilton08/wyzcon-api` (live at `https://api.wyzcon.com`). The
design is `docs/STEP-2-TEACHERS.md`.

- `/teach`: sign in or create an account (by invite), set up the grading key once, make
  assignments and copy their links. `src/site/teach/Teach.jsx`.
- `/a/<code>`: what students open. It plays the world with the assignment handed to the
  lesson kit, which sends the sealed result at the end. `src/site/teach/AssignmentPage.jsx`.
- `/teach/<assignment>`: the grader. It opens the sealed results in the teacher's browser and
  makes the CSV there. `src/site/teach/Grader.jsx`.
- `src/site/teach/keys.js` is all the key handling; `api.js` is the only place that calls
  the API. The API's address is `VITE_API_URL` at build time and defaults to the live one.
  For local work run the API on your computer and build with
  `VITE_API_URL=http://127.0.0.1:8000`, serving the site on port 5173.

- `/teach/reset`: where the password-reset email's link lands. `src/site/teach/Reset.jsx`.

Not built: changing to a new grading key, and teams.

## Run it

```
npm install
npm run dev        # http://localhost:5180
```

| Command | What it does |
| --- | --- |
| `npm run dev` | the site, with reload |
| `npm run check` | checks the catalog, the kits, the town's doors, and that no private key is in the repo |
| `npm run build` | runs the check, then builds to `dist/` |
| `npm run preview` | serves `dist/` at http://localhost:5181 |
| `npm run kits` | re-copies the kits into every world after you edit a kit |

Node 22 (`.node-version`).

## Where things live

```
kit/
  wyz-lesson.js          the lesson kit: clock, log, result card, saves, teams   (kit/README.md)
  wyz-world.js           the world kit: walkable maps                            (kit/README-world.md)
  starters/              the world template (npm run new-world copies it) and a lab starter
worker/
  index.js               the Worker script: serves /media/* from the R2 bucket, nothing else
  selftest.html          tests the kit in a browser
public/
  world-files/<folder>/  the chapters: one self-contained HTML file each
  shots/                 one card picture per chapter (960 x 600 JPG)
  wizzy.png, wizzy-96.png, favicon.png, apple-touch-icon.png    Wizzy, the mascot
  town.html              the walkable town on the home page
  toolbox/               pieces a chapter can load: the vector board, the small Python, the balance scale's rules, the PC workbench
  rig/v<version>/        releases of Wyzcon Rig, the workbench, copied in whole from the wyzcon-rig repo
  kit3d/                 the 3D view: the renderer, and three.js copied in by npm install
src/
  data/catalog.js        THE CATALOG: reads the three below, and the helpers every page uses
  data/subjects.js       the four subjects
  data/chapters/         every chapter, built or planned, one file per subject
  data/courses/          one file per course: its syllabus and journeys (_template.js explains)
  site/                  the pages: Landing, Courses, CoursePage, Syllabus, Chapters, ChapterPage, site.css
  site/teach/            teachers: sign-in, assignments, grader, and their own courses
  site/hat.js            the spinning Wyzcon hat
  site/brand.js          name, company, contact email
scripts/
  port-lesson.mjs        bring a TechHub lesson over
  update-kit.mjs         re-copy the kits into every world
  check.mjs              npm run check
  new-course.mjs         npm run new-course: start a course file
  copy-three.mjs         copies three.js into public/kit3d/vendor after npm install
docs/ROADMAP.md
wrangler.jsonc           how Cloudflare serves the site
```

Pages are `/`, `/courses`, `/courses/<course>`, `/chapters` and `/chapters/<chapter>`, plus the
teacher pages under `/teach`. `src/main.jsx` is the whole router. The old `/worlds` addresses
forward to the new ones.

## How the catalog fits together

```
Subject    IT and networking, Computer science, Data science, Mathematics
 └ Course     a syllabus and an ordered list of journeys      src/data/courses/<slug>.js
    └ Journey    one story arc, usually one unit
       └ Chapter    one world or lab, the thing a teacher assigns    src/data/chapters/<subject>.js
```

A chapter lives once, in `src/data/chapters/`, and any number of courses list it by its slug.
"OG Manolo's house 4" is the last chapter of Networking fundamentals and the first of
Cybersecurity basics. A chapter page follows the course it was opened from (`?course=`).

A chapter is `live` (built: it has a file and a picture) or `planned` (on the map, not built:
it needs only a title, kind and summary). A course is `live` or `draft`. Drafts, and planned
chapters that no live course lists, are hidden on the public site. They show in `npm run dev`,
and on the live site after you open any page with `?drafts=1` (`?drafts=0` hides them again).
Use drafts to map a course before it's built.

### Start a course

```
npm run new-course -- algebra-2 mathematics "Algebra II"
```

That makes `src/data/courses/algebra-2.js` as a draft from `_template.js` and lists it in
`src/data/courses/index.js`. Fill in the syllabus (overview, outcomes, prerequisites, story,
framework, credits), the journeys and their chapters. Each chapter in a journey can carry a
`beat`: one line of what happens in the story at that point. Chapters that don't exist yet go in
`src/data/chapters/<subject>.js` as `status: 'planned'`.

If the course follows a list of standards, put it in `standards` and tag chapters with codes.
The syllabus then shows which standards have a chapter and which are still open.

Set `status: 'live'` when students may see it. A live course needs at least one built chapter
and no empty journeys; `npm run check` says so if not.

### Teachers' own courses

Signed-in teachers can build their own courses at `/teach/courses`: from blank, or as a copy of
a catalog course. They pick built chapters, put them in journeys, write their own syllabus, and
assign chapters straight from it. These courses live in the API (`/api/courses/`), are private to
the teacher, and use the same shape as a course file, so the same `Syllabus` page shows both.

## Big files: R2

Narration, video, 3D models and anything else too big for git go in the R2 bucket
`wyzbucket-works`, under the prefix `worlds/`. The site serves them at `/media/<path>`:
`worlds/algebra-1/intro.mp3` in the bucket is `/media/algebra-1/intro.mp3` on the site.
`worker/index.js` does this, and it is the only thing the Worker script does.

- **Everything under `worlds/` is public.** Anyone with the address can fetch it. Never put a
  school's private world, or anything about a student or teacher, there.
- Nothing else in the bucket can be reached through the site.
- Put a file there from your computer (after `npx wrangler login`):
  `npx wrangler r2 object put wyzbucket-works/worlds/algebra-1/intro.mp3 --file intro.mp3 --remote`
  or drag it into a `worlds/` folder in the bucket on the Cloudflare dashboard.
- A changed file can take up to an hour to show, because browsers keep a copy. Give a changed
  file a new name (`intro-2.mp3`) when it has to show right away.
- Code and the catalog stay in git. R2 is for media.

To try it locally: `npx wrangler r2 object put wyzbucket-works/worlds/test.txt --file some.txt --local`,
then `npm run build && npx wrangler dev --local` and open `/media/test.txt`.

## Teacher materials: lecture files and answer keys

A chapter can come with files for the teacher: lecture slides, an answer key, a handout. They
live in the same R2 bucket under `teachers/<chapter slug>/`, and the site serves them only to a
signed-in teacher. Never put them in `public/` or under `worlds/`: both are open to everyone
(`npm run check` refuses a `public/teachers` or `public/teacher-files` folder).

1. Write them in `materials/<chapter slug>/<name>.src.html` and run `npm run materials`. The build
   embeds the fonts, the low-poly theme (`materials/_shared/`) and, where a file asks for it, the
   vector board, into one self-contained file per source in `materials/out/` (not committed).
   `npm run materials -- upload <chapter>` builds and uploads them to `teachers/<chapter>/` in one
   step (run `npx wrangler login` once first). First Landing's, Rover Trials' and Terms that move's slides
   and answer keys are the examples; every lecture runs on the shared deck in `materials/_shared/deck.js`.
   Or upload by hand: `teachers/reading-an-equation/lecture.html`, `teachers/reading-an-equation/answer-key.html`.
   From your computer: `npx wrangler r2 object put wyzbucket-works/teachers/reading-an-equation/answer-key.html --file answer-key.html --remote`,
   or make the folders in the bucket on the dashboard and drag the files in.
2. List them on the chapter in `src/data/chapters/<subject>.js`:
   ```js
   resources: [
     { file: 'lecture.html', title: 'Lecture slides', kind: 'lecture' },
     { file: 'answer-key.html', title: 'Answer key', kind: 'key' },
   ],
   ```
   `kind` is `lecture`, `key`, `handout` or `other`. The titles are public; the files are not.

What people see:
- **Everyone:** the chapter page has a "For teachers" box that names the materials and says they
  come with a teacher account, with a button to sign in or create one.
- **A signed-in teacher:** the same box links to `/teach/resources/<chapter>`, where an HTML file
  opens in the page (fullscreen for lecturing) and any file can be downloaded. The course builder
  shows a Materials link on chapters that have some.

How the lock works: the page fetches `/teacher-files/<chapter>/<file>` with the teacher's sign-in,
and `worker/index.js` asks the API (`/api/auth/me/`) whether that sign-in is good before it sends
the file. No sign-in, a wrong one or a signed-out one gets "sign in". An HTML file is shown in a
sandboxed frame, so it can run its own scripts but cannot read the site's storage; keep each one
self-contained (styles, scripts and pictures inside the one file), like the worlds.

Two limits to know:
- **"Teacher" means "has an account".** While sign-up is by invite, that is a real lock. Before
  sign-up opens to anyone, add a way to confirm someone is a teacher, or a student can make an
  account and read the answer keys.
- A teacher who downloads a file has it. The lock stops browsing, not sharing.

## The toolbox

Pieces a chapter can use, served by the site from `public/toolbox/`:

- **Vector board** (`wyz-vectors.js`, guide in `kit/README-vectors.md`): a grid where vectors are
  dragged like a drawing tool or pushed and pulled by a character. Demo at `/toolbox/vector-board.html`.
  Used in First Landing (`public/world-files/computer-science/first-landing-vectors.html`), the
  first chapter of Game math, which also shows how a world loads it in a panel.
- **Small Python** (`wyz-py.js`, guide in its header): the part of Python a first course needs,
  run in the page with no server: numbers, strings, tuples, lists, loops, functions, `import math`.
  The template loads it for `code` questions, so a world's computer runs students' code and checks
  it. Errors are Python's, with the line. Used in Rover Trials.
- **Floor planes** (world kit v0.13, `kit/README-world.md`): a grid painted on the grass, with
  arrows the player grabs by the tip and walks, and rovers that drive. Used in Rover Trials.
- **Balance scale** (world kit v0.14 draws it; `wyz-balance.js`, guide in its header, runs it): an
  equation on a scale. A sack is x and a block is 1; students take things off a pan, the beam tips,
  and a step is logged once both sides got the same change. Splitting both pans divides both sides.
  Used in Terms that move. Since v1.2 (world kit v0.15 draws them), a world can turn on balloons for
  negatives: a balloon lifts 1 lb, a block and a balloon are a zero pair, and steps are logged the
  algebra way ("add 4 to both sides"). `WYZBalance.picture()` draws a scale as SVG for a page with
  no map. Used in Saturday rush.
- **Algebra core** (`wyz-algebra.js`, guide in its header): the math with no drawing. It reads a
  line the way students type it, solves it, says whether two lines are equal, names the move between
  them, finds the slip when a line is wrong (one side changed, a sign flipped, a side divided by 3
  and the other by −3), suggests the next move, and makes each student their own equations from a
  ticket code (`WYZAlgebra.make(kind, WYZAlgebra.rng(code))`, the kinds listed in `KINDS`). The
  answer key can rebuild a student's equations from the code on their result.
- **Step writer** (`wyz-steps.js`, needs the algebra core): solving on paper, one line at a time.
  Every line is checked as it goes in and named or refused; hints name the next move and can show
  the line on a balance scale. Wrong lines and hints are counted, and the work goes in the result.
  Used in Saturday rush.
- **Rush** (`wyz-rush.js`): a line of customers at a counter, a till, speed tips, streaks and a
  clock from opening to closing. The customers are people on the map (world kit v0.15 lets a person
  open a panel), one per place in line; what an order asks is the world's. Used in Saturday rush.

- **PC workbench** (`wyz-bench.js`, guide in its header): opens **Wyzcon Rig** over a world. Rig
  is its own project (the private `wyzcon-rig` repo): a desktop PC simulated in the browser that
  students turn around, open up, cable, power on and fix, with Wizzy explaining any part they
  click. In the template, a question with `kind: 'bench'` and a `lab` opens it; the lab scores
  itself and that share of the question's points is earned. The bench is saved with the rest of
  the lesson. Used in Three PCs that won't start, the first chapter of IT support.

### Rig releases

Rig is served from this site: `public/rig/v0.3.0/` holds `rig.js`, the 3D room, the parts
catalog, the labs (`scenarios/`) and a `manifest.json` listing every file with its SHA-256.

- **Never edit a release.** `npm run check` compares every file with the manifest and fails if
  one changed. It also fails if a bench question names a lab its release does not have.
- **A new Rig is a new folder.** In `wyzcon-rig`, run `pnpm release`, copy `release/v<version>/`
  to `public/rig/`, and point `NEWEST` in `public/toolbox/wyz-bench.js` at it. Old folders stay:
  each world pins the release it was written against (`window.WYZ_RIG_URL`, in the template), so
  a bench a student saved always opens in the Rig it was saved in.
- The labs in a release are the files in its `scenarios/` folder. Today: `lab-no-power`,
  `lab-three-beeps`, `lab-no-boot-device`, and `free-build` (no job and no score).
- Nothing in Rig talks to a server. The world keeps the bench's save in its own state, so save
  files, save codes and teams carry it like everything else. In a team, a bench is passed around
  whole: the newest copy wins, so one person should be at a bench at a time.

## Add a chapter

1. Get the file in place. For a new walkable world:
   `npm run new-world -- <subject> <slug> "Title"` copies the template into
   `public/world-files/<folder>/<slug>.html` and lists it as a draft chapter (hidden from
   students; it shows in `npm run dev` and on the site after `?drafts=1`). Fill in Steps 1 to 7
   at the end of the file; the guide is "How to build a Wyzcon world". For a TechHub lesson:
   `node scripts/port-lesson.mjs path/to/lesson.html --course networking`
   and fix any `REVIEW` lines it prints. For a lab, copy `kit/starters/world-starter.html`.
2. Add it to `src/data/chapters/<subject>.js` (or change its planned entry): `slug`, `subject`,
   `status: 'live'`, `file: '<folder>/<slug>'`, `title`, `kind` (`walk` or `lab`), `minutes`,
   `summary` (one line for the card), `about` (a paragraph for its page), `skills`, and
   optionally `standards`. Never change `file` once teachers may have assigned the chapter:
   assignments store it.
3. Add its card picture at `public/shots/<slug>.jpg`: a screenshot of the most visual part of
   the world, 16:10, saved at 960 x 600.
4. List it in a course's journey, then `npm run check`.

To change which chapters the town's doors open, edit `DOORS` in `public/town.html`. To change
the four chapters on the home page, edit `FEATURED` in `src/data/catalog.js`. The check makes
sure both point at built chapters.

## Change a kit

Edit `kit/wyz-look.js`, `kit/wyz-lesson.js` or `kit/wyz-world.js`, bump its version, then:

```
npm run kits       # copies the new kit into every world, both starters and the town (and adds the look where it is missing)
npm run dev        # open /kit/selftest.html: every line should say "pass"
```

Never edit the kit inside a world. The next `npm run kits` would overwrite it.

## Deploy (Cloudflare Workers)

The site is a Cloudflare Worker named `wyzcon-worlds` that serves the built files. It is
connected to this repo, so every push to `main` builds and deploys.

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Node version: 22 (read from `.node-version`)

Branches other than `main` (every pull request) get a preview build: Cloudflare runs
`npx wrangler preview` for them, which needs the `previews` block in `wrangler.jsonc`.

`wrangler.jsonc` is what `npx wrangler deploy` reads. It says where the built site is
(`dist`) and that any address with no file gets `index.html`, which the router depends on.
Two things to know:

- `name` in `wrangler.jsonc` has to match the Worker's name in the Cloudflare dashboard. If
  you rename one, rename the other.
- Without `wrangler.jsonc`, Wrangler tries to set the project up by itself and stops with
  "The version of Vite ... cannot be automatically configured". Keep the file.

To try the site the way Cloudflare serves it: `npm run build`, then `npx wrangler dev`.

The site was built to live at its own address (for example `worlds.wyzcon.com`), apart from
any school's site. Add that as a custom domain on the Worker in the Cloudflare dashboard.

## Things to set before launch

- `src/site/brand.js`: `contactEmail`. While it is empty, the custom-worlds section says
  "Ordering opens soon" and shows no button.

## Rules this repo keeps

- **No student accounts and no student data.** A world takes a name and nothing else. In
  practice mode the name never leaves the browser.
- **No private keys in the repo.** A teacher's private key opens every result sent to that
  teacher. `.gitignore` blocks the usual file names and `npm run check` looks for the rest.
- **The site makes no outside requests.** Its fonts ship with it. The worlds still load their
  fonts from Google Fonts, which is the one outside request they make (see the roadmap).
- **Build in pieces, like Lego.** Anything new is a piece described by data, with a small
  written contract, that snaps on by name and works in every world, so a future builder can
  use it. `docs/PIECES.md` says what that means and lists the pieces.
- **Say only what is true.** The "For teachers" section lists what works today and what is
  next. Move a line from one list to the other when it ships, and not before.

## The brand: Wizzy and the hat

Both come from wyzcon.com (the `wyzcon-landing` repo). Use them as they are; do not draw a
new hat or a new mascot.

- **Wizzy** is the mascot: the blue wizard hat with a face and a wand. `public/wizzy.png` is
  the full picture, `public/wizzy-96.png` the small mark beside the name, and `favicon.png`
  and `apple-touch-icon.png` the tab and home-screen icons. All four were cut from a frame of
  `wyzcon-landing/public/wizzy.mp4`. To replace them with the official artwork, save it over
  `public/wizzy.png` (transparent background) and remake the three smaller files from it.
- **The spinning hat** on the home page is the hat from wyzcon.com's hero
  (`wyzcon-landing/src/views/WizardHat.js`): the same points, tilt, camera, color and speed.
  `src/site/hat.js` draws it on a 2D canvas instead of with three.js, so the site stays small
  and the hat shows even where WebGL is off. Change the hat there and nowhere else.
- **Wizzy inside a world** is `WYZWorld.WIZZY` in the world kit (`kit/README-world.md`, v0.8):
  the same character redrawn for the 16-pixel tile grid. The town on the home page uses it.

## The 3D view

Walkable worlds are drawn as low-poly 3D. That is the default look (world kit 0.10): the town
on the home page and every walkable world start in 3D. Nothing about a world changes; it is a
second way to draw the same map, and the 2D map is always there underneath.

- **The button:** every walkable world has a `2D` / `3D` button in its top bar. The browser
  remembers the choice. `?view=2d` or `?view=3d` in the address does the same.
- **Where it lives:** `public/kit3d/wyz-world-3d.js` is the renderer. three.js sits beside it in
  `public/kit3d/vendor/`, copied there by `npm install` (`scripts/copy-three.mjs`); it is not
  kept in git. The world kit holds only a small hook that loads the renderer.
- **It falls back by itself.** No WebGL, a failed load, a lost graphics context, or about
  three seconds of slow frames all put the map back in 2D. After a slow or lost 3D view, that
  browser starts in 2D from then on; the button brings 3D back.
- **One world in 2D only:** `cfg.view3d: false`. To start one world in 2D but keep the button,
  `cfg.view: '2d'`.
- **The character picker** shows the same low-poly person the world will show, and the 2D
  sprite when the world will be 2D.
- **Card pictures:** the pictures of walkable worlds in `public/shots/` are taken in 3D.
- **Not yet checked on a real school laptop.** It has only been run in a test browser.

## Fonts and colors

Colors are the Wyzcon brand colors (`src/site/site.css`, top of the file). Headings use
Oxanium, whose letters have cut corners like the flat faces of the low-poly worlds; text
uses Atkinson Hyperlegible. Both ship with the site through `@fontsource`. To change a font,
change the import in `src/main.jsx` and the `--display` or `--body` variable in `site.css`.

The home page's hero sits on a faceted backdrop, `src/site/facets.svg`. It is a plain
picture made by `node scripts/make-facets.mjs` (the seed, grid and colors are at the top of
that file). Run it again only to change the picture.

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
  starters/              two working worlds to copy when you start a new one
  selftest.html          tests the kit in a browser
public/
  world-files/<track>/   the worlds: one self-contained HTML file each
  shots/                 one card picture per world (960 x 600 JPG)
  wizzy.png, wizzy-96.png, favicon.png, apple-touch-icon.png    Wizzy, the mascot
  town.html              the walkable town on the home page
  kit3d/                 the 3D view: the renderer, and three.js copied in by npm install
src/
  data/worlds.js         THE CATALOG: tracks, units, worlds. The whole site reads this.
  site/                  the pages: Landing, Catalog, WorldPage, and site.css
  site/hat.js            the spinning Wyzcon hat
  site/brand.js          name, company, contact email
scripts/
  port-lesson.mjs        bring a TechHub lesson over
  update-kit.mjs         re-copy the kits into every world
  check.mjs              npm run check
  copy-three.mjs         copies three.js into public/kit3d/vendor after npm install
docs/ROADMAP.md
wrangler.jsonc           how Cloudflare serves the site
```

Pages are `/`, `/worlds` and `/worlds/<track>/<world>`. `src/main.jsx` is the whole router.

## Add a world

1. Get the file in place. For a TechHub lesson:
   `node scripts/port-lesson.mjs path/to/lesson.html --course networking`
   and fix any `REVIEW` lines it prints. For a new world, copy a file from `kit/starters/`
   into `public/world-files/<track>/<slug>.html`.
2. Add it to a unit in `src/data/worlds.js`: `slug`, `title`, `kind` (`walk` or `lab`),
   `minutes`, `summary` (one line for the card), `about` (a paragraph for its page), `skills`.
3. Add its card picture at `public/shots/<slug>.jpg`: a screenshot of the most visual part of
   the world, 16:10, saved at 960 x 600.
4. `npm run check`.

To change which worlds the town's doors open, edit `DOORS` in `public/town.html`. To change
the four worlds on the home page, edit `FEATURED` in `src/data/worlds.js`. The check makes
sure both point at worlds that exist.

## Change a kit

Edit `kit/wyz-lesson.js` or `kit/wyz-world.js`, bump its version, then:

```
npm run kits       # copies the new kit into every world, both starters and the town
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

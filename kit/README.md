# Wyzcon lesson kit v2.1

Every world on Wyzcon Worlds is one self-contained HTML file. The kit is the part every
world shares: the clock, the event log, the result card, saves, and (later) teams. This
folder is the spec. A new world starts from a file in `starters/` and follows this document.

The kit began as the HSCT lesson kit 1.3. What changed in 2.0 is under "Whose key" below.

## What is in this folder

| File | What it is |
| --- | --- |
| `wyz-look.js` | The look: the 3D style for a world's own pages (cards that sit on the page, buttons that press down like keys, sunken fields). It changes only corners, shadows and motion, never sizes or spacing. Every world inlines it before the lesson kit, between `<!-- WYZ LOOK START -->` and `<!-- WYZ LOOK END -->`; `npm run kits` adds it to a world that lacks it. A world can keep its flat look with `window.WYZ_LOOK = 'flat'`. |
| `wyz-lesson.js` | The kit. Every world inlines the whole file between the `<!-- WYZ KIT START -->` and `<!-- WYZ KIT END -->` markers. Never edit it inside a world: edit it here and run `npm run kits`. |
| `wyz-world.js` | The world kit (walkable maps). See `README-world.md`. Inlined after the lesson kit, between `<!-- WYZ WORLD START -->` and `<!-- WYZ WORLD END -->`. |
| `starters/world-starter.html` | A complete, working lab (a three-question quiz). Copy it to start a lab. |
| `starters/walkable-world-starter.html` | The world template: a complete, working walkable world in the HD 3D view. Start a world with `npm run new-world -- <subject> <slug> "Title"`, which copies it and lists it as a draft chapter. You edit only Steps 1 to 7 at the end of it. |
| `selftest.html` | Tests the kit in a browser: practice runs, sealed runs, saves, tamper checks. Run `npm run dev` and open `/kit/selftest.html`. |

## Anatomy of a world

Three screens, in this order. The starters have them as `<section class="view">` blocks.

1. **Intro.** What the world is, the rules, and a name field. The Start button refuses an
   empty name, then calls `WYZ.start(name)`. The clock starts here. Below the card sit an empty
   `<div id="wyz-resume"></div>` (the "pick up where you left off" card) and an empty
   `<div id="wyz-team"></div>` (the team card, which only appears when there is a class assignment).
2. **Work.** The world itself. Call `WYZ.log(type, data)` for anything worth remembering
   (an answer, a hint, a retry). `WYZ.saveUI('#wyz-save')` renders the "save and continue later" card.
3. **End.** The world's own wrap-up plus an empty `<div id="wyz-result"></div>`. Call
   `WYZ.endScreen('#wyz-result', {...})` with the score. The kit renders the result card.

Register the world once at load:

```js
WYZ.lesson({ id: 'home-network-setup', title: 'Set up the Rivera home network', version: '1.0', course: 'networking', possible: 100 });
```

`id` must equal the chapter's `slug` in `src/data/chapters/`, and `course` its folder. Bump
`version` when the scoring changes so old results can be told apart.

## Assignments for one student (new in 2.1)

When the Wyzcon site's assignment page (`/a/<code>`) frames a world, it leaves the assignment
on its own window as `window.WYZ_ASSIGNMENT`: the code, the teacher's public key and its id,
a run id from the server, and the server's address. The kit reads it from the framing page,
and only when that page is on the same site, so a link cannot point a result at someone
else's key or server. Then:

- the run seals to that key, and `WYZ.endScreen` sends the sealed file to the server. The
  card shows "Sent to your teacher" with a receipt, or says it could not be sent, with a
  "Try again" button and the file to download;
- the file's readable part carries no name: `student` exists only inside the seal. The
  readable part is `wyz`, `kit`, `lesson`, `title`, `finished`, `badge`, `kid`, `run`;
- the sealed part gains `assignment: { code, run }`.

A world opened any other way behaves exactly as in 2.0. Nothing in a world's own code changes.

## Whose key (new in 2.0)

Kits before 2.0 carried one teacher's public key inside every file, so every result was
sealed to that one teacher. That cannot work for a product with many teachers. This kit
carries no key.

- **Practice run.** No key. The student sees the same card, score, time and badge code.
  No file is made and nothing leaves the browser. This is what every world on the public
  site does today.
- **Sealed run.** The run was given a teacher's public key, so the kit also seals an
  encrypted result file (`.wyz`) that only that teacher's private key opens. A key arrives
  one of two ways: `WYZ.teacherKey(jwk)` from code, or with the assignment a team joined
  (`team.assignment.teacherKey`).

`WYZ.practice` is `true` when the run has no key. Team mode refuses to finish without one,
because a team result that nobody can open is a lost result.

A key must be an RSA public key as a JWK (`{ kty: 'RSA', n, e }`), 2048 bits or more. The
kit rejects anything else. Public keys are safe to publish. **Private keys never go in this
repo**: `.gitignore` blocks the usual file names and `npm run check` fails if one is found.

## The kit API

| Call | When | What it does |
| --- | --- | --- |
| `WYZ.lesson({ id, title, version, course, possible })` | once, at load | identifies the world |
| `WYZ.start(name)` | Start button | starts the clock; records wall-clock and active (tab visible) time |
| `WYZ.log(type, data)` | any time | appends `{ t: seconds, type, ...data }` to the log (capped at 800) |
| `WYZ.changed()` | any time | the state changed without a log entry (typing, dragging): autosave catches up |
| `WYZ.elapsed()` | any time | `{ seconds, activeSeconds }` |
| `WYZ.teacherKey(jwk)` | before the end | seal this run's result to this teacher; `null` goes back to practice |
| `WYZ.practice` | any time | `true` when the run has no teacher key |
| `WYZ.endScreen(el, opts)` | end screen | renders the card, seals the file if there is a key, returns a promise of the result |
| `WYZ.finish(opts)` | if you render your own card | the same without rendering |
| `WYZ.download()` / `WYZ.copyCode()` | after a sealed finish | the two ways a student gets the file out; they throw in a practice run with no file |
| `WYZ.saveable({ get, set, summary, autosave })` | once, at load | how to snapshot and restore the world's state |
| `WYZ.resumeUI(el)` / `WYZ.saveUI(el)` | intro / work screen | the resume card and the save card |
| `WYZ.save()` / `WYZ.restore(text)` | any time | the calls behind those two cards |
| `WYZ.open(text)` | start screen | opens the student-readable `keep` part of a result file |
| `WYZ.teamUI(el)` / `WYZ.boardUI(el)` / `WYZ.team` | optional | teams; see below |

`opts` for `endScreen` and `finish`:

```js
{
  earned: 20, possible: 30,                 // the headline score
  tier: 'Pass',                             // optional label
  sections: [                               // optional rows on the card and in the file
    { id: 'q1', title: 'What is 1010?', earned: 10, possible: 10 },
    { id: 'sec3', title: '3. Devices', status: 'Reread' },
  ],
  extra: { answers: [...] },                // anything else, any shape
  keep: {...},                              // optional: a copy the STUDENT can get back with WYZ.open
  note: 'Turn the file in to your teacher.' // optional, replaces the default line under the buttons
}
```

The result is `{ badge, practice, filename, text, payload }`. In a practice run `filename`
and `text` are `null`, unless the world passed `keep`: then the file holds only the student's
own copy, and the card offers "Download your copy".

The card picks up `--wyz-color` from the world's `:root`, so it matches the world's accent.

## Saves

A student who runs out of time saves, then brings the save back to the world's start screen
and continues, on any device. The kit does all of it; a world supplies two functions:

```js
WYZ.saveable({
  autosave: true,                        // also keep the latest save in this browser (localStorage)
  get: () => state,                      // plain JSON: no DOM nodes, timers, Sets or functions
  set: (s) => { state = s; show('view-work'); render(); WYZ.saveUI('#wyz-save'); },
  summary: () => ({ earned, possible, label }),   // optional: what a teacher sees for a save
});
WYZ.resumeUI('#wyz-resume');             // on the intro screen
```

- The save file is `WYZ-SAVE_<world-id>_<Student-Name>_<date>.wyzsave`, or the same thing as
  a one-line save code for devices that block downloads.
- The clock, active time and event log are part of the save and continue on resume.
- A save only opens in the world it came from, only under the name it was made with, and not
  at all if it was edited.
- Every resume is recorded in the result.
- When a run finishes, the browser's autosave is cleared and `WYZ.save()` refuses to run.
- A save made in a sealed run also carries a copy of its key wrapped to the teacher (`tkey`),
  so the teacher can open an unfinished save. A practice save has no `tkey`.

## Teams

The team code is in the kit and unchanged from 1.3: a team shares one state live, every log
entry is tagged with who did it, and the team turns in one result. It needs a server. The kit
talks to one only when the page sets `window.WYZ_API` (`?api=` also works, on localhost only).
Nothing sets it yet, so on the public site the team card never appears and the kit makes no
network calls. Teams switch on with teacher accounts (`docs/ROADMAP.md`, step 2).

## The result file

`WYZ_<world-id>_<Student-Name>_<YYYY-MM-DD_HHMM>.wyz` is a small JSON envelope:

```
{ "wyz": 1, "kit": "2.0", "lesson": "...", "title": "...", "student": "...",
  "finished": "...", "badge": "N9HA-7G9Z",
  "key": "<AES key wrapped with the teacher's RSA-OAEP public key>",
  "iv": "...", "data": "<AES-256-GCM ciphertext>" }
```

The header fields are readable, so files can be sorted without opening them, but they are
authenticated: change one character and the file no longer opens. Inside `data`: the world,
the student's name, start and finish times, active seconds, the score, sections, `extra`,
every event, every resume, and the badge. The badge is an 8-character code derived from the
contents; it is on screen and in the file, so a screenshot can be matched to its file.

## What this does and does not protect against

- A student cannot read another student's file, cannot read the graded part of their own,
  and cannot edit a score in a file: any change makes it fail to open.
- A student who reads the page source and uses the browser console could build a file with
  a made-up score. Every browser-side lesson has that limit. The event log makes it harder to
  fake, because a real run has a plausible sequence with timestamps. If a result looks off,
  read the log first.
- A practice-run score is a number on a screen. Treat it as practice.

## Rules every world follows

- One file. Inline CSS and JS. Google Fonts is the only outside request allowed (no CDN
  scripts, no images from other sites, no fetch). The 3D view is the one thing a world loads
  beyond itself, and only when a player turns it on: it comes from the same site, and a world
  works without it.
- Works standalone (opened from a folder) and inside the site's frame.
- Usable at 390px wide and by keyboard, with visible focus. Respects `prefers-reduced-motion`.
- A name is required before the work starts. The clock starts at Start and stops at the end
  screen. No way from the end screen to a higher score without redoing the work.
- Never ask a student for an email, a password, a school or a birthday. A name is all a
  world takes, and in a practice run it never leaves the browser.
- The kit blocks are copied verbatim. `npm run check` fails when a world carries an old kit.
- Every world calls `WYZ.saveable({ get, set })` and renders both cards.

## Bringing a lesson over from TechHub

```
node scripts/port-lesson.mjs path/to/lesson.html --course networking
```

It swaps the HSCT kits for the Wyzcon kits, renames the lesson's own calls (`HSCT.` to `WYZ.`,
ids, file extensions), sets the course and writes the file under `public/world-files/`. It
then prints `REVIEW` lines for words that belong to one school (a teacher's name, a room
number, Google Classroom). Fix those by hand, and read the intro screen once: course labels
such as "IT Network" are worth renaming to the Wyzcon track.

## Checklist before a world ships

- [ ] `WYZ.lesson` id equals the slug in `src/data/chapters/`; the title matches the card
- [ ] Name required; `WYZ.start` called from the Start button
- [ ] `WYZ.log` on the meaningful actions
- [ ] `WYZ.endScreen` with `earned`, `possible`, and `sections` when there are parts
- [ ] Saved halfway, reloaded, resumed, finished: the result card shows "Resumed: 1 time from a save"
- [ ] Played through once in practice mode: the card shows the score and no download button
- [ ] Looks right at 390px and inside the site's frame; keyboard works end to end
- [ ] File in `public/world-files/<folder>/`, entry in `src/data/chapters/<subject>.js`, listed in a course, picture in `public/shots/`
- [ ] `npm run check` passes

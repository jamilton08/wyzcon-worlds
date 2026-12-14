# Step 2: teachers

Status: the server is built (`jamilton08/wyzcon-api`); the site's side is not. Step 1 (the site, the kit, eight worlds) is live.

## What step 2 delivers

A teacher signs up, picks a world, and gets a link for one class. Students open the link,
type a name and play. When a student finishes, the result goes to the teacher, and only
that teacher can open it.

It ships in two parts:

- **2a. Assignments and results.** Accounts, keys, assignment links, results collected and
  opened in a grader. Each student works alone.
- **2b. Teams and the live board.** Team codes, shared state, the status board. This part
  needs a privacy decision of its own (see "Teams").

## The promise, stated exactly

For 2a:

| | The teacher who made the assignment | Another teacher | Another student | Wyzcon (the server, and us) |
| --- | --- | --- | --- | --- |
| A student's score, answers, time and log | yes | no | no | no |
| A student's name | yes | no | no | no |
| That a result arrived, and when | yes | no | no | yes |
| Which world was assigned, the class label, the due date | yes | no | yes (it is on their page) | yes |

"No" for Wyzcon means the server holds only sealed data. Nobody at Wyzcon can open it, and a
copy of the database is unreadable without the teacher's key. A student always sees their own
score on the result card. Like any website, the server sees the network address a request
comes from.

Two things this does not promise, so do not say them:

- It does not prove a result is real. See "What a seal does not do".
- It does not cover step 2b as designed today. See "Teams".

## How it works

Three parties. Only the teacher's browser ever holds the private key.

1. **Sign up.** The teacher's browser makes an RSA key pair. The public half goes to the
   server and sits on the account. The private half stays in that browser.
2. **Assign.** The teacher picks a world and a class label. The server makes an assignment
   with a short code and copies the teacher's public key onto it.
3. **Play.** The student opens `worlds.wyzcon.com/a/<code>`. The page asks the server for the
   assignment, gets the world and the public key, and hands the key to the kit
   (`WYZ.teacherKey`). The student types a name. No account.
4. **Finish.** The kit seals the result to the public key, as it already does, and posts the
   sealed file to the server. The student sees the score and a receipt code.
5. **Grade.** The teacher opens the grader. The browser downloads the sealed files for that
   assignment and opens them with the private key. Scores, time and the log appear. Nothing
   is decrypted on the server.

## Keys

### Two different secrets

- **The sign-in.** Proves who the teacher is to the server. An ordinary session. Resetting
  it is harmless.
- **The key pair.** Seals and opens results. Long-lived. The private half never goes to the
  server in a form the server can use.

Keep them apart. The key is not the login, and the private key is never put in a session
token.

### Where the private key lives

- In the teacher's browser, stored in IndexedDB as a key the page can use but cannot export.
- As a locked backup on the server, so a new laptop or a cleared browser does not lose a
  semester of results. The browser encrypts the private key with a key made from a **grading
  passphrase** (PBKDF2, SHA-256, 600,000 rounds or more, then AES-256-GCM) and uploads only
  the encrypted copy. The server cannot open it.
- A **recovery code**, shown once at sign-up to print or save, locks a second copy the same
  way. It is the way back in when the passphrase is forgotten.

The grading passphrase is separate from the sign-in on purpose. A password reset, or signing
in with Google later, then never touches the key.

If the passphrase and the recovery code are both lost, results sealed to that key cannot be
opened by anyone. Say this plainly at sign-up. The teacher can make a new key and carry on;
old results stay sealed.

### Key ids and rotation

Each public key has an id (`kid`): the SHA-256 thumbprint of the public key. The assignment
stores a copy of the public key and its `kid` at the moment it is made, and each result
carries the `kid` it was sealed to. A teacher who makes a new key keeps the old private key
(in the same backup) to open old results.

## The kit: version 2.1

The kit already seals to whichever key the run is given. What changes:

- **Assignment mode for one student.** When the page gives the kit an assignment (code,
  public key, `kid`, a run id from the server), `WYZ.endScreen` seals the result and posts
  it. The card says it was sent and shows the badge code as the receipt. If the post fails,
  the card offers the file to download and hand in, as kit 2.0 does today.
- **Names move inside the seal.** A result file's header is readable by design: today it
  carries `lesson`, `title`, `student`, `finished` and `badge`. For a result that is
  uploaded, `student` leaves the header and exists only inside the sealed part. The header
  keeps `lesson`, `finished`, `badge`, and gains `kid` and `run`.
- **No clear summary.** The HSCT backend received a readable summary (score, percent, time)
  beside each sealed file. The 2a upload sends the sealed file and nothing else.
- Practice mode and downloaded files stay exactly as they are.

## The server

Reuse the TechHub backend (Django, Django REST Framework, Channels). It has assignments,
teams, events and submissions, and the kit already speaks to it. Run it as its own
deployment at its own address, with its own database. Nothing is shared with a school's
server.

What it has today, and what 2a changes:

| Today | 2a |
| --- | --- |
| Teachers are staff users made by hand | Sign-up, email check, sign-in |
| Any teacher sees every assignment | Every teacher query is limited to that teacher's own rows |
| One teacher key, baked into the kit | A public key and `kid` per teacher, copied onto each assignment |
| No place for a key backup | Two encrypted blobs per teacher (passphrase, recovery code) |
| An assignment points at a lesson row | An assignment stores the world's slug from `src/data/worlds.js` |
| A submission stores the name and a readable score summary | A submission stores the sealed file, the run id and the server's two times |

### Routes

For students, no sign-in:

```
GET  /api/a/<code>/               the assignment: world, title, class label, due date,
                                  public key, kid, and a fresh run id
POST /api/a/<code>/submissions/   body: the sealed file. Answers with a receipt.
```

For the signed-in teacher, own rows only:

```
POST /api/auth/signup/   POST /api/auth/login/   POST /api/auth/logout/   GET /api/auth/me/
GET  /api/key/           PUT /api/key/           the public key, kid, and the encrypted backups
GET  /api/assignments/   POST /api/assignments/
GET  /api/assignments/<id>/        PATCH, DELETE
GET  /api/assignments/<id>/submissions/     the sealed files, with run ids and server times
```

### What the server writes down for a result

```
assignment      which assignment
envelope        the sealed file
kid             which key it was sealed to
run             the run id the server handed out when the student opened the link
opened_at       when the server handed out that run id
received_at     when the sealed file arrived
```

No name, no score, no log.

### Rules for the server

- A teacher asking for another teacher's assignment gets "not found". Test this for every
  teacher route.
- Limit the size of a sealed file, the number of results per assignment, and how fast one
  address can post.
- Accept requests only from the site's own address.
- Deleting an assignment deletes its results. Closed assignments are deleted after a set
  time (see "Decisions").
- Log requests without their bodies.

## The site

- `/a/<code>`: the assignment page. Shows the world with the assignment's title and due
  date, then loads the world with the assignment handed to the kit.
- `/teach`: sign in, make an assignment, copy its link, see how many results have arrived.
- `/teach/<assignment>`: the grader. Unlocks the key if needed, opens the results in the
  browser, shows a table (name, score, time, resumes, flags), opens one result's log, and
  exports a CSV. The CSV is made in the browser.
- `window.WYZ_API` is set from the site's configuration. With no API address the site
  behaves exactly as step 1 does.

## What a seal does not do

A seal keeps a result private. It does not prove where it came from: the public key is
public, so anyone who has it can seal a made-up score. Every lesson that runs in a browser
has this limit.

What 2a adds to make a fake easy to spot:

- The server hands out the run id and notes the time. The run id goes inside the sealed
  part. A result whose run id the server never handed out, or that claims 40 minutes of
  work between an `opened_at` and a `received_at` five minutes apart, is flagged in the
  grader.
- The log inside the result still shows a plausible sequence or it does not.

The grader shows flags. The teacher decides.

## Teams (2b)

The team features are already in the kit and the backend, and they work by the server
reading things: team members' names, the team's shared state, a running score for the
board, and every log entry. That is how teammates stay in step and how the class board
updates.

So in 2b the server holds readable work while a team is playing. The final result is still
sealed to the teacher. Before building 2b, choose one:

1. Keep it as it is, say so in the privacy notice, and delete a team's live data when the
   assignment closes.
2. Encrypt team traffic with a key made from the join code, so the server relays what it
   cannot read. The class board would then show only what the teacher's browser decrypts.

2a does not depend on this choice.

**Decided (13 Dec 2026): option 1.** The server may read team data while a team is playing:
members' names, the shared state, the running score and log entries. It is deleted when the
assignment closes, and the privacy notice has to say so. The team's final result is still
sealed to the teacher. This means the table at the top of this page is true for 2a only; a
team world needs its own row in the notice.

## Decided

- **Where the API runs.** On its own small Vultr cloud server in New York, at `api.wyzcon.com`
  (1 vCPU, 2 GB of memory, 55 GB of disk, with Vultr's automatic backups on). It is rescaled to
  a bigger plan when it needs it. Nothing is shared with any other project.
- **Where the code is.** `jamilton08/wyzcon-api`. It was written new instead of copied from the
  TechHub backend: that backend's models store names, scores and team state in the clear, so
  2a would have used none of them as they were. Build step 1 below is done that way.
- **Sign-in.** Email and password. The sign-in is a token the browser sends in a header, not a
  cookie. Sign-up needs an invite code while the product is new.
- **Results are kept** 180 days after an assignment closes, unless that is changed.

Built and tested in `wyzcon-api`: accounts, keys, assignments, the two student routes and the
teacher's results route (build steps 1, 2 and 4, and the server half of 3 and 6). Still to
build, all in this repo: the sign-up flow and key handling in the site, kit 2.1, the
`/a/<code>` page, the grader, and the end-to-end run in a browser.

## Hosting

One small server, everything in one Docker Compose project.

- **What runs in 2a.** One web process and Postgres. No Redis, no websocket process and no
  background worker.
- **What 2b adds.** Teams and multiplayer worlds talk over websockets, so 2b adds Django
  Channels and Redis. On a small server, serve the pages and the websockets from one ASGI
  process, not two separate ones.
- **Memory is the limit on this plan.** 2 GB holds 2a comfortably and 2b with care. Add a swap
  file on day one. Give every container a memory limit. Keep Postgres small (a low
  `shared_buffers`), and two web workers at most.
- **Build the image somewhere else** if building on the server stalls. A small server runs
  the app more easily than it builds it.
- **Its own secrets**, in an environment file that is not in the repo.
- **Backups.** A nightly dump of the database to storage off the server. Server snapshots are
  a second line, not the plan.
- **Requests come only from the site's address**, and the web server in front sends
  `api.wyzcon.com` to the app and nothing else.

### When to rescale

This plan is for building, testing and the first few teachers. It has not been load tested,
so do not assume a number of students.

- Before the first real class uses a multiplayer world, run a load test with as many fake
  students as the class has, all starting in the same minute. A class is bursty, and a live
  lesson is the worst time to find the limit.
- Rescaling takes a few minutes with the server off. Keep the disk at its original size when
  moving up, so moving back down stays possible.
- Plans are billed by the hour, so the server can be moved up for the day of a pilot and back
  down afterwards.

The privacy notice names where the server is, because schools ask.

## Decisions to make before building

- **Sign-in.** Email and password first. Google sign-in can be added later without touching
  keys.
- **How long results are kept** after an assignment closes.
- **Privacy notice and terms.** Needed before a real class uses an assignment link. A school
  may ask for a data agreement; the table at the top of this page is the heart of the answer.
- **Who can sign up.** Open sign-up, or an invite code while it is new.

## Build order for 2a

1. Copy the backend into its own repo and deployment. Remove what Wyzcon does not use
   (lesson uploads, the Python arcade).
2. Teacher accounts and the per-teacher limit on every query, with the cross-teacher tests.
3. Key routes and the sign-up flow in the site: make the key, set the passphrase, show the
   recovery code, store the backups.
4. Assignments with codes, and the public `/api/a/<code>/` route.
5. Kit 2.1: assignment mode, names inside the seal, `kid` and `run` in the header. Extend
   `kit/selftest.html` to cover it.
6. The submissions route and the `/a/<code>` page.
7. The grader.
8. Run a full assignment end to end with two teacher accounts and confirm neither can see
   the other's results, in the browser and straight against the API.

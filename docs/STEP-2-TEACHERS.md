# Step 2: teachers

Status: design, not built. Step 1 (the site, the kit, eight worlds in practice mode) is live.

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

## Decided

- **Where the API runs.** On a Hetzner server Jonathan already runs for another of his own
  projects, at `api.wyzcon.com`. It moves to its own server when Wyzcon grows. See "Sharing a
  server" for the rules that keep the two apart and the move easy.

## Sharing a server

The API starts on a server that also runs another project. That is fine as long as the two
stay separate in everything except the hardware.

- **Its own Docker Compose project**, in its own folder, with its own containers and network.
  Nothing in it refers to the other project's containers.
- **Its own database and database user.** Its own small Postgres container is the cleanest,
  because moving is then one volume. If memory is too tight for that, use a separate database
  and a separate user inside the Postgres that is already there. The Wyzcon user must not be
  able to read the other project's database, and the reverse.
- **Its own secrets.** A different Django secret key, different database password, its own
  environment file. Nothing copied from the other project.
- **Its own address and certificate.** The server's web server sends `api.wyzcon.com` to the
  Wyzcon container and nothing else.
- **A memory limit on every Wyzcon container**, so a problem in one project cannot take the
  other down. Check free memory before installing, and add swap if there is none.
- **Only what 2a needs.** One web process and Postgres. No Redis, no websocket process and no
  background worker until 2b.
- **Its own backup.** A nightly dump of the Wyzcon database to storage off the server. Whole
  server snapshots are a second line, not the plan.

What sharing costs: both projects are down together when the server is, and someone who
breaks in through either one can reach the other's files. For Wyzcon that exposes teacher
emails and password hashes. Results stay sealed, which is what the design is for.

Moving later is: start the same Compose project on the new server, restore last night's
dump, point `api.wyzcon.com` at it.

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

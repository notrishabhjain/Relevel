# AI From Zero — 2027 Edition

**Learn AI from both sides: the product (what to build, and why) and the project (how to deliver it safely, on time and within the rules).**

An interactive **skill tracker** for product managers working on AI, delivered as a
single self-contained web portal. The primary object is a *skill*, not a chapter:
forty-seven tracked competencies whose mastery is earned by measured evidence, decays
without practice, and is drilled through a 265-item assessment bank — most of which
you meet inside the reading rather than only in a separate drill.

The curriculum behind it has 79 app chapters: product foundations (Track A), Parts I to V,
the business side (Track B) and AI project and delivery (Track C). A 50-chapter story book, a
week-by-week plan and a worksheet, all in English and Hinglish, follow the same route. You do not read
it front to back; the dashboard sends you to the chapter that moves the skill you are
weakest in.

**The thesis it is built around:** vocabulary acquired before experience becomes
jargon; vocabulary acquired after experience becomes testimony. Nothing is named
until it has been built and broken.

## The loop

    placement check  →  weakest skills surfaced  →  drill / read / do an exercise
          ↑                                                        │
          └──────────  re-measure, watch the delta  ←──────────────┘

Every answer carries a confidence rating, so the system tracks not just whether you
were right but whether you *knew* you were — and reports your overconfidence in points.

## Tracking

| Layer | What it does |
| --- | --- |
| **47 skills** in 8 domains | Each with behavioural L1–L4 descriptors, mapped to chapters, labs and exercises |
| **306 assessment items** | Six types: multiple choice, select-all, numeric, ordering, a typed word, and open judgment scored against a model answer. Eight need several skills at once |
| **Checkpoints in the reading** | Chapters interrupt themselves: a question from the bank where the idea was just explained, a prediction committed before the answer unlocks, or a short piece of writing whose model answer stays locked until you have written your own |
| **Mastery model** | Gain scales with item difficulty and shrinks as mastery rises; decays to a 50% floor with time since practice. Levels need proof: an answer seen in the last day does not count, and missing an old question costs a level |
| **Spaced repetition** | SM-2 scheduler per item, with a 21-day review forecast |
| **Calibration** | Brier score and a calibration curve; tells you if your confidence is systematically wrong |
| **28 exercises** | Applied deliverables, rubric-scored and **versioned** — do it again in six weeks and watch the score move |
| **5 processes** | Repeatable PM workflows (evaluation cycle, corpus onboarding, vendor decision, incident response, model migration) with run counters |

## Reading it in Hinglish

The whole course — chapters, questions, setup walkthrough, glossary, in-page tools,
skill descriptions — can be read in Hinglish, the English-Hindi mix people actually
speak at work. There is a toggle in the top bar and a **Language** page that reports
live coverage per part.

It is a lookup keyed on the English line rather than a second copy of the curriculum,
so a line with no translation renders in English and nothing is ever missing from a
page. Industry terms — token, prompt, context, retrieval, embedding, chunk, eval,
latency, hallucination, agent, injection — deliberately stay in English inside the
translations: they are what the rest of the industry says, and the point of the
glossary is being able to use them in a meeting.

Both `content-check` and CI fail if a line has no translation, or if a translation
keys off English that no longer appears in the course — so the two languages cannot
drift apart quietly. The second of those had never been able to fire: it searched a
haystack that contained the translation map itself, so every key matched itself. It now
tests against the set of strings the checker builds by walking the real content, and
against the code that renders translated chrome.

## Hands-on, inside the app

Nothing in the course sends you to another window to do the work.

| Piece | What it does |
| --- | --- |
| **Python in the page** (`src/pyrun.js`) | Every Python block in a chapter has a **Run** button and runs in the browser, in [Pyodide](https://pyodide.org) inside a worker. The course's code runs unchanged: `openai`, `google.colab.userdata` and `requests` are small stand-ins that send requests through the page's connection; `!pip install` installs pure-Python packages; numpy and the other common libraries load on first import. One Python session serves the whole course, so Chapter 7 sees the `embed` you wrote in Chapter 5. Each chapter also ends with a notebook of its own, and **Workbench** (`#/workbench`) is a free one. Files you add stay in the browser (IndexedDB) and open by name. After a reload, **Restore** rebuilds your functions and data from the cells you ran, without calling the model again. Every cell can be downloaded as an `.ipynb`. |
| **Connect** (`#/setup`, `src/llm.js`) | Choose a provider (NVIDIA Build by default; Gemini, OpenRouter, OpenAI, Groq or any OpenAI-style API), paste a key once, press the test call. The key stays in this browser's localStorage and is never part of the synced progress. |
| **The relay** (`api/llm.js`) | Providers that refuse calls from a web page (NVIDIA Build) are reached through `/api/llm`, which forwards the request to an allow-listed provider and endpoint, from this site's own pages only. Set `LLM_API_KEY` (and optionally `LLM_BASE`) to let signed-in readers use a key the site holds. On a static copy with no API, providers that accept browser calls go direct. |
| **Playground** (`#/playground`, `src/playground.js`) | The model with no code: system prompt, temperature, streaming with time to first words, every reply's token receipt, **Compare with** for two models side by side, and **Mark a test set** to score a list of messages. |
| **Sheets** (`#/sheets`, `src/sheets.js`) | The spreadsheet exercises (the answer key, the cost model, market sizing, the sprint plan) happen in a grid with formulas (`=B2*C2`, `SUM`, `AVERAGE`, `MIN`, `MAX`, `COUNT`, `ROUND`, `ABS`). Sheets are saved with your progress; a chapter that asks for a spreadsheet has one inline; the project page opens its ten starter sentences as the answer key; Python reads every sheet as `sheets/<name>.csv`; Download CSV gives the file for your repository. |
| **Record yourself** (`src/recorder.js`) | The interview chapter's "answer out loud and record yourself" happens in the page: record with a clock, play back, download. Takes stay in this browser (IndexedDB). |
| **Embedded tools** | A chapter can place a free outside tool inside the page (`['embed', url, title, height]`); A8 uses it for the attention viewer. |
| **Go deeper** (`src/data/reading.js`) | Every chapter ends with where its idea decided something in the real world and the research it comes from, each with a line on why to read it, in English and Hinglish. The book shows the same lists at the end of each chapter, and the plan shows them for each week. `tools/reading-check.mjs` checks every chapter has both halves. |

Python is loaded from cdn.jsdelivr.net (pinned to the version in `package.json`); the dev server serves the npm copy at `/_pyodide/` for the tests, which use a fake provider (`tools/handson-test.mjs`). The Android app carries its own copy, so Python runs there with no connection.

## Installing it on a phone or tablet

It is a progressive web app: **Install on iPad or phone** in the nav gives the
Share → Add to Home Screen route for iOS (Safari only — Chrome on iOS cannot do it),
Chrome's own install prompt on Android and desktop, and a troubleshooting table.
The build rasterises the mark to real PNGs, because iOS ignores an SVG in
`apple-touch-icon` and draws a screenshot of the page instead.

On iOS an installed app gets its own storage, so you sign in once inside it — progress
lives on the account, not in the browser.

There are four apps, each with its own icon, scope and `Install app` button: the
playbook (`/app/`), the book (`/book/`), the plan (`/plan/`) and the worksheet
(`/worksheet/`, English and Hinglish). No scope contains another, so a phone keeps all
four side by side, and they share one progress record. The installed worksheet opens at
`/worksheet/?source=pwa`; if you read in Hinglish it carries on in Hinglish.

Signing in from the worksheet: its header shows **Sign in with GitHub** (or who you are
signed in as). GitHub will not load inside a frame, so a sign-in link inside the
worksheet's reading panel signs in with the whole window and comes back to the
worksheet.

## The Android app

One app holds the whole course, for any Android phone (Android 5.0 or later), and
works with no internet: the lessons and labs, the story book in English and Hinglish,
the worksheet, the plan, and Python for the code cells. Download
[`ai-from-zero.apk`](https://github.com/notrishabhjain/Relevel/releases/latest/download/ai-from-zero.apk)
on the phone, open it, and allow the install.

It is the same site as the web app, packed into the APK at build time, so the two never
drift apart. A bottom bar joins the modules (Today, Course, Story, Worksheet, and More
for the plan, practice, labs, glossary, project, interview, notes and language), and
each opens inside the app. Progress stays on the phone, with backups to
*Downloads/AI From Zero*. Every push to `main` builds, checks and publishes a new
release (`.github/workflows/android.yml`); `android/README.md` explains how it works and
how to build it yourself.

The web app works offline too. Pages you open stay readable, and *Use the course
offline* (`#/offline`) saves the whole course, Python and the fonts for airplane mode.
The fonts are now served from the site, not Google Fonts.

## Curriculum

| Part | Chapters | Subject |
| --- | --- | --- |
| Start | 0 | How a lesson works, and the one company every example comes from. |
| Track A: product foundations | A1–A8 | The problem, its users, the market, strategy, plan, spec, and what a model is. |
| I: the basics | 0.5–7 | A first call, instructions, an answer key, chunking, search, and the whole help assistant. |
| II: what real systems add | 7.5–13 | Structured output, tools, the context window, reasoning models, better search, prompt injection. |
| III: measuring it, costing it, shipping it | 14–18 | Grading at scale, cost, scanned documents, data rules, governance, the spec. |
| IV: the decisions that stay yours | 18.5–20.5 | Build or buy, fine-tuning, designing for wrong answers, a pilot. |
| V: production depth | 21–34 | The same ideas as deep as a launch needs, ending in the capstone. |
| Track B: the business | B1–B7 | Pricing, growth, analytics, tools, real users, the job. |
| Track C: project and delivery | C1–C8 | Phases, spikes, rollout, buying, people in the loop, government. |

Every example comes from one made-up company, Sahaj, and its support chat. `src/data/thread.mjs`
says, for each chapter, where the reader is and what comes next, and `tools/flow-check.mjs` keeps
it so. `CONTENT-GUIDELINES.md` has the writing rules. A separate module, `#/aigp`, prepares for
the AIGP governance exam.

### Instruments

Tools that make the book's paper exercises persistent and checkable:

- **The Labs** — interactive simulations (tokenizer and receipt, temperature,
  chunking damage report, meaning map, precision–recall dial, schema trap, agent loop,
  context rot, prompt caching, reasoning cost, rank fusion, injection capture rate,
  trifecta auditor, verbosity bias, cost model). All run offline; no API key needed.
- **Red-Mark Map** — the full 2027 pipeline with its 30 known failure points. Tick only
  what you have personally watched fail.
- **Prediction Ledger** — commit a guess before each measurement; the portal tracks your
  calibration gap over time.
- **Notebook of Record** — per-chapter homework and three-line closings, exportable as
  Markdown along with a generated findings page.
- **System Card generator** — the Chapter 17 deliverable, exportable.
- **Vendor Interrogation Deck** — 17 real vendor claims with the questions that separate
  a specification from evidence.
- **Master Glossary** — about 300 terms with a from-memory drill mode; the answer to each term
  is the chapter where you built it.
- **LATER Page** — parked side-quests that unlock as the covering chapter is completed.
- **Progress dashboard** with a one-chapter-per-sitting guard.

Signed in, all of this state lives in your database and follows you between devices.
Signed out — or on a host with no backend — it stays in the browser and nothing leaves
the machine.

## The Applied AI PM plan

A 28-week plan, dated from the week you start, for moving into an Applied AI product manager
role, kept beside the course it complements. It is **one page, `/plan/`**, with three tabs:

| Tab | What it is |
| --- | --- |
| Plan & tracker | A card per week: topic, complexity, linked sources to learn from, the thing to ship, links to the recipes that explain how, and tick-boxes, a link and a note. Also the drift status, monthly gates, parking lot and anti-drift rules |
| How to build | Recipes with ordered steps and a "done when" test: the first pass of a chapter, the one-time setup (now a key pasted into the app), and how to publish what you make |
| Curriculum | The reasoning: job market, resources, tooling, phase goals, the portfolio project, interview preparation, caveats and sources |

`/plan/curriculum.html` and `/plan/ship.html` still work: they redirect to the tabs.

**Where the data lives.** Weeks, links, gates and rules are in one file, `plan/data.mjs`. The three
Markdown files (`plan/weekly.md`, `plan/ship.md`, `plan/curriculum.md`) pull them in with markers
such as `<!-- month 1 -->` and `<!-- weeklinks 1-4 -->`, and recipes are written `## Title {#id}`.
`node build.js` turns them into the page and **fails the build** if they drift apart: a week without
a learning link, a recipe no week uses, a recipe that names the wrong weeks, a week missing or
repeated, a duplicate id, or a link to an anchor that does not exist. `plan/tracker.js` is the
page's script. No dependencies; every link is relative.

**The tracker saves in two places.** Always in the browser (localStorage). Signed in with GitHub, it
also saves to the database through `/api/plan`, and edits made on different devices are merged per
week (the later edit to the same week wins). Switching on "let my check-ins read a summary" creates
an unguessable link, `/api/plan-status?id=…`, that returns week numbers and counts only (never links,
notes or the parking lot); switching it off kills the link. Without the API (for example on GitHub
Pages) the tracker still works in the browser, and "Download backup" saves it as a file.

## The worksheet

The app, the book and the plan are three views of one course. **`/worksheet/`** (and
`/worksheet/hi/` in Hinglish) puts all three on one page, arranged by topic, so the whole
of the learning can be seen and worked through in one place:

| Topic | What it holds |
| --- | --- |
| 0. Before you start | A checklist of what to sort out before week 1: time, a device, the free accounts and when each is needed, the skills the course teaches itself (A1.5 GitHub, A3.5 spreadsheets, 0.8 reading Python), the five interviewees A3 needs, and money (nothing to pay) |
| 1–13 | One per stage of the project: what it builds on, the book chapters to read, the app chapters to do (with their hands-on count and project task), the plan weeks it falls in with their look-backs, the stage's deliverables, the further reading, and the glossary words |

Each row's tick comes live from the one shared progress record (`/progress.js`). Each topic
also has an "I can explain this" tick and a notes box; the deliverables and the before-you-start
lines are ticks too. These save in the browser and, signed in, in the plan's notes document
(`/api/plan`, parts `topics` and `ticks`, merged per entry like the plan's weeks). **Save as PDF**
prints every topic open with your notes; **Download as a spreadsheet** saves the same as a CSV.

Nothing on it is typed twice: `worksheet/build.mjs` builds it from the course, the book, the
route and the project stages, and **fails the build** unless every app chapter, every book
chapter and every route step appears on it exactly once. Only the topic headings, the
before-you-start checklist and the page's labels live in `worksheet/data.mjs`.

## Figures

Every page of the four portals carries interactive diagrams, drawn as SVG in the page by one
file, `src/figs.js`, and so the same picture means the same thing wherever it appears:

| Where | What it shows |
| --- | --- |
| App chapters | 91 figures across the chapters, placed under the heading they explain |
| App pages | Home and route: the 28 weeks as one strip, coloured by what is done. Course map and project: the parts and stages as one path with progress. Setup, practice, workbench, playground, sheets: the idea each one serves |
| Book | Each chapter shows the figures of the course chapters it retells, numbered (Figure 7.1), in the chapter's hue, in English and Hinglish. The Listen player skips them |
| Plan | Every week card has "See the idea", drawn when opened |
| Worksheet | The 14 topics as one path, two pictures in each topic and the rest a tap away; all of them print in "Save as PDF" |

There are thirteen kinds: step-through flows, cycles and message sequences, layer stacks with a
slice, trees, Venn diagrams with tappable regions, two-by-two matrices with draggable dots, bar
charts with switchable cases, dials, calculators with sliders, funnels with adjustable rates, and
side-by-side comparisons. Each is redrawn for the width it has (a phone gets a phone layout),
takes its colours from the page it is on (light and dark), and works from the keyboard.
Motion is small: a figure draws in once when it first scrolls into view, a step, a tap or a change of
case animates the change (the highlight moves, the arrow draws, the bars grow), and nothing moves
for readers who ask for reduced motion, or in print. Every figure carries a short caption that says
what to notice, and every part you can step to carries a sentence of its own.

What each figure says lives in `src/data/figs-a.js` (Track A), `figs-core.js` (Parts I–IV) and
`figs-b.js` (Part V, Track B, the app's pages), as `[English, Hinglish]` pairs; `FIGPLACE` there
says which chapter shows it and under which heading (`'h:3'`). `tools/fig-check.mjs` fails the
build unless every figure is complete in both languages, has a caption and a sentence for each
step, every calculator works out a number, and every chapter, book chapter, plan week and worksheet topic has at least one figure.

## Live site (GitHub Pages)

`.github/workflows/pages.yml` builds the static site and publishes it to
`https://<user>.github.io/<repo>/` on every push to `main`. This is the zero-setup
host: the app runs from the curriculum built into the page and keeps progress in the
browser. Sign-in and publishing from the Content Studio need the Vercel + Postgres
setup below. `tools/pages-prefix.mjs` rewrites root-absolute URLs so the book and the
plan work under the `/<repo>/` sub-path.

## Build

```bash
node build.js
```

Concatenates `src/` into:

| Output | What it is |
| --- | --- |
| `dist/index.html` | Full standalone document — hosting, or open it straight off disk |
| `dist/artifact.html` | Body-only fragment for publishing as a Claude Artifact |
| `dist/site/` | Deploy directory: `index.html` + PWA manifest + service worker + `.nojekyll` |
| `content/defaults.json` | The whole curriculum as data — what seeds the database on first boot |

No bundler, and the build itself has no dependencies. `pg` is the only thing the
deployed app installs.

## Running it as a real app

The curriculum and your progress both live in a **Postgres database**, behind serverless
functions. Two things follow from that:

- **Your progress is the account's, not the browser's.** Open the site anywhere, sign in,
  and your record is there — no files, no tokens, no copying.
- **The content is editable from inside the app.** Chapters, skills, questions, exercises,
  processes and reference tables are rows, not code. Edit them in the Content Studio and
  press Publish; the change is live on the next load, on every device. There is no
  rebuild and no redeploy.

```
browser --+-- static app    served from the CDN
          +-- /api/*        serverless functions -> Postgres
                              users, sessions, progress, progress_history,
                              content, content_history
```

The schema creates itself on the first request and seeds the content from
`content/defaults.json`, so there is no migration to run and no SQL to paste.

### Setup, once — and entirely in a browser

Nothing below needs a terminal, Node, `psql`, or any software installed on your machine.
Everything is a web page. All of it fits inside free tiers that do not ask for a card.

**1 · A database.** Sign in at [neon.tech](https://neon.tech) with GitHub, create a
project, and copy the connection string it shows you (`postgresql://…`). Supabase,
Railway and Vercel Postgres work identically — anything that hands you a Postgres URL.

**2 · The app.** At [vercel.com](https://vercel.com), *Add New → Project*, import this
repository. Vercel reads `vercel.json` and needs nothing configured. Before you press
Deploy, add one environment variable:

| Name | Value |
| --- | --- |
| `DATABASE_URL` | the connection string from step 1 |

Press Deploy. When it finishes, open the URL: the app is running, the tables exist, and
the curriculum is in the database.

**3 · Sign-in.** At <https://github.com/settings/developers> → *New OAuth App*:

| Field | Value |
| --- | --- |
| Homepage URL | `https://ai.itsrj.in` (or your own address) |
| Authorization callback URL | `https://ai.itsrj.in/api/auth/callback` |

Generate a client secret, then in Vercel → *Settings → Environment Variables* add:

| Name | Value |
| --- | --- |
| `GITHUB_CLIENT_ID` | from the OAuth app |
| `GITHUB_CLIENT_SECRET` | from the OAuth app |
| `ALLOWED_LOGINS` | your GitHub username, to keep the deployment to yourself |
| `CONTENT_EDITORS` | your GitHub username — who may publish content |

Redeploy from the Vercel dashboard (*Deployments → ⋯ → Redeploy*) so the functions pick
the variables up. Sign in, and you are done.

Leave `ALLOWED_LOGINS` unset and any GitHub user may sign in and keep their own separate
record; that never grants edit rights, which come only from `CONTENT_EDITORS` (and fall
back to `ALLOWED_LOGINS` if you have not set it).

**Changed the web address?** Sign-in is tied to it in three places, and only the first
needs your hands:

1. **The OAuth app on GitHub** (*Settings → Developer settings → OAuth Apps*): set the
   Homepage URL and the Authorization callback URL to the new address, as in the table
   above. GitHub refuses a sign-in whose callback does not match, with a page that says
   *redirect_uri is not associated with this application*.
2. **The Vercel environment variables** (`GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`,
   `DATABASE_URL`, …) belong to a project. Renaming a project keeps them; a new project
   starts empty, so copy them over and redeploy.
3. **The address in the code** is one line, `src/data/site.mjs` (now `https://ai.itsrj.in`):
   certificates, reminders, install manifests and the Android app's calls start with it.
   Sign-in builds its callback from the address it was opened on. `SITE_ORIGIN` in the
   environment, without a trailing slash, overrides the line.
4. **The old address** should keep working, without a redirect, until the Android app has been
   updated: the installed app calls `/api` there, and a redirect breaks those calls.

Sign-in cookies belong to one address, so everybody signs in once more after a move.
Progress that had synced is kept in the database, not the cookie, and comes back with the sign-in; anything not yet synced stays in the browser on the old address.

### The Content Studio

`#/studio` in the sidebar under **Author**. It edits the six kinds of content the app is
built from, and it is the reason nothing needs redeploying to change what the app teaches.

- **Structured editors** for each kind — a chapter form with its story, vocabulary,
  hands-on steps, error table, homework and comprehension checks; a question form that
  changes shape with the question type; skills with their four level descriptors;
  exercises with their four-level rubrics; processes with their phases.
- **A block editor** for prose: paragraphs, key lines, bullets, callouts, code, expected
  output, and tables.
- **Raw JSON** per kind, for a bulk paste or a find-and-replace.
- **Drafts** are held in your browser until you publish, so a half-written chapter
  survives a closed tab.
- **Publishing is version-guarded.** Your draft carries the version it was based on; if
  someone published first, the save is refused and you are told, rather than one of you
  losing work silently.
- **Validation** runs in the browser and again on the server. Content that would leave the
  app unable to render is rejected with the reason, not saved.
- **Cross-reference warnings** — a question pointing at a skill that no longer exists, or
  a skill with no questions, is reported on publish.
- **Undo** — the last thirty versions of each kind are kept, and any kind can be reset to
  the copy that shipped with the build.

### How syncing behaves

- Opening the app **pulls** your record; changes **push** a couple of seconds later, and
  again as you leave the page.
- Writes carry the version they were based on. If another device saved first the write is
  **refused, not applied** — you are shown both copies and you choose.
- The server keeps the **last 20 versions** of your progress, restorable from inside the app.
- Content is fetched on load and cached in the browser. If the database cannot be reached
  the app falls back to that cache, and then to the copy built into the page — it never
  fails to open, and it says at the top of the Studio which of the three you are looking at.

### API

| Route | Purpose |
| --- | --- |
| `GET /api/health` | liveness, whether a database is configured, whether sign-in is |
| `GET /api/auth/login`, `/callback`, `POST /logout` | GitHub OAuth session |
| `GET /api/me` | current user, and whether they may edit content |
| `GET /api/state`, `PUT /api/state` | read / write progress, version-guarded |
| `GET /api/history`, `POST /api/restore` | recent versions, roll back |
| `GET /api/content` | the curriculum — public, so the app works signed out |
| `PUT /api/content`, `POST /api/content?reset=` | publish or reset a kind — editors only |
| `GET /api/plan`, `PUT /api/plan`, `POST /api/plan` | the 28-week plan tracker: read, merge-save, turn the status link on or off |
| `GET /api/plan-status?id=` | counts-only progress for a check-in; needs the unguessable id; no sign-in |

Sessions are cookies (`HttpOnly`, `SameSite=Lax`); the token is stored **hashed**, so a
leaked database row cannot be replayed as a login. Every mutating request requires a
custom header that a cross-site page cannot set without a preflight the browser will not
grant.

## Developing and testing it

Only if you want to work on the code — none of this is needed to run the app.

```bash
npm install
npm run dev      # build, then serve on :8788 with Postgres running in-process
npm test         # both suites: the API, then the app in a real browser
```

`tools/dev-server.js` serves `dist/site` and routes `/api/*` into the same handler files
the host runs, backed by [PGlite](https://pglite.dev) — Postgres compiled to WebAssembly,
running inside the Node process. So the schema, the seeding, the version conflicts and the
publish flow are all exercised for real, with no database to install. `/api/dev/login`
mints a session locally, standing in for the GitHub round trip.

The browser suite drives the built page in Chromium and uses **separate browser contexts**
for each device, not tabs — tabs share storage and would pass even if nothing reached the
database.

## Running it without a backend

The app still runs from a file, or from any static host, with no database at all. It then
uses the curriculum built into the page, and progress lives in the browser with three
fallbacks in **Progress & Backup**: a JSON backup file, an automatic previous-session
snapshot, and optional sync through a secret GitHub Gist. The Content Studio still opens
and still keeps drafts, but says plainly that there is nowhere to publish them to, and
offers each kind as a JSON download instead.

Build command `node build.js`, output directory `dist/site`. That directory ships a web
app manifest and a service worker, so the tracker works offline and installs via **Add to
Home Screen** either way.

## Source layout

```
src/
├── data/
│   ├── skills.js       32 skills, 6 domains, L1-L4 descriptors
│   ├── items1-8.js     265-item assessment bank
│   ├── work.js         exercises with rubrics, 5 processes
│   ├── part1-4.js      Chapters 0-20 (the library)
│   ├── hing/           the Hinglish reading layer, keyed on the English line
│   └── reference.js    Setup, glossary, vendor deck, LATER page, red-map nodes
├── engine.js           Mastery + decay, SM-2, calibration, session building
├── remote.js           Account-backed storage client
├── sync.js             Backup, export/import, Gist sync, storage diagnostics
├── views.js            Dashboard, practice runner, matrix, analytics, work trackers
├── labs.js             the interactive labs
├── app/                Routing, persistence, chapter rendering, language switch
├── content.js          Loads the curriculum: server, then cache, then built-in
├── studio.js           The Content Studio
└── styles.css          Design tokens and layout

api/
├── _lib/db.js          Pool, self-creating schema, first-boot seeding
├── _lib/auth.js        Sessions, editor rights, the guard every route wraps in
├── health.js  me.js    liveness and current user
├── auth/*.js           GitHub OAuth
├── state.js  history.js  restore.js   progress, version-guarded
└── content.js          the curriculum: public read, editor write, validated

tools/
├── content-check.mjs   structural checks on the curriculum itself
├── dev-server.js       local host with Postgres running in-process
├── api-test.mjs        API suite
├── browser-test.mjs    browser suite
└── test.mjs            runs both, each against a fresh database

content/defaults.json   emitted by the build; seeds the database on first boot
vercel.json             build, function and header config
```

Content is data, not markup. A chapter is an object using a small block grammar
(`p`, `key`, `c`, `l`, `n`, `tb`, `code`, `x`, plus the interactive `q`, `pred`, `try`
and `lab`); an assessment item is a single array
`[id, skill, difficulty, type, stem, options, answer, why]`. Adding a chapter, a skill
or a question means adding an object — no HTML, no templates. The files under `src/data/`
are the *defaults*: the build turns them into `content/defaults.json`, the database is
seeded from that once, and from then on the database is the source of truth and the
Studio is how you change it.

## Design

A technical field manual rather than a product page, because the book's own voice is
"plain, precise, unimpressed by hexagons."

- **Red is reserved for failure marks and evidence.** The book's thesis is that anyone
  can draw the boxes and the red ink is the credential, so the accent never appears as
  decoration.
- Newsreader (editorial serif) for prose, IBM Plex Sans for the interface, IBM Plex Mono
  for code, receipts, and data. The faces are served from the site itself
  (`assets/fonts/`, SIL Open Font License), so they work offline and in the Android app.
- Cool oat-grey graph-pad ground; full light and dark palettes defined at token level.

## Provenance

Parts I is adapted from *AI From Zero*, v2.0 General Edition. Parts II and III are new
material written to the same pedagogy.

## The certificate

`src/data/cert.mjs` holds its name, its bar and its wording, and both the app and the server read it.
It is issued only when the synced record shows every route step, at least 30 skills proven (two different
questions right in each without having just seen them, and two skills in every domain), a pass in the final test
(`src/finaltest.js`: at least 50 mixed questions, 80%), the self-assessed exit list, and the capstone
published with its numbers. The server gives it an ID; the QR code (`src/qr.js`, made offline) opens
`/app/#/verify/<id>`, which shows what was checked. The issuer is the course's own credentialing name.
Never replace it with a real institution's name, and never print a claim the checks do not make true.

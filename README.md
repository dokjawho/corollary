# Corollary

A community-built, non-textbook path through mathematics. Answer 6 sliders, get a roadmap of videos, simulations,
papers, books and problems in prerequisite order. Starts with linear algebra.

```
frontend/  React + Vite            backend/  Express API (also serves the built site)
ml/        Python recommender      database/ schema.sql, seed SQL (generated)
scripts/   tests, moderation, SQL export
```

## Run it locally

Needs Node 22.5+ and Python 3.9+. No database to install: it uses a local SQLite file.

```bash
./start.sh            # first run installs, builds, creates backend/.env, then serves http://localhost:5050
npm test              # 72 end-to-end checks on a throwaway database
```

Hot-reload development (three terminals): `npm run dev:ml`, `npm run dev:backend`, `npm run dev:frontend`
(site on http://localhost:5173, it proxies `/api` to port 5050).

To run on PostgreSQL instead, put a `DATABASE_URL` in `backend/.env`. Tables and seed data are created on first boot.
`TEST_DATABASE_URL=postgres://... npm test` runs the same checks against Postgres (use a scratch database).

## How it works

**Guests** take the quiz and get a roadmap. Nothing is written to the server: the roadmap and progress live in the
browser's localStorage. After signing up, "Save roadmap" moves it into the account, progress included.

**Accounts** store `sha256:<iterations>:<salt>:<hash>` (PBKDF2-HMAC-SHA256, 600k iterations, random salt). The password
and its hash never reach the browser. After login the browser holds one signed token (`corollary_token`), no server
sessions. Tokens last 7 days. Anything a user can see about a roadmap is checked against the token's owner.

**Community resources** (login required): the title, URL and note go through cheap checks, then an LLM check if
`GEMINI_API_KEY` is set. A resource goes live automatically only if the LLM approves AND the domain is on the trusted
list in `ml/engine/validator.py`. Everything else waits for a human:

```bash
npm run moderate -- list
npm run moderate -- approve 12      # or: reject 12
```

**The recommender** is a hand-tuned content-based scorer, not a trained model. There is no usage data yet, so there is
nothing to train on. It keeps the curriculum order fixed (chapters, then subtopics) and picks about 2 resources per
subtopic (3 in the "Start Here" chapter) by how well they match the sliders. Each resource is described by its type,
the words in its title and description, its length and its difficulty. Other rules: difficulty rises along the roadmap,
a source that was already used often loses a little, and a resource appears at most once.
Contract between the quiz and the model (`QUIZ_QUESTION.question_id`, slider 1 to 10):

| id | slider | effect |
|----|--------|--------|
| 1 | visual (1) to formal proofs (10) | prefers types and wording by rigor (picture-driven vs proof-driven), difficulty match |
| 2 | hands-on code (1) to pure math (10) | prefers code/applied or abstract resources |
| 3 | calculus: skip (1) to deep dive (10) | 1-2 skips the calculus subtopic, 9-10 adds a resource, shifts calculus-heavy items |
| 4 | statistics and ML: same | same, for the statistics and machine learning subtopics |
| 5 | reading (1) to sandboxes (10) | prefers interactive resource types |
| 6 | open problems: same | same, for the open-problems subtopic |

If you add or reorder quiz questions, update `QUESTION_KEYS` in `ml/engine/recommender.py`.
Personalization is limited by content: a subtopic with 2 or 3 resources leaves the model little to choose from. Add more
resources (4 to 6 per subtopic, mixed types) and the quiz matters more. Once people use the site, the training signal is
`ROADMAP_ITEM.status` (which items get completed). The weights in `ml/engine/recommender.py` are the numbers to fit.
Quick check of what different answers produce: `npm test` (section 5 compares a visual, a formal and a coding learner).

**The catalog** lives in `backend/src/config/seedData.js` (chapters, subtopics, resources, and the list of retired
links). On every start the backend syncs the database with it: new rows are added, repaired links are updated, retired
links are deleted, and rows that point at the same page are merged. "Same page" is decided by
`backend/src/config/normalizeUrl.js` (ignores `www.`, `http` vs `https`, trailing slashes, `#fragments`, tracking
parameters, arXiv `/pdf/` and version suffixes). Resources that came from user submissions are never edited by the sync.
To add resources: add them to `seedData.js` with a fresh `resource_id`, push to GitHub, and Render redeploys.
Titles and descriptions of catalog resources are overwritten from `seedData.js` on every start, so change those there,
not in the Supabase table. Chapter 11 ("Start Here") has `sort_order` 0 so it is shown first.

## API

| route | who | what |
|-------|-----|------|
| `GET /api/health` | anyone | status |
| `GET /api/subjects`, `/api/curriculum/:id`, `/api/quiz/questions` | anyone | content |
| `POST /api/auth/register`, `/api/auth/login`, `GET /api/auth/me` | anyone / token | accounts |
| `POST /api/roadmap/generate` | anyone | guests: returns it; logged in: saves it |
| `POST /api/roadmap/save` | token | save a roadmap the browser was holding |
| `GET /api/roadmap/my/all`, `GET /api/roadmap/:id`, `PATCH /api/roadmap/:id/item/:resourceId` | owner | roadmaps and progress |
| `POST /api/submissions`, `GET /api/submissions/my` | token | submit a resource, see verdicts |
| `GET /api/submissions` | anyone | public list |

## Deploy

**Database: Supabase.** Create a project in the region closest to your users. Dashboard, Connect, copy the
**Session pooler** string into `DATABASE_URL`. Do not use the "Direct connection" string: it is IPv6-only on the
free plan and fails from most hosts. First boot creates the tables from `database/schema.sql` and seeds them
(row level security is switched on so the public Supabase API cannot read your tables).
If you prefer the SQL editor: run `schema.sql`, then `seed_curriculum.sql`, then `insert_resources.sql`.
After editing `backend/src/config/seedData.js`, run `npm run export-sql` to regenerate those two files.

**App: one container.** The `Dockerfile` runs Node, the built site and the Python engine together.
On Render the easiest way is the included `render.yaml`: Dashboard, New, Blueprint, pick this repo, paste your
Supabase `DATABASE_URL` when asked. Render generates `JWT_SECRET` for you. Optional: add `GEMINI_API_KEY` later
in the service's Environment tab. Other hosts (Railway, Fly): same Dockerfile, set the same variables.
Free instances sleep after 15 idle minutes, so the first request after a pause can take up to a minute.
Free Supabase projects pause after a week with almost no traffic (resume them from the dashboard).

**Vercel** cannot host this whole app (no persistent disk for SQLite, no Python process next to Node). You can put only
the frontend there and forward `/api` to your backend with a `vercel.json` rewrite
(`{"rewrites":[{"source":"/api/:path*","destination":"https://YOUR-BACKEND/api/:path*"}]}`).

## Where the catalog came from

85 resources: 48 of the original 60, 32 from the professor's guide (courses, free textbooks, landmark papers), 2 Math Is Fun pages and 3 added to fill gaps left by removed links. Only links that
were opened and checked are in. Left out on purpose: scholarly APIs and databases, career datasets, software and datasets
(not learning resources), books without a stable free or publisher link, and the guide's Kitaev link (it points to the
wrong paper). The guide's Grover and PageRank links were corrected. Twelve older links that were wrong, generic or invented
were removed, and eight were repaired (see `RETIRED_URLS` and `RENAMED_URLS` in `seedData.js`).

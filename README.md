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

**The recommender** is a hand-tuned content-based scorer, not a trained model. It keeps the curriculum order fixed
(chapters, then subtopics) and picks about 2 resources per subtopic by how well they match the sliders.
Contract between the quiz and the model (`QUIZ_QUESTION.question_id`, slider 1 to 10):

| id | slider | effect |
|----|--------|--------|
| 1 | visual (1) to formal proofs (10) | prefers resource types by rigor, mild difficulty match |
| 2 | hands-on code (1) to pure math (10) | prefers applied or abstract resources |
| 3 | calculus: skip (1) to deep dive (10) | 1-2 skips the calculus subtopic, 9-10 adds a resource |
| 4 | statistics: same | same, for the statistics subtopic |
| 5 | reading (1) to sandboxes (10) | prefers interactive resource types |
| 6 | open problems: same | same, for the open-problems subtopic |

If you add or reorder quiz questions, update `QUESTION_KEYS` in `ml/engine/recommender.py`.
Personalization is limited by content: with about 2 resources per subtopic the model mostly reorders. Add more
resources (4 to 6 per subtopic, mixed types) and the quiz starts to matter.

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

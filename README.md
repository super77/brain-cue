# BrainCue

A personal knowledge and revision workspace: file a knowledge point once, drill it
until it sticks, and let the review schedule decide what comes back next.

Built as both a daily-use study tool and a portfolio piece for enterprise frontend
roles — the code stays deliberately plain: React + TypeScript, hand-written CSS,
no component library.

## What it is used for

| Subject | What gets stored | How it is drilled |
| --- | --- | --- |
| Python | Rules, gotchas, short scripts | Code and cloze questions |
| IELTS | Long sentences, writing patterns | Recitation and paraphrase |
| Putonghua | Tone pairs, pronunciation traps | Read-aloud self check |
| Civil service | Quantitative rules, essay material | Choice drills and outlines |

The model is generic, so any other exam fits the same three layers: **subject →
knowledge point → exercise**.

## Tech stack

- **React 18 + TypeScript** (strict mode, no `any` in the domain layer)
- **Vite** for dev server and production build
- **Zustand** for the workspace store (subjects, notes, exercises)
- **Supabase** for auth, Postgres and row level security
- **Plain CSS** with design tokens — no Tailwind, no CSS-in-JS
- **GitHub Actions → GitHub Pages** for delivery

Design reference: restrained corporate layout in the spirit of the Standard
Chartered careers site — deep blue palette, generous whitespace, quiet typography,
and a single accent colour reserved for actions.

## Project structure

```
src/
├── components/   # one component + one stylesheet per page region
├── data/         # all sample copy and seed content, centralised
├── lib/          # Supabase client
├── store/        # Zustand store and selectors
├── types/        # domain types (Subject, KnowledgePoint, Exercise, …)
├── App.tsx       # page composition only
└── index.css     # design tokens, reset, shared layout helpers
supabase/
└── schema.sql    # tables, indexes, updated_at triggers, RLS policies
```

## Prerequisites

- Node.js 20 or newer, npm 10 or newer
- A Supabase project (the free tier is enough)
- A GitHub repository named `brain-cue`

---

# Setup checklist

Run these in order the first time. Steps 1–2 give you a working local build;
steps 3–6 make the same build reachable on GitHub Pages.

## Step 1 — Create the database

1. In the [Supabase dashboard](https://supabase.com/dashboard), create a project
   and keep the database password somewhere safe.
2. Open **SQL Editor → New query**, paste the whole of
   [`supabase/schema.sql`](supabase/schema.sql), and run it. That creates
   `subjects`, `knowledge_points` and `exercises`, their indexes, the
   `updated_at` triggers, and one RLS policy per table. Doing it here the first
   time is the fastest path; afterwards the deploy workflow's `schema` job keeps
   every environment in sync (see [Schema migrations](#schema-migrations)).
3. Verify rather than trust: **Table Editor** should show RLS enabled for all
   three tables, and **Authentication → Policies** should list three policies,
   each `ALL` with `auth.uid() = user_id`.
4. Check the privileges the end of the script hands out, because RLS alone does
   not open the door. In the SQL editor:

   ```sql
   select grantee, table_name, string_agg(privilege_type, ', ' order by privilege_type)
     from information_schema.role_table_grants
    where table_schema = 'public'
      and table_name in ('subjects', 'knowledge_points', 'exercises')
      and grantee in ('anon', 'authenticated')
    group by grantee, table_name
    order by table_name, grantee;
   ```

   `authenticated` needs `DELETE, INSERT, SELECT, UPDATE`; `anon` needs `SELECT`.
   Without them PostgREST fails with `permission denied for table exercises`
   (SQLSTATE 42501) — which is a *grant* problem, not an RLS one, so no policy
   change will fix it.
5. Copy two values from **Project Settings → API**: the project URL and the
   `anon` (public) key. The `service_role` key is **never** used by this app.

The script is safe to run again on a project created from an earlier version:
the table creation is `create table if not exists`, and columns added later
(`exercises.source`, `exercises.difficulty`) live in idempotent `alter table ...
add column if not exists` statements. Rows created before those columns exist
default to `'manual'` and level `2`.

> Why the anon key is safe in a public bundle: it carries no privileges of its
> own, and every table rejects rows whose `user_id` is not `auth.uid()`. If a
> policy is ever dropped, that key becomes a data leak — this is the one setting
> to re-check after any schema change.

## Step 2 — Run it locally

```bash
npm install
```

Create `.env.local` in the repository root (it is git-ignored):

```
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon key>
```

```bash
npm run dev
```

Vite serves this project under `/brain-cue/` because `base` in `vite.config.ts`
matches the repository name, so the local address is
`http://localhost:5173/brain-cue/`.

Only variables prefixed with `VITE_` reach the browser; `.env.example` lists the
two required names and is the file to copy from. With both set, **Manage** can
sign in and write notes; without them that view shows a setup hint instead.

## Step 3 — Create the repository and push

Create an empty repository named `brain-cue` on GitHub — no README, no
`.gitignore` — so the first push is not rejected.

```bash
git remote add origin git@github.com:<account>/brain-cue.git
git push -u origin main
```

Work happens on short-lived branches (`feat/*`, `fix/*`, `docs/*`, `ci/*`) that
merge into `main`; `main` is the only branch that deploys.

## Step 4 — Add the build secrets

These are **environment secrets**, not repository secrets, because the manager may
later point `uat` and `prod` at different Supabase projects.

**Settings → Environments → `uat` → Environment secrets → Add secret**, twice:

| Name | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | the project URL from Step 1 |
| `VITE_SUPABASE_ANON_KEY` | the anon key from Step 1 |

Repeat in `prod` (or skip it while only one project exists — but then a push to
`main` builds without a backend).

The `build` job declares `environment: ${{ github.ref_name == 'main' && 'prod' ||
'uat' }}`, which is what makes an environment secret visible to it: without that
line only repository-level secrets resolve. An environment secret wins over a
repository secret of the same name, so both can coexist while you move them.

Careful with the approval rule: `prod` carrying required reviewers means a push to
`main` pauses before the build. Remove that rule if a main deploy should be
unattended.

They are not runtime secrets — anything Vite inlines ships in the JavaScript, which
is exactly why the RLS check in Step 1 matters.

## Step 5 — Point Pages at Actions

**Settings → Pages → Build and deployment → Source: GitHub Actions.**

Do not pick "Deploy from a branch": the site is built by the workflow, not
committed as static files.

`actions/configure-pages` is called with `enablement: true`, so a first run can
create the Pages site itself. If that step fails with a permission error, set the
publishing source here by hand and re-run — the workflow cannot grant itself repo
admin rights.

## Step 6 — Verify the first deploy

1. Push to `main`, or run the workflow manually from
   **Actions → Deploy to GitHub Pages → Run workflow**.
2. Both jobs, `build` then `deploy`, must end green.
3. Open the URL printed on the `deploy` job (also listed under
   **Settings → Pages**): `https://<account>.github.io/brain-cue/`.
4. If the page loads but CSS or JavaScript 404s, `base` in `vite.config.ts` no
   longer matches the repository name — fix it and push again.

Renaming the repository means updating `base` in `vite.config.ts`, otherwise
assets resolve against the wrong path.

---

## Workflows

Two separate workflows keep verification and publishing apart, so a red build on
a feature branch can never reach the live site. The schema travels with the deploy,
but only when a run actually needs it.

| Workflow | File | Trigger | What it does |
| --- | --- | --- | --- |
| **CI** | `.github/workflows/ci.yml` | pull requests into `main`, plus manual dispatch | `npm ci`, `tsc --noEmit`, `vite build`, then checks `dist/` exists |
| **Deploy** | `.github/workflows/deploy.yml` | push to **any** branch (testing phase), or manual dispatch from any branch | a `schema` check plus a gated `schema-apply`, then the same build with the Supabase secrets, `configure-pages`, upload, publish |

Details that matter:

- Node comes from `.nvmrc` (`20`), so local and CI cannot drift; `npm` is the
  only package manager, and `npm ci` fails if `package-lock.json` and
  `package.json` disagree.
- CI builds **without** the Supabase secrets on purpose: a contributor without
  access must still get a green build. Missing values break the app at runtime,
  not at compile time.
- The deploy job fails fast on three checks — `dist/index.html`, `dist/assets`,
  and `/brain-cue/` appearing in the emitted HTML. The last one catches the most
  common Pages mistake: `base` no longer matching the repository name.
- `concurrency: pages` queues runs instead of cancelling them, so two pushes in a
  row cannot interleave into a half-published site.
- `id-token: write` is what lets `deploy-pages` publish through OIDC; without it
  the deploy step fails with a permissions error.

### Schema migrations

The schema is applied by the **Deploy** workflow, in a `schema-apply` job that runs
before publishing. It runs only when there is something to apply, so an ordinary
copy or CSS push costs nothing and never touches the database.

Two jobs, not one, because `prod` carries a required-reviewer rule and an
environment gate holds the entire job: `schema` decides (no environment, so it
never waits), `schema-apply` migrates (gated, so production DDL waits for a
click). A push that touches no schema skips `schema-apply` outright and therefore
never asks anyone to approve a migration that would not have run.

**When it runs**

| Situation | Schema step |
| --- | --- |
| Push to `main` or `deploy/**` whose commit range touches `supabase/` | runs |
| Push whose commit range touches nothing under `supabase/` | **skipped**, no warning — nothing to do |
| Manual dispatch (**Run workflow**) | runs — asking for a deploy is asking for the schema |
| First push to a branch (`before` is all zeros, nothing to compare) | **skipped** + warning |
| `git diff` between `before` and `after` fails | **skipped** + warning |

The comparison is `git diff --name-only "$before" "$after" -- supabase/`, which is
why the job checks out with `fetch-depth: 0`; a shallow clone cannot see the
previous commit and would skip a needed migration.

**When the answer is unknown, it does not run.** An unintended DDL run is not
undoable and can hit the wrong project; a missed one costs a single manual
dispatch. So both uncertain branches emit a warning annotation naming the reason
and the fix ("dispatch the workflow by hand if this run did need the schema"),
rather than guessing. Running deliberately is still idempotent throughout
(`create table if not exists`, `add column if not exists`, `create index if not
exists`, `drop trigger / policy if exists` before creating), so a manual run on a
branch whose schema was already applied is harmless.

**Which database**

Testing phase: there is one Supabase project, so `schema-apply` always targets the
GitHub environment **`uat`**, whatever the branch. `prod` is intentionally unused
right now — it carries a required-reviewer rule, and an environment gate holds the
whole job, so every run that migrated would also park the publish until someone
clicked Approve.

When `uat` and `prod` become separate projects, put the per-branch mapping back in
`deploy.yml`:

```yaml
environment: ${{ github.ref_name == 'main' && 'prod' || 'uat' }}
```

**One-time setup**

1. **Settings → Environments**: `uat` needs only the secret below. `prod` stays
   unused for now; if you re-enable it, keep its required reviewers so production
   DDL waits for a click.
2. Add a secret named **`SUPABASE_DB_URL`** in `uat` (and in `prod` if you use it):
   Supabase → **Project Settings → Database → Connection string → URI**, replacing
   `[YOUR-PASSWORD]` with the database password.
   - GitHub runners are IPv4-only, and newer Supabase projects expose the direct
     host (`db.<ref>.supabase.co`) over IPv6 first. If the run times out, use the
     **Session pooler** URI (`...pooler.supabase.com:5432`). Session mode is a real
     session, so DDL works; **Transaction pooler** (`:6543`) is not suitable for
     schema changes.
3. `SUPABASE_DB_URL` is a **database password**: it must never become a `VITE_`
   variable and never appear in `src/`.

**What the migration job does**

1. Applies `supabase/schema.sql` with
   `psql --single-transaction --set ON_ERROR_STOP=on -f supabase/schema.sql`.
   One transaction means a failure at the third table rolls back the first two
   instead of leaving half a schema.
2. Verifies: fails the job if a table is missing, or if a table has RLS off or no
   policy — that combination would expose rows to anyone holding the public anon
   key. A table of `table / RLS / policy count` lands in the run summary.
3. If `SUPABASE_DB_URL` is absent, it logs a warning and exits 0 with "Schema
   skipped" in the summary, so a fork or fresh clone stays green. **A green tick
   is not proof that anything was migrated**: read the annotation. A run that says
   `No SUPABASE_DB_URL in the 'uat' environment` published the site and left the
   database untouched, which is exactly how a missing column reaches the browser.

**How the publish depends on it**

`deploy` needs `[build, schema, schema-apply]` with `if: always()` plus explicit
result checks: `success` for `build` and `schema`, and `success` **or** `skipped`
for `schema-apply`. The `always()` is what lets a skipped migration still publish;
the result checks restore what `always()` otherwise drops, so a failed build, a
failed detection, or a failed/rejected migration never publishes a site that
assumes the new columns.

**Once the migration has landed**, later pushes that do not touch `supabase/` skip
the job entirely, so a broken connection string cannot lock you out of publishing
unrelated changes — it only blocks the run that carries the schema change itself.

**Rollback**: there is no down-migration, on purpose. The script only adds tables,
columns, indexes, triggers and policies; to undo one, write the reverse
`drop` / `alter` as a **new commit to `supabase/schema.sql`** (never edit history)
and let the next deploy apply it. For data loss, use Supabase's own backup / PITR
rather than a workflow.

### Deploying a branch

A Pages repository holds exactly **one** live site, so publishing a branch means
that branch's build replaces the previous one. **During the testing phase every
push publishes**, so any commit has a URL to open: push a branch, get a build, the
newest push wins. Each run records branch, commit and URL in its summary.

The gate that still applies is the `github-pages` environment's **Deployment
branches** rule, which allows only `main` by default. Until it is widened
(**Settings → Environments → github-pages → Deployment branches and tags → All
branches**), a run from another branch builds fine and then fails at the Deploy
job with an environment-protection error.

Back to `main`-only publishing once testing settles: narrow that environment rule
to `main` and restore `branches: [main, 'deploy/**']` in `deploy.yml`.

### Manual redeploy

**Actions → Deploy to GitHub Pages → Run workflow → Run workflow.** Useful when
only a secret changed: secrets are read at build time only, so a redeploy is what
makes a rotated key take effect.


### Rollback

Pages keeps the last successful deployment. Roll back by reverting the offending
commit on `main` and pushing — that triggers a fresh deploy of the reverted tree.
Do not try to re-run an old run: it would rebuild from the same commit it already
built.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm run typecheck` | `tsc --noEmit`, same gate CI runs first |
| `npm run build` | Type check (`tsc`) then production build into `dist/` |
| `npm run preview` | Serve the production build locally |

## Data and security notes

- Every table stores `user_id` and is guarded by one `for all` policy using
  `auth.uid() = user_id`; there is no shared or public data path.
- Deletes cascade from `subjects` down to `exercises`; deleting a knowledge point
  only clears the reference on its exercises.
- The browser holds only the anon key. Anything needing elevated rights belongs in
  a server-side function, never in `src/`.
- Import/export will use plain JSON through the browser, so no server round-trip
  is needed to move data between devices.

### Starting a database from scratch

The repository ships no sample rows, so a new project starts truly empty: the
first thing to create is a subject, then a note under it. Rows written earlier
while the demo seed existed (the four `Python / IELTS / Putonghua / Civil
Service` subjects) are ordinary rows and have to be removed by hand. Run this in
the SQL editor — it only touches the signed-in project, and the cascade takes
the notes and drills with it:

```sql
-- Deletes every row in all three tables, in cascade order.
delete from public.exercises;
delete from public.knowledge_points;
delete from public.subjects;
```

Narrow it with `where user_id = '<uuid>'` if the project should keep other
accounts' data untouched.

### Before every push

The repository is intended to be public, so everything committed is treated as
published. Check these six points:

1. `git status` shows no `.env` / `.env.local` — only `.env.example`, which holds
   empty values.
2. `git grep -n -E "eyJ|service_role|sbp_|ghp_|sk-"` returns nothing but prose;
   a real key in a commit stays in history even after the file is deleted.
3. No local absolute paths (`C:\Users\...`, `G:\...`), account names, database
   passwords or personal data in code, README or commit messages.
4. The workflows read keys through `secrets.*` and never `echo`es them. That
   covers three values: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (public,
   baked into the bundle on purpose) and `SUPABASE_DB_URL` (a database password,
   used only by the deploy workflow's `schema` job, never a `VITE_` variable).
5. `dist/` and `node_modules/` are not tracked.
6. If a key ever reaches a commit: revoke and rotate it in Supabase first, then
   clean history — rewriting history alone is not enough, because clones and
   forks keep the old object.

The anon key being public is by design; the moment an RLS policy is dropped or
written as `using (true)`, that public key exposes every row in the table. Re-run
the policy check in Step 1 after any schema change, and never ship
`service_role`.

## Knowledge base manager

The header has three destinations and no router: **Sign in** opens the account
screen, **Manage** the manager, and the section links switch back to the overview.
The site stays one static document, so views are local state, not URLs.

The account screen is a view of its own rather than a block inside the manager, so
the form appears exactly where the link promises. It also shows a "already signed
in" card (with a jump to the manager) when this browser holds a session, and the
setup notice when the build carries no Supabase config. The manager, when nobody
is signed in, shows a one-line prompt that sends you back there.

What the manager does today:

- lists every subject of the signed-in account in a strip above the notes, with
  the number of notes filed under each
- creates, renames, re-colours and deletes a subject — one subject open in a form
  at a time, next to the chips
- lists every knowledge point of the signed-in account, newest first
- creates one, edits it, deletes it — one note open in the editor at a time

A note has five editable parts: subject, title, body, **source** and tags. The
source is the citation — a book and page, an article title, a link — and it is
optional: the editor hint says so, and a note without one simply leaves that
line off the card. It is stored in `knowledge_points.source` (`text not null
default ''`); `schema.sql` adds the column with `add column if not exists`, so an
existing project upgrades on the next schema run.

A subject carries an optional **exam date** (`subjects.exam_date`, a `date`, null
when nothing is scheduled). When it is set, the overview card leads with the
countdown — the figure in the subject's own accent colour, the exam date printed
underneath as `2027/03/15 周一`. The wording follows the distance rather than the
number: `77 天后考试`, `明天 考试`, `今天 考试`, and for a date in the past
`27 天前已考完` in grey. No date, no block — the card falls back to title,
summary and drill count. Both edges are computed against one `today` value
passed down from `App`, so a page never mixes two days.

The overview reads the same three tables as the manager. There are no fixtures
and no sample rows anywhere in the repository: what the page shows is what the
signed-in account has actually written.

Deleting a subject is the one destructive action in the app: `subject_id` in
`schema.sql` is `on delete cascade`, so the prompt names the notes and drills
that go with it before anything is sent. The store drops the same rows locally
(`removeSubject`), so the note list and the subject dropdown never point at a
row that no longer exists.

How the first run goes:

1. Run `supabase/schema.sql` in the project (step 1 below).
2. Build or run with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set.
3. Open **Sign in → 第一次用？创建账号**, confirm the email, then sign in — the
   manager opens by itself once the session is live.
4. Press **新增科目** in the subject strip, then write the first note.

Three things worth knowing:

- **Sign-in is not optional.** Every policy is `auth.uid() = user_id`, so
  without a session the tables read back empty rather than erroring. That is the
  intended behaviour, not a bug — the overview says "登录后这里显示你自己的内容"
  instead of inventing rows.
- **No secrets, no data.** A build without the two variables shows a setup hint
  instead of the form, and every overview section says it has nothing to read.
  Rollup then drops `@supabase/supabase-js` entirely — the bundle is ~160 kB
  instead of ~410 kB.
- **The hero figures are honest.** `Subjects` and `Due today` show "—" until a
  session is known, and 00 only when the account really has none.

Known limits, so nobody is surprised:

- Exercises have no editor of their own yet: generated drills land in the queue,
  but answering and rescheduling them from the UI is still to come.
- The overview is read-only and loads once per session; it refreshes on a new
  sign-in, not on every edit made in the manager.
- No import/export yet, and no tests — `npm run build` remains the only gate.

### Generating drills from a note

Selecting a note shows **Derive drills** under the editor. It runs
`src/lib/exerciseGenerator.ts`, which is pure, synchronous and free — no model
call, no key, no network, and the note never leaves the browser.

Three rules, applied in this order:

| Rule | Produced | Level | Source of the question |
| --- | --- | --- | --- |
| recall | 1 | L1 | the note's own body, recited from memory |
| cloze | up to 2 | L2 | one sentence with a taught term blanked out |
| choice | 1 | L1 | the note's tag, with two tags from other notes as distractors |

What counts as a "taught term": quoted phrases (`「还是」`, `"sentinel"`) score
highest, a tag that also appears in the body comes next, then bare identifiers
(`default`) and numbers. Chinese terms are accepted from two characters,
Latin ones from three, and common English/Chinese particles are skipped. The
same note always yields the same set, so the preview does not shuffle while you
read it.

Tick the drills worth keeping (all are ticked by default) and press **加入复习队列**.
They are inserted in one round trip with `status = 'new'`, `source = 'rule'`,
`reviewed_count = 0` and `due_at` set to *today in the browser's own time zone*
(not UTC, or a Sunday-night drill would land on Monday), so they appear in the
review queue immediately. The note's row then shows a `N 题` tab in the list.

Two constraints worth knowing:

- **A note has to exist first.** Drills are attached by `knowledge_point_id`, so
  the panel only appears for a saved note; a new draft has to be saved once.
- **Thin notes produce nothing.** A title-only note with no tags returns an empty
  set, and the panel says so instead of inventing filler.

A model-backed version is the next tier, and it has one hard rule: the API key
must live in a Supabase Edge Function (secret `EXERCISE_MODEL_KEY`) or another
server, never in the Vite build, because everything under `VITE_` ships to the
browser. Generated rows would just use `source = 'llm'` and the same insert path.

## Current status

- Overview complete: hero, subject grid, knowledge base, review queue, footer —
  four sections, all fed by the signed-in account's own rows. Trimmed on
  2026-12-28: the duplicate stats band and closing banner are gone, and every
  link points at an anchor that actually exists.
- No fixtures: the demo content and the starter-subject seed were removed on
  2026-12-28, so an empty account looks empty rather than looking like a demo.
- Manager complete: subject strip (create, rename, recolour, delete) above the
  note list, note list, create, update, delete, drills — all through
  `src/data/*Repository.ts` and the strict domain types.
- Drills: rule-based generation from a note, preview with ticks, one-click
  insert into `exercises` as due-today items, and a per-note count in the list.
- Next: answering from the queue, JSON import/export, the spaced-repetition
  interval logic, then the model-backed generator behind an Edge Function.
- No test suite yet; the type check inside `npm run build` is the only gate.

## Branch strategy

- `main` — deployable state only
- `feat/*`, `fix/*`, `docs/*`, `ci/*` — one concern per branch
- one small, buildable change per commit

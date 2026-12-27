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
```

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase values
npm run dev
```

Environment variables (Vite only exposes the `VITE_` prefix):

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

The anon key is safe in the bundle **only** because every table has Row Level
Security enabled with `user_id = auth.uid()`. The service role key must never be
shipped to the client.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm run build` | Type check (`tsc`) then production build |
| `npm run preview` | Serve the production build locally |

## Deployment

`.github/workflows/deploy.yml` runs on every push to `main`:

1. install dependencies with `npm ci`
2. type check and build, injecting `VITE_SUPABASE_*` from repository secrets
3. upload `dist/` and publish it to GitHub Pages

Repository settings needed once: **Settings → Pages → Source: GitHub Actions**,
plus the two `VITE_SUPABASE_*` values under **Settings → Secrets and variables**.

`vite.config.ts` sets `base: '/brain-cue/'` because Pages serves project sites
under the repository name; change it if the repository is renamed.

## Branch strategy

- `main` — deployable state only
- `feat/*`, `fix/*`, `docs/*`, `ci/*` — one concern per branch
- one small, buildable change per commit

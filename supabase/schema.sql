-- BrainCue schema.
-- Applied once per Supabase environment: the first run goes through the SQL
-- editor, and afterwards the deploy workflow's `schema` job keeps `uat` and
-- `prod` in sync whenever a push touches this file.
-- Every statement is idempotent, so re-running it — by hand or in CI — is safe.
-- Each table is owned by a single user and protected by Row Level Security,
-- so the anonymous key shipped in the browser can only touch the caller's rows.

create extension if not exists "pgcrypto";

-- Tables -------------------------------------------------------------------

create table if not exists public.subjects (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  name        text not null,
  name_zh     text not null default '',
  summary     text not null default '',
  accent      text not null default '#0473ea',
  exam_date   date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.knowledge_points (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  subject_id  uuid not null references public.subjects (id) on delete cascade,
  title       text not null,
  content     text not null default '',
  source      text not null default '',
  tags        text[] not null default '{}',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.exercises (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references auth.users (id) on delete cascade,
  subject_id          uuid not null references public.subjects (id) on delete cascade,
  knowledge_point_id  uuid references public.knowledge_points (id) on delete set null,
  kind                text not null default 'cloze'
                      check (kind in ('single-choice', 'cloze', 'recite', 'essay', 'code')),
  question            text not null,
  answer              text not null default '',
  status              text not null default 'new'
                      check (status in ('new', 'learning', 'review', 'mastered')),
  due_at              date,
  reviewed_count      integer not null default 0,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- Columns added after the first release.
-- `create table if not exists` only helps a fresh project, so upgrades for an
-- existing one live here and stay idempotent.
--   1. exercises.source      where the drill came from (manual / rule / llm)
--   2. exercises.difficulty  1 recall, 2 apply, 3 transfer
--   3. knowledge_points.source  the citation a note was written from
--   4. subjects.exam_date    the day the exam is sat, null while undecided
alter table public.exercises
  add column if not exists source text not null default 'manual'
    check (source in ('manual', 'rule', 'llm'));

alter table public.exercises
  add column if not exists difficulty smallint not null default 2
    check (difficulty between 1 and 3);

-- Where a note came from: a book page, an article, a link. Empty means the
-- note was written from memory and has no citation.
alter table public.knowledge_points
  add column if not exists source text not null default '';

-- The day the exam for a subject is sat. Null means none is scheduled yet, and
-- the overview card then shows no countdown at all.
alter table public.subjects
  add column if not exists exam_date date;

-- Indexes ------------------------------------------------------------------

create index if not exists subjects_user_idx
  on public.subjects (user_id);

create index if not exists knowledge_points_user_subject_idx
  on public.knowledge_points (user_id, subject_id);

create index if not exists exercises_user_due_idx
  on public.exercises (user_id, due_at);

-- updated_at maintenance ----------------------------------------------------

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists subjects_touch on public.subjects;
create trigger subjects_touch
  before update on public.subjects
  for each row execute function public.touch_updated_at();

drop trigger if exists knowledge_points_touch on public.knowledge_points;
create trigger knowledge_points_touch
  before update on public.knowledge_points
  for each row execute function public.touch_updated_at();

drop trigger if exists exercises_touch on public.exercises;
create trigger exercises_touch
  before update on public.exercises
  for each row execute function public.touch_updated_at();

-- Row Level Security --------------------------------------------------------

alter table public.subjects enable row level security;
alter table public.knowledge_points enable row level security;
alter table public.exercises enable row level security;

drop policy if exists "subjects are private" on public.subjects;
create policy "subjects are private"
  on public.subjects for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "knowledge points are private" on public.knowledge_points;
create policy "knowledge points are private"
  on public.knowledge_points for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "exercises are private" on public.exercises;
create policy "exercises are private"
  on public.exercises for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Privileges ----------------------------------------------------------------
-- Row Level Security decides *which rows* a request may touch; it does not grant
-- the request the right to touch the table at all. PostgREST therefore answers
-- "permission denied for table exercises" (SQLSTATE 42501) when the API roles
-- lack table privileges -- an empty result and a denied request are different
-- failures, and only the first one means RLS is doing its job.
--
-- Stating the grants here rather than trusting the project's default privileges
-- makes the file self-sufficient: a table created by the SQL editor user is not
-- guaranteed to hand out access to anon/authenticated. GRANT is idempotent.
grant usage on schema public to anon, authenticated;

grant select, insert, update, delete
  on public.subjects, public.knowledge_points, public.exercises
  to authenticated;

-- Anonymous visitors get read-only access; every policy is `auth.uid() =
-- user_id`, so without a session they still see no rows.
grant select
  on public.subjects, public.knowledge_points, public.exercises
  to anon;

grant execute on function public.touch_updated_at() to anon, authenticated;

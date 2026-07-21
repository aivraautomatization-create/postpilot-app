-- GradeAI initial schema — see ARCHITECTURE.md §5 and ASSESSMENT.md §6

-- ────────────────────────── core ──────────────────────────

create table profiles (
  id          uuid primary key references auth.users on delete cascade,
  role        text not null check (role in ('teacher','student')),
  full_name   text not null,
  avatar_url  text,
  created_at  timestamptz not null default now()
);

create table subjects (
  id    uuid primary key default gen_random_uuid(),
  name  text not null unique
);

create table lessons (
  id                uuid primary key default gen_random_uuid(),
  subject_id        uuid not null references subjects,
  teacher_id        uuid not null references profiles,
  title             text not null,
  status            text not null default 'processing'
                      check (status in ('processing','ready','failed')),
  position          int  not null default 0,
  source_file_path  text,
  source_text       text,
  summary           text,
  key_concepts      jsonb,
  slides            jsonb,
  quiz              jsonb,
  created_at        timestamptz not null default now()
);

create table quiz_attempts (
  id           uuid primary key default gen_random_uuid(),
  lesson_id    uuid not null references lessons,
  student_id   uuid not null references profiles,
  answers      jsonb not null,
  score        numeric not null,
  time_spent_s int,
  created_at   timestamptz not null default now()
);

create table concept_mastery (
  student_id  uuid not null references profiles,
  concept     text not null,
  subject_id  uuid references subjects,
  mastery     numeric not null default 0,
  attempts    int not null default 0,
  updated_at  timestamptz not null default now(),
  primary key (student_id, concept)
);

create table recommendations (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references profiles,
  lesson_id   uuid not null references lessons,
  action      text not null check (action in ('advance','practice','review')),
  reason      text not null,
  created_at  timestamptz not null default now()
);

-- Stretch goal (AI tutor):
create table tutor_messages (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references profiles,
  lesson_id   uuid references lessons,
  role        text not null check (role in ('user','assistant')),
  content     text not null,
  created_at  timestamptz not null default now()
);

-- ─────────────── baseline assessment (D9) ───────────────

create table assessments (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,
  title      text not null,
  version    int  not null default 1,
  config     jsonb not null,
  created_at timestamptz not null default now()
);

create table assessment_sessions (
  id            uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references assessments,
  student_id    uuid not null references profiles,
  status        text not null default 'in_progress'
                  check (status in ('in_progress','completed','scored')),
  variant       text not null default 'full' check (variant in ('full','quick')),
  responses     jsonb,
  extended_time boolean not null default false,
  started_at    timestamptz not null default now(),
  completed_at  timestamptz
);

create table cognitive_profiles (
  id                uuid primary key default gen_random_uuid(),
  student_id        uuid not null references profiles,
  session_id        uuid references assessment_sessions,
  version           int  not null default 1,
  dimensions        jsonb not null,
  subject_baselines jsonb not null,
  calibration       numeric,
  calibration_bias  numeric,
  created_at        timestamptz not null default now(),
  unique (student_id, version)
);

-- ─────────────────── storage & RLS ───────────────────

insert into storage.buckets (id, name, public)
values ('lesson-files', 'lesson-files', false)
on conflict (id) do nothing;

-- Demo-grade RLS (see ARCHITECTURE.md §5 note): RLS on, authenticated
-- users can read; all writes go through route handlers using the
-- service-role key. Tighten per-role before any real deployment.
do $$
declare t text;
begin
  foreach t in array array[
    'profiles','subjects','lessons','quiz_attempts','concept_mastery',
    'recommendations','tutor_messages','assessments','assessment_sessions',
    'cognitive_profiles'
  ] loop
    execute format('alter table %I enable row level security', t);
    execute format(
      'create policy "authenticated read" on %I for select to authenticated using (true)', t);
  end loop;
end $$;

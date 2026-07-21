# GradeAI — Architecture Evaluation & MVP Design

**Status:** Proposed
**Date:** 2026-07-21
**Scope:** 24–48 hour hackathon MVP ("teacher uploads PDF → AI generates lesson + quiz → student takes quiz → profile updates → next-lesson recommendation")
**Deciders:** GradeAI hackathon team

---

## 1. Verdict on the proposed design

The concept and demo arc are strong: *upload → generate → learn → adapt* is a complete, legible story. The tech stack (Next.js + Supabase + Postgres + an LLM API) is the right shape and needs no replacement.

The spec as written, however, is a 3–6 month product, not a 48-hour build. Three things will sink the demo if not decided now:

1. **Generation latency.** Turning a PDF into slides + quiz + summary is a 30–120 second LLM job. A naive synchronous request will time out or leave the presenter staring at a spinner. This is the single biggest demo risk and drives the pipeline design below.
2. **The 15-metric knowledge profile is unmeasurable in 48 hours.** "Memory retention", "behavior", "confidence", "critical thinking" cannot be honestly derived from one quiz. Shipping them as invented numbers undermines the pitch. The MVP needs one honest metric (per-concept mastery) plus clearly-seeded demo data for the rich dashboards.
3. **Four file formats, RAG, spaced repetition, and adaptive difficulty are all cut candidates.** Each is a day of work on its own. The demo needs exactly one ingestion path and one adaptivity rule that visibly works.

Everything below is organized to protect the demo: real end-to-end flow for the core loop, seeded data for the dashboards, and a cached fallback for the live generation moment.

---

## 2. Requirements (restated for the hackathon)

**Functional (must demo live):**
- F1. Teacher uploads a PDF (or pastes text) and gets back a summary, key concepts, a slide deck, and a quiz.
- F2. Student views the generated lesson as an interactive slide deck.
- F3. Student takes the quiz (multiple choice + at least one open-ended question); AI grades it with feedback.
- F4. The student's knowledge profile updates from the quiz result.
- F5. The system recommends a next step (advance / practice / review) with a stated reason.
- F6. Teacher sees a class analytics dashboard (charts).

**Functional (seeded/faked, labeled as sample data):**
- Class-wide analytics, rankings, trends, streaks, achievements, predicted exam readiness.

**Non-functional:**
- **Demo reliability beats everything.** One flaky live-generation moment costs more than any missing feature.
- Generation completes in ≤ ~90s with visible progress; quiz grading in ≤ ~10s.
- Cost is negligible at hackathon scale; no scaling work needed (tens of users).
- Team velocity: one codebase, one deploy target, minimal vendors.

**Constraints:** 24–48h, small team, Next.js/Supabase familiarity assumed, judged on demo + concept.

---

## 3. High-level architecture

```
┌────────────────────────────  Vercel  ────────────────────────────┐
│  Next.js App Router                                              │
│                                                                  │
│  UI (React + Tailwind + shadcn/ui + Framer Motion + Recharts)    │
│   ├─ /teacher      upload, lesson list, analytics                │
│   ├─ /student      dashboard, lesson viewer, quiz, tutor chat    │
│   └─ /             landing page                                  │
│                                                                  │
│  Route Handlers (the entire backend)                             │
│   ├─ POST /api/lessons              upload → storage → row       │
│   ├─ POST /api/lessons/[id]/generate  LLM pipeline (long-run)    │
│   ├─ GET  /api/lessons/[id]         poll status                  │
│   ├─ POST /api/attempts             grade quiz, update mastery,  │
│   │                                 return feedback + next step  │
│   └─ POST /api/tutor                streaming chat (stretch)     │
└───────────────┬──────────────────────────────┬───────────────────┘
                │                              │
        ┌───────▼────────┐            ┌────────▼────────┐
        │    Supabase    │            │   OpenAI API    │
        │  Auth (roles)  │            │  1 model, JSON  │
        │  Postgres      │            │  structured out │
        │  Storage (PDF) │            │  + PDF file in  │
        └────────────────┘            └─────────────────┘
```

**Data flow for the core loop:**

```
Teacher uploads PDF
  → Storage; lessons row inserted (status='processing')
  → /generate route: PDF sent directly to the LLM (no parsing layer)
      two parallel structured-output calls:
        A) {summary, key_concepts[], slides[]}
        B) {quiz{questions[]}}
  → row updated (status='ready'), client polls and flips to the lesson
Student takes quiz
  → /api/attempts: MCQs graded in code, open answers graded by LLM rubric
  → concept_mastery upserted per concept (EWMA)
  → recommendation computed (rule + one-line LLM rationale)
  → dashboards read straight from these tables
```

---

## 4. Key decisions (ADR summaries)

### D1. Backend: Next.js Route Handlers, not Supabase Edge Functions

| Dimension | Route Handlers | Supabase Edge Functions |
|-----------|----------------|-------------------------|
| Deploy surfaces | 1 (Vercel) | 2 (Vercel + Supabase) |
| Long LLM calls | `maxDuration = 300` on the route | 400s wall clock, but Deno runtime + separate logs |
| Debugging speed | Same repo, same dev server | Separate CLI, separate logs |
| Team familiarity | High | Usually lower |

**Decision:** All backend logic lives in Next.js route handlers. Supabase is used as a hosted Postgres + Auth + Storage, not as a compute platform.
**Why:** In a hackathon, every extra deploy surface is a tax paid on every iteration. Edge Functions earn their keep for webhooks and DB-adjacent triggers — none of which the MVP has.
**Trade-off accepted:** Generation compute is tied to Vercel function limits; mitigated by setting `maxDuration` and keeping generation to two parallel calls.

### D2. Auth: Supabase Auth, not Clerk

**Decision:** Supabase Auth with a `role` column (`teacher` | `student`) on a `profiles` table. Seed one teacher and 4–6 students with password logins.
**Why:** One fewer vendor, native RLS integration if needed later, and the seeded-accounts demo flow ("log in as Daniel the student") doesn't exercise signup at all — Clerk's polished signup UI buys nothing here.
**Trade-off accepted:** Clerk's prebuilt components are nicer; irrelevant when signup isn't part of the demo.

### D3. Ingestion: send the PDF directly to the model; cut PPTX/DOCX/video

**Decision:** Two ingestion paths only: **PDF upload** (file passed straight to the LLM as a file input) and **paste text**. No parsing/extraction layer, no OCR, no PPTX/DOCX/YouTube.
**Why:** Modern OpenAI models accept PDF inputs natively, which deletes an entire parsing subsystem (the historical failure-prone part of every document pipeline). Paste-text is the zero-risk fallback if the file path misbehaves on stage.
**Trade-off accepted:** Very large PDFs may exceed input limits — cap uploads at ~20 pages for the demo and say so in the UI.

### D4. No RAG / pgvector in the MVP

**Decision:** Cut pgvector, embeddings, and retrieval entirely. The AI tutor (stretch goal) gets the *whole lesson content* stuffed into its system prompt.
**Why:** RAG solves "corpus doesn't fit in context." A single lesson always fits. Building chunking/embedding/retrieval for content that fits in one prompt is pure ceremony, and it's the most common way hackathon teams lose half a day.
**Revisit when:** multiple lessons/courses need cross-material tutoring — that's the honest post-hackathon trigger for pgvector.

### D5. Generated artifacts stored as JSONB, produced via structured outputs

**Decision:** `lessons.slides`, `lessons.quiz`, `lessons.key_concepts` are JSONB columns. Every LLM call uses structured outputs (JSON schema enforced by the API), never free-text parsing. Generation is **two parallel calls** — (A) summary + concepts + slides, (B) quiz — not one giant call, not five small ones.
**Why:** Normalized `slides`/`questions` tables buy queryability the MVP never uses, at the cost of migrations and joins. Structured outputs eliminate the classic demo-killer (malformed JSON at the podium). Two calls balance output-length truncation risk against orchestration complexity, and halve wall-clock time.
**Trade-off accepted:** JSONB schema drift is possible; contained by defining the JSON schemas once in code (zod) and using them for both the API call and the UI types.

### D6. Knowledge model: one honest metric + seeded showcase data

**Decision:** The real, updating metric is **per-student, per-concept mastery (0–100)**, updated by quiz results with an EWMA: `mastery' = 0.7·mastery + 0.3·(concept score)`. "Weak topics" = mastery < 50; "strong topics" = mastery ≥ 80. The 15-metric profile (retention, reasoning, confidence, behavior…) is **not computed** — the rich profile UI is rendered from a seed script and labeled as sample data in the pitch.
**Why:** One metric that *visibly moves during the demo* ("watch Programming go from 40% to 55% after this quiz") is worth more than fifteen invented ones. Judges ask "where does this number come from?" — mastery has a real answer.
**Trade-off accepted:** The dashboard is less "wow" on real data; mitigated by seeding a full semester of realistic history for the demo class.

### D7. Adaptivity: threshold rule + LLM-written rationale, no spaced repetition

**Decision:** After grading: score ≥ 80% → **advance** to next lesson; 50–79% → **practice** (regenerate 3 questions targeting the missed concepts); < 50% → **review** (reopen the lesson at the weakest concept's slide). A single small LLM call writes the one-paragraph "why" shown to the student. No spaced-repetition scheduler, no adaptive question difficulty mid-quiz.
**Why:** This is demoable, deterministic, and explainable in one breath. Spaced repetition requires a time dimension a 48-hour demo doesn't have.
**Trade-off accepted:** "Adaptive" is coarser than the vision; the pitch frames it as the first rule of an engine, which is true.

### D8. Grading: code for MCQs, LLM rubric for open answers

**Decision:** Multiple-choice/true-false graded in application code (instant, free, deterministic). Open-ended answers graded by one LLM call with the question's rubric (generated at quiz-creation time), temperature 0, returning `{score_0_100, feedback, concept}` via structured output.
**Why:** Only spend model calls (and their variance) where code can't do the job.

### D9. Onboarding Learning Profile Assessment before the first lesson

**Decision:** Every student completes a modular baseline assessment (full ~35 min, `quick` ~12 min) before their first lesson. It measures **only what its instruments can honestly measure**: attention/processing speed (timed micro-tasks), short-term retention (a real learn-then-delayed-recall design inside one session), comprehension, numeracy (2-stage adaptive), critical thinking, ethical reasoning (LLM rubric on reasoning quality, never on position), metacognition (labeled self-report), confidence calibration (per-item confidence vs. correctness), AI literacy, and subject baselines. Results seed `cognitive_profiles` + `concept_mastery`, and the profile is injected into the lesson-generation and recommendation prompts.
**Why:** This replaces the invented 15-metric profile (see D6) with measured signals, so personalization works from day one instead of after weeks of quiz history — and it gives the demo its strongest moment ("the platform measured how Daniel learns, then changed the lesson because of it").
**Explicitly not:** a clinical/IQ/personality instrument, and no learning-styles typing. Full design, question bank, scoring pipeline, and personalization mapping: [ASSESSMENT.md](ASSESSMENT.md); item bank: [supabase/seed/assessment-baseline-v1.json](supabase/seed/assessment-baseline-v1.json).
**Trade-off accepted:** Onboarding friction before the first lesson; contained by the `quick` variant, per-school configurability, and skippability (a student who skips just starts with an empty profile, exactly as before D9).

---

## 5. Data model

Nine tables in the master prompt collapse to six that the MVP actually reads and writes:

```sql
-- One row per auth user; role discriminates the two dashboards
create table profiles (
  id          uuid primary key references auth.users on delete cascade,
  role        text not null check (role in ('teacher','student')),
  full_name   text not null,
  avatar_url  text,
  created_at  timestamptz not null default now()
);

create table subjects (
  id    uuid primary key default gen_random_uuid(),
  name  text not null unique          -- Math, Physics, Programming…
);

create table lessons (
  id                uuid primary key default gen_random_uuid(),
  subject_id        uuid not null references subjects,
  teacher_id        uuid not null references profiles,
  title             text not null,
  status            text not null default 'processing'
                      check (status in ('processing','ready','failed')),
  position          int  not null default 0,   -- ordering for "next lesson"
  source_file_path  text,                      -- Supabase Storage key
  source_text       text,                      -- pasted-text path
  summary           text,
  key_concepts      jsonb,   -- ["derivatives","chain rule",…]
  slides            jsonb,   -- [{title, bullets[], speaker_notes}]
  quiz              jsonb,   -- {questions:[{id,type,prompt,choices?,
                             --   answer,rubric?,concept,difficulty}]}
  created_at        timestamptz not null default now()
);

create table quiz_attempts (
  id           uuid primary key default gen_random_uuid(),
  lesson_id    uuid not null references lessons,
  student_id   uuid not null references profiles,
  answers      jsonb not null,  -- [{question_id,answer,correct,score,feedback}]
  score        numeric not null,          -- 0–100
  time_spent_s int,
  created_at   timestamptz not null default now()
);

create table concept_mastery (
  student_id  uuid not null references profiles,
  concept     text not null,
  subject_id  uuid references subjects,
  mastery     numeric not null default 0,  -- 0–100, EWMA-updated
  attempts    int not null default 0,
  updated_at  timestamptz not null default now(),
  primary key (student_id, concept)
);

create table recommendations (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references profiles,
  lesson_id   uuid not null references lessons,   -- lesson just completed
  action      text not null check (action in ('advance','practice','review')),
  reason      text not null,                      -- LLM-written rationale
  created_at  timestamptz not null default now()
);

-- Baseline assessment (D9) — full definitions in ASSESSMENT.md §6:
--   assessments            (item bank as versioned jsonb config)
--   assessment_sessions    (responses + per-item timing telemetry)
--   cognitive_profiles     (dimension scores, subject baselines, calibration)

-- Stretch goal only:
create table tutor_messages (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references profiles,
  lesson_id   uuid references lessons,
  role        text not null check (role in ('user','assistant')),
  content     text not null,
  created_at  timestamptz not null default now()
);
```

Dropped from the master prompt's list: `Teachers` (folded into `profiles.role`), `Courses` (subjects + lesson `position` suffice), `Quizzes` (lives inside `lessons.quiz`), `KnowledgeProfiles` (replaced by `concept_mastery`), `Analytics` (computed from attempts/mastery at read time — never store derivable aggregates in a 48h build), `Assignments` (every student sees every ready lesson in the demo).

**RLS note:** enable RLS with permissive authenticated-user policies and move on. Fine-grained per-role policies are a rabbit hole; the service-role key server-side plus role checks in route handlers is honest enough for a demo.

---

## 6. API surface

| Route | Purpose | Notes |
|-------|---------|-------|
| `POST /api/lessons` | Upload PDF/text, create `processing` row, fire generation | Returns lesson id immediately |
| `POST /api/lessons/[id]/generate` | Runs the two parallel LLM calls, writes artifacts, flips status | `export const maxDuration = 300`; idempotent so "Retry" is safe |
| `GET /api/lessons/[id]` | Status + artifacts | Client polls every 2s while `processing` |
| `POST /api/attempts` | Grade answers, update mastery, write recommendation | Returns per-question feedback + next step in one payload |
| `GET /api/assessment` | Fetch the active bank (answers stripped) + create/resume a session | Variant chosen by query param |
| `POST /api/assessment/submit` | Score closed items in code, open items via LLM rubric, compute timing + calibration metrics, write `cognitive_profiles` + mastery seeds | Same structured-output discipline as D5 |
| `POST /api/tutor` | Streaming chat over lesson content | Stretch; Vercel AI SDK `streamText` |

The upload flow is deliberately **async with polling**, not a held-open request: the row's `status` column is the source of truth, so a page refresh mid-generation loses nothing, and the progress UI ("Reading your document… building slides… writing quiz…") runs off elapsed time rather than fake streaming.

---

## 7. Demo-risk register

| Risk | Likelihood | Mitigation |
|------|-----------|------------|
| Live generation fails/slows on stage | Medium | **Pre-generate one cached lesson** before the demo; if live gen exceeds ~90s, present the cached one while it finishes. Retry button on `failed` status. |
| Malformed LLM JSON breaks the viewer | Low (with structured outputs) | JSON-schema-enforced outputs + zod parse at the boundary; `failed` status instead of a crash. |
| Analytics look empty with 2 users | High | Seed script: 1 teacher, 6 students, 4 subjects, ~8 lessons, ~40 attempts over a fake semester. Run it before every demo. |
| Open-answer grades feel arbitrary | Medium | Rubric generated with the question, temperature 0, show the rubric in the feedback UI so the score looks grounded. |
| Scope creep (tutor, flashcards, streaks) | High | Everything in §8's cut list is a hard no until the core loop is deployed and rehearsed. |

---

## 8. Explicit cut list (MVP says no)

PPTX / DOCX / video / YouTube ingestion · image & coding questions · adaptive difficulty *within* a quiz · spaced repetition · flashcards · homework generation · slide images/animations (text slides styled well beat broken image gen) · predicted exam scores · behavior/confidence/retention metrics · achievements & streaks (static UI ornaments only) · per-student lesson assignment · Clerk · pgvector/RAG · Supabase Edge Functions.

Each is a fine week-2 feature. None survives contact with a 48-hour clock.

---

## 9. Build sequence (48h)

1. **H0–4 — Skeleton:** `create-next-app`, Tailwind + shadcn/ui, Supabase project, schema migration, seed script, login with seeded accounts, deploy to Vercel *immediately* (deploy-first removes the classic hour-46 deployment fire).
2. **H4–12 — Core pipeline:** upload → Storage → generate route (both structured-output calls) → lesson viewer rendering slides + summary. This is the hardest 20% — do it while fresh.
3. **H12–18 — Quiz loop:** quiz UI, grading route, mastery EWMA, feedback + recommendation screen.
4. **H18–24 — Baseline assessment:** assessment player (module runner reused from the quiz UI), submit/scoring route, profile page with radar chart; profile injected into recommendation + generation prompts.
5. **H24–30 — Dashboards:** student dashboard (mastery bars, recommendation card, lesson list), teacher analytics (Recharts over seeded + real attempts).
6. **H30–36 — Stretch & polish:** AI tutor chat if the loop is solid; landing page; Framer Motion transitions; empty/error states.
7. **H36–48 — Hardening:** seed-data tuning, cached demo lesson, full rehearsal twice, demo script with the "watch the number move" moment.

---

## 10. What to revisit post-hackathon

- **pgvector + RAG** when tutoring spans multiple lessons/courses (D4's trigger).
- **A real job queue** (e.g. Vercel Workflow / QStash) replacing the long route + polling once generation grows past two calls.
- **Spaced repetition** once there's a time axis of real attempts to schedule against.
- **The richer knowledge metrics** — each one added only when there's an instrument that measures it (e.g. retention needs repeat quizzes over days).
- **RLS done properly** before any real student data touches the system — it's a school product; FERPA/GDPR-grade tenancy isolation becomes non-negotiable.
- **Normalizing quiz questions** out of JSONB when cross-lesson question analytics matter.

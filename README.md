# GradeAI

**"Every student learns differently. GradeAI adapts to each one."**

An AI-powered adaptive learning platform: teachers upload material and get AI-generated lessons and quizzes; students get a personalized learning path driven by a measured cognitive profile.

## Design docs

- [ARCHITECTURE.md](ARCHITECTURE.md) — system design, key decisions (D1–D9), data model, API surface, 48h build plan
- [ASSESSMENT.md](ASSESSMENT.md) — the Learning Profile Assessment: modules, scoring, personalization mapping
- [supabase/seed/assessment-baseline-v1.json](supabase/seed/assessment-baseline-v1.json) — the v1 question bank (~60 items)

> **Isolation rule for this repo:** GradeAI shares nothing with any other project. It lives in its own folder with its own git history, and it must use a **brand-new, dedicated Supabase project** — never reuse a Supabase project, database, storage bucket, or API key from another app. All keys in `.env.local` must come from the new GradeAI Supabase project only.

## Setup

1. **Supabase**: at supabase.com create a **new project named `gradeai`** (a new project = its own isolated database, auth, and storage on fresh infrastructure — pick any region close to you), then run [supabase/migrations/0001_init.sql](supabase/migrations/0001_init.sql) in its SQL editor.
2. **Env**: `cp .env.example .env.local` and fill in the URL, anon key, and service-role key **from the new `gradeai` project**, plus an OpenAI API key.
3. **Install & seed**:
   ```bash
   npm install
   npm run seed          # demo class: teacher@demo.school / gradeai-demo
   ```
4. **Run**: `npm run dev`

## Verify

```bash
npm run verify:scoring   # assessment scoring engine sanity checks (no DB needed)
npx tsc --noEmit         # typecheck
```

## Repository layout

```
app/                      Next.js App Router (UI + route handlers)
lib/schemas.ts            zod contracts for all LLM structured outputs (D5)
lib/assessment/scoring.ts deterministic assessment scoring + personalization directive
lib/supabase/             server (service-role) and browser clients
supabase/migrations/      schema
supabase/seed/            assessment question bank
scripts/seed.ts           demo-class seeder
scripts/verify-scoring.ts scoring engine sanity checks
```

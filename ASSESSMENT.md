# GradeAI Learning Profile Assessment ("Brain Profile" onboarding)

**Status:** Proposed
**Date:** 2026-07-21
**Purpose:** A one-time (retakeable) onboarding assessment every student completes before their first lesson. It produces the initial **cognitive profile** and **subject baselines** that drive personalization from day one — instead of the platform guessing, it measures.

---

## 1. Design principles (read first)

1. **Measure only what the instrument can honestly measure.** Every dimension below has a concrete mechanism inside the assessment (timed tasks, delayed recall, calibration deltas). Nothing is inferred from vibes.
2. **This is not a clinical or IQ instrument.** It is a *learning profile*: low-stakes, growth-framed, retakeable each term. No personality typing, no mental-health screening, no "learning styles" pseudoscience (VARK-style typing has no predictive validity and is deliberately excluded).
3. **Ethics reasoning is scored on reasoning quality, never on the position taken.** The rubric rewards recognizing stakeholders and trade-offs, not agreeing with any moral stance.
4. **Transparent and student-facing.** Students see their own profile, what each score means, and how it changes their learning plan. Scores are never framed punitively and are never a grade.
5. **Accessibility flags exist from day one.** An `extended_time` flag relaxes timers; timed modules are excluded from the profile (not zeroed) when the flag is set.
6. **Bias caveat, stated openly:** language-heavy items disadvantage non-native speakers; the profile records the assessment language and a future version ships translated banks.

---

## 2. Structure at a glance

Full version ≈ **32–38 min**. A `quick` variant (~12 min: modules 1, 3, 5, 8, 10) is configurable per school. Modules run one at a time with a progress bar; the memory stimulus is shown **first** and tested **near the end**, giving a true ~20-minute retention delay inside a single sitting.

| # | Module | Time | Type | Dimension(s) measured |
|---|--------|------|------|----------------------|
| 1 | Memory — Learn | 2 min | Study a fact card (no questions) | (stimulus for #10) |
| 2 | Focus Sprint | 3 min | Rapid timed micro-tasks | **Attention**, processing speed |
| 3 | Reading Lab | 5 min | Passage + questions | **Comprehension** |
| 4 | Number Sense | 6 min | 2-stage adaptive math | **Numeracy** (+ Math baseline) |
| 5 | Think It Through | 6 min | Argument & logic items | **Critical thinking** |
| 6 | Gray Areas | 5 min | 2 open-ended dilemmas | **Ethical reasoning** |
| 7 | How You Study | 3 min | Likert self-report | **Metacognition** (labeled self-report) |
| 8 | AI & the Modern World | 4 min | MCQ | **AI literacy** |
| 9 | Subject Snapshots | 5 min | MCQ (Science, Language) | **Subject baselines** |
| 10 | Memory — Recall | 2 min | Questions on module 1 | **Retention** |
| 11 | Idea Storm (optional) | 2 min | One open divergent item | **Creativity** |

**Confidence calibration** is not a module: ~10 designated items across modules 4, 5, 8, 9 attach a "How sure are you?" slider (0–100). Calibration = how well confidence tracks correctness — a genuinely measurable, genuinely impressive demo stat ("you're overconfident in Math by 23 points").

---

## 3. What each module measures, and how

### M1 + M10 — Retention (the honest version)
M1 shows a six-fact card (history of AI — doubles as content students should know). No questions. ~20 minutes of other modules later, M10 asks 4 recall questions **without re-showing the card**.
`retention = recall accuracy`, lightly penalized for M1 study time above the median (fast study + high recall > slow study + high recall). Long-horizon retention (days/weeks) comes later from spaced follow-up quizzes in normal platform use — the profile field is updated then; the onboarding number is labeled "short-term".

### M2 — Attention & processing speed
Twelve micro-items (counting, matching, odd-one-out) under a hard 3-minute timer. Client logs per-item response times. Scores:
- `processing_speed` = median correct-response time vs. cohort
- `attention` = accuracy × consistency (drop in accuracy from first half to second half of the sprint = drift penalty)

### M3 — Comprehension
One 160-word passage (about how memory works — meta, and it primes the product story) with 5 items: main idea, inference, vocabulary-in-context, detail, application.

### M4 — Numeracy (2-stage adaptive)
4 core items → score ≥3 routes to the **hard** testlet (3 items), ≤2 routes to the **support** testlet (3 items). Final score maps both branch and accuracy (hard-branch correct answers weigh 1.5×). Also seeds the **Math** subject baseline.

### M5 — Critical thinking
Six items covering: syllogistic validity, hidden-assumption spotting, correlation vs. causation, evidence-strength ranking, fallacy identification, source reliability. These map to named concepts so weak spots ("confuses correlation with causation") feed `concept_mastery` directly.

### M6 — Ethical reasoning (LLM-rubric scored)
Two short dilemmas with open text answers (3–6 sentences). Scored by one LLM call per answer, temperature 0, structured output, against a fixed rubric:
- names ≥2 affected parties (0–25)
- weighs ≥2 competing considerations (0–25)
- takes a clear position with a supporting reason (0–25)
- coherence / consistency (0–25)
The rubric and the model's short justification are shown to the student. **Position taken is never scored.**

### M7 — Metacognition (self-report, labeled as such)
Eight Likert items (1–5) on planning, self-testing, distraction management, review habits, and improvement beliefs. One reverse-coded item to catch straight-lining. Displayed in the profile as "Study habits (self-reported)" — never blended silently into measured scores.

### M8 — AI literacy
Six items: what an LLM actually does, hallucination awareness, prompting practice, spotting AI-generated media, data privacy, appropriate school use. This is the "new topics" dimension and gives teachers a class-level view of AI readiness.

### M9 — Subject snapshots
Science (4) and Language (4) MCQs seed `subject_baselines`. Math comes from M4. More subjects = more banks later; the schema doesn't change.

### M11 — Creativity (optional, LLM-scored)
One divergent-thinking item ("uses for a school ID card", 2 min). LLM scores fluency (count of distinct valid uses), flexibility (distinct categories), originality (rarity vs. cohort answers). Marked experimental in the UI.

### Calibration (cross-cutting)
For the ~10 confidence-tagged items: `calibration = 100 − mean(|confidence − correctness×100|)`. Also derive a signed bias (overconfident vs. underconfident) — this drives a real personalization rule (§5).

---

## 4. Scoring pipeline

```
Client (logs answers + per-item ms + confidence)
  → POST /api/assessment/submit
     ├─ closed items: scored in code against the bank (deterministic, free)
     ├─ open items (M6, M11): parallel LLM rubric calls, structured output, temp 0
     ├─ timing metrics: computed from the ms log (attention, speed)
     ├─ calibration: computed from confidence-tagged items
     └─ writes: assessment_sessions (raw), cognitive_profiles (scores),
                concept_mastery seeds (from per-item concept tags)
```

All dimension scores are 0–100. The profile stores a `version` and the session id it came from; a retake writes a new profile row version, so growth over terms is chartable.

---

## 5. The payoff: profile → personalization rules

This table is what makes the assessment worth 35 minutes. Each rule is implementable in the MVP's recommendation step and in the lesson-generation prompt:

| Profile signal | Platform behavior |
|---|---|
| Retention low | Shorter lessons; auto-schedule a review 2 days after each lesson; flashcard-style summaries |
| Attention low | Lessons chunked into 5–7 slide segments with an interactive check between chunks; shorter quizzes |
| Comprehension low | Generation prompt requests simpler sentence structure + glossary of key terms per slide |
| Numeracy / subject baseline high | Skip-ahead offered; quiz starts at higher difficulty |
| Critical thinking low on concept X | Practice items targeting X injected into the next two quizzes |
| Overconfident (calibration bias > +15) | Require a self-test before "advance" is offered; show calibration feedback after each quiz |
| Underconfident (bias < −15) | Feedback emphasizes correct answers achieved; easier warm-up question first |
| Metacognition self-report low | Study-plan nudges; "test yourself" prompts in the tutor |
| AI literacy low | One-time AI-basics micro-lesson before AI tutor is introduced |

Concretely, `cognitive_profiles.dimensions` is serialized into the system prompt of both the lesson generator and the recommendation call: *"This student: retention 42, attention 71, comprehension 55, overconfident +18 → shorter chunks, schedule review, simpler language, self-test before advancing."*

---

## 6. Schema additions

```sql
create table assessments (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,          -- 'baseline-v1'
  title      text not null,
  version    int  not null default 1,
  config     jsonb not null,                -- full module/item bank (seeded from JSON)
  created_at timestamptz not null default now()
);

create table assessment_sessions (
  id            uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references assessments,
  student_id    uuid not null references profiles,
  status        text not null default 'in_progress'
                  check (status in ('in_progress','completed','scored')),
  variant       text not null default 'full' check (variant in ('full','quick')),
  responses     jsonb,          -- [{item_id, answer, confidence?, ms}]
  extended_time boolean not null default false,
  started_at    timestamptz not null default now(),
  completed_at  timestamptz
);

create table cognitive_profiles (
  id                uuid primary key default gen_random_uuid(),
  student_id        uuid not null references profiles,
  session_id        uuid references assessment_sessions,
  version           int  not null default 1,          -- increments per retake
  dimensions        jsonb not null,
  -- {retention, attention, processing_speed, comprehension, numeracy,
  --  critical_thinking, ethical_reasoning, metacognition_self_report,
  --  ai_literacy, creativity?}
  subject_baselines jsonb not null,                   -- {math, science, language}
  calibration       numeric,                          -- 0–100
  calibration_bias  numeric,                          -- signed; + = overconfident
  created_at        timestamptz not null default now(),
  unique (student_id, version)
);
```

`concept_mastery` (existing table) receives seed rows from per-item `concept` tags, so the student's weak/strong topics exist before their first lesson.

---

## 7. Question bank

The full v1 bank lives in [supabase/seed/assessment-baseline-v1.json](supabase/seed/assessment-baseline-v1.json) — ~60 items with answers, concept tags, difficulty ratings, confidence flags, rubrics for open items, and the adaptive routing rule for M4. It targets roughly grades 8–12; banks are versioned by slug so grade-band variants slot in without schema changes.

---

## 8. MVP vs. later

**In the 48h MVP:** full-variant assessment flow, code-scored closed items, LLM-scored dilemmas, calibration, profile page with radar/bar chart, profile injected into recommendation + generation prompts. It is the *first* thing a demo student does, and the profile visibly shapes what happens next — that's the demo moment.

**Deliberately later:** translated banks, grade-band norms (cohort-relative scoring needs a cohort), long-horizon retention from spaced quizzes, creativity module on by default, psychometric validation (item response theory on real response data), parental consent flows and per-district data-retention policy — mandatory before any real school deployment.

---

## 9. Demo-risk notes

| Risk | Mitigation |
|---|---|
| 35 min is too long to demo live | Demo uses the `quick` variant (~4 min with pre-filled answers on stage) + one seeded student with a full completed profile |
| Judges challenge "psychological" claims | The framing in §1 is the answer: measured signals only, no clinical claims, no learning-styles pseudoscience — say this proactively |
| LLM dilemma scoring feels arbitrary | Rubric + model justification shown in the UI; temperature 0 |
| Students game self-report | It's labeled self-report, shown separately, and never gates content |

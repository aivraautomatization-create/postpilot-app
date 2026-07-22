// The "operator" layer — the shared state that lets a student's action close
// the loop into the teacher's view. In-memory, seeded from DEMO_MASTERY, so the
// whole slice works with no backend. Resets on server restart (fine for the
// demo). Production swap: persist to Supabase `quiz_attempts` + `concept_mastery`
// (ARCHITECTURE.md §5) — the function shapes here map 1:1 onto those tables.

import { DEMO_MASTERY, type Mastery } from "./demo-data";

export type LearningEvent = {
  type: "drill" | "quiz" | "review";
  concept: string;
  label: string; // human line for the teacher's activity feed
  before: number;
  after: number;
  at: number; // epoch ms
};

export type ScheduledReview = {
  concept: string;
  dueInDays: number;
  createdAt: number;
};

type StudentState = {
  mastery: Mastery[];
  events: LearningEvent[];
  reviews: ScheduledReview[];
};

// Module-level singleton. `globalThis` guard keeps a single instance across
// Next.js dev hot-reloads (each reload re-evaluates the module otherwise).
const g = globalThis as unknown as { __gradeaiStore?: Map<string, StudentState> };
const store: Map<string, StudentState> = (g.__gradeaiStore ??= new Map());

function stateFor(studentId: string): StudentState {
  let s = store.get(studentId);
  if (!s) {
    // Seed each student from the demo mastery table (deep-copied so mutations
    // never leak back into the shared constant).
    s = { mastery: DEMO_MASTERY.map((m) => ({ ...m })), events: [], reviews: [] };
    store.set(studentId, s);
  }
  return s;
}

/** EWMA mastery update — the rule from ARCHITECTURE.md §D6. */
export function nextMastery(old: number, score: number): number {
  return Math.round(0.7 * old + 0.3 * score);
}

export function getMastery(studentId: string): Mastery[] {
  return stateFor(studentId).mastery;
}

export function getEvents(studentId: string): LearningEvent[] {
  // Newest first.
  return [...stateFor(studentId).events].sort((a, b) => b.at - a.at);
}

export function getScheduledReviews(studentId: string): ScheduledReview[] {
  return stateFor(studentId).reviews;
}

/**
 * The core operator move: a completed drill updates mastery, logs an activity
 * event, and auto-queues a spaced review — the low-stakes automation both sides
 * revolve around. Returns the before/after so the UI can show the number move.
 */
export function recordDrillCompletion({
  studentId,
  concept,
  score,
  now,
}: {
  studentId: string;
  concept: string;
  score: number;
  now: number; // caller supplies the timestamp (server components can't call Date.now freely)
}): { before: number; after: number; reviewDueInDays: number } {
  const s = stateFor(studentId);
  const row = s.mastery.find((m) => m.concept.toLowerCase() === concept.toLowerCase());
  const before = row?.mastery ?? 0;
  const after = nextMastery(before, score);
  if (row) row.mastery = after;

  s.events.unshift({
    type: "drill",
    concept,
    label: `Completed ${concept} self-test — mastery ${before}→${after}`,
    before,
    after,
    at: now,
  });

  const reviewDueInDays = 2;
  // De-dupe: one pending review per concept.
  if (!s.reviews.some((r) => r.concept.toLowerCase() === concept.toLowerCase())) {
    s.reviews.push({ concept, dueInDays: reviewDueInDays, createdAt: now });
  }

  return { before, after, reviewDueInDays };
}

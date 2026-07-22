import { z } from "zod";

// Single source of truth for LLM structured outputs AND UI types (D5).
// These zod schemas are converted to JSON Schema for the OpenAI calls
// and used to parse/validate everything at the boundary.

export const Slide = z.object({
  title: z.string(),
  bullets: z.array(z.string()).min(1).max(5),
  speaker_notes: z.string(),
});

export const LessonPackage = z.object({
  summary: z.string(),
  key_concepts: z.array(z.string()).min(3).max(8),
  slides: z.array(Slide).min(5).max(12),
});

export const QuizQuestion = z.object({
  id: z.string(),
  type: z.enum(["mcq", "true_false", "open"]),
  prompt: z.string(),
  choices: z.array(z.string()).optional(),
  answer: z.union([z.number().int(), z.boolean(), z.string()]).optional(),
  rubric: z.string().optional(), // open questions only
  concept: z.string(),
  difficulty: z.number().int().min(1).max(3),
});

export const Quiz = z.object({
  questions: z.array(QuizQuestion).min(5).max(10),
});

export const OpenAnswerGrade = z.object({
  score_0_100: z.number().min(0).max(100),
  feedback: z.string(),
  concept: z.string(),
});

export const Recommendation = z.object({
  action: z.enum(["advance", "practice", "review"]),
  reason: z.string(),
});

export const StudyAction = z.object({
  text: z.string(),
  technique: z.string(),
  why: z.string(),
  timeMin: z.number(),
});

export const StudyRecommendation = z.object({
  subject: z.string(),
  concept: z.string(),
  currentScore: z.number(),
  targetScore: z.number(),
  diagnosis: z.string(),
  actions: z.array(StudyAction).min(2).max(4),
});

export const StudyPlan = z.object({
  greeting: z.string(),
  intro: z.string(),
  recommendations: z.array(StudyRecommendation),
  weeklyRhythm: z.array(z.string()),
});

export const CoachStrategy = z.object({
  category: z.enum(["reach", "instruction", "assessment", "grouping", "conversation", "watch"]),
  title: z.string(),
  detail: z.string(),
  rationale: z.string(),
});

export const TeacherCoaching = z.object({
  headline: z.string(),
  summary: z.string(),
  strengths: z.array(z.string()),
  risks: z.array(z.string()),
  strategies: z.array(CoachStrategy).min(4).max(10),
  oneOnOne: z.array(z.string()),
  earlyWarning: z.array(z.string()),
});

export type LessonPackageT = z.infer<typeof LessonPackage>;
export type QuizT = z.infer<typeof Quiz>;
export type QuizQuestionT = z.infer<typeof QuizQuestion>;

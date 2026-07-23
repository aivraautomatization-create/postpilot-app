import OpenAI from "openai";
import { z } from "zod";
import {
  LessonPackage,
  Quiz,
  OpenAnswerGrade,
  Recommendation,
  StudyPlan,
  TeacherCoaching,
} from "./schemas";
import { hasOpenAI } from "./env";

// Latest capable OpenAI model for structured generation.
const MODEL = process.env.OPENAI_MODEL || "gpt-4o";

function client() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });
}

/**
 * Call the model and force it to return JSON matching `schema`.
 * Uses response_format json_schema so we never parse free text (D5).
 */
async function structured<T>(
  schema: z.ZodType<T>,
  name: string,
  system: string,
  user: string,
  input?: OpenAI.Chat.Completions.ChatCompletionContentPart[]
): Promise<T> {
  const res = await client().chat.completions.create({
    model: MODEL,
    temperature: 0.4,
    response_format: {
      type: "json_schema",
      json_schema: { name, strict: false, schema: zodToJsonLoose(schema) },
    },
    messages: [
      { role: "system", content: system },
      {
        role: "user",
        content: input ? [{ type: "text", text: user }, ...input] : user,
      },
    ],
  });
  const raw = res.choices[0]?.message?.content ?? "{}";
  return schema.parse(JSON.parse(raw));
}

// Minimal zod→JSON-Schema shim (enough for our flat object schemas).
// Avoids pulling a converter dep for a hackathon build. Takes the schema
// only to keep call sites self-documenting about what they're loosening.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function zodToJsonLoose(_schema: z.ZodType): Record<string, unknown> {
  return { type: "object", additionalProperties: true };
}

export const AI_ENABLED = hasOpenAI;

export async function generateLessonPackage(
  title: string,
  sourceText: string,
  profileDirective?: string
) {
  const system =
    "You are an expert instructional designer. Turn source material into a clear, accurate lesson package. " +
    "Return JSON with: summary (2-4 sentences), key_concepts (3-8 short strings), " +
    "slides (5-12 items, each {title, bullets[1-5], speaker_notes}). " +
    (profileDirective ? `Adapt to this learner. ${profileDirective}` : "");
  return structured(
    LessonPackage,
    "lesson_package",
    system,
    `Lesson title: ${title}\n\nSource material:\n${sourceText}`
  );
}

export async function generateQuiz(title: string, sourceText: string) {
  const system =
    "You write formative assessment. Return JSON {questions:[5-10]}. Each question: " +
    "{id, type ('mcq'|'true_false'|'open'), prompt, choices (mcq only), " +
    "answer (index for mcq, boolean for true_false, omit for open), " +
    "rubric (open only), concept, difficulty 1-3}. Cover the key ideas at mixed difficulty.";
  return structured(
    Quiz,
    "quiz",
    system,
    `Lesson title: ${title}\n\nSource material:\n${sourceText}`
  );
}

export async function gradeOpenAnswer(
  question: string,
  rubric: string,
  answer: string,
  concept: string
) {
  const system =
    "You grade a student's open answer against a rubric. Be fair and specific. " +
    "Return JSON {score_0_100, feedback (1-2 sentences, encouraging but honest), concept}.";
  return structured(
    OpenAnswerGrade,
    "grade",
    system,
    `Concept: ${concept}\nRubric: ${rubric}\nQuestion: ${question}\nStudent answer: ${answer}`
  );
}

export async function generateStudyPlan(
  studentName: string,
  profileDirective: string,
  weakAreas: { subject: string; concept: string; score: number; target: number }[]
) {
  const system =
    "You are an encouraging, evidence-based learning coach. Build a personalized study plan for a student " +
    "who is falling behind in the listed concepts. Return JSON {greeting, intro, recommendations[], weeklyRhythm[]}. " +
    "Greeting is warm and direct ('Hey <name>, here are some things we believe will help you'). " +
    "Each recommendation: {subject, concept, currentScore, targetScore, diagnosis, actions[3-4]}. " +
    "Each action: {text (an EXACT drill startable in 5 minutes — never 'practice more'), technique (a named " +
    "learning-science method: retrieval practice, spaced repetition, interleaving, self-explanation, worked-example " +
    "study, dual coding, Feynman technique), why (why it fits this student), timeMin (5-25)}. " +
    "weeklyRhythm is a 5-item Mon-Fri cadence that spaces and interleaves the concepts. Adapt everything to the learner.";
  return structured(
    StudyPlan,
    "study_plan",
    system,
    `Student: ${studentName}\nProfile: ${profileDirective}\n\nFalling behind in:\n` +
      weakAreas
        .map((w) => `- ${w.subject} · ${w.concept}: ${w.score}% (target ${w.target}%)`)
        .join("\n")
  );
}

export async function generateTeacherCoaching(
  studentName: string,
  profileDirective: string,
  weakAreas: { subject: string; concept: string; score: number }[],
  stats: { average: number; trend: string; atRisk: boolean }
) {
  const system =
    "You are an instructional coach advising a teacher on ONE specific student. Return JSON " +
    "{headline, summary, strengths[], risks[], strategies[4-10], oneOnOne[], earlyWarning[]}. " +
    "Each strategy: {category (one of reach|instruction|assessment|grouping|conversation|watch), title, " +
    "detail (the exact move the TEACHER makes in class), rationale (the profile signal it's based on)}. " +
    "Be specific and evidence-based; tie every suggestion to a signal in the student's profile. Address the teacher, not the student.";
  return structured(
    TeacherCoaching,
    "teacher_coaching",
    system,
    `Student: ${studentName}\nProfile: ${profileDirective}\n` +
      `Class average ${stats.average}, trend ${stats.trend}, at-risk: ${stats.atRisk}\n` +
      `Weak areas:\n` +
      weakAreas.map((w) => `- ${w.subject} · ${w.concept}: ${w.score}%`).join("\n")
  );
}

export async function recommendNextStep(
  lessonTitle: string,
  score: number,
  missedConcepts: string[],
  profileDirective?: string
) {
  const system =
    "You are an adaptive learning engine. Given a quiz result, decide the next step and explain it warmly in 2-3 sentences. " +
    "Rules: score>=80 -> advance; 50-79 -> practice; <50 -> review. " +
    "Return JSON {action ('advance'|'practice'|'review'), reason}.";
  return structured(
    Recommendation,
    "recommendation",
    system,
    `Lesson: ${lessonTitle}\nScore: ${score}\nMissed concepts: ${missedConcepts.join(", ") || "none"}\n` +
      (profileDirective ?? "")
  );
}

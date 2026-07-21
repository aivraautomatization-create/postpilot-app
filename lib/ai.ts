import OpenAI from "openai";
import { z } from "zod";
import {
  LessonPackage,
  Quiz,
  OpenAnswerGrade,
  Recommendation,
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
// Avoids pulling a converter dep for a hackathon build.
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

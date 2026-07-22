import { NextResponse } from "next/server";
import type { QuizQuestion } from "@/lib/demo-data";
import { AI_ENABLED, gradeOpenAnswer, recommendNextStep } from "@/lib/ai";

export const maxDuration = 60;

type Body = {
  lessonTitle: string;
  questions: QuizQuestion[];
  answers: Record<string, number | boolean | string>;
};

// Grades a quiz attempt. MCQ/true-false in code (instant, deterministic);
// open answers via LLM rubric when a key is set, otherwise a transparent
// keyword heuristic so the demo still works. Stateless — no DB required.
export async function POST(req: Request) {
  const { lessonTitle, questions, answers } = (await req.json()) as Body;

  const graded = [];
  const missed: string[] = [];
  let earned = 0;

  for (const q of questions) {
    const a = answers[q.id];
    if (q.type === "open") {
      const text = String(a ?? "");
      let score = 0;
      let feedback = "";
      if (AI_ENABLED && text.trim()) {
        try {
          const r = await gradeOpenAnswer(
            q.prompt,
            "Reward a clear, correct, on-topic explanation.",
            text,
            q.concept
          );
          score = r.score_0_100;
          feedback = r.feedback;
        } catch {
          score = heuristicOpen(text);
          feedback = "Graded offline (AI unavailable).";
        }
      } else {
        score = heuristicOpen(text);
        feedback = text.trim()
          ? "Good effort — a real grade uses the AI rubric once a key is set."
          : "No answer given.";
      }
      earned += score / 100;
      if (score < 60) missed.push(q.concept);
      graded.push({ id: q.id, correct: score >= 60, score, feedback });
    } else {
      const correct = a === q.answer;
      earned += correct ? 1 : 0;
      if (!correct) missed.push(q.concept);
      graded.push({
        id: q.id,
        correct,
        score: correct ? 100 : 0,
        feedback: correct
          ? "Correct."
          : `Not quite — review "${q.concept}".`,
      });
    }
  }

  const score = Math.round((earned / questions.length) * 100);
  const uniqueMissed = [...new Set(missed)];

  let recommendation;
  if (AI_ENABLED) {
    try {
      recommendation = await recommendNextStep(lessonTitle, score, uniqueMissed);
    } catch {
      recommendation = ruleRec(score, uniqueMissed, lessonTitle);
    }
  } else {
    recommendation = ruleRec(score, uniqueMissed, lessonTitle);
  }

  return NextResponse.json({ score, graded, recommendation });
}

function heuristicOpen(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words === 0) return 0;
  if (words < 4) return 35;
  if (words < 10) return 65;
  return 85;
}

function ruleRec(score: number, missed: string[], lessonTitle: string) {
  if (score >= 80)
    return {
      action: "advance" as const,
      reason: `Strong work — ${score}%. You've got the core ideas, so Open Book is unlocking the next lesson.`,
    };
  if (score >= 50)
    return {
      action: "practice" as const,
      reason: `${score}% — close. Open Book will generate 3 targeted practice questions on ${
        missed.join(", ") || "the trickier parts"
      } before you move on.`,
    };
  return {
    action: "review" as const,
    reason: `${score}% on ${lessonTitle}. Open Book is reopening the lesson at ${
      missed[0] ? `"${missed[0]}"` : "the start"
    } and will re-test you in 2 days.`,
  };
}

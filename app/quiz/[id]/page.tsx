"use client";

import { use, useState } from "react";
import Link from "next/link";
import { Wordmark } from "@/components/Logo";
import { Ring } from "@/components/charts";
import { Icon, type IconName } from "@/components/Icon";
import { lessonById } from "@/lib/demo-data";

type Graded = { id: string; correct: boolean; score: number; feedback: string };
type Result = {
  score: number;
  graded: Graded[];
  recommendation: { action: "advance" | "practice" | "review"; reason: string };
};

const ACTION_META = {
  advance: { icon: "growth" as IconName, label: "Advance", color: "#4a9d6b", next: "/student" },
  practice: { icon: "target" as IconName, label: "Practice", color: "#7c83e8", next: "/student" },
  review: { icon: "repeat" as IconName, label: "Review", color: "#d9646b", next: "/student" },
};

export default function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const lesson = lessonById(id);
  const [answers, setAnswers] = useState<Record<string, number | boolean | string>>({});
  const [i, setI] = useState(0);
  const [state, setState] = useState<"quiz" | "grading" | "done">("quiz");
  const [result, setResult] = useState<Result | null>(null);

  if (!lesson) {
    return (
      <div className="min-h-screen grid place-items-center">
        <Link href="/student" className="btn btn-primary">Back to dashboard</Link>
      </div>
    );
  }

  const q = lesson.quiz[i];
  const last = i === lesson.quiz.length - 1;
  const answered = answers[q.id] !== undefined && answers[q.id] !== "";

  async function submit() {
    setState("grading");
    try {
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonTitle: lesson!.title, questions: lesson!.quiz, answers }),
      });
      setResult(await res.json());
    } catch {
      setResult({
        score: 0,
        graded: [],
        recommendation: { action: "review", reason: "Grading failed — try again." },
      });
    }
    setState("done");
  }

  if (state === "done" && result) {
    const meta = ACTION_META[result.recommendation.action];
    return (
      <div className="grain mesh min-h-screen">
        <header className="glass border-b border-line">
          <div className="max-w-3xl mx-auto px-5 py-3 flex items-center justify-between">
            <Link href="/student"><Wordmark size={22} /></Link>
            <span className="text-sm text-ink-soft">{lesson.title} · results</span>
          </div>
        </header>
        <main className="max-w-3xl mx-auto px-5 py-10">
          <div className="card p-8 text-center rise">
            <Ring value={result.score} size={150} label="Score" color={meta.color} />
            <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight">
              {result.score >= 80 ? "Excellent work." : result.score >= 50 ? "Solid — nearly there." : "This one needs another pass."}
            </h1>
          </div>

          {/* Recommendation */}
          <div className="card mt-5 p-6 border-l-4 rise" style={{ borderLeftColor: meta.color, animationDelay: "120ms" }}>
            <div className="flex items-start gap-4">
              <div style={{ color: meta.color }}><Icon name={meta.icon} size={30} weight="duotone" /></div>
              <div>
                <div className="font-display text-lg font-semibold" style={{ color: meta.color }}>
                  Next step: {meta.label}
                </div>
                <p className="mt-1 text-sm text-ink-soft leading-relaxed">{result.recommendation.reason}</p>
              </div>
            </div>
          </div>

          {/* Per-question feedback */}
          <div className="card mt-5 p-6 rise" style={{ animationDelay: "200ms" }}>
            <h2 className="font-display text-xl font-semibold">Question by question</h2>
            <div className="mt-4 divide-y divide-line">
              {lesson.quiz.map((qq, qi) => {
                const g = result.graded.find((x) => x.id === qq.id);
                return (
                  <div key={qq.id} className="py-4 flex items-start gap-3">
                    <span className={`mt-0.5 w-6 h-6 rounded-full grid place-items-center text-xs font-bold text-white shrink-0 ${g?.correct ? "bg-mint" : "bg-rose"}`}>
                      {g?.correct ? "✓" : "✗"}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold">{qi + 1}. {qq.prompt}</div>
                      <div className="text-sm text-ink-soft mt-1">{g?.feedback}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 flex justify-center gap-3">
            <Link href={meta.next} className="btn btn-primary">Continue →</Link>
            <Link href={`/lesson/${lesson.id}`} className="btn btn-ghost">Reopen lesson</Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="grain mesh min-h-screen flex flex-col">
      <header className="glass sticky top-0 z-40 border-b border-line">
        <div className="max-w-3xl mx-auto px-5 py-3 flex items-center justify-between">
          <Link href="/student"><Wordmark size={22} /></Link>
          <span className="text-sm text-ink-soft">{lesson.title} · quiz</span>
          <span className="text-xs text-ink-faint tabular">{i + 1}/{lesson.quiz.length}</span>
        </div>
        <div className="h-1 bg-line">
          <div className="h-full bg-gradient-to-r from-indigo to-violet transition-all duration-500" style={{ width: `${((i + 1) / lesson.quiz.length) * 100}%` }} />
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-5 py-10">
        {state === "grading" ? (
          <div className="card p-12 text-center">
            <span className="inline-block w-8 h-8 rounded-full border-[3px] border-indigo border-t-transparent animate-spin" />
            <p className="mt-4 font-display text-xl font-semibold">Grading your answers…</p>
            <p className="text-sm text-ink-faint mt-1">Choice questions are checked instantly; open answers go through the AI rubric.</p>
          </div>
        ) : (
          <div className="card p-8 rise" key={q.id}>
            <div className="flex items-center gap-2">
              <span className="chip">{q.concept}</span>
              <span className="chip">{"●".repeat(q.difficulty)}{"○".repeat(3 - q.difficulty)} difficulty</span>
            </div>
            <h1 className="mt-4 font-display text-2xl sm:text-3xl font-semibold tracking-tight leading-snug">
              {q.prompt}
            </h1>

            <div className="mt-6 space-y-3">
              {q.type === "mcq" &&
                q.choices!.map((c, ci) => (
                  <button
                    key={ci}
                    onClick={() => setAnswers((p) => ({ ...p, [q.id]: ci }))}
                    className={`w-full text-left px-5 py-4 rounded-xl border text-[0.95rem] transition ${
                      answers[q.id] === ci
                        ? "border-indigo bg-indigo/5 font-semibold"
                        : "border-line hover:border-ink-faint"
                    }`}
                  >
                    <span className="inline-block w-6 font-mono text-xs text-ink-faint">{String.fromCharCode(65 + ci)}</span>
                    {c}
                  </button>
                ))}

              {q.type === "true_false" &&
                [true, false].map((v) => (
                  <button
                    key={String(v)}
                    onClick={() => setAnswers((p) => ({ ...p, [q.id]: v }))}
                    className={`w-full text-left px-5 py-4 rounded-xl border transition ${
                      answers[q.id] === v ? "border-indigo bg-indigo/5 font-semibold" : "border-line hover:border-ink-faint"
                    }`}
                  >
                    {v ? "✓ True" : "✗ False"}
                  </button>
                ))}

              {q.type === "open" && (
                <textarea
                  value={(answers[q.id] as string) ?? ""}
                  onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                  rows={5}
                  placeholder="Write your answer in your own words…"
                  className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-indigo transition resize-none"
                />
              )}
            </div>

            <div className="mt-8 flex items-center justify-between">
              <button
                onClick={() => setI((v) => Math.max(0, v - 1))}
                disabled={i === 0}
                className="btn btn-ghost text-sm disabled:opacity-40"
              >
                ← Back
              </button>
              {last ? (
                <button onClick={submit} disabled={!answered} className="btn btn-primary text-sm disabled:opacity-40">
                  Submit quiz ✓
                </button>
              ) : (
                <button onClick={() => setI((v) => v + 1)} disabled={!answered} className="btn btn-primary text-sm disabled:opacity-40">
                  Next →
                </button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

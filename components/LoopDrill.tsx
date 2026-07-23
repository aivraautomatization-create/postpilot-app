"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { LOOP_DRILL, type LoopItem } from "@/lib/drills";
import { Icon } from "@/components/Icon";

type Phase = "intro" | "playing" | "done";

export function LoopDrill({
  studentId,
  onClose,
  onComplete,
}: {
  studentId: string;
  onClose: () => void;
  onComplete?: (r: { before: number; after: number; reviewDueInDays: number }) => void;
}) {
  const items = LOOP_DRILL.items;
  const [phase, setPhase] = useState<Phase>("intro");
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<"stops" | "infinite" | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [result, setResult] = useState<{ before: number; after: number; reviewDueInDays: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const item: LoopItem | undefined = items[idx];
  const revealed = picked !== null;
  const isCorrect = revealed && picked === item?.answer;

  function commit(choice: "stops" | "infinite") {
    if (revealed) return; // one commit per loop — no changing after reveal
    setPicked(choice);
    if (choice === items[idx].answer) setCorrectCount((c) => c + 1);
  }

  async function next() {
    if (idx + 1 < items.length) {
      setIdx(idx + 1);
      setPicked(null);
      return;
    }
    // Finished — score and record to the shared store.
    const score = Math.round((correctCount / items.length) * 100);
    setSubmitting(true);
    try {
      const res = await fetch("/api/actions/drill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, concept: LOOP_DRILL.concept, score }),
      });
      const data = await res.json();
      setResult(data);
      onComplete?.(data);
    } catch {
      setResult({ before: 40, after: 40, reviewDueInDays: 2 });
    } finally {
      setSubmitting(false);
      setPhase("done");
    }
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true" aria-label="Loops self-test">
      <div className="absolute inset-0 bg-ink/45 backdrop-blur-sm fade-in" onClick={onClose} />

      <div className="relative z-10 w-full sm:max-w-lg max-h-screen sm:max-h-[88vh] flex flex-col bg-paper sm:rounded-3xl shadow-lift pop-in overflow-hidden">
        {/* Header */}
        <div className="glass border-b border-line px-6 py-4 flex items-center justify-between shrink-0">
          <div className="min-w-0">
            <div className="eyebrow">Loops · self-test</div>
            <div className="font-display font-semibold">
              {phase === "playing" ? `Loop ${idx + 1} of ${items.length}` : "Predict, then check"}
            </div>
          </div>
          <button onClick={onClose} aria-label="Close" className="w-9 h-9 rounded-full grid place-items-center text-ink-soft hover:bg-line hover:text-ink transition shrink-0">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        {/* Progress bar */}
        {phase === "playing" && (
          <div className="h-1 bg-line shrink-0">
            <div className="h-full bg-indigo transition-all" style={{ width: `${((idx + (revealed ? 1 : 0)) / items.length) * 100}%` }} />
          </div>
        )}

        <div className="overflow-y-auto px-6 py-6">
          {phase === "intro" && (
            <div className="text-center">
              <div className="mx-auto w-14 h-14 rounded-2xl grid place-items-center bg-primary/10 text-primary"><Icon name="repeat" size={28} weight="duotone" /></div>
              <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight">Does each loop stop, or run forever?</h2>
              <p className="mt-2 text-ink-soft leading-relaxed">
                Six loops. For each one, <span className="font-semibold text-ink">commit your answer before you see the result</span> — that&apos;s
                what makes it stick. No changing your mind after the reveal.
              </p>
              <button onClick={() => setPhase("playing")} className="btn btn-primary mt-6">Start · ~3 min</button>
            </div>
          )}

          {phase === "playing" && item && (
            <div>
              <pre className="rounded-xl bg-ink text-paper p-4 text-sm font-mono leading-relaxed overflow-x-auto whitespace-pre">{item.code}</pre>

              <div className="mt-4 grid grid-cols-2 gap-3">
                {(["stops", "infinite"] as const).map((choice) => {
                  const chosen = picked === choice;
                  const isAnswer = item.answer === choice;
                  let cls = "border-line hover:border-indigo";
                  if (revealed) {
                    if (isAnswer) cls = "border-mint bg-mint/10 text-mint";
                    else if (chosen) cls = "border-rose bg-rose/10 text-rose";
                    else cls = "border-line opacity-60";
                  }
                  return (
                    <button
                      key={choice}
                      onClick={() => commit(choice)}
                      disabled={revealed}
                      className={`rounded-xl border-2 py-4 font-semibold capitalize transition ${cls}`}
                    >
                      {choice === "stops" ? "Stops" : "Runs forever"}
                    </button>
                  );
                })}
              </div>

              {revealed && (
                <div className="mt-4 rounded-xl border border-line p-4 fade-in">
                  <div className={`text-sm font-semibold ${isCorrect ? "text-mint" : "text-rose"}`}>
                    {isCorrect ? "✓ Correct" : "✗ Not quite"}
                    {item.answer === "stops" && item.runs != null && <span className="text-ink-soft font-normal"> — runs {item.runs} times</span>}
                  </div>
                  <p className="text-sm text-ink-soft mt-1 leading-relaxed">{item.explain}</p>
                  <button onClick={next} disabled={submitting} className="btn btn-primary text-sm mt-4 w-full disabled:opacity-50">
                    {submitting ? "Saving…" : idx + 1 < items.length ? "Next loop →" : "Finish"}
                  </button>
                </div>
              )}
            </div>
          )}

          {phase === "done" && result && (
            <div className="text-center">
              <div className="mx-auto w-14 h-14 rounded-2xl grid place-items-center bg-primary/10 text-primary"><Icon name={correctCount >= 5 ? "trophy" : "bolt"} size={28} weight="duotone" /></div>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight">
                {correctCount}/{items.length} right
              </h2>

              <div className="mt-5 rounded-2xl border border-line p-5 mesh">
                <div className="text-xs text-ink-faint uppercase tracking-wider">Loops mastery</div>
                <div className="mt-1 flex items-center justify-center gap-3 font-display text-3xl font-semibold tabular">
                  <span className="text-rose">{result.before}%</span>
                  <span className="text-ink-faint text-xl">→</span>
                  <span className="text-mint">{result.after}%</span>
                </div>
                <p className="text-sm text-ink-soft mt-3">
                  Open Book logged this and <span className="font-semibold text-ink">queued a review in {result.reviewDueInDays} days</span> so
                  it sticks. Your teacher sees the update automatically.
                </p>
              </div>

              <button onClick={onClose} className="btn btn-primary mt-6 w-full">Done</button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

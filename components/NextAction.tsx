"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoopDrill } from "@/components/LoopDrill";
import { Icon } from "@/components/Icon";

// The single engine-chosen "do this next" — the student's whole home reduces to
// one action instead of a menu. On completion it refreshes the server component
// so the Knowledge map (read from the shared store) updates live.
export function NextAction({
  studentId,
  loopsMastery,
  reviewQueued,
}: {
  studentId: string;
  loopsMastery: number;
  reviewQueued: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [justDone, setJustDone] = useState<{ before: number; after: number; reviewDueInDays: number } | null>(null);
  const router = useRouter();

  const done = reviewQueued || justDone !== null;

  return (
    <div className="card mt-8 p-6 border-l-4 border-l-indigo rise" style={{ animationDelay: "80ms" }}>
      <div className="flex flex-wrap items-start gap-4">
        <span className={`w-12 h-12 rounded-2xl grid place-items-center shrink-0 ${done ? "bg-success/10 text-success" : "bg-primary/10 text-primary"}`}>
          <Icon name={done ? "quiz" : "target"} size={24} weight="duotone" />
        </span>
        <div className="flex-1 min-w-[240px]">
          <div className="flex items-center gap-2">
            <span className="chip bg-indigo/10 text-indigo border-indigo/20 uppercase">Your next action</span>
            <span className="font-display text-lg font-semibold">Loops self-test</span>
          </div>
          {done ? (
            <p className="mt-2 text-sm text-ink-soft leading-relaxed max-w-2xl">
              Done — Loops mastery is now <span className="font-semibold text-mint">{justDone?.after ?? loopsMastery}%</span>. Open Book
              queued a review in <span className="font-semibold text-ink">2 days</span> so it sticks, and your teacher already sees the update.
            </p>
          ) : (
            <p className="mt-2 text-sm text-ink-soft leading-relaxed max-w-2xl">
              Loop termination is your weakest concept ({loopsMastery}%), and your profile shows fast-fading retention — so instead of a new
              lesson, Open Book picked one short, high-impact rep. Commit an answer before each reveal.
            </p>
          )}
        </div>
        {done ? (
          <button onClick={() => setOpen(true)} className="btn btn-ghost text-sm">Redo</button>
        ) : (
          <button onClick={() => setOpen(true)} className="btn btn-primary text-sm">Start · ~3 min</button>
        )}
      </div>

      {open && (
        <LoopDrill
          studentId={studentId}
          onClose={() => {
            setOpen(false);
            router.refresh(); // re-render the server page so the Knowledge map reflects the store
          }}
          onComplete={(r) => setJustDone(r)}
        />
      )}
    </div>
  );
}

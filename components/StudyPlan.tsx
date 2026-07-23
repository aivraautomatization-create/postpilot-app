"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { StudyPlan } from "@/lib/study-plan";
import { Icon, type IconName } from "@/components/Icon";

const SUBJECT_COLORS: Record<string, string> = {
  Math: "#4169e1",
  Physics: "#22b6c9",
  Biology: "#35b28f",
  Programming: "#7c83e8",
  Language: "#9b84e6",
};

const TECHNIQUE_ICON: Record<string, IconName> = {
  "retrieval practice": "repeat",
  "spaced repetition": "clock",
  interleaving: "path",
  "self-explanation": "tutor",
  "self-testing": "quiz",
  "worked-example study": "file",
  "dual coding": "spark",
  "feynman technique": "tutor",
  elaboration: "path",
};

function iconFor(technique: string): IconName {
  const key = technique.toLowerCase();
  for (const t in TECHNIQUE_ICON) if (key.includes(t)) return TECHNIQUE_ICON[t];
  return "target";
}

export function StudyPlanSection({ plan }: { plan: StudyPlan }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!plan.recommendations.length) return null;

  return (
    <>
      {/* Trigger — compact call-out on the dashboard */}
      <section className="mt-6">
        <button
          onClick={() => setOpen(true)}
          className="card mesh w-full text-left p-6 hover:shadow-lift transition-shadow group rise flex flex-wrap items-center gap-4"
        >
          <div className="w-12 h-12 rounded-2xl grid place-items-center bg-primary/10 text-primary shrink-0 pulse-ring">
            <Icon name="brain" size={24} weight="duotone" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="eyebrow">Your study plan</span>
              <span className="chip border-indigo/20 bg-indigo/5 text-indigo text-[0.66rem] py-0.5">
                {plan.recommendations.length} recommendations
              </span>
            </div>
            <h2 className="mt-1.5 font-display text-xl sm:text-2xl font-semibold tracking-tight">
              Hey Daniel — we found some things that&apos;ll help you.
            </h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {plan.recommendations.map((r) => (
                <span
                  key={r.concept}
                  className="chip text-[0.66rem] py-0.5"
                  style={{
                    color: SUBJECT_COLORS[r.subject] ?? "#4636f5",
                    borderColor: `${SUBJECT_COLORS[r.subject] ?? "#4636f5"}33`,
                  }}
                >
                  {r.concept}
                </span>
              ))}
            </div>
          </div>
          <span className="btn btn-primary text-sm shrink-0 pointer-events-none">
            View recommendations →
          </span>
        </button>
      </section>

      {open && <StudyPlanModal plan={plan} onClose={() => setOpen(false)} />}
    </>
  );
}

function StudyPlanModal({ plan, onClose }: { plan: StudyPlan; onClose: () => void }) {
  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Your personalized study plan"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-ink/45 backdrop-blur-sm fade-in" onClick={onClose} />

      {/* Panel */}
      <div className="relative z-10 w-full sm:max-w-3xl max-h-screen sm:max-h-[88vh] flex flex-col bg-paper sm:rounded-3xl shadow-lift pop-in overflow-hidden">
        {/* Sticky header */}
        <div className="glass border-b border-line px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-primary"><Icon name="brain" size={22} weight="duotone" /></span>
            <div className="min-w-0">
              <div className="eyebrow">Your study plan</div>
              <div className="font-display font-semibold truncate">Personalized to your Brain Profile</div>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full grid place-items-center text-ink-soft hover:bg-line hover:text-ink transition shrink-0"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto px-6 py-6">
          <PlanBody plan={plan} />
        </div>
      </div>
    </div>,
    document.body
  );
}

function PlanBody({ plan }: { plan: StudyPlan }) {
  return (
    <>
      {/* Greeting */}
      <div className="mesh rounded-2xl border border-line p-5 sm:p-6">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">{plan.greeting}</h2>
        <p className="mt-2 text-ink-soft leading-relaxed">{plan.intro}</p>
      </div>

      {/* Recommendation cards */}
      <div className="mt-4 grid gap-4">
        {plan.recommendations.map((r) => {
          const color = SUBJECT_COLORS[r.subject] ?? "#4636f5";
          return (
            <div key={r.concept} className="rounded-2xl border border-line p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: color }} />
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-semibold truncate">{r.concept}</h3>
                    <div className="text-xs text-ink-faint">{r.subject}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-semibold tabular text-rose">{r.currentScore}%</span>
                  <span className="text-ink-faint">→</span>
                  <span className="font-semibold tabular text-mint">{r.targetScore}%</span>
                  <span className="text-ink-faint text-xs">target</span>
                </div>
              </div>

              <div className="mt-3 h-2 rounded-full bg-line overflow-hidden relative">
                <div className="h-full rounded-full" style={{ width: `${r.currentScore}%`, background: color }} />
                <div className="absolute top-0 h-full border-r-2 border-dashed border-mint" style={{ left: `${r.targetScore}%` }} />
              </div>

              <p className="mt-4 text-sm text-ink-soft leading-relaxed">{r.diagnosis}</p>

              <div className="mt-4 space-y-3">
                {r.actions.map((a, ai) => (
                  <div key={ai} className="flex items-start gap-3 rounded-xl border border-line p-4 hover:border-ink-faint/40 transition-colors">
                    <div className="shrink-0 mt-0.5 text-primary"><Icon name={iconFor(a.technique)} size={20} weight="duotone" /></div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-relaxed">{a.text}</p>
                      <p className="text-xs text-ink-soft mt-1.5 leading-relaxed">
                        <span className="text-indigo font-semibold">{a.why}</span>
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="chip text-[0.66rem] py-1">{a.technique}</span>
                        <span className="text-[0.66rem] text-ink-faint tabular">~{a.timeMin} min</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Weekly rhythm */}
      {plan.weeklyRhythm.length > 0 && (
        <div className="mt-4 rounded-2xl border border-line p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <span className="text-primary"><Icon name="clock" size={22} weight="duotone" /></span>
            <h3 className="font-display text-xl font-semibold">Your week, spaced out</h3>
          </div>
          <p className="text-sm text-ink-soft mt-1">
            Short sessions that revisit each idea before you forget it — built for how you learn.
          </p>
          <div className="mt-4 grid sm:grid-cols-5 gap-3">
            {plan.weeklyRhythm.map((day, di) => {
              const [head, ...rest] = day.split(":");
              return (
                <div key={di} className="rounded-xl border border-line p-4 bg-paper">
                  <div className="text-xs font-bold text-indigo uppercase tracking-wider">{head}</div>
                  <p className="text-xs text-ink-soft mt-1.5 leading-relaxed">{rest.join(":").trim()}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}

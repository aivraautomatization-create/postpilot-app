import type { StudyPlan } from "@/lib/study-plan";

const SUBJECT_COLORS: Record<string, string> = {
  Math: "#4636f5",
  Physics: "#2b8fff",
  Biology: "#12b981",
  Programming: "#f5a623",
  Language: "#8b3ff0",
};

const TECHNIQUE_ICON: Record<string, string> = {
  "retrieval practice": "🔁",
  "spaced repetition": "📆",
  interleaving: "🔀",
  "self-explanation": "💭",
  "self-testing": "✍️",
  "worked-example study": "🧩",
  "dual coding": "🎨",
  "feynman technique": "🗣️",
  elaboration: "🔗",
};

function iconFor(technique: string) {
  const key = technique.toLowerCase();
  for (const t in TECHNIQUE_ICON) if (key.includes(t)) return TECHNIQUE_ICON[t];
  return "📌";
}

export function StudyPlanSection({ plan }: { plan: StudyPlan }) {
  if (!plan.recommendations.length) return null;

  return (
    <section className="mt-6">
      {/* Header banner */}
      <div className="card overflow-hidden mesh rise">
        <div className="p-6 sm:p-7">
          <div className="flex items-center gap-2">
            <span className="eyebrow">Your study plan</span>
            <span className="chip border-indigo/20 bg-indigo/5 text-indigo">Personalized to your Brain Profile</span>
          </div>
          <h2 className="mt-3 font-display text-2xl sm:text-3xl font-semibold tracking-tight">
            {plan.greeting}
          </h2>
          <p className="mt-2 text-ink-soft max-w-2xl leading-relaxed">{plan.intro}</p>
        </div>
      </div>

      {/* Recommendation cards */}
      <div className="mt-4 grid gap-4">
        {plan.recommendations.map((r, ri) => {
          const color = SUBJECT_COLORS[r.subject] ?? "#4636f5";
          return (
            <div
              key={r.concept}
              className="card p-6 rise"
              style={{ animationDelay: `${80 + ri * 70}ms` }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: color }} />
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-semibold truncate">{r.concept}</h3>
                    <div className="text-xs text-ink-faint">{r.subject}</div>
                  </div>
                </div>
                {/* score → target */}
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-semibold tabular text-rose">{r.currentScore}%</span>
                  <span className="text-ink-faint">→</span>
                  <span className="font-semibold tabular text-mint">{r.targetScore}%</span>
                  <span className="text-ink-faint text-xs">target</span>
                </div>
              </div>

              {/* progress track */}
              <div className="mt-3 h-2 rounded-full bg-line overflow-hidden relative">
                <div className="h-full rounded-full" style={{ width: `${r.currentScore}%`, background: color }} />
                <div
                  className="absolute top-0 h-full border-r-2 border-dashed border-mint"
                  style={{ left: `${r.targetScore}%` }}
                />
              </div>

              <p className="mt-4 text-sm text-ink-soft leading-relaxed">{r.diagnosis}</p>

              {/* actions */}
              <div className="mt-4 space-y-3">
                {r.actions.map((a, ai) => (
                  <div key={ai} className="flex items-start gap-3 rounded-xl border border-line p-4 hover:border-ink-faint/40 transition-colors">
                    <div className="text-xl shrink-0 mt-0.5">{iconFor(a.technique)}</div>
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
        <div className="card mt-4 p-6 rise" style={{ animationDelay: "320ms" }}>
          <div className="flex items-center gap-2">
            <span className="text-xl">📆</span>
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
    </section>
  );
}

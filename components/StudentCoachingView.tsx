import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { RadarChart, BarRow, Ring } from "@/components/charts";
import { Icon } from "@/components/Icon";
import { Avatar } from "@/components/Avatar";
import { CATEGORY_META, type StudentCoaching, type CoachCategory } from "@/lib/teacher-coaching";
import type { CognitiveProfile, Mastery } from "@/lib/demo-data";
import type { LearningEvent, ScheduledReview } from "@/lib/store";

const CATEGORY_ORDER: CoachCategory[] = [
  "reach",
  "instruction",
  "assessment",
  "grouping",
  "conversation",
  "watch",
];

const DIM_LABELS: Record<string, string> = {
  retention: "Retention",
  attention: "Attention",
  processing_speed: "Speed",
  comprehension: "Compreh.",
  numeracy: "Numeracy",
  critical_thinking: "Critical",
  ethical_reasoning: "Ethics",
  ai_literacy: "AI lit.",
};

export function StudentCoachingView({
  student,
  coaching,
  profile,
  mastery,
  events = [],
  reviews = [],
}: {
  student: { name: string; avatar: string; grade: string; avg: number; trend: "up" | "down"; risk: boolean };
  coaching: StudentCoaching;
  profile?: CognitiveProfile;
  mastery?: Mastery[];
  events?: LearningEvent[];
  reviews?: ScheduledReview[];
}) {
  const radar = profile
    ? Object.entries(profile.dimensions)
        .filter(([k]) => DIM_LABELS[k])
        .map(([k, v]) => ({ label: DIM_LABELS[k], value: v }))
    : [];
  const weak = (mastery ?? []).filter((m) => m.mastery < 60).sort((a, b) => a.mastery - b.mastery);
  const loopsMastery = (mastery ?? []).find((m) => m.concept === "Loops")?.mastery;
  const loopsReviewQueued = reviews.some((r) => r.concept === "Loops");

  return (
    <AppShell
      role="teacher"
      active="Students"
      user={{ name: "Ms. Carter", avatar: "👩🏽‍🏫", sub: "Northgate High" }}
    >
      <Link href="/teacher#roster" className="text-sm text-ink-soft hover:text-ink transition">
        ← All students
      </Link>

      {/* Header */}
      <div className="card mt-4 p-6 rise flex flex-wrap items-center gap-5">
        <Avatar name={student.name} size={64} />
        <div className="flex-1 min-w-0">
          <h1 className="font-display text-3xl font-semibold tracking-tight">{student.name}</h1>
          <div className="text-sm text-ink-faint">{student.grade} · Class 10-B</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-center">
            <div className="font-display text-2xl font-semibold tabular">{student.avg}%</div>
            <div className="text-[10px] uppercase tracking-wider text-ink-faint">Average</div>
          </div>
          <div className="text-center">
            <div className={`text-sm font-semibold ${student.trend === "up" ? "text-mint" : "text-rose"}`}>
              {student.trend === "up" ? "▲ rising" : "▼ falling"}
            </div>
            {student.risk ? (
              <span className="chip border-rose/30 text-rose bg-rose/5 mt-1">at risk</span>
            ) : (
              <span className="chip border-mint/30 text-mint bg-mint/5 mt-1">on track</span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid lg:grid-cols-[0.85fr_1.15fr] gap-5 items-start">
        {/* Left: the profile the coaching is built on */}
        <div className="space-y-5">
          {profile ? (
            <div className="card p-6 rise">
              <div className="eyebrow">Brain Profile</div>
              <div className="grid place-items-center mt-2">
                <RadarChart data={radar} size={280} />
              </div>
              <div className="grid grid-cols-2 gap-3 mt-2">
                <div className="rounded-xl border border-line p-3 text-center">
                  <div className="text-[10px] text-ink-faint uppercase tracking-wider">Calibration</div>
                  <div className="font-display text-xl font-semibold tabular">{profile.calibration}</div>
                </div>
                <div className="rounded-xl border border-amber/30 bg-amber/5 p-3 text-center">
                  <div className="text-[10px] text-amber uppercase tracking-wider">Bias</div>
                  <div className="font-display text-xl font-semibold text-amber tabular">
                    +{profile.calibrationBias}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card p-6 rise text-center">
              <Ring value={student.avg} size={120} label="Average" />
              <p className="text-sm text-ink-soft mt-4">
                No Brain Profile yet. Ask {student.name.split(" ")[0]} to complete the assessment to unlock
                cognitive-level coaching.
              </p>
              <Link href="/assessment" className="btn btn-ghost text-sm mt-4">Assign assessment</Link>
            </div>
          )}

          {weak.length > 0 && (
            <div className="card p-6 rise" style={{ animationDelay: "80ms" }}>
              <h2 className="font-display text-lg font-semibold">Where he&apos;s behind</h2>
              <div className="mt-3 space-y-3">
                {weak.map((m) => (
                  <BarRow key={m.concept} label={m.concept} value={m.mastery} color={m.mastery < 50 ? "#f2506e" : "#f5a623"} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: the coaching playbook */}
        <div className="space-y-5">
          {/* Hero read */}
          <div className="card mesh p-6 rise">
            <div className="flex items-center gap-2">
              <span className="eyebrow">Coaching playbook</span>
              {coaching.hasFullProfile ? (
                <span className="chip border-indigo/20 bg-indigo/5 text-indigo text-[0.66rem] py-0.5">Profile-driven</span>
              ) : (
                <span className="chip text-[0.66rem] py-0.5">From class data</span>
              )}
            </div>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight leading-snug">
              {coaching.headline}
            </h2>
            <p className="mt-2 text-ink-soft leading-relaxed">{coaching.summary}</p>

            <div className="mt-5 grid sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-mint/20 bg-mint/5 p-4">
                <div className="text-xs font-semibold text-mint uppercase tracking-wider mb-1.5">Strengths to use</div>
                {coaching.strengths.map((s) => (
                  <div key={s} className="text-sm text-ink-soft">· {s}</div>
                ))}
              </div>
              <div className="rounded-xl border border-rose/20 bg-rose/5 p-4">
                <div className="text-xs font-semibold text-rose uppercase tracking-wider mb-1.5">Risks to manage</div>
                {coaching.risks.map((r) => (
                  <div key={r} className="text-sm text-ink-soft">· {r}</div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent activity — the student's action shows up here automatically */}
          {events.length > 0 && (
            <div className="card p-6 rise border-l-4 border-l-mint">
              <h3 className="font-display text-lg font-semibold flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg grid place-items-center bg-mint/10 text-mint"><Icon name="bolt" size={17} weight="duotone" /></span>
                Recent activity
                <span className="chip border-mint/30 text-mint bg-mint/5 text-[0.6rem] py-0.5">live</span>
              </h3>
              <div className="mt-3 space-y-2">
                {events.slice(0, 4).map((e, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm">
                    <span className="text-mint mt-0.5">↑</span>
                    <span className="text-ink-soft">
                      {e.label} <span className="text-ink-faint">· {timeAgo(e.at)}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Strategies grouped by category */}
          {CATEGORY_ORDER.map((cat) => {
            const group = coaching.strategies.filter((s) => s.category === cat);
            if (!group.length) return null;
            const meta = CATEGORY_META[cat];
            return (
              <div key={cat} className="card p-6 rise">
                <h3 className="font-display text-lg font-semibold flex items-center gap-2">
                  <span
                    className="w-8 h-8 rounded-lg grid place-items-center"
                    style={{ background: `${meta.color}1f`, color: meta.color }}
                  >
                    <Icon name={meta.icon} size={17} weight="duotone" />
                  </span>
                  {meta.label}
                </h3>
                <div className="mt-4 space-y-3">
                  {group.map((s) => {
                    const autoDone = loopsReviewQueued && s.detail.toLowerCase().includes("spaced");
                    return (
                      <div key={s.title} className={`rounded-xl border p-4 ${autoDone ? "border-mint/30 bg-mint/5" : "border-line"}`}>
                        <div className="font-semibold text-sm flex items-center gap-2">
                          {s.title}
                          {autoDone && (
                            <span className="chip border-mint/30 text-mint bg-mint/10 text-[0.6rem] py-0.5">
                              ✓ Auto-scheduled · Loops, in 2 days
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-ink-soft mt-1 leading-relaxed">{s.detail}</p>
                        <p className="text-xs mt-2 leading-relaxed">
                          <span className="text-ink-faint">Why: </span>
                          <span className="text-indigo">{s.rationale}</span>
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* 1:1 talking points */}
          <div className="card p-6 rise">
            <h3 className="font-display text-lg font-semibold flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg grid place-items-center bg-sky/10 text-sky"><Icon name="chat" size={17} weight="duotone" /></span>
              Before your next 1:1
            </h3>
            <ol className="mt-4 space-y-2">
              {coaching.oneOnOne.map((p, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-ink-soft">
                  <span className="w-5 h-5 rounded-full bg-sky/10 text-sky text-xs grid place-items-center font-semibold shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  {p}
                </li>
              ))}
            </ol>
            {coaching.pairWith && (
              <div className="mt-4 rounded-xl border border-mint/20 bg-mint/5 p-4">
                <div className="text-xs font-semibold text-mint uppercase tracking-wider">Suggested pairing</div>
                <div className="text-sm font-semibold mt-1">{coaching.pairWith.name}</div>
                <p className="text-sm text-ink-soft mt-0.5">{coaching.pairWith.why}</p>
              </div>
            )}
          </div>

          {/* Early warning */}
          <div className="card p-6 rise border-l-4 border-l-rose">
            <h3 className="font-display text-lg font-semibold flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg grid place-items-center bg-rose/10 text-rose"><Icon name="warning" size={17} weight="duotone" /></span>
              Escalate if…
            </h3>
            <div className="mt-3 space-y-2">
              {coaching.earlyWarning.map((w) => {
                const isLoopsTrigger = loopsMastery != null && w.toLowerCase().includes("below 40");
                const clear = isLoopsTrigger && loopsMastery! >= 45;
                return (
                  <div key={w} className="flex items-start gap-2 text-sm text-ink-soft">
                    <span className={clear ? "text-mint mt-0.5" : "text-rose mt-0.5"}>{clear ? "✓" : "›"}</span>
                    <span>
                      {w}
                      {isLoopsTrigger && (
                        <span
                          className={`chip ml-2 text-[0.6rem] py-0.5 ${
                            clear ? "border-mint/30 text-mint bg-mint/5" : "border-amber/30 text-amber bg-amber/5"
                          }`}
                        >
                          {clear ? `clear · Loops ${loopsMastery}%` : `watch · Loops ${loopsMastery}%`}
                        </span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

// Coarse relative time for the activity feed (server-rendered).
function timeAgo(at: number): string {
  const s = Math.max(0, Math.round((Date.now() - at) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

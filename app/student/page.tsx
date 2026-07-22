import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { BarRow, Ring } from "@/components/charts";
import { StudyPlanSection } from "@/components/StudyPlan";
import { NextAction } from "@/components/NextAction";
import { Icon, type IconName } from "@/components/Icon";
import { DEMO_STUDY_PLAN } from "@/lib/study-plan";
import { DEMO_LESSONS, DEMO_PROFILE } from "@/lib/demo-data";
import { getMastery, getScheduledReviews } from "@/lib/store";

// Read from the shared store per request so the Knowledge map reflects any
// drill the student just completed (the store is in-memory, updated by the
// drill action route).
export const dynamic = "force-dynamic";

const STUDENT_ID = "s-daniel";

// Curated, harmonized subject palette — jewel tones that sit calmly on the
// slate canvas (not the default rainbow). Muted rose for below-target.
const SUBJECT_COLORS: Record<string, string> = {
  Math: "#4169e1",
  Physics: "#3aa8a0",
  Biology: "#4a9d6b",
  Programming: "#c98a3c",
  Language: "#8b6fc9",
};
const WEAK = "#d9646b";

const ACHIEVEMENTS: { icon: IconName; label: string }[] = [
  { icon: "streak", label: "12-day streak" },
  { icon: "brain", label: "Profile done" },
  { icon: "growth", label: "+15 in Math" },
  { icon: "trophy", label: "Top 10%" },
];

export default function StudentDashboard() {
  const mastery = getMastery(STUDENT_ID);
  const weak = mastery.filter((m) => m.mastery < 50);
  const overall = Math.round(
    mastery.reduce((a, m) => a + m.mastery, 0) / mastery.length
  );
  const loopsMastery = mastery.find((m) => m.concept === "Loops")?.mastery ?? 40;
  const reviewQueued = getScheduledReviews(STUDENT_ID).some((r) => r.concept === "Loops");

  return (
    <AppShell
      role="student"
      active="Dashboard"
      user={{ name: "Daniel Rivera", avatar: "🧑🏻‍💻", sub: "Grade 10 · Northgate High" }}
    >
      <div className="rise">
        <div className="eyebrow">Tuesday, learning plan</div>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold tracking-tight">
          Good morning, Daniel.
        </h1>
      </div>

      {/* The single engine-chosen next action — playable, closes the loop */}
      <NextAction studentId={STUDENT_ID} loopsMastery={loopsMastery} reviewQueued={reviewQueued} />

      {/* Personalized study plan — exact actions for weak areas */}
      <StudyPlanSection plan={DEMO_STUDY_PLAN} />

      <div className="mt-6 grid lg:grid-cols-3 gap-5">
        {/* Today's lessons */}
        <div className="lg:col-span-2 card p-6 rise" style={{ animationDelay: "140ms" }}>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">Today&apos;s lessons</h2>
            <span className="chip"><Icon name="streak" size={14} weight="fill" className="text-primary" /> 12-day streak</span>
          </div>
          <div className="mt-4 divide-y divide-line">
            {DEMO_LESSONS.map((l) => (
              <div key={l.id} className="py-4 flex items-center gap-4">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ background: SUBJECT_COLORS[l.subject] }}
                />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">{l.title}</div>
                  <div className="text-xs text-ink-faint">
                    {l.subject} · {l.durationMin} min · {l.difficulty}
                  </div>
                </div>
                <Link href={`/lesson/${l.id}`} className="btn btn-ghost text-xs px-3 py-1.5">Learn</Link>
                <Link href={`/quiz/${l.id}`} className="btn btn-ghost text-xs px-3 py-1.5">Quiz</Link>
              </div>
            ))}
          </div>
        </div>

        {/* Overall ring + calibration */}
        <div className="card p-6 flex flex-col items-center justify-center gap-4 rise" style={{ animationDelay: "200ms" }}>
          <Ring value={overall} label="Overall mastery" size={140} />
          <div className="w-full rounded-xl border border-line p-4 text-center">
            <div className="text-xs text-ink-faint uppercase tracking-wider">Confidence calibration</div>
            <div className="font-display text-2xl font-semibold text-amber tabular">+{DEMO_PROFILE.calibrationBias}</div>
            <div className="text-xs text-ink-soft mt-1">
              You rate yourself {DEMO_PROFILE.calibrationBias} points higher than you score — Open Book adds a self-test before you advance.
            </div>
          </div>
          <Link href="/student/profile" className="btn btn-ghost w-full text-sm">Open Brain Profile</Link>
        </div>
      </div>

      <div className="mt-5 grid lg:grid-cols-2 gap-5">
        {/* Mastery by concept */}
        <div className="card p-6 rise" style={{ animationDelay: "260ms" }}>
          <h2 className="font-display text-xl font-semibold">Knowledge map</h2>
          <div className="mt-4 space-y-3">
            {mastery.map((m) => (
              <BarRow
                key={m.concept}
                label={m.concept}
                value={m.mastery}
                color={m.mastery < 50 ? WEAK : SUBJECT_COLORS[m.subject] ?? "#4169e1"}
              />
            ))}
          </div>
        </div>

        {/* Weak areas + achievements */}
        <div className="grid gap-5">
          <div className="card p-6 rise" style={{ animationDelay: "320ms" }}>
            <h2 className="font-display text-xl font-semibold">Focus areas</h2>
            <p className="text-sm text-ink-soft mt-1">Where the next points are hiding.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {weak.map((w) => (
                <span key={w.concept} className="chip border-rose/30 text-rose bg-rose/5">
                  {w.concept} · {w.mastery}%
                </span>
              ))}
              <span className="chip border-amber/30 text-amber bg-amber/5">Newton&apos;s laws · 67%</span>
            </div>
          </div>
          <div className="card p-6 rise" style={{ animationDelay: "380ms" }}>
            <h2 className="font-display text-xl font-semibold">Achievements</h2>
            <div className="mt-3 grid grid-cols-4 gap-3 text-center">
              {ACHIEVEMENTS.map((a) => (
                <div key={a.label} className="rounded-xl border border-line p-3 flex flex-col items-center gap-1.5">
                  <span className="w-9 h-9 rounded-xl grid place-items-center bg-primary/10 text-primary">
                    <Icon name={a.icon} size={19} weight="duotone" />
                  </span>
                  <div className="text-[10px] text-ink-faint leading-tight">{a.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

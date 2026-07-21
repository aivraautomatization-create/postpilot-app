import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { BarRow, Ring } from "@/components/charts";
import { StudyPlanSection } from "@/components/StudyPlan";
import { DEMO_STUDY_PLAN } from "@/lib/study-plan";
import {
  DEMO_LESSONS,
  DEMO_MASTERY,
  DEMO_PROFILE,
  DEMO_RECOMMENDATION,
} from "@/lib/demo-data";

const SUBJECT_COLORS: Record<string, string> = {
  Math: "#4636f5",
  Physics: "#2b8fff",
  Biology: "#12b981",
  Programming: "#f5a623",
  Language: "#8b3ff0",
};

export default function StudentDashboard() {
  const weak = DEMO_MASTERY.filter((m) => m.mastery < 50);
  const overall = Math.round(
    DEMO_MASTERY.reduce((a, m) => a + m.mastery, 0) / DEMO_MASTERY.length
  );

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

      {/* Recommendation — the adaptive engine speaking */}
      <div className="card mt-8 p-6 border-l-4 border-l-amber rise" style={{ animationDelay: "80ms" }}>
        <div className="flex flex-wrap items-start gap-4">
          <div className="text-3xl">🎯</div>
          <div className="flex-1 min-w-[240px]">
            <div className="flex items-center gap-2">
              <span className="chip bg-amber/10 text-amber border-amber/20 uppercase">Review</span>
              <span className="font-display text-lg font-semibold">{DEMO_RECOMMENDATION.lessonTitle}</span>
            </div>
            <p className="mt-2 text-sm text-ink-soft leading-relaxed max-w-2xl">
              {DEMO_RECOMMENDATION.reason}
            </p>
          </div>
          <Link href="/lesson/l-loops" className="btn btn-primary text-sm">Reopen Loops →</Link>
        </div>
      </div>

      {/* Personalized study plan — exact actions for weak areas */}
      <StudyPlanSection plan={DEMO_STUDY_PLAN} />

      <div className="mt-6 grid lg:grid-cols-3 gap-5">
        {/* Today's lessons */}
        <div className="lg:col-span-2 card p-6 rise" style={{ animationDelay: "140ms" }}>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">Today&apos;s lessons</h2>
            <span className="chip">🔥 12-day streak</span>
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
              You rate yourself {DEMO_PROFILE.calibrationBias} points higher than you score — GradeAI adds a self-test before you advance.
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
            {DEMO_MASTERY.map((m) => (
              <BarRow
                key={m.concept}
                label={m.concept}
                value={m.mastery}
                color={m.mastery < 50 ? "#f2506e" : SUBJECT_COLORS[m.subject] ?? "#4636f5"}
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
              {[
                ["🔥", "12-day streak"],
                ["🧠", "Profile done"],
                ["📈", "+15 in Math"],
                ["🌙", "Night owl"],
              ].map(([e, l]) => (
                <div key={l} className="rounded-xl border border-line p-3">
                  <div className="text-2xl">{e}</div>
                  <div className="text-[10px] text-ink-faint mt-1 leading-tight">{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { RadarChart, BarRow } from "@/components/charts";
import { DEMO_PROFILE } from "@/lib/demo-data";

const DIM_META: { key: keyof typeof DEMO_PROFILE.dimensions; label: string; note: string }[] = [
  { key: "retention", label: "Retention", note: "Measured with a real delayed-recall test — you studied a card, then answered 20 minutes later." },
  { key: "attention", label: "Attention", note: "Accuracy and consistency across a 3-minute timed sprint." },
  { key: "processing_speed", label: "Processing speed", note: "Median response time on correct answers." },
  { key: "comprehension", label: "Comprehension", note: "Reading a passage, then inference and application questions." },
  { key: "numeracy", label: "Numeracy", note: "Two-stage adaptive math — you routed to the harder branch." },
  { key: "critical_thinking", label: "Critical thinking", note: "Spotting assumptions, causation traps, and weak evidence." },
  { key: "ethical_reasoning", label: "Ethical reasoning", note: "Scored on the quality of your reasoning, never your position." },
  { key: "metacognition_self_report", label: "Study habits", note: "Self-reported — shown separately, never gates content." },
  { key: "ai_literacy", label: "AI literacy", note: "How AI works, its limits, and safe use for learning." },
];

export default function ProfilePage() {
  const d = DEMO_PROFILE.dimensions;
  const radar = [
    { label: "Retention", value: d.retention },
    { label: "Attention", value: d.attention },
    { label: "Speed", value: d.processing_speed },
    { label: "Compreh.", value: d.comprehension },
    { label: "Numeracy", value: d.numeracy },
    { label: "Critical", value: d.critical_thinking },
    { label: "Ethics", value: d.ethical_reasoning },
    { label: "AI lit.", value: d.ai_literacy },
  ];

  return (
    <AppShell
      role="student"
      active="Brain Profile"
      user={{ name: "Daniel Rivera", avatar: "🧑🏻‍💻", sub: "Grade 10 · Northgate High" }}
    >
      <div className="rise">
        <div className="eyebrow">Brain Profile · v1 · retake each term</div>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold tracking-tight">
          How you learn, measured.
        </h1>
        <p className="mt-2 text-ink-soft max-w-2xl">
          Not a grade and not an IQ score — a snapshot of learning signals Open Book uses
          to shape your lessons. Every number below comes from something the assessment
          actually measured.
        </p>
      </div>

      <div className="mt-8 grid lg:grid-cols-[0.9fr_1.1fr] gap-5">
        <div className="card p-6 grid place-items-center rise" style={{ animationDelay: "100ms" }}>
          <RadarChart data={radar} size={330} />
          <div className="grid grid-cols-2 gap-3 w-full mt-2">
            <div className="rounded-xl border border-line p-4 text-center">
              <div className="text-xs text-ink-faint uppercase tracking-wider">Calibration</div>
              <div className="font-display text-2xl font-semibold tabular">{DEMO_PROFILE.calibration}</div>
            </div>
            <div className="rounded-xl border border-amber/30 bg-amber/5 p-4 text-center">
              <div className="text-xs text-amber uppercase tracking-wider">Bias</div>
              <div className="font-display text-2xl font-semibold text-amber tabular">
                +{DEMO_PROFILE.calibrationBias} overconfident
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6 rise" style={{ animationDelay: "160ms" }}>
          <h2 className="font-display text-xl font-semibold">Dimensions</h2>
          <div className="mt-4 space-y-4">
            {DIM_META.map((m) => (
              <div key={m.key}>
                <BarRow
                  label={m.label}
                  value={d[m.key]}
                  color={d[m.key] < 50 ? "#f2506e" : d[m.key] >= 80 ? "#12b981" : "#4636f5"}
                />
                <p className="text-xs text-ink-faint mt-1 ml-31 pl-0.5">{m.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* What Open Book changed */}
      <div className="card mt-5 p-6 rise" style={{ animationDelay: "220ms" }}>
        <h2 className="font-display text-xl font-semibold">What your profile changes</h2>
        <div className="mt-4 grid md:grid-cols-3 gap-4">
          {[
            { s: "Retention 42", a: "Lessons are chunked shorter and every lesson schedules a review 2 days later.", c: "#f2506e" },
            { s: "Overconfident +18", a: "A quick self-test is required before “advance” unlocks — your confidence gets feedback too.", c: "#f5a623" },
            { s: "Numeracy 88", a: "Math quizzes start at higher difficulty and skip-ahead is offered when you're cruising.", c: "#12b981" },
          ].map((r) => (
            <div key={r.s} className="rounded-xl border border-line p-4">
              <div className="text-sm font-semibold" style={{ color: r.c }}>{r.s}</div>
              <p className="text-sm text-ink-soft mt-1.5 leading-relaxed">{r.a}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 flex gap-3">
          <Link href="/assessment" className="btn btn-ghost text-sm">Retake assessment</Link>
          <Link href="/student" className="btn btn-primary text-sm">Back to dashboard</Link>
        </div>
      </div>
    </AppShell>
  );
}

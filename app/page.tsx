import Link from "next/link";
import { Wordmark } from "@/components/Logo";
import { RadarChart, Ring } from "@/components/charts";
import { DEMO_PROFILE } from "@/lib/demo-data";

const DIMS = [
  { label: "Retention", value: DEMO_PROFILE.dimensions.retention },
  { label: "Attention", value: DEMO_PROFILE.dimensions.attention },
  { label: "Numeracy", value: DEMO_PROFILE.dimensions.numeracy },
  { label: "Critical", value: DEMO_PROFILE.dimensions.critical_thinking },
  { label: "Ethics", value: DEMO_PROFILE.dimensions.ethical_reasoning },
  { label: "AI literacy", value: DEMO_PROFILE.dimensions.ai_literacy },
];

const FEATURES = [
  { icon: "🧠", title: "It measures how you think", body: "A 35-minute Brain Profile measures attention, real short-term retention, comprehension, critical thinking, ethics, and AI literacy — not just right and wrong." },
  { icon: "📄", title: "Upload once, get everything", body: "Drop in a PDF and Open Book writes the summary, slides, speaker notes, flashcards, and a mixed-format quiz — in under two minutes." },
  { icon: "🎯", title: "Every lesson adapts", body: "Low retention gets shorter lessons and spaced reviews. Overconfident gets a self-test before advancing. The plan bends to the learner." },
  { icon: "💬", title: "An AI tutor that knows the material", body: "Students ask about any slide and get examples, analogies, and step-by-step help grounded in their own course content." },
  { icon: "📊", title: "Teachers see the whole class", body: "Average scores, weak topics, students at risk, and predicted exam readiness — updated as students learn." },
  { icon: "🔁", title: "Nothing gets forgotten", body: "Spaced repetition schedules reviews right before a concept would fade, turning cramming into real retention." },
];

const STEPS = [
  { n: "01", t: "Teacher uploads a lesson", d: "PDF, slides, or pasted text." },
  { n: "02", t: "AI builds the materials", d: "Slides, notes, flashcards, quiz." },
  { n: "03", t: "Student is measured", d: "The Brain Profile calibrates the plan." },
  { n: "04", t: "The path personalizes", d: "Difficulty, pace, and reviews adapt." },
];

export default function Landing() {
  return (
    <div className="grain">
      {/* Nav */}
      <header className="sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between glass rounded-b-2xl">
          <Wordmark size={26} />
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-ink-soft">
            <a href="#features" className="hover:text-ink transition">Features</a>
            <a href="#how" className="hover:text-ink transition">How it works</a>
            <a href="#pricing" className="hover:text-ink transition">Pricing</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="btn btn-ghost text-sm">Log in</Link>
            <Link href="/login" className="btn btn-primary text-sm">Start learning smarter</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mesh relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 pb-24 grid lg:grid-cols-[1.05fr_0.95fr] gap-12 items-center">
          <div>
            <div className="chip rise" style={{ animationDelay: "0ms" }}>
              <span className="w-1.5 h-1.5 rounded-full bg-mint" /> The AI learning operating system for schools
            </div>
            <h1 className="mt-6 font-display font-semibold tracking-tight text-[clamp(2.6rem,6vw,4.6rem)] leading-[0.98] rise" style={{ animationDelay: "80ms" }}>
              Every student learns differently.
              <br />
              <span className="grad-ink">Open Book adapts to each one.</span>
            </h1>
            <p className="mt-6 text-lg text-ink-soft max-w-xl rise" style={{ animationDelay: "160ms" }}>
              Instead of teaching everyone the same lesson, Open Book measures how each
              student thinks — attention, memory, reasoning — and reshapes the speed,
              difficulty, and explanations in real time.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3 rise" style={{ animationDelay: "240ms" }}>
              <Link href="/login" className="btn btn-primary">Start learning smarter →</Link>
              <Link href="/student" className="btn btn-ghost">See a student dashboard</Link>
            </div>
            <div className="mt-10 flex items-center gap-6 text-sm text-ink-faint rise" style={{ animationDelay: "320ms" }}>
              <span>✦ No setup to explore</span>
              <span>✦ Runs on GPT-class models</span>
            </div>
          </div>

          {/* Profile card visual */}
          <div className="relative rise" style={{ animationDelay: "200ms" }}>
            <div className="card p-6 relative z-10">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="eyebrow">Brain Profile</div>
                  <div className="font-display text-xl font-semibold">Daniel Rivera</div>
                </div>
                <div className="text-3xl">🧑🏻‍💻</div>
              </div>
              <div className="grid place-items-center py-2">
                <RadarChart data={DIMS} size={260} />
              </div>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {[
                  ["Numeracy", 88, "#12b981"],
                  ["Retention", 42, "#f2506e"],
                  ["Overconfident", 18, "#f5a623"],
                ].map(([l, v, c]) => (
                  <div key={l as string} className="rounded-xl border border-line p-3 text-center">
                    <div className="font-display text-lg font-semibold tabular" style={{ color: c as string }}>
                      {l === "Overconfident" ? `+${v}` : v}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-ink-faint">{l}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute -top-5 -right-4 card px-4 py-3 z-20 floaty hidden sm:block">
              <div className="text-xs text-ink-faint">Next step</div>
              <div className="text-sm font-semibold">Review · shorter lessons</div>
            </div>
            <div className="absolute -bottom-6 -left-5 card px-4 py-3 z-20 floaty hidden sm:block" style={{ animationDelay: "1.2s" }}>
              <div className="text-xs text-ink-faint">Retention low →</div>
              <div className="text-sm font-semibold">Review scheduled in 2 days</div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-y border-line bg-paper-raised/50">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            ["9", "cognitive dimensions measured"],
            ["<2 min", "from PDF to full lesson"],
            ["6", "quiz formats generated"],
            ["1", "profile that drives it all"],
          ].map(([n, l]) => (
            <div key={l}>
              <div className="font-display text-3xl font-semibold grad-ink">{n}</div>
              <div className="text-sm text-ink-soft mt-1">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-5 sm:px-8 py-24">
        <div className="max-w-2xl">
          <div className="eyebrow">What makes it different</div>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight">
            Most tools grade the answer.
            <br />Open Book understands the <span className="grad-ink">learner.</span>
          </h2>
        </div>
        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-6 hover:shadow-lift transition-shadow">
              <div className="text-3xl">{f.icon}</div>
              <h3 className="mt-4 font-display text-xl font-semibold">{f.title}</h3>
              <p className="mt-2 text-ink-soft text-[0.95rem] leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-paper-raised/50 border-y border-line">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-24">
          <div className="eyebrow">How it works</div>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight max-w-xl">
            From a single upload to a personalized path.
          </h2>
          <div className="mt-12 grid md:grid-cols-4 gap-5">
            {STEPS.map((s) => (
              <div key={s.n} className="relative">
                <div className="font-display text-5xl font-semibold text-line">{s.n}</div>
                <h3 className="mt-2 font-semibold text-lg">{s.t}</h3>
                <p className="mt-1 text-ink-soft text-sm">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-6xl mx-auto px-5 sm:px-8 py-24">
        <div className="text-center max-w-2xl mx-auto">
          <div className="eyebrow">Pricing</div>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight">Simple plans for every classroom.</h2>
        </div>
        <div className="mt-12 grid md:grid-cols-3 gap-5 items-start">
          {[
            { name: "Classroom", price: "Free", tag: "For a single teacher", features: ["Up to 30 students", "AI lessons & quizzes", "Brain Profile assessment", "Class analytics"], cta: "Get started", primary: false },
            { name: "School", price: "$6", unit: "/student/mo", tag: "Most popular", features: ["Everything in Classroom", "AI tutor with RAG", "Spaced repetition engine", "Predicted exam readiness", "Priority generation"], cta: "Start free trial", primary: true },
            { name: "District", price: "Custom", tag: "For many schools", features: ["Everything in School", "SSO & rostering", "Data residency controls", "Dedicated support"], cta: "Contact sales", primary: false },
          ].map((p) => (
            <div key={p.name} className={`card p-7 relative ${p.primary ? "ring-2 ring-indigo shadow-lift" : ""}`}>
              {p.primary && <div className="absolute -top-3 left-7 chip bg-indigo text-white border-transparent">{p.tag}</div>}
              {!p.primary && <div className="text-sm text-ink-faint">{p.tag}</div>}
              <div className="mt-3 font-display text-xl font-semibold">{p.name}</div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="font-display text-4xl font-semibold">{p.price}</span>
                {p.unit && <span className="text-ink-faint text-sm">{p.unit}</span>}
              </div>
              <ul className="mt-5 space-y-2.5 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-ink-soft">
                    <span className="text-mint mt-0.5">✓</span> {f}
                  </li>
                ))}
              </ul>
              <Link href="/login" className={`btn w-full mt-6 ${p.primary ? "btn-primary" : "btn-ghost"}`}>{p.cta}</Link>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-24">
        <div className="card mesh overflow-hidden p-12 text-center relative">
          <h2 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight max-w-2xl mx-auto">
            Give every student a lesson built for <span className="grad-ink">their brain.</span>
          </h2>
          <p className="mt-4 text-ink-soft max-w-lg mx-auto">
            Start with the demo classroom — no account, no setup. See the whole loop in two minutes.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/login" className="btn btn-primary">Start learning smarter →</Link>
            <Link href="/teacher" className="btn btn-ghost">Open teacher dashboard</Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-ink-faint">
          <Wordmark size={20} />
          <div>© {new Date().getFullYear()} Open Book · Built for the IE Hackathon</div>
        </div>
      </footer>
    </div>
  );
}

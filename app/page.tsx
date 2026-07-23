import Link from "next/link";
import { Wordmark } from "@/components/Logo";
import { Hero3D } from "@/components/Hero3D";
import { Reveal } from "@/components/Reveal";
import { Icon, type IconName } from "@/components/Icon";
import { RadarChart, BarRow } from "@/components/charts";
import { SectionWithMockup } from "@/components/blocks/section-with-mockup";
import { DEMO_PROFILE } from "@/lib/demo-data";

const DIMS = [
  { label: "Retention", value: DEMO_PROFILE.dimensions.retention },
  { label: "Attention", value: DEMO_PROFILE.dimensions.attention },
  { label: "Numeracy", value: DEMO_PROFILE.dimensions.numeracy },
  { label: "Critical", value: DEMO_PROFILE.dimensions.critical_thinking },
  { label: "Ethics", value: DEMO_PROFILE.dimensions.ethical_reasoning },
  { label: "AI literacy", value: DEMO_PROFILE.dimensions.ai_literacy },
];

const FEATURES: { icon: IconName; title: string; body: string }[] = [
  { icon: "brain", title: "It measures how you think", body: "A Brain Profile measures attention, real short-term retention, comprehension, critical thinking, ethics, and AI literacy — not just right and wrong." },
  { icon: "file", title: "Upload once, get everything", body: "Drop in a PDF and Open Book writes the summary, slides, speaker notes, flashcards, and a mixed-format quiz — in under two minutes." },
  { icon: "target", title: "Every lesson adapts", body: "Low retention gets shorter lessons and spaced reviews. Overconfident gets a self-test before advancing. The plan bends to the learner." },
  { icon: "tutor", title: "A tutor that knows the material", body: "Students ask about any slide and get examples, analogies, and step-by-step help grounded in their own course content." },
  { icon: "analytics", title: "Teachers see the whole class", body: "Average scores, weak topics, students at risk, and predicted exam readiness — updated as students learn." },
  { icon: "repeat", title: "Nothing gets forgotten", body: "Spaced repetition schedules reviews right before a concept would fade, turning cramming into real retention." },
];

// Real-product mockups for the showcase sections — no stock photography.
function TutorMockup() {
  return (
    <div className="rounded-2xl bg-paper border border-line overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-line">
        <span className="w-7 h-7 rounded-full bg-primary/10 text-primary grid place-items-center"><Icon name="tutor" size={15} weight="duotone" /></span>
        <span className="text-sm font-semibold">AI Tutor</span>
        <span className="ml-auto chip text-[0.6rem] py-0.5">Loops</span>
      </div>
      <div className="p-4 space-y-3">
        <div className="ml-auto max-w-[80%] rounded-2xl rounded-tr-sm bg-primary/15 px-3.5 py-2.5 text-sm">
          I don&apos;t get why my while-loop never stops.
        </div>
        <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-secondary px-3.5 py-2.5 text-sm text-ink-soft leading-relaxed">
          Check the update step — if the variable never crosses the condition, it loops forever. Want to trace it with me, line by line?
        </div>
        <div className="flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-xs text-ink-faint">
          <span>Ask about any slide…</span>
          <Icon name="spark" size={13} weight="fill" className="ml-auto text-primary" />
        </div>
      </div>
    </div>
  );
}

function AnalyticsMockup() {
  return (
    <div className="rounded-2xl bg-paper border border-line p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">Strength by subject</span>
        <span className="chip text-[0.6rem] py-0.5">Class 10-B</span>
      </div>
      <div className="mt-4 space-y-3">
        <BarRow label="Math" value={82} color="#4169e1" />
        <BarRow label="Physics" value={68} color="#22b6c9" />
        <BarRow label="Programming" value={58} color="#c98a3c" />
      </div>
      <div className="mt-4 pt-4 border-t border-line grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl border border-rose/20 bg-rose/5 p-2.5">
          <div className="text-[10px] font-semibold text-rose uppercase tracking-wider">2 at risk</div>
        </div>
        <div className="rounded-xl border border-mint/20 bg-mint/5 p-2.5">
          <div className="text-[10px] font-semibold text-mint uppercase tracking-wider">3 top performers</div>
        </div>
      </div>
    </div>
  );
}

const STEPS = [
  { n: "01", icon: "upload" as IconName, t: "Teacher uploads a lesson", d: "PDF, slides, or pasted text." },
  { n: "02", icon: "spark" as IconName, t: "AI builds the materials", d: "Slides, notes, flashcards, quiz." },
  { n: "03", icon: "brain" as IconName, t: "Student is measured", d: "The Brain Profile calibrates the plan." },
  { n: "04", icon: "path" as IconName, t: "The path personalizes", d: "Difficulty, pace, and reviews adapt." },
];

export default function Landing() {
  return (
    <div className="grain">
      {/* Nav */}
      <header className="sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 mt-3">
          <div className="px-4 py-3 flex items-center justify-between glass rounded-2xl">
            <Wordmark size={25} />
            <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-ink-soft">
              <a href="#features" className="hover:text-ink transition-colors">Features</a>
              <a href="#how" className="hover:text-ink transition-colors">How it works</a>
              <a href="#contact" className="hover:text-ink transition-colors">Contact</a>
            </nav>
            <div className="flex items-center gap-2">
              <Link href="/login" className="btn btn-ghost text-sm">Log in</Link>
              <Link href="/student" className="btn btn-primary text-sm">Enter demo</Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero — constellation cosmos */}
      <section className="relative overflow-hidden">
        <Hero3D className="absolute inset-0 -top-24 h-[calc(100%+6rem)] w-full" />
        {/* legibility scrim: dark on the left, clear over the constellation on the right */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-background via-background/65 to-background/10" />
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-background/30 via-transparent to-background" />

        <div className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-20 pb-28 lg:pt-28 lg:pb-36 grid lg:grid-cols-[1.1fr_0.9fr] gap-10 items-center min-h-[86vh]">
          <div>
            <div className="chip rise" style={{ animationDelay: "0ms" }}>
              <span className="w-1.5 h-1.5 rounded-full bg-primary" style={{ boxShadow: "0 0 8px 2px color-mix(in srgb, var(--primary) 55%, transparent)" }} />
              The AI learning operating system for schools
            </div>
            <h1 className="mt-6 font-display font-semibold tracking-tight text-[clamp(2.7rem,6.4vw,5rem)] leading-[0.95] rise" style={{ animationDelay: "90ms" }}>
              Every student
              <br />learns differently.
              <br /><span className="grad-ink">Open Book adapts</span>
              <br />to each one.
            </h1>
            <p className="mt-7 text-lg text-ink-soft max-w-md rise" style={{ animationDelay: "180ms" }}>
              It measures how a student actually thinks — attention, memory,
              reasoning — then reshapes the pace, difficulty, and explanations in
              real time.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3 rise" style={{ animationDelay: "260ms" }}>
              <Link href="/student" className="btn btn-primary">
                Start learning smarter <Icon name="spark" size={16} weight="fill" />
              </Link>
              <Link href="/teacher" className="btn btn-ghost">See the teacher view</Link>
            </div>
            <div className="mt-10 flex items-center gap-6 text-sm text-ink-faint rise" style={{ animationDelay: "340ms" }}>
              <span className="inline-flex items-center gap-1.5"><Icon name="shield" size={15} weight="duotone" /> No setup to explore</span>
              <span className="inline-flex items-center gap-1.5"><Icon name="bolt" size={15} weight="duotone" /> Runs on GPT-class models</span>
            </div>
          </div>

          {/* Live profile card — the product proof, floating over the cosmos */}
          <div className="relative rise hidden lg:block" style={{ animationDelay: "260ms" }}>
            <div className="glass rounded-3xl p-6 relative z-10 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]">
              <div className="flex items-center justify-between mb-1">
                <div>
                  <div className="eyebrow">Brain Profile</div>
                  <div className="font-display text-xl font-semibold">Daniel Rivera</div>
                </div>
                <span className="chip text-[0.66rem] py-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-success" /> live
                </span>
              </div>
              <div className="grid place-items-center py-1">
                <RadarChart data={DIMS} size={252} />
              </div>
              <div className="grid grid-cols-3 gap-2 mt-1">
                {[
                  ["Numeracy", "88", "var(--success)"],
                  ["Retention", "42", "var(--danger)"],
                  ["Overconf.", "+18", "var(--primary)"],
                ].map(([l, v, c]) => (
                  <div key={l} className="rounded-xl border border-line p-3 text-center">
                    <div className="font-display text-lg font-semibold tabular" style={{ color: c }}>{v}</div>
                    <div className="text-[10px] uppercase tracking-wider text-ink-faint">{l}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute -top-4 -left-6 glass rounded-2xl px-4 py-3 z-20 floaty">
              <div className="text-[11px] text-ink-faint">Next step</div>
              <div className="text-sm font-semibold flex items-center gap-1.5"><Icon name="target" size={14} weight="duotone" /> Review · shorter lessons</div>
            </div>
            <div className="absolute -bottom-5 -right-5 glass rounded-2xl px-4 py-3 z-20 floaty" style={{ animationDelay: "1.4s" }}>
              <div className="text-[11px] text-ink-faint">Retention low →</div>
              <div className="text-sm font-semibold flex items-center gap-1.5"><Icon name="repeat" size={14} weight="duotone" /> Review in 2 days</div>
            </div>
          </div>
        </div>

        {/* scroll cue */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-ink-faint">
          <span className="text-[11px] uppercase tracking-[0.2em]">Scroll</span>
          <span className="w-[1px] h-8 bg-gradient-to-b from-primary/60 to-transparent" />
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-y border-line bg-card/40">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-9 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            ["9", "cognitive dimensions measured"],
            ["<2 min", "from PDF to full lesson"],
            ["6", "quiz formats generated"],
            ["1", "profile that drives it all"],
          ].map(([n, l], i) => (
            <Reveal key={l} delay={i * 0.06}>
              <div className="font-display text-3xl font-semibold grad-ink">{n}</div>
              <div className="text-sm text-ink-soft mt-1">{l}</div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-5 sm:px-8 py-28">
        <Reveal className="max-w-2xl">
          <div className="eyebrow">What makes it different</div>
          <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3rem)] font-semibold tracking-tight leading-[1.05]">
            Most tools grade the answer.
            <br />Open Book understands the <span className="grad-ink">learner.</span>
          </h2>
        </Reveal>
        <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 0.08}>
              <div className="group card p-6 h-full transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lift">
                <div className="w-12 h-12 rounded-2xl grid place-items-center bg-primary/10 text-primary transition-colors group-hover:bg-primary/15">
                  <Icon name={f.icon} size={24} weight="duotone" />
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold">{f.title}</h3>
                <p className="mt-2 text-ink-soft text-[0.95rem] leading-relaxed">{f.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Showcase — real product mockups, not stock photography */}
      <SectionWithMockup
        eyebrow="For students"
        title={<>An AI tutor that actually <span className="grad-ink">knows the lesson.</span></>}
        description="No generic chatbot. The tutor is grounded in the exact material a student is stuck on, and answers with the same worked-example approach the study plan uses — so help is consistent, not improvised."
        mockup={<TutorMockup />}
      />
      <SectionWithMockup
        eyebrow="For teachers"
        title={<>See the whole class, <span className="grad-ink">not just the average.</span></>}
        description="Strength by subject, students at risk, and who's ready to advance — computed from real quiz data as students work, not a report you have to build yourself."
        mockup={<AnalyticsMockup />}
        reverseLayout
      />

      {/* How it works */}
      <section id="how" className="bg-card/40 border-y border-line">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-28">
          <Reveal>
            <div className="eyebrow">How it works</div>
            <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3rem)] font-semibold tracking-tight max-w-xl leading-[1.05]">
              From a single upload to a <span className="grad-ink">personalized path.</span>
            </h2>
          </Reveal>
          <div className="mt-14 grid md:grid-cols-4 gap-6">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.09}>
                <div className="relative">
                  <div className="flex items-center gap-3">
                    <span className="font-display text-4xl font-semibold text-primary/25">{s.n}</span>
                    <span className="w-10 h-10 rounded-xl grid place-items-center bg-primary/10 text-primary">
                      <Icon name={s.icon} size={20} weight="duotone" />
                    </span>
                  </div>
                  <h3 className="mt-4 font-semibold text-lg">{s.t}</h3>
                  <p className="mt-1 text-ink-soft text-sm">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Contact / custom pricing */}
      <section id="contact" className="max-w-6xl mx-auto px-5 sm:px-8 py-28">
        <Reveal>
          <div className="card mesh p-10 sm:p-14 text-center relative overflow-hidden">
            <div className="eyebrow">Pricing</div>
            <h2 className="mt-3 font-display text-[clamp(2rem,4.5vw,3.2rem)] font-semibold tracking-tight max-w-2xl mx-auto leading-[1.05]">
              Every school is different. <span className="grad-ink">So is the price.</span>
            </h2>
            <p className="mt-4 text-ink-soft max-w-lg mx-auto leading-relaxed">
              Open Book is priced around your school or district — class count, rostering
              needs, and rollout timeline all factor in. Talk to us and we&apos;ll put
              together a plan that fits.
            </p>
            <div className="mt-8 flex justify-center flex-wrap gap-3">
              <a href="mailto:hello@openbook.school" className="btn btn-primary">
                Contact sales <Icon name="chat" size={16} weight="fill" />
              </a>
              <Link href="/student" className="btn btn-ghost">Try the demo first</Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-28">
        <Reveal>
          <div className="card mesh overflow-hidden p-12 sm:p-16 text-center relative">
            <h2 className="font-display text-[clamp(2rem,5vw,3.4rem)] font-semibold tracking-tight max-w-2xl mx-auto leading-[1.02]">
              Give every student a lesson built for <span className="grad-ink">their brain.</span>
            </h2>
            <p className="mt-4 text-ink-soft max-w-lg mx-auto">
              Start with the demo classroom — no account, no setup. See the whole loop in two minutes.
            </p>
            <div className="mt-8 flex justify-center flex-wrap gap-3">
              <Link href="/student" className="btn btn-primary">Enter the demo <Icon name="spark" size={16} weight="fill" /></Link>
              <Link href="/teacher" className="btn btn-ghost">Open teacher dashboard</Link>
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-line">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-ink-faint">
          <Wordmark size={20} />
          <div>© 2026 Open Book · Built for the IE Hackathon</div>
        </div>
      </footer>
    </div>
  );
}

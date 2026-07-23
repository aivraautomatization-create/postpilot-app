const STEPS = [
  {
    number: "01",
    title: "Submit",
    body: "Students turn in open-ended work — essays, problem sets, project write-ups.",
  },
  {
    number: "02",
    title: "Understand",
    body: "Open Book grades for reasoning, then builds a live model of how each student thinks.",
  },
  {
    number: "03",
    title: "Adapt",
    body: "Every next quiz, lesson, and explanation reshapes itself around that model.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-t border-border/60 bg-card/40">
      <div className="mx-auto max-w-5xl px-6 py-28">
        <div className="max-w-lg">
          <span className="text-xs font-semibold tracking-[0.32em] text-cyan-400/90">
            HOW IT WORKS
          </span>
          <h2 className="font-display mt-4 text-3xl text-slate-200 md:text-4xl">
            Three steps, closing the loop.
          </h2>
        </div>

        <div className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
          {STEPS.map((step) => (
            <div key={step.number} className="relative">
              <span className="font-display text-5xl text-slate-700">{step.number}</span>
              <h3 className="mt-4 text-lg font-medium text-slate-200">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const FEATURES = [
  {
    title: "Reads every submission",
    body: "Open-ended answers, essays, and open-book work — graded for reasoning, not just keywords.",
  },
  {
    title: "Learns how each student thinks",
    body: "Every grading pass sharpens a per-student model of strengths, gaps, and misconceptions.",
  },
  {
    title: "Adapts the next lesson",
    body: "Quizzes and explanations reshape themselves around what a student actually needs next.",
  },
];

export function FeaturesGrid() {
  return (
    <section id="features" className="mx-auto max-w-5xl px-6 py-28">
      <div className="grid gap-10 md:grid-cols-3">
        {FEATURES.map((feature) => (
          <div key={feature.title} className="border-t border-border pt-6">
            <h2 className="font-display text-lg text-slate-200">{feature.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">{feature.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

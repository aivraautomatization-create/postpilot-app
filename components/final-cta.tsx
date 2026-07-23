import { ArrowRight, BookOpen } from "lucide-react";

import { Button } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="relative overflow-hidden border-t border-border/60">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_100%,rgba(34,211,238,0.12),transparent_70%)]" />
      <div className="relative mx-auto flex max-w-3xl flex-col items-center px-6 py-28 text-center">
        <h2 className="font-display text-3xl text-slate-200 md:text-5xl">
          Ready to <span className="grad-ink">open the book?</span>
        </h2>
        <p className="mt-4 max-w-md text-balance text-slate-400">
          See how Open Book reads your students — and what it plans to teach them next.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Button size="lg">
            <BookOpen className="size-4" />
            Open the book
            <ArrowRight className="size-4" />
          </Button>
          <Button size="lg" variant="ghost">
            See how it works
          </Button>
        </div>
      </div>
    </section>
  );
}

"use client";

import { ArrowRight, BookOpen } from "lucide-react";
import { motion, useTransform, type MotionValue } from "motion/react";

import { BookHeroContainer } from "@/components/ui/book-hero";
import { Button } from "@/components/ui/button";

export function BookHeroDemo() {
  return (
    <BookHeroContainer>
      {(progress) => (
        <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center text-center">
          <CoverHook progress={progress} />
          <HeroCopy progress={progress} />
        </div>
      )}
    </BookHeroContainer>
  );
}

/** The catchy hook that reads like real jacket copy on the cover — visible
 *  while the book is still closed, gone well before it swings open. */
function CoverHook({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [0, 0.05, 0.2], [1, 1, 0]);
  const y = useTransform(progress, [0, 0.2], [0, -18]);

  return (
    <motion.div
      style={{ opacity, y }}
      className="absolute inset-0 flex flex-col items-center justify-center px-6"
    >
      <span className="font-display text-2xl font-medium tracking-[0.08em] text-slate-200 md:text-4xl">
        OPEN BOOK
      </span>
      <span className="mt-3 max-w-xs text-sm italic text-cyan-300/80 md:text-base">
        A field guide to how every student thinks.
      </span>
    </motion.div>
  );
}

function HeroCopy({ progress }: { progress: MotionValue<number> }) {
  const eyebrowStyle = useRise(progress, 0.4, 0.58);
  const headlineStyle = useRise(progress, 0.46, 0.68, 42);
  const subStyle = useRise(progress, 0.56, 0.76, 26);
  const ctaStyle = useRise(progress, 0.66, 0.88, 20);

  return (
    <div className="flex flex-col items-center">
      <motion.span
        style={eyebrowStyle}
        className="text-xs font-semibold tracking-[0.32em] text-cyan-400/90"
      >
        THE AI LEARNING OPERATING SYSTEM
      </motion.span>

      <motion.h1
        style={headlineStyle}
        className="font-display mt-6 text-4xl font-medium tracking-tight text-transparent md:text-7xl"
      >
        <span className="bg-gradient-to-br from-slate-300 to-slate-500 bg-clip-text py-2">
          Every student,
        </span>
        <br />
        <span className="grad-ink">an open book.</span>
      </motion.h1>

      <motion.p
        style={subStyle}
        className="mt-6 max-w-xl text-balance text-base text-slate-400 md:text-lg"
      >
        Open Book measures how each student thinks, then adapts every lesson, quiz, and
        explanation to them.
      </motion.p>

      <motion.div style={ctaStyle} className="mt-10 flex flex-wrap items-center justify-center gap-4">
        <Button size="lg">
          <BookOpen className="size-4" />
          Open the book
          <ArrowRight className="size-4" />
        </Button>
        <Button size="lg" variant="ghost">
          See how it works
        </Button>
      </motion.div>
    </div>
  );
}

function useRise(progress: MotionValue<number>, start: number, end: number, distance = 16) {
  const opacity = useTransform(progress, [start, end], [0, 1]);
  const y = useTransform(progress, [start, end], [distance, 0]);
  return { opacity, y };
}

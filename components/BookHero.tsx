"use client";

import { useState } from "react";
import Link from "next/link";
import { Shield, Sparkles, Zap } from "lucide-react";
import { motion, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";

import { COVER_OPEN_RANGE, PAGES_START } from "@/components/book/timing";
import { BookHeroContainer } from "@/components/ui/book-hero";

export function BookHero() {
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

/** Jacket copy that reads like it's printed on the cover. Fades and drifts
 *  away in lockstep with the cover's own rotation (BookModel.tsx), fully
 *  gone by PAGES_START — before any page turns, so it reads as stitched to
 *  the cover rather than an independent overlay. Once it crosses that point
 *  it latches hidden for good, even if the user scrolls back up. */
function CoverHook({ progress }: { progress: MotionValue<number> }) {
  const [start] = COVER_OPEN_RANGE;
  const opacity = useTransform(progress, [start, PAGES_START], [1, 0]);
  const x = useTransform(progress, [start, PAGES_START], [0, -46]);
  const rotate = useTransform(progress, [start, PAGES_START], [0, -5]);

  const [everOpened, setEverOpened] = useState(false);
  useMotionValueEvent(progress, "change", (latest) => {
    if (latest >= PAGES_START) setEverOpened(true);
  });

  return (
    <motion.div
      style={{ opacity: everOpened ? 0 : opacity, x: everOpened ? -46 : x, rotate: everOpened ? -5 : rotate }}
      className="absolute inset-0 flex flex-col items-center justify-center px-6"
    >
      <span className="font-display text-2xl font-medium tracking-[0.08em] text-slate-200 md:text-4xl">
        OPEN BOOK
      </span>
      <span className="mt-3 max-w-xs text-sm italic text-chart-3/80 md:text-base">
        A field guide to how every student thinks.
      </span>
    </motion.div>
  );
}

function HeroCopy({ progress }: { progress: MotionValue<number> }) {
  const eyebrowStyle = useRise(progress, 0.5, 0.64);
  const headlineStyle = useRise(progress, 0.55, 0.74, 42);
  const subStyle = useRise(progress, 0.65, 0.82, 26);
  const ctaStyle = useRise(progress, 0.74, 0.9, 20);

  return (
    <div className="flex flex-col items-center">
      <motion.span
        style={eyebrowStyle}
        className="text-xs font-semibold tracking-[0.32em] text-chart-2/90"
      >
        THE AI LEARNING OPERATING SYSTEM
      </motion.span>

      <motion.h1
        style={headlineStyle}
        className="font-display mt-6 text-4xl font-medium tracking-tight text-transparent md:text-7xl"
      >
        <span className="bg-gradient-to-br from-slate-300 to-slate-500 bg-clip-text py-2">
          Every student
        </span>
        <br />
        <span className="grad-ink">learns differently.</span>
      </motion.h1>

      <motion.p
        style={subStyle}
        className="mt-6 max-w-xl text-balance text-base text-slate-400 md:text-lg"
      >
        Open Book measures how a student actually thinks — attention, memory, reasoning — then
        adapts the pace, difficulty, and explanations in real time.
      </motion.p>

      <motion.div style={ctaStyle} className="mt-10 flex flex-wrap items-center justify-center gap-4">
        <Link href="/student" className="btn btn-primary">
          Start learning smarter <Sparkles className="size-4" />
        </Link>
        <Link href="/teacher" className="btn btn-ghost">
          See the teacher view
        </Link>
      </motion.div>

      <motion.div
        style={ctaStyle}
        className="mt-10 flex items-center gap-6 text-sm text-slate-500"
      >
        <span className="inline-flex items-center gap-1.5">
          <Shield className="size-4" /> No setup to explore
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Zap className="size-4" /> Runs on GPT-class models
        </span>
      </motion.div>
    </div>
  );
}

function useRise(progress: MotionValue<number>, start: number, end: number, distance = 16) {
  const opacity = useTransform(progress, [start, end], [0, 1]);
  const y = useTransform(progress, [start, end], [distance, 0]);
  return { opacity, y };
}

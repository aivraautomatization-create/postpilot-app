"use client";

import { useRef, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { Canvas } from "@react-three/fiber";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";

import { cn } from "@/lib/utils";

const BookScene = dynamic(() => import("@/components/book/BookScene").then((m) => m.BookScene), {
  ssr: false,
});

function subscribeNever() {
  return () => {};
}

function getWebglSnapshot() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function getWebglServerSnapshot() {
  // Assume supported during SSR/prerender; corrected on hydration from the real client snapshot.
  return true;
}

function useWebglSupported() {
  return useSyncExternalStore(subscribeNever, getWebglSnapshot, getWebglServerSnapshot);
}

export function BookHeroContainer({
  children,
  className,
}: {
  /** Render prop — receives the live scroll progress (0 → 1) so overlay
   *  content can derive its own fade/rise transforms in sync with the book. */
  children: (progress: MotionValue<number>) => React.ReactNode;
  className?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const webglSupported = useWebglSupported();
  const reducedMotion = useReducedMotion();
  const showStaticFallback = !webglSupported || Boolean(reducedMotion);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const scrollHintOpacity = useTransform(scrollYProgress, [0, 0.06], [1, 0]);
  // Fed to the overlay's transforms when the 3D/scroll rig is skipped, so the
  // fully-open copy state renders immediately instead of staying invisible.
  const staticProgress = useMotionValue(0.92);

  return (
    <section
      ref={trackRef}
      className={cn("relative", showStaticFallback ? "h-screen" : "h-[260vh]", className)}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-background">
        <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(60%_50%_at_50%_38%,rgba(34,211,238,0.14),transparent_70%)]" />

        {!showStaticFallback && (
          <div className="absolute inset-0 z-10">
            <Canvas
              dpr={[1, 1.75]}
              gl={{ antialias: true, powerPreference: "high-performance" }}
              camera={{ position: [0, 1.05, 7.4], fov: 32 }}
            >
              <BookScene progress={scrollYProgress} />
            </Canvas>
          </div>
        )}

        {showStaticFallback && (
          <div className="absolute inset-0 z-10 flex items-center justify-center">
            <div className="relative h-[58vmin] w-[42vmin] max-w-[380px]">
              <div className="absolute inset-y-0 left-[38%] right-0 rounded-r-md bg-gradient-to-br from-slate-200 to-slate-300 shadow-2xl" />
              <div className="absolute inset-y-0 left-0 w-[42%] rounded-l-md bg-gradient-to-bl from-[#0b0f16] to-black shadow-[0_0_120px_-20px_rgba(34,211,238,0.55)]" />
              <div className="absolute inset-y-[6%] left-[38%] w-[3px] -translate-x-1/2 rounded-full bg-cyan-400 shadow-[0_0_30px_6px_rgba(34,211,238,0.8)]" />
            </div>
          </div>
        )}

        <div className="relative z-20 flex h-full w-full flex-col items-center justify-center px-6">
          {children(showStaticFallback ? staticProgress : scrollYProgress)}
        </div>

        {!showStaticFallback && (
          <motion.div
            style={{ opacity: scrollHintOpacity }}
            className="pointer-events-none absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 text-xs font-medium tracking-[0.3em] text-slate-500"
          >
            <span>SCROLL TO OPEN</span>
            <span className="h-8 w-px bg-gradient-to-b from-slate-500 to-transparent" />
          </motion.div>
        )}
      </div>
    </section>
  );
}

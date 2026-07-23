"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";

// Product-showcase section with a layered, parallaxing mockup.
// Pattern from 21st.dev "Section With Mockup", rethemed onto Open Book's
// tokens and generalized to render REAL product UI (mockup / secondary as
// nodes) instead of background images — a live preview, not a stock photo.

interface SectionWithMockupProps {
  eyebrow?: string;
  title: React.ReactNode;
  description: React.ReactNode;
  mockup: React.ReactNode; // front layer — the real component
  secondary?: React.ReactNode; // back layer — decorative echo
  reverseLayout?: boolean;
}

export function SectionWithMockup({
  eyebrow,
  title,
  description,
  mockup,
  secondary,
  reverseLayout = false,
}: SectionWithMockupProps) {
  const reduced = useReducedMotion();

  const container = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.18 } },
  };
  const item = {
    hidden: { opacity: 0, y: 44 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
  };

  return (
    <section className="relative py-20 md:py-28 overflow-hidden">
      <div className="max-w-6xl w-full px-5 sm:px-8 relative z-10 mx-auto">
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 gap-14 md:gap-10 items-center"
          variants={reduced ? undefined : container}
          initial={reduced ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
        >
          {/* Copy */}
          <motion.div
            className={`flex flex-col items-start gap-4 max-w-[540px] ${reverseLayout ? "md:col-start-2" : ""}`}
            variants={reduced ? undefined : item}
          >
            {eyebrow && <div className="eyebrow">{eyebrow}</div>}
            <h2 className="font-display text-[clamp(1.9rem,3.6vw,2.9rem)] font-semibold tracking-tight leading-[1.05]">
              {title}
            </h2>
            <p className="text-ink-soft text-[0.98rem] leading-relaxed">{description}</p>
          </motion.div>

          {/* Mockup */}
          <motion.div
            className={`relative mx-auto w-full max-w-[440px] ${reverseLayout ? "md:col-start-1 md:row-start-1" : ""}`}
            variants={reduced ? undefined : item}
          >
            {/* decorative back layer */}
            {secondary && (
              <motion.div
                className="absolute inset-0 rounded-[28px] border border-line bg-card z-0"
                style={{
                  left: reverseLayout ? "auto" : "-9%",
                  right: reverseLayout ? "-9%" : "auto",
                  top: "8%",
                  filter: "blur(1px)",
                }}
                initial={reduced ? false : { y: 0 }}
                whileInView={{ y: -22 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                viewport={{ once: true, amount: 0.5 }}
              >
                <div className="p-5 h-full opacity-60">{secondary}</div>
              </motion.div>
            )}

            {/* front glass card */}
            <motion.div
              className="relative z-10 glass rounded-[28px] p-5 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]"
              initial={reduced ? false : { y: 0 }}
              whileInView={{ y: secondary ? 22 : 0 }}
              transition={{ duration: 1.2, ease: "easeOut", delay: 0.1 }}
              viewport={{ once: true, amount: 0.5 }}
            >
              {mockup}
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* bottom hairline glow */}
      <div
        className="absolute w-full h-px bottom-0 left-0 z-0"
        style={{
          background:
            "radial-gradient(50% 50% at 50% 50%, color-mix(in srgb, var(--primary) 30%, transparent) 0%, transparent 100%)",
        }}
      />
    </section>
  );
}

export default SectionWithMockup;

/**
 * Fast sanity check for the assessment scoring engine — no DB, no network.
 * Run with:  npx tsx scripts/verify-scoring.ts
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { scoreClosed, profileToDirective, type Response } from "../lib/assessment/scoring";

const bank = JSON.parse(
  readFileSync(join(process.cwd(), "supabase/seed/assessment-baseline-v1.json"), "utf8")
);

function itemsOf(id: string) {
  return bank.modules.find((m: { id: string }) => m.id === id)?.items ?? [];
}

// Simulate a student who: aces comprehension, is overconfident on wrong
// numeracy answers, and is fast-but-drifting on focus.
const responses: Response[] = [];

// Comprehension: all correct
for (const it of itemsOf("comprehension"))
  responses.push({ item_id: it.id, answer: it.answer });

// Numeracy core: gets 2/4 wrong but says 90% confident → overconfident
for (const it of itemsOf("numeracy").filter((i: { stage: string }) => i.stage === "core")) {
  const wrong = (it.answer + 1) % 4;
  responses.push({ item_id: it.id, answer: wrong, confidence: 90 });
}
// → routes to support branch; answer those correctly
for (const it of itemsOf("numeracy").filter((i: { stage: string }) => i.stage === "support"))
  responses.push({ item_id: it.id, answer: it.answer });

// Focus: correct in first half, wrong in second half (drift), with timings
const focus = itemsOf("focus");
focus.forEach((it: { id: string; answer: number }, i: number) => {
  const firstHalf = i < focus.length / 2;
  responses.push({
    item_id: it.id,
    answer: firstHalf ? it.answer : (it.answer + 1) % 4,
    ms: 800 + i * 50,
  });
});

// Metacognition: middling (all 3s), with the reverse item
for (const it of itemsOf("metacognition"))
  responses.push({ item_id: it.id, answer: 3 });

const scores = scoreClosed(bank, responses);

const checks: [string, boolean][] = [
  ["comprehension == 100", scores.dimensions.comprehension === 100],
  ["numeracy routed to support", scores.meta.numeracy_branch === "support"],
  ["attention penalized for drift (<100)", scores.dimensions.attention < 100],
  ["metacognition mid-range (40-60)", scores.dimensions.metacognition_self_report >= 40 && scores.dimensions.metacognition_self_report <= 60],
  ["overconfident bias detected (>15)", (scores.calibration_bias ?? 0) > 15],
  ["math subject baseline present", typeof scores.subject_baselines.math === "number"],
  ["concept seeds harvested", scores.concept_seeds.length > 0],
  ["directive flags overconfidence", profileToDirective(scores).includes("overconfident")],
];

let ok = true;
for (const [label, pass] of checks) {
  console.log(`${pass ? "✅" : "❌"} ${label}`);
  if (!pass) ok = false;
}
console.log("\nSample directive:\n  " + profileToDirective(scores));
console.log(`\ncalibration_bias=${scores.calibration_bias}  attention=${scores.dimensions.attention}`);

if (!ok) {
  console.error("\n❌ scoring checks failed");
  process.exit(1);
}
console.log("\n✅ all scoring checks passed");

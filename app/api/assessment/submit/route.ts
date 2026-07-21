import { NextResponse } from "next/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { scoreClosed, profileToDirective, type Response } from "@/lib/assessment/scoring";

export const maxDuration = 60;

// Scores a completed baseline assessment. Closed items + timing + calibration
// are computed deterministically here (ASSESSMENT.md §4). Open items (ethics,
// creativity) would be graded by the LLM rubric when a key is set; the demo
// scores what it can and returns the profile + personalization directive.
export async function POST(req: Request) {
  const { responses } = (await req.json()) as { responses: Response[] };

  const bank = JSON.parse(
    readFileSync(
      join(process.cwd(), "supabase/seed/assessment-baseline-v1.json"),
      "utf8"
    )
  );

  const scores = scoreClosed(bank, responses);
  const directive = profileToDirective(scores);

  return NextResponse.json({
    dimensions: scores.dimensions,
    subjectBaselines: scores.subject_baselines,
    calibration: scores.calibration,
    calibrationBias: scores.calibration_bias,
    directive,
    conceptSeeds: scores.concept_seeds,
  });
}

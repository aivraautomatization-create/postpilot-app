// Deterministic scoring for the baseline Learning Profile Assessment.
// Closed items, timing metrics and calibration are computed here in code
// (free, instant). Open items (ethics, creativity) are graded by an LLM
// rubric in the submit route and merged in — see ASSESSMENT.md §3-4.

export type Response = {
  item_id: string;
  answer: number | boolean | string | string[];
  confidence?: number; // 0-100, only on confidence-tagged items
  ms?: number; // client-measured response time
};

type Item = {
  id: string;
  type: string;
  answer?: number | boolean | string;
  concept?: string;
  subject?: string;
  difficulty?: number;
  reverse?: boolean;
  facet?: string;
  stage?: string;
};

type Module = {
  id: string;
  dimension?: string | null;
  items?: Item[];
  routing?: {
    core_pool: string[];
    threshold_correct: number;
    if_at_or_above: string;
    if_below: string;
    hard_weight: number;
  };
  seeds_subject?: string;
};

export type Bank = { modules: Module[] };

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));
const pct = (correct: number, total: number) =>
  total === 0 ? 0 : Math.round((correct / total) * 100);

/** Score one module's closed items → 0-100 accuracy. */
function moduleAccuracy(mod: Module, byId: Map<string, Response>) {
  let correct = 0;
  let total = 0;
  for (const it of mod.items ?? []) {
    if (it.type !== "mcq" && it.type !== "true_false") continue;
    const r = byId.get(it.id);
    if (r === undefined) continue;
    total++;
    if (r.answer === it.answer) correct++;
  }
  return { correct, total, score: pct(correct, total) };
}

/** M4 numeracy: 2-stage adaptive, hard-branch answers weighted. */
function scoreNumeracy(mod: Module, byId: Map<string, Response>) {
  const routing = mod.routing!;
  const core = (mod.items ?? []).filter((i) => i.stage === "core");
  const coreCorrect = core.filter(
    (i) => byId.get(i.id)?.answer === i.answer
  ).length;
  const branch =
    coreCorrect >= routing.threshold_correct
      ? routing.if_at_or_above
      : routing.if_below;
  const branchItems = (mod.items ?? []).filter((i) => i.stage === branch);
  const w = branch === "hard" ? routing.hard_weight : 1;

  let earned = coreCorrect;
  let possible = core.length;
  for (const it of branchItems) {
    const answered = byId.has(it.id);
    if (!answered) continue;
    possible += w;
    if (byId.get(it.id)?.answer === it.answer) earned += w;
  }
  return { score: clamp(Math.round((earned / possible) * 100)), branch };
}

/** M2 focus: accuracy × consistency (second-half drift is penalized). */
function scoreAttention(mod: Module, byId: Map<string, Response>) {
  const items = mod.items ?? [];
  const answered = items.filter((i) => byId.has(i.id));
  const acc = pct(
    answered.filter((i) => byId.get(i.id)?.answer === i.answer).length,
    answered.length
  );
  const mid = Math.floor(items.length / 2);
  const half = (slice: Item[]) => {
    const a = slice.filter((i) => byId.has(i.id));
    return pct(a.filter((i) => byId.get(i.id)?.answer === i.answer).length, a.length);
  };
  const drift = Math.max(0, half(items.slice(0, mid)) - half(items.slice(mid)));
  const attention = clamp(Math.round(acc - drift * 0.5));

  const times = answered.map((i) => byId.get(i.id)!.ms ?? 0).filter((m) => m > 0);
  const median =
    times.length === 0
      ? null
      : times.sort((a, b) => a - b)[Math.floor(times.length / 2)];
  return { attention, median_ms: median };
}

/** Likert self-report → 0-100, reverse items flipped. */
function scoreMetacognition(mod: Module, byId: Map<string, Response>) {
  const items = mod.items ?? [];
  let sum = 0;
  let n = 0;
  for (const it of items) {
    const r = byId.get(it.id);
    if (r === undefined || typeof r.answer !== "number") continue;
    const v = it.reverse ? 6 - r.answer : r.answer; // 1-5 scale
    sum += v;
    n++;
  }
  return n === 0 ? 0 : clamp(Math.round(((sum / n - 1) / 4) * 100));
}

/** Calibration across all confidence-tagged items (D9 / ASSESSMENT §3). */
function scoreCalibration(bank: Bank, byId: Map<string, Response>) {
  const deltas: number[] = [];
  const signed: number[] = [];
  for (const mod of bank.modules) {
    for (const it of mod.items ?? []) {
      const r = byId.get(it.id);
      if (r === undefined || r.confidence === undefined) continue;
      if (it.answer === undefined) continue;
      const correct = r.answer === it.answer ? 100 : 0;
      deltas.push(Math.abs(r.confidence - correct));
      signed.push(r.confidence - correct); // + = overconfident
    }
  }
  if (deltas.length === 0) return { calibration: null, bias: null };
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  return {
    calibration: clamp(Math.round(100 - mean(deltas))),
    bias: Math.round(mean(signed)),
  };
}

export type ClosedScores = {
  dimensions: Record<string, number>;
  subject_baselines: Record<string, number>;
  calibration: number | null;
  calibration_bias: number | null;
  meta: { attention_median_ms: number | null; numeracy_branch: string | null };
  concept_seeds: { concept: string; correct: boolean; subject?: string }[];
};

/**
 * Score everything the code can score deterministically.
 * Open-item dimensions (ethical_reasoning, creativity) are filled in by the
 * caller after the LLM rubric pass.
 */
export function scoreClosed(bank: Bank, responses: Response[]): ClosedScores {
  const byId = new Map(responses.map((r) => [r.item_id, r]));
  const dimensions: Record<string, number> = {};
  const subject_baselines: Record<string, number> = {};
  const concept_seeds: ClosedScores["concept_seeds"] = [];
  let attention_median_ms: number | null = null;
  let numeracy_branch: string | null = null;

  for (const mod of bank.modules) {
    switch (mod.id) {
      case "focus": {
        if (!(mod.items ?? []).some((i) => byId.has(i.id))) break;
        const { attention, median_ms } = scoreAttention(mod, byId);
        dimensions.attention = attention;
        attention_median_ms = median_ms;
        break;
      }
      case "numeracy": {
        if (!(mod.items ?? []).some((i) => byId.has(i.id))) break;
        const { score, branch } = scoreNumeracy(mod, byId);
        dimensions.numeracy = score;
        subject_baselines.math = score;
        numeracy_branch = branch;
        break;
      }
      case "metacognition":
        if (!(mod.items ?? []).some((i) => byId.has(i.id))) break;
        dimensions.metacognition_self_report = scoreMetacognition(mod, byId);
        break;
      case "subjects": {
        const bySubject: Record<string, { c: number; t: number }> = {};
        for (const it of mod.items ?? []) {
          const r = byId.get(it.id);
          if (r === undefined || !it.subject) continue;
          bySubject[it.subject] ??= { c: 0, t: 0 };
          bySubject[it.subject].t++;
          if (r.answer === it.answer) bySubject[it.subject].c++;
        }
        for (const [subj, { c, t }] of Object.entries(bySubject))
          subject_baselines[subj] = pct(c, t);
        break;
      }
      case "ethics":
      case "creativity":
      case "memory_learn":
        break; // open items / stimulus — handled elsewhere
      default: {
        // Unanswered modules (quick variant, skips) must be absent, not 0 —
        // a 0 would wrongly trigger personalization rules for that dimension.
        const { score, total } = moduleAccuracy(mod, byId);
        if (mod.dimension && total > 0) dimensions[mod.dimension] = score;
      }
    }

    // Harvest concept-tagged closed items to seed concept_mastery.
    for (const it of mod.items ?? []) {
      if (!it.concept) continue;
      const r = byId.get(it.id);
      if (r === undefined || it.answer === undefined) continue;
      concept_seeds.push({
        concept: it.concept,
        correct: r.answer === it.answer,
        subject: it.subject,
      });
    }
  }

  const { calibration, bias } = scoreCalibration(bank, byId);
  return {
    dimensions,
    subject_baselines,
    calibration,
    calibration_bias: bias,
    meta: { attention_median_ms, numeracy_branch },
    concept_seeds,
  };
}

/**
 * Turn a scored profile into the personalization directive string that gets
 * injected into the lesson-generation and recommendation prompts (ASSESSMENT §5).
 */
export function profileToDirective(scores: ClosedScores): string {
  const d = scores.dimensions;
  const rules: string[] = [];
  if ((d.retention ?? 100) < 50)
    rules.push("shorter lessons and schedule a review 2 days later");
  if ((d.attention ?? 100) < 50)
    rules.push("chunk into 5-7 slide segments with a check between chunks");
  if ((d.comprehension ?? 100) < 55)
    rules.push("use simpler sentence structure and add a glossary per slide");
  if ((scores.calibration_bias ?? 0) > 15)
    rules.push("require a self-test before advancing (student is overconfident)");
  if ((scores.calibration_bias ?? 0) < -15)
    rules.push("open with an easy warm-up and emphasize correct answers (student is underconfident)");
  if ((d.ai_literacy ?? 100) < 50)
    rules.push("introduce an AI-basics micro-lesson before using the AI tutor");

  const dims = Object.entries(d)
    .map(([k, v]) => `${k} ${v}`)
    .join(", ");
  return `Student profile — ${dims}. Personalization: ${
    rules.length ? rules.join("; ") : "standard pacing, no special adjustments"
  }.`;
}

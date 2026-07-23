// Teacher-facing coaching playbook: given a student's whole profile, concrete
// things THIS teacher can do to reach them and move them forward. Rich baked
// content for the demo hero (Daniel); a heuristic generator for the rest of
// the roster. Live per-student path: generateTeacherCoaching in lib/ai.ts.

import { DEMO_CLASS_ANALYTICS } from "./demo-data";

export type CoachCategory =
  | "reach" // how to engage/motivate them
  | "instruction" // how to teach them
  | "assessment" // how to check & grade them
  | "grouping" // who to seat/pair them with
  | "conversation" // what to say in a 1:1
  | "watch"; // early-warning signs

export type CoachStrategy = {
  category: CoachCategory;
  title: string;
  detail: string; // the exact move the teacher makes
  rationale: string; // the profile signal it's based on
};

export type StudentCoaching = {
  studentId: string;
  headline: string;
  summary: string;
  strengths: string[];
  risks: string[];
  strategies: CoachStrategy[];
  oneOnOne: string[]; // talking points for a 1:1
  pairWith?: { name: string; why: string };
  earlyWarning: string[];
  hasFullProfile: boolean;
};

import type { IconName } from "@/components/Icon";

export const CATEGORY_META: Record<
  CoachCategory,
  { label: string; icon: IconName; color: string }
> = {
  reach: { label: "How to reach him", icon: "target", color: "#8b6fc9" },
  instruction: { label: "How to teach him", icon: "lessons", color: "#4169e1" },
  assessment: { label: "How to assess him", icon: "quiz", color: "#c98a3c" },
  grouping: { label: "Grouping", icon: "students", color: "#4a9d6b" },
  conversation: { label: "1:1 talking points", icon: "chat", color: "#3aa8a0" },
  watch: { label: "Watch for", icon: "warning", color: "#d9646b" },
};

// ── Rich, hand-built playbook for the demo hero ──────────────────────
const DANIEL_COACHING: StudentCoaching = {
  studentId: "s-daniel",
  hasFullProfile: true,
  headline: "A fast, confident thinker with a memory that leaks — stretch him, but make it stick.",
  summary:
    "Daniel's numeracy (88) and reasoning (73) are well ahead of the class, so he coasts through math and gets bored before mastery. The two things holding him back aren't ability — they're a low short-term retention (42), so gains evaporate within days, and an 18-point overconfidence gap that makes him stop reviewing the moment something 'feels' understood. His real weak spot is Programming (Loops 40, Functions 48). Your leverage: use his speed to push him harder, but engineer retrieval and spacing so it lasts, and use calibration feedback to keep him honest.",
  strengths: [
    "Numeracy 88 — formulas and multi-step math come easily",
    "Critical thinking 73 & ethics 78 — strong at reasoning and discussion",
    "Attention 71 — focuses well in short bursts",
  ],
  risks: [
    "Retention 42 — forgets quickly; last week's mastery leaks away",
    "Overconfident +18 — stops short of mastery because it 'feels' done",
    "Programming 40–48 — the one subject genuinely behind, and slipping",
  ],
  strategies: [
    {
      category: "reach",
      title: "Give him the harder version by default",
      detail:
        "Hand Daniel the extension/challenge problem instead of the standard set in Math, and let him test out of content he's already mastered. Frame it as 'you've earned the harder track.'",
      rationale: "Numeracy 88 + boredom risk — under-challenge is his main disengagement trigger.",
    },
    {
      category: "reach",
      title: "Make his Programming gap a concrete, winnable goal",
      detail:
        "Don't let 'I'm good at CS because I'm good at math' ride. Name one target — 'predict whether any loop terminates by Friday' — so the weak area feels like a solvable challenge, not a verdict.",
      rationale: "High self-image + real Programming gap (Loops 40) — he needs a specific, beatable objective.",
    },
    {
      category: "instruction",
      title: "Teach less, retrieve more",
      detail:
        "For Daniel, spend class time on frequent low-stakes recall, not re-explanation. Open each lesson with a 2-minute 'what did we do last time?' cold write before any new content.",
      rationale: "Retention 42 — re-reading and re-teaching don't stick for him; active retrieval does.",
    },
    {
      category: "instruction",
      title: "Anchor every abstraction in a worked example first",
      detail:
        "Lead with a concrete traced example (e.g. run one loop line-by-line, or show return-vs-print side by side) before the general rule. Give him a glossary card for CS terms.",
      rationale: "Comprehension 55 — he follows concrete worked examples far better than dense definitions.",
    },
    {
      category: "assessment",
      title: "Make him commit an answer before you reveal",
      detail:
        "When you cold-call Daniel, ask for his answer AND a confidence (1–5) before you confirm. Then show the gap. Do this until his confidence tracks his accuracy.",
      rationale: "Overconfidence +18 — calibration only improves when he faces a committed answer being wrong.",
    },
    {
      category: "assessment",
      title: "Never let a topic go a week untested",
      detail:
        "Schedule a 3-question spaced check 2 days and 7 days after each new concept — especially Programming. Put it on his plan, not just the class's.",
      rationale: "Retention 42 — the forgetting curve is steep for him; spacing is the fix.",
    },
    {
      category: "grouping",
      title: "Pair him to learn CS and to teach math",
      detail:
        "Seat him with Amara for the Programming module (she's your strongest coder) so he gets peer modeling. Separately, have him teach a derivatives mini-lesson to a struggling peer.",
      rationale: "Teaching math (his strength) cements it via the Feynman effect; being the learner in CS reduces his overconfidence there.",
    },
    {
      category: "conversation",
      title: "Lead with the strength, then show him the data",
      detail:
        "Open with the numeracy win, then pull up his calibration chart: 'Your gut runs ~18 points ahead of your score — let's close that gap, and it'll carry every subject.' Make the retention number visible so he buys into spacing.",
      rationale: "He responds to evidence and challenge, not to being told to 'study more.'",
    },
  ],
  oneOnOne: [
    "Affirm first: his math reasoning is genuinely ahead of the class.",
    "Name the overconfidence gently, with the number: gut ~18 pts above score.",
    "Set one Programming goal for the fortnight and write it down together.",
    "Show the retention data so spaced review is his idea, not your rule.",
    "Agree a signal for when he's bored — so he asks for the harder task instead of coasting.",
  ],
  pairWith: {
    name: "Amara Okafor",
    why: "Class's strongest coder (Programming 91) — peer modeling for Daniel's weakest subject, while he can reciprocate in math.",
  },
  earlyWarning: [
    "Programming average dips below 40 — escalate to a targeted intervention.",
    "Quiz confidence stays >15 pts above score across 3 checks — calibration isn't improving.",
    "Skips two spaced reviews in a row — retention gains are about to evaporate.",
    "Goes quiet in Math — usually means he's bored, not stuck; offer the harder track.",
  ],
};

// ── Heuristic playbook for roster students without a full profile ────
function heuristicCoaching(student: {
  id: string;
  name: string;
  avg: number;
  trend: "up" | "down";
  risk: boolean;
}): StudentCoaching {
  const first = student.name.split(" ")[0];
  const strategies: CoachStrategy[] = [];

  if (student.risk) {
    strategies.push(
      {
        category: "reach",
        title: "Short, frequent wins",
        detail: `Break work into small chunks and acknowledge each completion — ${first} needs momentum before challenge.`,
        rationale: `At-risk with a ${student.trend === "down" ? "falling" : "flat"} trend — confidence is fragile.`,
      },
      {
        category: "instruction",
        title: "Scaffold heavily, then fade",
        detail: `Provide worked examples and sentence starters; remove supports only once ${first} succeeds twice unaided.`,
        rationale: "Below-target average — needs modeling before independent practice.",
      },
      {
        category: "conversation",
        title: "Check in early and privately",
        detail: `A 2-minute private check-in this week: ask what's getting in the way, not just about grades.`,
        rationale: "Falling trend often signals a non-academic barrier worth surfacing.",
      },
      {
        category: "watch",
        title: "Flag missed work fast",
        detail: `If ${first} misses two assignments, contact home the same week — don't let the gap compound.`,
        rationale: "At-risk students slip fastest when small gaps go unaddressed.",
      }
    );
  } else if (student.avg >= 85) {
    strategies.push(
      {
        category: "reach",
        title: "Offer the stretch track",
        detail: `Give ${first} extension problems and the option to test out of mastered content.`,
        rationale: "High average — under-challenge is the main risk.",
      },
      {
        category: "grouping",
        title: "Use as a peer explainer",
        detail: `Have ${first} teach a mini-lesson — it deepens mastery and helps the class.`,
        rationale: "Strong performer — teaching cements learning (Feynman effect).",
      },
      {
        category: "assessment",
        title: "Push toward transfer",
        detail: `Set questions that apply the concept to a new context, not just repeat it.`,
        rationale: "Already fluent on standard items — growth is in transfer.",
      }
    );
  } else {
    strategies.push(
      {
        category: "instruction",
        title: "Target the specific gaps",
        detail: `Use ${first}'s quiz data to re-teach only the missed concepts, not the whole unit.`,
        rationale: "Mid-range average — efficiency comes from precision, not repetition.",
      },
      {
        category: "assessment",
        title: "Space the reviews",
        detail: `Re-test key concepts a few days later so they consolidate.`,
        rationale: "Steady progress — spacing converts short-term gains into retention.",
      },
      {
        category: "reach",
        title: "Build on the upward trend",
        detail: `Name ${first}'s recent improvement explicitly to reinforce the momentum.`,
        rationale: `${student.trend === "up" ? "Rising trend" : "Room to grow"} — recognition sustains effort.`,
      }
    );
  }

  return {
    studentId: student.id,
    hasFullProfile: false,
    headline: student.risk
      ? `${first} is at risk and needs early, structured support.`
      : student.avg >= 85
      ? `${first} is thriving — keep the challenge high.`
      : `${first} is progressing steadily — target the gaps to accelerate.`,
    summary: `This playbook is derived from ${first}'s class averages and trend. Ask ${first} to complete the Brain Profile assessment to unlock cognitive-level coaching (retention, attention, calibration, and per-concept strategies).`,
    strengths: student.avg >= 85 ? ["Consistently high performance"] : student.trend === "up" ? ["Improving trend"] : ["Attending and submitting work"],
    risks: student.risk ? ["Below-target average", "Falling trend"] : student.avg < 70 ? ["Specific concept gaps"] : ["Risk of plateau without challenge"],
    strategies,
    oneOnOne: [
      `Open with something ${first} is doing well.`,
      "Ask one open question about what's hard right now.",
      "Agree a single, concrete goal for the next two weeks.",
    ],
    earlyWarning: student.risk
      ? ["Two missed assignments in a week", "Average drops further", "Withdrawn in class"]
      : ["Average stalls for 3 weeks", "Stops attempting the harder work"],
  };
}

export function getCoaching(studentId: string): StudentCoaching | null {
  if (studentId === "s-daniel") return DANIEL_COACHING;
  const s = DEMO_CLASS_ANALYTICS.roster.find((r) => r.id === studentId);
  if (!s) return null;
  return heuristicCoaching(s);
}

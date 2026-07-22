// Playable version of the Loops study-plan drill (lib/study-plan.ts, Loops
// action #2). The student commits "Stops / Infinite" BEFORE the answer reveals —
// preserving effortful retrieval (the whole point is NOT to do the thinking for
// them, just to make the rep frictionless to start).

export type LoopItem = {
  id: string;
  code: string; // shown as a code block
  answer: "stops" | "infinite";
  runs?: number; // number of times the body runs, when it stops
  explain: string; // shown after the student commits
};

export const LOOP_DRILL: { concept: string; items: LoopItem[] } = {
  concept: "Loops",
  items: [
    {
      id: "d1",
      code: "i = 5\nwhile i > 0:\n    i -= 1",
      answer: "stops",
      runs: 5,
      explain: "i counts down 5→4→3→2→1→0; at 0 the condition i > 0 is false. Runs 5 times.",
    },
    {
      id: "d2",
      code: "i = 1\nwhile i > 0:\n    i += 1",
      answer: "infinite",
      explain: "i only grows, so i > 0 is always true. The update pushes it the wrong way — infinite.",
    },
    {
      id: "d3",
      code: "for i in range(1, 5):\n    print(i)",
      answer: "stops",
      runs: 4,
      explain: "range(1, 5) is 1, 2, 3, 4 — the end is exclusive. Runs 4 times.",
    },
    {
      id: "d4",
      code: "x = 10\nwhile x != 3:\n    x -= 2",
      answer: "infinite",
      runs: undefined,
      explain: "x goes 10, 8, 6, 4, 2, 0, -2… and skips 3 entirely, so x != 3 never becomes false — infinite.",
    },
    {
      id: "d5",
      code: "for i in range(0, 20, 5):\n    print(i)",
      answer: "stops",
      runs: 4,
      explain: "range(0, 20, 5) is 0, 5, 10, 15 — stops before 20. Runs 4 times.",
    },
    {
      id: "d6",
      code: "n = 8\nwhile n > 1:\n    n //= 2",
      answer: "stops",
      runs: 3,
      explain: "n halves 8→4→2→1; at 1 the condition n > 1 is false. Runs 3 times.",
    },
  ],
};

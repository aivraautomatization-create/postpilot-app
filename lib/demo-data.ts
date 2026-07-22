// Rich seeded data so the entire app renders and demos without any backend.
// Mirrors the shapes the Supabase tables would return (ARCHITECTURE.md §5).

export type Student = {
  id: string;
  name: string;
  email: string;
  avatar: string; // emoji, keeps it dependency-free
  grade: string;
};

export type CognitiveProfile = {
  studentId: string;
  dimensions: {
    retention: number;
    attention: number;
    processing_speed: number;
    comprehension: number;
    numeracy: number;
    critical_thinking: number;
    ethical_reasoning: number;
    metacognition_self_report: number;
    ai_literacy: number;
  };
  subjectBaselines: { math: number; science: number; language: number };
  calibration: number;
  calibrationBias: number; // + overconfident
};

export type Mastery = { subject: string; concept: string; mastery: number };

export type Slide = { title: string; bullets: string[]; speaker_notes: string };
export type QuizQuestion = {
  id: string;
  type: "mcq" | "true_false" | "open";
  prompt: string;
  choices?: string[];
  answer?: number | boolean | string;
  concept: string;
  difficulty: number;
};

export type Lesson = {
  id: string;
  subject: string;
  title: string;
  status: "processing" | "ready" | "failed";
  difficulty: string;
  summary: string;
  keyConcepts: string[];
  slides: Slide[];
  quiz: QuizQuestion[];
  durationMin: number;
};

export type Recommendation = {
  action: "advance" | "practice" | "review";
  lessonTitle: string;
  reason: string;
};

export const DEMO_TEACHER = { name: "Ms. Carter", avatar: "👩🏽‍🏫", school: "Northgate High" };

export const DEMO_STUDENTS: Student[] = [
  { id: "s-daniel", name: "Daniel Rivera", email: "daniel@demo.school", avatar: "🧑🏻‍💻", grade: "Grade 10" },
  { id: "s-amara", name: "Amara Okafor", email: "amara@demo.school", avatar: "👩🏾‍🎓", grade: "Grade 10" },
  { id: "s-leo", name: "Leo Zhang", email: "leo@demo.school", avatar: "🧑🏻‍🎓", grade: "Grade 10" },
  { id: "s-sofia", name: "Sofia Marino", email: "sofia@demo.school", avatar: "👩🏼‍🎓", grade: "Grade 10" },
  { id: "s-noah", name: "Noah Bennett", email: "noah@demo.school", avatar: "🧑🏽‍🎓", grade: "Grade 10" },
  { id: "s-priya", name: "Priya Nair", email: "priya@demo.school", avatar: "👩🏽‍🎓", grade: "Grade 10" },
];

export const DEMO_PROFILE: CognitiveProfile = {
  studentId: "s-daniel",
  dimensions: {
    retention: 42,
    attention: 71,
    processing_speed: 64,
    comprehension: 55,
    numeracy: 88,
    critical_thinking: 73,
    ethical_reasoning: 78,
    metacognition_self_report: 50,
    ai_literacy: 60,
  },
  subjectBaselines: { math: 88, science: 67, language: 80 },
  calibration: 61,
  calibrationBias: 18,
};

export const DEMO_MASTERY: Mastery[] = [
  { subject: "Math", concept: "Derivatives", mastery: 92 },
  { subject: "Math", concept: "Linear equations", mastery: 84 },
  { subject: "Physics", concept: "Newton's laws", mastery: 67 },
  { subject: "Physics", concept: "Energy & work", mastery: 61 },
  { subject: "Biology", concept: "Cell structure", mastery: 80 },
  { subject: "Programming", concept: "Loops", mastery: 40 },
  { subject: "Programming", concept: "Functions", mastery: 48 },
  { subject: "Language", concept: "Essay structure", mastery: 80 },
];

export const DEMO_RECOMMENDATION: Recommendation = {
  action: "review",
  lessonTitle: "Loops",
  reason:
    "You scored 40% on the last Programming quiz, missing every question about loop termination. Because your profile also shows lower short-term retention, Open Book is reopening Loops at the slide where you got stuck and will re-test you in 2 days rather than pushing ahead.",
};

const DERIVATIVES_QUIZ: QuizQuestion[] = [
  { id: "q1", type: "mcq", prompt: "The derivative measures…", choices: ["The area under a curve", "The instantaneous rate of change", "The average value of a function", "The maximum of a function"], answer: 1, concept: "definition", difficulty: 1 },
  { id: "q2", type: "mcq", prompt: "What is the derivative of f(x) = x³?", choices: ["3x", "x²", "3x²", "x³/3"], answer: 2, concept: "power-rule", difficulty: 1 },
  { id: "q3", type: "true_false", prompt: "The derivative of a constant is always zero.", answer: true, concept: "constant-rule", difficulty: 1 },
  { id: "q4", type: "mcq", prompt: "At a local maximum of a smooth function, the derivative is…", choices: ["Positive", "Negative", "Zero", "Undefined"], answer: 2, concept: "critical-points", difficulty: 2 },
  { id: "q5", type: "open", prompt: "In your own words, explain what f'(x) tells you about the graph of f at a point.", concept: "conceptual-understanding", difficulty: 2 },
];

export const DEMO_LESSONS: Lesson[] = [
  {
    id: "l-derivatives",
    subject: "Math",
    title: "Introduction to Derivatives",
    status: "ready",
    difficulty: "Intermediate",
    durationMin: 18,
    summary:
      "A derivative measures how fast a quantity changes at an instant — the slope of a curve at a single point. This lesson builds intuition from average rate of change to the instantaneous rate, introduces the power rule, and connects derivatives to the shape of a graph (where it rises, falls, and turns).",
    keyConcepts: ["Rate of change", "Slope of a tangent", "The power rule", "Critical points", "Reading a graph"],
    slides: [
      { title: "What is a derivative?", bullets: ["A derivative is an instantaneous rate of change", "Geometrically: the slope of the tangent line at a point", "Written f'(x) or dy/dx"], speaker_notes: "Anchor this in a real image: a speedometer shows the derivative of distance — your speed right now, not your average." },
      { title: "From average to instant", bullets: ["Average rate = rise over run between two points", "Bring the two points together → the gap shrinks to zero", "The limit of that process is the derivative"], speaker_notes: "Use the secant-to-tangent animation idea: two points on a curve sliding together." },
      { title: "The power rule", bullets: ["For f(x) = xⁿ, the derivative is n·xⁿ⁻¹", "Example: x³ → 3x²", "The exponent 'comes down' and drops by one"], speaker_notes: "Have students derive x², x³, x⁴ themselves to feel the pattern." },
      { title: "Derivatives describe shape", bullets: ["f' > 0 → the graph is rising", "f' < 0 → the graph is falling", "f' = 0 → a peak, valley, or flat point"], speaker_notes: "Tie back to critical points — this is why the derivative finds maxima and minima." },
      { title: "Why it matters", bullets: ["Physics: velocity is the derivative of position", "Economics: marginal cost is a derivative", "AI: gradient descent follows derivatives downhill"], speaker_notes: "The gradient-descent link previews how the models in this very app learn." },
    ],
    quiz: DERIVATIVES_QUIZ,
  },
  {
    id: "l-loops",
    subject: "Programming",
    title: "Loops",
    status: "ready",
    difficulty: "Beginner",
    durationMin: 14,
    summary:
      "Loops let a program repeat work without repeating code. This lesson covers the for-loop and while-loop, the anatomy of a loop (start, condition, update), and the single most common bug — the loop that never ends.",
    keyConcepts: ["for vs while", "Loop conditions", "Termination", "Off-by-one errors", "Iterating a list"],
    slides: [
      { title: "Why loops exist", bullets: ["Do the same step many times without copy-paste", "The computer tracks where it is for you", "Fewer lines, fewer mistakes"], speaker_notes: "Show the 'print 1..100' by hand vs. a 3-line loop." },
      { title: "Anatomy of a loop", bullets: ["Start: where the counter begins", "Condition: keep going while this is true", "Update: how the counter changes each round"], speaker_notes: "This three-part structure is where termination bugs hide." },
      { title: "for vs while", bullets: ["for: when you know how many times", "while: when you loop until something changes", "Both can express the same thing"], speaker_notes: "" },
      { title: "The infinite loop", bullets: ["If the condition never becomes false, the loop never stops", "Usually the update step is missing or wrong", "This is the #1 beginner bug"], speaker_notes: "Daniel's quiz shows this is exactly where he struggled — spend time here." },
    ],
    quiz: [
      { id: "lq1", type: "mcq", prompt: "Which loop is best when you know exactly how many times to repeat?", choices: ["while", "for", "if", "switch"], answer: 1, concept: "for-vs-while", difficulty: 1 },
      { id: "lq2", type: "mcq", prompt: "An infinite loop usually happens because…", choices: ["The list is empty", "The condition never becomes false", "The variable is a string", "The code has a comment"], answer: 1, concept: "termination", difficulty: 2 },
      { id: "lq3", type: "true_false", prompt: "A for-loop can iterate over the items of a list.", answer: true, concept: "iteration", difficulty: 1 },
      { id: "lq4", type: "open", prompt: "Describe one way to make sure a while-loop eventually stops.", concept: "termination", difficulty: 2 },
    ],
  },
  {
    id: "l-newton",
    subject: "Physics",
    title: "Newton's Laws of Motion",
    status: "ready",
    difficulty: "Intermediate",
    durationMin: 20,
    summary:
      "Three laws that explain almost all everyday motion: inertia, F = ma, and action–reaction. This lesson connects each law to situations students already know — seatbelts, pushing a cart, and a rocket launch.",
    keyConcepts: ["Inertia", "F = ma", "Action–reaction", "Net force", "Mass vs weight"],
    slides: [
      { title: "First law: inertia", bullets: ["Objects keep doing what they're doing", "…unless a net force acts on them", "Seatbelts exist because of this law"], speaker_notes: "" },
      { title: "Second law: F = ma", bullets: ["Force equals mass times acceleration", "Same push, heavier object → less acceleration", "The most useful equation in mechanics"], speaker_notes: "" },
      { title: "Third law: action–reaction", bullets: ["Every force has an equal, opposite partner", "A rocket pushes gas down; gas pushes rocket up", "The two forces act on different objects"], speaker_notes: "" },
      { title: "Putting it together", bullets: ["Add forces to get the net force", "Net force decides the acceleration", "No net force → constant velocity"], speaker_notes: "" },
      { title: "Mass vs weight", bullets: ["Mass: how much stuff (kg)", "Weight: gravity's pull on that mass (N)", "Your mass on the Moon is the same; your weight isn't"], speaker_notes: "" },
    ],
    quiz: [
      { id: "nq1", type: "mcq", prompt: "A book rests on a table and stays still. This is an example of…", choices: ["The first law", "The second law", "The third law", "None of them"], answer: 0, concept: "inertia", difficulty: 1 },
      { id: "nq2", type: "mcq", prompt: "Push twice as hard on the same cart. The acceleration…", choices: ["Halves", "Stays the same", "Doubles", "Becomes zero"], answer: 2, concept: "f-ma", difficulty: 2 },
      { id: "nq3", type: "true_false", prompt: "Action and reaction forces act on the same object.", answer: false, concept: "action-reaction", difficulty: 2 },
      { id: "nq4", type: "open", prompt: "Give an everyday example of Newton's third law and name the two forces.", concept: "action-reaction", difficulty: 2 },
    ],
  },
];

// Teacher analytics — class snapshot
export const DEMO_CLASS_ANALYTICS = {
  averageScore: 74,
  completionRate: 81,
  atRisk: 2,
  topPerformers: 3,
  scoreTrend: [
    { week: "W1", score: 61 }, { week: "W2", score: 64 }, { week: "W3", score: 63 },
    { week: "W4", score: 69 }, { week: "W5", score: 72 }, { week: "W6", score: 71 },
    { week: "W7", score: 74 },
  ],
  subjectStrength: [
    { subject: "Math", score: 82 },
    { subject: "Physics", score: 68 },
    { subject: "Biology", score: 77 },
    { subject: "Programming", score: 58 },
    { subject: "Language", score: 79 },
  ],
  weakTopics: ["Loop termination", "Energy & work", "Probability", "Essay thesis"],
  strongTopics: ["Derivatives", "Cell structure", "Grammar", "Newton's 1st law"],
  roster: DEMO_STUDENTS.map((s, i) => ({
    ...s,
    avg: [88, 91, 59, 84, 47, 86][i],
    trend: ["up", "up", "down", "up", "down", "up"][i] as "up" | "down",
    risk: [false, false, true, false, true, false][i],
  })),
};

export function lessonById(id: string) {
  return DEMO_LESSONS.find((l) => l.id === id);
}

export function studentById(id: string) {
  return DEMO_STUDENTS.find((s) => s.id === id);
}

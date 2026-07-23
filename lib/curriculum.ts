// Curriculum: teacher-authored modules that students enter. Each module holds
// content items of four kinds — video, textbook, assignment, practice test.
// Demo data below; a real build would persist these to Supabase (modules +
// module_items tables) and gate editing behind the teacher role.

export type ContentType = "video" | "textbook" | "assignment" | "practice_test";

export type ContentItem = {
  id: string;
  type: ContentType;
  title: string;
  meta: string; // short line: duration / pages / due date / question count
  description?: string;
  youtubeId?: string; // video — embedded player
  url?: string; // textbook / external link
  dueDate?: string; // assignment
  questions?: number; // practice test
  quizLessonId?: string; // practice test → an existing quiz route
  completed?: boolean; // student progress (demo)
};

export type Module = {
  id: string;
  subject: string;
  title: string;
  description: string;
  order: number;
  items: ContentItem[];
};

import type { IconName } from "@/components/Icon";

export const CONTENT_META: Record<
  ContentType,
  { label: string; plural: string; icon: IconName; color: string; action: string }
> = {
  video: { label: "Video", plural: "Videos", icon: "play", color: "#d9646b", action: "Watch" },
  textbook: { label: "Textbook", plural: "Textbooks", icon: "lessons", color: "#4169e1", action: "Read" },
  assignment: { label: "Assignment", plural: "Assignments", icon: "pencil", color: "#c98a3c", action: "Open" },
  practice_test: { label: "Practice test", plural: "Practice tests", icon: "quiz", color: "#4a9d6b", action: "Start" },
};

export const SUBJECT_COLORS: Record<string, string> = {
  Math: "#4169e1",
  Physics: "#22b6c9",
  Biology: "#35b28f",
  Programming: "#c98a3c",
  Language: "#8b6fc9",
  "Computer Science": "#c98a3c",
};

export const DEMO_MODULES: Module[] = [
  {
    id: "m-derivatives",
    subject: "Math",
    title: "Calculus I — Derivatives",
    description:
      "Build intuition for instantaneous rate of change, master the power rule, and connect derivatives to the shape of a graph.",
    order: 1,
    items: [
      {
        id: "c-d1",
        type: "video",
        title: "The essence of calculus",
        meta: "17 min · 3Blue1Brown",
        description: "A visual introduction to derivatives and integrals as two sides of the same idea.",
        youtubeId: "WUvTyaaNkzM",
        completed: true,
      },
      {
        id: "c-d2",
        type: "textbook",
        title: "Rates of Change & Tangent Lines",
        meta: "Chapter 2.1 · 14 pages",
        description: "Reading on average vs. instantaneous rate of change, worked examples, and the limit definition.",
        url: "https://openstax.org/books/calculus-volume-1/pages/2-1-a-preview-of-calculus",
        completed: true,
      },
      {
        id: "c-d3",
        type: "assignment",
        title: "Derivative Worksheet 1 — the Power Rule",
        meta: "8 problems · due Friday",
        description: "Differentiate 8 polynomials using the power rule; show each step. Submit a photo or PDF of your work.",
        dueDate: "Fri",
      },
      {
        id: "c-d4",
        type: "practice_test",
        title: "Derivatives — adaptive check",
        meta: "5 questions · mixed format",
        description: "A short adaptive quiz. Your score updates your knowledge map and next-step recommendation.",
        questions: 5,
        quizLessonId: "l-derivatives",
      },
    ],
  },
  {
    id: "m-programming",
    subject: "Programming",
    title: "Programming I — Loops & Functions",
    description:
      "The two building blocks of every program: repeating work with loops, and packaging work into reusable functions.",
    order: 2,
    items: [
      {
        id: "c-p1",
        type: "video",
        title: "Learn Python — Loops & Functions",
        meta: "Full course · freeCodeCamp",
        description: "A beginner-friendly walkthrough of for/while loops and defining functions in Python.",
        youtubeId: "rfscVS0vtbw",
        completed: true,
      },
      {
        id: "c-p2",
        type: "textbook",
        title: "Iteration & Functions",
        meta: "Ch. 5 & 4 · Python for Everybody",
        description: "Reading on loop patterns, termination, parameters vs. arguments, and return values.",
        url: "https://www.py4e.com/html3/05-iterations",
      },
      {
        id: "c-p3",
        type: "assignment",
        title: "Build a Number-Guessing Game",
        meta: "1 program · due next Wed",
        description: "Write a program that loops until the user guesses a secret number, giving higher/lower hints. Uses a while loop and a function.",
        dueDate: "Wed",
      },
      {
        id: "c-p4",
        type: "practice_test",
        title: "Loops — concept check",
        meta: "4 questions · targets termination",
        description: "Quick check on for-vs-while and loop termination — the exact concepts flagged in your study plan.",
        questions: 4,
        quizLessonId: "l-loops",
      },
    ],
  },
  {
    id: "m-newton",
    subject: "Physics",
    title: "Mechanics — Newton's Laws",
    description:
      "Inertia, F = ma, and action–reaction — the three laws that explain almost all everyday motion.",
    order: 3,
    items: [
      {
        id: "c-n1",
        type: "video",
        title: "Newton's Laws — Crash Course Physics",
        meta: "11 min · Crash Course",
        description: "All three laws with real-world examples, from seatbelts to rockets.",
        youtubeId: "kKKM8Y-u7ds",
      },
      {
        id: "c-n2",
        type: "textbook",
        title: "Newton's Laws of Motion",
        meta: "Chapter 4 · OpenStax Physics",
        description: "Reading on net force, mass vs. weight, and identifying third-law force pairs.",
        url: "https://openstax.org/books/university-physics-volume-1/pages/5-introduction",
      },
      {
        id: "c-n3",
        type: "assignment",
        title: "Free-Body Diagram Set",
        meta: "6 diagrams · due Monday",
        description: "Draw and label the free-body diagram for 6 scenarios, naming every third-law force pair.",
        dueDate: "Mon",
      },
      {
        id: "c-n4",
        type: "practice_test",
        title: "Newton's Laws — quiz",
        meta: "4 questions · mixed format",
        description: "Check your grasp of all three laws, including the action–reaction pairs many students mix up.",
        questions: 4,
        quizLessonId: "l-newton",
      },
    ],
  },
];

export function moduleById(id: string) {
  return DEMO_MODULES.find((m) => m.id === id);
}

export function countByType(items: ContentItem[]) {
  return items.reduce(
    (acc, it) => ((acc[it.type] = (acc[it.type] ?? 0) + 1), acc),
    {} as Record<ContentType, number>
  );
}

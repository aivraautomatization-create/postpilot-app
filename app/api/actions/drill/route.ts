import { NextResponse } from "next/server";
import { recordDrillCompletion } from "@/lib/store";

type Body = { studentId: string; concept: string; score: number };

// Records a completed drill into the shared store: updates mastery (EWMA),
// logs an activity event, and auto-queues a spaced review. This is the write
// that closes the loop from the student's action into the teacher's view.
export async function POST(req: Request) {
  const { studentId, concept, score } = (await req.json()) as Body;

  if (!studentId || !concept || typeof score !== "number") {
    return NextResponse.json({ error: "studentId, concept and score are required" }, { status: 400 });
  }

  const result = recordDrillCompletion({
    studentId,
    concept,
    score: Math.max(0, Math.min(100, score)),
    now: Date.now(),
  });

  return NextResponse.json(result);
}

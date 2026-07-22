import { notFound } from "next/navigation";
import { StudentCoachingView } from "@/components/StudentCoachingView";
import { getCoaching } from "@/lib/teacher-coaching";
import { DEMO_CLASS_ANALYTICS, DEMO_PROFILE } from "@/lib/demo-data";
import { getMastery, getEvents, getScheduledReviews } from "@/lib/store";

// Reads the shared store per request so a drill the student just completed
// shows up here — the teacher side of the closed loop.
export const dynamic = "force-dynamic";

export default async function TeacherStudentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const student = DEMO_CLASS_ANALYTICS.roster.find((r) => r.id === id);
  const coaching = getCoaching(id);
  if (!student || !coaching) notFound();

  const isDaniel = id === "s-daniel";

  return (
    <StudentCoachingView
      student={student}
      coaching={coaching}
      profile={isDaniel ? DEMO_PROFILE : undefined}
      mastery={isDaniel ? getMastery(id) : undefined}
      events={isDaniel ? getEvents(id) : []}
      reviews={isDaniel ? getScheduledReviews(id) : []}
    />
  );
}

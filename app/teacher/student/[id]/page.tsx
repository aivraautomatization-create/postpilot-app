import { notFound } from "next/navigation";
import { StudentCoachingView } from "@/components/StudentCoachingView";
import { getCoaching } from "@/lib/teacher-coaching";
import { DEMO_CLASS_ANALYTICS, DEMO_PROFILE, DEMO_MASTERY } from "@/lib/demo-data";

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
      mastery={isDaniel ? DEMO_MASTERY : undefined}
    />
  );
}

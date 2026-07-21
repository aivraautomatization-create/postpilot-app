import { CurriculumBrowser } from "@/components/CurriculumBrowser";

export default async function CurriculumPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  return <CurriculumBrowser role={role === "teacher" ? "teacher" : "student"} />;
}

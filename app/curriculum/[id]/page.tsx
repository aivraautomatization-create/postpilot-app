import { notFound } from "next/navigation";
import { ModuleViewer } from "@/components/ModuleViewer";
import { moduleById } from "@/lib/curriculum";

export default async function ModulePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ role?: string }>;
}) {
  const { id } = await params;
  const { role } = await searchParams;
  const mod = moduleById(id);
  if (!mod) notFound();
  return <ModuleViewer module={mod} role={role === "teacher" ? "teacher" : "student"} />;
}

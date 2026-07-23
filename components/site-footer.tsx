import { BookOpen } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 py-10 text-sm text-slate-500 md:flex-row md:justify-between">
        <span className="flex items-center gap-2 text-slate-400">
          <BookOpen className="size-4 text-cyan-400" />
          Open Book
        </span>
        <span>The AI learning operating system for schools.</span>
      </div>
    </footer>
  );
}

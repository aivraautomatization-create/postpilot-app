import { BookOpen } from "lucide-react";

import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-border/60 bg-background/50 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <a href="#" className="flex items-center gap-2 text-sm font-semibold text-slate-200">
          <BookOpen className="size-4 text-cyan-400" />
          Open Book
        </a>

        <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
          <a href="#how-it-works" className="transition-colors hover:text-slate-200">
            How it works
          </a>
          <a href="#features" className="transition-colors hover:text-slate-200">
            What it does
          </a>
        </nav>

        <Button size="sm" className="hidden md:inline-flex">
          Open the book
        </Button>
      </div>
    </header>
  );
}

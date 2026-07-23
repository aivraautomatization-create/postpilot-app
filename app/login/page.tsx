"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Wordmark } from "@/components/Logo";
import { Icon } from "@/components/Icon";
import { Avatar } from "@/components/Avatar";
import { DEMO_TEACHER } from "@/lib/demo-data";

export default function Login() {
  const router = useRouter();

  return (
    <div className="grain mesh min-h-screen grid place-items-center px-5 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8 rise">
          <Link href="/" className="inline-block"><Wordmark size={30} /></Link>
          <p className="mt-3 text-ink-soft">Pick a role to enter the demo classroom.</p>
        </div>

        <div className="grid gap-4">
          <button
            onClick={() => router.push("/student")}
            className="card p-6 text-left hover:shadow-lift transition-shadow group rise"
            style={{ animationDelay: "80ms" }}
          >
            <div className="flex items-center gap-4">
              <Avatar name="Daniel Rivera" size={48} />
              <div className="flex-1">
                <div className="font-display text-lg font-semibold">Continue as Daniel</div>
                <div className="text-sm text-ink-soft">Student · Grade 10 · has a Brain Profile</div>
              </div>
              <span className="text-indigo opacity-0 group-hover:opacity-100 transition">→</span>
            </div>
          </button>

          <button
            onClick={() => router.push("/teacher")}
            className="card p-6 text-left hover:shadow-lift transition-shadow group rise"
            style={{ animationDelay: "160ms" }}
          >
            <div className="flex items-center gap-4">
              <Avatar name={DEMO_TEACHER.name} size={48} />
              <div className="flex-1">
                <div className="font-display text-lg font-semibold">Continue as {DEMO_TEACHER.name}</div>
                <div className="text-sm text-ink-soft">Teacher · {DEMO_TEACHER.school} · 6 students</div>
              </div>
              <span className="text-indigo opacity-0 group-hover:opacity-100 transition">→</span>
            </div>
          </button>

          <button
            onClick={() => router.push("/assessment")}
            className="card p-6 text-left hover:shadow-lift transition-shadow group rise"
            style={{ animationDelay: "240ms" }}
          >
            <div className="flex items-center gap-4">
              <span className="w-12 h-12 rounded-2xl grid place-items-center bg-primary/10 text-primary shrink-0"><Icon name="brain" size={26} weight="duotone" /></span>
              <div className="flex-1">
                <div className="font-display text-lg font-semibold">New student</div>
                <div className="text-sm text-ink-soft">Take the Brain Profile assessment first</div>
              </div>
              <span className="text-indigo opacity-0 group-hover:opacity-100 transition">→</span>
            </div>
          </button>
        </div>

        <p className="mt-8 text-center text-xs text-ink-faint rise" style={{ animationDelay: "320ms" }}>
          Demo mode — accounts and Supabase auth activate once keys are configured.
        </p>
      </div>
    </div>
  );
}

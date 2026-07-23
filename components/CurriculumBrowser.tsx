"use client";

import { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Icon } from "@/components/Icon";
import {
  DEMO_MODULES,
  CONTENT_META,
  SUBJECT_COLORS,
  countByType,
  type Module,
  type ContentType,
} from "@/lib/curriculum";

const USER = {
  student: { name: "Daniel Rivera", sub: "Grade 10 · Northgate High" },
  teacher: { name: "Ms. Carter", sub: "Northgate High" },
};

const SUBJECTS = ["Math", "Physics", "Programming", "Biology", "Language"];

export function CurriculumBrowser({ role }: { role: "student" | "teacher" }) {
  const [modules, setModules] = useState<Module[]>(DEMO_MODULES);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ title: "", subject: "Math", description: "" });
  const suffix = role === "teacher" ? "?role=teacher" : "";

  function addModule() {
    if (!draft.title.trim()) return;
    setModules((m) => [
      ...m,
      {
        id: `m-new-${m.length}`,
        subject: draft.subject,
        title: draft.title,
        description: draft.description || "New module — add videos, textbooks, assignments, and practice tests.",
        order: m.length + 1,
        items: [],
      },
    ]);
    setDraft({ title: "", subject: "Math", description: "" });
    setAdding(false);
  }

  return (
    <AppShell role={role} active="Curriculum" user={USER[role]}>
      <div className="flex flex-wrap items-end justify-between gap-3 rise">
        <div>
          <div className="eyebrow">Curriculum</div>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold tracking-tight">
            {role === "teacher" ? "Build your course" : "Your modules"}
          </h1>
          <p className="mt-2 text-ink-soft max-w-xl">
            {role === "teacher"
              ? "Organize the course into modules. Each holds videos, textbooks, assignments, and practice tests your students work through."
              : "Work through each module at your pace — watch, read, submit, and test yourself. Your progress feeds your Brain Profile."}
          </p>
        </div>
        {role === "teacher" && (
          <button onClick={() => setAdding((v) => !v)} className="btn btn-primary text-sm">
            {adding ? "Cancel" : "+ Add module"}
          </button>
        )}
      </div>

      {/* Teacher: add-module form */}
      {role === "teacher" && adding && (
        <div className="card mt-5 p-6 rise">
          <h2 className="font-display text-lg font-semibold">New module</h2>
          <div className="mt-4 grid sm:grid-cols-[1fr_180px] gap-3">
            <input
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="Module title, e.g. Cell Biology — The Cell"
              className="rounded-xl border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-indigo transition"
            />
            <select
              value={draft.subject}
              onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
              className="rounded-xl border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-indigo transition"
            >
              {SUBJECTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <textarea
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            rows={2}
            placeholder="One-line description of what this module covers…"
            className="mt-3 w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-indigo transition resize-none"
          />
          <div className="mt-4 flex justify-end">
            <button onClick={addModule} disabled={!draft.title.trim()} className="btn btn-primary text-sm disabled:opacity-40">
              Create module
            </button>
          </div>
        </div>
      )}

      {/* Module grid */}
      <div className="mt-6 grid md:grid-cols-2 gap-5">
        {modules.map((mod, i) => {
          const color = SUBJECT_COLORS[mod.subject] ?? "#4636f5";
          const counts = countByType(mod.items);
          const done = mod.items.filter((it) => it.completed).length;
          const pct = mod.items.length ? Math.round((done / mod.items.length) * 100) : 0;
          return (
            <Link
              key={mod.id}
              href={`/curriculum/${mod.id}${suffix}`}
              className="card p-6 hover:shadow-lift transition-shadow group rise flex flex-col"
              style={{ animationDelay: `${80 + i * 60}ms` }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-xl grid place-items-center font-display font-semibold text-white shrink-0"
                  style={{ background: color }}
                >
                  {mod.order}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="chip text-[0.66rem] py-1" style={{ color, borderColor: `${color}40` }}>
                      {mod.subject}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug group-hover:text-indigo transition-colors">
                    {mod.title}
                  </h3>
                </div>
              </div>

              <p className="mt-3 text-sm text-ink-soft leading-relaxed flex-1">{mod.description}</p>

              {/* content type counts */}
              <div className="mt-4 flex flex-wrap gap-2">
                {(Object.keys(CONTENT_META) as ContentType[]).map((t) =>
                  counts[t] ? (
                    <span key={t} className="chip text-[0.66rem] py-1">
                      <span style={{ color: CONTENT_META[t].color }}><Icon name={CONTENT_META[t].icon} size={13} weight="fill" /></span>
                      {counts[t]} {counts[t] === 1 ? CONTENT_META[t].label : CONTENT_META[t].plural}
                    </span>
                  ) : null
                )}
                {mod.items.length === 0 && (
                  <span className="text-xs text-ink-faint italic">Empty — add content inside</span>
                )}
              </div>

              {/* footer: progress (student) / item count (teacher) */}
              <div className="mt-4 pt-4 border-t border-line flex items-center justify-between">
                {role === "student" && mod.items.length > 0 ? (
                  <div className="flex items-center gap-2 flex-1 mr-4">
                    <div className="flex-1 h-1.5 rounded-full bg-line overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
                    </div>
                    <span className="text-xs text-ink-faint tabular">{pct}%</span>
                  </div>
                ) : (
                  <span className="text-xs text-ink-faint">{mod.items.length} items</span>
                )}
                <span className="text-sm font-semibold text-indigo opacity-0 group-hover:opacity-100 transition">
                  {role === "teacher" ? "Edit →" : "Enter →"}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </AppShell>
  );
}

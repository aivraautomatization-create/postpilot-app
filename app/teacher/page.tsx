"use client";

import { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { LineChart, BarRow } from "@/components/charts";
import { Icon } from "@/components/Icon";
import { DEMO_CLASS_ANALYTICS, DEMO_LESSONS, DEMO_TEACHER } from "@/lib/demo-data";

const GEN_STEPS = [
  "Reading your document…",
  "Extracting key concepts…",
  "Writing slides & speaker notes…",
  "Generating the quiz…",
  "Personalizing for 6 students…",
];

export default function TeacherDashboard() {
  const a = DEMO_CLASS_ANALYTICS;
  const [genState, setGenState] = useState<"idle" | "running" | "done">("idle");
  const [genStep, setGenStep] = useState(0);
  const [title, setTitle] = useState("");

  function startGeneration() {
    if (!title.trim()) return;
    setGenState("running");
    setGenStep(0);
    GEN_STEPS.forEach((_, i) =>
      setTimeout(() => setGenStep(i), i * 1400)
    );
    setTimeout(() => setGenState("done"), GEN_STEPS.length * 1400);
  }

  return (
    <AppShell
      role="teacher"
      active="Overview"
      user={{ name: DEMO_TEACHER.name, avatar: DEMO_TEACHER.avatar, sub: DEMO_TEACHER.school }}
    >
      <div className="rise">
        <div className="eyebrow">Class 10-B · 6 students</div>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold tracking-tight">
          Good morning, {DEMO_TEACHER.name.split(" ")[0]} Carter.
        </h1>
      </div>

      {/* KPI strip */}
      <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { l: "Class average", v: `${a.averageScore}%`, d: "+3 this week", c: "text-mint" },
          { l: "Completion", v: `${a.completionRate}%`, d: "on assigned work", c: "text-ink-faint" },
          { l: "At risk", v: `${a.atRisk}`, d: "need attention", c: "text-rose" },
          { l: "Top performers", v: `${a.topPerformers}`, d: "ready to advance", c: "text-indigo" },
        ].map((k, i) => (
          <div key={k.l} className="card p-5 rise" style={{ animationDelay: `${80 + i * 60}ms` }}>
            <div className="text-xs text-ink-faint uppercase tracking-wider">{k.l}</div>
            <div className="font-display text-3xl font-semibold tabular mt-1">{k.v}</div>
            <div className={`text-xs mt-1 ${k.c}`}>{k.d}</div>
          </div>
        ))}
      </div>

      {/* Upload / generate */}
      <div id="upload" className="card mt-5 p-6 rise" style={{ animationDelay: "200ms" }}>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold">Create a lesson with AI</h2>
            <p className="text-sm text-ink-soft mt-1">
              Upload a PDF or paste text — Open Book writes the summary, slides, notes, and quiz.
            </p>
          </div>
          <span className="chip">PDF · text · ≤20 pages</span>
        </div>

        {genState === "idle" && (
          <div className="mt-5 grid md:grid-cols-[1fr_auto] gap-3">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder='Lesson title, e.g. "Photosynthesis, Chapter 4"'
              className="rounded-xl border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-indigo transition"
            />
            <div className="flex gap-2">
              <label className="btn btn-ghost text-sm cursor-pointer">
                <Icon name="file" size={16} weight="duotone" /> Choose PDF
                <input type="file" accept=".pdf" className="hidden" />
              </label>
              <button onClick={startGeneration} className="btn btn-primary text-sm" disabled={!title.trim()}>
                Generate lesson <Icon name="spark" size={16} weight="fill" />
              </button>
            </div>
          </div>
        )}

        {genState === "running" && (
          <div className="mt-5 rounded-xl border border-indigo/20 bg-indigo/5 p-5">
            <div className="flex items-center gap-3">
              <span className="w-4 h-4 rounded-full border-2 border-indigo border-t-transparent animate-spin" />
              <span className="text-sm font-semibold text-indigo">{GEN_STEPS[genStep]}</span>
            </div>
            <div className="mt-3 h-1.5 rounded-full bg-line overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo to-violet transition-all duration-700"
                style={{ width: `${((genStep + 1) / GEN_STEPS.length) * 100}%` }}
              />
            </div>
            <p className="text-xs text-ink-faint mt-2">
              Status survives refresh — generation runs server-side with a status column.
            </p>
          </div>
        )}

        {genState === "done" && (
          <div className="mt-5 rounded-xl border border-mint/30 bg-mint/5 p-5 flex items-center justify-between flex-wrap gap-3">
            <div>
              <div className="font-semibold text-mint">✓ “{title}” is ready</div>
              <div className="text-sm text-ink-soft mt-0.5">
                7 slides · 5-question quiz · summary · key concepts — personalized per student profile.
              </div>
            </div>
            <div className="flex gap-2">
              <Link href="/lesson/l-derivatives" className="btn btn-primary text-sm">Preview lesson</Link>
              <button onClick={() => { setGenState("idle"); setTitle(""); }} className="btn btn-ghost text-sm">
                Create another
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Analytics */}
      <div id="analytics" className="mt-5 grid lg:grid-cols-2 gap-5">
        <div className="card p-6 rise" style={{ animationDelay: "260ms" }}>
          <h2 className="font-display text-xl font-semibold">Class average, 7 weeks</h2>
          <div className="mt-4">
            <LineChart data={a.scoreTrend} />
          </div>
        </div>
        <div className="card p-6 rise" style={{ animationDelay: "320ms" }}>
          <h2 className="font-display text-xl font-semibold">Strength by subject</h2>
          <div className="mt-4 space-y-3">
            {a.subjectStrength.map((s) => (
              <BarRow
                key={s.subject}
                label={s.subject}
                value={s.score}
                color={s.score < 60 ? "#f2506e" : s.score < 75 ? "#f5a623" : "#12b981"}
              />
            ))}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl border border-rose/20 bg-rose/5 p-3">
              <div className="text-xs font-semibold text-rose uppercase tracking-wider mb-1.5">Weakest topics</div>
              {a.weakTopics.map((t) => <div key={t} className="text-ink-soft">· {t}</div>)}
            </div>
            <div className="rounded-xl border border-mint/20 bg-mint/5 p-3">
              <div className="text-xs font-semibold text-mint uppercase tracking-wider mb-1.5">Strongest topics</div>
              {a.strongTopics.map((t) => <div key={t} className="text-ink-soft">· {t}</div>)}
            </div>
          </div>
        </div>
      </div>

      {/* Roster */}
      <div id="roster" className="card mt-5 p-6 rise" style={{ animationDelay: "380ms" }}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Students</h2>
          <span className="chip">sorted by average</span>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-ink-faint uppercase tracking-wider">
                <th className="py-2 pr-4 font-semibold">Student</th>
                <th className="py-2 pr-4 font-semibold">Average</th>
                <th className="py-2 pr-4 font-semibold">Trend</th>
                <th className="py-2 pr-4 font-semibold">Status</th>
                <th className="py-2 font-semibold" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {[...a.roster].sort((x, y) => y.avg - x.avg).map((s) => (
                <tr key={s.id}>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{s.avatar}</span>
                      <div>
                        <div className="font-semibold">{s.name}</div>
                        <div className="text-xs text-ink-faint">{s.grade}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4 font-semibold tabular">{s.avg}%</td>
                  <td className="py-3 pr-4">{s.trend === "up" ? <span className="text-mint">▲ rising</span> : <span className="text-rose">▼ falling</span>}</td>
                  <td className="py-3 pr-4">
                    {s.risk
                      ? <span className="chip border-rose/30 text-rose bg-rose/5">at risk</span>
                      : <span className="chip border-mint/30 text-mint bg-mint/5">on track</span>}
                  </td>
                  <td className="py-3 text-right">
                    <Link href={`/teacher/student/${s.id}`} className="text-indigo text-xs font-semibold hover:underline">
                      View &amp; coach →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Existing lessons */}
      <div className="card mt-5 p-6 rise" style={{ animationDelay: "440ms" }}>
        <h2 className="font-display text-xl font-semibold">Lessons</h2>
        <div className="mt-3 divide-y divide-line">
          {DEMO_LESSONS.map((l) => (
            <div key={l.id} className="py-3.5 flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{l.title}</div>
                <div className="text-xs text-ink-faint">{l.subject} · {l.slides.length} slides · {l.quiz.length} questions</div>
              </div>
              <span className="chip border-mint/30 text-mint bg-mint/5">ready</span>
              <Link href={`/lesson/${l.id}`} className="btn btn-ghost text-xs px-3 py-1.5">Open</Link>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

"use client";

import { use, useState } from "react";
import Link from "next/link";
import { Wordmark } from "@/components/Logo";
import { Icon } from "@/components/Icon";
import { lessonById } from "@/lib/demo-data";

export default function LessonViewer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const lesson = lessonById(id);
  const [i, setI] = useState(0);
  const [notesOpen, setNotesOpen] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState<{ q: string; a: string }[]>([]);

  if (!lesson) {
    return (
      <div className="min-h-screen grid place-items-center">
        <div className="text-center">
          <p className="text-ink-soft">Lesson not found.</p>
          <Link href="/student" className="btn btn-primary mt-4">Back to dashboard</Link>
        </div>
      </div>
    );
  }

  const slide = lesson.slides[i];
  const last = i === lesson.slides.length - 1;

  function ask() {
    if (!question.trim()) return;
    // Demo tutor: grounded, honest placeholder — the real one calls /api/tutor with RAG.
    setAsked((p) => [
      ...p,
      {
        q: question,
        a: `Great question about “${slide.title}”. ${slide.bullets[0]}. Think of it this way: ${
          slide.speaker_notes || "start from the first bullet and build one step at a time."
        } Want a practice question on this?`,
      },
    ]);
    setQuestion("");
  }

  return (
    <div className="grain mesh min-h-screen flex flex-col">
      {/* Top bar */}
      <header className="glass sticky top-0 z-40 border-b border-line">
        <div className="max-w-5xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
          <Link href="/student"><Wordmark size={22} /></Link>
          <div className="text-sm text-ink-soft truncate">{lesson.subject} · {lesson.title}</div>
          <div className="flex items-center gap-2">
            <button onClick={() => setNotesOpen((v) => !v)} className={`btn text-xs px-3 py-1.5 ${notesOpen ? "btn-primary" : "btn-ghost"}`}>
              Notes
            </button>
            <button onClick={() => setAskOpen((v) => !v)} className={`btn text-xs px-3 py-1.5 ${askOpen ? "btn-primary" : "btn-ghost"}`}>
              Ask AI <Icon name="spark" size={14} weight="fill" />
            </button>
          </div>
        </div>
        {/* Progress */}
        <div className="h-1 bg-line">
          <div
            className="h-full bg-gradient-to-r from-indigo to-violet transition-all duration-500"
            style={{ width: `${((i + 1) / lesson.slides.length) * 100}%` }}
          />
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-5 py-8 grid gap-5" style={{ gridTemplateColumns: askOpen ? "1fr 340px" : "1fr" }}>
        <div>
          {/* Slide */}
          <div className="card p-10 sm:p-14 min-h-[380px] flex flex-col justify-center relative overflow-hidden">
            <div className="absolute top-6 right-8 text-xs text-ink-faint tabular">
              {i + 1} / {lesson.slides.length}
            </div>
            <div className="eyebrow">{lesson.subject}</div>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-semibold tracking-tight">
              {slide.title}
            </h1>
            <ul className="mt-8 space-y-4">
              {slide.bullets.map((b, bi) => (
                <li key={bi} className="flex items-start gap-3 text-lg text-ink-soft rise" style={{ animationDelay: `${bi * 120}ms` }}>
                  <span className="mt-2 w-2 h-2 rounded-full bg-gradient-to-r from-indigo to-violet shrink-0" />
                  {b}
                </li>
              ))}
            </ul>
          </div>

          {/* Speaker notes */}
          {notesOpen && slide.speaker_notes && (
            <div className="card mt-4 p-5 border-l-4 border-l-violet">
              <div className="text-xs font-semibold text-violet uppercase tracking-wider">Speaker notes</div>
              <p className="mt-1.5 text-sm text-ink-soft leading-relaxed">{slide.speaker_notes}</p>
            </div>
          )}

          {/* Nav */}
          <div className="mt-5 flex items-center justify-between">
            <button
              onClick={() => setI((v) => Math.max(0, v - 1))}
              disabled={i === 0}
              className="btn btn-ghost text-sm disabled:opacity-40"
            >
              ← Previous
            </button>
            <div className="flex gap-1.5">
              {lesson.slides.map((_, di) => (
                <button
                  key={di}
                  onClick={() => setI(di)}
                  className={`w-2 h-2 rounded-full transition ${di === i ? "bg-indigo w-6" : "bg-line hover:bg-ink-faint"}`}
                  aria-label={`Slide ${di + 1}`}
                />
              ))}
            </div>
            {last ? (
              <Link href={`/quiz/${lesson.id}`} className="btn btn-primary text-sm">Take the quiz →</Link>
            ) : (
              <button onClick={() => setI((v) => v + 1)} className="btn btn-primary text-sm">Next →</button>
            )}
          </div>
        </div>

        {/* Ask AI panel */}
        {askOpen && (
          <aside className="card p-5 h-fit sticky top-24">
            <div className="font-display font-semibold">Ask about this slide</div>
            <p className="text-xs text-ink-faint mt-1">
              The tutor answers from your course material.
            </p>
            <div className="mt-3 space-y-3 max-h-72 overflow-y-auto pr-1">
              {asked.map((m, mi) => (
                <div key={mi}>
                  <div className="text-xs font-semibold text-ink">You</div>
                  <div className="text-sm text-ink-soft">{m.q}</div>
                  <div className="text-xs font-semibold text-indigo mt-2">Open Book</div>
                  <div className="text-sm text-ink-soft leading-relaxed">{m.a}</div>
                </div>
              ))}
              {asked.length === 0 && (
                <div className="text-sm text-ink-faint italic">
                  e.g. “Why does the exponent come down in the power rule?”
                </div>
              )}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && ask()}
                placeholder="Ask anything…"
                className="flex-1 rounded-xl border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-indigo transition"
              />
              <button onClick={ask} className="btn btn-primary text-sm px-3 py-2">→</button>
            </div>
          </aside>
        )}
      </main>
    </div>
  );
}

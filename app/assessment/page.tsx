"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Wordmark } from "@/components/Logo";
import { RadarChart, BarRow } from "@/components/charts";
import { Icon, type IconName } from "@/components/Icon";
import bank from "@/supabase/seed/assessment-baseline-v1.json";

/* ── types (loose mirror of the bank) ─────────────────────────────── */
type Item = {
  id: string;
  type: string;
  prompt?: string;
  choices?: string[];
  answer?: number;
  confidence?: boolean;
  stage?: string;
  reverse?: boolean;
};
type Module = {
  id: string;
  title: string;
  type: string;
  time_limit_s: number;
  instructions?: string;
  optional?: boolean;
  passage?: string;
  stimulus?: { title: string; facts: string[] };
  scale?: { labels: string[] };
  routing?: { core_pool: string[]; threshold_correct: number; if_at_or_above: string; if_below: string };
  items?: Item[];
};
type Resp = { item_id: string; answer: number | string; confidence?: number; ms?: number };
type ProfileResult = {
  dimensions: Record<string, number>;
  subjectBaselines: Record<string, number>;
  calibration: number | null;
  calibrationBias: number | null;
  directive: string;
};

const MODULES = (bank as { modules: Module[] }).modules;
const DIM_LABELS: Record<string, string> = {
  retention: "Retention",
  attention: "Attention",
  comprehension: "Comprehension",
  numeracy: "Numeracy",
  critical_thinking: "Critical thinking",
  metacognition_self_report: "Study habits",
  ai_literacy: "AI literacy",
};

/* ── page ─────────────────────────────────────────────────────────── */
export default function AssessmentPage() {
  const [phase, setPhase] = useState<"intro" | "run" | "scoring" | "result">("intro");
  const [mi, setMi] = useState(0); // module index
  const [ii, setIi] = useState(0); // item index within module
  const [branch, setBranch] = useState<string | null>(null);
  const [responses, setResponses] = useState<Resp[]>([]);
  const [confidence, setConfidence] = useState(70);
  const [openText, setOpenText] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const [result, setResult] = useState<ProfileResult | null>(null);
  const itemStart = useRef(Date.now());
  const responsesRef = useRef<Resp[]>([]);
  responsesRef.current = responses;

  const mod = MODULES[mi];

  // Items for the current module (adaptive branch filtering for numeracy)
  function itemsFor(m: Module): Item[] {
    const items = m.items ?? [];
    if (m.id !== "numeracy") return items;
    const core = items.filter((x) => x.stage === "core");
    if (branch === null) return core;
    return [...core, ...items.filter((x) => x.stage === branch)];
  }
  const items = itemsFor(mod);
  const item = items[ii];

  // Reset the countdown when a new module starts running. Adjusting state
  // during render (React's endorsed pattern for "reset state when a value
  // changes") instead of in an effect avoids an extra render pass.
  const [prevModuleKey, setPrevModuleKey] = useState<string | null>(null);
  const moduleKey = phase === "run" ? `${mi}` : null;
  if (moduleKey !== null && moduleKey !== prevModuleKey) {
    setPrevModuleKey(moduleKey);
    setTimeLeft(mod.time_limit_s);
  }

  /* module timer */
  useEffect(() => {
    if (phase !== "run") return;
    const t = setInterval(() => {
      setTimeLeft((v) => {
        if (v <= 1) {
          clearInterval(t);
          advanceModule();
          return 0;
        }
        return v - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mi, phase]);

  // Reset per-item state the same way when the current item changes.
  const [prevItemKey, setPrevItemKey] = useState<string | null>(null);
  const itemKey = `${mi}-${ii}`;
  if (itemKey !== prevItemKey) {
    setPrevItemKey(itemKey);
    setConfidence(70);
    setOpenText("");
  }

  useEffect(() => {
    itemStart.current = Date.now();
  }, [ii, mi]);

  function advanceModule() {
    setIi(0);
    setBranch(null);
    if (mi + 1 >= MODULES.length) {
      void score(responsesRef.current);
    } else {
      setMi((v) => v + 1);
    }
  }

  function record(answer: number | string, withConfidence: boolean) {
    if (!item) return;
    const r: Resp = {
      item_id: item.id,
      answer,
      ms: Date.now() - itemStart.current,
      ...(withConfidence ? { confidence } : {}),
    };
    const next = [...responses, r];
    setResponses(next);

    // Adaptive routing for numeracy after the 4 core items
    if (mod.id === "numeracy" && branch === null) {
      const core = (mod.items ?? []).filter((x) => x.stage === "core");
      if (ii + 1 >= core.length) {
        const correct = core.filter((c) => {
          const resp = next.find((x) => x.item_id === c.id);
          return resp && resp.answer === c.answer;
        }).length;
        const b =
          correct >= (mod.routing?.threshold_correct ?? 3)
            ? mod.routing!.if_at_or_above
            : mod.routing!.if_below;
        setBranch(b);
        setIi(ii + 1);
        return;
      }
    }

    if (ii + 1 >= items.length) advanceModule();
    else setIi(ii + 1);
  }

  async function score(final: Resp[]) {
    setPhase("scoring");
    try {
      const res = await fetch("/api/assessment/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ responses: final }),
      });
      setResult(await res.json());
    } catch {
      setResult(null);
    }
    setPhase("result");
  }

  /* ── intro ── */
  if (phase === "intro") {
    return (
      <Frame>
        <div className="card p-10 max-w-2xl mx-auto text-center rise">
          <div className="mx-auto w-16 h-16 rounded-2xl grid place-items-center bg-primary/10 text-primary"><Icon name="brain" size={34} weight="duotone" /></div>
          <h1 className="mt-5 font-display text-3xl sm:text-4xl font-semibold tracking-tight">
            Your Brain Profile
          </h1>
          <p className="mt-3 text-ink-soft leading-relaxed max-w-lg mx-auto">
            Eleven short modules measure how you focus, remember, reason, and judge —
            so Open Book can shape every lesson to you. It&apos;s not a grade, it&apos;s a map.
          </p>
          <div className="mt-6 grid sm:grid-cols-3 gap-3 text-left">
            {([
              ["clock", "~35 minutes", "one sitting, one module at a time"],
              ["target", "No pass or fail", "honest answers → a better plan"],
              ["repeat", "Retake each term", "watch the map change as you grow"],
            ] as [IconName, string, string][]).map(([ic, t, d]) => (
              <div key={t} className="rounded-xl border border-line p-4">
                <span className="text-primary"><Icon name={ic} size={20} weight="duotone" /></span>
                <div className="font-semibold text-sm mt-1.5">{t}</div>
                <div className="text-xs text-ink-faint mt-0.5">{d}</div>
              </div>
            ))}
          </div>
          <button onClick={() => setPhase("run")} className="btn btn-primary mt-8">
            Begin module 1 →
          </button>
        </div>
      </Frame>
    );
  }

  /* ── scoring ── */
  if (phase === "scoring") {
    return (
      <Frame>
        <div className="card p-12 max-w-xl mx-auto text-center">
          <span className="inline-block w-8 h-8 rounded-full border-[3px] border-indigo border-t-transparent animate-spin" />
          <p className="mt-4 font-display text-xl font-semibold">Building your Brain Profile…</p>
          <p className="text-sm text-ink-faint mt-1">Scoring answers, timing patterns, and confidence calibration.</p>
        </div>
      </Frame>
    );
  }

  /* ── result ── */
  if (phase === "result") {
    const dims = result?.dimensions ?? {};
    const radar = Object.entries(dims)
      .filter(([k]) => DIM_LABELS[k])
      .map(([k, v]) => ({ label: DIM_LABELS[k], value: v }));
    return (
      <Frame>
        <div className="max-w-3xl mx-auto">
          <div className="card p-8 text-center rise">
            <div className="eyebrow">Brain Profile · v1</div>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">Here&apos;s your map.</h1>
            {radar.length >= 3 ? (
              <div className="grid place-items-center mt-2"><RadarChart data={radar} size={300} /></div>
            ) : (
              <div className="mt-6 space-y-3 max-w-md mx-auto">
                {Object.entries(dims).map(([k, v]) => (
                  <BarRow key={k} label={DIM_LABELS[k] ?? k} value={v} />
                ))}
              </div>
            )}
            {result?.calibrationBias != null && (
              <div className="mt-4 inline-block rounded-xl border border-amber/30 bg-amber/5 px-5 py-3">
                <span className="text-sm font-semibold text-amber">
                  Calibration: {result.calibrationBias > 0 ? `+${result.calibrationBias} overconfident` : `${result.calibrationBias} underconfident`}
                </span>
              </div>
            )}
          </div>

          {result?.directive && (
            <div className="card mt-5 p-6 border-l-4 border-l-indigo rise" style={{ animationDelay: "120ms" }}>
              <div className="text-xs font-semibold text-indigo uppercase tracking-wider">What Open Book will do with this</div>
              <p className="mt-2 text-sm text-ink-soft leading-relaxed">{result.directive}</p>
            </div>
          )}

          <div className="mt-6 flex justify-center gap-3">
            <Link href="/student" className="btn btn-primary">Go to my dashboard →</Link>
          </div>
        </div>
      </Frame>
    );
  }

  /* ── running a module ── */
  const mm = Math.floor(timeLeft / 60);
  const ss = String(timeLeft % 60).padStart(2, "0");

  return (
    <Frame
      header={
        <div className="flex items-center gap-4 text-sm">
          <span className="text-ink-soft">
            Module {mi + 1}/{MODULES.length} · {mod.title}
          </span>
          <span className={`chip tabular ${timeLeft < 20 ? "border-rose/40 text-rose" : ""}`}>⏱ {mm}:{ss}</span>
        </div>
      }
      progress={(mi + (items.length ? ii / items.length : 0)) / MODULES.length}
    >
      <div className="max-w-2xl mx-auto">
        {mod.instructions && ii === 0 && (
          <p className="text-sm text-ink-soft text-center mb-5">{mod.instructions}</p>
        )}

        {/* stimulus module */}
        {mod.type === "stimulus" && mod.stimulus && (
          <div className="card p-8 rise">
            <div className="eyebrow">Study this — you&apos;ll be asked later</div>
            <h2 className="mt-2 font-display text-2xl font-semibold">{mod.stimulus.title}</h2>
            <ul className="mt-5 space-y-3">
              {mod.stimulus.facts.map((f) => (
                <li key={f} className="flex items-start gap-3 text-ink-soft">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-indigo shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <button onClick={advanceModule} className="btn btn-primary mt-8 w-full">
              I&apos;ve got it — continue
            </button>
          </div>
        )}

        {/* passage for comprehension */}
        {mod.passage && ii === 0 && (
          <div className="card p-6 mb-4 text-[0.95rem] leading-relaxed text-ink-soft">
            {mod.passage}
          </div>
        )}

        {/* likert module — all items on one screen */}
        {mod.type === "likert" && (
          <div className="card p-6 rise">
            <div className="space-y-5">
              {(mod.items ?? []).map((it) => {
                const done = responses.find((r) => r.item_id === it.id);
                return (
                  <div key={it.id}>
                    <div className="text-sm font-medium">{it.prompt}</div>
                    <div className="mt-2 flex gap-2">
                      {[1, 2, 3, 4, 5].map((v) => (
                        <button
                          key={v}
                          onClick={() =>
                            setResponses((p) => [
                              ...p.filter((r) => r.item_id !== it.id),
                              { item_id: it.id, answer: v },
                            ])
                          }
                          className={`flex-1 py-2 rounded-lg border text-xs font-semibold transition ${
                            done?.answer === v
                              ? "border-indigo bg-indigo/10 text-indigo"
                              : "border-line text-ink-faint hover:border-ink-faint"
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex justify-between text-[10px] text-ink-faint uppercase tracking-wider">
              <span>{mod.scale?.labels?.[0]}</span>
              <span>{mod.scale?.labels?.[4]}</span>
            </div>
            <button
              onClick={advanceModule}
              disabled={(mod.items ?? []).some((it) => !responses.find((r) => r.item_id === it.id))}
              className="btn btn-primary mt-6 w-full disabled:opacity-40"
            >
              Continue →
            </button>
          </div>
        )}

        {/* open module — one textarea per item */}
        {mod.type === "open" && item && (
          <div className="card p-7 rise" key={item.id}>
            <div className="text-xs text-ink-faint mb-2 tabular">{ii + 1} / {items.length}</div>
            <h2 className="font-display text-xl font-semibold leading-snug">{item.prompt}</h2>
            <textarea
              value={openText}
              onChange={(e) => setOpenText(e.target.value)}
              rows={6}
              placeholder="There's no right answer — show your reasoning…"
              className="mt-4 w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-indigo transition resize-none"
            />
            <button
              onClick={() => record(openText, false)}
              disabled={!openText.trim()}
              className="btn btn-primary mt-4 w-full disabled:opacity-40"
            >
              {ii + 1 >= items.length ? "Finish module" : "Next"} →
            </button>
          </div>
        )}

        {/* standard / timed / adaptive — one MCQ at a time */}
        {(mod.type === "standard" || mod.type === "timed" || mod.type === "adaptive") && item && (
          <div className="card p-7 rise" key={item.id}>
            <div className="text-xs text-ink-faint mb-2 tabular">{ii + 1} / {items.length}</div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold leading-snug">{item.prompt}</h2>
            <div className="mt-5 space-y-2.5">
              {(item.choices ?? []).map((c, ci) => (
                <button
                  key={ci}
                  onClick={() => record(ci, Boolean(item.confidence))}
                  className="w-full text-left px-4 py-3.5 rounded-xl border border-line hover:border-indigo hover:bg-indigo/5 text-[0.95rem] transition"
                >
                  <span className="inline-block w-6 font-mono text-xs text-ink-faint">
                    {String.fromCharCode(65 + ci)}
                  </span>
                  {c}
                </button>
              ))}
            </div>
            {item.confidence && (
              <div className="mt-5 rounded-xl border border-line p-4">
                <div className="flex justify-between text-xs text-ink-faint">
                  <span>How sure are you? (answers records your confidence)</span>
                  <span className="font-semibold text-indigo tabular">{confidence}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={confidence}
                  onChange={(e) => setConfidence(Number(e.target.value))}
                  className="w-full mt-2 accent-[#4636f5]"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </Frame>
  );
}

/* ── layout frame ─────────────────────────────────────────────────── */
function Frame({
  children,
  header,
  progress,
}: {
  children: React.ReactNode;
  header?: React.ReactNode;
  progress?: number;
}) {
  return (
    <div className="grain mesh min-h-screen flex flex-col">
      <header className="glass sticky top-0 z-40 border-b border-line">
        <div className="max-w-4xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
          <Link href="/"><Wordmark size={22} /></Link>
          {header ?? <span className="text-sm text-ink-soft">Brain Profile assessment</span>}
        </div>
        {progress !== undefined && (
          <div className="h-1 bg-line">
            <div
              className="h-full bg-gradient-to-r from-indigo to-violet transition-all duration-500"
              style={{ width: `${Math.min(100, progress * 100)}%` }}
            />
          </div>
        )}
      </header>
      <main className="flex-1 w-full px-5 py-10">{children}</main>
    </div>
  );
}

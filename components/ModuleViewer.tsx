"use client";

import { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Icon } from "@/components/Icon";
import {
  CONTENT_META,
  SUBJECT_COLORS,
  type Module,
  type ContentItem,
  type ContentType,
} from "@/lib/curriculum";

const USER = {
  student: { name: "Daniel Rivera", sub: "Grade 10 · Northgate High" },
  teacher: { name: "Ms. Carter", sub: "Northgate High" },
};

const TYPE_ORDER: ContentType[] = ["video", "textbook", "assignment", "practice_test"];

// Pull a YouTube id out of any common URL shape (or accept a bare id).
function parseYouTube(input: string): string | null {
  const s = input.trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = s.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}

export function ModuleViewer({ module, role }: { module: Module; role: "student" | "teacher" }) {
  const [items, setItems] = useState<ContentItem[]>(module.items);
  const [openId, setOpenId] = useState<string | null>(null);
  const [done, setDone] = useState<Set<string>>(
    new Set(module.items.filter((i) => i.completed).map((i) => i.id))
  );
  const [adding, setAdding] = useState<ContentType | null>(null);
  const suffix = role === "teacher" ? "?role=teacher" : "";
  const color = SUBJECT_COLORS[module.subject] ?? "#4636f5";

  function toggleDone(id: string) {
    setDone((d) => {
      const n = new Set(d);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  function addItem(item: ContentItem) {
    setItems((it) => [...it, item]);
    setAdding(null);
  }

  const pct = items.length ? Math.round((done.size / items.length) * 100) : 0;

  return (
    <AppShell role={role} active="Curriculum" user={USER[role]}>
      {/* Back + header */}
      <Link href={`/curriculum${suffix}`} className="text-sm text-ink-soft hover:text-ink transition">
        ← All modules
      </Link>

      <div className="card mt-4 p-6 sm:p-7 mesh rise">
        <div className="flex items-start gap-4">
          <div
            className="w-12 h-12 rounded-2xl grid place-items-center font-display text-xl font-semibold text-white shrink-0"
            style={{ background: color }}
          >
            {module.order}
          </div>
          <div className="flex-1 min-w-0">
            <span className="chip text-[0.66rem] py-1" style={{ color, borderColor: `${color}40` }}>
              {module.subject}
            </span>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight">
              {module.title}
            </h1>
            <p className="mt-2 text-ink-soft max-w-2xl">{module.description}</p>
          </div>
        </div>
        {role === "student" && items.length > 0 && (
          <div className="mt-5 flex items-center gap-3">
            <div className="flex-1 h-2 rounded-full bg-line overflow-hidden">
              <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
            </div>
            <span className="text-sm font-semibold tabular">{done.size}/{items.length} done</span>
          </div>
        )}
      </div>

      {/* Content grouped by type */}
      <div className="mt-6 space-y-8">
        {TYPE_ORDER.map((type) => {
          const meta = CONTENT_META[type];
          const group = items.filter((it) => it.type === type);
          if (group.length === 0 && role !== "teacher") return null;
          return (
            <section key={type}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-lg font-semibold flex items-center gap-2">
                  <span style={{ color: meta.color }}><Icon name={meta.icon} size={18} weight="duotone" /></span> {meta.plural}
                  <span className="text-ink-faint text-sm font-normal">({group.length})</span>
                </h2>
                {role === "teacher" && (
                  <button
                    onClick={() => setAdding(adding === type ? null : type)}
                    className="btn btn-ghost text-xs px-3 py-1.5"
                  >
                    + Add {meta.label.toLowerCase()}
                  </button>
                )}
              </div>

              {/* Teacher add form for this type */}
              {role === "teacher" && adding === type && (
                <AddContentForm type={type} onAdd={addItem} onCancel={() => setAdding(null)} />
              )}

              <div className="space-y-3">
                {group.map((it) => (
                  <ContentRow
                    key={it.id}
                    item={it}
                    role={role}
                    open={openId === it.id}
                    done={done.has(it.id)}
                    suffix={suffix}
                    onToggleOpen={() => setOpenId(openId === it.id ? null : it.id)}
                    onToggleDone={() => toggleDone(it.id)}
                  />
                ))}
                {group.length === 0 && role === "teacher" && (
                  <p className="text-sm text-ink-faint italic px-1">No {meta.plural.toLowerCase()} yet.</p>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </AppShell>
  );
}

/* ── one content row (expandable) ─────────────────────────────────── */
function ContentRow({
  item,
  role,
  open,
  done,
  suffix,
  onToggleOpen,
  onToggleDone,
}: {
  item: ContentItem;
  role: "student" | "teacher";
  open: boolean;
  done: boolean;
  suffix: string;
  onToggleOpen: () => void;
  onToggleDone: () => void;
}) {
  const meta = CONTENT_META[item.type];

  return (
    <div className="card overflow-hidden">
      <div className="p-4 flex items-center gap-4">
        {/* student completion toggle */}
        {role === "student" && (
          <button
            onClick={onToggleDone}
            aria-label="Mark complete"
            className={`w-6 h-6 rounded-full border-2 grid place-items-center shrink-0 transition ${
              done ? "border-mint bg-mint text-white" : "border-line hover:border-ink-faint"
            }`}
          >
            {done && <span className="text-xs">✓</span>}
          </button>
        )}
        <div
          className="w-9 h-9 rounded-xl grid place-items-center shrink-0"
          style={{ background: `${meta.color}1f`, color: meta.color }}
        >
          <Icon name={meta.icon} size={17} weight="duotone" />
        </div>
        <div className="min-w-0 flex-1">
          <div className={`font-semibold truncate ${done ? "text-ink-faint line-through" : ""}`}>
            {item.title}
          </div>
          <div className="text-xs text-ink-faint">{item.meta}</div>
        </div>

        {/* action */}
        {item.type === "practice_test" && item.quizLessonId ? (
          <Link href={`/quiz/${item.quizLessonId}`} className="btn btn-primary text-xs px-3 py-1.5 shrink-0">
            {meta.action} →
          </Link>
        ) : item.type === "textbook" && item.url ? (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost text-xs px-3 py-1.5 shrink-0"
          >
            {meta.action} ↗
          </a>
        ) : (
          <button onClick={onToggleOpen} className="btn btn-ghost text-xs px-3 py-1.5 shrink-0">
            {open ? "Close" : meta.action}
          </button>
        )}
      </div>

      {/* expanded body */}
      {open && (
        <div className="border-t border-line p-4">
          {item.description && <p className="text-sm text-ink-soft leading-relaxed">{item.description}</p>}

          {item.type === "video" && item.youtubeId && (
            <div className="mt-3 aspect-video w-full rounded-xl overflow-hidden bg-black">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube-nocookie.com/embed/${item.youtubeId}`}
                title={item.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}

          {item.type === "assignment" && (
            <div className="mt-3">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                {item.dueDate && <span className="chip border-amber/30 text-amber bg-amber/5">Due {item.dueDate}</span>}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <label className="btn btn-ghost text-xs cursor-pointer">
                  <Icon name="upload" size={14} weight="duotone" /> Attach work
                  <input type="file" className="hidden" />
                </label>
                <button onClick={onToggleDone} className="btn btn-primary text-xs">
                  {role === "student" ? "Submit assignment" : "Preview submission"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── teacher: add-content form ────────────────────────────────────── */
function AddContentForm({
  type,
  onAdd,
  onCancel,
}: {
  type: ContentType;
  onAdd: (item: ContentItem) => void;
  onCancel: () => void;
}) {
  const meta = CONTENT_META[type];
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState(""); // url / due date / question count
  const [err, setErr] = useState("");

  function submit() {
    if (!title.trim()) return;
    const base: ContentItem = { id: `c-new-${Math.round(performance.now())}`, type, title, meta: "" };
    if (type === "video") {
      const yt = parseYouTube(detail);
      if (!yt) return setErr("Enter a valid YouTube URL or 11-character id.");
      onAdd({ ...base, youtubeId: yt, meta: "Video · added by you", description: "Added from a YouTube link." });
    } else if (type === "textbook") {
      onAdd({ ...base, url: detail || "#", meta: detail ? "Reading · external link" : "Reading" });
    } else if (type === "assignment") {
      onAdd({ ...base, dueDate: detail || "TBD", meta: detail ? `Assignment · due ${detail}` : "Assignment", description: "New assignment." });
    } else {
      onAdd({ ...base, questions: Number(detail) || 5, meta: `${Number(detail) || 5} questions`, description: "New practice test." });
    }
  }

  const placeholder =
    type === "video"
      ? "YouTube URL (https://youtu.be/…)"
      : type === "textbook"
      ? "Reading link (optional)"
      : type === "assignment"
      ? "Due date, e.g. Fri"
      : "Number of questions";

  return (
    <div className="card p-4 mb-3 border-dashed">
      <div className="grid sm:grid-cols-[1fr_1fr_auto] gap-2">
        <input
          value={title}
          onChange={(e) => { setTitle(e.target.value); setErr(""); }}
          placeholder={`${meta.label} title`}
          className="rounded-lg border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-indigo transition"
        />
        <input
          value={detail}
          onChange={(e) => { setDetail(e.target.value); setErr(""); }}
          placeholder={placeholder}
          className="rounded-lg border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-indigo transition"
        />
        <div className="flex gap-2">
          <button onClick={submit} disabled={!title.trim()} className="btn btn-primary text-xs disabled:opacity-40">Add</button>
          <button onClick={onCancel} className="btn btn-ghost text-xs">Cancel</button>
        </div>
      </div>
      {err && <p className="text-xs text-rose mt-2">{err}</p>}
    </div>
  );
}

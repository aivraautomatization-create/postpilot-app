import Link from "next/link";
import { Wordmark } from "./Logo";

type NavItem = { href: string; label: string; icon: string };

const STUDENT_NAV: NavItem[] = [
  { href: "/student", label: "Dashboard", icon: "home" },
  { href: "/curriculum", label: "Curriculum", icon: "layers" },
  { href: "/student/profile", label: "Brain Profile", icon: "brain" },
  { href: "/lesson/l-derivatives", label: "Lessons", icon: "book" },
  { href: "/quiz/l-derivatives", label: "Quizzes", icon: "check" },
];

const TEACHER_NAV: NavItem[] = [
  { href: "/teacher", label: "Overview", icon: "home" },
  { href: "/curriculum?role=teacher", label: "Curriculum", icon: "layers" },
  { href: "/teacher#upload", label: "Create lesson", icon: "upload" },
  { href: "/teacher#analytics", label: "Analytics", icon: "chart" },
  { href: "/teacher#roster", label: "Students", icon: "users" },
];

function Icon({ name }: { name: string }) {
  const common = { width: 18, height: 18, fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (name) {
    case "home": return <svg {...common} viewBox="0 0 24 24"><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></svg>;
    case "brain": return <svg {...common} viewBox="0 0 24 24"><path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-1 5 3 3 0 0 0 2 5 3 3 0 0 0 5 1V5a3 3 0 0 0-3-1Z" /><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 1 5 3 3 0 0 1-2 5 3 3 0 0 1-5 1" /></svg>;
    case "book": return <svg {...common} viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2Z" /><path d="M18 3v18" /></svg>;
    case "check": return <svg {...common} viewBox="0 0 24 24"><path d="m5 12 5 5L20 7" /></svg>;
    case "upload": return <svg {...common} viewBox="0 0 24 24"><path d="M12 15V4" /><path d="m7 9 5-5 5 5" /><path d="M4 20h16" /></svg>;
    case "chart": return <svg {...common} viewBox="0 0 24 24"><path d="M4 20V6" /><path d="M4 20h16" /><path d="M8 20v-6" /><path d="M13 20V9" /><path d="M18 20v-9" /></svg>;
    case "users": return <svg {...common} viewBox="0 0 24 24"><circle cx="9" cy="8" r="3" /><path d="M4 20a5 5 0 0 1 10 0" /><path d="M16 6a3 3 0 0 1 0 6" /><path d="M18 20a5 5 0 0 0-3-4.6" /></svg>;
    case "layers": return <svg {...common} viewBox="0 0 24 24"><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5" /></svg>;
    default: return null;
  }
}

export function AppShell({
  role,
  active,
  user,
  children,
}: {
  role: "student" | "teacher";
  active: string;
  user: { name: string; avatar: string; sub: string };
  children: React.ReactNode;
}) {
  const nav = role === "student" ? STUDENT_NAV : TEACHER_NAV;
  return (
    <div className="grain min-h-screen flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-line bg-paper-raised/60 backdrop-blur-sm px-4 py-6 sticky top-0 h-screen">
        <Link href="/" className="px-2 mb-8">
          <Wordmark size={26} />
        </Link>
        <nav className="flex flex-col gap-1">
          {nav.map((item) => {
            const on = item.label === active;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  on
                    ? "bg-indigo/10 text-indigo"
                    : "text-ink-soft hover:bg-paper-raised hover:text-ink"
                }`}
              >
                <Icon name={item.icon} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto flex items-center gap-3 px-2 pt-4 border-t border-line">
          <div className="text-2xl">{user.avatar}</div>
          <div className="min-w-0">
            <div className="text-sm font-semibold truncate">{user.name}</div>
            <div className="text-xs text-ink-faint truncate">{user.sub}</div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 mesh">
        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center justify-between px-5 py-4 border-b border-line glass sticky top-0 z-40">
          <Link href="/"><Wordmark size={22} /></Link>
          <div className="text-xl">{user.avatar}</div>
        </div>
        <main className="px-5 sm:px-8 py-8 max-w-6xl mx-auto">{children}</main>
      </div>
    </div>
  );
}

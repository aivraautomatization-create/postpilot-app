import Link from "next/link";
import { Wordmark } from "./Logo";
import { Avatar } from "./Avatar";
import { Icon, type IconName } from "./Icon";

type NavItem = { href: string; label: string; icon: IconName };

const STUDENT_NAV: NavItem[] = [
  { href: "/student", label: "Dashboard", icon: "home" },
  { href: "/curriculum", label: "Curriculum", icon: "curriculum" },
  { href: "/student/profile", label: "Brain Profile", icon: "brain" },
  { href: "/lesson/l-derivatives", label: "Lessons", icon: "lessons" },
  { href: "/quiz/l-derivatives", label: "Quizzes", icon: "quiz" },
];

const TEACHER_NAV: NavItem[] = [
  { href: "/teacher", label: "Overview", icon: "home" },
  { href: "/curriculum?role=teacher", label: "Curriculum", icon: "curriculum" },
  { href: "/teacher#upload", label: "Create lesson", icon: "upload" },
  { href: "/teacher#analytics", label: "Analytics", icon: "analytics" },
  { href: "/teacher#roster", label: "Students", icon: "students" },
];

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
                <Icon name={item.icon} weight={on ? "fill" : "regular"} size={19} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto flex items-center gap-3 px-2 pt-4 border-t border-line">
          <Avatar name={user.name} size={38} />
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
          <Avatar name={user.name} size={32} />
        </div>
        <main className="px-5 sm:px-8 py-8 max-w-6xl mx-auto">{children}</main>
      </div>
    </div>
  );
}

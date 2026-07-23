import {
  House,
  Stack,
  Brain,
  BookOpen,
  CheckCircle,
  UploadSimple,
  ChartBar,
  Users,
  Target,
  ChatCircleDots,
  ChartLineUp,
  ArrowsClockwise,
  Sparkle,
  FileArrowUp,
  Lightning,
  Fire,
  Trophy,
  Clock,
  GraduationCap,
  Path,
  ShieldCheck,
  Compass,
  Warning,
  ChatCircleText,
  Play,
  PencilSimpleLine,
} from "@phosphor-icons/react/dist/ssr";

type IconWeight = "thin" | "light" | "regular" | "bold" | "fill" | "duotone";

// One curated icon vocabulary for the whole app — Phosphor, premium and
// consistent. Using the /ssr entry so icons render in server components.
const MAP = {
  home: House,
  curriculum: Stack,
  brain: Brain,
  lessons: BookOpen,
  quiz: CheckCircle,
  upload: UploadSimple,
  analytics: ChartBar,
  students: Users,
  target: Target,
  tutor: ChatCircleDots,
  growth: ChartLineUp,
  repeat: ArrowsClockwise,
  spark: Sparkle,
  file: FileArrowUp,
  bolt: Lightning,
  streak: Fire,
  trophy: Trophy,
  clock: Clock,
  grad: GraduationCap,
  path: Path,
  shield: ShieldCheck,
  compass: Compass,
  warning: Warning,
  chat: ChatCircleText,
  play: Play,
  pencil: PencilSimpleLine,
} as const;

export type IconName = keyof typeof MAP;

export function Icon({
  name,
  size = 20,
  weight = "regular",
  className,
}: {
  name: IconName;
  size?: number;
  weight?: IconWeight;
  className?: string;
}) {
  const C = MAP[name];
  return <C size={size} weight={weight} className={className} />;
}

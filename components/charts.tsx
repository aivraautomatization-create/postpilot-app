// Dependency-free SVG charts, styled for the Open Book "intelligent editorial"
// system. Distinctive by design — not stock Recharts defaults. Colors are driven
// by design tokens (SVG presentation attributes can't resolve var(), so we set
// them via `style`).

const ACCENT = "var(--primary)"; // amber
const GRID = "var(--border)";
const LABEL = "var(--muted-foreground)";
const FAINT = "var(--faint)";
const SURFACE = "var(--background)";

export function RadarChart({
  data,
  size = 280,
}: {
  data: { label: string; value: number }[]; // value 0-100
  size?: number;
}) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 44;
  const n = data.length;
  const angle = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const point = (i: number, v: number) => {
    const rr = (v / 100) * r;
    return [cx + rr * Math.cos(angle(i)), cy + rr * Math.sin(angle(i))];
  };
  const poly = data.map((d, i) => point(i, d.value).join(",")).join(" ");
  const rings = [25, 50, 75, 100];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <linearGradient id="radar-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: ACCENT, stopOpacity: 0.3 }} />
          <stop offset="1" style={{ stopColor: ACCENT, stopOpacity: 0.1 }} />
        </linearGradient>
      </defs>
      {rings.map((ring) => (
        <polygon
          key={ring}
          points={data
            .map((_, i) => point(i, ring).join(","))
            .join(" ")}
          fill="none"
          style={{ stroke: GRID }}
          strokeWidth="1"
        />
      ))}
      {data.map((_, i) => {
        const [x, y] = point(i, 100);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} style={{ stroke: GRID }} strokeWidth="1" />;
      })}
      <polygon points={poly} fill="url(#radar-fill)" style={{ stroke: ACCENT }} strokeWidth="2" />
      {data.map((d, i) => {
        const [x, y] = point(i, d.value);
        return <circle key={i} cx={x} cy={y} r="3.2" style={{ fill: ACCENT }} />;
      })}
      {data.map((d, i) => {
        const [x, y] = point(i, 118);
        return (
          <text
            key={i}
            x={x}
            y={y}
            fontSize="9.5"
            fontWeight="600"
            style={{ fill: LABEL }}
            textAnchor={Math.abs(x - cx) < 8 ? "middle" : x > cx ? "start" : "end"}
            dominantBaseline="middle"
          >
            {d.label}
          </text>
        );
      })}
    </svg>
  );
}

export function LineChart({
  data,
  height = 160,
}: {
  data: { week: string; score: number }[];
  height?: number;
}) {
  const w = 520;
  const pad = 28;
  const max = 100;
  const min = 40;
  const x = (i: number) => pad + (i * (w - pad * 2)) / (data.length - 1);
  const y = (v: number) => height - pad - ((v - min) / (max - min)) * (height - pad * 2);
  const path = data.map((d, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${y(d.score)}`).join(" ");
  const area = `${path} L ${x(data.length - 1)} ${height - pad} L ${x(0)} ${height - pad} Z`;

  return (
    <svg width="100%" viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" className="overflow-visible">
      <defs>
        <linearGradient id="line-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: ACCENT, stopOpacity: 0.18 }} />
          <stop offset="1" style={{ stopColor: ACCENT, stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      {[40, 60, 80, 100].map((g) => (
        <line key={g} x1={pad} y1={y(g)} x2={w - pad} y2={y(g)} style={{ stroke: GRID }} strokeWidth="1" />
      ))}
      <path d={area} fill="url(#line-area)" />
      <path d={path} fill="none" style={{ stroke: ACCENT }} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((d, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(d.score)} r="3.5" style={{ fill: SURFACE, stroke: ACCENT }} strokeWidth="2" />
          <text x={x(i)} y={height - 8} fontSize="10" style={{ fill: FAINT }} textAnchor="middle">
            {d.week}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function BarRow({
  label,
  value,
  max = 100,
  color = ACCENT,
  suffix = "%",
}: {
  label: string;
  value: number;
  max?: number;
  color?: string;
  suffix?: string;
}) {
  const pct = Math.round((value / max) * 100);
  return (
    <div className="flex items-center gap-3">
      <div className="w-28 shrink-0 text-sm text-ink-soft truncate">{label}</div>
      <div className="flex-1 h-2.5 rounded-full bg-line overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <div className="w-12 shrink-0 text-right text-sm font-semibold tabular">
        {value}
        {suffix}
      </div>
    </div>
  );
}

export function Ring({
  value,
  size = 120,
  label,
  color = ACCENT,
}: {
  value: number;
  size?: number;
  label?: string;
  color?: string;
}) {
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c - (value / 100) * c;
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" style={{ stroke: GRID }} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          style={{ stroke: color }}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={off}
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-2xl font-semibold tabular">{value}</div>
        {label && <div className="text-[10px] uppercase tracking-wider text-ink-faint">{label}</div>}
      </div>
    </div>
  );
}

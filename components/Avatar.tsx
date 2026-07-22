// Monogram avatar — a refined replacement for emoji faces. Amber-lit ring,
// dark fill, initials set in the display serif.
export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      className="relative inline-grid place-items-center shrink-0 rounded-full"
      style={{
        width: size,
        height: size,
        background: "color-mix(in srgb, var(--primary) 14%, var(--card))",
        boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--primary) 45%, transparent)",
      }}
    >
      <span
        className="font-display font-semibold"
        style={{ fontSize: size * 0.4, color: "var(--primary)", letterSpacing: "-0.02em" }}
      >
        {initials}
      </span>
    </span>
  );
}

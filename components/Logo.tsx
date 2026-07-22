export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
      <defs>
        <linearGradient id="ga-mark" x1="0" y1="0" x2="32" y2="32">
          <stop offset="0" stopColor="#194391" />
          <stop offset="0.55" stopColor="#4169e1" />
          <stop offset="1" stopColor="#7ca3f5" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="url(#ga-mark)" />
      {/* rising node graph — learning that adapts upward */}
      <g stroke="white" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M7 23 L13 17 L19 20 L25 10" opacity="0.95" />
      </g>
      <g fill="white">
        <circle cx="7" cy="23" r="2.1" />
        <circle cx="13" cy="17" r="2.1" />
        <circle cx="19" cy="20" r="2.1" />
        <circle cx="25" cy="10" r="2.4" />
      </g>
    </svg>
  );
}

export function Wordmark({ size = 28 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Logo size={size} />
      <span
        className="font-display font-semibold tracking-tight"
        style={{ fontSize: size * 0.74 }}
      >
        Open <span className="grad-ink">Book</span>
      </span>
    </span>
  );
}

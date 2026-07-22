// Open Book mark — an open book rendered as two facing pages fanning from a
// central spine. Editorial, geometric, premium; deep-blue → royal gradient.
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden
      className="shrink-0"
    >
      <defs>
        <linearGradient id="ob-spine" x1="6" y1="6" x2="26" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#194391" />
          <stop offset="0.55" stopColor="#4169e1" />
          <stop offset="1" stopColor="#7ca3f5" />
        </linearGradient>
      </defs>

      {/* left page */}
      <path
        d="M16 8.4C13 6.7 9.2 6.3 5.4 7.2C4.6 7.4 4 8.1 4 9V23.1C4 24.1 4.9 24.8 5.8 24.6C9.2 23.8 12.8 24.2 16 25.8Z"
        fill="url(#ob-spine)"
        fillOpacity="0.16"
        stroke="url(#ob-spine)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* right page */}
      <path
        d="M16 8.4C19 6.7 22.8 6.3 26.6 7.2C27.4 7.4 28 8.1 28 9V23.1C28 24.1 27.1 24.8 26.2 24.6C22.8 23.8 19.2 24.2 16 25.8Z"
        fill="url(#ob-spine)"
        fillOpacity="0.32"
        stroke="url(#ob-spine)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* spine */}
      <path d="M16 8.9V25.2" stroke="url(#ob-spine)" strokeWidth="1.6" strokeLinecap="round" />
      {/* page lines */}
      <g stroke="#7ca3f5" strokeWidth="1" strokeLinecap="round" opacity="0.65">
        <path d="M8.5 12.4C10.4 12.1 12.3 12.3 14 12.9" />
        <path d="M8.5 15.6C10.4 15.3 12.3 15.5 14 16.1" />
        <path d="M18 12.9C19.7 12.3 21.6 12.1 23.5 12.4" />
        <path d="M18 16.1C19.7 15.5 21.6 15.3 23.5 15.6" />
      </g>
    </svg>
  );
}

export function Wordmark({ size = 28 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Logo size={size} />
      <span
        className="font-display font-semibold tracking-tight"
        style={{ fontSize: size * 0.72 }}
      >
        Open <span className="grad-ink">Book</span>
      </span>
    </span>
  );
}

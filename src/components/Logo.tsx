type Props = { size?: number; className?: string };

export function LogoGlyph({ size = 36, className }: Props) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={className}
      aria-hidden
    >
      <defs>
        <linearGradient id="bhg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="0.55" stopColor="#a78bfa" />
          <stop offset="1" stopColor="#f472b6" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="48" height="48" rx="12" fill="url(#bhg)" />
      <g fill="#0b1020">
        {/* stylised 'BH' — two stacked loops */}
        <path d="M13 12h11a6 6 0 010 12H13zM13 18h12a6 6 0 010 12H13z" />
        <rect x="30" y="12" width="4" height="24" rx="1" />
      </g>
    </svg>
  );
}

export function LogoLockup({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className ?? ""}`}>
      <LogoGlyph size={32} />
      <div className="leading-tight">
        <div className="text-sm font-semibold tracking-wide">
          <span className="grad-text">ByteHubble</span>
        </div>
        <div className="text-[11px] uppercase tracking-[0.18em] text-brand-muted">
          AI Learning
        </div>
      </div>
    </div>
  );
}

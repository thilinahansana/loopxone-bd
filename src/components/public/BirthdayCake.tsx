/** Elegant three-tier birthday cake with flickering candles (SVG + CSS). */
export function BirthdayCake({ className = "", lit = true }: { className?: string; lit?: boolean }) {
  const candles = [104, 132, 160, 188, 216];
  return (
    <svg viewBox="0 0 320 300" className={className} role="img" aria-label="A three-tier birthday cake with lit candles">
      <defs>
        <linearGradient id="tier-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffaf3" />
          <stop offset="100%" stopColor="#f3e2cf" />
        </linearGradient>
        <linearGradient id="tier-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fae9e6" />
          <stop offset="100%" stopColor="#efc9c6" />
        </linearGradient>
        <linearGradient id="gold-band" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#a8834f" />
          <stop offset="50%" stopColor="#f4e2bf" />
          <stop offset="100%" stopColor="#a8834f" />
        </linearGradient>
        <radialGradient id="flame-g" cx="50%" cy="70%" r="60%">
          <stop offset="0%" stopColor="#fffbe8" />
          <stop offset="45%" stopColor="#ffd27a" />
          <stop offset="100%" stopColor="#ff9a3d" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="glow-g" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd98a" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* plate */}
      <ellipse cx="160" cy="278" rx="140" ry="14" fill="#e3c99a" opacity="0.45" />
      <ellipse cx="160" cy="272" rx="128" ry="11" fill="url(#gold-band)" />

      {/* bottom tier */}
      <rect x="44" y="196" width="232" height="76" rx="14" fill="url(#tier-b)" />
      <rect x="44" y="214" width="232" height="6" fill="url(#gold-band)" opacity="0.9" />
      <path d="M44 204c20 14 38-6 58 6s38-6 58 6 38-6 58 6 38-6 58 6" stroke="#fffaf3" strokeWidth="9" fill="none" strokeLinecap="round" />
      {[70, 110, 150, 190, 230, 260].map((x) => (
        <circle key={x} cx={x} cy={248} r="3.2" fill="#c6a16b" />
      ))}

      {/* middle tier */}
      <rect x="74" y="136" width="172" height="64" rx="12" fill="url(#tier-a)" />
      <rect x="74" y="178" width="172" height="5" fill="url(#gold-band)" />
      <path d="M74 144c16 12 30-4 46 6s30-4 46 6 30-4 46 6 26-4 34 2" stroke="#f3d3d1" strokeWidth="8" fill="none" strokeLinecap="round" />

      {/* top tier */}
      <rect x="100" y="90" width="120" height="50" rx="10" fill="url(#tier-b)" />
      <rect x="100" y="122" width="120" height="4" fill="url(#gold-band)" />
      <path d="M100 98c12 9 22-3 34 4s22-3 34 4 22-3 34 4 14-3 18 1" stroke="#fffaf3" strokeWidth="7" fill="none" strokeLinecap="round" />

      {/* rose on top tier */}
      <g transform="translate(160 112)">
        <circle r="7" fill="#b86f78" />
        <path d="M-4-1c1-5 8-5 9 0-3-2-6-1-6 2-1-1-2-2-3-2Z" fill="#7a2f40" />
        <path d="M-12 3c4-4 8-3 9 0-3 2-6 2-9 0Z" fill="#6b7a4f" />
        <path d="M12 3c-4-4-8-3-9 0 3 2 6 2 9 0Z" fill="#6b7a4f" />
      </g>

      {/* candles */}
      {candles.map((x, i) => (
        <g key={x}>
          <rect x={x - 3.5} y={52} width="7" height="40" rx="2" fill={i % 2 ? "#f3d3d1" : "#fffaf3"} />
          <path d={`M${x - 3.5} 60l7-5M${x - 3.5} 72l7-5M${x - 3.5} 84l7-5`} stroke="#c6a16b" strokeWidth="1.3" />
          <line x1={x} y1={52} x2={x} y2={46} stroke="#5a3a2a" strokeWidth="1.2" />
          <circle cx={x} cy={36} r="16" fill="url(#glow-g)" style={{ opacity: lit ? 1 : 0, transition: `opacity 0.6s ease ${i * 0.25}s` }} />
          <path
            className="flame"
            style={{ animationDelay: `${i * -0.23}s`, opacity: lit ? 1 : 0, transition: `opacity 0.5s ease ${i * 0.25}s` }}
            d={`M${x} 26c5 7 6 12 0 20-6-8-5-13 0-20Z`}
            fill="url(#flame-g)"
          />
        </g>
      ))}
    </svg>
  );
}

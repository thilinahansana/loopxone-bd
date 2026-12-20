/** Decorative SVG illustrations shared across both worlds. */

export function WaxSeal({ size = 72, letter = "L" }: { size?: number; letter?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <defs>
        <radialGradient id="seal-g" cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#a33a50" />
          <stop offset="55%" stopColor="#6e1f31" />
          <stop offset="100%" stopColor="#3d0f1b" />
        </radialGradient>
        <linearGradient id="seal-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f4e2bf" />
          <stop offset="50%" stopColor="#c6a16b" />
          <stop offset="100%" stopColor="#8f6c3c" />
        </linearGradient>
      </defs>
      <path
        d="M50 4c6 0 8 5 13 6s10-2 14 2 1 9 3 14 8 6 8 12-5 8-6 13 2 10-2 14-9 1-14 3-6 8-12 8-8-5-13-6-10 2-14-2-1-9-3-14-8-6-8-12 5-8 6-13-2-10 2-14 9-1 14-3 6-8 12-8Z"
        transform="translate(-2 2) scale(1.04)"
        fill="url(#seal-g)"
      />
      <circle cx="50" cy="52" r="27" fill="none" stroke="url(#seal-gold)" strokeWidth="1.4" opacity="0.85" />
      <circle cx="50" cy="52" r="23" fill="none" stroke="#f4e2bf" strokeWidth="0.5" opacity="0.35" />
      <text
        x="50"
        y="64"
        textAnchor="middle"
        fontFamily="var(--font-pinyon), cursive"
        fontSize="34"
        fill="url(#seal-gold)"
      >
        {letter}
      </text>
    </svg>
  );
}

const balloonColors = [
  ["#f7d6d3", "#e2a9a8"],
  ["#f4e2bf", "#c6a16b"],
  ["#c96e7e", "#6b2737"],
  ["#fbf6ef", "#e8d2bd"],
];

export function Balloon({
  size = 56,
  color = 0,
  className = "",
  style,
}: {
  size?: number;
  color?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const [light, dark] = balloonColors[color % balloonColors.length];
  const id = `bl-${color}`;
  return (
    <svg
      width={size}
      height={size * 2}
      viewBox="0 0 50 100"
      className={className}
      style={style}
      aria-hidden
    >
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="18%" stopColor={light} />
          <stop offset="100%" stopColor={dark} />
        </radialGradient>
      </defs>
      <path d="M25 4C38 4 46 15 46 27c0 14-11 25-21 27C15 52 4 41 4 27 4 15 12 4 25 4Z" fill={`url(#${id})`} />
      <path d="M22 54h6l-3 4Z" fill={dark} />
      <path d="M25 58c-4 8 4 14 0 22s3 12 0 18" stroke="#c6a16b" strokeWidth="0.8" fill="none" opacity="0.8" />
    </svg>
  );
}

export function BalloonCluster({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`relative h-32 w-36 ${className}`}>
      <Balloon size={46} color={0} className="balloon absolute left-0 top-4" style={{ animationDuration: "6s" }} />
      <Balloon size={54} color={1} className="balloon absolute left-10 top-0" style={{ animationDuration: "7s", animationDelay: "-2s" }} />
      <Balloon size={42} color={2} className="balloon absolute left-[5.5rem] top-6" style={{ animationDuration: "5.5s", animationDelay: "-1s" }} />
    </div>
  );
}

export function RoseSprig({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 160 160"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden
    >
      <defs>
        <radialGradient id="rose-g" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#d48b94" />
          <stop offset="60%" stopColor="#8a3a4b" />
          <stop offset="100%" stopColor="#4a1624" />
        </radialGradient>
      </defs>
      <path d="M20 150C50 120 70 95 88 62" stroke="#6b7a4f" strokeWidth="2.2" fill="none" opacity="0.8" />
      <path d="M48 118c-16-2-26 6-30 16 14 2 24-4 30-16Z" fill="#5d6b45" opacity="0.85" />
      <path d="M66 92c4-15 16-22 28-22-2 14-12 22-28 22Z" fill="#6b7a4f" opacity="0.8" />
      <g transform="translate(96 48)">
        <circle r="26" fill="url(#rose-g)" />
        <path d="M-14-4c4-14 22-16 28-4-6-4-16-4-20 6-2-4-6-4-8-2Z" fill="#c98a8f" opacity="0.7" />
        <path d="M-8 6c2-10 16-12 20-2-6-2-12 0-14 6Z" fill="#5a1f2e" opacity="0.55" />
        <path d="M-20 4c-2 14 10 22 22 20-10-2-18-10-16-22Z" fill="#9e4a5a" opacity="0.7" />
        <path d="M18 -10c8 10 6 24-6 30 6-8 8-18 6-30Z" fill="#7a2f40" opacity="0.7" />
      </g>
    </svg>
  );
}

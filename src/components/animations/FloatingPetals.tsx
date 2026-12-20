import { seededRandom } from "@/lib/random";

type Variant = "rose" | "blush" | "gold";

const palettes: Record<Variant, string[][]> = {
  rose: [
    ["#b86f78", "#7a2f40"],
    ["#c98a8f", "#8a3a4b"],
    ["#9e4a5a", "#5a1f2e"],
  ],
  blush: [
    ["#f3c4c4", "#e2a9a8"],
    ["#f7d6d3", "#e8b4b0"],
    ["#e9b9a7", "#d79a8d"],
  ],
  gold: [
    ["#e3c99a", "#a8834f"],
    ["#f4e2bf", "#c6a16b"],
  ],
};

/**
 * Pure-CSS falling rose petals. Rendered on the server with a seeded layout,
 * so it costs no JavaScript and causes no hydration mismatch.
 * Hidden entirely when the visitor prefers reduced motion.
 */
export function FloatingPetals({
  count = 14,
  variant = "rose",
  seed = 7,
  className = "",
}: {
  count?: number;
  variant?: Variant;
  seed?: number;
  className?: string;
}) {
  const rand = seededRandom(seed);
  const palette = palettes[variant];

  const petals = Array.from({ length: count }, (_, i) => {
    const size = 10 + rand() * 16;
    const [from, to] = palette[Math.floor(rand() * palette.length)];
    return {
      id: i,
      left: rand() * 100,
      size,
      duration: 14 + rand() * 14,
      delay: -rand() * 28,
      swayDuration: 3 + rand() * 3,
      drift: (rand() - 0.5) * 160,
      sway: 10 + rand() * 26,
      spin: 180 + rand() * 360,
      opacity: 0.45 + rand() * 0.45,
      blur: rand() > 0.75 ? 1.2 : 0,
      from,
      to,
    };
  });

  return (
    <div aria-hidden className={`petal-layer ${className}`}>
      {petals.map((p) => (
        <div
          key={p.id}
          className="petal"
          style={
            {
              left: `${p.left}%`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              filter: p.blur ? `blur(${p.blur}px)` : undefined,
              "--petal-drift": `${p.drift}px`,
              "--petal-spin": `${p.spin}deg`,
              "--petal-opacity": p.opacity,
              "--petal-sway": `${p.sway}px`,
            } as React.CSSProperties
          }
        >
          <span style={{ animationDuration: `${p.swayDuration}s` }}>
            <svg width={p.size} height={p.size * 1.15} viewBox="0 0 20 23">
              <defs>
                <linearGradient id={`pg-${seed}-${p.id}`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor={p.from} />
                  <stop offset="100%" stopColor={p.to} />
                </linearGradient>
              </defs>
              <path
                d="M10 1C15 4 19 9 18 15C17 20 13 22 10 22C7 22 3 20 2 15C1 9 5 4 10 1Z"
                fill={`url(#pg-${seed}-${p.id})`}
              />
              <path d="M10 4C10 10 10 16 10 21" stroke="rgba(255,255,255,0.18)" strokeWidth="0.6" fill="none" />
            </svg>
          </span>
        </div>
      ))}
    </div>
  );
}

import { seededRandom } from "@/lib/random";

type Variant = "rose" | "blush" | "gold";

const palettes: Record<Variant, string[]> = {
  rose: ["#b86f78", "#c98a8f", "#9e4a5a"],
  blush: ["#d48b94", "#c98a8f", "#b98a4a"],
  gold: ["#e3c99a", "#c6a16b"],
};

const GLYPHS = ["@", "(", ")", "~", "<3", "'", ","];

/**
 * Falling petals, drawn as characters that drop cell by cell. Rendered on the
 * server with a seeded layout, so there is no JavaScript and no hydration
 * mismatch. Hidden entirely when the visitor prefers reduced motion.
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
  const petals = Array.from({ length: count }, (_, i) => ({
    id: i,
    left: rand() * 100,
    glyph: GLYPHS[Math.floor(rand() * GLYPHS.length)],
    color: palette[Math.floor(rand() * palette.length)],
    size: 13 + rand() * 6,
    duration: 14 + rand() * 14,
    delay: -rand() * 28,
    drift: (rand() - 0.5) * 160,
    opacity: 0.45 + rand() * 0.45,
  }));

  return (
    <div aria-hidden className={`petal-layer ${className}`}>
      {petals.map((p) => (
        <span
          key={p.id}
          className="petal"
          style={
            {
              left: `${p.left}%`,
              color: p.color,
              fontSize: p.size,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              "--petal-drift": `${p.drift}px`,
              "--petal-opacity": p.opacity,
            } as React.CSSProperties
          }
        >
          {p.glyph}
        </span>
      ))}
    </div>
  );
}

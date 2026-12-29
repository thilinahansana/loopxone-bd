import { seededRandom } from "@/lib/random";

type Variant = "violet" | "moon" | "gold";

const palettes: Record<Variant, string[]> = {
  violet: ["#b48bea", "#ffc46b", "#d9a15b"],
  moon: ["#a9dcd6", "#ffc46b"],
  gold: ["#ffc46b", "#f6d399"],
};

/**
 * Embers rising from lanterns somewhere below. Rendered on the server with a
 * seeded layout, so there is no JavaScript and no hydration mismatch. Hidden
 * entirely when the visitor prefers reduced motion.
 */
export function FloatingMotes({
  count = 14,
  variant = "violet",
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
  const motes = Array.from({ length: count }, (_, i) => ({
    id: i,
    left: rand() * 100,
    color: palette[Math.floor(rand() * palette.length)],
    size: 5 + rand() * 9,
    duration: 13 + rand() * 15,
    delay: -rand() * 28,
    drift: (rand() - 0.5) * 170,
    opacity: 0.4 + rand() * 0.5,
  }));

  return (
    <div aria-hidden className={`mote-layer ${className}`}>
      {motes.map((m) => (
        <span
          key={m.id}
          className="mote"
          style={
            {
              left: `${m.left}%`,
              width: m.size,
              height: m.size,
              animationDuration: `${m.duration}s`,
              animationDelay: `${m.delay}s`,
              "--mote-color": m.color,
              "--mote-drift": `${m.drift}px`,
              "--mote-opacity": m.opacity,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

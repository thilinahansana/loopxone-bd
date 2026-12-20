import { seededRandom } from "@/lib/random";

/** Softly twinkling points of light. Server-rendered, CSS-animated. */
export function Starfield({
  count = 40,
  seed = 3,
  color = "#e3c99a",
  className = "",
}: {
  count?: number;
  seed?: number;
  color?: string;
  className?: string;
}) {
  const rand = seededRandom(seed);
  const stars = Array.from({ length: count }, (_, i) => ({
    id: i,
    top: rand() * 100,
    left: rand() * 100,
    size: 1 + rand() * 2.4,
    duration: 2.5 + rand() * 4,
    delay: -rand() * 6,
  }));

  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {stars.map((s) => (
        <span
          key={s.id}
          className="twinkle absolute rounded-full"
          style={{
            top: `${s.top}%`,
            left: `${s.left}%`,
            width: s.size,
            height: s.size,
            background: color,
            boxShadow: `0 0 ${s.size * 4}px ${color}`,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

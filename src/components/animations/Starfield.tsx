import { seededRandom } from "@/lib/random";

/** Twinkling four-pointed stars. Server-rendered, CSS-animated. */
export function Starfield({
  count = 40,
  seed = 3,
  color = "#f6d399",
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
    size: 5 + rand() * 11,
    duration: 2.5 + rand() * 4,
    delay: -rand() * 6,
  }));

  return (
    <span aria-hidden className={`pointer-events-none absolute inset-0 block overflow-hidden ${className}`} style={{ color }}>
      {stars.map((s) => (
        <span
          key={s.id}
          className="twinkle absolute"
          style={{ top: `${s.top}%`, left: `${s.left}%`, width: s.size, height: s.size, animationDuration: `${s.duration}s`, animationDelay: `${s.delay}s` }}
        />
      ))}
    </span>
  );
}

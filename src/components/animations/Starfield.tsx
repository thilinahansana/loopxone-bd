import { seededRandom } from "@/lib/random";

const GLYPHS = [".", ".", "+", "*", "'"];

/** Twinkling characters. Server-rendered, CSS-animated. */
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
    glyph: GLYPHS[Math.floor(rand() * GLYPHS.length)],
    duration: 2.5 + rand() * 4,
    delay: -rand() * 6,
  }));

  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} style={{ color }}>
      {stars.map((s) => (
        <span
          key={s.id}
          className="twinkle absolute text-sm"
          style={{ top: `${s.top}%`, left: `${s.left}%`, animationDuration: `${s.duration}s`, animationDelay: `${s.delay}s` }}
        >
          {s.glyph}
        </span>
      ))}
    </div>
  );
}

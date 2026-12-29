import { Starfield } from "@/components/animations/Starfield";

const TIERS = [
  { x: 32, y: 214, w: 256, h: 70, fill: "#5a4390", light: "#8a6fbb", drip: 11 },
  { x: 68, y: 150, w: 184, h: 66, fill: "#2b6672", light: "#5fa9ae", drip: 8 },
  { x: 104, y: 94, w: 112, h: 58, fill: "#8d4b68", light: "#cb819b", drip: 5 },
];
const CANDLES = [122, 141, 160, 179, 198];

/** Icing that runs over the edge in uneven drops. */
const icing = (x: number, y: number, w: number, n: number) => {
  const step = w / n;
  let d = `M${x} ${y + 6}q0-10 10-10h${w - 20}q10 0 10 10`;
  for (let i = 0; i < n; i++) d += `c0 ${13 + ((i * 7) % 4) * 5}-${step} ${13 + ((i * 7) % 4) * 5}-${step} 0`;
  return `${d}Z`;
};

/** A three-tier cake under a slow turn of stars. Its candles light one after another. */
export function BirthdayCake({ className = "", lit = true }: { className?: string; lit?: boolean }) {
  return (
    <div role="img" aria-label="A three-tier birthday cake with lit candles" className={`relative ${className}`}>
      <Starfield count={16} seed={21} className="!bottom-1/3" />
      <svg aria-hidden viewBox="0 0 320 320" className="relative w-full overflow-visible">
        <defs>
          <radialGradient id="candle-glow">
            <stop offset="0" stopColor="#ffd88f" stopOpacity=".9" />
            <stop offset="1" stopColor="#ffc46b" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="plate" x1="0" x2="1">
            <stop offset="0" stopColor="#7a4d25" />
            <stop offset=".4" stopColor="#f6d399" />
            <stop offset="1" stopColor="#8a5a2c" />
          </linearGradient>
          {TIERS.map((t, i) => (
            <linearGradient key={i} id={`tier-${i}`} x1="0" x2="1">
              <stop offset="0" stopColor={t.light} />
              <stop offset="1" stopColor={t.fill} />
            </linearGradient>
          ))}
        </defs>
        <ellipse cx="160" cy="290" rx="150" ry="14" fill="url(#plate)" />
        <path d="M118 300h84l14 16H104Z" fill="url(#plate)" />
        {TIERS.map((t, i) => (
          <g key={i}>
            <rect x={t.x} y={t.y} width={t.w} height={t.h} rx="9" fill={`url(#tier-${i})`} />
            {Array.from({ length: t.drip }, (_, j) => {
              const x = t.x + (t.w / t.drip) * (j + 0.5);
              const y = t.y + t.h - 18;
              return <path key={j} d={`M${x} ${y - 7}l1.800 5.200 5.200 1.800-5.200 1.800-1.800 5.200-1.800-5.200-5.200-1.800 5.200-1.800Z`} fill="#f6d399" opacity={j % 2 ? 0.95 : 0.6} />;
            })}
            <path d={icing(t.x, t.y, t.w, t.drip)} fill="#fdf3dc" />
          </g>
        ))}
        {CANDLES.map((x, i) => (
          <g key={x}>
            <rect x={x - 3.5} y={i % 2 ? 58 : 52} width="7" height={i % 2 ? 34 : 40} rx="2" fill={i % 2 ? "#cdb8f0" : "#a9dcd6"} />
            <g className="transition-opacity duration-700" style={{ opacity: lit ? 1 : 0, transitionDelay: `${i * 260}ms` }}>
              <circle cx={x} cy={i % 2 ? 46 : 40} r="26" fill="url(#candle-glow)" opacity=".7" />
              <path
                className="flame"
                style={{ animationDelay: `${-i * 0.37}s` }}
                d={`M${x} ${i % 2 ? 34 : 28}c7 10 6 20 0 21s-7-11 0-21Z`}
                fill="#ffb64f"
              />
              <path d={`M${x} ${i % 2 ? 44 : 38}c3 5 3 9 0 10s-3-5 0-10Z`} fill="#fff6df" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

/** The signs she draws. Each is a list of points in a 100 x 100 box. */
export type SpellId = "glow" | "bloom" | "warm" | "open";
type Point = [number, number];
type Spell = { name: string; sign: string; task: string; color: string; closed: boolean; points: Point[] };

const around = (at: (a: number) => Point): Point[] => Array.from({ length: 49 }, (_, i) => at((i / 48) * Math.PI * 2));

export const SPELLS: Record<SpellId, Spell> = {
  glow: {
    name: "Lumelia",
    sign: "the moon",
    task: "The candles have forgotten how to shine.",
    color: "#ffd98f",
    closed: true,
    points: around((a) => [50 + 38 * Math.sin(a), 50 - 38 * Math.cos(a)]),
  },
  bloom: {
    name: "Florabel",
    sign: "the mountain",
    task: "The brambles only move for someone gentle.",
    color: "#ff9dbb",
    closed: false,
    points: [[10, 84], [50, 14], [90, 84]],
  },
  warm: {
    name: "Emberlin",
    sign: "the lightning",
    task: "Something here is frozen, and a little lonely.",
    color: "#8fd8ff",
    closed: false,
    points: [[14, 16], [86, 16], [14, 84], [86, 84]],
  },
  open: {
    name: "Amorette",
    sign: "the heart",
    task: "This lock has no key. It never needed one.",
    color: "#ff7ea5",
    closed: true,
    points: around((a) => [50 + 2.5 * 16 * Math.sin(a) ** 3, 45 - 2.5 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]),
  },
};

export const outline = ({ points, closed }: Spell) => `M${points.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}${closed ? "Z" : ""}`;

const COUNT = 48;
/** Evenly spaced points, centred, with the longer side one unit long. */
function even(points: Point[]): Point[] {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  const total = lengths.reduce((a, b) => a + b, 0);
  const out: Point[] = [];
  let i = 0;
  let walked = 0;
  for (let n = 0; n < COUNT; n++) {
    const want = (n / (COUNT - 1)) * total;
    while (i < lengths.length - 1 && walked + lengths[i] < want) walked += lengths[i++];
    const k = lengths[i] ? Math.min(1, (want - walked) / lengths[i]) : 0;
    out.push([points[i][0] + (points[i + 1][0] - points[i][0]) * k, points[i][1] + (points[i + 1][1] - points[i][1]) * k]);
  }
  const xs = out.map((p) => p[0]);
  const ys = out.map((p) => p[1]);
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const size = Math.max(right - left, bottom - top) || 1;
  return out.map(([x, y]) => [(x - (left + right) / 2) / size, (y - (top + bottom) / 2) / size]);
}

/** Average distance between a drawing and a sign: 0 is perfect. Any size, place, direction or starting point will do. */
export function offBy(drawn: Point[], id: SpellId): number {
  if (drawn.length < 6) return 1;
  const a = even(drawn);
  const b = even(SPELLS[id].points);
  let best = 1;
  for (const way of [b, [...b].reverse()]) {
    for (let shift = 0; shift < (SPELLS[id].closed ? COUNT : 1); shift += 2) {
      let sum = 0;
      for (let i = 0; i < COUNT; i++) {
        const q = way[(i + shift) % COUNT];
        sum += Math.hypot(a[i][0] - q[0], a[i][1] - q[1]);
      }
      best = Math.min(best, sum / COUNT);
    }
  }
  return best;
}
/** Wobbly fingers are welcome. */
export const CLOSE_ENOUGH = 0.17;

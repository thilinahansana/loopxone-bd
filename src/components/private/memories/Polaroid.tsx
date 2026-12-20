import { Camera, Star } from "lucide-react";
import { PlaceholderBadge } from "@/components/private/PlaceholderBadge";
import type { Memory } from "@/lib/data/private";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function formatMemoryDate(date: string | null): string | null {
  if (!date) return null;
  const d = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : dateFormat.format(d);
}

/** A polaroid photo card. Private images load through the authenticated media route. */
export function Polaroid({ memory, tilt = 0 }: { memory: Memory; tilt?: number }) {
  return (
    <div
      className="relative rounded-[4px] bg-[#fbf7f0] p-3 pb-5 shadow-[0_30px_60px_-25px_rgba(0,0,0,0.85)] transition duration-500 group-hover:rotate-0 group-hover:scale-[1.03] group-hover:shadow-[0_40px_80px_-25px_rgba(198,161,107,0.45)]"
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      {/* washi tape */}
      <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-[-3deg] bg-[#e3c99a]/60 shadow-sm" />
      <div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-br from-[#3a1621] to-[#1d0c12]">
        {memory.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated media
          <img src={memory.imageUrl} alt={memory.title} loading="lazy" className="size-full object-cover" />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-gold/50">
            <Camera className="size-8" aria-hidden />
            <span className="text-[0.6rem] font-semibold tracking-[0.25em] uppercase">Photo coming soon</span>
          </div>
        )}
        {memory.milestone && (
          <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 text-[0.58rem] font-semibold tracking-[0.18em] text-gold uppercase backdrop-blur">
            <Star className="size-3 fill-current" aria-hidden /> Milestone
          </span>
        )}
      </div>
      <p className="mt-3 text-center font-script text-2xl leading-tight text-rose-deep">{memory.title}</p>
      {formatMemoryDate(memory.date) && (
        <p className="mt-1 text-center text-[0.65rem] font-semibold tracking-[0.2em] text-[#8f6c3c] uppercase">
          {formatMemoryDate(memory.date)}
        </p>
      )}
      {memory.placeholder && (
        <div className="mt-2 text-center">
          <PlaceholderBadge tone="light" />
        </div>
      )}
    </div>
  );
}

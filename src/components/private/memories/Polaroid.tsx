import { AsciiArt } from "@/components/ascii/AsciiArt";
import { AsciiPhoto } from "@/components/ascii/AsciiPhoto";
import { Star } from "@/components/ui/icons";
import { PlaceholderBadge } from "@/components/private/PlaceholderBadge";
import type { Memory } from "@/lib/data/private";

const FRAME = String.raw`
+------------+
|   *    .   |
|     /\     |
|  /\/  \/\  |
| /        \ |
+------------+`;

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function formatMemoryDate(date: string | null): string | null {
  if (!date) return null;
  const d = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : dateFormat.format(d);
}

/** A polaroid photo card. Private images load through the authenticated media route. */
export function Polaroid({ memory }: { memory: Memory }) {
  return (
    <div
      className="sheet relative p-2 pb-4 transition"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#1d0c12]">
        {memory.imageUrl ? (
          <AsciiPhoto src={memory.imageUrl} alt={memory.title} className="size-full" />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-gold/50">
            <AsciiArt className="text-xs" art={FRAME} />
            <span className="text-[0.7rem] font-semibold tracking-[0.06em] uppercase">Photo coming soon</span>
          </div>
        )}
        {memory.milestone && (
          <span className="absolute right-2 top-2 inline-flex items-center gap-1 bg-black/45 px-2 py-0.5 text-[0.7rem] font-semibold tracking-[0.06em] text-gold uppercase">
            <Star className="size-3 fill-current" aria-hidden /> Milestone
          </span>
        )}
      </div>
      <p className="mt-3 text-center font-script text-2xl leading-tight text-rose-deep">{memory.title}</p>
      {formatMemoryDate(memory.date) && (
        <p className="mt-1 text-center text-[0.7rem] font-semibold tracking-[0.06em] text-[#8f6c3c] uppercase">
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

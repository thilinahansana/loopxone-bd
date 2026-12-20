import { MapPin, Star } from "lucide-react";
import { HeartButton } from "@/components/public/HeartButton";
import { avatarPresets } from "@/data/public-content";
import type { PublicWish } from "@/types/content";

function Avatar({ avatar, name }: { avatar: string | null; name: string }) {
  const presetId = avatar?.startsWith("preset:") ? avatar.slice(7) : null;
  const preset = avatarPresets.find((a) => a.id === presetId);
  if (avatar?.startsWith("/api/media/wish-avatar/")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- small re-encoded avatar served by our own route
      <img src={avatar} alt="" loading="lazy" className="size-11 shrink-0 rounded-full object-cover ring-2 ring-white" />
    );
  }
  if (preset) {
    return (
      <span
        aria-hidden
        className={`grid size-11 shrink-0 place-items-center rounded-full bg-gradient-to-br text-xl ring-2 ring-white ${preset.bg}`}
      >
        {preset.emoji}
      </span>
    );
  }
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <span
      aria-hidden
      className="grid size-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blush to-blush-deep font-serif text-lg text-wine ring-2 ring-white"
    >
      {initials || "♥"}
    </span>
  );
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

/**
 * A wish on the wall. All text is rendered as React text nodes (escaped),
 * never as HTML, so a submitted message can't inject markup.
 */
export function WishCard({ wish, example = false }: { wish: PublicWish; example?: boolean }) {
  return (
    <article
      className={`relative flex h-full flex-col rounded-3xl p-6 ${
        example
          ? "border border-dashed border-wine/25 bg-white/40"
          : "glass-light"
      }`}
    >
      {example && (
        <span className="absolute right-4 top-4 rounded-full bg-ink/5 px-2.5 py-1 text-[0.6rem] font-semibold tracking-[0.2em] text-ink/50 uppercase">
          Example
        </span>
      )}
      {wish.isFeatured && !example && (
        <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-gold/15 px-2.5 py-1 text-[0.6rem] font-semibold tracking-[0.2em] text-[#8f6c3c] uppercase">
          <Star className="size-3 fill-current" aria-hidden /> Featured
        </span>
      )}
      <span aria-hidden className="font-serif text-5xl leading-none text-gold/60">“</span>
      <p className="-mt-3 flex-1 font-serif text-lg leading-relaxed whitespace-pre-line text-ink/85">
        {wish.message}
      </p>
      {!example && (
        <footer className="mt-6 flex items-center gap-3 border-t border-wine/10 pt-4">
          <Avatar avatar={wish.avatar} name={wish.name} />
          <div className="min-w-0">
            <p className="truncate font-semibold text-wine">{wish.name}</p>
            <p className="flex flex-wrap items-center gap-x-2 text-xs text-ink/55">
              {wish.relationship && <span>{wish.relationship}</span>}
              {wish.location && (
                <span className="inline-flex items-center gap-0.5">
                  <MapPin className="size-3" aria-hidden />
                  {wish.location}
                </span>
              )}
              <time dateTime={wish.createdAt}>{dateFormat.format(new Date(wish.createdAt))}</time>
            </p>
          </div>
          <div className="ml-auto shrink-0">
            <HeartButton wishId={wish.id} initial={wish.hearts} />
          </div>
        </footer>
      )}
    </article>
  );
}

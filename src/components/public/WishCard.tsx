import { MapPin, Star } from "@/components/ui/icons";
import { HeartButton } from "@/components/public/HeartButton";
import { AvatarGlyph } from "@/components/public/AvatarGlyph";
import { avatarPresets } from "@/data/public-content";
import type { PublicWish } from "@/types/content";

function Avatar({ avatar, name }: { avatar: string | null; name: string }) {
  const presetId = avatar?.startsWith("preset:") ? avatar.slice(7) : null;
  const preset = avatarPresets.find((a) => a.id === presetId);
  if (avatar?.startsWith("/api/media/wish-avatar/")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- small re-encoded avatar served by our own route
      <img src={avatar} alt="" loading="lazy" className="size-11 shrink-0 rounded-full object-cover" />
    );
  }
  if (preset) {
    return (
      <span
        aria-hidden
        className="grid size-11 shrink-0 place-items-center rounded-full border border-wine/40 bg-blush-light text-sm font-bold text-wine"
      >
        <AvatarGlyph id={preset.id} />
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
      className="grid size-11 shrink-0 place-items-center rounded-full border border-wine/40 bg-blush-light text-sm font-bold text-wine"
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
      className={`relative flex h-full flex-col p-3 ${
        example
          ? "rounded-xl border border-wine/25 bg-white/5"
          : "glass-light"
      }`}
    >
      {example && (
        <span className="absolute right-4 top-4 bg-ink/5 px-2.5 py-1 text-[0.7rem] font-semibold tracking-[0.06em] text-ink/50 uppercase">
          Example
        </span>
      )}
      {wish.isFeatured && !example && (
        <span className="absolute right-4 top-4 inline-flex items-center gap-1 bg-gold/15 px-2.5 py-1 text-[0.7rem] font-semibold tracking-[0.06em] text-[#855516] uppercase">
          <Star className="size-3 fill-current" aria-hidden /> Featured
        </span>
      )}
      <span aria-hidden className="h-7 font-script text-5xl leading-none text-gold">“</span>
      <p className="mt-2 flex-1 font-serif text-lg leading-relaxed whitespace-pre-line text-ink/85">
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

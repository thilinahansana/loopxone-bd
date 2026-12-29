import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search, X } from "@/components/ui/icons";
import { MagicScene } from "@/components/magic/MagicScene";
import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/public/SectionHeading";
import { ShareButtons } from "@/components/public/ShareButtons";
import { WishCard } from "@/components/public/WishCard";
import { WishForm } from "@/components/public/WishForm";
import { getApprovedWishes } from "@/lib/data/public";
import { exampleWishes } from "@/data/public-content";

export const metadata: Metadata = {
  title: "Birthday Wishes",
  description: "Leave a birthday wish for My Love and read wishes from everyone who loves her.",
};

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

function pageHref(page: number, q?: string) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return `/birthday/wishes${qs ? `?${qs}` : ""}#wall`;
}

export default async function WishesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>;
}) {
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim().slice(0, 60) || undefined;
  const pageParam = Number(Array.isArray(sp.page) ? sp.page[0] : sp.page);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? Math.floor(pageParam) : 1;

  const result = await getApprovedWishes({ query: q, page, pageSize: PAGE_SIZE });
  const isEmptyWall = result.total === 0 && !q;

  return (
    <main className="mx-auto max-w-6xl px-5 pt-14 pb-10 sm:px-8 sm:pt-20">
      <MagicScene name="wishes" className="mx-auto -mt-6 mb-4 h-64 max-w-3xl sm:h-80" />
      <SectionHeading
        eyebrow="The lantern shore"
        title="Wishes for My Love"
        description="Every lantern carries a wish. These ones come from friends, family and everyone who wants to make her birthday a little brighter."
      />

      <div id="leave-a-wish" className="mx-auto mt-12 max-w-2xl scroll-mt-28">
        <Reveal inView>
          <WishForm />
        </Reveal>
      </div>

      <section id="wall" aria-labelledby="wall-heading" className="mt-20 scroll-mt-28">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <h2 id="wall-heading" className="font-serif text-3xl text-wine">
            {result.total > 0 ? `${result.total} ${result.total === 1 ? "wish" : "wishes"} so far` : "The wall"}
          </h2>
          {!isEmptyWall && (
            <form role="search" action="/birthday/wishes#wall" className="flex w-full max-w-xs items-center gap-2 rounded-full border border-wine/25 bg-white/5 py-1 pr-1 pl-4 focus-within:border-gold sm:w-auto">
              <Search className="size-4 shrink-0 text-ink/40" aria-hidden />
              <label htmlFor="wish-search" className="sr-only">
                Search wishes by name
              </label>
              <input
                id="wish-search"
                name="q"
                defaultValue={q}
                maxLength={60}
                placeholder="Search by name"
                className="min-w-0 flex-1 bg-transparent py-2 text-base text-ink placeholder:text-ink/40 focus:outline-none sm:text-sm"
              />
              {q && (
                <Link href="/birthday/wishes#wall" aria-label="Clear search" className="grid size-8 place-items-center text-ink/50 hover:text-wine">
                  <X className="size-4" />
                </Link>
              )}
              <button type="submit" className="min-h-9 bg-wine px-4 text-[0.7rem] font-semibold tracking-[0.06em] text-cream uppercase">
                Search
              </button>
            </form>
          )}
        </div>

        {result.wishes.length > 0 ? (
          <div className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5 [&>*]:break-inside-avoid">
            {result.wishes.map((wish, i) => (
              <Reveal key={wish.id} inView delay={(i % 3) * 0.08}>
                <WishCard wish={wish} />
              </Reveal>
            ))}
          </div>
        ) : q ? (
          <p className="mt-12 text-center font-serif text-xl text-ink/60 italic">
            No wishes from “{q}” yet.{" "}
            <Link href="/birthday/wishes#wall" className="text-wine underline underline-offset-4">
              Show all wishes
            </Link>
          </p>
        ) : (
          <div className="mt-10">
            <div className="mx-auto max-w-xl text-center">
              <p className="font-serif text-2xl text-wine">The wall is waiting for its first wish</p>
              <p className="mt-2 text-sm text-ink/60">
                {result.configured
                  ? "Be the first to leave a message. Here are a few ideas to get you started:"
                  : "Wishes will open very soon. Here are a few ideas for what you might write:"}
              </p>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {exampleWishes.map((message, i) => (
                <WishCard
                  key={i}
                  example
                  wish={{ id: `example-${i}`, name: "", relationship: null, message, avatar: null, location: null, isFeatured: false, hearts: 0, createdAt: "" }}
                />
              ))}
            </div>
          </div>
        )}

        {result.pageCount > 1 && (
          <nav aria-label="Wish pages" className="mt-10 flex items-center justify-center gap-3">
            {result.page > 1 ? (
              <Link href={pageHref(result.page - 1, q)} className="inline-flex min-h-11 items-center gap-1 border border-wine/20 px-4 text-xs font-semibold tracking-[0.06em] text-wine uppercase hover:bg-white/10">
                <ChevronLeft className="size-4" aria-hidden /> Newer
              </Link>
            ) : null}
            <span className="text-sm text-ink/55 tabular-nums">
              Page {result.page} of {result.pageCount}
            </span>
            {result.page < result.pageCount ? (
              <Link href={pageHref(result.page + 1, q)} className="inline-flex min-h-11 items-center gap-1 border border-wine/20 px-4 text-xs font-semibold tracking-[0.06em] text-wine uppercase hover:bg-white/10">
                Older <ChevronRight className="size-4" aria-hidden />
              </Link>
            ) : null}
          </nav>
        )}
      </section>

      <div className="mt-16 text-center">
        <p className="text-sm text-ink/60">Invite others to celebrate My Love</p>
        <ShareButtons path="/birthday/wishes" className="mt-3" />
      </div>
    </main>
  );
}

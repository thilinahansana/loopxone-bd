import Link from "next/link";
import { ArrowLeft } from "@/components/ui/icons";
import { requirePrivateSession } from "@/lib/auth/guards";
import { FloatingMotes } from "@/components/animations/FloatingMotes";
import { EnchantedSky } from "@/components/magic/EnchantedSky";
import { ChapterNav } from "@/components/private/ChapterNav";
import { PreloadMusic } from "@/components/private/music/PreloadMusic";

/** Shared frame for every private chapter. Server-side session check first. */
export default async function ChapterLayout({ children }: { children: React.ReactNode }) {
  await requirePrivateSession();

  return (
    <div className="relative isolate min-h-dvh overflow-x-clip bg-night text-ivory">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <EnchantedSky />
        <FloatingMotes count={9} seed={23} />
      </div>
      <PreloadMusic />

      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
        <div className="glass-dark mx-auto flex max-w-6xl items-center justify-between gap-3 py-1.5 pr-2 pl-2">
          <Link
            href="/private"
            className="inline-flex min-h-10 items-center gap-2 px-3 text-[0.7rem] font-semibold tracking-[0.06em] text-ivory/70 uppercase transition hover:text-gold"
          >
            <ArrowLeft className="size-4" aria-hidden />
            <span className="hidden sm:inline">Our universe</span>
          </Link>
          <ChapterNav />
        </div>
      </header>

      <div className="relative pb-32">
        {children}
      </div>
    </div>
  );
}

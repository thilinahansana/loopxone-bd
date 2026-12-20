import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requirePrivateSession } from "@/lib/auth/guards";
import { FloatingPetals } from "@/components/animations/FloatingPetals";
import { Starfield } from "@/components/animations/Starfield";
import { ChapterNav } from "@/components/private/ChapterNav";
import { PreloadMusic } from "@/components/private/music/PreloadMusic";

/** Shared frame for every private chapter. Server-side session check first. */
export default async function ChapterLayout({ children }: { children: React.ReactNode }) {
  await requirePrivateSession();

  return (
    <div className="grain relative isolate min-h-dvh overflow-x-clip bg-night text-ivory">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-1/2 top-[-20%] h-[60vh] w-[110vw] -translate-x-1/2 rounded-full bg-rose-deep/55 blur-[130px]" />
        <div className="absolute bottom-[-25%] right-[-10%] h-[50vh] w-[60vw] rounded-full bg-[#3b1420]/70 blur-[120px]" />
      </div>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <Starfield count={30} seed={57} />
        <FloatingPetals count={9} seed={23} />
      </div>
      <PreloadMusic />

      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
        <div className="glass-dark mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full py-1.5 pr-2 pl-2">
          <Link
            href="/private"
            className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-[0.68rem] font-semibold tracking-[0.2em] text-ivory/70 uppercase transition hover:text-gold"
          >
            <ArrowLeft className="size-4" aria-hidden />
            <span className="hidden sm:inline">Our universe</span>
          </Link>
          <ChapterNav />
        </div>
      </header>

      <div className="relative pb-32">{children}</div>
    </div>
  );
}

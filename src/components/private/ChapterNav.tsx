"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CHAPTER_LINKS } from "@/components/private/chapter-links";

/** "Chapter III of VII" with previous / next links. */
export function ChapterNav() {
  const pathname = usePathname();
  const i = CHAPTER_LINKS.findIndex((c) => pathname === `/private/${c.slug}`);
  if (i < 0) return null;
  const prev = CHAPTER_LINKS[i - 1];
  const next = CHAPTER_LINKS[i + 1];
  const btn =
    "grid size-10 place-items-center rounded-full text-ivory/60 transition hover:bg-gold/10 hover:text-gold aria-disabled:pointer-events-none aria-disabled:opacity-25";

  return (
    <nav aria-label="Chapters" className="flex items-center gap-1">
      {prev ? (
        <Link href={`/private/${prev.slug}`} className={btn} aria-label={`Previous chapter: ${prev.title}`}>
          <ChevronLeft className="size-4" />
        </Link>
      ) : (
        <span className={btn} aria-disabled>
          <ChevronLeft className="size-4" />
        </span>
      )}
      <p className="px-1 text-center text-[0.65rem] font-semibold tracking-[0.2em] text-gold uppercase">
        <span className="hidden sm:inline">Chapter </span>
        {CHAPTER_LINKS[i].numeral}
        <span className="text-ivory/40"> · {CHAPTER_LINKS[i].title}</span>
      </p>
      {next ? (
        <Link href={`/private/${next.slug}`} className={btn} aria-label={`Next chapter: ${next.title}`}>
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span className={btn} aria-disabled>
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}

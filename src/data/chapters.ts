/**
 * Chapters of the private world: titles and routes only (no private content),
 * used by the hub and by the chapter navigation.
 */
export type ChapterIcon = "letter" | "memories" | "music" | "reasons" | "treasure" | "gifts" | "finale";

export type Chapter = {
  numeral: string;
  slug: string;
  title: string;
  teaser: string;
  icon: ChapterIcon;
};

export const chapters: Chapter[] = [
  { numeral: "I", slug: "letter", title: "A Letter for You", teaser: "Words I have been saving, just for today.", icon: "letter" },
  { numeral: "II", slug: "memories", title: "Our Memories", teaser: "The moments that made us, us.", icon: "memories" },
  { numeral: "III", slug: "music", title: "Our Music", teaser: "The songs that sound like you.", icon: "music" },
  { numeral: "IV", slug: "reasons", title: "365 Reasons", teaser: "One for every day of your new year.", icon: "reasons" },
  { numeral: "V", slug: "treasure-hunt", title: "The Treasure Hunt", teaser: "Follow the clues. Only you can solve them.", icon: "treasure" },
  { numeral: "VI", slug: "gifts", title: "Mystery Gifts", teaser: "Four little boxes, waiting for you.", icon: "gifts" },
  { numeral: "VII", slug: "finale", title: "The Finale", teaser: "Save this one for last.", icon: "finale" },
];

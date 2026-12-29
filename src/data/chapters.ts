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
  { numeral: "I", slug: "letter", title: "A Letter for You", teaser: "Break the seal. The words have been waiting for you.", icon: "letter" },
  { numeral: "II", slug: "memories", title: "Our Memories", teaser: "Every paper boat on the lake is carrying one of our days.", icon: "memories" },
  { numeral: "III", slug: "music", title: "Our Music", teaser: "A singing disc that only knows our songs.", icon: "music" },
  { numeral: "IV", slug: "reasons", title: "365 Reasons", teaser: "One light for every day of your new year.", icon: "reasons" },
  { numeral: "V", slug: "treasure-hunt", title: "The Treasure Hunt", teaser: "The wayfinder is restless. Only you can read it.", icon: "treasure" },
  { numeral: "VI", slug: "gifts", title: "Mystery Gifts", teaser: "Four charmed chests, waiting for your hand.", icon: "gifts" },
  { numeral: "VII", slug: "finale", title: "The Finale", teaser: "The last door. Save it for when the others are open.", icon: "finale" },
];

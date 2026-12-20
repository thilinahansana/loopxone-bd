/**
 * Site-wide configuration. Safe to import from client components:
 * nothing in this file is private.
 */
export const site = {
  name: "A World Made for My Love",
  herName: "My Love",
  /** Midnight at the start of her birthday, Sri Lanka time (UTC+05:30). */
  birthdayISO: "2027-01-05T00:00:00+05:30",
  birthdayLabel: "January 05, 2027",
  timeZone: "Asia/Colombo",
} as const;

export const birthdayDate = new Date(site.birthdayISO);

/** Length of the celebration window once the birthday begins (24 hours). */
export const CELEBRATION_WINDOW_MS = 24 * 60 * 60 * 1000;

export type BirthdayPhase = "before" | "today" | "after";

export function getBirthdayPhase(now: Date = new Date()): BirthdayPhase {
  const start = birthdayDate.getTime();
  const t = now.getTime();
  if (t < start) return "before";
  if (t < start + CELEBRATION_WINDOW_MS) return "today";
  return "after";
}

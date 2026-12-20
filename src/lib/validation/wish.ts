import { z } from "zod";
import { avatarPresets } from "@/data/public-content";

/** Removes control characters (keeps line breaks) and collapses runs of blank lines. */
export function cleanText(value: string): string {
  return value
    .normalize("NFC")
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const URL_PATTERN = /(https?:\/\/|www\.)\S+/gi;

const optionalShort = (max: number, label: string) =>
  z
    .string()
    .max(max, `${label} can be at most ${max} characters.`)
    .transform((v) => cleanText(v) || undefined)
    .optional();

const avatarIds = avatarPresets.map((a) => a.id) as [string, ...string[]];

/** Shared by the client form (instant feedback) and the server action (authoritative). */
export const wishSchema = z.object({
  name: z
    .string({ message: "Please tell us your name." })
    .transform(cleanText)
    .pipe(
      z
        .string()
        .min(2, "Please tell us your name.")
        .max(60, "Your name can be at most 60 characters."),
    ),
  relationship: optionalShort(60, "Relationship"),
  location: optionalShort(60, "Location"),
  message: z
    .string({ message: "Please write a birthday message." })
    .transform(cleanText)
    .pipe(
      z
        .string()
        .min(3, "Please write a birthday message.")
        .max(600, "Please keep your message under 600 characters.")
        .refine((m) => (m.match(URL_PATTERN) ?? []).length === 0, "Links aren’t allowed in wishes."),
    ),
  avatar: z.enum(avatarIds).optional(),
});

export type WishInput = z.input<typeof wishSchema>;
export type WishData = z.output<typeof wishSchema>;

export type WishFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof WishInput, string>>;
};

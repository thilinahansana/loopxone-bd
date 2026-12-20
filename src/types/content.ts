import type { WishStatus } from "@/lib/store/types";

export type { WishStatus };

/** Public shape of a wish: only fields that are safe to show anyone. */
export type PublicWish = {
  id: string;
  name: string;
  relationship: string | null;
  message: string;
  /** "preset:<id>", an image URL, or null. */
  avatar: string | null;
  location: string | null;
  isFeatured: boolean;
  hearts: number;
  createdAt: string;
};

export type AdminWish = PublicWish & { status: WishStatus };

export type Dedication = {
  title: string;
  paragraphs: string[];
  signature: string;
};

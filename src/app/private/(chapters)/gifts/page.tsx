import type { Metadata } from "next";
import { getGifts } from "@/lib/data/private";
import { MysteryGifts } from "@/components/private/gifts/MysteryGifts";

export const metadata: Metadata = { title: "Mystery Gifts" };

export default async function GiftsPage() {
  const gifts = await getGifts();
  return <MysteryGifts gifts={gifts} />;
}

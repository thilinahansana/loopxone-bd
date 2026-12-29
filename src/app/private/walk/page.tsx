import type { Metadata } from "next";
import { LoveWalk } from "@/components/private/walk/LoveWalk";
import { requirePrivateSession } from "@/lib/auth/guards";
import { getMemories } from "@/lib/data/private";

export const metadata: Metadata = { title: "Walk to Me" };

/** Outside the chapter frame on purpose: the game has the whole screen, and nothing else is drawn behind it. */
export default async function WalkPage() {
  await requirePrivateSession();
  return <LoveWalk memories={await getMemories()} />;
}

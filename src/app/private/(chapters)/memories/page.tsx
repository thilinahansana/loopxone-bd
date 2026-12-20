import type { Metadata } from "next";
import { getMemories } from "@/lib/data/private";
import { MemoryTimeline } from "@/components/private/memories/MemoryTimeline";

export const metadata: Metadata = { title: "Our Memories" };

export default async function MemoriesPage() {
  const memories = await getMemories();
  return <MemoryTimeline memories={memories} />;
}

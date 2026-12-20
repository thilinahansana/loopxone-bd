import type { Metadata } from "next";
import { getTreasureState } from "@/lib/data/private";
import { TreasureHunt } from "@/components/private/treasure/TreasureHunt";

export const metadata: Metadata = { title: "The Treasure Hunt" };

export default async function TreasureHuntPage() {
  const state = await getTreasureState();
  return <TreasureHunt state={state} />;
}

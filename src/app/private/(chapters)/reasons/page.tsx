import type { Metadata } from "next";
import { getReasons } from "@/lib/data/private";
import { ReasonsExplorer } from "@/components/private/reasons/ReasonsExplorer";

export const metadata: Metadata = { title: "365 Reasons" };

export default async function ReasonsPage() {
  const reasons = await getReasons();
  return <ReasonsExplorer initial={reasons} />;
}

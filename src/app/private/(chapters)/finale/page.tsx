import type { Metadata } from "next";
import { getFinale } from "@/lib/data/private";
import { Finale } from "@/components/private/finale/Finale";

export const metadata: Metadata = { title: "Happy Birthday, My Love" };

export default async function FinalePage() {
  const data = await getFinale();
  return <Finale data={data} />;
}

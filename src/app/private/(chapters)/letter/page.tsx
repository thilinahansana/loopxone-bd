import type { Metadata } from "next";
import { getLetter } from "@/lib/data/private";
import { LoveLetter } from "@/components/private/letter/LoveLetter";

export const metadata: Metadata = { title: "A Letter for You" };

export default async function LetterPage() {
  const { sections, closing } = await getLetter();
  return <LoveLetter sections={sections} closing={closing} />;
}

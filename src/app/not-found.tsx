import Link from "next/link";
import { MagicScene } from "@/components/magic/MagicScene";
import { SpellText } from "@/components/magic/SpellText";
import { Ornament } from "@/components/ui/Ornament";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-night px-6 text-center">
      <MagicScene name="fireflies" className="mb-4 h-72 w-full max-w-md" />
      <p className="text-[0.7rem] font-semibold tracking-[0.06em] text-gold uppercase">A corridor that moved</p>
      <h1 className="mt-4 font-serif text-5xl font-light text-ivory"><SpellText>This page doesn’t exist</SpellText></h1>
      <Ornament className="mt-6" symbol="heart" />
      <Link href="/" className="mt-8 text-sm tracking-[0.06em] text-ivory/70 uppercase underline-offset-4 hover:text-gold hover:underline">
        Return to the beginning
      </Link>
    </main>
  );
}

import Link from "next/link";
import { Ornament } from "@/components/ui/Ornament";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-night px-6 text-center">
      <p className="text-[0.7rem] font-semibold tracking-[0.38em] text-gold uppercase">Lost among the stars</p>
      <h1 className="mt-4 font-serif text-5xl font-light text-ivory">This page doesn’t exist</h1>
      <Ornament className="mt-6" symbol="heart" />
      <Link href="/" className="mt-8 text-sm tracking-[0.2em] text-ivory/70 uppercase underline-offset-4 hover:text-gold hover:underline">
        Return to the beginning
      </Link>
    </main>
  );
}

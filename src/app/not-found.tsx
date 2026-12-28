import Link from "next/link";
import { AsciiHeart } from "@/components/ascii/AsciiHeart";
import { Decode } from "@/components/ascii/Decode";
import { Ornament } from "@/components/ui/Ornament";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-night px-6 text-center">
      <AsciiHeart className="mb-4 w-full max-w-md" />
      <p className="text-[0.7rem] font-semibold tracking-[0.06em] text-gold uppercase">Lost among the stars</p>
      <h1 className="mt-4 font-serif text-5xl font-light text-ivory"><Decode>This page doesn’t exist</Decode></h1>
      <Ornament className="mt-6" symbol="heart" />
      <Link href="/" className="mt-8 text-sm tracking-[0.06em] text-ivory/70 uppercase underline-offset-4 hover:text-gold hover:underline">
        Return to the beginning
      </Link>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { FloatingMotes } from "@/components/animations/FloatingMotes";
import { MagicScene } from "@/components/magic/MagicScene";
import { Reveal } from "@/components/animations/Reveal";
import { buttonClass } from "@/components/ui/Button";
import { SpellText } from "@/components/magic/SpellText";
import { Ornament } from "@/components/ui/Ornament";
import { MoonflowerSprig } from "@/components/ui/Illustrations";
import { getDedication } from "@/lib/data/public";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "A Birthday Dedication",
  description: "A birthday dedication celebrating My Love.",
};

export const revalidate = 60;

export default async function AboutPage() {
  const dedication = await getDedication();

  return (
    <main className="relative mx-auto max-w-3xl px-5 pt-14 pb-10 sm:px-8 sm:pt-20">
      <FloatingMotes variant="moon" count={8} seed={31} />
      <MagicScene name="messenger" className="mx-auto -mt-6 mb-4 h-56 max-w-2xl sm:h-72" />
      <Reveal className="glass-light relative overflow-hidden px-7 py-14 text-center sm:px-16 sm:py-20">
        <MoonflowerSprig className="absolute top-1 left-1 hidden sm:block" />
        <MoonflowerSprig className="absolute right-1 bottom-1 hidden rotate-180 sm:block" />
        <p className="relative text-[0.7rem] font-semibold tracking-[0.06em] text-gold uppercase">{site.birthdayLabel}</p>
        <h1 className="relative mt-4 font-serif text-3xl leading-tight text-wine sm:text-5xl"><SpellText>{dedication.title}</SpellText></h1>
        <Ornament className="relative mt-6" symbol="heart" />
        <div className="relative mt-8 space-y-6 text-left sm:text-center">
          {dedication.paragraphs.map((p, i) => (
            <p key={i} className="font-serif text-xl leading-relaxed text-ink/80 sm:text-[1.35rem]">
              {p}
            </p>
          ))}
        </div>
        <p className="relative mt-10 font-script text-3xl text-wine sm:text-4xl">{dedication.signature}</p>
      </Reveal>
      <div className="mt-10 flex justify-center">
        <Link href="/birthday/wishes#leave-a-wish" className={buttonClass("wine")}>
          Add your wish
        </Link>
      </div>
    </main>
  );
}

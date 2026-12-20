import type { Metadata } from "next";
import Link from "next/link";
import { FloatingPetals } from "@/components/animations/FloatingPetals";
import { Reveal } from "@/components/animations/Reveal";
import { buttonClass } from "@/components/ui/Button";
import { RoseSprig } from "@/components/ui/Illustrations";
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
      <FloatingPetals variant="blush" count={8} seed={31} />
      <Reveal className="glass-light relative overflow-hidden rounded-[2.4rem] px-7 py-14 text-center sm:px-16 sm:py-20">
        <RoseSprig className="absolute -left-6 -top-6 w-28 opacity-80 sm:w-36" />
        <RoseSprig className="absolute -right-6 -bottom-6 w-28 rotate-180 opacity-80 sm:w-36" />
        <p className="relative text-[0.68rem] font-semibold tracking-[0.36em] text-gold uppercase">{site.birthdayLabel}</p>
        <h1 className="relative mt-4 font-serif text-4xl leading-tight text-wine sm:text-6xl">{dedication.title}</h1>
        <div aria-hidden className="mx-auto mt-6 h-px w-32 bg-gradient-to-r from-transparent via-gold to-transparent" />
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

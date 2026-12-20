import Link from "next/link";
import { ArrowRight, Lock, Sparkles } from "lucide-react";
import { FloatingPetals } from "@/components/animations/FloatingPetals";
import { Starfield } from "@/components/animations/Starfield";
import { Reveal } from "@/components/animations/Reveal";
import { BirthdayCake } from "@/components/public/BirthdayCake";
import { CelebrateButton } from "@/components/public/CelebrateButton";
import { Countdown } from "@/components/public/Countdown";
import { SectionHeading } from "@/components/public/SectionHeading";
import { ShareButtons } from "@/components/public/ShareButtons";
import { WishCard } from "@/components/public/WishCard";
import { Balloon } from "@/components/ui/Illustrations";
import { buttonClass } from "@/components/ui/Button";
import { getDedication, getFeaturedWishes } from "@/lib/data/public";
import { finalCelebrationMessage } from "@/data/public-content";
import { site } from "@/data/site";

// Refresh public content (approved wishes, dedication) at most once a minute.
export const revalidate = 60;

export default async function BirthdayPage() {
  const [dedication, wishes] = await Promise.all([getDedication(), getFeaturedWishes(3)]);

  return (
    <main>
      {/* ───── Hero ───── */}
      <section className="relative">
        <FloatingPetals variant="blush" count={12} seed={9} />
        <Balloon size={54} color={0} className="balloon absolute left-[1.5%] top-24 hidden opacity-90 2xl:block" style={{ animationDuration: "7s" }} />
        <Balloon size={44} color={1} className="balloon absolute left-[5%] top-[26rem] hidden opacity-80 2xl:block" style={{ animationDuration: "6s", animationDelay: "-2s" }} />
        <Balloon size={50} color={2} className="balloon absolute right-[4%] top-24 hidden opacity-90 md:block" style={{ animationDuration: "6.5s", animationDelay: "-1s" }} />
        <Balloon size={40} color={3} className="balloon absolute right-[12%] top-72 hidden opacity-80 lg:block" style={{ animationDuration: "8s", animationDelay: "-3s" }} />

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pt-12 pb-16 sm:px-8 md:grid-cols-[1.1fr_0.9fr] md:pt-20">
          <div className="text-center md:text-left">
            <Reveal>
              <p className="text-[0.68rem] font-semibold tracking-[0.36em] text-gold uppercase">{site.birthdayLabel}</p>
            </Reveal>
            <Reveal delay={0.15}>
              <h1 className="mt-4 font-serif text-[3.2rem] leading-[0.98] font-medium text-wine sm:text-7xl lg:text-8xl">
                Happy Birthday,
                <span className="mt-1 block">
                  <span className="text-gold-gradient animate-shimmer font-script text-[1.2em] leading-none">My Love!</span>{" "}
                  <span aria-hidden className="text-[0.6em]">❤️</span>
                </span>
              </h1>
            </Reveal>
            <Reveal delay={0.3}>
              <p className="mt-6 font-serif text-xl text-ink/70 italic sm:text-2xl">
                Today, the world celebrates someone truly special.
              </p>
            </Reveal>
            <Reveal delay={0.45} className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              <Link href="/birthday/wishes#leave-a-wish" className={buttonClass("wine")}>
                Leave a wish <ArrowRight className="size-4" aria-hidden />
              </Link>
              <CelebrateButton />
            </Reveal>
          </div>

          <Reveal delay={0.35} className="relative mx-auto w-full max-w-sm">
            <div aria-hidden className="absolute inset-x-6 bottom-4 top-16 -z-10 rounded-full bg-[#ffd98a]/30 blur-3xl" />
            <BirthdayCake className="w-full drop-shadow-[0_30px_40px_rgba(107,39,55,0.18)]" />
          </Reveal>
        </div>

        <div className="mx-auto max-w-6xl px-5 pb-6 sm:px-8">
          <Countdown />
        </div>
      </section>

      {/* ───── Dedication ───── */}
      <section className="mx-auto max-w-4xl px-5 py-20 sm:px-8">
        <SectionHeading eyebrow="A birthday dedication" title={dedication.title} />
        <Reveal inView className="glass-light mt-10 rounded-[2rem] p-7 text-center sm:p-12">
          <p className="font-serif text-xl leading-relaxed text-ink/80 sm:text-2xl">{dedication.paragraphs[0]}</p>
          <Link
            href="/birthday/about"
            className="mt-6 inline-flex min-h-11 items-center gap-2 text-xs font-semibold tracking-[0.2em] text-wine uppercase underline-offset-4 hover:underline"
          >
            Read the full dedication <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Reveal>
      </section>

      {/* ───── Our Little Universe: the doorway into the private world ───── */}
      <section aria-labelledby="universe-title" className="mx-auto max-w-5xl px-5 pb-8 sm:px-8">
        <Reveal
          inView
          className="relative isolate overflow-hidden rounded-[2.2rem] bg-[radial-gradient(ellipse_at_top,#4a1a29_0%,#211319_55%,#140b10_100%)] px-7 py-14 text-center shadow-[0_40px_90px_-40px_rgba(33,19,25,0.9)] ring-1 ring-gold/25 sm:px-14 sm:py-16"
        >
          <Starfield count={34} seed={11} className="-z-10" />
          <FloatingPetals variant="rose" count={7} seed={31} />
          <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-56 w-[36rem] -translate-x-1/2 rounded-full bg-gold/20 blur-[90px]" />
          <span className="relative mx-auto grid size-14 place-items-center rounded-full border border-gold/40 bg-gold/10 text-gold-light shadow-[0_0_40px_rgba(198,161,107,0.35)]">
            <Lock className="size-5" aria-hidden />
          </span>
          <p className="relative mt-6 text-[0.68rem] font-semibold tracking-[0.36em] text-gold uppercase">For her eyes only</p>
          <h2 id="universe-title" className="relative mt-3 font-serif text-4xl font-light text-ivory sm:text-5xl">
            Our Little <span className="text-gold-gradient font-script text-[1.25em]">Universe</span>
          </h2>
          <p className="relative mx-auto mt-5 max-w-xl font-serif text-xl leading-relaxed text-ivory/75 italic">
            A private world made only for you, My Love: a letter, our memories, our songs and a few surprises.
            Bring your secret word.
          </p>
          <Link
            href="/private"
            className="relative mt-9 inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#a8834f] via-[#e3c99a] to-[#a8834f] px-8 text-xs font-bold tracking-[0.24em] text-burgundy uppercase shadow-[0_18px_40px_-14px_rgba(198,161,107,0.8)] transition hover:brightness-105"
          >
            <Sparkles className="size-4" aria-hidden /> Enter our universe
          </Link>
        </Reveal>
      </section>

      {/* ───── Wishes preview ───── */}
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <SectionHeading
          eyebrow="From the people who love her"
          title="Birthday Wishes"
          description="Every wish here was written for My Love by someone who wanted to make her smile."
        />
        {wishes.length > 0 ? (
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {wishes.map((wish, i) => (
              <Reveal key={wish.id} inView delay={i * 0.1} className="h-full">
                <WishCard wish={wish} />
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal inView className="mx-auto mt-10 max-w-lg text-center">
            <p className="font-serif text-xl text-ink/65 italic">
              The wish wall is waiting for its very first message. Will it be yours?
            </p>
          </Reveal>
        )}
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/birthday/wishes#leave-a-wish" className={buttonClass("wine")}>
            Write a wish
          </Link>
          <Link href="/birthday/wishes" className={buttonClass("ghost-light")}>
            See all wishes
          </Link>
        </div>
      </section>

      {/* ───── Final message & share ───── */}
      <section className="mx-auto max-w-4xl px-5 py-20 sm:px-8">
        <Reveal
          inView
          className="relative overflow-hidden rounded-[2.2rem] bg-gradient-to-br from-wine via-[#5a1f2e] to-rose-deep px-7 py-14 text-center text-cream shadow-[0_40px_90px_-40px_rgba(107,39,55,0.8)] sm:px-14"
        >
          <FloatingPetals variant="gold" count={8} seed={77} />
          <p className="relative text-[0.68rem] font-semibold tracking-[0.36em] text-gold-light uppercase">
            With all our love
          </p>
          <p className="relative mx-auto mt-6 max-w-2xl font-serif text-2xl leading-relaxed sm:text-3xl">
            {finalCelebrationMessage}
          </p>
          <p className="relative mt-10 text-sm text-cream/70">Know someone who should celebrate with us?</p>
          <div className="relative mt-4 [&_button]:border-cream/30 [&_button]:bg-white/10 [&_button]:text-cream">
            <ShareButtons />
          </div>
        </Reveal>
      </section>
    </main>
  );
}

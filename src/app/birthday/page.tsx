import Link from "next/link";
import { ArrowRight, Sparkles } from "@/components/ui/icons";
import { FloatingPetals } from "@/components/animations/FloatingPetals";
import { Starfield } from "@/components/animations/Starfield";
import { Reveal } from "@/components/animations/Reveal";
import { Opening, ReplayOpening } from "@/components/ascii/Opening";
import { AsciiBanner } from "@/components/ascii/AsciiBanner";
import { Decode } from "@/components/ascii/Decode";
import { AsciiRose } from "@/components/ascii/AsciiRose";
import { AsciiScene } from "@/components/ascii/AsciiScene";
import { BirthdayCake } from "@/components/public/BirthdayCake";
import { CelebrateButton } from "@/components/public/CelebrateButton";
import { Countdown } from "@/components/public/Countdown";
import { SectionHeading } from "@/components/public/SectionHeading";
import { ShareButtons } from "@/components/public/ShareButtons";
import { WishCard } from "@/components/public/WishCard";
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
      <Opening />
      {/* ───── Hero ───── */}
      <section className="relative">
        {/* One rose for every screen: beside the words when there is room, above them on phones */}
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
          <AsciiRose tone="paper" leaves falling={9} cell={8} size={0.34} centerX={0.75} centerY={0.5} />
        </div>
        <div aria-hidden className="pointer-events-none mx-auto h-[min(22rem,88vw)] md:hidden">
          <AsciiRose tone="paper" leaves falling={5} cell={6} size={0.33} centerY={0.51} />
        </div>

        <div className="relative mx-auto max-w-6xl px-5 pt-3 pb-4 sm:px-8 md:flex md:min-h-[40rem] md:items-center md:py-16">
          <div className="text-center md:w-[45%] md:text-left">
            <Reveal>
              <p className="text-[0.7rem] font-semibold tracking-[0.06em] text-gold uppercase">{site.birthdayLabel}</p>
            </Reveal>
            <Reveal delay={0.15}>
              <h1 className="mt-4 text-3xl leading-tight font-semibold text-wine sm:text-5xl">
                Happy Birthday,
                <AsciiBanner text="My Love!" tone="paper" className="mt-5 max-w-xl" />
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
            <Reveal delay={0.6}>
              <ReplayOpening className="mt-4 inline-flex min-h-11 items-center text-xs font-semibold text-wine/70 transition hover:text-wine" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───── Countdown and cake ───── */}
      <section className="mx-auto grid max-w-5xl items-center gap-10 px-5 pt-16 sm:px-8 md:grid-cols-[1.25fr_1fr]">
        <Countdown />
        <Reveal inView className="mx-auto w-full max-w-sm">
          <BirthdayCake tone="paper" className="w-full" />
        </Reveal>
      </section>

      {/* ───── Dedication ───── */}
      <section className="mx-auto max-w-4xl px-5 py-20 sm:px-8">
        <SectionHeading eyebrow="A birthday dedication" title={dedication.title} />
        <Reveal inView className="glass-light mt-10 p-7 text-center sm:p-12">
          <p className="font-serif text-xl leading-relaxed text-ink/80 sm:text-2xl">{dedication.paragraphs[0]}</p>
          <Link
            href="/birthday/about"
            className="mt-6 inline-flex min-h-11 items-center gap-2 text-xs font-semibold tracking-[0.06em] text-wine uppercase underline-offset-4 hover:underline"
          >
            Read the full dedication <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Reveal>
      </section>

      {/* ───── Our Little Universe: the doorway into the private world ───── */}
      <section aria-labelledby="universe-title" className="mx-auto max-w-5xl px-5 pb-8 sm:px-8">
        <Reveal
          inView
          className="relative isolate overflow-hidden theme-night glass-dark px-5 py-10 text-center sm:px-14"
        >
          <Starfield count={34} seed={11} className="-z-10" />
          <FloatingPetals variant="rose" count={7} seed={31} />
          <AsciiScene name="planet" className="relative mb-6 h-56 sm:h-96" />
          <p className="relative mt-6 text-[0.7rem] font-semibold tracking-[0.06em] text-gold uppercase">For her eyes only</p>
          <h2 id="universe-title" className="relative mt-3 font-serif text-4xl font-light text-ivory sm:text-5xl">
            <Decode>Our Little Universe</Decode>
          </h2>
          <p className="relative mx-auto mt-5 max-w-xl font-serif text-xl leading-relaxed text-ivory/75 italic">
            A private world made only for you, My Love: a letter, our memories, our songs and a few surprises.
            Bring your secret word.
          </p>
          <Link
            href="/private"
            className="relative mt-9 inline-flex min-h-12 items-center gap-2 bg-gold px-8 text-xs font-bold tracking-[0.06em] text-burgundy uppercase transition hover:brightness-105"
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
          className="relative overflow-hidden theme-night bg-[#5a1f2e] px-7 py-14 text-center text-cream sm:px-14"
        >
          <FloatingPetals variant="gold" count={8} seed={77} />
          <p className="relative text-[0.7rem] font-semibold tracking-[0.06em] text-gold-light uppercase">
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

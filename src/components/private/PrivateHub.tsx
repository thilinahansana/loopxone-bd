import Link from "next/link";
import { ArrowRight, Feather, Gift, Heart, Images, LogOut, Map as MapIcon, Music, Sparkles } from "@/components/ui/icons";
import { lockPrivateWorld } from "@/app/private/actions";
import { MagicScene } from "@/components/magic/MagicScene";
import { SpellText } from "@/components/magic/SpellText";
import { Reveal } from "@/components/animations/Reveal";
import { Ornament } from "@/components/ui/Ornament";
import { WalkScene } from "@/components/private/walk/WalkScene";
import { buttonClass } from "@/components/ui/Button";
import { chapters, type ChapterIcon } from "@/data/chapters";
import { site } from "@/data/site";

const icons: Record<ChapterIcon, React.ComponentType<{ className?: string }>> = {
  letter: Feather,
  memories: Images,
  music: Music,
  reasons: Heart,
  treasure: MapIcon,
  gifts: Gift,
  finale: Sparkles,
};

/** Server component: only rendered for a valid private session. */
export function PrivateHub() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8">
      <div className="flex justify-end pt-2">
        <form action={lockPrivateWorld}>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center gap-2 border border-gold/25 px-4 text-[0.7rem] font-semibold tracking-[0.06em] text-ivory/60 uppercase transition hover:border-gold/60 hover:text-ivory"
          >
            <LogOut className="size-3.5" aria-hidden />
            Close our world
          </button>
        </form>
      </div>

      <header className="text-center">
        <MagicScene name="orrery" className="-mx-4 mb-4 h-72 sm:mx-auto sm:h-[28rem]" />
        <Reveal>
          <p className="text-[0.7rem] font-semibold tracking-[0.06em] text-gold uppercase">{site.birthdayLabel}</p>
        </Reveal>
        <Reveal delay={0.15}>
          <h1 className="mt-5 font-serif text-3xl leading-tight text-ivory sm:text-5xl">
            <SpellText>Your little universe, My Love</SpellText>
          </h1>
        </Reveal>
        <Reveal delay={0.3}>
          <Ornament className="mt-6" symbol="heart" />
          <p className="mx-auto mt-6 max-w-xl font-serif text-lg text-ivory/70 italic sm:text-xl">
            Seven chapters and one little game, made only for you. Take your time.
          </p>
        </Reveal>
      </header>

      <Link href="/private/walk" className="group glass-dark mt-12 block p-2 text-center transition duration-500 hover:-translate-y-1 hover:brightness-110">
        <WalkScene className="h-60 w-full rounded-xl sm:h-80" />
        <h2 className="mt-5 font-serif text-3xl text-ivory sm:text-4xl">Walk to Me</h2>
        <p className="mx-auto mt-2 max-w-lg px-3 text-ivory/75">A little game about us. Hop along the path, gather our memories, and find who is waiting at the end.</p>
        <span className={buttonClass("gold", "mt-5 mb-3")}>
          Play our story <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
        </span>
      </Link>

      <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {chapters.map((chapter, i) => {
          const Icon = icons[chapter.icon];
          const isFinale = chapter.icon === "finale";
          const inner = (
            <>
              <div className="flex items-start justify-between">
                <span className="font-display text-3xl text-gold/80">{chapter.numeral}</span>
                <span className="grid size-11 place-items-center rounded-full border border-gold/25 bg-gold/5 text-gold">
                  <Icon className="size-5" />
                </span>
              </div>
              <h2 className="mt-6 font-serif text-2xl font-medium text-ivory">{chapter.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ivory/60">{chapter.teaser}</p>
              <p className="mt-6 text-[0.7rem] font-semibold tracking-[0.06em] text-gold uppercase transition">
                Open this chapter <ArrowRight className="ml-1 inline size-4 transition group-hover:translate-x-1.5" aria-hidden />
              </p>
            </>
          );

          return (
            <li key={chapter.slug} className={isFinale ? "sm:col-span-2 lg:col-span-1" : undefined}>
              <Reveal delay={0.4 + i * 0.08} inView className="h-full">
                <Link
                  href={`/private/${chapter.slug}`}
                  className="glass-dark group relative block h-full p-3 transition duration-500 hover:-translate-y-2 hover:brightness-125"
                >
                  {inner}
                </Link>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

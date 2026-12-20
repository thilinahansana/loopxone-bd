import { Reveal } from "@/components/animations/Reveal";

export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <Reveal inView className="mx-auto max-w-2xl text-center">
      <p className="text-[0.68rem] font-semibold tracking-[0.34em] text-gold uppercase">{eyebrow}</p>
      <h2 className="mt-3 font-serif text-4xl leading-tight text-wine sm:text-5xl">{title}</h2>
      <div aria-hidden className="mx-auto mt-5 flex items-center justify-center gap-3">
        <span className="h-px w-14 bg-gradient-to-r from-transparent to-gold" />
        <span className="text-sm text-rose-soft">✦</span>
        <span className="h-px w-14 bg-gradient-to-l from-transparent to-gold" />
      </div>
      {description && <p className="mt-5 text-base leading-relaxed text-ink/65">{description}</p>}
    </Reveal>
  );
}

import { SpellText } from "@/components/magic/SpellText";
import { Ornament } from "@/components/ui/Ornament";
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
      <p className="text-[0.7rem] font-semibold tracking-[0.06em] text-gold uppercase">{eyebrow}</p>
      <h2 className="mt-3 font-serif text-4xl leading-tight text-wine sm:text-5xl"><SpellText>{title}</SpellText></h2>
      <Ornament className="mt-4" />
      {description && <p className="mt-5 text-base leading-relaxed text-ink/65">{description}</p>}
    </Reveal>
  );
}

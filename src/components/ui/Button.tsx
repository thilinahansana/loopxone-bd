import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "gold" | "ghost-dark" | "wine" | "ghost-light";

const base =
  "group relative inline-flex min-h-12 items-center justify-center gap-2 overflow-hidden px-7 text-sm font-semibold tracking-[0.06em] uppercase transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]";

const variants: Record<Variant, string> = {
  gold: "bg-gold text-burgundy hover:bg-gold-light",
  "ghost-dark":
    "border border-gold/40 text-ivory/90 hover:border-gold hover:bg-gold/10 hover:text-ivory",
  wine: "bg-wine text-cream hover:bg-ink",
  "ghost-light": "border border-wine/25 text-wine hover:border-wine/60 hover:bg-wine hover:text-cream",
};

export function buttonClass(variant: Variant = "gold", extra = "") {
  return `${base} ${variants[variant]} ${extra}`;
}

export function Button({
  variant = "gold",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return <button className={buttonClass(variant, className)} {...props} />;
}

export function ButtonLink({
  variant = "gold",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}

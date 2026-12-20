import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "gold" | "ghost-dark" | "wine" | "ghost-light";

const base =
  "group relative inline-flex min-h-12 items-center justify-center gap-2 overflow-hidden rounded-full px-7 text-sm font-semibold tracking-[0.14em] uppercase transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]";

const variants: Record<Variant, string> = {
  gold: "bg-gradient-to-r from-[#a8834f] via-[#e3c99a] to-[#a8834f] bg-[length:200%_auto] text-burgundy shadow-[0_12px_40px_-12px_rgba(198,161,107,0.6)] hover:bg-[position:100%_center] hover:shadow-[0_16px_50px_-10px_rgba(198,161,107,0.75)]",
  "ghost-dark":
    "border border-gold/40 text-ivory/90 hover:border-gold hover:bg-gold/10 hover:text-ivory",
  wine: "bg-wine text-cream shadow-[0_14px_40px_-14px_rgba(107,39,55,0.7)] hover:bg-[#7d2f42]",
  "ghost-light": "border border-wine/25 text-wine hover:border-wine/60 hover:bg-white/60",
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

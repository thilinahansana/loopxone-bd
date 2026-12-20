/** Marks content that is still a placeholder, so it is never mistaken for the real thing. */
export function PlaceholderBadge({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-dashed px-2.5 py-0.5 text-[0.6rem] font-semibold tracking-[0.18em] uppercase ${
        tone === "dark" ? "border-gold/40 text-gold/80" : "border-wine/30 text-wine/70"
      } ${className}`}
    >
      Placeholder · edit in admin
    </span>
  );
}

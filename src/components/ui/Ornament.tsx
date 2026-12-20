/** Thin gold divider with a small diamond / heart at its centre. */
export function Ornament({
  className = "",
  symbol = "diamond",
}: {
  className?: string;
  symbol?: "diamond" | "heart";
}) {
  return (
    <div aria-hidden className={`flex items-center justify-center gap-3 ${className}`}>
      <span className="gold-hairline w-16 sm:w-24" />
      {symbol === "heart" ? (
        <svg width="12" height="11" viewBox="0 0 24 22" className="text-gold">
          <path
            fill="currentColor"
            d="M12 21.6 10.3 20C4.2 14.5.2 10.9.2 6.4.2 2.8 3 0 6.6 0c2 0 4 1 5.4 2.5C13.4 1 15.4 0 17.4 0c3.6 0 6.4 2.8 6.4 6.4 0 4.5-4 8.1-10.1 13.6L12 21.6Z"
          />
        </svg>
      ) : (
        <span className="size-1.5 rotate-45 bg-gold" />
      )}
      <span className="gold-hairline w-16 sm:w-24" />
    </div>
  );
}

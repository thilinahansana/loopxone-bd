/** Divider: two tapering flourishes with a star or a heart between them. */
export function Ornament({ className = "", symbol = "diamond" }: { className?: string; symbol?: "diamond" | "heart" }) {
  return (
    <div aria-hidden className={`text-gold ${className}`}>
      <svg viewBox="0 0 260 24" className="mx-auto h-6 w-60 max-w-full" fill="none" stroke="currentColor" strokeLinecap="round">
        {[1, -1].map((side) => (
          <g key={side} transform={side < 0 ? "translate(260) scale(-1 1)" : undefined}>
            <path d="M4 12h62c14 0 16-9 26-9 7 0 8 8 2 9-5 1-7-4-3-5" strokeWidth="1.3" />
            <path d="M40 16h34c12 0 18 4 28-1" strokeWidth=".8" opacity=".6" />
          </g>
        ))}
        {symbol === "heart" ? (
          <path d="M130 20c-9-7-11-10-11-13 0-5 8-6 11-1 3-5 11-4 11 1 0 3-2 6-11 13Z" fill="currentColor" stroke="none" />
        ) : (
          <path d="M130 2l2.500 7.500L140 12l-7.500 2.500L130 22l-2.500-7.500L120 12l7.500-2.500Z" fill="currentColor" stroke="none" />
        )}
      </svg>
    </div>
  );
}

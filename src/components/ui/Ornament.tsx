/** Divider drawn with characters, with a heart or plus at its centre. */
export function Ornament({ className = "", symbol = "diamond" }: { className?: string; symbol?: "diamond" | "heart" }) {
  return (
    <div aria-hidden className={`text-center whitespace-pre text-gold ${className}`}>
      {symbol === "heart" ? "-=--=--=-  <3  -=--=--=-" : "- - - - -  +  - - - - -"}
    </div>
  );
}

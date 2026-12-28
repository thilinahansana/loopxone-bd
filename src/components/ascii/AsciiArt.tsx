/** A static ASCII drawing. Decorative, so hidden from screen readers. */
export function AsciiArt({ art, className = "" }: { art: string; className?: string }) {
  return (
    <span aria-hidden className={`ascii-art ${className}`}>
      {/* Checkouts with Windows line endings must render the same on server and browser. */}
      {art.replace(/\r/g, "").replace(/^\n/, "")}
    </span>
  );
}

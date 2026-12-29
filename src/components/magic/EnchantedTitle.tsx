/** Her name in slowly moving gold. */
export function EnchantedTitle({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`block ${className}`}>
      <span className="enchanted-name"><span className="text-gold-gradient">{text}</span></span>
    </span>
  );
}

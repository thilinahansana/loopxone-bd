import { AsciiArt } from "@/components/ascii/AsciiArt";

/** Small decorative drawings shared across both worlds, in plain ASCII. */

const SEAL = String.raw`
  .-"""-.
 /  .-.  \
|  ( L )  |
 \  '-'  /
  '-...-'`;

export function WaxSeal({ size = 72 }: { size?: number }) {
  return (
    <span className="block bg-[#6e1f31] px-1 text-[#f4e2bf]" style={{ fontSize: size / 7.2 }}>
      <AsciiArt art={SEAL} />
    </span>
  );
}

const BALLOON = String.raw`
  .--.
 / '  \
|      |
 \    /
  '._.'
    )
   (
    )`;

const balloonColors = ["#b86f78", "#a37a3c", "#6b2737", "#c98a8f"];

export function Balloon({
  size = 56,
  color = 0,
  className = "",
  style,
}: {
  size?: number;
  color?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span className={className} style={{ ...style, color: balloonColors[color % balloonColors.length], fontSize: size / 4.2 }}>
      <AsciiArt art={BALLOON} />
    </span>
  );
}

const ROSE = String.raw`
    .--.
  .( () ).
  ( (@@) )
   '.__.'
     |  __
  __ | /_/
  \_\|/
     |
     |`;

export function RoseSprig({ className = "" }: { className?: string }) {
  return (
    <span className={`block text-[0.7rem] text-rose-soft ${className}`}>
      <AsciiArt art={ROSE} />
    </span>
  );
}

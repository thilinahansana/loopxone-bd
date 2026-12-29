/** Small decorative drawings shared across both worlds. */

/** The mark of Lanternmere: a lantern under a crescent, pressed into violet wax. */
export function WaxSeal({ size = 72 }: { size?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" width={size} height={size} className="block">
      <path
        d="M50 4c9-3 15 5 23 7s17 5 19 14-1 15 2 24 2 17-5 23-9 16-18 19-15-1-23 3-16-1-23-5-16-6-18-15 1-15-2-23 0-17 6-23 7-15 16-18 14-3 23-6Z"
        fill="#5b2f7c"
      />
      <circle cx="50" cy="50" r="33" fill="#6f3d95" stroke="#43205f" strokeWidth="2" />
      <circle cx="50" cy="50" r="28.5" fill="none" stroke="#b48bea" strokeWidth="1" strokeDasharray="1 4" strokeLinecap="round" />
      <path d="M43 28a11 11 0 1 0 14 0 9 9 0 1 1-14 0Z" fill="#f6d399" />
      <path d="M43 49h14l4 17H39Z" fill="none" stroke="#f6d399" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M50 52c5 5 3 11 0 11s-5-6 0-11Z" fill="#ffc46b" />
      <path d="M22 28c8-9 20-14 31-13" stroke="#fff" strokeOpacity=".28" strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/** A curl of moonflower vine for the corners of a page. */
export function MoonflowerSprig({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 120 120" className={`size-24 ${className}`} fill="none">
      <path d="M6 114C16 70 44 78 52 48S86 10 112 12" stroke="#5d7a63" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M52 48c16 2 22 14 14 24-9-3-15-12-14-24ZM30 77C14 73 8 62 13 51c11 4 17 14 17 26ZM74 22c2-12 12-18 22-15-2 10-11 16-22 15Z" fill="#7d9b7f" />
      {[[108, 13, 1], [44, 60, 0.72], [18, 98, 0.6]].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <path key={a} d="M0 0C-9-6-8-18 0-21 8-18 9-6 0 0Z" fill="#cdb8f0" stroke="#83459a" strokeWidth=".8" transform={`rotate(${a})`} />
          ))}
          <circle r="4" fill="#e0a045" />
        </g>
      ))}
    </svg>
  );
}

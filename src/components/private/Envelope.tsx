import { WaxSeal } from "@/components/ui/Illustrations";

/**
 * A sealed letter. `open` breaks the wax, folds the flap back and lifts the
 * page out of its pocket. All of the motion lives in globals.css.
 */
export function Envelope({ open, title, note }: { open: boolean; title: string; note: string }) {
  return (
    <div className="envelope relative mx-auto aspect-[30/29] w-full max-w-[25rem]" data-open={open}>
      <div className="absolute inset-x-0 bottom-0 h-[62%]">
        <div className="absolute inset-0 rounded-md bg-[#2a1d4a] shadow-[0_26px_60px_-14px_rgb(0_0_0/0.8)]" />
        <div className="envelope-letter absolute inset-x-[7%] top-[4%] bottom-[3%] rounded-sm bg-[radial-gradient(120%_90%_at_50%_0%,#fdf6e4,#ecd9ae)] px-4 pt-[7%] text-center text-[#4a2560]">
          <p className="font-script text-4xl leading-tight sm:text-5xl">{title}</p>
          <p className="mt-1 font-serif text-base italic opacity-75">{note}</p>
        </div>
        {/* Pocket */}
        <svg aria-hidden viewBox="0 0 400 240" preserveAspectRatio="none" className="absolute inset-0 z-[3] size-full">
          <defs>
            <linearGradient id="pocket" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7d62ac" />
              <stop offset="1" stopColor="#4a3479" />
            </linearGradient>
          </defs>
          <path d="M0 4 200 134 400 4v228q0 8-8 8H8q-8 0-8-8Z" fill="url(#pocket)" />
          <path d="M2 238 170 112M398 238 230 112" stroke="#f6d399" strokeOpacity=".35" strokeWidth="1.5" />
          <path d="M0 4 200 134 400 4" fill="none" stroke="#e0b476" strokeWidth="2" />
          {[[60, 180], [110, 214], [340, 182], [290, 216], [200, 200], [34, 110], [368, 112]].map(([x, y]) => (
            <path key={x} d={`M${x} ${y - 6}l1.500 4.500 4.500 1.500-4.500 1.500-1.500 4.500-1.500-4.500-4.500-1.500 4.500-1.500Z`} fill="#f6d399" opacity=".5" />
          ))}
        </svg>
        {/* Flap */}
        <svg aria-hidden viewBox="0 0 400 146" preserveAspectRatio="none" className="envelope-flap absolute inset-x-0 top-0 h-[61%] w-full">
          <path d="M4 0h392q6 2 0 7L212 138q-12 9-24 0L4 7q-6-5 0-7Z" fill="#8a6fbb" stroke="#e0b476" strokeWidth="2" />
          <path d="M40 8h320L206 116q-6 5-12 0Z" fill="none" stroke="#f6d399" strokeOpacity=".35" strokeWidth="1.2" />
        </svg>
        <div className="envelope-seal absolute top-[57%] left-1/2 -translate-x-1/2 -translate-y-1/2">
          <WaxSeal size={78} />
        </div>
      </div>
    </div>
  );
}

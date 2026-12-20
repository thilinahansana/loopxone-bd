import { hasSession } from "@/lib/auth/guards";
import { FloatingPetals } from "@/components/animations/FloatingPetals";
import { Starfield } from "@/components/animations/Starfield";
import { PrivateGate } from "@/components/private/PrivateGate";
import { PrivateHub } from "@/components/private/PrivateHub";

export default async function PrivatePage() {
  const authed = await hasSession("private");

  return (
    <main className="grain relative isolate flex min-h-dvh flex-col items-center overflow-clip bg-night px-4 py-12 sm:py-16">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-15%] h-[60vh] w-[110vw] -translate-x-1/2 rounded-full bg-rose-deep/70 blur-[130px]" />
        <div className="absolute bottom-[-20%] left-[-10%] h-[50vh] w-[60vw] rounded-full bg-[#3b1420]/80 blur-[120px]" />
        <div className="absolute right-[-10%] top-[30%] h-[40vh] w-[40vw] rounded-full bg-gold/10 blur-[120px]" />
      </div>
      <Starfield count={44} seed={21} />
      <FloatingPetals count={18} seed={13} />

      <div className="relative z-10 flex w-full flex-1 items-center justify-center">
        {/* The hub is only rendered (and sent to the browser) for a valid session. */}
        <PrivateGate authed={authed}>{authed ? <PrivateHub /> : null}</PrivateGate>
      </div>
    </main>
  );
}

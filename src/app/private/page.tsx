import { hasSession } from "@/lib/auth/guards";
import { FloatingPetals } from "@/components/animations/FloatingPetals";
import { AsciiField } from "@/components/ascii/AsciiField";
import { PrivateGate } from "@/components/private/PrivateGate";
import { PrivateHub } from "@/components/private/PrivateHub";

export default async function PrivatePage() {
  const authed = await hasSession("private");

  return (
    <main className="relative isolate flex min-h-dvh flex-col items-center overflow-clip bg-night px-4 py-12 sm:py-16">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <AsciiField tone="night" />
      </div>
      <FloatingPetals count={18} seed={13} />

      <div className="relative z-10 flex w-full flex-1 items-center justify-center">
        {/* The hub is only rendered (and sent to the browser) for a valid session. */}
        <PrivateGate authed={authed}>{authed ? <PrivateHub /> : null}</PrivateGate>
      </div>
    </main>
  );
}

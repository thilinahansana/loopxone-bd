"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Only the digest is logged in production; error details stay on the server.
    console.error("[app] unexpected error", error.digest ?? error.message);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-night px-6 text-center">
      <h1 className="font-serif text-4xl font-light text-ivory">Something went a little wrong</h1>
      <p className="mt-3 text-ivory/60">Please try again in a moment.</p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 min-h-12 rounded-full border border-gold/40 px-8 text-xs font-semibold tracking-[0.2em] text-ivory uppercase hover:bg-gold/10"
      >
        Try again
      </button>
    </main>
  );
}

"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, KeyRound, LoaderCircle } from "@/components/ui/icons";
import { unlockPrivateWorld } from "@/app/private/actions";
import { initialAuthState } from "@/lib/validation/auth";
import { MagicScene } from "@/components/magic/MagicScene";
import { SpellText } from "@/components/magic/SpellText";
import { Envelope } from "@/components/private/Envelope";
import { Ornament } from "@/components/ui/Ornament";
import { site } from "@/data/site";

export function PrivateEntrance({ onEnter, onUnlocked }: { onEnter: () => void; onUnlocked?: () => void }) {
  const [state, formAction, pending] = useActionState(unlockPrivateWorld, initialAuthState);
  const [showPassword, setShowPassword] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [entering, setEntering] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const enterRef = useRef<HTMLButtonElement>(null);
  const unlocked = state.status === "success";

  useEffect(() => {
    // Signed in: fetch the playlist now so "Enter" can start a song instantly.
    if (state.status === "success") onUnlocked?.();
    if (state.status === "error") {
      setShakeKey((k) => k + 1);
      inputRef.current?.select();
    }
  }, [state, onUnlocked]);

  const enter = () => {
    // This click is the explicit user gesture that later chapters use to
    // start background music (browsers block autoplay without one).
    setEntering(true);
    onEnter();
  };

  return (
    <div className="relative flex w-full max-w-lg flex-col items-center text-center">
      {/* Rings of letters asleep behind the envelope; the right secret word wakes them. */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 opacity-80">
        <MagicScene name={unlocked ? "sigilAwake" : "sigil"} className="h-full" />
      </div>
      {/* The title fades but keeps its space, so the letter rises into it instead of off the screen. */}
      <motion.div
            aria-hidden={unlocked}
            animate={unlocked ? { opacity: 0, y: -16 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className={unlocked ? "pointer-events-none" : undefined}
          >
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
              className="text-[0.7rem] font-semibold text-gold uppercase sm:text-xs"
            >
              {site.birthdayLabel}
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 0.3 }}
              className="mt-4 font-serif text-4xl text-ivory sm:text-5xl"
            >
              <SpellText>For My Love</SpellText>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.2, delay: 0.7 }}
              className="mt-4 font-serif text-lg text-ivory/70 italic sm:text-xl"
            >
              A thousand memories. One beautiful love story.
            </motion.p>
          </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1.2, delay: unlocked ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="-mt-6 w-full px-2"
      >
        <Envelope open={unlocked} title="My Love" note="open me slowly..." />
      </motion.div>

      <AnimatePresence mode="wait">
        {!unlocked ? (
          <motion.form
            key="form"
            action={formAction}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.8, delay: 1.3 }}
            className="mt-8 w-full max-w-sm"
            noValidate
          >
            <label htmlFor="secret" className="text-[0.7rem] font-semibold tracking-[0.06em] text-ivory/60 uppercase">
              Whisper the secret word
            </label>
            <motion.div
              key={shakeKey}
              animate={shakeKey ? { x: [0, -10, 10, -7, 7, -3, 0] } : undefined}
              transition={{ duration: 0.5 }}
              className="glass-dark mt-3 flex items-center gap-2 py-1.5 pr-1.5 pl-5"
            >
              <KeyRound className="size-4 shrink-0 text-gold/80" aria-hidden />
              <input
                ref={inputRef}
                id="secret"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                required
                maxLength={200}
                aria-invalid={state.status === "error"}
                aria-describedby="secret-feedback"
                className="min-w-0 flex-1 bg-transparent py-2 text-base text-ivory placeholder:text-ivory/30 focus:outline-none"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="grid size-9 shrink-0 place-items-center text-ivory/50 transition hover:text-gold"
                aria-label={showPassword ? "Hide secret word" : "Show secret word"}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
              <button
                type="submit"
                disabled={pending}
                className="inline-flex min-h-11 shrink-0 items-center gap-2 bg-gold px-5 text-[0.7rem] font-bold tracking-[0.06em] text-burgundy uppercase transition-all disabled:opacity-70"
              >
                {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
                {pending ? "Opening" : "Unlock"}
              </button>
            </motion.div>
            <p id="secret-feedback" role="status" aria-live="polite" className="mt-4 min-h-6 font-serif text-base text-rose-soft italic">
              {state.status === "error" ? state.message : ""}
            </p>
          </motion.form>
        ) : (
          <motion.div
            key="welcome"
            // Move keyboard focus to "Enter" once it has appeared, without scrolling the page.
            onAnimationComplete={() => enterRef.current?.focus({ preventScroll: true })}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 1.6 }}
            className="glass-dark mt-6 px-4 py-5"
          >
            <Ornament symbol="heart" />
            <h2 className="mt-3 text-2xl leading-snug font-light text-ivory sm:text-3xl">
              Welcome to your little universe,{" "}
              <span className="text-gold-gradient ">My Love.</span>
            </h2>
            <button
              type="button"
              onClick={enter}
              disabled={entering}
              ref={enterRef}
              className="mt-5 inline-flex min-h-12 items-center gap-2 bg-gold px-10 text-xs font-bold tracking-[0.06em] text-burgundy uppercase transition-all"
            >
              {entering ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
              Enter
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

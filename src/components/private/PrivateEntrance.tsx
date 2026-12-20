"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, KeyRound, LoaderCircle } from "lucide-react";
import { unlockPrivateWorld } from "@/app/private/actions";
import { initialAuthState } from "@/lib/validation/auth";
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
      {/* The title fades but keeps its space, so the letter rises into it instead of off the screen. */}
      <motion.div
            aria-hidden={unlocked}
            animate={unlocked ? { opacity: 0, y: -16, filter: "blur(6px)" } : { opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.6 }}
            className={unlocked ? "pointer-events-none" : undefined}
          >
            <motion.p
              initial={{ opacity: 0, letterSpacing: "0.6em" }}
              animate={{ opacity: 1, letterSpacing: "0.38em" }}
              transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
              className="text-[0.7rem] font-semibold text-gold uppercase sm:text-xs"
            >
              {site.birthdayLabel}
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 0.3 }}
              className="mt-4 font-serif text-5xl font-light text-ivory sm:text-6xl"
            >
              For{" "}
              <span className="text-gold-gradient animate-shimmer font-script text-[1.3em]">My Love</span>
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
        className="mt-12 w-full px-2"
      >
        <Envelope open={unlocked}>
          <p className="font-script text-3xl text-rose-deep sm:text-4xl">My Love,</p>
          <div className="mx-auto mt-2 h-px w-2/3 bg-gradient-to-r from-transparent via-gold to-transparent" />
          <p className="mt-2 font-serif text-sm text-burgundy/70 italic">open me slowly…</p>
        </Envelope>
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
            className="mt-12 w-full max-w-sm"
            noValidate
          >
            <label htmlFor="secret" className="text-[0.7rem] font-semibold tracking-[0.3em] text-ivory/60 uppercase">
              Whisper the secret word
            </label>
            <motion.div
              key={shakeKey}
              animate={shakeKey ? { x: [0, -10, 10, -7, 7, -3, 0] } : undefined}
              transition={{ duration: 0.5 }}
              className="glass-dark mt-3 flex items-center gap-2 rounded-full py-1.5 pr-1.5 pl-5"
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
                className="grid size-9 shrink-0 place-items-center rounded-full text-ivory/50 transition hover:text-gold"
                aria-label={showPassword ? "Hide secret word" : "Show secret word"}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
              <button
                type="submit"
                disabled={pending}
                className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#a8834f] via-[#e3c99a] to-[#a8834f] bg-[length:200%_auto] px-5 text-[0.7rem] font-bold tracking-[0.2em] text-burgundy uppercase transition-all hover:bg-[position:100%_center] disabled:opacity-70"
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
            initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1.2, delay: 1.6 }}
            className="mt-12 sm:mt-14"
          >
            <Ornament symbol="heart" />
            <h2 className="mt-6 font-serif text-3xl leading-snug font-light text-ivory sm:text-4xl">
              Welcome to your little universe,{" "}
              <span className="text-gold-gradient font-script text-[1.35em]">My Love.</span>
            </h2>
            <button
              type="button"
              onClick={enter}
              disabled={entering}
              ref={enterRef}
              className="mt-10 inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#a8834f] via-[#e3c99a] to-[#a8834f] bg-[length:200%_auto] px-10 text-xs font-bold tracking-[0.3em] text-burgundy uppercase shadow-[0_12px_40px_-12px_rgba(198,161,107,0.7)] transition-all hover:bg-[position:100%_center]"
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

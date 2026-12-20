"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Gift, KeyRound, Lightbulb, LoaderCircle, Lock, Map as MapIcon, Sparkles } from "lucide-react";
import { submitTreasureAnswer, type AnswerResult } from "@/app/private/actions";
import { Confetti, type ConfettiHandle } from "@/components/animations/Confetti";
import { Ornament } from "@/components/ui/Ornament";
import { PlaceholderBadge } from "@/components/private/PlaceholderBadge";
import { Polaroid } from "@/components/private/memories/Polaroid";
import type { TreasureReward, TreasureState } from "@/lib/data/private";

function Progress({ total, done }: { total: number; done: number }) {
  return (
    <div className="mx-auto mt-10 max-w-md" aria-label={`${done} of ${total} clues solved`}>
      <div className="relative flex items-center justify-between">
        <span aria-hidden className="absolute inset-x-4 top-1/2 h-px -translate-y-1/2 border-t border-dashed border-gold/30" />
        <motion.span
          aria-hidden
          className="absolute left-4 top-1/2 h-px -translate-y-1/2 bg-gold"
          initial={false}
          animate={{ width: total > 1 ? `calc(${(Math.min(done, total - 1) / (total - 1)) * 100}% - ${(Math.min(done, total - 1) / (total - 1)) * 2}rem)` : 0 }}
          transition={{ duration: 0.8 }}
        />
        {Array.from({ length: total }, (_, i) => {
          const state = i < done ? "done" : i === done ? "current" : "locked";
          return (
            <span
              key={i}
              className={`relative grid size-9 place-items-center rounded-full border text-xs font-semibold ${
                state === "done"
                  ? "border-gold bg-gold text-burgundy"
                  : state === "current"
                    ? "border-gold bg-night text-gold shadow-[0_0_22px_rgba(198,161,107,0.6)]"
                    : "border-white/10 bg-night text-ivory/30"
              }`}
            >
              {state === "done" ? <Check className="size-4" /> : state === "locked" ? <Lock className="size-3.5" /> : i + 1}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function RewardView({ reward }: { reward: TreasureReward }) {
  return (
    <div className="text-center">
      {reward.message && (
        <p className="mx-auto max-w-lg font-serif text-xl leading-relaxed text-ivory/85 italic">{reward.message}</p>
      )}
      {reward.memory && (
        <div className="mx-auto mt-8 w-56">
          <Polaroid memory={reward.memory} tilt={-2} />
        </div>
      )}
    </div>
  );
}

export function TreasureHunt({ state }: { state: TreasureState }) {
  const router = useRouter();
  const [answer, setAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [shake, setShake] = useState(0);
  const [pending, startTransition] = useTransition();
  const [advancing, startAdvance] = useTransition();
  const confetti = useRef<ConfettiHandle>(null);
  const baseCount = useRef(state.completedCount);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.current) return;
    const stage = state.current.stage;
    baseCount.current = state.completedCount;
    startTransition(async () => {
      const res = await submitTreasureAnswer(stage, answer);
      setResult(res);
      if (res.status === "correct") confetti.current?.burst();
      else setShake((s) => s + 1);
    });
  };

  const nextClue = () => {
    setResult(null);
    setAnswer("");
    setShowHint(false);
    startAdvance(() => router.refresh());
  };

  const solved = result?.status === "correct" ? result : null;

  return (
    <div className="mx-auto max-w-3xl px-4 pt-12 sm:px-6 sm:pt-16">
      <Confetti ref={confetti} />
      <header className="text-center">
        <p className="text-[0.7rem] font-semibold tracking-[0.38em] text-gold uppercase">Chapter V</p>
        <h1 className="mt-4 font-serif text-5xl font-light text-ivory sm:text-6xl">The Treasure Hunt</h1>
        <Ornament className="mt-6" symbol="heart" />
        <p className="mx-auto mt-6 max-w-lg font-serif text-lg text-ivory/70 italic">
          Every clue is about us. Solve them all to unlock the last of your gifts.
        </p>
      </header>

      {state.totalStages > 0 && <Progress total={state.totalStages} done={solved ? Math.min(state.totalStages, Math.max(state.completedCount, baseCount.current + 1)) : state.completedCount} />}

      <div className="mt-12">
        <AnimatePresence mode="wait">
          {solved ? (
            <motion.div
              key="reward"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ type: "spring", stiffness: 160, damping: 18 }}
              className="glass-dark relative overflow-hidden rounded-[2rem] px-6 py-12 text-center sm:px-12"
            >
              <motion.div
                aria-hidden
                initial={{ scale: 0, rotate: -40 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.15 }}
                className="mx-auto grid size-20 place-items-center rounded-full bg-gradient-to-br from-[#f4e2bf] to-[#a8834f] text-burgundy shadow-[0_0_60px_rgba(198,161,107,0.7)]"
              >
                <Sparkles className="size-9" />
              </motion.div>
              <p className="mt-6 text-[0.7rem] font-semibold tracking-[0.35em] text-gold uppercase">Clue {solved.reward.stage} solved</p>
              <h2 className="mt-3 font-serif text-4xl text-ivory">You found it, my love.</h2>
              <div className="mt-8">
                <RewardView reward={solved.reward} />
              </div>
              <div className="mt-10">
                {solved.finished ? (
                  <Link href="/private/gifts" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#a8834f] via-[#e3c99a] to-[#a8834f] px-8 text-xs font-bold tracking-[0.24em] text-burgundy uppercase">
                    <Gift className="size-4" aria-hidden /> Your gifts are unlocked
                  </Link>
                ) : (
                  <button type="button" onClick={nextClue} disabled={advancing} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#a8834f] via-[#e3c99a] to-[#a8834f] px-8 text-xs font-bold tracking-[0.24em] text-burgundy uppercase disabled:opacity-60">
                    {advancing ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
                    Next clue <ArrowRight className="size-4" aria-hidden />
                  </button>
                )}
              </div>
            </motion.div>
          ) : state.current ? (
            <motion.form
              key={`stage-${state.current.stage}`}
              onSubmit={submit}
              initial={{ opacity: 0, y: 30, rotateX: 10 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <div className="relative rounded-[6px] bg-[radial-gradient(ellipse_at_center,#fbf3e6_0%,#efdfc6_70%,#e1c9a3_100%)] px-6 py-10 text-center text-[#3b2026] shadow-[0_40px_100px_-40px_rgba(0,0,0,0.9),inset_0_0_60px_rgba(143,108,60,0.3)] sm:px-12">
                <div aria-hidden className="pointer-events-none absolute inset-3 rounded-[3px] border border-[#a8834f]/40" />
                <MapIcon className="mx-auto size-7 text-[#8f6c3c]" aria-hidden />
                <p className="mt-3 text-[0.68rem] font-semibold tracking-[0.35em] text-[#8f6c3c] uppercase">
                  Clue {state.current.stage} of {state.totalStages}
                </p>
                <h2 className="mt-2 font-script text-4xl text-rose-deep sm:text-5xl">{state.current.title}</h2>
                {state.current.placeholder && <PlaceholderBadge tone="light" className="mt-3" />}
                <p className="mx-auto mt-6 max-w-lg font-serif text-xl leading-relaxed whitespace-pre-line italic sm:text-2xl">
                  {state.current.clue}
                </p>

                {state.current.hint && (
                  <div className="mt-6">
                    <AnimatePresence mode="wait">
                      {showHint ? (
                        <motion.p key="hint" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mx-auto max-w-md font-serif text-lg text-[#6e5230]">
                          <Lightbulb className="mr-1 inline size-4" aria-hidden /> {state.current.hint}
                        </motion.p>
                      ) : (
                        <motion.button key="hint-btn" type="button" onClick={() => setShowHint(true)} className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-xs font-semibold tracking-[0.18em] text-[#8f6c3c] uppercase hover:bg-[#8f6c3c]/10">
                          <Lightbulb className="size-3.5" aria-hidden /> Need a little hint?
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              <motion.div key={shake} animate={shake ? { x: [0, -10, 10, -6, 6, 0] } : undefined} transition={{ duration: 0.45 }} className="glass-dark mx-auto mt-8 flex max-w-md items-center gap-2 rounded-full py-1.5 pr-1.5 pl-5">
                <KeyRound className="size-4 shrink-0 text-gold/80" aria-hidden />
                <label htmlFor="treasure-answer" className="sr-only">Your answer</label>
                <input
                  id="treasure-answer"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  maxLength={200}
                  autoComplete="off"
                  placeholder="Your answer"
                  aria-describedby="treasure-feedback"
                  className="min-w-0 flex-1 bg-transparent py-2 text-base text-ivory placeholder:text-ivory/35 focus:outline-none"
                />
                <button type="submit" disabled={pending || !answer.trim()} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#a8834f] via-[#e3c99a] to-[#a8834f] px-5 text-[0.7rem] font-bold tracking-[0.2em] text-burgundy uppercase disabled:opacity-50">
                  {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
                  Unlock
                </button>
              </motion.div>
              <p id="treasure-feedback" role="status" aria-live="polite" className="mt-4 min-h-6 text-center font-serif text-lg text-rose-soft italic">
                {result && result.status !== "correct" ? result.message : ""}
              </p>
              {!state.current.answerConfigured && (
                <p className="text-center text-xs text-ivory/40">This clue’s answer hasn’t been set yet, so any answer opens it.</p>
              )}
            </motion.form>
          ) : (
            <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-dark rounded-[2rem] px-6 py-12 text-center">
              {state.totalStages === 0 ? (
                <p className="font-serif text-2xl text-ivory">The clues are still being hidden. Come back soon.</p>
              ) : (
                <>
                  <Sparkles className="mx-auto size-10 text-gold" aria-hidden />
                  <h2 className="mt-4 font-serif text-4xl text-ivory">You solved every clue.</h2>
                  <p className="mt-3 font-serif text-lg text-ivory/70 italic">Of course you did. Nobody knows us like you.</p>
                  <Link href="/private/gifts" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#a8834f] via-[#e3c99a] to-[#a8834f] px-8 text-xs font-bold tracking-[0.24em] text-burgundy uppercase">
                    <Gift className="size-4" aria-hidden /> Open your gifts
                  </Link>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {state.rewards.length > 0 && (
        <section aria-labelledby="found" className="mt-16">
          <h2 id="found" className="text-center font-serif text-3xl text-ivory">What you’ve found so far</h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2">
            {state.rewards.map((r) => (
              <li key={r.stage} className="glass-dark rounded-3xl p-6">
                <p className="text-[0.65rem] font-semibold tracking-[0.3em] text-gold uppercase">Clue {r.stage} · {r.title}</p>
                <div className="mt-4">
                  <RewardView reward={r} />
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}

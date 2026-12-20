"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Disc3, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { useMusic } from "@/components/private/music/MusicProvider";

/** Floating player shown on every private page once a song has started. */
export function MiniPlayer() {
  const music = useMusic();
  const pathname = usePathname();
  const hidden = pathname === "/private/music" || pathname === "/private/finale";
  const track = music.current;
  const progress = music.duration ? (music.time / music.duration) * 100 : 0;

  return (
    <AnimatePresence>
      {track && !hidden && (
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 30 }}
          className="fixed inset-x-3 bottom-3 z-[55] mx-auto max-w-md sm:bottom-5"
          style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          <div className="glass-dark relative overflow-hidden rounded-2xl">
            <div className="flex items-center gap-3 p-2.5 pr-3">
              <Link
                href="/private/music"
                className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-[#120a0e] ring-1 ring-gold/30"
                aria-label="Open the music player"
              >
                {track.artworkUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated media
                  <img src={track.artworkUrl} alt="" className={`size-full object-cover ${music.playing ? "animate-[spin_8s_linear_infinite]" : ""}`} />
                ) : (
                  <Disc3 className={`size-6 text-gold ${music.playing ? "animate-[spin_4s_linear_infinite]" : ""}`} aria-hidden />
                )}
              </Link>
              <Link href="/private/music" className="min-w-0 flex-1">
                <p className="truncate font-serif text-base text-ivory">{track.title}</p>
                <p className="truncate text-xs text-ivory/50">{track.artist ?? "Our music"}</p>
              </Link>
              <button type="button" onClick={music.previous} aria-label="Previous song" className="grid size-9 place-items-center rounded-full text-ivory/70 hover:text-gold">
                <SkipBack className="size-4" />
              </button>
              <button
                type="button"
                onClick={music.toggle}
                aria-label={music.playing ? "Pause" : "Play"}
                className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-[#e3c99a] to-[#a8834f] text-burgundy"
              >
                {music.playing ? <Pause className="size-4" /> : <Play className="size-4 translate-x-px" />}
              </button>
              <button type="button" onClick={music.next} aria-label="Next song" className="grid size-9 place-items-center rounded-full text-ivory/70 hover:text-gold">
                <SkipForward className="size-4" />
              </button>
            </div>
            <div className="h-0.5 bg-white/5" aria-hidden>
              <div className="h-full bg-gradient-to-r from-[#a8834f] to-[#e3c99a] transition-[width] duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Music2, Pause, Play, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from "lucide-react";
import { Ornament } from "@/components/ui/Ornament";
import { PlaceholderBadge } from "@/components/private/PlaceholderBadge";
import { useMusic } from "@/components/private/music/MusicProvider";
import { formatTime } from "@/components/private/music/format";
import type { Track } from "@/lib/data/private";

function Vinyl({ track, spinning }: { track: Track | undefined; spinning: boolean }) {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[19rem] sm:max-w-[22rem]">
      <div aria-hidden className="absolute inset-[-12%] rounded-full bg-gold/10 blur-3xl" />
      <div
        className="relative size-full rounded-full bg-[repeating-radial-gradient(circle_at_center,#111_0,#111_2px,#1d1d1d_3px,#111_4px)] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.95)] ring-1 ring-white/5"
        style={{ animation: "spin 6s linear infinite", animationPlayState: spinning ? "running" : "paused" }}
      >
        <div aria-hidden className="absolute inset-0 rounded-full bg-[conic-gradient(from_30deg,transparent_0deg,rgba(255,255,255,0.08)_40deg,transparent_80deg,transparent_180deg,rgba(255,255,255,0.06)_220deg,transparent_260deg)]" />
        <div className="absolute inset-[31%] overflow-hidden rounded-full bg-gradient-to-br from-[#6b2737] to-[#2a0f17] ring-4 ring-[#c6a16b]/60">
          {track?.artworkUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated media
            <img src={track.artworkUrl} alt="" className="size-full object-cover" />
          ) : (
            <div className="grid size-full place-items-center">
              <span className="font-script text-3xl text-gold-light">S</span>
            </div>
          )}
        </div>
        <div aria-hidden className="absolute left-1/2 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#160e13] ring-2 ring-gold/50" />
      </div>
      {/* tonearm */}
      <motion.div
        aria-hidden
        animate={{ rotate: spinning ? 22 : 0 }}
        transition={{ type: "spring", stiffness: 80, damping: 14 }}
        className="absolute -right-2 -top-3 h-[62%] w-4 origin-top"
        style={{ transformOrigin: "50% 8%" }}
      >
        <div className="mx-auto size-7 rounded-full bg-gradient-to-br from-[#f4e2bf] to-[#8f6c3c] shadow-lg" />
        <div className="mx-auto -mt-1 h-[80%] w-1.5 rounded-full bg-gradient-to-b from-[#e3c99a] to-[#a8834f]" />
        <div className="mx-auto -mt-1 h-6 w-4 rounded-sm bg-gradient-to-b from-[#c6a16b] to-[#6e5230]" />
      </motion.div>
    </div>
  );
}

export function MusicPlayer() {
  const music = useMusic();
  const { tracks, loaded, preload } = music;

  useEffect(() => {
    void preload();
  }, [preload]);

  const shownIndex = music.started ? music.index : Math.max(0, tracks.findIndex((t) => t.audioUrl));
  const track = tracks[shownIndex];
  const hasPlayable = tracks.some((t) => t.audioUrl);
  const VolumeIcon = music.volume === 0 ? VolumeX : music.volume < 0.5 ? Volume1 : Volume2;

  return (
    <div className="mx-auto max-w-5xl px-4 pt-12 sm:px-6 sm:pt-16">
      <header className="text-center">
        <p className="text-[0.7rem] font-semibold tracking-[0.38em] text-gold uppercase">Chapter III</p>
        <h1 className="mt-4 font-serif text-5xl font-light text-ivory sm:text-6xl">Our Music</h1>
        <Ornament className="mt-6" symbol="heart" />
      </header>

      <div className="mt-12 grid items-center gap-12 lg:grid-cols-[1fr_1.05fr]">
        <Vinyl track={track} spinning={music.playing} />

        <div className="glass-dark rounded-[2rem] p-6 sm:p-8">
          <p className="text-[0.65rem] font-semibold tracking-[0.3em] text-gold/80 uppercase">
            {music.playing ? "Now playing" : "Ready to play"}
          </p>
          <h2 className="mt-2 font-serif text-3xl leading-tight text-ivory sm:text-4xl">{track?.title ?? "Our songs"}</h2>
          <p className="mt-1 text-sm text-ivory/55">{track?.artist ?? (loaded ? "No songs yet" : "Loading…")}</p>
          {track?.message && (
            <p className="mt-5 border-l-2 border-gold/40 pl-4 font-serif text-lg leading-relaxed text-ivory/80 italic">
              {track.message}
            </p>
          )}

          <div className="mt-7">
            <label htmlFor="seek" className="sr-only">
              Song position
            </label>
            <input
              id="seek"
              type="range"
              min={0}
              max={music.duration || 0}
              step={0.5}
              value={music.started ? music.time : 0}
              onChange={(e) => music.seek(Number(e.target.value))}
              disabled={!music.started || !music.duration}
              className="w-full accent-[#c6a16b]"
            />
            <div className="mt-1 flex justify-between text-xs text-ivory/45 tabular-nums">
              <span>{formatTime(music.started ? music.time : 0)}</span>
              <span>{formatTime(music.started ? music.duration : 0)}</span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-center gap-4">
            <button type="button" onClick={music.previous} disabled={!music.started} aria-label="Previous song" className="grid size-12 place-items-center rounded-full text-ivory/70 transition hover:text-gold disabled:opacity-30">
              <SkipBack className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => (music.started ? music.toggle() : music.playIndex(shownIndex))}
              disabled={!hasPlayable}
              aria-label={music.playing ? "Pause" : "Play"}
              className="grid size-16 place-items-center rounded-full bg-gradient-to-br from-[#f4e2bf] via-[#c6a16b] to-[#8f6c3c] text-burgundy shadow-[0_14px_40px_-12px_rgba(198,161,107,0.8)] transition hover:scale-105 disabled:opacity-40"
            >
              {music.playing ? <Pause className="size-6" /> : <Play className="size-6 translate-x-0.5" />}
            </button>
            <button type="button" onClick={music.next} disabled={!music.started} aria-label="Next song" className="grid size-12 place-items-center rounded-full text-ivory/70 transition hover:text-gold disabled:opacity-30">
              <SkipForward className="size-5" />
            </button>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={() => music.setVolume(music.volume === 0 ? 0.7 : 0)}
              aria-label={music.volume === 0 ? "Unmute" : "Mute"}
              className="text-ivory/60 hover:text-gold"
            >
              <VolumeIcon className="size-4" />
            </button>
            <label htmlFor="volume" className="sr-only">
              Volume
            </label>
            <input
              id="volume"
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={music.volume}
              onChange={(e) => music.setVolume(Number(e.target.value))}
              className="w-full accent-[#c6a16b]"
            />
          </div>
          {music.error && <p role="status" className="mt-4 text-sm text-rose-soft">{music.error}</p>}
          {loaded && !hasPlayable && (
            <p className="mt-5 rounded-xl border border-dashed border-gold/30 p-3 text-sm text-ivory/60">
              Our songs haven’t been added yet. They’re coming soon.
            </p>
          )}
        </div>
      </div>

      <section aria-labelledby="playlist" className="mt-14">
        <h2 id="playlist" className="font-serif text-2xl text-ivory">Our playlist</h2>
        <ol className="mt-5 grid gap-3">
          {tracks.map((t, i) => {
            const active = music.started && i === music.index;
            return (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => music.playIndex(i)}
                  disabled={!t.audioUrl}
                  className={`group flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition ${
                    active ? "border-gold/50 bg-gold/10" : "border-white/5 bg-white/[0.03] hover:border-gold/25"
                  } disabled:cursor-default`}
                >
                  <span className={`grid size-10 shrink-0 place-items-center rounded-full ${active ? "bg-gold text-burgundy" : "bg-white/5 text-gold"}`}>
                    {active && music.playing ? <Music2 className="size-4 animate-pulse" /> : <span className="text-sm tabular-nums">{i + 1}</span>}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-serif text-xl text-ivory">{t.title}</span>
                    <span className="block text-xs text-ivory/50">{t.artist}</span>
                    {t.message && <span className="mt-2 block font-serif text-base text-ivory/65 italic">{t.message}</span>}
                    {t.placeholder && <PlaceholderBadge className="mt-2" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="mt-12 flex justify-center">
        <Link href="/private/reasons" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-gold/40 px-8 text-xs font-semibold tracking-[0.24em] text-ivory uppercase transition hover:bg-gold/10">
          Next: 365 Reasons <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </div>
  );
}

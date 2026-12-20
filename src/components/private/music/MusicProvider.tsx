"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { loadPlaylist } from "@/app/private/actions";
import type { Track } from "@/lib/data/private";

type MusicState = {
  tracks: Track[];
  loaded: boolean;
  index: number;
  current: Track | null;
  playing: boolean;
  started: boolean;
  time: number;
  duration: number;
  volume: number;
  error: string | null;
  /** Fetches the playlist (needs a private session). Safe to call repeatedly. */
  preload: () => Promise<Track[]>;
  /** Starts playback synchronously inside a click handler (autoplay rules). */
  playFromGesture: () => void;
  playIndex: (i: number) => void;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  seek: (seconds: number) => void;
  setVolume: (v: number) => void;
};

const MusicContext = createContext<MusicState | null>(null);

export function useMusic(): MusicState {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error("useMusic must be used inside <MusicProvider>");
  return ctx;
}

const playable = (t: Track | undefined) => Boolean(t?.audioUrl);

/**
 * One <audio> element for the whole private world. It lives in the private
 * layout, so navigating between chapters never interrupts the song.
 */
export function MusicProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const loading = useRef<Promise<Track[]> | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.7);
  const [error, setError] = useState<string | null>(null);
  const tracksRef = useRef<Track[]>([]);

  useEffect(() => {
    const saved = Number(window.localStorage.getItem("sudu-volume"));
    if (saved >= 0 && saved <= 1 && window.localStorage.getItem("sudu-volume") !== null) setVolumeState(saved);
  }, []);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const preload = useCallback(() => {
    if (loading.current) return loading.current;
    loading.current = loadPlaylist()
      .then((list) => {
        tracksRef.current = list;
        setTracks(list);
        setLoaded(true);
        return list;
      })
      .catch(() => {
        loading.current = null;
        return [];
      });
    return loading.current;
  }, []);

  const start = useCallback((i: number, list: Track[] = tracksRef.current) => {
    const audio = audioRef.current;
    const track = list[i];
    if (!audio || !track?.audioUrl) return;
    setError(null);
    setIndex(i);
    setStarted(true);
    if (audio.getAttribute("src") !== track.audioUrl) {
      audio.src = track.audioUrl;
      setTime(0);
      setDuration(0);
    }
    audio.play().catch(() => setError("Tap play to start the music."));
  }, []);

  const playFromGesture = useCallback(() => {
    const first = tracksRef.current.findIndex(playable);
    if (first >= 0) start(first);
  }, [start]);

  const step = useCallback(
    (dir: 1 | -1) => {
      const list = tracksRef.current;
      if (!list.some(playable)) return;
      let i = index;
      for (let n = 0; n < list.length; n++) {
        i = (i + dir + list.length) % list.length;
        if (playable(list[i])) return start(i);
      }
    },
    [index, start],
  );

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!started) return playFromGesture();
    if (audio.paused) audio.play().catch(() => setError("Playback was blocked. Tap play again."));
    else audio.pause();
  }, [started, playFromGesture]);

  const value = useMemo<MusicState>(
    () => ({
      tracks,
      loaded,
      index,
      current: started ? (tracks[index] ?? null) : null,
      playing,
      started,
      time,
      duration,
      volume,
      error,
      preload,
      playFromGesture,
      playIndex: (i) => start(i),
      toggle,
      next: () => step(1),
      previous: () => {
        const audio = audioRef.current;
        if (audio && audio.currentTime > 4) audio.currentTime = 0;
        else step(-1);
      },
      seek: (s) => {
        if (audioRef.current && Number.isFinite(s)) audioRef.current.currentTime = s;
      },
      setVolume: (v) => {
        const clamped = Math.min(1, Math.max(0, v));
        setVolumeState(clamped);
        window.localStorage.setItem("sudu-volume", String(clamped));
      },
    }),
    [tracks, loaded, index, started, playing, time, duration, volume, error, preload, playFromGesture, start, toggle, step],
  );

  return (
    <MusicContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={() => step(1)}
        onError={() => {
          if (started) setError("This song couldn’t be loaded.");
        }}
        className="hidden"
      />
    </MusicContext.Provider>
  );
}

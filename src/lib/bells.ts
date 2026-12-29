import { useSyncExternalStore } from "react";

/** The small glass bells of "Walk to Me", and whether she has muted them. */
const KEY = "walk-muted";
const SCALE = [392, 440, 523.25, 587.33, 659.25, 783.99, 880];
const listeners = new Set<() => void>();
let muted: boolean | null = null;
let audio: AudioContext | null = null;

function isMuted() {
  if (muted === null) {
    try {
      muted = window.localStorage.getItem(KEY) === "1";
    } catch {
      muted = false;
    }
  }
  return muted;
}

export function toggleMuted() {
  muted = !isMuted();
  try {
    window.localStorage.setItem(KEY, muted ? "1" : "0");
  } catch {
    /* storage blocked: remembered until the page closes */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useMuted = () => useSyncExternalStore(subscribe, isMuted, () => false);

/** Notes 0-6 climb a five-note scale; `null` is a dull thud. */
export const chime = (note: number | null) => bell(note === null ? 130 : SCALE[note % SCALE.length], note === null);

/** One bell at any pitch, in hertz. */
export function bell(pitch: number, dull = false) {
  // Browsers only allow sound after a click or key press.
  if (isMuted() || !navigator.userActivation?.hasBeenActive) return;
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const now = audio.currentTime;
    for (const [ratio, loud] of dull ? [[1, 0.09]] : [[1, 0.09], [2.76, 0.025]]) {
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      tone.type = "sine";
      tone.frequency.value = pitch * ratio;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(loud, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9 / ratio + 0.15);
      tone.connect(gain).connect(audio.destination);
      tone.start(now);
      tone.stop(now + 1.2);
    }
  } catch {
    /* no audio available */
  }
}

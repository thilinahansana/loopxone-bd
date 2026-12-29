"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Heart, Lock, Pause, Play, RotateCcw, Volume2, VolumeX } from "@/components/ui/icons";
import { buttonClass } from "@/components/ui/Button";
import { Confetti, type ConfettiHandle } from "@/components/animations/Confetti";
import { AMBER, glint, glow, moth } from "@/components/magic/draw";
import { Polaroid } from "@/components/private/memories/Polaroid";
import { useMusic } from "@/components/private/music/MusicProvider";
import { bubble, cloud, heart, hedgehog, kitten, letterBubble, memoryPost, mushroom, party, person, rainbow, umbrella, weather, world } from "@/components/private/walk/art";
import { gloom, obstacle, peek, potion, star } from "@/components/private/walk/enchanted";
import { SpellCast } from "@/components/private/walk/SpellCast";
import type { SpellId } from "@/components/private/walk/spells";
import { DRESS, EXTRAS, finishWalk, FURS, HAIR, owns, useWardrobe, wear } from "@/components/private/walk/wardrobe";
import type { Memory } from "@/lib/data/private";
import { bell, chime, toggleMuted, useMuted } from "@/lib/bells";

const MOST_STOPS = 8;
const STRETCH = 1650;
const SPEED = 205;

const G = 392, A = 440, B = 493.88, C = 523.25, D = 587.33, E = 659.25, F = 698.46;
/** Happy Birthday, one note for every heart she gathers. */
const SONG = [G, G, A, G, C, B, G, G, A, G, D, C, G, G, G * 2, E, C, B, A, F, F, E, C, D, C];
const SONG_BEATS = [0.75, 0.25, 1, 1, 1, 2, 0.75, 0.25, 1, 1, 1, 2, 0.75, 0.25, 1, 1, 1, 1, 2, 0.75, 0.25, 1, 1, 1, 2];

type Prize = { x: number; y: number; star: boolean; taken: boolean; falling?: boolean };
type Thing = { x: number; kind: "hedgehog" | "mushroom" | "cloud" | "potion"; at: number };
type Bit = { x: number; up: number; vx: number; vy: number; born: number; size: number; color: string };
type Flight = { from: number; to: number };
type Letter = { x: number; y: number; taken: boolean };
type Gate = { x: number; spell: SpellId; at: number };
type Brew = "magnet" | "giant" | "moon" | "rain";
/** One sign to draw: at a gate, or one of three for the Gloom. */
type Task = { key: string; spell: SpellId; hint: string | null; clue: string | null };
type Phase = "dress" | "letter" | "spell" | "guess" | "run" | "pause" | "memory" | "meet" | "cake";

/** What the kitten says, and how far along the path (0-1). */
const CHATTER: [number, string][] = [
  [0.015, "Let's go!"],
  [0.16, "Hold to float!"],
  [0.3, "So many fireflies!"],
  [0.64, "I smell cake..."],
  [0.74, "Look, snow!"],
  [0.9, "Almost there!"],
];
/** Height of a cloud, and half its width. */
const CLOUD = 96;
const CLOUD_REACH = 68;
const WORD = "LOVE";
/** Spells in the order the gates teach them, and the three the Gloom needs. */
const GATE_SPELLS: SpellId[] = ["glow", "bloom", "open", "warm"];
const GLOOM_SPELLS: SpellId[] = ["glow", "warm", "open"];
const GLOOM_HINTS = ["It is hiding in the dark. Show it some light.", "It has been cold for a very long time. Warm it up.", "It is almost smiling. You know which sign comes next."];
const GLOOM_SAYS = ["Go away! It's MY star!", "Hey... that tickles.", "Hmm. That is... warm.", "Nobody ever drew me a heart."];
/** One clue per gate; the last always comes from the Gloom. */
const CLUES = [
  "Whoever wrote the letter knows this path by heart.",
  "The writer has kept every one of your days, even the small ones.",
  "The writer is a little nervous tonight, and practised smiling twice.",
  "The writer has never once been bored next to you.",
];
const LAST_CLUE = "\u201cI was only keeping the star safe. Someone asked me to, so there would be one left for your wish.\u201d";
const BREWS: Record<Brew, { says: string; lasts: number }> = {
  magnet: { says: "Hearts, come here!", lasts: 7 },
  giant: { says: "MEOW! I'm huge!", lasts: 8 },
  moon: { says: "We weigh nothing!", lasts: 7 },
  rain: { says: "It's raining hearts!", lasts: 5 },
};
/** How much higher she sits on a giant kitten. */
const RIDER = 50;
/** Seconds a rainbow lasts, and the hearts in a row that start one. */
const RAINBOW = 6;
const STREAK = 15;

/** The line of hearts the moth follows. */
const wave = (f: Flight, x: number) => 135 + 82 * Math.sin((x - f.from) / 150);

/** At most eight memories, milestones first, told in order. A long album gives a different walk each time. */
function pickStops(memories: Memory[]) {
  if (memories.length <= MOST_STOPS) return memories;
  const chosen = new Set(
    memories
      .map((m) => ({ m, rank: Math.random() + (m.milestone ? 1 : 0) }))
      .sort((a, b) => b.rank - a.rank)
      .slice(0, MOST_STOPS)
      .map(({ m }) => m),
  );
  return memories.filter((m) => chosen.has(m));
}

/** Heights are measured up from the path. */
function plant(stretches: number) {
  const prizes: Prize[] = [];
  const things: Thing[] = [];
  // One ride on a short walk, two on a long one
  const flights: Flight[] = (stretches >= 6 ? [2, stretches - 2] : [1]).map((s) => ({ from: s * STRETCH + 330, to: s * STRETCH + 1480 }));
  const flightAt = (x: number) => flights.find((f) => x > f.from - 120 && x < f.to + 60);
  const put = (x: number, y: number, star = false) => prizes.push({ x, y, star, taken: false });
  const patterns: ((x: number) => void)[] = [
    (x) => {
      things.push({ x, kind: "hedgehog", at: -9 });
      for (let i = -2; i <= 2; i++) put(x + i * 32, 128 - i * i * 14);
    },
    (x) => {
      things.push({ x, kind: "mushroom", at: -9 });
      for (let i = 0; i < 5; i++) put(x + 45 + i * 34, 205 - (i - 2) ** 2 * 11);
      put(x + 113, 262, true);
    },
    (x) => {
      things.push({ x, kind: "cloud", at: -9 });
      for (let i = -1; i <= 1; i++) put(x + i * 38, CLOUD + 36);
      put(x + 118, CLOUD + 74, true);
    },
    (x) => {
      for (let i = 0; i < 6; i++) put(x - 80 + i * 32, 62 + Math.sin(i * 1.2) * 34);
    },
    // A long, slow curve that rewards the umbrella
    (x) => {
      for (let i = 0; i < 7; i++) put(x - 90 + i * 34, 150 - i * 15);
    },
  ];
  const gates: Gate[] = [];
  // Every pattern appears once before any repeats.
  let bag: number[] = [];
  for (let s = 0; s < stretches; s++) {
    const flight = flightAt(s * STRETCH + 900);
    if (flight) {
      for (let x = flight.from + 110, i = 0; x < flight.to - 30; x += 46, i++) put(x, wave(flight, x), i % 8 === 7);
      continue;
    }
    if (s > 0) things.push({ x: s * STRETCH + 240, kind: "potion", at: -9 });
    if (gates.length < GATE_SPELLS.length) gates.push({ x: s * STRETCH + 1440, spell: GATE_SPELLS[gates.length], at: -9 });
    for (let x = s * STRETCH + 420; x < (s + 1) * STRETCH - 260; x += 330) {
      if (s === 0 && x < 500) {
        for (let i = 0; i < 5; i++) put(x - 60 + i * 34, 34);
        continue;
      }
      if (!bag.length) bag = patterns.map((_, i) => i).sort(() => Math.random() - 0.5);
      patterns[bag.pop()!](x);
    }
  }
  const letters: Letter[] = [915, 1245, 915, 585].map((at, i) => {
    const x = Math.floor((i * stretches) / WORD.length) * STRETCH + at;
    const flight = flightAt(x);
    return { x, y: flight ? wave(flight, x) : 140, taken: false };
  });
  // A second potion in each stretch on foot, wherever no letter hangs
  for (let s = 0; s < stretches; s++) {
    if (flightAt(s * STRETCH + 900)) continue;
    const x = [585, 915].map((at) => s * STRETCH + at).find((at) => letters.every((l) => l.x !== at));
    if (x) things.push({ x, kind: "potion", at: -9 });
  }
  return { prizes, things, flights, letters, gates };
}

/**
 * She walks by herself; a tap makes her hop and holding opens her umbrella.
 * Every lamp post on the way holds one real memory, and someone is waiting at
 * the end. She cannot lose.
 */
export function LoveWalk({ memories }: { memories: Memory[] }) {
  const [round, setRound] = useState(0);
  return <Walk key={round} memories={memories} onAgain={() => setRound(round + 1)} />;
}

function Walk({ memories, onAgain }: { memories: Memory[]; onAgain: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const confetti = useRef<ConfettiHandle>(null);
  const music = useMusic();
  const muted = useMuted();
  const [stops] = useState(() => pickStops(memories));
  const wardrobe = useWardrobe();
  const { look } = wardrobe;
  /** The letters of LOVE she has, by position. */
  const [letters, setLetters] = useState<number[]>([]);
  const [task, setTask] = useState<Task | null>(null);
  const engine = useRef<{ cast: () => void; next: () => void } | null>(null);
  const [news, setNews] = useState<string[]>([]);
  const [phase, setPhaseState] = useState<Phase>("dress");
  /** How many memories she has reached. */
  const [found, setFound] = useState(0);
  const [hearts, setHearts] = useState(0);
  const phaseRef = useRef<Phase>("dress");
  const lookRef = useRef(look);
  const stretches = Math.max(3, stops.length);
  const lair = stretches * STRETCH + 380;
  const end = lair + 780;

  const setPhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhaseState(next);
  }, []);
  useEffect(() => {
    lookRef.current = look;
  }, [look]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !ctx) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { prizes, things, flights, letters: hidden, gates } = plant(stretches);
    const clouds = things.filter((o) => o.kind === "cloud");
    const posts = stops.map((_, i) => (i + 1) * STRETCH - 40);
    const style = getComputedStyle(canvas);
    const family = style.fontFamily;
    const her = { x: 0, up: 0, vy: 0, jumps: 0, floor: 0 };
    const trail: number[] = [];
    const path: { x: number; up: number }[] = [];
    let ride: Flight | undefined;
    let brew: Brew | null = null;
    let brewUntil = -9;
    let brews: Brew[] = [];
    let facing: Gate | null = null;
    /** 0 grumpy, 3 friends; `eased` follows it smoothly. */
    let mood = 0;
    let eased = 0;
    let metGloom = false;
    let friendsAt = -9;
    let rainbowUntil = -9;
    let streak = 0;
    let lastPrize = -9;
    let bits: Bit[] = [];
    let pops: { x: number; up: number; text: string; born: number }[] = [];
    let says = { text: "", born: -9 };
    let said = 0;
    let w = 0;
    let h = 0;
    let s = 1;
    let quality = 1;
    let t = 0;
    let opened = 0;
    let score = 0;
    let notes = 0;
    let bumped = -9;
    let landed = -9;
    let pressed = -9;
    let held = false;
    let met = 0;
    let last = performance.now();
    let slow = 0;
    let raf = 0;

    const resize = () => {
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (!cw || !ch) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2) * quality;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      const unit = Math.min(ch / 460, cw / 365);
      w = cw / unit;
      h = ch / unit;
      s = unit * dpr;
    };
    const burst = (x: number, up: number, color: string, count: number, force: number) => {
      if (calm) return;
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        bits.push({ x, up, vx: Math.cos(a) * force * (0.4 + Math.random()), vy: Math.sin(a) * force + force * 0.5, born: t, size: 2.5 + Math.random() * 3.5, color });
      }
    };
    const say = (text: string) => {
      says = { text, born: t };
    };
    const brewing = (b: Brew) => brew === b && t < brewUntil;
    const lift = () => (brewing("giant") && !ride ? RIDER : 0);
    const ask = (next: Task) => {
      held = false;
      setTask(next);
      setPhase("spell");
    };
    const askGloom = () => ask({ key: `gloom${mood}`, spell: GLOOM_SPELLS[mood], hint: GLOOM_HINTS[mood], clue: mood === 2 ? LAST_CLUE : null });
    engine.current = {
      // The world answers the moment a sign is finished...
      cast: () => {
        if (facing) {
          facing.at = t;
          burst(facing.x, 70, "#ffe3ad", 34, 190);
        } else {
          mood++;
          burst(lair, 60, mood === 3 ? "#ff8fb1" : "#c3a0ff", 34, 190);
        }
      },
      // ...and the walk goes on once the magic has settled.
      next: () => {
        const wasGate = facing !== null;
        facing = null;
        if (!wasGate && mood < 3) return askGloom();
        if (!wasGate) friendsAt = t;
        setPhase("run");
        canvas.focus({ preventScroll: true });
      },
    };
    const startRainbow = (text: string) => {
      streak = 0;
      rainbowUntil = t + RAINBOW;
      say(text);
      burst(her.x, her.up + 40, "#c3a0ff", 18, 150);
      chime(6);
    };
    const hop = () => {
      if (ride) return true;
      if (phaseRef.current !== "run" || her.jumps >= 2) return false;
      if (her.jumps) burst(her.x, her.up, "#ffe3ad", 5, 60);
      her.vy = her.jumps ? 570 : 650;
      her.jumps++;
      return true;
    };
    const press = () => {
      if (phaseRef.current !== "run") return;
      held = true;
      // A tap just before landing still counts.
      if (!hop()) pressed = t;
    };
    const release = () => {
      held = false;
    };
    const floating = () => held && !ride && her.vy < 0 && her.up > her.floor + 6;

    const step = (dt: number) => {
      const meeting = phaseRef.current === "meet";
      const arrived = her.x >= end - 52;
      if (!arrived) her.x += (meeting ? 105 : ride ? 240 : t - bumped < 0.4 ? 90 : SPEED * (calm ? 0.8 : 1)) * dt;

      const before = her.up;
      const was = ride;
      ride = flights.find((f) => her.x >= f.from && her.x < f.to);
      if (ride && !was) {
        her.vy = 230;
        chime(4);
        say("Hold to fly up!");
      } else if (was && !ride) {
        Object.assign(her, { vy: 120, jumps: 1, floor: 0 });
        say("Bye bye, moth!");
      }
      if (ride) {
        her.vy = Math.max(-215, Math.min(230, her.vy + (held ? 950 : -640) * dt));
        her.up += her.vy * dt;
        if (her.up < 20 || her.up > 250) Object.assign(her, { up: Math.min(250, Math.max(20, her.up)), vy: 0 });
      } else if (her.vy || her.up > her.floor) {
        her.vy = Math.max(her.vy - (brewing("moon") ? 760 : 1900) * dt, floating() ? -135 : -1400);
        her.up = Math.min(300, her.up + her.vy * dt);
      }
      const under = clouds.find((c) => Math.abs(c.x - her.x) < CLOUD_REACH);
      her.floor = under && before >= CLOUD ? CLOUD : 0;
      if (her.vy < 0 && !ride) {
        for (const m of things) {
          if (m.kind !== "mushroom" || Math.abs(m.x - her.x) > 38 || her.up > 44 || before < 20) continue;
          her.vy = 940;
          her.jumps = 1;
          m.at = t;
          say("Boing!");
          burst(m.x, 40, "#ff8fb1", 7, 90);
          chime(5);
        }
      }
      if (!ride && her.vy <= 0 && her.up <= her.floor && before >= her.floor) {
        if (her.vy < -200) {
          landed = t;
          burst(her.x, her.floor, "#fff0cf", 4, 40);
          if (under && her.floor) under.at = t;
        }
        Object.assign(her, { up: her.floor, vy: 0, jumps: 0 });
        if (t - pressed < 0.13) {
          pressed = -9;
          hop();
        }
      }
      trail.push(her.up);
      if (trail.length > 27) trail.shift();

      path.push({ x: her.x, up: her.up });
      if (path.length > 44) path.shift();

      const tall = lift();
      const reach = her.up + 34 + tall / 2;
      const colourful = t < rainbowUntil;
      if (t - lastPrize > 2.4) streak = 0;
      for (const p of prizes) {
        if (p.falling && !p.taken) p.y = Math.max(34, p.y - 150 * dt);
        if (!p.taken && brewing("magnet") && Math.hypot(p.x - her.x, p.y - her.up - 34) < 190) {
          const pull = 1 - Math.exp(-dt * 11);
          p.x += (her.x - p.x) * pull;
          p.y += (her.up + 34 - p.y) * pull;
        }
        if (p.taken || Math.abs(p.x - her.x) > 38 || Math.abs(p.y - reach) > 50 + tall / 2) continue;
        p.taken = true;
        const worth = (p.star ? 5 : 1) * (colourful ? 2 : 1);
        score += worth;
        lastPrize = t;
        if (!colourful && t >= rainbowUntil && ++streak >= STREAK) startRainbow("Rainbow! Double hearts!");
        setHearts(score);
        bell(SONG[notes++ % SONG.length]);
        burst(p.x, p.y, p.star ? "#ffe08a" : "#ff8fb1", p.star ? 14 : 5, p.star ? 130 : 70);
        if (p.star) pops.push({ x: p.x, up: p.y, text: `+${worth}`, born: t });
      }
      hidden.forEach((l, i) => {
        if (l.taken || Math.abs(l.x - her.x) > 42 || Math.abs(l.y - reach) > 62 + tall / 2) return;
        l.taken = true;
        burst(l.x, l.y, "#ffc46b", 20, 150);
        chime(i + 2);
        setLetters(hidden.flatMap((o, n) => (o.taken ? [n] : [])));
        if (hidden.every((o) => o.taken)) startRainbow("L-O-V-E! You found it!");
        else say(`You found ${WORD[i]}!`);
      });
      for (const o of things) {
        if (o.kind !== "potion" || o.at > 0 || Math.abs(o.x - her.x) > 40) continue;
        o.at = t;
        // Every potion does something different until all have been tasted.
        if (!brews.length) brews = (Object.keys(BREWS) as Brew[]).sort(() => Math.random() - 0.5);
        brew = brews.pop()!;
        brewUntil = t + BREWS[brew].lasts;
        if (brew === "rain") for (let i = 0; i < 18; i++) prizes.push({ x: her.x + 130 + i * 48, y: 260 + Math.random() * 60 + i * 34, star: i % 9 === 8, taken: false, falling: true });
        burst(o.x, 50, "#c3a0ff", 22, 150);
        say(BREWS[brew].says);
        chime(3);
      }
      for (const o of things) {
        if (o.kind !== "hedgehog" || colourful || tall || t - bumped < 1.6 || Math.abs(o.x - her.x) > 24 || her.up > 20) continue;
        bumped = t;
        score = Math.max(0, score - 2);
        setHearts(score);
        chime(null);
        say("Shh, sleeping!");
        pops.push({ x: her.x, up: 90, text: "oops!", born: t });
      }
      if (said < CHATTER.length && her.x / end > CHATTER[said][0]) say(CHATTER[said++][1]);
      const gate = gates.find((g) => g.at < 0 && her.x >= g.x - 78);
      if (gate && !meeting) {
        const i = gates.indexOf(gate);
        facing = gate;
        return ask({ key: `gate${i}`, spell: gate.spell, hint: null, clue: CLUES[i] });
      }
      if (!metGloom && her.x >= lair - 150) {
        metGloom = true;
        chime(null);
        return askGloom();
      }
      if (meeting) {
        if (arrived && her.up === 0) met += dt;
        if (met > 2.6) {
          setNews(finishWalk(score, hidden.every((l) => l.taken)));
          setPhase("guess");
        }
      } else if (opened < posts.length && her.x >= posts[opened]) {
        burst(posts[opened], 115, "#ffc46b", 16, 120);
        held = false;
        setFound(++opened);
        chime(6);
        setPhase("memory");
      } else if (her.x > end - 330) {
        held = false;
        setPhase("meet");
      }
    };

    const draw = () => {
      ctx.setTransform(s, 0, 0, s, 0, 0);
      // On a tall phone the path sits higher, clear of her thumb.
      const ground = h - Math.max(82, h * 0.2);
      const near = Math.min(1, Math.max(0, (her.x - end + 330) / 278));
      const cam = her.x - w * (0.25 + near * 0.1);
      const progress = her.x / end;
      world(ctx, w, h, cam, ground, progress, t);
      ctx.save();
      ctx.translate(-cam, ground);
      const seen = (x: number) => x > cam - 150 && x < cam + w + 150;
      posts.forEach((x, i) => seen(x) && memoryPost(ctx, x, 0, t, i < opened));
      for (const g of gates) if (g.x > cam - 1000 && g.x < cam + w + 200) obstacle(ctx, g.spell, g.x, 0, t, g.at < 0 ? 0 : (t - g.at) / 1.3);
      // Something small and purple has been watching her
      for (const x of [1245, stretches * STRETCH - 330]) if (seen(x) && gates.every((g) => Math.abs(g.x - x) > 90)) peek(ctx, x, 0, t, Math.max(0, 1 - (x - her.x - 60) / 110));
      eased += (mood - eased) * 0.07;
      const friend = metGloom && mood === 3 && phaseRef.current !== "spell";
      if (!friend && seen(lair)) gloom(ctx, lair, 0, t, eased, 1.15);
      else if (friend) gloom(ctx, Math.min(her.x, end - 52) - 104, 0, t, 3, 0.62);
      for (const o of things) {
        if (!seen(o.x)) continue;
        const dip = Math.max(0, 1 - (t - o.at) * 4);
        if (o.kind === "hedgehog") hedgehog(ctx, o.x, 0, t);
        else if (o.kind === "mushroom") mushroom(ctx, o.x, 0, dip);
        else if (o.kind === "cloud") cloud(ctx, o.x, -CLOUD, t, dip);
        else if (o.at < 0) potion(ctx, o.x, -52 + Math.sin(t * 3) * 4, t);
      }
      ctx.font = `25px ${family}`;
      hidden.forEach((l, i) => {
        if (!l.taken && seen(l.x)) letterBubble(ctx, l.x, -l.y + Math.sin(t * 2.4 + i) * 5, WORD[i], t);
      });
      const beat = 0.5 + 0.5 * Math.sin(t * 15);
      for (const f of flights) {
        // Waiting for her, then waving goodbye
        const gone = Math.max(0, her.x - f.to);
        if (f === ride || !seen(f.from) && !seen(f.to)) continue;
        if (gone) moth(ctx, f.to + gone * 1.5, -160 - gone * 1.1, 52, 0.9, beat, true);
        else if (her.x < f.from) {
          glow(ctx, f.from, -48, 90, "#a9dcd6", 0.5);
          moth(ctx, f.from, -48 + Math.sin(t * 2) * 5, 52, 0.9, 0.6 + 0.4 * Math.sin(t * 4), true);
        }
      }
      for (const p of prizes) {
        if (p.taken || !seen(p.x)) continue;
        const y = -p.y + Math.sin(t * 3 + p.x) * 3;
        glow(ctx, p.x, y, 24, p.star ? AMBER : "#ff8fb1", 0.5);
        if (p.star) {
          ctx.fillStyle = "#ffe08a";
          glint(ctx, p.x, y, 15, t);
        } else heart(ctx, p.x, y, 9 + Math.sin(t * 5 + p.x) * 0.7, "#ff7ea5");
      }
      const together = met > 0;
      if (seen(end)) {
        party(ctx, end, 0, t);
        person(ctx, end, 0, { hair: "#1f1a20", dress: "#4aa39a" }, { t, walking: false, happy: true, facing: -1, short: true });
      }
      const walking = (phaseRef.current === "run" || phaseRef.current === "meet") && !together;
      const catUp = trail[0] ?? 0;
      if (t < rainbowUntil) rainbow(ctx, path, Math.min(0.85, (rainbowUntil - t) * 1.2));
      if (brewing("magnet")) {
        ctx.strokeStyle = "#a9e3ff";
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 2; i++) {
          const k = 1 - ((t * 0.9 + i / 2) % 1);
          ctx.globalAlpha = (1 - k) * Math.min(1, brewUntil - t);
          ctx.beginPath();
          ctx.arc(her.x, -her.up - 36, 34 + k * 110, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      if (ride) {
        glow(ctx, her.x - 6, -her.up, 110, "#a9dcd6", 0.45);
        moth(ctx, her.x - 6, -her.up + 2, 62, 0.9, beat, true);
      }
      if (brewing("moon")) {
        glow(ctx, her.x, -her.up - 36, 80, "#a9dcd6", 0.5);
        ctx.strokeStyle = "rgba(220,245,255,0.75)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(her.x, -her.up - 38, 52 + Math.sin(t * 4) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      const rider = lift();
      if (rider) {
        ctx.save();
        ctx.translate(her.x - 14, -her.up);
        ctx.scale(3.1, 3.1);
        kitten(ctx, 0, 0, t * 0.6, walking, her.up > 1, lookRef.current.fur);
        ctx.restore();
      } else if (ride) kitten(ctx, her.x - 34, -her.up + 6, t, false, true, lookRef.current.fur);
      else kitten(ctx, her.x - 46, -catUp, t, walking, catUp > 1, lookRef.current.fur);
      ctx.globalAlpha = t - bumped < 1.2 && Math.sin(t * 40) > 0 ? 0.45 : 1;
      const airborne = her.vy !== 0 || ride !== undefined;
      if (floating()) umbrella(ctx, her.x, -her.up - rider, t);
      person(ctx, her.x - (rider ? 14 : 0), -her.up - rider, lookRef.current, { t, walking: walking && !rider, airborne: airborne || rider > 0, happy: together, squash: airborne ? 0 : Math.max(0, 1 - (t - landed) * 6) });
      ctx.globalAlpha = 1;

      bits = bits.filter((b) => t - b.born < 0.8).slice(-120);
      for (const b of bits) {
        const age = t - b.born;
        ctx.globalAlpha = 1 - age / 0.8;
        ctx.fillStyle = b.color;
        glint(ctx, b.x + b.vx * age, -b.up - b.vy * age + 130 * age * age, b.size * 1.6, age * 4 + b.size);
      }
      ctx.globalAlpha = 1;
      // The star she won back stays with her
      if (friend) star(ctx, her.x + 27, -her.up - 92 + Math.sin(t * 2) * 4, 9, t);
      if (together) for (let i = 0; i < 7; i++) {
        const k = (t * 0.45 + i / 7) % 1;
        ctx.globalAlpha = 1 - k;
        heart(ctx, end - 26 + Math.sin(i * 4 + k * 5) * 34, -78 - k * 110, 6 + (i % 3) * 3, i % 2 ? "#ff8fb1" : "#ffd3e0");
      }
      ctx.globalAlpha = 1;

      ctx.font = `17px ${family}`;
      const age = t - says.born;
      if (walking && age < 2.1 && t - friendsAt > 3.2) bubble(ctx, Math.max(her.x - 36, cam + ctx.measureText(says.text).width / 2 + 20), rider ? -her.up - rider - 84 : -catUp - 36 - (Math.abs(catUp - her.up) < 40 ? 52 : 0), says.text, Math.min(1, age * 7, (2.1 - age) * 7));
      if (metGloom && mood < 3) bubble(ctx, lair - 4, -132, GLOOM_SAYS[mood], 1);
      if (t - friendsAt < 3.2) bubble(ctx, Math.max(her.x - 104, cam + ctx.measureText(GLOOM_SAYS[3]).width / 2 + 20), -84, GLOOM_SAYS[3], 1);
      if (phaseRef.current === "meet") bubble(ctx, end + 6, -82, together ? "There you are!" : "Over here!", 1);
      ctx.textAlign = "center";
      ctx.font = `24px ${family}`;
      pops = pops.filter((p) => t - p.born < 1);
      for (const p of pops) {
        ctx.globalAlpha = 1 - (t - p.born);
        ctx.fillStyle = "#fff0cf";
        ctx.fillText(p.text, p.x, -p.up - (t - p.born) * 40);
      }
      ctx.globalAlpha = 1;
      ctx.restore();
      // Too dark to go on, until the candles wake
      const dim = gates.find((g) => g.spell === "glow");
      if (dim) {
        const dark = Math.min(1, Math.max(0, (her.x - dim.x + 430) / 330)) * (dim.at < 0 ? 0.8 : 0.8 * Math.max(0, 1 - (t - dim.at) / 1.1));
        if (dark > 0.01) {
          const px = her.x - cam;
          const shadow = ctx.createRadialGradient(px, ground - her.up - 40, 26, px, ground - her.up - 40, 190);
          shadow.addColorStop(0, `rgba(8,8,28,${dark * 0.15})`);
          shadow.addColorStop(1, `rgba(8,8,28,${dark})`);
          ctx.fillStyle = shadow;
          ctx.fillRect(0, 0, w, h);
        }
      }
      if (!calm) weather(ctx, w, h, cam, progress, t);
      if (barRef.current) barRef.current.style.transform = `scaleX(${Math.min(1, progress)})`;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const real = (now - last) / 1000;
      last = now;
      // Slow devices take several small steps, so she always walks at the same pace.
      let left = Math.min(Math.max(real, 0), 0.1);
      while (left > 0.0001) {
        const dt = Math.min(left, 1 / 60);
        left -= dt;
        t += dt;
        if (phaseRef.current === "run" || phaseRef.current === "meet") step(dt);
      }
      draw();
      // Still behind after a second or so? Draw fewer pixels.
      slow = real > 0.024 && real < 0.2 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 45 && quality > 0.5) {
        quality -= 0.25;
        slow = 0;
        resize();
      }
    };
    resize();
    raf = requestAnimationFrame(frame);

    const isHop = (e: KeyboardEvent) => e.key === " " || e.key === "ArrowUp";
    const rest = () => {
      release();
      if (phaseRef.current === "run") setPhase("pause");
    };
    const hide = () => {
      if (document.hidden) rest();
    };
    const keyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") return rest();
      if (phaseRef.current !== "run" || !isHop(e)) return;
      if (e.target instanceof Element && e.target.closest("button, a, input")) return;
      e.preventDefault();
      if (!e.repeat) press();
    };
    const keyUp = (e: KeyboardEvent) => {
      if (isHop(e)) release();
    };
    const size = new ResizeObserver(resize);
    size.observe(canvas);
    canvas.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
    window.addEventListener("keydown", keyDown);
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("keyup", keyUp);
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      canvas.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", release);
      window.removeEventListener("keydown", keyDown);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("keyup", keyUp);
    };
  }, [stops, stretches, lair, end, setPhase]);

  const walkOn = useCallback(() => {
    setPhase("run");
    canvasRef.current?.focus({ preventScroll: true });
  }, [setPhase]);
  const begin = () => {
    // Fetched now, so each photo is ready when she reaches it.
    for (const m of stops) if (m.imageUrl) new Image().src = m.imageUrl;
    // Her hearts play a tune of their own.
    if (music.playing) music.toggle();
    chime(2);
    setPhase("letter");
  };
  const celebrate = () => confetti.current?.burst();

  return (
    <main data-no-wand className="relative h-dvh overflow-hidden bg-night text-ivory">
      <h1 className="sr-only">Walk to Me</h1>
      <canvas
        ref={canvasRef}
        tabIndex={0}
        aria-label="Walk to Me. Tap or press space to hop, twice for a higher hop, and hold to float."
        onContextMenu={(e) => e.preventDefault()}
        className="absolute inset-0 block size-full touch-none font-display outline-none select-none [-webkit-touch-callout:none]"
      />
      <Confetti ref={confetti} />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center gap-3 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-5">
        {phase === "run" ? (
          <button type="button" onClick={() => setPhase("pause")} aria-label="Pause" className="pointer-events-auto grid size-11 shrink-0 place-items-center rounded-full bg-[#161a3aa6] hover:bg-[#161a3a]">
            <Pause className="size-5" aria-hidden />
          </button>
        ) : (
          <Link href="/private" aria-label="Back to our universe" className="pointer-events-auto grid size-11 shrink-0 place-items-center rounded-full bg-[#161a3aa6] hover:bg-[#161a3a]">
            <ArrowLeft className="size-5" aria-hidden />
          </Link>
        )}
        <div role="img" aria-label={`${found} of ${stops.length} memories found`} className="relative mx-auto h-2.5 max-w-md flex-1 rounded-full bg-[#161a3aa6]">
          <span className="absolute inset-0 overflow-hidden rounded-full">
            <span ref={barRef} style={{ transform: "scaleX(0)" }} className="block h-full origin-left bg-gradient-to-r from-[#ffc46b] to-[#ff8fb1]" />
          </span>
          {stops.map((m, i) => (
            <span
              key={m.id}
              className={`absolute top-1/2 size-3 -translate-1/2 rounded-full border-2 sm:size-4 border-[#ffd98f] transition duration-500 ${i < found ? "scale-125 bg-[#ffc46b] shadow-[0_0_12px_#ffc46b]" : "bg-[#161a3a]"}`}
              style={{ left: `${(((i + 1) * STRETCH - 40) / end) * 100}%` }}
            />
          ))}
          <Heart className="absolute top-1/2 left-full size-6 -translate-1/2 fill-[#ff8fb1] text-[#ff8fb1]" aria-hidden />
        </div>
        <p className="ml-1 flex min-w-16 items-center justify-end gap-1.5 font-display text-xl tabular-nums sm:text-2xl">
          <span className="sr-only">Hearts gathered:</span>
          {hearts} <Heart className="size-5 fill-[#ff8fb1] text-[#ff8fb1]" aria-hidden />
        </p>
        <button type="button" onClick={toggleMuted} aria-pressed={muted} aria-label="Mute game sounds" className="pointer-events-auto grid size-11 shrink-0 place-items-center rounded-full bg-[#161a3aa6] hover:bg-[#161a3a]">
          {muted ? <VolumeX className="size-5" aria-hidden /> : <Volume2 className="size-5" aria-hidden />}
        </button>
      </div>

      {["run", "pause", "memory", "meet"].includes(phase) && (
        <p role="img" aria-label={`${letters.length} of ${WORD.length} hidden letters found`} className="pointer-events-none absolute inset-x-0 top-16 z-20 flex justify-center gap-1.5 font-display text-lg sm:top-20 sm:text-xl">
          {[...WORD].map((c, i) => (
            <motion.span
              key={c}
              animate={letters.includes(i) ? { scale: [1, 1.9, 1.1] } : { scale: 1 }}
              className={`grid size-8 place-items-center rounded-full border ${letters.includes(i) ? "border-[#ffd98f] bg-[#fff0cf] text-[#c13e66]" : "border-white/25 bg-[#161a3a80] text-white/35"}`}
            >
              {c}
            </motion.span>
          ))}
        </p>
      )}

      <AnimatePresence>
        {phase === "pause" && (
          <motion.div key="pause" role="dialog" aria-label="Paused" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-30 grid place-items-center bg-[#161a3ab3] p-4 text-center">
            <div>
              <p className="font-display text-4xl text-[#ffd98f]">A little rest</p>
              <p className="mt-2 font-serif text-lg italic">The kitten is happy to wait.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button type="button" autoFocus onClick={walkOn} className={buttonClass("gold", "rounded-full")}>
                  <Play className="size-4" aria-hidden /> Keep walking
                </button>
                <Link href="/private" className={buttonClass("ghost-dark", "rounded-full")}>Our universe</Link>
              </div>
            </div>
          </motion.div>
        )}
        {phase === "dress" && (
          <motion.div
            key="dress"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="absolute inset-x-4 top-18 z-10 mx-auto max-h-[calc(100dvh-5.5rem)] max-w-md overflow-y-auto rounded-3xl border border-[#ffd98f66] bg-[#161a3ad9] px-5 py-4 text-center sm:top-24"
          >
            <p aria-hidden className="font-display text-4xl text-[#ffd98f]">Walk to Me</p>
            <p className="mt-1 font-serif text-lg italic">A letter has arrived, with no name on it.</p>
            <Swatches label="Hair" options={HAIR} value={look.hair} onPick={(hair) => wear({ hair })} />
            <Swatches label="Dress" options={DRESS} value={look.dress} onPick={(dress) => wear({ dress })} />
            <Pieces label="Extra" items={EXTRAS} value={look.extra} has={(i) => owns(wardrobe, i)} onPick={(extra) => wear({ extra })} />
            <Pieces label="Kitten" items={FURS} value={look.fur} has={(i) => owns(wardrobe, i)} onPick={(fur) => wear({ fur })} />
            {wardrobe.total > 0 && <p className="mt-1 text-sm text-[#ffd98f]">{wardrobe.total} hearts gathered so far</p>}
            <p className="mt-2 text-sm text-ivory/80"><b>Tap</b> to hop · <b>twice</b> to hop higher · <b>hold</b> to float</p>
            <button type="button" onClick={begin} className={buttonClass("gold", "mt-4 rounded-full")}>
              Open the letter <ArrowRight className="size-4" aria-hidden />
            </button>
          </motion.div>
        )}
        {phase === "letter" && (
          <motion.div key="letter" role="dialog" aria-label="A letter with no name" initial={{ opacity: 0, scale: 0.4, rotate: -10, y: 120 }} animate={{ opacity: 1, scale: 1, rotate: -1, y: 0 }} exit={{ opacity: 0, scale: 0.7, y: -80 }} transition={{ type: "spring", stiffness: 130, damping: 16 }} className="sheet absolute inset-x-4 top-20 z-10 mx-auto max-h-[calc(100dvh-6rem)] max-w-md overflow-y-auto px-6 text-center sm:top-24">
            <p className="font-script text-3xl text-rose-deep">To the girl with the kitten,</p>
            <p className="mt-3 font-serif text-lg leading-relaxed">
              Tonight the last star went missing from the sky over Lanternmere. Something small and grumpy was seen running away with it.
            </p>
            <p className="mt-2 font-serif text-lg leading-relaxed">Follow the lamps. Draw the signs. Trust the kitten. And see if you can guess who I am.</p>
            <p className="mt-3 font-script text-4xl text-rose-deep">?</p>
            <button type="button" autoFocus onClick={walkOn} className={buttonClass("wine", "mt-3 rounded-full")}>
              Follow the lamps <ArrowRight className="size-4" aria-hidden />
            </button>
          </motion.div>
        )}
        {phase === "spell" && task && <SpellCast key={task.key} id={task.spell} hint={task.hint} clue={task.clue} onCast={() => engine.current?.cast()} onDone={() => engine.current?.next()} />}
        {phase === "guess" && <Guess key="guess" onRight={() => setPhase("cake")} />}
        {phase === "cake" && <Cake key="cake" hearts={hearts} word={letters.length === WORD.length} news={news} photos={stops.filter((m) => m.imageUrl)} onParty={celebrate} onAgain={onAgain} />}
      </AnimatePresence>
      {phase === "memory" && <MemoryStop key={found} memory={stops[found - 1]} label={`Memory ${found} of ${stops.length}`} onClose={walkOn} />}
    </main>
  );
}

function Swatches({ label, options, value, onPick }: { label: string; options: string[][]; value: string; onPick: (color: string) => void }) {
  return (
    <div role="group" aria-label={label} className="mt-1 flex items-center justify-center gap-1">
      <span className="w-12 text-left text-sm font-bold text-gold">{label}</span>
      {options.map(([name, color]) => (
        <button key={name} type="button" onClick={() => onPick(color)} aria-label={name} aria-pressed={value === color} className="grid size-11 place-items-center">
          <span className={`size-7 rounded-full border-2 transition ${value === color ? "scale-125 border-ivory" : "border-white/30"}`} style={{ background: color }} />
        </button>
      ))}
    </div>
  );
}

type Piece<T> = { id: T; name: string; need: number | "love" };
/** Things she earns. A locked one says what it takes. */
function Pieces<T extends string>({ label, items, value, has, onPick }: { label: string; items: Piece<T>[]; value: T; has: (item: Piece<T>) => boolean; onPick: (id: T) => void }) {
  return (
    <div role="group" aria-label={label} className="mt-2 flex items-start gap-1">
      <span className="w-12 shrink-0 pt-2 text-left text-sm font-bold text-gold">{label}</span>
      <div className="flex flex-wrap gap-1">
        {items.map((item) =>
          has(item) ? (
            <button key={item.id} type="button" onClick={() => onPick(item.id)} aria-pressed={value === item.id} className={`min-h-10 rounded-full border px-3 text-sm transition ${value === item.id ? "border-ivory bg-white/20 font-bold" : "border-white/30 hover:bg-white/10"}`}>
              {item.name}
            </button>
          ) : (
            <span key={item.id} className="inline-flex min-h-10 items-center gap-1 rounded-full border border-dashed border-white/20 px-2 text-sm text-ivory/60">
              <Lock className="size-3" aria-hidden />
              <span className="sr-only">{item.name}, locked. Needs </span>
              {item.need === "love" ? "LOVE" : item.need}
              {item.need !== "love" && <Heart className="size-3 fill-current" aria-label="hearts" />}
            </span>
          ),
        )}
      </div>
    </div>
  );
}

/** One real memory, opened from its lantern. */
function MemoryStop({ memory, label, onClose }: { memory: Memory; label: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    // A hop in progress must not close the memory she has just reached.
    const timer = window.setTimeout(() => setReady(true), 900);
    return () => {
      window.clearTimeout(timer);
      dialog?.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={`${label}: ${memory.title}`}
      onCancel={(e) => {
        e.preventDefault();
        if (ready) onClose();
      }}
      className="m-auto max-h-[94dvh] w-[min(26rem,92vw)] overflow-x-hidden overflow-y-auto bg-transparent px-3 py-4 text-center text-ivory backdrop:bg-[#0b1026cc]"
    >
      <motion.div initial={{ opacity: 0, scale: 0.3, rotate: -14, y: 80 }} animate={{ opacity: 1, scale: 1, rotate: -1.5, y: 0 }} transition={{ type: "spring", stiffness: 140, damping: 15 }}>
        <p className="mb-3 font-display text-xl text-gold-light">{label}</p>
        <div className="mx-auto max-w-[min(17rem,42dvh)]"><Polaroid memory={memory} /></div>
      </motion.div>
      {memory.description && <p className="mt-4 font-serif text-lg whitespace-pre-line italic">{memory.description}</p>}
      <button type="button" disabled={!ready} onClick={onClose} className={buttonClass("gold", "mt-5")}>
        Keep walking <ArrowRight className="size-4" aria-hidden />
      </button>
    </dialog>
  );
}

const SUSPECTS = [
  { name: "The kitten", reply: "The kitten looks proud, but it cannot spell." },
  { name: "The moon moth", reply: "The moth only writes in starlight. Not this one." },
  { name: "The Gloom", reply: "The Gloom blushes. It has never written to anyone." },
  { name: "The one waiting here", reply: null },
];

/** The mystery's last question. A wrong guess only gets a smile. */
function Guess({ onRight }: { onRight: () => void }) {
  const [wrong, setWrong] = useState<string[]>([]);
  const reply = SUSPECTS.find((s) => s.name === wrong.at(-1))?.reply;
  return (
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 1.1 }} className="absolute inset-x-4 top-24 z-10 mx-auto max-w-md rounded-3xl border border-[#ffd98f66] bg-[#161a3ae6] p-5 text-center">
      <p className="font-display text-3xl text-[#ffd98f]">Who wrote the letter?</p>
      <p role="status" className="mt-1 min-h-14 font-serif text-lg italic">{reply ?? "You have the star and every clue. Take a guess."}</p>
      <div className="mt-2 grid gap-2">
        {SUSPECTS.map((s) => (
          <button
            key={s.name}
            type="button"
            disabled={wrong.includes(s.name)}
            onClick={() => {
              if (!s.reply) {
                chime(6);
                return onRight();
              }
              chime(1);
              setWrong([...wrong, s.name]);
            }}
            className="min-h-12 rounded-full border border-white/30 px-5 font-bold transition hover:border-[#ffd98f] hover:bg-white/10 disabled:opacity-35"
          >
            {s.name}
          </button>
        ))}
      </div>
    </motion.div>
  );
}

const CANDLES = ["#ff8fb1", "#ffc46b", "#b48bea", "#8fd8cf", "#ff8fb1"];

/** The end of the path: blow out the candles, one tap each. */
function Cake({ hearts, word, news, photos, onParty, onAgain }: { hearts: number; word: boolean; news: string[]; photos: Memory[]; onParty: () => void; onAgain: () => void }) {
  const [out, setOut] = useState<number[]>([]);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);
  const wished = out.length === CANDLES.length;

  const blow = (i: number) => {
    if (out.includes(i)) return;
    const now = [...out, i];
    setOut(now);
    chime(now.length);
    if (now.length < CANDLES.length) return;
    onParty();
    let beat = 1;
    SONG.forEach((note, n) => {
      timers.current.push(window.setTimeout(() => bell(note), beat * 430));
      beat += SONG_BEATS[n];
    });
    timers.current.push(window.setTimeout(onParty, 5200));
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-10 overflow-y-auto bg-[#1d1540e0] text-center">
      <div className="flex min-h-full flex-col items-center justify-center px-4 pt-20 pb-6">
      <p role="status" className="font-display text-3xl text-gold-light sm:text-5xl">{wished ? "Happy Birthday, My Love!" : "It was me!"}</p>
      <p className="mt-3 max-w-md font-serif text-lg italic sm:text-xl">
        {wished ? "Every step of this path was one of our days. I would walk every one of them again, just to end up here with you." : "I wrote the letter, and I saved the last star for you. Close your eyes, make a wish, then tap each candle."}
      </p>
      <motion.div initial={{ y: 120, scale: 0.6 }} animate={{ y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 120, damping: 13 }} className="mt-3 w-72 max-w-full">
        <div className="flex justify-center">
          {CANDLES.map((color, i) => (
            <button key={i} type="button" onClick={() => blow(i)} disabled={out.includes(i)} aria-label={`Candle ${i + 1}${out.includes(i) ? ", blown out" : ""}`} className="flex h-20 w-11 flex-col items-center justify-end">
              {out.includes(i) ? (
                <motion.span aria-hidden initial={{ opacity: 0.8, y: 0 }} animate={{ opacity: 0, y: -34, scale: 2.4 }} transition={{ duration: 1.4 }} className="size-3 rounded-full bg-white/50" />
              ) : (
                <motion.span aria-hidden animate={{ scaleY: [1, 1.2, 0.95, 1], rotate: [-3, 3, -2, -3] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.13 }} className="h-7 w-4 origin-bottom rounded-[50%_50%_45%_45%/70%_70%_30%_30%] bg-gradient-to-t from-[#ff9a3c] to-[#fff6cf] shadow-[0_0_24px_6px_#ffc46b99]" />
              )}
              <span aria-hidden className="h-9 w-2.5 rounded-t" style={{ background: `repeating-linear-gradient(45deg, ${color} 0 5px, #fff 5px 9px)` }} />
            </button>
          ))}
        </div>
        <svg aria-hidden viewBox="0 0 280 120" className="w-full">
          <rect x="26" y="8" width="228" height="92" rx="16" fill="#ffb3ca" />
          <path d="M26 26q0-22 22-22h184q22 0 22 22v12c0 18-24 18-26 2-3 24-31 24-33 0-3 14-28 16-31 0-3 28-34 28-37 0-3 14-28 14-31 0-3 22-31 22-34 0-3 16-36 16-36-2Z" fill="#fffaf0" />
          {[60, 100, 140, 180, 220].map((x) => <path key={x} transform={`translate(${x} 80)`} d="M0 7C-12-1-6-9 0-3 6-9 12-1 0 7Z" fill="#e2546d" />)}
          <ellipse cx="140" cy="105" rx="134" ry="11" fill="#f1e2c6" />
        </svg>
      </motion.div>
      {wished && photos.length > 0 && (
        <ul aria-label="The memories you found" className="mt-4 flex max-w-xl flex-wrap justify-center gap-2">
          {photos.map((m, i) => (
            <motion.li
              key={m.id}
              initial={{ opacity: 0, y: 60, rotate: 0 }}
              animate={{ opacity: 1, y: 0, rotate: i % 2 ? 5 : -5 }}
              transition={{ delay: 0.6 + i * 0.25, type: "spring", stiffness: 160, damping: 14 }}
              className="w-14 bg-[#fffaf0] p-1 pb-3 shadow-lg sm:w-20"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated media */}
              <img src={m.imageUrl!} alt={m.title} className="aspect-square w-full object-cover" />
            </motion.li>
          ))}
        </ul>
      )}
      {wished && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }} className="mt-4">
          <p className="font-serif text-lg text-[#ffd98f] italic">You gathered {hearts} {hearts === 1 ? "heart" : "hearts"} along the way{word ? ", and every letter of LOVE" : ""}.</p>
          {news.length > 0 && <p className="mt-2 font-bold text-ivory">Unlocked: {news.join(", ")}</p>}
          <div className="mt-3 flex flex-wrap justify-center gap-3">
            <Link href="/private" className={buttonClass("gold", "rounded-full")}>
              <Heart className="size-4 fill-current" aria-hidden /> Our universe
            </Link>
            <button type="button" onClick={onAgain} className={buttonClass("ghost-dark", "rounded-full")}>
              <RotateCcw className="size-4" aria-hidden /> Walk again
            </button>
          </div>
        </motion.div>
      )}
      </div>
    </motion.div>
  );
}

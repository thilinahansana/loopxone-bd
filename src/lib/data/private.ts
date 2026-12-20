import "server-only";
import { assertSession } from "@/lib/auth/guards";
import { requireStore, type Store } from "@/lib/store";
import { privateMediaUrl } from "@/lib/storage/media-types";
import { isPlaceholderText, readSetting } from "@/lib/data/settings";
import type { ReasonCategory } from "@/lib/store/types";

/**
 * Private content for My Love's world. Every function verifies the private
 * session itself, so a page that forgets its guard still leaks nothing.
 * Only the fields each page needs are returned.
 */

async function privateStore(): Promise<Store> {
  await assertSession("private");
  return requireStore("service");
}

// ───────────── Letter ─────────────
export type LetterSection = { id: string; heading: string | null; body: string; placeholder: boolean };

export async function getLetter(): Promise<{ sections: LetterSection[]; closing: string }> {
  const store = await privateStore();
  const [rows, closing] = await Promise.all([
    store.select("private_letter", { order: [{ column: "sort_order" }] }),
    readSetting(store, "letter_closing"),
  ]);
  return {
    sections: rows.map((r) => ({ id: r.id, heading: r.heading, body: r.body, placeholder: r.is_placeholder || isPlaceholderText(r.body) })),
    closing: closing.text || "Forever grateful that I have you.",
  };
}

// ───────────── Memories ─────────────
export type Memory = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  date: string | null;
  milestone: boolean;
  placeholder: boolean;
};

export async function getMemories(): Promise<Memory[]> {
  const store = await privateStore();
  const rows = await store.select("private_memories", {
    order: [{ column: "memory_date" }, { column: "sort_order" }, { column: "created_at" }],
  });
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    imageUrl: privateMediaUrl(r.image_path),
    date: r.memory_date,
    milestone: r.is_milestone,
    placeholder: r.is_placeholder || isPlaceholderText(r.title),
  }));
}

// ───────────── Music ─────────────
export type Track = {
  id: string;
  title: string;
  artist: string | null;
  audioUrl: string | null;
  artworkUrl: string | null;
  message: string | null;
  placeholder: boolean;
};

export async function getPlaylist(): Promise<Track[]> {
  const store = await privateStore();
  const rows = await store.select("music_tracks", { order: [{ column: "sort_order" }, { column: "created_at" }] });
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    artist: r.artist,
    audioUrl: privateMediaUrl(r.audio_path),
    artworkUrl: privateMediaUrl(r.artwork_path),
    message: r.personal_message,
    placeholder: r.is_placeholder || !r.audio_path,
  }));
}

// ───────────── Reasons ─────────────
export type Reason = { number: number; category: ReasonCategory; text: string; favorite: boolean; placeholder: boolean };

export async function getReasons(): Promise<Reason[]> {
  const store = await privateStore();
  const rows = await store.select("love_reasons", { order: [{ column: "number" }] });
  return rows.map((r) => ({
    number: r.number,
    category: r.category,
    text: r.reason,
    favorite: r.is_favorite,
    placeholder: r.is_placeholder || isPlaceholderText(r.reason),
  }));
}

// ───────────── Treasure hunt ─────────────
export type TreasureProgress = { completed: number[] };

export async function readTreasureProgress(store: Store): Promise<TreasureProgress> {
  const [row] = await store.select("private_progress", { eq: { key: "treasure" }, limit: 1 });
  const value = row?.value as Partial<TreasureProgress> | undefined;
  const completed = Array.isArray(value?.completed) ? value.completed.filter((n): n is number => Number.isInteger(n)) : [];
  return { completed: [...new Set(completed)].sort((a, b) => a - b) };
}

export type TreasureReward = { stage: number; title: string; message: string | null; memory: Memory | null };
export type TreasureState = {
  totalStages: number;
  completedCount: number;
  finished: boolean;
  /** Only the CURRENT stage is sent to the browser: future clues and every answer stay on the server. */
  current: { stage: number; title: string; clue: string; hint: string | null; answerConfigured: boolean; placeholder: boolean } | null;
  rewards: TreasureReward[];
};

export async function getTreasureState(): Promise<TreasureState> {
  const store = await privateStore();
  const [stages, progress, memories] = await Promise.all([
    store.select("treasure_stages", { order: [{ column: "stage_number" }] }),
    readTreasureProgress(store),
    store.select("private_memories"),
  ]);
  const done = new Set(progress.completed);
  const current = stages.find((s) => !done.has(s.stage_number)) ?? null;

  const rewards: TreasureReward[] = stages
    .filter((s) => done.has(s.stage_number))
    .map((s) => {
      const m = memories.find((mem) => mem.id === s.reward_memory_id);
      return {
        stage: s.stage_number,
        title: s.title,
        message: s.reward_message,
        memory: m
          ? {
              id: m.id,
              title: m.title,
              description: m.description,
              imageUrl: privateMediaUrl(m.image_path),
              date: m.memory_date,
              milestone: m.is_milestone,
              placeholder: m.is_placeholder,
            }
          : null,
      };
    });

  return {
    totalStages: stages.length,
    completedCount: stages.filter((s) => done.has(s.stage_number)).length,
    finished: stages.length > 0 && !current,
    current: current
      ? {
          stage: current.stage_number,
          title: current.title,
          clue: current.clue,
          hint: current.hint,
          answerConfigured: Boolean(current.answer_hash),
          placeholder: current.is_placeholder || isPlaceholderText(current.clue),
        }
      : null,
    rewards,
  };
}

// ───────────── Gifts ─────────────
export type Gift = {
  number: number;
  title: string;
  teaser: string | null;
  locked: boolean;
  /** Omitted entirely while the gift is locked. */
  message: string | null;
  imageUrl: string | null;
  placeholder: boolean;
};

export async function getGifts(): Promise<Gift[]> {
  const store = await privateStore();
  const [gifts, stages, progress] = await Promise.all([
    store.select("mystery_gifts", { order: [{ column: "gift_number" }] }),
    store.select("treasure_stages", { columns: "stage_number" }),
    readTreasureProgress(store),
  ]);
  const huntComplete = stages.length > 0 && stages.every((s) => progress.completed.includes(s.stage_number));
  return gifts.map((g) => {
    const locked = g.unlock_requirement === "treasure_complete" && !huntComplete;
    return {
      number: g.gift_number,
      title: g.title,
      teaser: g.teaser,
      locked,
      message: locked ? null : g.message,
      imageUrl: locked ? null : privateMediaUrl(g.image_path),
      placeholder: g.is_placeholder || isPlaceholderText(g.message),
    };
  });
}

// ───────────── Finale ─────────────
export type Finale = {
  finalMessage: string;
  photoUrl: string | null;
  photoCaption: string | null;
  videoUrl: string | null;
  surprise: { title: string; message: string; revealDate: string | null };
  placeholder: { message: boolean; surprise: boolean };
};

export async function getFinale(): Promise<Finale> {
  const store = await privateStore();
  const [message, media, surprise] = await Promise.all([
    readSetting(store, "final_birthday_message"),
    readSetting(store, "finale_media"),
    readSetting(store, "final_surprise"),
  ]);
  return {
    finalMessage: message.text,
    photoUrl: privateMediaUrl(media.photo_path),
    photoCaption: media.photo_caption,
    videoUrl: privateMediaUrl(media.video_path),
    surprise: { title: surprise.title, message: surprise.message, revealDate: surprise.reveal_date },
    placeholder: { message: isPlaceholderText(message.text), surprise: isPlaceholderText(surprise.message) },
  };
}

import { useSyncExternalStore } from "react";

/** Her outfit and everything she has earned. Kept in this browser only. */
export type Extra = "bow" | "flowers" | "crown" | "wings";
export type Fur = "cream" | "grey" | "night";
export type Look = { hair: string; dress: string; extra: Extra; fur: Fur };
type Wardrobe = { total: number; love: boolean; look: Look };
/** `need` is a lifetime number of hearts; "love" means finding all four letters in one walk. */
type Item<T> = { id: T; name: string; need: number | "love" };

export const HAIR = [["Black", "#231a22"], ["Dark brown", "#4a2d25"], ["Chestnut", "#8a4f32"], ["Honey", "#d79c55"]];
export const DRESS = [["Pink", "#ff9dbb"], ["Lilac", "#b79bf0"], ["Sunny", "#ffc75f"], ["Mint", "#7fd3bf"], ["Red", "#e2546d"]];
export const EXTRAS: Item<Extra>[] = [
  { id: "bow", name: "Bow", need: 0 },
  { id: "flowers", name: "Flower crown", need: 60 },
  { id: "crown", name: "Star crown", need: 250 },
  { id: "wings", name: "Fairy wings", need: "love" },
];
export const FURS: Item<Fur>[] = [
  { id: "cream", name: "Cream", need: 0 },
  { id: "grey", name: "Grey", need: 140 },
  { id: "night", name: "Midnight", need: 400 },
];

const KEY = "walk-wardrobe";
const FRESH: Wardrobe = { total: 0, love: false, look: { hair: HAIR[0][1], dress: DRESS[0][1], extra: "bow", fur: "cream" } };
const listeners = new Set<() => void>();
let current: Wardrobe | null = null;

export const owns = (w: Pick<Wardrobe, "total" | "love">, item: Item<unknown>) => (item.need === "love" ? w.love : w.total >= item.need);

function read(): Wardrobe {
  if (current) return current;
  current = FRESH;
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as Partial<Wardrobe> | null;
    if (saved) {
      const total = Number.isFinite(saved.total) ? Math.max(0, Number(saved.total)) : 0;
      const got = { total, love: saved.love === true };
      const look: Partial<Look> = saved.look ?? {};
      const color = (list: string[][], v?: string) => (list.some(([, c]) => c === v) ? v! : list[0][1]);
      const item = <T,>(list: Item<T>[], v?: T) => list.find((i) => i.id === v && owns(got, i))?.id ?? list[0].id;
      current = { ...got, look: { hair: color(HAIR, look.hair), dress: color(DRESS, look.dress), extra: item(EXTRAS, look.extra), fur: item(FURS, look.fur) } };
    }
  } catch {
    /* storage blocked or damaged: she starts with the first outfit */
  }
  return current;
}

function write(next: Wardrobe) {
  current = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* remembered until the page closes */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useWardrobe = () => useSyncExternalStore(subscribe, read, () => FRESH);
export const wear = (part: Partial<Look>) => write({ ...read(), look: { ...read().look, ...part } });

/** Adds a finished walk and returns the names of anything new. */
export function finishWalk(hearts: number, love: boolean): string[] {
  const before = read();
  const after = { ...before, total: before.total + hearts, love: before.love || love };
  write(after);
  const fresh = (i: Item<unknown>) => !owns(before, i) && owns(after, i);
  return [...EXTRAS.filter(fresh).map((i) => i.name), ...FURS.filter(fresh).map((i) => `${i.name} kitten`)];
}

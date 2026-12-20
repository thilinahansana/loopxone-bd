import "server-only";
import type { Store } from "@/lib/store";

/** Typed keys stored in `site_settings`. Only `public_dedication` is public. */
export type SettingsMap = {
  public_dedication: { title: string; paragraphs: string[]; signature: string };
  final_birthday_message: { text: string };
  finale_media: { photo_path: string | null; video_path: string | null; photo_caption: string | null };
  final_surprise: { title: string; message: string; reveal_date: string | null };
  letter_closing: { text: string };
};

export const PUBLIC_SETTING_KEYS: (keyof SettingsMap)[] = ["public_dedication"];

export const SETTING_DEFAULTS: { [K in keyof SettingsMap]: SettingsMap[K] } = {
  public_dedication: { title: "", paragraphs: [], signature: "" },
  final_birthday_message: { text: "[Placeholder] Your final birthday letter for the finale. Edit it in the admin dashboard." },
  finale_media: { photo_path: null, video_path: null, photo_caption: null },
  final_surprise: {
    title: "[Placeholder] The real-world surprise",
    message: "[Placeholder] Describe the surprise or the special date you have planned.",
    reveal_date: null,
  },
  letter_closing: { text: "Forever grateful that I have you." },
};

export async function readSetting<K extends keyof SettingsMap>(store: Store, key: K): Promise<SettingsMap[K]> {
  const [row] = await store.select("site_settings", { eq: { key }, limit: 1 });
  const value = row?.value;
  if (value && typeof value === "object") return { ...SETTING_DEFAULTS[key], ...(value as object) } as SettingsMap[K];
  return SETTING_DEFAULTS[key];
}

export async function writeSetting<K extends keyof SettingsMap>(store: Store, key: K, value: SettingsMap[K]) {
  await store.upsert("site_settings", { key, value, is_public: PUBLIC_SETTING_KEYS.includes(key) }, "key");
}

export function isPlaceholderText(text: string | null | undefined): boolean {
  return Boolean(text?.trimStart().startsWith("[Placeholder]"));
}

/**
 * Row types for every table, using the database's snake_case column names.
 * Both store implementations (Supabase and the local file store) speak these.
 */

export type WishStatus = "pending" | "approved" | "rejected";

export type WishRow = {
  id: string;
  name: string;
  relationship: string | null;
  message: string;
  /** "preset:<id>" for a chosen avatar, "upload:<path>" for an uploaded photo. */
  avatar_url: string | null;
  location: string | null;
  status: WishStatus;
  is_featured: boolean;
  hearts: number;
  created_at: string;
  updated_at: string;
};

export type GalleryRow = {
  id: string;
  image_path: string;
  alt_text: string;
  caption: string | null;
  width: number | null;
  height: number | null;
  is_public: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type SettingRow = {
  key: string;
  value: unknown;
  is_public: boolean;
  updated_at: string;
};

export type MemoryRow = {
  id: string;
  title: string;
  description: string | null;
  image_path: string | null;
  memory_date: string | null;
  is_milestone: boolean;
  is_placeholder: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type LetterRow = {
  id: string;
  section_key: string;
  heading: string | null;
  body: string;
  sort_order: number;
  is_placeholder: boolean;
  updated_at: string;
};

export const REASON_CATEGORIES = [
  "her_smile",
  "her_personality",
  "her_kindness",
  "our_memories",
  "her_little_habits",
  "things_i_admire",
  "our_future",
  "cannot_explain",
] as const;
export type ReasonCategory = (typeof REASON_CATEGORIES)[number];

export const REASON_CATEGORY_LABELS: Record<ReasonCategory, string> = {
  her_smile: "Her smile",
  her_personality: "Her personality",
  her_kindness: "Her kindness",
  our_memories: "Our memories",
  her_little_habits: "Her little habits",
  things_i_admire: "Things I admire",
  our_future: "Our future",
  cannot_explain: "Reasons I cannot explain",
};

export type ReasonRow = {
  id: string;
  number: number;
  category: ReasonCategory;
  reason: string;
  is_placeholder: boolean;
  is_favorite: boolean;
  updated_at: string;
};

export type TrackRow = {
  id: string;
  title: string;
  artist: string | null;
  audio_path: string | null;
  artwork_path: string | null;
  personal_message: string | null;
  duration_seconds: number | null;
  is_placeholder: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type TreasureStageRow = {
  id: string;
  stage_number: number;
  title: string;
  clue: string;
  hint: string | null;
  answer_hash: string | null;
  reward_message: string | null;
  reward_memory_id: string | null;
  is_placeholder: boolean;
  updated_at: string;
};

export type GiftRow = {
  id: string;
  gift_number: number;
  title: string;
  teaser: string | null;
  message: string;
  image_path: string | null;
  unlock_requirement: "none" | "treasure_complete";
  is_placeholder: boolean;
  updated_at: string;
};

export type ProgressRow = {
  key: string;
  value: unknown;
  updated_at: string;
};

export type AuditLogRow = {
  id: string;
  admin_user_id: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  details: Record<string, unknown>;
  user_agent: string | null;
  created_at: string;
};

export type Tables = {
  public_wishes: WishRow;
  public_gallery: GalleryRow;
  site_settings: SettingRow;
  private_memories: MemoryRow;
  private_letter: LetterRow;
  love_reasons: ReasonRow;
  music_tracks: TrackRow;
  treasure_stages: TreasureStageRow;
  mystery_gifts: GiftRow;
  private_progress: ProgressRow;
  admin_audit_logs: AuditLogRow;
};

export type TableName = keyof Tables;

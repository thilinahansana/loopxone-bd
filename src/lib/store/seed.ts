import { REASON_CATEGORIES, type Tables } from "@/lib/store/types";

/**
 * Placeholder content for the local file store. Mirrors supabase/seed.sql.
 * Every row is clearly marked as a placeholder; nothing here pretends to be
 * a real memory. Public wishes are never seeded.
 */
export function placeholderSeed(): { [K in keyof Tables]?: Partial<Tables[K]>[] } {
  return {
    private_letter: [
      { section_key: "opening", heading: "My Love,", body: "[Placeholder] Your opening birthday words go here.", sort_order: 1, is_placeholder: true },
      { section_key: "meaning", heading: "What you mean to me", body: "[Placeholder] Write how much she means to you.", sort_order: 2, is_placeholder: true },
      { section_key: "special", heading: "Why you are so special", body: "[Placeholder] Write why she is special.", sort_order: 3, is_placeholder: true },
      { section_key: "memories", heading: "The memories we share", body: "[Placeholder] Write about memories you share. Only real ones.", sort_order: 4, is_placeholder: true },
      { section_key: "promises", heading: "My promises for our future", body: "[Placeholder] Write your promises for the future.", sort_order: 5, is_placeholder: true },
    ],
    love_reasons: Array.from({ length: 365 }, (_, i) => ({
      number: i + 1,
      category: REASON_CATEGORIES[i % REASON_CATEGORIES.length],
      reason: `[Placeholder] Reason #${i + 1}, waiting for your words.`,
      is_placeholder: true,
      is_favorite: false,
    })),
    private_memories: [
      { title: "[Placeholder] The day we met", description: "[Placeholder] Describe this memory.", is_milestone: true, is_placeholder: true, sort_order: 1 },
      { title: "[Placeholder] Our first adventure", description: "[Placeholder] Describe this memory.", is_milestone: false, is_placeholder: true, sort_order: 2 },
      { title: "[Placeholder] A moment I treasure", description: "[Placeholder] Describe this memory.", is_milestone: true, is_placeholder: true, sort_order: 3 },
    ],
    music_tracks: [
      { title: "[Placeholder] Our first song", artist: "Add the artist", personal_message: "[Placeholder] Why this song matters to us.", is_placeholder: true, sort_order: 1 },
      { title: "[Placeholder] The song that sounds like you", artist: "Add the artist", personal_message: "[Placeholder] A message for this song.", is_placeholder: true, sort_order: 2 },
    ],
    treasure_stages: [
      { stage_number: 1, title: "A special date", clue: "[Placeholder] A clue about a special date.", hint: "[Placeholder] Hint", reward_message: "[Placeholder] Reward message", is_placeholder: true },
      { stage_number: 2, title: "A favourite memory", clue: "[Placeholder] A clue about a favourite memory.", hint: "[Placeholder] Hint", reward_message: "[Placeholder] Reward message", is_placeholder: true },
      { stage_number: 3, title: "Something meaningful", clue: "[Placeholder] A clue about something meaningful between us.", hint: "[Placeholder] Hint", reward_message: "[Placeholder] Reward message", is_placeholder: true },
      { stage_number: 4, title: "The final clue", clue: "[Placeholder] The final clue that unlocks the mystery gifts.", hint: "[Placeholder] Hint", reward_message: "[Placeholder] Reward message", is_placeholder: true },
    ],
    mystery_gifts: [
      { gift_number: 1, title: "A Special Memory", teaser: "Open me first", message: "[Placeholder] A special memory.", unlock_requirement: "none", is_placeholder: true },
      { gift_number: 2, title: "A Love Message", teaser: "Words from my heart", message: "[Placeholder] A personal love message.", unlock_requirement: "none", is_placeholder: true },
      { gift_number: 3, title: "A Promise", teaser: "For our future", message: "[Placeholder] A future promise.", unlock_requirement: "treasure_complete", is_placeholder: true },
      { gift_number: 4, title: "The Biggest Surprise", teaser: "Save me for last", message: "[Placeholder] The biggest real-world surprise.", unlock_requirement: "treasure_complete", is_placeholder: true },
    ],
  };
}

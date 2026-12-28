/**
 * Default public content. Everything here can be replaced from the admin
 * dashboard (stored in the `site_settings` table); these values are only
 * used until an edited version exists.
 *
 * Nothing in this file is private.
 */

export const defaultDedication = {
  title: "For My Love, on her birthday",
  paragraphs: [
    "Some people make every room a little warmer just by walking into it. My Love is one of them.",
    "This page is a small celebration of her: of the kindness she gives so freely, the laughter she brings, and the way she makes the people around her feel seen.",
    "If you are here, it is because she has made your life brighter in some way. Leave her a wish, share a smile, and help make her day as beautiful as she is.",
  ],
  signature: "With love, from everyone who celebrates you",
};

export const finalCelebrationMessage =
  "Today is your day, My Love. May this new chapter of your life be filled with love, laughter, happiness, and beautiful memories.";

/**
 * Shown ONLY in the empty state of the wish wall, always labelled
 * "Example", never mixed with real wishes.
 */
export const exampleWishes = [
  "Happy Birthday, My Love! Wishing you a beautiful year filled with happiness.",
  "May all your dreams come true. Have an amazing birthday!",
  "Keep smiling and shining. Happy Birthday!",
];

export const avatarPresets = [
  { id: "rose", label: "Rose", glyph: "@}-" },
  { id: "balloon", label: "Balloon", glyph: "()~" },
  { id: "cake", label: "Cake", glyph: "ii=" },
  { id: "star", label: "Star", glyph: "*" },
  { id: "heart", label: "Heart", glyph: "<3" },
  { id: "gift", label: "Gift", glyph: "[+]" },
] as const;

export type AvatarPresetId = (typeof avatarPresets)[number]["id"];

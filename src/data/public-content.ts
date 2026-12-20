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
  { id: "rose", label: "Rose", emoji: "🌹", bg: "from-[#f3d3d1] to-[#e2a9a8]" },
  { id: "balloon", label: "Balloon", emoji: "🎈", bg: "from-[#fae9e6] to-[#f3c4c4]" },
  { id: "cake", label: "Cake", emoji: "🎂", bg: "from-[#fbf6ef] to-[#efe0c8]" },
  { id: "star", label: "Star", emoji: "✨", bg: "from-[#f4e2bf] to-[#c6a16b]" },
  { id: "heart", label: "Heart", emoji: "💖", bg: "from-[#f7d6d3] to-[#d48b94]" },
  { id: "gift", label: "Gift", emoji: "🎁", bg: "from-[#efe0c8] to-[#e3c99a]" },
] as const;

export type AvatarPresetId = (typeof avatarPresets)[number]["id"];

import type { Metadata } from "next";
import { MusicPlayer } from "@/components/private/music/MusicPlayer";

export const metadata: Metadata = { title: "Our Music" };

/** The playlist is loaded by the persistent player (authenticated server action). */
export default function MusicPage() {
  return <MusicPlayer />;
}

import type { Metadata } from "next";
import { ClickBlooms } from "@/components/ascii/ClickBlooms";
import { MusicProvider } from "@/components/private/music/MusicProvider";
import { MiniPlayer } from "@/components/private/music/MiniPlayer";

export const metadata: Metadata = {
  title: "For My Love",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

// Never statically cache anything under /private: every request is checked.
export const dynamic = "force-dynamic";

/**
 * Wraps the whole private world (entrance, hub and chapters) so music keeps
 * playing between pages. The provider holds no private data until she is
 * signed in: the playlist is fetched through an authenticated server action.
 */
export default function PrivateLayout({ children }: { children: React.ReactNode }) {
  return (
    <MusicProvider>
      {children}
      <MiniPlayer />
      <ClickBlooms />
    </MusicProvider>
  );
}

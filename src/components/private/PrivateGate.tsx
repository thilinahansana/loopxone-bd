"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { PrivateEntrance } from "@/components/private/PrivateEntrance";
import { useMusic } from "@/components/private/music/MusicProvider";

/**
 * Chooses between the sealed entrance and the private hub.
 *
 * `children` (the hub) is only rendered by the server when a valid private
 * session cookie exists, so no private markup is ever sent to a visitor
 * without one. This component only controls *when* the hub appears, so the
 * envelope animation can finish and she can press "Enter" herself.
 */
export function PrivateGate({ authed, children }: { authed: boolean; children?: React.ReactNode }) {
  const router = useRouter();
  const music = useMusic();
  const [entered, setEntered] = useState(authed);
  const showHub = entered && authed && Boolean(children);

  return (
    <AnimatePresence mode="wait">
      {showHub ? (
        <motion.div
          key="hub"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.4, ease: "easeOut" }}
          className="w-full"
        >
          {children}
        </motion.div>
      ) : (
        <motion.div
          key="entrance"
          exit={{ opacity: 0, scale: 1.04, filter: "blur(10px)" }}
          transition={{ duration: 0.9 }}
          className="flex w-full justify-center"
        >
          <PrivateEntrance
            onUnlocked={music.preload}
            onEnter={() => {
              // Inside the click handler, so browsers allow the music to start.
              music.playFromGesture();
              setEntered(true);
              if (!authed) router.refresh();
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";

import { useEffect } from "react";
import { useMusic } from "@/components/private/music/MusicProvider";

/** Fetches the playlist once she is inside, so play buttons respond instantly. */
export function PreloadMusic() {
  const { preload } = useMusic();
  useEffect(() => {
    void preload();
  }, [preload]);
  return null;
}

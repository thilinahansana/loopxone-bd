import { Cake, Flower2, Gift, Heart, PartyPopper, Star, type LucideIcon } from "lucide-react";
import type { AvatarPresetId } from "@/data/public-content";

const GLYPHS: Record<AvatarPresetId, LucideIcon> = { rose: Flower2, balloon: PartyPopper, cake: Cake, star: Star, heart: Heart, gift: Gift };

/** The picture for a preset avatar. */
export function AvatarGlyph({ id }: { id: AvatarPresetId }) {
  const Glyph = GLYPHS[id];
  return <Glyph className="size-5" aria-hidden />;
}

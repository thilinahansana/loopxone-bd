/**
 * The site's icon set, drawn with plain ASCII characters.
 * Every icon is decorative: buttons that show only an icon carry an aria-label.
 */
export type IconProps = { className?: string; "aria-hidden"?: boolean | "true" | "false"; "aria-label"?: string };
export type LucideIcon = (props: IconProps) => React.JSX.Element;

function glyph(chars: string, name: string): LucideIcon {
  const Icon = ({ className = "", ...rest }: IconProps) => (
    <span
      {...(rest["aria-label"] ? { role: "img", "aria-label": rest["aria-label"] } : { "aria-hidden": true })}
      className={`ascii-icon ${className}`}
    >
      {chars}
    </span>
  );
  Icon.displayName = name;
  return Icon;
}

export const ArrowLeft = glyph("<-", "ArrowLeft");
export const ArrowRight = glyph("->", "ArrowRight");
export const CalendarHeart = glyph("[<3]", "CalendarHeart");
export const Camera = glyph("[o]", "Camera");
export const Check = glyph("ok", "Check");
export const ChevronLeft = glyph("<", "ChevronLeft");
export const ChevronRight = glyph(">", "ChevronRight");
export const Clapperboard = glyph("*!", "Clapperboard");
export const Copy = glyph("::", "Copy");
export const Database = glyph("(=)", "Database");
export const Disc3 = glyph("(o)", "Disc3");
export const ExternalLink = glyph("^", "ExternalLink");
export const Eye = glyph("(o)", "Eye");
export const EyeOff = glyph("(-)", "EyeOff");
export const FastForward = glyph(">>", "FastForward");
export const Feather = glyph("~/", "Feather");
export const FileAudio = glyph("d'", "FileAudio");
export const FileVideo = glyph("[>]", "FileVideo");
export const Film = glyph("[>]", "Film");
export const Gift = glyph("[+]", "Gift");
export const Heart = glyph("<3", "Heart");
export const History = glyph("(L", "History");
export const ImageIcon = glyph("[^]", "ImageIcon");
export const ImagePlus = glyph("[+]", "ImagePlus");
export const Images = glyph("[^]", "Images");
export const Inbox = glyph("\\_/", "Inbox");
export const KeyRound = glyph("o-w", "KeyRound");
export const LayoutDashboard = glyph("::", "LayoutDashboard");
export const Lightbulb = glyph("(?)", "Lightbulb");
export const ListOrdered = glyph("1.", "ListOrdered");
export const Lock = glyph("[#]", "Lock");
export const LogOut = glyph("[>", "LogOut");
export const Map = glyph("/x/", "Map");
export const MapPin = glyph("@", "MapPin");
export const MessageSquareHeart = glyph("<3", "MessageSquareHeart");
export const Music = glyph("d'", "Music");
export const Music2 = glyph("d'", "Music2");
export const PartyPopper = glyph("*:", "PartyPopper");
export const Pause = glyph("||", "Pause");
export const Pencil = glyph("~/", "Pencil");
export const Play = glyph("|>", "Play");
export const Plus = glyph("+", "Plus");
export const RotateCcw = glyph("(<", "RotateCcw");
export const ScrollText = glyph("|=|", "ScrollText");
export const Search = glyph("?", "Search");
export const Send = glyph("=>", "Send");
export const Share2 = glyph("-<", "Share2");
export const ShieldAlert = glyph("(!)", "ShieldAlert");
export const ShieldCheck = glyph("[*]", "ShieldCheck");
export const Shuffle = glyph("><", "Shuffle");
export const SkipBack = glyph("|<", "SkipBack");
export const SkipForward = glyph(">|", "SkipForward");
export const Sparkles = glyph("*", "Sparkles");
export const Star = glyph("*", "Star");
export const StarOff = glyph("-", "StarOff");
export const Sun = glyph("-o-", "Sun");
export const Trash2 = glyph("x", "Trash2");
export const Upload = glyph("^", "Upload");
export const Volume1 = glyph("<)", "Volume1");
export const Volume2 = glyph("<))", "Volume2");
export const VolumeX = glyph("<x", "VolumeX");
export const X = glyph("x", "X");

/** Terminal spinner: | / - \ */
export function LoaderCircle({ className = "" }: IconProps) {
  return <span aria-hidden className={`ascii-icon ascii-spinner ${className.replace("animate-spin", "")}`} />;
}

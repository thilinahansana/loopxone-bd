import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { PublicNav } from "@/components/layout/PublicNav";
import { AsciiGarden } from "@/components/ascii/AsciiGarden";
import { ClickBlooms } from "@/components/ascii/ClickBlooms";
import { AsciiField } from "@/components/ascii/AsciiField";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: { absolute: "Happy Birthday, My Love! <3", template: "%s · Happy Birthday, My Love!" },
  description: "Today, the world celebrates someone truly special. Leave My Love a birthday wish.",
  openGraph: {
    title: "Happy Birthday, My Love! <3",
    description: "Today, the world celebrates someone truly special. Leave My Love a birthday wish.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#fbf6ef" };

export default function BirthdayLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="theme-paper relative isolate min-h-dvh overflow-clip bg-cream text-ink">
      {/* Heart-shaped waves of characters behind everything */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <AsciiField tone="paper" />
      </div>

      <PublicNav />
      {children}

      <AsciiGarden tone="paper" className="relative mt-6" />
      <footer className="safe-bottom relative border-t border-wine/10 px-5 pt-8 text-center">
        <p className="font-serif text-lg text-wine/80 italic">Celebrating My Love · {site.birthdayLabel}</p>
        <p className="mt-2 text-xs text-ink/45">
          <Link href="/private" className="underline-offset-4 hover:text-wine hover:underline">
            Our Little Universe
          </Link>
        </p>
      </footer>
      <ClickBlooms />
    </div>
  );
}

import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { PublicNav } from "@/components/layout/PublicNav";
import { Starfield } from "@/components/animations/Starfield";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: { absolute: "Happy Birthday, My Love! ❤️", template: "%s · Happy Birthday, My Love!" },
  description: "Today, the world celebrates someone truly special. Leave My Love a birthday wish.",
  openGraph: {
    title: "Happy Birthday, My Love! ❤️",
    description: "Today, the world celebrates someone truly special. Leave My Love a birthday wish.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#fbf6ef" };

export default function BirthdayLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate min-h-dvh overflow-hidden bg-cream text-ink">
      {/* Soft celebratory light */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-blush/80 blur-[110px]" />
        <div className="absolute -right-40 top-40 h-[30rem] w-[30rem] rounded-full bg-[#f4e2bf]/70 blur-[110px]" />
        <div className="absolute bottom-0 left-1/3 h-[26rem] w-[26rem] rounded-full bg-blush-light blur-[100px]" />
      </div>
      <Starfield count={26} seed={42} color="#c6a16b" className="opacity-70" />

      <PublicNav />
      {children}

      <footer className="safe-bottom relative mt-10 border-t border-wine/10 px-5 pt-8 text-center">
        <p className="font-serif text-lg text-wine/80 italic">Celebrating My Love · {site.birthdayLabel}</p>
        <p className="mt-2 text-xs text-ink/45">
          <Link href="/private" className="underline-offset-4 hover:text-wine hover:underline">
            Our Little Universe
          </Link>
        </p>
      </footer>
    </div>
  );
}

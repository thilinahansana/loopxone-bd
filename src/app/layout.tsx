import type { Metadata, Viewport } from "next";
import { Alegreya, Alegreya_Sans, Fondamento, Metamorphous } from "next/font/google";
import { Portal } from "@/components/magic/Portal";
import { MotionProvider } from "@/components/animations/MotionProvider";
import "./globals.css";

/** Carved titles, storybook text, small labels, and handwriting. */
const display = Metamorphous({ variable: "--font-display-face", subsets: ["latin"], weight: "400", display: "swap" });
const serif = Alegreya({ variable: "--font-serif-face", subsets: ["latin"], style: ["normal", "italic"], display: "swap" });
const sans = Alegreya_Sans({ variable: "--font-sans-face", subsets: ["latin"], weight: ["400", "500", "700"], display: "swap" });
const script = Fondamento({ variable: "--font-script-face", subsets: ["latin"], weight: "400", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "A World Made for My Love",
    template: "%s · A World Made for My Love",
  },
  description: "A lantern-lit world of small magics, made for one very special person.",
};

export const viewport: Viewport = {
  themeColor: "#0a141f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${serif.variable} ${sans.variable} ${script.variable}`} suppressHydrationWarning>
      <body className="theme-night min-h-dvh bg-night text-ivory antialiased">
        <MotionProvider>{children}</MotionProvider>
        <Portal />
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono } from "next/font/google";
import { Journey } from "@/components/ascii/Journey";
import { MotionProvider } from "@/components/animations/MotionProvider";
import "./globals.css";

const mono = IBM_Plex_Mono({
  variable: "--font-mono-face",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "A World Made for My Love",
    template: "%s · A World Made for My Love",
  },
  description: "Two little worlds. One very special person.",
};

export const viewport: Viewport = {
  themeColor: "#160e13",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={mono.variable} suppressHydrationWarning>
      <body className="theme-night min-h-dvh bg-night text-ivory antialiased">
        <MotionProvider>{children}</MotionProvider>
        <Journey />
      </body>
    </html>
  );
}

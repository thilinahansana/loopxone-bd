"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkles } from "@/components/ui/icons";

const links = [
  { href: "/birthday", label: "Celebrate" },
  { href: "/birthday/wishes", label: "Wishes" },
  { href: "/birthday/about", label: "Dedication" },
];

/** The doorway into the private world. It still asks for her secret word. */
function UniverseLink({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/private"
      aria-label={compact ? "Our Little Universe" : undefined}
      className={`group relative inline-flex min-h-10 items-center gap-1.5 overflow-hidden bg-burgundy text-gold-light ring-1 ring-gold/40 transition hover:ring-gold ${
        compact ? "size-10 justify-center" : "px-4 text-[0.7rem] font-semibold tracking-[0.06em] uppercase"
      }`}
    >
      <Sparkles className="relative size-3.5" aria-hidden />
      {!compact && <span className="relative whitespace-nowrap">Our Little Universe</span>}
    </Link>
  );
}

export function PublicNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav
        aria-label="Birthday celebration"
        className="glass-light mx-auto flex max-w-6xl flex-col items-center gap-2 px-3 py-2.5 lg:flex-row lg:justify-between lg:py-2 lg:pl-6"
      >
        <div className="flex w-full items-center justify-between gap-3 lg:w-auto">
          <span aria-hidden className="size-10 lg:hidden" />
          <Link href="/birthday" className="text-sm font-semibold whitespace-nowrap text-wine sm:text-lg">
            Happy Birthday, <span className="text-rose-soft">My Love</span>
          </Link>
          <span className="lg:hidden">
            <UniverseLink compact />
          </span>
        </div>
        <div className="flex w-full items-center justify-between gap-2 lg:w-auto lg:justify-end">
          <ul className="flex w-full items-center justify-between gap-0.5 lg:w-auto lg:justify-end lg:gap-1">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative isolate inline-flex min-h-10 items-center px-3 text-[0.7rem] font-semibold tracking-[0.06em] uppercase transition sm:px-4 sm:text-xs ${
                      active ? "text-cream" : "text-ink/70 hover:text-wine"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="public-nav-pill"
                        className="absolute inset-0 bg-wine"
                        transition={{ duration: 0.25, ease: (t) => Math.ceil(t * 5) / 5 }}
                      />
                    )}
                    <span className="relative">{link.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <span className="hidden lg:inline-flex">
            <UniverseLink />
          </span>
        </div>
      </nav>
    </header>
  );
}

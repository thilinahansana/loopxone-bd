"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clapperboard,
  Feather,
  Gift,
  History,
  LayoutDashboard,
  ListOrdered,
  Map as MapIcon,
  MessageSquareHeart,
  Music,
  Camera,
  ScrollText,
  type LucideIcon,
} from "lucide-react";

type NavSection = { title: string; items: { href: string; label: string; icon: LucideIcon }[] };

export const ADMIN_SECTIONS: NavSection[] = [
  {
    title: "",
    items: [{ href: "/admin", label: "Overview", icon: LayoutDashboard }],
  },
  {
    title: "Public site",
    items: [
      { href: "/admin/wishes", label: "Wishes", icon: MessageSquareHeart },
      { href: "/admin/dedication", label: "Dedication", icon: Feather },
    ],
  },
  {
    title: "Private world",
    items: [
      { href: "/admin/letter", label: "Love letter", icon: ScrollText },
      { href: "/admin/memories", label: "Memories", icon: Camera },
      { href: "/admin/music", label: "Music", icon: Music },
      { href: "/admin/reasons", label: "365 reasons", icon: ListOrdered },
      { href: "/admin/treasure", label: "Treasure hunt", icon: MapIcon },
      { href: "/admin/gifts", label: "Gifts", icon: Gift },
      { href: "/admin/finale", label: "Finale", icon: Clapperboard },
    ],
  },
  {
    title: "System",
    items: [{ href: "/admin/audit", label: "Audit log", icon: History }],
  },
];

export function AdminNav() {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <nav aria-label="Admin sections">
      {/* Mobile: one scrollable row */}
      <ul className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 lg:hidden">
        {ADMIN_SECTIONS.flatMap((s) => s.items).map((item) => (
          <li key={item.href} className="shrink-0">
            <Link
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold whitespace-nowrap transition ${
                isActive(item.href) ? "bg-gold text-burgundy" : "bg-white/5 text-ivory/65 hover:text-ivory"
              }`}
            >
              <item.icon className="size-3.5" aria-hidden /> {item.label}
            </Link>
          </li>
        ))}
      </ul>

      {/* Desktop: grouped sidebar */}
      <div className="hidden space-y-6 lg:block">
        {ADMIN_SECTIONS.map((section) => (
          <div key={section.title || "main"}>
            {section.title && (
              <p className="mb-2 px-3 text-[0.62rem] font-semibold tracking-[0.25em] text-ivory/35 uppercase">{section.title}</p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-sm transition ${
                      isActive(item.href) ? "bg-gold/15 font-semibold text-gold" : "text-ivory/65 hover:bg-white/5 hover:text-ivory"
                    }`}
                  >
                    <item.icon className="size-4" aria-hidden /> {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}

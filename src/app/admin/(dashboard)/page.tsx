import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Heart, Lock, Map as MapIcon } from "@/components/ui/icons";
import { AdminPage } from "@/components/admin/AdminPage";
import { getDashboardStats } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Admin · Overview" };

export default async function AdminOverview() {
  const stats = await getDashboardStats();

  const tiles = [
    { label: "Pending wishes", value: stats.wishes.pending, href: "/admin/wishes?status=pending", highlight: stats.wishes.pending > 0 },
    { label: "Approved wishes", value: stats.wishes.approved, href: "/admin/wishes?status=approved" },
    { label: "Featured", value: stats.wishes.featured, href: "/admin/wishes?status=approved" },
    { label: "Hearts received", value: stats.wishes.hearts, href: "/admin/wishes?status=approved" },
  ];

  return (
    <AdminPage
      title="Overview"
      configured={stats.configured}
      description={
        stats.backend === "local" ? (
          <span className="text-amber-200/80">
            Running on the local development store (<code>.data/</code>). Connect Supabase before deploying.
          </span>
        ) : (
          "Everything at a glance."
        )
      }
    >
      <section aria-label="Public site statistics" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className={`admin-card block transition hover:border-gold/30 ${t.highlight ? "ring-1 ring-amber-300/40" : ""}`}>
            <p className="text-xs text-ivory/55">{t.label}</p>
            <p className="mt-2 font-serif text-4xl text-ivory tabular-nums">{t.value}</p>
          </Link>
        ))}
      </section>

      <section aria-labelledby="private-status" className="admin-card mt-6">
        <h2 id="private-status" className="flex items-center gap-2 text-sm font-semibold text-ivory/80">
          <Lock className="size-4 text-gold" aria-hidden /> Private world: content still to personalise
        </h2>
        <ul className="mt-4 grid gap-x-8 gap-y-1 text-sm sm:grid-cols-2">
          {stats.privateContent.map((item) => (
            <li key={item.label}>
              <Link href={item.href} className="flex min-h-11 items-center justify-between gap-3 border-b border-white/5 hover:text-gold">
                <span className="text-ivory/70">{item.label}</span>
                <span className="flex items-center gap-2 tabular-nums">
                  {item.placeholders > 0 ? (
                    <span className="text-amber-200">{item.placeholders} placeholder{item.placeholders === 1 ? "" : "s"}</span>
                  ) : (
                    <span className="text-emerald-300">{item.count} ready</span>
                  )}
                  <ArrowRight className="size-3.5 text-ivory/30" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex items-center gap-2 text-xs text-ivory/45">
          <MapIcon className="size-3.5" aria-hidden /> Treasure hunt: {stats.treasureCompleted} stage{stats.treasureCompleted === 1 ? "" : "s"} solved so far.
        </p>
      </section>

      <p className="mt-6 flex items-center gap-2 text-xs text-ivory/40">
        <Heart className="size-3.5" aria-hidden /> Anything marked “[Placeholder]” shows a placeholder badge in the private world until you replace it.
      </p>
    </AdminPage>
  );
}

import Link from "next/link";
import { ExternalLink, Heart, LogOut } from "lucide-react";
import { adminLogout } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdminSession } from "@/lib/auth/guards";

export default async function AdminShell({ children }: { children: React.ReactNode }) {
  await requireAdminSession();

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:gap-10 lg:px-8 lg:py-10">
      <aside className="lg:sticky lg:top-10 lg:max-h-[calc(100dvh-5rem)] lg:w-56 lg:shrink-0 lg:overflow-y-auto lg:[scrollbar-width:thin] lg:[scrollbar-color:rgb(198_161_107/0.25)_transparent]">
        <div className="mb-4 flex items-center justify-between gap-3 lg:mb-8 lg:block">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-full bg-gold/15 text-gold">
              <Heart className="size-4 fill-current" aria-hidden />
            </span>
            <span>
              <span className="block text-[0.6rem] font-semibold tracking-[0.25em] text-gold uppercase">Admin</span>
              <span className="block font-serif text-lg leading-none text-ivory">A World for My Love</span>
            </span>
          </Link>
          <div className="flex gap-1 lg:mt-5">
            <Link href="/birthday" target="_blank" className="inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-xs text-ivory/55 hover:text-ivory" title="Open the public site">
              Site <ExternalLink className="size-3" aria-hidden />
            </Link>
            <form action={adminLogout}>
              <button type="submit" className="inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-xs text-ivory/55 hover:text-ivory">
                <LogOut className="size-3.5" aria-hidden /> Sign out
              </button>
            </form>
          </div>
        </div>
        <AdminNav />
      </aside>
      <main className="min-w-0 flex-1 pb-16">{children}</main>
    </div>
  );
}

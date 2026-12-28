import type { Metadata } from "next";
import { Upload } from "@/components/ui/icons";
import { importReasons } from "@/app/admin/content-actions";
import { ActionForm } from "@/components/admin/ActionForm";
import { AdminPage } from "@/components/admin/AdminPage";
import { TextArea } from "@/components/admin/Field";
import { ReasonsEditor } from "@/components/admin/ReasonsEditor";
import { getAdminStore, listForAdmin } from "@/lib/data/admin";
import { REASON_CATEGORIES } from "@/lib/store/types";

export const metadata: Metadata = { title: "Admin · 365 reasons" };

export default async function AdminReasons() {
  const [store, rows] = await Promise.all([getAdminStore(), listForAdmin("love_reasons", [{ column: "number" }])]);

  return (
    <AdminPage
      title="365 reasons I love you"
      configured={Boolean(store)}
      description="One reason for every day of her new year. Click any reason to edit it, or paste many at once below."
    >
      <ReasonsEditor rows={rows.map(({ number, category, reason, is_placeholder, updated_at }) => ({ number, category, reason, is_placeholder, updated_at }))} />

      <section className="admin-card mt-10">
        <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-ivory/85">
          <Upload className="size-4 text-gold" aria-hidden /> Bulk import
        </h2>
        <p className="mb-4 text-xs leading-relaxed text-ivory/50">
          One reason per line. Start a line with a number to choose its place (<code>12 | Your laugh</code>); lines without a number
          continue from the previous one. Add a category in the middle if you like (<code>13 | her_smile | The way you smile</code>).
          Categories: {REASON_CATEGORIES.join(", ")}.
        </p>
        <ActionForm action={importReasons} submitLabel="Import" resetOnSuccess confirmText="Import these reasons? Existing text at those numbers will be replaced.">
          <TextArea label="Reasons" name="lines" rows={8} required placeholder={"1 | The way you say good morning\nYour patience with me\nhow you hum while cooking"} />
        </ActionForm>
      </section>
    </AdminPage>
  );
}

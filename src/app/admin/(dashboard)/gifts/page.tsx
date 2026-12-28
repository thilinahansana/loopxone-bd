import type { Metadata } from "next";
import { Gift } from "@/components/ui/icons";
import { saveGift } from "@/app/admin/content-actions";
import { ActionForm } from "@/components/admin/ActionForm";
import { AdminPage, PlaceholderPill } from "@/components/admin/AdminPage";
import { Select, TextArea, TextField } from "@/components/admin/Field";
import { MediaField } from "@/components/admin/MediaField";
import { adminMediaUrl, getAdminStore, listForAdmin } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Admin · Gifts" };

export default async function AdminGifts() {
  const [store, gifts] = await Promise.all([getAdminStore(), listForAdmin("mystery_gifts", [{ column: "gift_number" }])]);

  return (
    <AdminPage
      title="Mystery gifts"
      configured={Boolean(store)}
      description="Four gift boxes. A locked gift’s message and photo stay on the server until the treasure hunt is finished."
    >
      <ol className="grid gap-4 xl:grid-cols-2">
        {gifts.map((g) => (
          <li key={g.id} className="admin-card">
            <p className="mb-4 flex items-center gap-2 text-xs font-semibold text-ivory/50">
              <Gift className="size-3.5 text-gold" aria-hidden /> Gift {g.gift_number} {g.is_placeholder && <PlaceholderPill />}
            </p>
            <ActionForm action={saveGift}>
              <input type="hidden" name="id" value={g.id} />
              <div className="grid gap-4">
                <TextField label="Title (revealed when opened)" name="title" required maxLength={120} defaultValue={g.title} />
                <TextField label="Teaser (shown on the closed box)" name="teaser" maxLength={160} defaultValue={g.teaser} />
                <TextArea label="Message inside" name="message" required rows={5} maxLength={2500} defaultValue={g.message} />
                <MediaField
                  label="Photo inside (optional)"
                  name="image_path"
                  target="gift"
                  initialPath={g.image_path}
                  initialUrl={adminMediaUrl("private-media", g.image_path)}
                />
                <Select
                  label="Unlocks"
                  name="unlock_requirement"
                  defaultValue={g.unlock_requirement}
                  options={[
                    { value: "none", label: "Straight away" },
                    { value: "treasure_complete", label: "After the treasure hunt is finished" },
                  ]}
                />
              </div>
            </ActionForm>
          </li>
        ))}
      </ol>
    </AdminPage>
  );
}

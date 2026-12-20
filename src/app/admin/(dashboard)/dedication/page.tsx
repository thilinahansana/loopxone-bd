import type { Metadata } from "next";
import { saveDedication } from "@/app/admin/content-actions";
import { ActionForm } from "@/components/admin/ActionForm";
import { AdminPage } from "@/components/admin/AdminPage";
import { TextArea, TextField } from "@/components/admin/Field";
import { defaultDedication } from "@/data/public-content";
import { getAdminStore, readSettingForAdmin } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Admin · Dedication" };

export default async function AdminDedication() {
  const [store, saved] = await Promise.all([getAdminStore(), readSettingForAdmin("public_dedication")]);
  const value = saved.paragraphs.length ? saved : defaultDedication;

  return (
    <AdminPage
      title="Public dedication"
      configured={Boolean(store)}
      description="The short message shown on the public birthday page and the About page. Everyone can read it."
    >
      <ActionForm action={saveDedication} className="admin-card max-w-3xl">
        <div className="grid gap-4">
          <TextField label="Title" name="title" required maxLength={120} defaultValue={value.title} />
          <TextArea
            label="Message"
            name="paragraphs"
            required
            rows={10}
            maxLength={4000}
            defaultValue={value.paragraphs.join("\n\n")}
            hint="Leave an empty line between paragraphs (up to 8)."
          />
          <TextField label="Signature" name="signature" required maxLength={80} defaultValue={value.signature} />
        </div>
      </ActionForm>
    </AdminPage>
  );
}

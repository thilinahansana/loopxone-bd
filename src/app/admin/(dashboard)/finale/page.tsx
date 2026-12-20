import type { Metadata } from "next";
import { saveFinale } from "@/app/admin/content-actions";
import { ActionForm } from "@/components/admin/ActionForm";
import { AdminPage } from "@/components/admin/AdminPage";
import { TextArea, TextField } from "@/components/admin/Field";
import { MediaField } from "@/components/admin/MediaField";
import { adminMediaUrl, getAdminStore, readSettingForAdmin } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Admin · Finale" };

export default async function AdminFinale() {
  const [store, message, media, surprise] = await Promise.all([
    getAdminStore(),
    readSettingForAdmin("final_birthday_message"),
    readSettingForAdmin("finale_media"),
    readSettingForAdmin("final_surprise"),
  ]);

  return (
    <AdminPage
      title="The finale"
      configured={Boolean(store)}
      description="The cinematic ending: your photo together, a video message, the final letter and the real-world surprise."
    >
      <ActionForm action={saveFinale} className="grid gap-6">
        <section className="admin-card grid gap-4">
          <h2 className="text-sm font-semibold text-ivory/85">Photo and video</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="grid content-start gap-4">
              <MediaField
                label="Your photo together"
                name="photo_path"
                target="finale-photo"
                initialPath={media.photo_path}
                initialUrl={adminMediaUrl("private-media", media.photo_path)}
              />
              <TextField label="Photo caption" name="photo_caption" maxLength={120} defaultValue={media.photo_caption} placeholder="You & me" />
            </div>
            <MediaField
              label="Video message (optional)"
              name="video_path"
              target="finale-video"
              initialPath={media.video_path}
              initialUrl={adminMediaUrl("private-media", media.video_path)}
              hint="MP4 or WebM up to 100 MB. Keep it under a few minutes so it loads quickly on mobile."
            />
          </div>
        </section>

        <section className="admin-card">
          <TextArea label="Final letter" name="final_message" required rows={10} maxLength={6000} defaultValue={message.text} />
        </section>

        <section className="admin-card grid gap-4">
          <h2 className="text-sm font-semibold text-ivory/85">“One More Little Surprise”</h2>
          <TextField label="Title" name="surprise_title" required maxLength={150} defaultValue={surprise.title} />
          <TextArea label="Message" name="surprise_message" required rows={4} maxLength={2500} defaultValue={surprise.message} />
          <TextField label="Date of the surprise (optional)" name="reveal_date" type="date" defaultValue={surprise.reveal_date} className="sm:w-56" />
        </section>
      </ActionForm>
    </AdminPage>
  );
}

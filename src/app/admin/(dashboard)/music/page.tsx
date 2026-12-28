import type { Metadata } from "next";
import { Plus } from "@/components/ui/icons";
import { deleteTrack, saveTrack } from "@/app/admin/content-actions";
import { ActionButton, ActionForm } from "@/components/admin/ActionForm";
import { AdminPage, PlaceholderPill } from "@/components/admin/AdminPage";
import { TextArea, TextField } from "@/components/admin/Field";
import { MediaField } from "@/components/admin/MediaField";
import { adminMediaUrl, getAdminStore, listForAdmin } from "@/lib/data/admin";
import type { TrackRow } from "@/lib/store/types";

export const metadata: Metadata = { title: "Admin · Music" };

function TrackFields({ row, nextOrder }: { row?: TrackRow; nextOrder?: number }) {
  return (
    <div className="grid gap-4">
      <input type="hidden" name="id" value={row?.id ?? ""} />
      <div className="grid gap-4 md:grid-cols-2">
        <MediaField
          label="Audio file"
          name="audio_path"
          target="track-audio"
          initialPath={row?.audio_path ?? null}
          initialUrl={adminMediaUrl("private-media", row?.audio_path ?? null)}
          durationName="duration_seconds"
          initialDuration={row?.duration_seconds}
          hint="MP3, M4A, AAC or OGG up to 30 MB. Only upload music you have the right to use."
        />
        <MediaField
          label="Cover art (optional)"
          name="artwork_path"
          target="track-artwork"
          initialPath={row?.artwork_path ?? null}
          initialUrl={adminMediaUrl("private-media", row?.artwork_path ?? null)}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_6rem]">
        <TextField label="Song title" name="title" required maxLength={120} defaultValue={row?.title} />
        <TextField label="Artist" name="artist" maxLength={120} defaultValue={row?.artist} />
        <TextField label="Order" name="sort_order" type="number" defaultValue={row?.sort_order ?? nextOrder ?? 0} />
      </div>
      <TextArea label="Why this song matters (optional)" name="personal_message" rows={3} maxLength={800} defaultValue={row?.personal_message} />
    </div>
  );
}

export default async function AdminMusic() {
  const [store, rows] = await Promise.all([getAdminStore(), listForAdmin("music_tracks")]);
  const nextOrder = rows.reduce((m, r) => Math.max(m, r.sort_order), 0) + 10;

  return (
    <AdminPage
      title="Our music"
      configured={Boolean(store)}
      description="The playlist that plays across the private world. Songs without an audio file are listed but can’t play."
    >
      <ol className="space-y-4">
        {rows.map((row, i) => (
          <li key={row.id} className="admin-card">
            <p className="mb-4 flex items-center gap-2 text-xs font-semibold text-ivory/50">
              Track {i + 1} {row.is_placeholder && <PlaceholderPill />}
            </p>
            <ActionForm
              action={saveTrack}
              footer={<ActionButton action={deleteTrack} fields={{ id: row.id }} label="Delete" confirmText="Delete this song and its files?" />}
            >
              <TrackFields row={row} />
            </ActionForm>
          </li>
        ))}
      </ol>

      <section className="admin-card mt-6 border-gold/20">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gold">
          <Plus className="size-4" aria-hidden /> Add a song
        </h2>
        <ActionForm action={saveTrack} submitLabel="Add song" resetOnSuccess>
          <TrackFields nextOrder={nextOrder} />
        </ActionForm>
      </section>
    </AdminPage>
  );
}

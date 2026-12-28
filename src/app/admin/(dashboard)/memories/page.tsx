import type { Metadata } from "next";
import { Plus, Star } from "@/components/ui/icons";
import { deleteMemory, saveMemory } from "@/app/admin/content-actions";
import { ActionButton, ActionForm } from "@/components/admin/ActionForm";
import { AdminPage, PlaceholderPill } from "@/components/admin/AdminPage";
import { Checkbox, TextArea, TextField } from "@/components/admin/Field";
import { MediaField } from "@/components/admin/MediaField";
import { adminMediaUrl, getAdminStore, listForAdmin } from "@/lib/data/admin";
import type { MemoryRow } from "@/lib/store/types";

export const metadata: Metadata = { title: "Admin · Memories" };

function MemoryFields({ row, nextOrder }: { row?: MemoryRow; nextOrder?: number }) {
  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <input type="hidden" name="id" value={row?.id ?? ""} />
      <MediaField
        label="Photo"
        name="image_path"
        target="memory"
        initialPath={row?.image_path ?? null}
        initialUrl={adminMediaUrl("private-media", row?.image_path ?? null)}
        hint="Stored privately. Only visible inside the private world."
      />
      <div className="grid content-start gap-4">
        <TextField label="Title" name="title" required maxLength={120} defaultValue={row?.title} />
        <TextArea label="The story" name="description" rows={4} maxLength={2000} defaultValue={row?.description} />
        <div className="flex flex-wrap items-end gap-4">
          <TextField label="Date" name="memory_date" type="date" defaultValue={row?.memory_date?.slice(0, 10)} className="w-44" />
          <TextField label="Order" name="sort_order" type="number" defaultValue={row?.sort_order ?? nextOrder ?? 0} className="w-24" />
          <Checkbox label="Milestone" name="is_milestone" defaultChecked={row?.is_milestone} />
        </div>
      </div>
    </div>
  );
}

export default async function AdminMemories() {
  const [store, rows] = await Promise.all([
    getAdminStore(),
    listForAdmin("private_memories", [{ column: "sort_order" }, { column: "memory_date" }]),
  ]);
  const nextOrder = rows.reduce((m, r) => Math.max(m, r.sort_order), 0) + 10;

  return (
    <AdminPage
      title="Memory timeline"
      configured={Boolean(store)}
      description="Your story together, shown as polaroids along a timeline. Memories can also be chosen as treasure-hunt rewards."
    >
      <section className="admin-card border-gold/20">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gold">
          <Plus className="size-4" aria-hidden /> Add a memory
        </h2>
        <ActionForm action={saveMemory} submitLabel="Add memory" resetOnSuccess>
          <MemoryFields nextOrder={nextOrder} />
        </ActionForm>
      </section>

      <ol className="mt-8 space-y-4">
        {rows.map((row) => (
          <li key={row.id} className="admin-card">
            <p className="mb-4 flex items-center gap-2 text-xs font-semibold text-ivory/50">
              {row.is_milestone && <Star className="size-3.5 fill-gold text-gold" aria-label="Milestone" />}
              {row.title} {row.is_placeholder && <PlaceholderPill />}
            </p>
            <ActionForm
              action={saveMemory}
              footer={<ActionButton action={deleteMemory} fields={{ id: row.id }} label="Delete" confirmText="Delete this memory and its photo? This cannot be undone." />}
            >
              <MemoryFields row={row} />
            </ActionForm>
          </li>
        ))}
      </ol>
    </AdminPage>
  );
}

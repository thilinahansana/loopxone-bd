import type { Metadata } from "next";
import { Plus } from "@/components/ui/icons";
import { deleteLetterSection, saveLetterClosing, saveLetterSection } from "@/app/admin/content-actions";
import { ActionButton, ActionForm } from "@/components/admin/ActionForm";
import { AdminPage, PlaceholderPill } from "@/components/admin/AdminPage";
import { TextArea, TextField } from "@/components/admin/Field";
import { getAdminStore, listForAdmin, readSettingForAdmin } from "@/lib/data/admin";
import type { LetterRow } from "@/lib/store/types";

export const metadata: Metadata = { title: "Admin · Love letter" };

function SectionFields({ row, nextOrder }: { row?: LetterRow; nextOrder?: number }) {
  return (
    <div className="grid gap-4">
      <input type="hidden" name="id" value={row?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_7rem]">
        <TextField label="Heading (optional)" name="heading" maxLength={120} defaultValue={row?.heading} placeholder="e.g. My dearest love," />
        <TextField label="Order" name="sort_order" type="number" defaultValue={row?.sort_order ?? nextOrder ?? 0} />
      </div>
      <TextArea label="Text" name="body" required rows={7} maxLength={5000} defaultValue={row?.body} hint="Appears with a typewriter effect, one section at a time." />
    </div>
  );
}

export default async function AdminLetter() {
  const [store, sections, closing] = await Promise.all([
    getAdminStore(),
    listForAdmin("private_letter"),
    readSettingForAdmin("letter_closing"),
  ]);
  const nextOrder = sections.reduce((m, s) => Math.max(m, s.sort_order), 0) + 10;

  return (
    <AdminPage
      title="Love letter"
      configured={Boolean(store)}
      description="Write the letter in sections. Text starting with “[Placeholder]” is shown with a placeholder badge."
    >
      <ol className="space-y-4">
        {sections.map((row, i) => (
          <li key={row.id} className="admin-card">
            <p className="mb-4 flex items-center gap-2 text-xs font-semibold text-ivory/50">
              Section {i + 1} {row.is_placeholder && <PlaceholderPill />}
            </p>
            <ActionForm
              action={saveLetterSection}
              footer={<ActionButton action={deleteLetterSection} fields={{ id: row.id }} label="Delete" confirmText="Delete this section of the letter?" />}
            >
              <SectionFields row={row} />
            </ActionForm>
          </li>
        ))}
      </ol>

      <section className="admin-card mt-6 border-gold/20">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gold">
          <Plus className="size-4" aria-hidden /> Add a section
        </h2>
        <ActionForm action={saveLetterSection} submitLabel="Add section" resetOnSuccess>
          <SectionFields nextOrder={nextOrder} />
        </ActionForm>
      </section>

      <section className="admin-card mt-6">
        <h2 className="mb-4 text-sm font-semibold text-ivory/80">Closing line</h2>
        <ActionForm action={saveLetterClosing}>
          <TextField label="Written in script at the end of the letter" name="text" required maxLength={200} defaultValue={closing.text} />
        </ActionForm>
      </section>
    </AdminPage>
  );
}

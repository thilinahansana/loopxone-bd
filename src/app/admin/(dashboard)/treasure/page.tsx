import type { Metadata } from "next";
import { KeyRound, Plus, RotateCcw, ShieldCheck, ShieldAlert } from "lucide-react";
import { deleteStage, resetTreasureProgress, saveStage } from "@/app/admin/content-actions";
import { ActionButton, ActionForm } from "@/components/admin/ActionForm";
import { AdminPage, PlaceholderPill } from "@/components/admin/AdminPage";
import { Checkbox, Select, TextArea, TextField } from "@/components/admin/Field";
import { getAdminStore, listForAdmin } from "@/lib/data/admin";
import type { MemoryRow, TreasureStageRow } from "@/lib/store/types";

export const metadata: Metadata = { title: "Admin · Treasure hunt" };

function StageFields({ row, memories, nextNumber }: { row?: TreasureStageRow; memories: MemoryRow[]; nextNumber?: number }) {
  return (
    <div className="grid gap-4">
      <input type="hidden" name="id" value={row?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-[6rem_minmax(0,1fr)]">
        <TextField label="Stage" name="stage_number" type="number" required defaultValue={row?.stage_number ?? nextNumber ?? 1} />
        <TextField label="Title" name="title" required maxLength={120} defaultValue={row?.title} />
      </div>
      <TextArea label="Clue" name="clue" required rows={3} maxLength={1500} defaultValue={row?.clue} />
      <TextField label="Hint (optional)" name="hint" maxLength={500} defaultValue={row?.hint} />
      <div className="rounded-xl border border-gold/15 bg-gold/[0.04] p-4">
        <TextField
          label={row?.answer_hash ? "New answer (leave empty to keep the current one)" : "Answer"}
          name="answer"
          maxLength={200}
          hint="Stored only as a secure hash: it can’t be read back, even here. Capitals, accents and punctuation are ignored when she answers."
        />
        {row?.answer_hash && (
          <div className="mt-3">
            <Checkbox label="Remove the answer (any answer will open this stage)" name="clear_answer" />
          </div>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <TextArea label="Reward message" name="reward_message" rows={3} maxLength={1500} defaultValue={row?.reward_message} />
        <Select
          label="Reward memory (optional)"
          name="reward_memory_id"
          defaultValue={row?.reward_memory_id ?? ""}
          options={[{ value: "", label: "None" }, ...memories.map((m) => ({ value: m.id, label: m.title }))]}
          hint="Shown as a polaroid when she solves this clue."
        />
      </div>
    </div>
  );
}

export default async function AdminTreasure() {
  const [store, stages, memories, progress] = await Promise.all([
    getAdminStore(),
    listForAdmin("treasure_stages", [{ column: "stage_number" }]),
    listForAdmin("private_memories"),
    listForAdmin("private_progress", [{ column: "key" }]),
  ]);
  const completed = (progress.find((p) => p.key === "treasure")?.value as { completed?: number[] } | undefined)?.completed ?? [];
  const nextNumber = stages.reduce((m, s) => Math.max(m, s.stage_number), 0) + 1;

  return (
    <AdminPage
      title="Treasure hunt"
      configured={Boolean(store)}
      description="Clues are revealed one at a time. Answers are checked on the server and never sent to the browser."
      actions={
        <div className="flex items-center gap-3 text-xs text-ivory/55">
          <span>{completed.length} of {stages.length} solved</span>
          <ActionButton
            action={resetTreasureProgress}
            fields={{}}
            label="Reset progress"
            tone="neutral"
            icon={<RotateCcw className="size-3.5" aria-hidden />}
            confirmText="Reset the treasure hunt so it starts again from clue 1? Locked gifts will lock again."
          />
        </div>
      }
    >
      <ol className="space-y-4">
        {stages.map((row) => (
          <li key={row.id} className="admin-card">
            <p className="mb-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-ivory/50">
              <KeyRound className="size-3.5 text-gold" aria-hidden /> Stage {row.stage_number}
              {row.answer_hash ? (
                <span className="inline-flex items-center gap-1 text-emerald-300"><ShieldCheck className="size-3.5" aria-hidden /> Answer set</span>
              ) : (
                <span className="inline-flex items-center gap-1 text-amber-200"><ShieldAlert className="size-3.5" aria-hidden /> No answer yet: any answer works</span>
              )}
              {completed.includes(row.stage_number) && <span className="text-gold">· Solved</span>}
              {row.is_placeholder && <PlaceholderPill />}
            </p>
            <ActionForm
              action={saveStage}
              footer={<ActionButton action={deleteStage} fields={{ id: row.id }} label="Delete" confirmText={`Delete stage ${row.stage_number}?`} />}
            >
              <StageFields row={row} memories={memories} />
            </ActionForm>
          </li>
        ))}
      </ol>

      {stages.length < 20 && (
        <section className="admin-card mt-6 border-gold/20">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gold">
            <Plus className="size-4" aria-hidden /> Add a stage
          </h2>
          <ActionForm action={saveStage} submitLabel="Add stage" resetOnSuccess>
            <StageFields memories={memories} nextNumber={nextNumber} />
          </ActionForm>
        </section>
      )}
    </AdminPage>
  );
}

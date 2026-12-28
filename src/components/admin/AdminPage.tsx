import { Decode } from "@/components/ascii/Decode";
import { Database } from "@/components/ui/icons";

/** Consistent heading + optional "no database" notice for each admin page. */
export function AdminPage({
  title,
  description,
  configured = true,
  actions,
  children,
}: {
  title: string;
  description?: React.ReactNode;
  configured?: boolean;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="font-serif text-4xl text-ivory"><Decode>{title}</Decode><span aria-hidden className="ascii-cursor text-gold" /></h1>
          {description && <div className="mt-2 text-sm leading-relaxed text-ivory/55">{description}</div>}
        </div>
        {actions}
      </header>
      {!configured ? (
        <div role="note" className="mt-8 flex gap-3 border border-amber-300/30 bg-amber-300/10 p-4 text-sm text-amber-100">
          <Database className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>
            No database is configured. Add the Supabase environment variables and run the migrations in{" "}
            <code className="bg-black/30 px-1">supabase/migrations</code> (see the README).
          </p>
        </div>
      ) : (
        <div className="mt-8">{children}</div>
      )}
    </div>
  );
}

export function PlaceholderPill() {
  return (
    <span className="bg-amber-300/15 px-2 py-0.5 text-[0.7rem] font-semibold tracking-[0.06em] text-amber-200 uppercase">
      Placeholder
    </span>
  );
}

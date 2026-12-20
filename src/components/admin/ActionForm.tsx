"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { Check, LoaderCircle, Trash2 } from "lucide-react";
import { idleState, type ActionState } from "@/lib/admin/action-state";

type FormAction = (prev: ActionState, fd: FormData) => Promise<ActionState>;

/**
 * A form wired to an admin server action, with a pending state and a
 * success/error message. `resetOnSuccess` clears "add new" forms.
 */
export function ActionForm({
  action,
  children,
  submitLabel = "Save",
  className = "",
  resetOnSuccess = false,
  confirmText,
  footer,
}: {
  action: FormAction;
  children: React.ReactNode;
  submitLabel?: string;
  className?: string;
  resetOnSuccess?: boolean;
  confirmText?: string;
  footer?: React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, idleState);
  const [visible, setVisible] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "idle") return;
    setVisible(true);
    if (state.status === "success" && resetOnSuccess) setFormKey((k) => k + 1);
    const t = window.setTimeout(() => setVisible(false), state.status === "success" ? 3500 : 8000);
    return () => window.clearTimeout(t);
  }, [state, resetOnSuccess]);

  return (
    <form
      key={formKey}
      ref={ref}
      action={formAction}
      onSubmit={(e) => {
        if (confirmText && !window.confirm(confirmText)) e.preventDefault();
      }}
      className={className}
    >
      {children}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="admin-btn-primary">
          {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Check className="size-4" aria-hidden />}
          {submitLabel}
        </button>
        {footer}
        <p role="status" aria-live="polite" className={`text-sm transition-opacity ${visible ? "opacity-100" : "opacity-0"} ${state.status === "error" ? "text-rose-300" : "text-emerald-300"}`}>
          {state.message}
        </p>
      </div>
    </form>
  );
}

/** A small confirm-then-run button for destructive or one-off actions. */
export function ActionButton({
  action,
  fields,
  label,
  confirmText,
  tone = "danger",
  icon = <Trash2 className="size-3.5" aria-hidden />,
}: {
  action: FormAction;
  fields: Record<string, string>;
  label: string;
  confirmText?: string;
  tone?: "danger" | "neutral";
  icon?: React.ReactNode;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const click = () => {
    if (confirmText && !window.confirm(confirmText)) return;
    const fd = new FormData();
    for (const [k, v] of Object.entries(fields)) fd.set(k, v);
    setError(null);
    start(async () => {
      const res = await action(idleState, fd);
      if (res.status === "error") setError(res.message ?? "Failed.");
    });
  };
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={click}
        disabled={pending}
        className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition disabled:opacity-50 ${
          tone === "danger"
            ? "border-white/10 text-ivory/55 hover:border-rose-300/40 hover:text-rose-200"
            : "border-gold/30 text-gold hover:bg-gold/10"
        }`}
      >
        {pending ? <LoaderCircle className="size-3.5 animate-spin" aria-hidden /> : icon}
        {label}
      </button>
      {error && <span role="alert" className="text-xs text-rose-300">{error}</span>}
    </span>
  );
}

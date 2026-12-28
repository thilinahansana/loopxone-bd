"use client";

import { useActionState } from "react";
import { LoaderCircle, ShieldCheck } from "@/components/ui/icons";
import { adminLogin } from "@/app/admin/actions";
import { initialAuthState } from "@/lib/validation/auth";

export function AdminLoginForm() {
  const [state, action, pending] = useActionState(adminLogin, initialAuthState);
  return (
    <form action={action} className="glass-dark w-full max-w-sm p-8" noValidate>
      <span className="grid size-12 place-items-center border border-gold/30 text-gold">
        <ShieldCheck className="size-5" aria-hidden />
      </span>
      <h1 className="mt-5 font-serif text-3xl text-ivory">Admin access</h1>
      <p className="mt-1 text-sm text-ivory/55">Separate from the private world. For the site owner only.</p>
      <label htmlFor="admin-password" className="mt-8 block text-xs font-semibold tracking-[0.06em] text-ivory/60 uppercase">
        Password
      </label>
      <input
        id="admin-password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        maxLength={200}
        aria-invalid={state.status === "error"}
        aria-describedby="admin-feedback"
        className="mt-2 w-full border border-gold/20 bg-black/20 px-4 py-3 text-base text-ivory focus:border-gold focus:outline-none"
      />
      <p id="admin-feedback" role="status" aria-live="polite" className="mt-3 min-h-5 text-sm text-rose-soft">
        {state.status === "error" ? state.message : ""}
      </p>
      <button
        type="submit"
        disabled={pending}
        className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 bg-gold text-xs font-bold tracking-[0.06em] text-burgundy uppercase disabled:opacity-70"
      >
        {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
        Sign in
      </button>
    </form>
  );
}

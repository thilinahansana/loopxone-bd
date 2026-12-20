import { useId } from "react";

/** Labelled admin inputs. Server-renderable; values are uncontrolled defaults. */

type Common = { label: string; name: string; hint?: string; required?: boolean; className?: string };

export function TextField({
  label,
  name,
  hint,
  required,
  className = "",
  defaultValue,
  maxLength,
  type = "text",
  placeholder,
}: Common & { defaultValue?: string | number | null; maxLength?: number; type?: "text" | "date" | "number"; placeholder?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="admin-label">
        {label} {required && <span className="text-rose-300" aria-hidden>*</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        maxLength={maxLength}
        placeholder={placeholder}
        defaultValue={defaultValue ?? ""}
        className="admin-input"
        min={type === "number" ? 0 : undefined}
      />
      {hint && <p className="admin-hint">{hint}</p>}
    </div>
  );
}

export function TextArea({
  label,
  name,
  hint,
  required,
  className = "",
  defaultValue,
  maxLength,
  rows = 4,
  placeholder,
}: Common & { defaultValue?: string | null; maxLength?: number; rows?: number; placeholder?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="admin-label">
        {label} {required && <span className="text-rose-300" aria-hidden>*</span>}
      </label>
      <textarea
        id={id}
        name={name}
        rows={rows}
        required={required}
        maxLength={maxLength}
        placeholder={placeholder}
        defaultValue={defaultValue ?? ""}
        className="admin-input min-h-24 py-3 leading-relaxed"
      />
      {hint && <p className="admin-hint">{hint}</p>}
    </div>
  );
}

export function Checkbox({ label, name, defaultChecked, hint }: { label: string; name: string; defaultChecked?: boolean; hint?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="inline-flex min-h-10 cursor-pointer items-center gap-2.5 text-sm text-ivory/80">
        <input id={id} type="checkbox" name={name} defaultChecked={defaultChecked} className="size-4 accent-[#c6a16b]" />
        {label}
      </label>
      {hint && <p className="admin-hint -mt-1">{hint}</p>}
    </div>
  );
}

export function Select({
  label,
  name,
  options,
  defaultValue,
  hint,
  className = "",
}: Common & { options: { value: string; label: string }[]; defaultValue?: string | null }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="admin-label">{label}</label>
      <select id={id} name={name} defaultValue={defaultValue ?? ""} className="admin-input">
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-[#1d1116]">
            {o.label}
          </option>
        ))}
      </select>
      {hint && <p className="admin-hint">{hint}</p>}
    </div>
  );
}

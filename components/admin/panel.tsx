import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Panel({
  title,
  hint,
  children,
  className,
  action,
}: Readonly<{ title: string; hint?: string; children: ReactNode; className?: string; action?: ReactNode }>) {
  return (
    <section
      className={cn(
        "rounded-3xl border-2 border-stone-900 bg-[#fffdf8] p-5 shadow-[5px_5px_0_#d8cfc0] sm:p-6",
        className,
      )}
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-serif text-2xl text-stone-950">{title}</h3>
          {hint ? <p className="mt-1 text-sm text-stone-600">{hint}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: Readonly<{ label: string; htmlFor?: string; hint?: string; children: ReactNode }>) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-stone-800">
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs leading-5 text-stone-500">{hint}</p> : null}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: Readonly<{ checked: boolean; onChange: (value: boolean) => void; label: string }>) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-stone-800">
      <input
        type="checkbox"
        className="size-5 accent-orange-600"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}

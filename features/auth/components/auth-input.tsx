import type { InputHTMLAttributes } from "react";

export function AuthInput({
  label,
  error,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        {...props}
        className="border-input bg-background focus:ring-ring mt-1.5 w-full rounded-xl border px-3 py-2.5 outline-none focus:ring-2"
        aria-invalid={Boolean(error)}
      />
      {error && (
        <span className="text-destructive mt-1 block text-xs">{error}</span>
      )}
    </label>
  );
}

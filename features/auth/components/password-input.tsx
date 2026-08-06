"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type InputHTMLAttributes } from "react";

export function PasswordInput({
  label,
  error,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="block text-sm font-medium">
      {label}
      <span className="relative mt-1.5 block">
        <input
          {...props}
          type={visible ? "text" : "password"}
          className="border-input bg-background focus:ring-ring w-full rounded-xl border px-3 py-2.5 pr-11 outline-none focus:ring-2"
          aria-invalid={Boolean(error)}
        />
        <button
          type="button"
          className="text-muted-foreground absolute inset-y-0 right-0 px-3"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </span>
      {error && (
        <span className="text-destructive mt-1 block text-xs">{error}</span>
      )}
    </label>
  );
}

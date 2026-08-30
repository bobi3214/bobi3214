"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function ModerationForm({
  kind,
  id,
  actions,
}: {
  kind: string;
  id: string;
  actions: string[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(formData: FormData) {
    setBusy(true);
    setMessage("");
    const response = await fetch(`/api/admin/${kind}/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        action: formData.get("action"),
        reason: formData.get("reason"),
        internalNote: formData.get("internalNote") || undefined,
      }),
    });
    const body = await response.json();
    setBusy(false);
    setMessage(
      response.ok
        ? "Moderation action completed."
        : (body.error?.message ?? "Request failed"),
    );
    if (response.ok) router.refresh();
  }
  return (
    <form action={submit} className="mt-6 grid gap-3 rounded-2xl border p-5">
      <h2 className="font-semibold">Moderation action</h2>
      <select
        name="action"
        className="bg-background rounded-xl border p-3"
        required
      >
        {actions.map((a) => (
          <option key={a}>{a}</option>
        ))}
      </select>
      <textarea
        name="reason"
        minLength={10}
        maxLength={2000}
        required
        placeholder="Reason (shown in the audit record)"
        className="bg-background min-h-24 rounded-xl border p-3"
      />
      <textarea
        name="internalNote"
        maxLength={3000}
        placeholder="Optional private moderator note"
        className="bg-background min-h-20 rounded-xl border p-3"
      />
      <button
        disabled={busy}
        className="bg-primary text-primary-foreground rounded-xl px-4 py-3 font-semibold"
      >
        {busy ? "Saving…" : "Apply action"}
      </button>
      <p aria-live="polite" className="text-sm">
        {message}
      </p>
    </form>
  );
}

"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
export function AddDestinationForm({ planId }: { planId: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const r = await fetch(`/api/travel-plans/${planId}/items`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        type: "DESTINATION",
        resourceId: data.get("destination"),
        province: data.get("province") || null,
        district: data.get("district") || null,
        municipality: null,
        notes: data.get("notes") || null,
        plannedDate: null,
      }),
    });
    const b = await r.json();
    if (!r.ok) {
      setError(b.error?.message ?? "Unable to add destination");
      return;
    }
    form.reset();
    router.refresh();
  }
  return (
    <form
      onSubmit={submit}
      className="bg-muted grid gap-3 rounded-2xl p-4 sm:grid-cols-2"
    >
      <input
        name="destination"
        required
        placeholder="Destination, e.g. Ghandruk"
        className="rounded-xl border p-3"
      />
      <input
        name="province"
        placeholder="Province"
        className="rounded-xl border p-3"
      />
      <input
        name="district"
        placeholder="District"
        className="rounded-xl border p-3"
      />
      <input
        name="notes"
        maxLength={2000}
        placeholder="Private note"
        className="rounded-xl border p-3"
      />
      {error && (
        <p className="text-destructive text-sm sm:col-span-2">{error}</p>
      )}
      <button className="bg-primary text-primary-foreground w-fit rounded-full px-4 py-2">
        Add destination
      </button>
    </form>
  );
}

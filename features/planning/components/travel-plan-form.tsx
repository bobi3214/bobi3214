"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function TravelPlanForm({
  plan,
}: {
  plan?: {
    id: string;
    title: string;
    description: string | null;
    privateNotes: string | null;
    startDate: Date | null;
    endDate: Date | null;
    status: string;
  };
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const body = {
      title: data.get("title"),
      description: data.get("description") || null,
      privateNotes: data.get("privateNotes") || null,
      startDate: data.get("startDate") || null,
      endDate: data.get("endDate") || null,
      status: data.get("status"),
    };
    const r = await fetch(
      plan ? `/api/travel-plans/${plan.id}` : "/api/travel-plans",
      {
        method: plan ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      },
    );
    const result = await r.json();
    if (!r.ok) {
      setError(result.error?.message ?? "Unable to save plan");
      return;
    }
    router.push(`/travel-plans/${result.data.id}`);
    router.refresh();
  }
  const date = (d: Date | null) => d?.toISOString().slice(0, 10) ?? "";
  return (
    <form onSubmit={submit} className="grid gap-5">
      <label className="grid gap-2 font-semibold">
        Plan title
        <input
          name="title"
          required
          minLength={2}
          maxLength={120}
          defaultValue={plan?.title}
          className="rounded-xl border p-3"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2">
          Start date
          <input
            name="startDate"
            type="date"
            defaultValue={date(plan?.startDate ?? null)}
            className="rounded-xl border p-3"
          />
        </label>
        <label className="grid gap-2">
          End date
          <input
            name="endDate"
            type="date"
            defaultValue={date(plan?.endDate ?? null)}
            className="rounded-xl border p-3"
          />
        </label>
      </div>
      <label className="grid gap-2">
        Status
        <select
          name="status"
          defaultValue={plan?.status ?? "IDEA"}
          className="rounded-xl border p-3"
        >
          <option>IDEA</option>
          <option>PLANNING</option>
          <option>READY</option>
          <option>COMPLETED</option>
          <option>ARCHIVED</option>
        </select>
      </label>
      <label className="grid gap-2">
        Description
        <textarea
          name="description"
          maxLength={3000}
          defaultValue={plan?.description ?? ""}
          rows={5}
          className="rounded-xl border p-3"
        />
      </label>
      <label className="grid gap-2">
        Private notes
        <textarea
          name="privateNotes"
          maxLength={5000}
          defaultValue={plan?.privateNotes ?? ""}
          rows={5}
          className="rounded-xl border p-3"
        />
        <span className="text-muted-foreground text-xs">
          Visible only to you.
        </span>
      </label>
      {error && <p className="text-destructive">{error}</p>}
      <button className="bg-primary text-primary-foreground w-fit rounded-full px-6 py-3">
        Save travel plan
      </button>
    </form>
  );
}

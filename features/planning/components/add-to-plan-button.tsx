"use client";
import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
export function AddToPlanButton({
  type,
  resourceId,
}: {
  type: "LISTING" | "HOST";
  resourceId: string;
}) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const plans = useQuery({
    queryKey: ["travel-plans", "picker"],
    enabled: open,
    queryFn: async () => {
      const r = await fetch("/api/travel-plans?pageSize=50");
      return r.ok
        ? ((await r.json()).data.items as { id: string; title: string }[])
        : [];
    },
  });
  async function add(planId: string) {
    const r = await fetch(`/api/travel-plans/${planId}/items`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        type,
        resourceId,
        province: null,
        district: null,
        municipality: null,
        notes: null,
        plannedDate: null,
      }),
    });
    const b = await r.json();
    setMessage(
      r.ok ? "Added to plan." : (b.error?.message ?? "Unable to add item"),
    );
  }
  return (
    <div className="mt-3">
      <button
        onClick={() => setOpen(!open)}
        className="text-primary text-sm underline"
      >
        Add to travel plan
      </button>
      {open && (
        <div className="bg-muted mt-2 grid gap-2 rounded-xl p-3">
          {plans.data?.map((p) => (
            <button
              key={p.id}
              onClick={() => add(p.id)}
              className="bg-card rounded-lg border px-3 py-2 text-left text-sm"
            >
              {p.title}
            </button>
          ))}
          {plans.data && !plans.data.length && (
            <Link
              href="/travel-plans/new"
              className="text-primary text-sm underline"
            >
              Create a travel plan
            </Link>
          )}
          {message && <p className="text-sm">{message}</p>}
        </div>
      )}
    </div>
  );
}

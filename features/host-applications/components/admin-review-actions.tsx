"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
export function AdminReviewActions({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function act(action: "approve" | "reject") {
    const reason =
      action === "reject"
        ? window.prompt(
            "Give the applicant a clear reason (at least 10 characters):",
          )
        : null;
    if (action === "reject" && !reason) return;
    setBusy(true);
    setMessage("");
    const response = await fetch(
      `/api/admin/host-applications/${id}/${action}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: action === "reject" ? JSON.stringify({ reason }) : undefined,
      },
    );
    if (!response.ok) {
      const body = await response.json();
      setMessage(body.error?.message ?? "Review failed");
    } else router.refresh();
    setBusy(false);
  }
  return (
    <div>
      <div className="flex gap-2">
        <Button disabled={busy} onClick={() => act("approve")}>
          Approve
        </Button>
        <Button variant="outline" disabled={busy} onClick={() => act("reject")}>
          Reject
        </Button>
      </div>
      {message && <p className="text-destructive mt-2 text-sm">{message}</p>}
    </div>
  );
}

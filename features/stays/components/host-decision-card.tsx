"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function HostDecisionCard({
  requestId,
  role,
  status,
  hasQuestion,
}: {
  requestId: string;
  role: "host" | "traveler";
  status: string;
  hasQuestion?: boolean;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const mutation = useMutation({
    mutationFn: async (action: string) => {
      const needsMessage = [
        "decline",
        "clarify",
        "respond",
        "cancel",
        "report",
      ].includes(action);
      const response = await fetch(`/api/stay-requests/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          ...(action === "clarify" || action === "respond"
            ? { message }
            : needsMessage
              ? { reason: message }
              : {}),
        }),
      });
      const payload = await response.json();
      if (!response.ok)
        throw new Error(payload.error?.message ?? "Action failed");
    },
    onSuccess: () => {
      setMessage("");
      router.refresh();
    },
  });
  if (status !== "PENDING" && status !== "APPROVED") return null;
  const actions =
    role === "host"
      ? status === "PENDING"
        ? [
            ["approve", "Approve"],
            ["decline", "Decline"],
            ["clarify", "Ask a question"],
            ["report", "Report traveler"],
          ]
        : [
            ["cancel", "Cancel stay"],
            ["complete", "Mark completed"],
          ]
      : status === "PENDING"
        ? hasQuestion
          ? [
              ["respond", "Reply to host"],
              ["cancel", "Cancel request"],
            ]
          : [["cancel", "Withdraw request"]]
        : [["cancel", "Cancel trip"]];
  return (
    <div className="border-border bg-card grid gap-3 rounded-2xl border p-4">
      <label className="grid gap-1 text-sm">
        Message or reason
        <textarea
          className="border-border bg-background rounded-xl border p-3"
          rows={3}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        {actions.map(([action, label]) => (
          <Button
            key={`${action}-${label}`}
            type="button"
            variant={
              action === "approve" || action === "respond"
                ? "default"
                : "outline"
            }
            size="sm"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(action)}
          >
            {label}
          </Button>
        ))}
      </div>
      {mutation.error && (
        <p className="text-sm text-red-700 dark:text-red-300" role="alert">
          {mutation.error.message}
        </p>
      )}
    </div>
  );
}

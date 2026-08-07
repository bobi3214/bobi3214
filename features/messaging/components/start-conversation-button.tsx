"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
export function StartConversationButton({
  recipientId,
  listingId,
  stayRequestId,
  tripId,
}: {
  recipientId: string;
  listingId?: string;
  stayRequestId?: string;
  tripId?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="outline"
      className="w-full"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        const response = await fetch("/api/conversations", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            recipientId,
            listingId,
            stayRequestId,
            tripId,
          }),
        });
        const payload = await response.json();
        if (response.ok) router.push(`/messages/${payload.data.id}`);
        else setBusy(false);
      }}
    >
      <MessageCircle className="size-4" />
      {busy ? "Opening…" : "Message host"}
    </Button>
  );
}

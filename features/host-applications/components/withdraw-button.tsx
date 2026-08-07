"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
export function WithdrawButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="outline"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await fetch("/api/host-application/withdraw", { method: "POST" });
        router.refresh();
        setBusy(false);
      }}
    >
      {busy ? "Withdrawing…" : "Withdraw application"}
    </Button>
  );
}

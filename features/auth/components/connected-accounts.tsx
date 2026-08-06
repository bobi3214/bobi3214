"use client";
import axios from "axios";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function ConnectedAccounts({
  googleConnected,
  canDisconnectGoogle,
  googleConfigured,
}: {
  googleConnected: boolean;
  canDisconnectGoogle: boolean;
  googleConfigured: boolean;
}) {
  const [message, setMessage] = useState("");
  async function disconnect() {
    setMessage("Disconnecting…");
    try {
      await axios.delete("/api/settings/connected-accounts/google");
      window.location.reload();
    } catch (error) {
      setMessage(
        axios.isAxiosError(error) && error.response?.status === 409
          ? "Set and verify a password before disconnecting your only login method."
          : "Google could not be disconnected.",
      );
    }
  }
  return (
    <section className="border-border bg-card rounded-3xl border p-6 shadow-sm">
      <h2 className="font-display text-2xl font-semibold">
        Connected accounts
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">
        Connect Google only after signing in and verifying this Atithi account.
        The Google email must match your session email.
      </p>
      <div className="border-border mt-6 flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold">Google</p>
          <p className="text-muted-foreground text-sm">
            {googleConnected ? "Connected" : "Not connected"}
          </p>
        </div>
        {googleConnected ? (
          <Button
            type="button"
            variant="outline"
            onClick={disconnect}
            disabled={!canDisconnectGoogle}
          >
            {canDisconnectGoogle ? "Disconnect" : "Only login method"}
          </Button>
        ) : (
          <Button
            type="button"
            onClick={() =>
              signIn("google", { redirectTo: "/settings?connected=google" })
            }
            disabled={!googleConfigured}
          >
            Connect Google
          </Button>
        )}
      </div>
      {!googleConfigured && (
        <p className="text-destructive mt-3 text-sm">
          Google OAuth is not configured.
        </p>
      )}
      {message && (
        <p role="status" className="mt-3 text-sm">
          {message}
        </p>
      )}
    </section>
  );
}

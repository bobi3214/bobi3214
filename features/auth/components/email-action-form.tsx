"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AuthInput } from "./auth-input";

export function EmailActionForm({
  endpoint,
  button,
}: {
  endpoint: "/api/forgot-password" | "/api/resend-verification";
  button: string;
}) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setMessage("");
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const result: {
          data?: { message: string };
          error?: { message: string };
        } = await response.json();
        setMessage(
          result.data?.message ?? result.error?.message ?? "Request failed.",
        );
        setPending(false);
      }}
    >
      <AuthInput
        label="Email"
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      {message && (
        <p className="text-sm" role="status">
          {message}
        </p>
      )}
      <Button className="w-full" disabled={pending}>
        {pending ? "Sending…" : button}
      </Button>
    </form>
  );
}

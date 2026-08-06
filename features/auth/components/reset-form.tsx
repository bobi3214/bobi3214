"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "./password-input";

export function ResetForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setMessage("");
        const response = await fetch("/api/reset-password", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ token, password, passwordConfirmation }),
        });
        const result: {
          data?: { message: string };
          error?: { message: string };
        } = await response.json();
        setMessage(
          result.data?.message ?? result.error?.message ?? "Reset failed.",
        );
        setPending(false);
      }}
    >
      <PasswordInput
        label="New password"
        autoComplete="new-password"
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <PasswordInput
        label="Confirm new password"
        autoComplete="new-password"
        required
        value={passwordConfirmation}
        onChange={(event) => setPasswordConfirmation(event.target.value)}
      />
      {message && (
        <p className="text-sm" role="status">
          {message}
        </p>
      )}
      <Button className="w-full" disabled={pending || !token}>
        {pending ? "Resetting…" : "Reset password"}
      </Button>
    </form>
  );
}

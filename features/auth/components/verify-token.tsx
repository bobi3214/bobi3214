"use client";

import { useEffect, useState } from "react";

export function VerifyToken({ token }: { token: string }) {
  const [message, setMessage] = useState(
    token
      ? "Verifying your email…"
      : "Enter your email below to request a new link.",
  );
  useEffect(() => {
    if (!token) return;
    void fetch("/api/verify-email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((response) => response.json())
      .then(
        (result: { data?: { message: string }; error?: { message: string } }) =>
          setMessage(
            result.data?.message ??
              result.error?.message ??
              "Verification failed.",
          ),
      );
  }, [token]);
  return (
    <p className="mb-5 text-sm" role="status">
      {message}
    </p>
  );
}

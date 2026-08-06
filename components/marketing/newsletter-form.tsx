"use client";

import { useState } from "react";
import { z } from "zod";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const newsletterSchema = z.string().trim().email("Enter a valid email address");

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = newsletterSchema.safeParse(email);
    if (!result.success) {
      setError(
        result.error.issues[0]?.message ?? "Enter a valid email address",
      );
      setSuccess(false);
      return;
    }
    setError("");
    setSuccess(true);
    setEmail("");
  }
  return (
    <form onSubmit={submit} noValidate className="mx-auto mt-8 max-w-xl">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="newsletter-email">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="border-border bg-background text-foreground focus:ring-ring h-13 flex-1 rounded-full border px-5 transition outline-none focus:ring-2"
          aria-describedby={error ? "newsletter-error" : undefined}
        />
        <Button size="lg" type="submit">
          Keep me posted <ArrowRight className="size-4" />
        </Button>
      </div>
      {error && (
        <p
          id="newsletter-error"
          role="alert"
          className="text-primary mt-3 text-sm"
        >
          {error}
        </p>
      )}
      {success && (
        <div
          role="status"
          className="bg-secondary text-secondary-foreground mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm shadow-lg"
        >
          <CheckCircle2 className="text-accent size-4" /> You’re on the list.
          Welcome to the journey.
        </div>
      )}
    </form>
  );
}

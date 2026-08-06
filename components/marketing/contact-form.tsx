"use client";

import { useState } from "react";
import { z } from "zod";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";

const schema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  subject: z.string().trim().min(3),
  message: z.string().trim().min(10),
});
export function ContactForm() {
  const [notice, setNotice] = useState("");
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = schema.safeParse(Object.fromEntries(form));
    if (!result.success) {
      setNotice(
        "Please complete every field with a valid email and a little detail.",
      );
      return;
    }
    setNotice("Thanks—this form is a preview and has not sent your message.");
    event.currentTarget.reset();
  }
  const inputClass =
    "mt-2 w-full rounded-2xl border border-border bg-background px-4 py-3 outline-none transition focus:ring-2 focus:ring-ring";
  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="font-semibold">
          Name
          <input name="name" className={inputClass} autoComplete="name" />
        </label>
        <label className="font-semibold">
          Email
          <input
            name="email"
            type="email"
            className={inputClass}
            autoComplete="email"
          />
        </label>
      </div>
      <label className="block font-semibold">
        Subject
        <input name="subject" className={inputClass} />
      </label>
      <label className="block font-semibold">
        Message
        <textarea name="message" rows={6} className={inputClass} />
      </label>
      {notice && (
        <p role="status" className="bg-muted rounded-2xl px-4 py-3 text-sm">
          {notice}
        </p>
      )}
      <Button size="lg">
        Preview message <Send className="size-4" />
      </Button>
    </form>
  );
}

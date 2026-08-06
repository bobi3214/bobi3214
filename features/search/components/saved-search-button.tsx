"use client";

import { Bookmark } from "lucide-react";
import { useState } from "react";

export function SavedSearchButton({
  query,
  authenticated,
}: {
  query: Record<string, string>;
  authenticated: boolean;
}) {
  const [message, setMessage] = useState("");
  async function save() {
    if (!authenticated) return setMessage("Sign in to save searches.");
    const name = window.prompt(
      "Name this search",
      query.q || query.city || query.province || "Nepal discovery",
    );
    if (!name) return;
    const response = await fetch("/api/saved-searches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, query }),
    });
    setMessage(response.ok ? "Search saved." : "Could not save this search.");
  }
  return (
    <div>
      <button
        type="button"
        onClick={save}
        className="border-border bg-card flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold"
      >
        <Bookmark className="size-4" /> Save search
      </button>
      {message && (
        <p className="text-muted-foreground mt-1 text-xs" role="status">
          {message}
        </p>
      )}
    </div>
  );
}

"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";

type Suggestions = {
  locations: string[];
  listings: { title: string; slug: string }[];
  hosts: { username: string | null; name: string | null }[];
};

export function SearchBar({
  value,
  onChange,
  onSubmit,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}) {
  const [suggestions, setSuggestions] = useState<Suggestions | null>(null);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (value.trim().length < 2) return setSuggestions(null);
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      const response = await fetch(
        `/api/search/suggestions?q=${encodeURIComponent(value.trim())}`,
        { signal: controller.signal },
      );
      if (response.ok) setSuggestions((await response.json()).data);
    }, 300);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [value]);
  const labels = suggestions
    ? [
        ...suggestions.locations,
        ...suggestions.listings.map((item) => item.title),
        ...suggestions.hosts
          .map((item) =>
            item.username ? `@${item.username}` : (item.name ?? ""),
          )
          .filter(Boolean),
      ].slice(0, 8)
    : [];
  return (
    <div className="relative flex-1">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setFocused(false);
          onSubmit();
        }}
        className="border-border bg-card flex rounded-2xl border p-1 shadow-sm"
      >
        <label className="sr-only" htmlFor="discovery-search">
          Search Nepal
        </label>
        <input
          id="discovery-search"
          value={value}
          onFocus={() => setFocused(true)}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Search a place, host, or homestay"
          className="min-w-0 flex-1 bg-transparent px-4 py-3 outline-none"
          autoComplete="off"
        />
        <button
          className="bg-primary text-primary-foreground rounded-xl px-4"
          aria-label="Search"
        >
          <Search className="size-5" />
        </button>
      </form>
      {focused && labels.length > 0 && (
        <div className="border-border bg-card absolute z-[1001] mt-2 w-full rounded-2xl border p-2 shadow-xl">
          {labels.map((label) => (
            <button
              key={label}
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                onChange(label.replace(/^@/, ""));
                setFocused(false);
              }}
              className="hover:bg-muted block w-full rounded-xl px-3 py-2 text-left text-sm"
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

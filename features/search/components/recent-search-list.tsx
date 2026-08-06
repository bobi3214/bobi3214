"use client";

import { History, Trash2 } from "lucide-react";

export type RecentItem = {
  id: string;
  label: string;
  query: Record<string, unknown>;
};
export function RecentSearchList({
  items,
  onRepeat,
  onClear,
}: {
  items: RecentItem[];
  onRepeat: (query: Record<string, unknown>) => void;
  onClear: () => void;
}) {
  if (!items.length) return null;
  return (
    <section className="border-border border-t pt-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold">
          <History className="size-4" />
          Recent searches
        </h2>
        <button
          onClick={onClear}
          className="text-muted-foreground flex items-center gap-1 text-xs"
        >
          <Trash2 className="size-3" />
          Clear
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onRepeat(item.query)}
            className="bg-muted rounded-full px-3 py-1.5 text-sm"
          >
            {item.label}
          </button>
        ))}
      </div>
    </section>
  );
}

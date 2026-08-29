"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
export function SavedSearchesView() {
  const router = useRouter();
  const client = useQueryClient();
  const q = useQuery({
    queryKey: ["saved-searches"],
    queryFn: async () => {
      const r = await fetch("/api/saved-searches");
      if (!r.ok) throw new Error("Unavailable");
      return (await r.json()).data as {
        id: string;
        name: string;
        query: Record<string, string>;
      }[];
    },
  });
  async function run(item: { id: string; query: Record<string, string> }) {
    await fetch(`/api/saved-searches/${item.id}`, { method: "POST" });
    router.push(`/search?${new URLSearchParams(item.query)}`);
  }
  async function remove(id: string) {
    await fetch(`/api/saved-searches/${id}`, { method: "DELETE" });
    await client.invalidateQueries({ queryKey: ["saved-searches"] });
  }
  return (
    <div className="grid gap-4">
      {q.data?.map((item) => (
        <article
          key={item.id}
          className="border-border bg-card flex items-center justify-between rounded-2xl border p-5"
        >
          <h2 className="font-semibold">{item.name}</h2>
          <div className="flex gap-3">
            <button
              onClick={() => run(item)}
              className="text-primary underline"
            >
              Run
            </button>
            <button
              onClick={() => remove(item.id)}
              className="text-destructive underline"
            >
              Delete
            </button>
          </div>
        </article>
      ))}
      {q.data && !q.data.length && (
        <p className="bg-muted rounded-2xl p-6">
          Save a search from Explore to return to it later.
        </p>
      )}
    </div>
  );
}

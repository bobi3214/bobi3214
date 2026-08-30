"use client";
import { Heart } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
type State = { saved: boolean; id: string | null };
export function SaveButton({
  type,
  resourceId,
  compact = false,
}: {
  type: "LISTING" | "HOST";
  resourceId: string;
  compact?: boolean;
}) {
  const client = useQueryClient();
  const key = ["wishlist-state", type, resourceId] as const;
  const state = useQuery<State>({
    queryKey: key,
    queryFn: async () => {
      const q =
        type === "LISTING" ? `listingId=${resourceId}` : `hostId=${resourceId}`;
      const r = await fetch(`/api/wishlist/state?${q}`);
      return r.ok ? (await r.json()).data : { saved: false, id: null };
    },
  });
  const mutation = useMutation<
    State,
    Error,
    void,
    { previous: State | undefined }
  >({
    mutationFn: async () => {
      const current = state.data;
      if (current?.saved && current.id) {
        const r = await fetch(`/api/wishlist/${current.id}`, {
          method: "DELETE",
        });
        if (!r.ok) throw new Error("Unable to remove saved item");
        return { saved: false, id: null };
      }
      const r = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ type, resourceId }),
      });
      const b = await r.json();
      if (!r.ok) throw new Error(b.error?.message ?? "Unable to save item");
      return { saved: true, id: b.data.id };
    },
    onMutate: async () => {
      await client.cancelQueries({ queryKey: key });
      const previous = client.getQueryData<State>(key);
      client.setQueryData<State>(key, {
        saved: !state.data?.saved,
        id: state.data?.id ?? null,
      });
      return { previous };
    },
    onError: (_, __, ctx) => client.setQueryData(key, ctx?.previous),
    onSuccess: (data) => client.setQueryData(key, data),
    onSettled: () => {
      void client.invalidateQueries({ queryKey: ["wishlist"] });
    },
  });
  return (
    <button
      type="button"
      disabled={mutation.isPending || state.isLoading}
      onClick={() => mutation.mutate()}
      className={`border-border bg-card inline-flex items-center gap-2 rounded-full border text-sm ${compact ? "size-10 justify-center p-0" : "px-3 py-2"}`}
      aria-pressed={Boolean(state.data?.saved)}
    >
      <Heart
        className={`size-4 ${state.data?.saved ? "fill-rose-500 text-rose-500" : ""}`}
      />
      {!compact && (state.data?.saved ? "Saved" : "Save")}
    </button>
  );
}

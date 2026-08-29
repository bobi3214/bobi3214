"use client";
import Image from "next/image";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AddToPlanButton } from "@/features/planning/components/add-to-plan-button";
import { StartConversationButton } from "@/features/messaging/components/start-conversation-button";
type Item = {
  id: string;
  listing: null | {
    id: string;
    slug: string;
    title: string;
    city: string;
    district: string | null;
    province: string | null;
    averageRating: number | null;
    reviewCount: number;
  };
  host: null | {
    id: string;
    name: string | null;
    username: string | null;
    image: string | null;
    profile: null | {
      profilePhoto: string | null;
      city: string | null;
      district: string | null;
      province: string | null;
      hostRating: number | null;
      hostReviewCount: number;
    };
  };
};
export function WishlistView({
  type = "ALL",
}: {
  type?: "ALL" | "LISTING" | "HOST";
}) {
  const client = useQueryClient();
  const [sort, setSort] = useState("recent");
  const query = useQuery<{ items: Item[] }>({
    queryKey: ["wishlist", type, sort],
    queryFn: async () => {
      const r = await fetch(`/api/wishlist?type=${type}&sort=${sort}`);
      if (!r.ok) throw new Error("Wishlist unavailable");
      return (await r.json()).data;
    },
  });
  async function remove(id: string) {
    await fetch(`/api/wishlist/${id}`, { method: "DELETE" });
    await client.invalidateQueries({ queryKey: ["wishlist"] });
  }
  if (query.isLoading) return <p>Loading saved items…</p>;
  const items = query.data?.items ?? [];
  const sortControl = (
    <label className="mb-4 flex items-center gap-2 text-sm">
      Sort
      <select
        value={sort}
        onChange={(event) => setSort(event.target.value)}
        className="rounded-lg border p-2"
      >
        <option value="recent">Recently saved</option>
        <option value="oldest">Oldest saved</option>
        {type !== "ALL" && <option value="rating">Highest rated</option>}
        {type !== "ALL" && <option value="alphabetical">Alphabetical</option>}
      </select>
    </label>
  );
  if (!items.length)
    return (
      <>
        {sortControl}
        <div className="bg-muted rounded-3xl p-8">
          <h2 className="font-display text-2xl font-semibold">
            Nothing saved yet
          </h2>
          <p className="text-muted-foreground mt-2">
            Explore hosts across Nepal and save places you would like to visit.
          </p>
          <Link
            href="/explore"
            className="text-primary mt-4 inline-block font-semibold"
          >
            Explore Nepal →
          </Link>
        </div>
      </>
    );
  return (
    <>
      {sortControl}
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <article
            key={item.id}
            className="border-border bg-card rounded-3xl border p-5"
          >
            {item.listing ? (
              <>
                <h2 className="font-display text-xl font-semibold">
                  <Link href={`/listings/${item.listing.slug}`}>
                    {item.listing.title}
                  </Link>
                </h2>
                <p className="text-muted-foreground text-sm">
                  {[
                    item.listing.city,
                    item.listing.district,
                    item.listing.province,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                <p className="mt-2 text-sm">
                  ★ {item.listing.averageRating ?? "New"} (
                  {item.listing.reviewCount})
                </p>
              </>
            ) : item.host ? (
              <>
                <div className="flex gap-3">
                  {(item.host.profile?.profilePhoto || item.host.image) && (
                    <Image
                      src={
                        item.host.profile?.profilePhoto || item.host.image || ""
                      }
                      alt=""
                      width={48}
                      height={48}
                      className="size-12 rounded-full object-cover"
                    />
                  )}
                  <div>
                    <h2 className="font-display text-xl font-semibold">
                      <Link href={`/u/${item.host.username}`}>
                        {item.host.name || item.host.username}
                      </Link>
                    </h2>
                    <p className="text-muted-foreground text-sm">
                      {[
                        item.host.profile?.city,
                        item.host.profile?.district,
                        item.host.profile?.province,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-sm">
                  ★ {item.host.profile?.hostRating ?? "New"} (
                  {item.host.profile?.hostReviewCount ?? 0})
                </p>
              </>
            ) : null}
            {item.listing ? (
              <AddToPlanButton type="LISTING" resourceId={item.listing.id} />
            ) : item.host ? (
              <AddToPlanButton type="HOST" resourceId={item.host.id} />
            ) : null}
            {item.host && (
              <div className="mt-3">
                <StartConversationButton recipientId={item.host.id} />
              </div>
            )}
            <button
              onClick={() => remove(item.id)}
              className="text-destructive mt-4 text-sm underline"
            >
              Remove
            </button>
          </article>
        ))}
      </div>
    </>
  );
}

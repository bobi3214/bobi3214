"use client";

import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { LocateFixed, Map, SlidersHorizontal, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { FilterSidebar, type FilterValues } from "./filter-sidebar";
import { LazyMap } from "./lazy-map";
import { RecentSearchList, type RecentItem } from "./recent-search-list";
import { SavedSearchButton } from "./saved-search-button";
import { SearchBar } from "./search-bar";
import { SearchResultGrid } from "./search-result-grid";
import { EmptySearchState, SearchSkeleton } from "./search-states";
import type { SearchResponse } from "../types";

function compact(values: FilterValues) {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== ""),
  );
}
function paramsFor(values: FilterValues, page?: number) {
  const params = new URLSearchParams(compact(values));
  if (page) params.set("page", String(page));
  return params;
}

export function DiscoveryExplorer({
  initialFilters,
  authenticated,
  mapOnly = false,
}: {
  initialFilters: FilterValues;
  authenticated: boolean;
  mapOnly?: boolean;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<FilterValues>(initialFilters);
  const [applied, setApplied] = useState<FilterValues>(initialFilters);
  const [mobileFilters, setMobileFilters] = useState(false);
  const serialized = useMemo(() => paramsFor(applied).toString(), [applied]);
  const results = useInfiniteQuery({
    queryKey: ["discovery", serialized],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const response = await fetch(
        `/api/search?${paramsFor(applied, pageParam)}`,
      );
      if (!response.ok) throw new Error("Search unavailable");
      return (await response.json()).data as SearchResponse;
    },
    getNextPageParam: (last) =>
      last.pagination.hasMore ? last.pagination.page + 1 : undefined,
    staleTime: 60_000,
  });
  const saved = useQuery({
    queryKey: ["saved-searches"],
    enabled: authenticated,
    queryFn: async () => {
      const response = await fetch("/api/saved-searches");
      return response.ok
        ? ((await response.json()).data as {
            id: string;
            name: string;
            query: Record<string, unknown>;
          }[])
        : [];
    },
  });
  const recent = useQuery({
    queryKey: ["recent-searches"],
    enabled: authenticated,
    queryFn: async () => {
      const response = await fetch("/api/recent-searches");
      return response.ok ? ((await response.json()).data as RecentItem[]) : [];
    },
  });
  const items = results.data?.pages.flatMap((page) => page.items) ?? [];
  const total = results.data?.pages[0]?.pagination.total ?? 0;

  function apply(next = filters, record = true) {
    const clean = compact(next) as FilterValues;
    setFilters(clean);
    setApplied(clean);
    router.replace(`${mapOnly ? "/map" : "/search"}?${paramsFor(clean)}`, {
      scroll: false,
    });
    if (authenticated && record && Object.keys(clean).length)
      void fetch("/api/recent-searches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label:
            clean.q ||
            clean.city ||
            clean.district ||
            clean.province ||
            "Filtered Nepal stays",
          query: clean,
        }),
      }).then(() =>
        queryClient.invalidateQueries({ queryKey: ["recent-searches"] }),
      );
    setMobileFilters(false);
  }
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      if ((filters.q ?? "") !== (applied.q ?? "")) apply(filters, false);
    }, 450);
    return () => window.clearTimeout(timeout);
    // Only the text query is intentionally debounced.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.q]);
  function locate() {
    navigator.geolocation?.getCurrentPosition(
      ({ coords }) =>
        apply({
          ...filters,
          latitude: String(coords.latitude),
          longitude: String(coords.longitude),
          radius: filters.radius || "10",
        }),
      () => undefined,
      { maximumAge: 300_000, timeout: 8_000 },
    );
  }
  async function removeSaved(id: string) {
    await fetch(`/api/saved-searches/${id}`, { method: "DELETE" });
    await queryClient.invalidateQueries({ queryKey: ["saved-searches"] });
  }
  async function clearRecent() {
    await fetch("/api/recent-searches", { method: "DELETE" });
    await queryClient.invalidateQueries({ queryKey: ["recent-searches"] });
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {!mapOnly && (
        <header className="max-w-3xl">
          <p className="text-primary text-sm font-bold tracking-[.16em] uppercase">
            Find your welcome
          </p>
          <h1 className="font-display mt-2 text-4xl font-semibold sm:text-5xl">
            Explore stays across Nepal
          </h1>
          <p className="text-muted-foreground mt-3 text-lg">
            Search real published homes, then refine by place, language,
            amenities and travel context.
          </p>
        </header>
      )}
      <div className="border-border bg-card sticky top-20 z-30 flex flex-wrap gap-3 rounded-2xl border p-3 shadow-sm">
        <SearchBar
          value={filters.q ?? ""}
          onChange={(q) => setFilters((old) => ({ ...old, q }))}
          onSubmit={() => apply()}
        />
        <button
          onClick={() => setMobileFilters(true)}
          className="border-border bg-card rounded-xl border px-4 lg:hidden"
          aria-label="Open filters"
        >
          <SlidersHorizontal />
        </button>
        <button
          onClick={locate}
          className="border-border bg-card flex items-center gap-2 rounded-xl border px-4 text-sm font-semibold"
        >
          <LocateFixed className="size-4" />
          Near me
        </button>
        <SavedSearchButton
          query={compact(applied)}
          authenticated={authenticated}
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <div
          className={`${mobileFilters ? "fixed inset-0 z-[1100] overflow-auto bg-black/40 p-4" : "hidden"} lg:static lg:block lg:bg-transparent lg:p-0`}
        >
          <div className="relative">
            <button
              onClick={() => setMobileFilters(false)}
              className="absolute top-4 right-4 z-10 lg:hidden"
              aria-label="Close filters"
            >
              <X />
            </button>
            <div className="lg:sticky lg:top-40">
              <FilterSidebar
                filters={filters}
                onChange={(key, value) =>
                  setFilters((old) => ({ ...old, [key]: value }))
                }
                onApply={() => apply()}
              />
            </div>
          </div>
        </div>
        <div className="grid min-w-0 gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-muted-foreground text-sm">
              <strong className="text-foreground">{total}</strong> Nepal stays
              found
            </p>
            <div className="flex gap-2">
              <label className="sr-only" htmlFor="sort">
                Sort results
              </label>
              <select
                id="sort"
                value={filters.sort ?? "relevance"}
                onChange={(event) => {
                  const next = { ...filters, sort: event.target.value };
                  setFilters(next);
                  apply(next);
                }}
                className="border-border bg-card rounded-xl border px-3 py-2 text-sm"
              >
                <option value="relevance">Most relevant</option>
                <option value="recent">Recently added</option>
                <option value="views">Most viewed</option>
                <option value="rating">Highest rated</option>
                <option value="reviews">Most reviewed</option>
                <option value="alphabetical">Alphabetical</option>
              </select>
              {!mapOnly && (
                <a
                  href={`/map?${serialized}`}
                  className="border-border bg-card flex items-center gap-2 rounded-xl border px-3 text-sm"
                >
                  <Map className="size-4" />
                  Map
                </a>
              )}
            </div>
          </div>
          {mapOnly && <LazyMap listings={items} />}
          {results.isPending ? (
            <SearchSkeleton />
          ) : results.isError ? (
            <div className="bg-muted rounded-3xl p-8">
              Search is temporarily unavailable.
            </div>
          ) : items.length ? (
            <>
              <SearchResultGrid listings={items} />
              {results.hasNextPage && (
                <button
                  disabled={results.isFetchingNextPage}
                  onClick={() => results.fetchNextPage()}
                  className="border-border mx-auto rounded-xl border px-5 py-3 font-semibold disabled:opacity-50"
                >
                  {results.isFetchingNextPage ? "Loading…" : "Load more stays"}
                </button>
              )}
            </>
          ) : (
            <EmptySearchState />
          )}
        </div>
      </div>
      {authenticated && (
        <div className="grid gap-6 md:grid-cols-2">
          <RecentSearchList
            items={recent.data ?? []}
            onRepeat={(query) =>
              apply(
                Object.fromEntries(
                  Object.entries(query).map(([key, value]) => [
                    key,
                    String(value),
                  ]),
                ),
              )
            }
            onClear={clearRecent}
          />
          {saved.data?.length ? (
            <section className="border-border border-t pt-5">
              <h2 className="font-semibold">Saved searches</h2>
              <div className="mt-3 grid gap-2">
                {saved.data.map((item) => (
                  <div
                    key={item.id}
                    className="bg-muted flex items-center justify-between rounded-xl p-3"
                  >
                    <button
                      onClick={() =>
                        apply(
                          Object.fromEntries(
                            Object.entries(item.query).map(([key, value]) => [
                              key,
                              String(value),
                            ]),
                          ),
                        )
                      }
                      className="text-left text-sm font-medium"
                    >
                      {item.name}
                    </button>
                    <button
                      onClick={() => removeSaved(item.id)}
                      className="text-muted-foreground text-xs"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}

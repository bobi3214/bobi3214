"use client";

import dynamic from "next/dynamic";
import type { SearchListing } from "../types";

const MapView = dynamic(() => import("./map-view"), {
  ssr: false,
  loading: () => (
    <div
      className="bg-muted h-[560px] animate-pulse rounded-3xl"
      aria-label="Loading map"
    />
  ),
});
export function LazyMap({
  listings,
  className,
}: {
  listings: SearchListing[];
  className?: string;
}) {
  return <MapView listings={listings} className={className} />;
}

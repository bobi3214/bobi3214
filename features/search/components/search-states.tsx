import { MapPinOff } from "lucide-react";

export function EmptySearchState() {
  return (
    <div className="border-border bg-card rounded-3xl border p-10 text-center">
      <MapPinOff className="text-muted-foreground mx-auto size-10" />
      <h2 className="font-display mt-3 text-2xl font-semibold">
        No stays found
      </h2>
      <p className="text-muted-foreground mt-1">
        Try a wider area or remove one of your filters.
      </p>
    </div>
  );
}
export function SearchSkeleton() {
  return (
    <div
      className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
      aria-label="Loading search results"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="bg-muted h-96 animate-pulse rounded-3xl" />
      ))}
    </div>
  );
}

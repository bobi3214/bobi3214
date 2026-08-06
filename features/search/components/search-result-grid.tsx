import { ListingCard } from "@/features/listings/components/listing-card";
import type { SearchListing } from "../types";

export function SearchResultGrid({ listings }: { listings: SearchListing[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
}

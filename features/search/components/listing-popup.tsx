import Image from "next/image";
import Link from "next/link";
import type { SearchListing } from "../types";

export function ListingPopup({ listing }: { listing: SearchListing }) {
  return (
    <div className="w-52">
      <div className="bg-muted relative mb-2 aspect-[16/9] overflow-hidden rounded-lg">
        {listing.photo && (
          <Image
            src={listing.photo.url}
            alt={listing.photo.altText ?? listing.title}
            fill
            className="object-cover"
            sizes="208px"
          />
        )}
      </div>
      <strong className="block leading-tight">{listing.title}</strong>
      <span className="text-muted-foreground text-xs">
        {listing.city}
        {listing.district ? `, ${listing.district}` : ""}
      </span>
      <Link
        href={`/listings/${listing.slug}`}
        className="text-primary mt-2 block text-sm font-semibold"
      >
        View listing →
      </Link>
    </div>
  );
}

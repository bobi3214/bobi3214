import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Languages, MapPin, Star, Users } from "lucide-react";
import { SaveButton } from "@/features/wishlist/components/save-button";
export function ListingCard({
  listing,
}: {
  listing: {
    id?: string;
    slug: string;
    title: string;
    summary?: string | null;
    type: string;
    city: string;
    district?: string | null;
    province?: string | null;
    maximumGuests: number;
    photos?: { url: string; altText?: string | null }[];
    photo?: { url: string; altText?: string | null } | null;
    amenities?: { name: string; slug: string }[];
    languages?: { name: string; code: string }[];
    availabilityStatus?: string;
    host?: {
      name: string | null;
      username: string | null;
      avatar: string | null;
      verified: boolean;
    };
    rating?: number | null;
    reviewCount?: number;
    distanceKm?: number | null;
  };
}) {
  const photo = listing.photo ?? listing.photos?.[0];
  return (
    <article className="border-border bg-card overflow-hidden rounded-3xl border shadow-sm">
      <Link href={`/listings/${listing.slug}`} className="block">
        <div className="bg-muted relative aspect-[4/3]">
          {photo && (
            <Image
              src={photo.url}
              alt={photo.altText ?? listing.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          )}
        </div>
        <div className="grid gap-2 p-5">
          <span className="text-primary text-xs font-semibold">
            {listing.type.replaceAll("_", " ")}
          </span>
          <h2 className="font-display text-xl font-semibold">
            {listing.title}
          </h2>
          {listing.host && (
            <div className="flex items-center gap-2 text-sm">
              {listing.host.avatar ? (
                <Image
                  src={listing.host.avatar}
                  alt=""
                  width={28}
                  height={28}
                  className="size-7 rounded-full object-cover"
                />
              ) : (
                <span className="bg-muted grid size-7 place-items-center rounded-full text-xs font-bold">
                  {(listing.host.name ?? listing.host.username ?? "A")
                    .slice(0, 1)
                    .toUpperCase()}
                </span>
              )}
              <span>
                {listing.host.name ?? listing.host.username ?? "Atithi host"}
              </span>
              {listing.host.verified && (
                <BadgeCheck
                  className="text-primary size-4"
                  aria-label="Verified host"
                />
              )}
            </div>
          )}
          {listing.summary && (
            <p className="text-muted-foreground line-clamp-2 text-sm">
              {listing.summary}
            </p>
          )}
          <p className="text-muted-foreground flex items-center gap-1 text-sm">
            <MapPin className="size-4" />
            {[listing.city, listing.district, listing.province, "Nepal"]
              .filter(Boolean)
              .join(", ")}
          </p>
          {listing.languages?.length ? (
            <p className="text-muted-foreground flex items-center gap-1 text-sm">
              <Languages className="size-4" />
              {listing.languages
                .slice(0, 3)
                .map(({ name }) => name)
                .join(", ")}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {listing.rating !== undefined && (
              <span className="flex items-center gap-1">
                <Star className="size-3 fill-current" />
                {listing.rating ?? "New"} ({listing.reviewCount ?? 0})
              </span>
            )}
            {listing.availabilityStatus && (
              <span className="bg-muted rounded-full px-2 py-1">
                {listing.availabilityStatus.replaceAll("_", " ")}
              </span>
            )}
            {listing.distanceKm !== null &&
              listing.distanceKm !== undefined && (
                <span>{listing.distanceKm} km away</span>
              )}
          </div>
          {listing.amenities?.length ? (
            <p className="text-muted-foreground line-clamp-1 text-xs">
              {listing.amenities
                .slice(0, 4)
                .map(({ name }) => name)
                .join(" · ")}
            </p>
          ) : null}
          <p className="text-muted-foreground flex items-center gap-1 text-sm">
            <Users className="size-4" />
            Up to {listing.maximumGuests} guests
          </p>
        </div>
      </Link>
      {listing.id && (
        <div className="px-5 pb-5">
          <SaveButton type="LISTING" resourceId={listing.id} />
        </div>
      )}
    </article>
  );
}

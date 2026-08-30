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
    <article className="group border-border bg-card overflow-hidden rounded-3xl border shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg motion-reduce:transform-none">
      <div className="relative">
        <Link href={`/listings/${listing.slug}`} className="block">
          <div className="bg-muted relative aspect-[4/3] overflow-hidden">
            {photo ? (
              <Image
                src={photo.url}
                alt={photo.altText ?? listing.title}
                fill
                className="object-cover transition duration-700 group-hover:scale-105 motion-reduce:transform-none"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              />
            ) : (
              <div className="text-muted-foreground grid h-full place-items-center text-sm">
                Photos coming soon
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/40 to-transparent" />
          </div>
        </Link>
        {listing.id && (
          <div className="absolute top-3 right-3 rounded-full bg-white/90 p-1 shadow-sm backdrop-blur dark:bg-black/70">
            <SaveButton type="LISTING" resourceId={listing.id} compact />
          </div>
        )}
      </div>
      <Link href={`/listings/${listing.slug}`} className="block p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-primary text-xs font-bold tracking-wide uppercase">
              {listing.type.replaceAll("_", " ")}
            </p>
            <h2 className="font-display mt-1 line-clamp-1 text-xl font-semibold">
              {listing.title}
            </h2>
          </div>
          {listing.rating !== undefined && (
            <span className="flex shrink-0 items-center gap-1 text-sm font-semibold">
              <Star className="size-4 fill-amber-400 text-amber-400" />
              {listing.rating ?? "New"}
            </span>
          )}
        </div>
        <p className="text-muted-foreground mt-2 flex items-center gap-1.5 text-sm">
          <MapPin className="size-4 shrink-0" />
          {[listing.city, listing.province].filter(Boolean).join(", ")}
        </p>
        {listing.host && (
          <div className="mt-4 flex items-center gap-2 text-sm">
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
            <span className="truncate">
              Hosted by{" "}
              {listing.host.name ?? listing.host.username ?? "Atithi host"}
            </span>
            {listing.host.verified && (
              <BadgeCheck
                className="text-primary size-4 shrink-0"
                aria-label="Verified host"
              />
            )}
          </div>
        )}
        <div className="text-muted-foreground mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-4 text-xs">
          <span className="flex items-center gap-1">
            <Users className="size-3.5" /> Up to {listing.maximumGuests}
          </span>
          {listing.languages?.length ? (
            <span className="flex items-center gap-1">
              <Languages className="size-3.5" />
              {listing.languages
                .slice(0, 2)
                .map((x) => x.name)
                .join(", ")}
            </span>
          ) : null}
          {listing.reviewCount !== undefined && (
            <span>{listing.reviewCount} reviews</span>
          )}
        </div>
      </Link>
    </article>
  );
}

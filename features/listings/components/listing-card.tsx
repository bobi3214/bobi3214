import Image from "next/image";
import Link from "next/link";
import { MapPin, Users } from "lucide-react";
export function ListingCard({
  listing,
}: {
  listing: {
    slug: string;
    title: string;
    summary?: string | null;
    type: string;
    city: string;
    district?: string | null;
    province?: string | null;
    maximumGuests: number;
    photos?: { url: string; altText?: string | null }[];
  };
}) {
  const photo = listing.photos?.[0];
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
          <p className="text-muted-foreground flex items-center gap-1 text-sm">
            <Users className="size-4" />
            Up to {listing.maximumGuests} guests
          </p>
        </div>
      </Link>
    </article>
  );
}

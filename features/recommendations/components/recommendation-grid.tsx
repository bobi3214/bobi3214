import Image from "next/image";
import Link from "next/link";
export type RecommendationItem = {
  listing: {
    id: string;
    slug: string;
    title: string;
    summary: string | null;
    type: string;
    province: string | null;
    district: string | null;
    city: string;
    maximumGuests: number;
    photo: { url: string; altText: string | null } | null;
    rating: number | null;
    reviewCount: number;
    host: {
      name: string | null;
      username: string | null;
      avatar: string | null;
    };
  };
  match: { score: number; level: string; label: string; reasons: string[] };
  profileIncomplete: boolean;
};
export function RecommendationCard({ item }: { item: RecommendationItem }) {
  return (
    <article className="border-border bg-card overflow-hidden rounded-3xl border">
      <div className="bg-muted relative aspect-[4/3]">
        {item.listing.photo && (
          <Image
            src={item.listing.photo.url}
            alt={item.listing.photo.altText ?? item.listing.title}
            fill
            className="object-cover"
          />
        )}
      </div>
      <div className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-semibold">
              {item.listing.title}
            </h3>
            <p className="text-muted-foreground text-sm">
              {item.listing.city}, {item.listing.province} ·{" "}
              {item.listing.host.name ?? "Atithi host"}
            </p>
          </div>
          <span
            className="bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold"
            aria-label={`${item.match.score} percent, ${item.match.label}`}
          >
            {item.match.score}% · {item.match.label}
          </span>
        </div>
        <ul className="text-muted-foreground space-y-1 text-sm">
          {item.match.reasons.slice(0, 3).map((r) => (
            <li key={r}>✓ {r}</li>
          ))}
        </ul>
        <p className="text-sm">
          {item.listing.rating
            ? `${item.listing.rating.toFixed(1)} rating · ${item.listing.reviewCount} reviews`
            : "New listing"}
        </p>
        <div className="flex gap-3">
          <Link
            className="bg-primary text-primary-foreground rounded-full px-4 py-2 text-sm font-semibold"
            href={`/listings/${item.listing.slug}`}
          >
            View listing
          </Link>
          <Link
            className="border-border rounded-full border px-4 py-2 text-sm"
            href="/wishlist"
          >
            Save options
          </Link>
        </div>
      </div>
    </article>
  );
}
export function RecommendationGrid({ items }: { items: RecommendationItem[] }) {
  if (!items.length)
    return (
      <div className="bg-muted rounded-3xl p-6">
        <p>We do not have enough eligible stays for this context yet.</p>
        <Link href="/explore" className="text-primary mt-2 inline-block">
          Explore Nepal →
        </Link>
      </div>
    );
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {items.map((i) => (
        <RecommendationCard key={i.listing.id} item={i} />
      ))}
    </div>
  );
}

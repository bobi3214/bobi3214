import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { buttonVariants } from "@/components/ui/button";
import { ListingGallery } from "@/features/listings/components/listing-gallery";
import { StartConversationButton } from "@/features/messaging/components/start-conversation-button";
import { listListingReviews } from "@/features/reviews/services/review-service";
import { ReviewCard } from "@/features/reviews/components/review-card";
import { SaveButton } from "@/features/wishlist/components/save-button";
import {
  similarListings,
  compatibility,
} from "@/features/recommendations/services/recommendation-service";
import { RecommendationGrid } from "@/features/recommendations/components/recommendation-grid";
import { listingReviewSummary } from "@/features/review-intelligence/services/review-intelligence-service";
import { ReviewSummary } from "@/features/review-intelligence/components/review-summary";
import {
  publicListing,
  recordListingView,
} from "@/features/listings/services/listing-service";
async function load(slug: string) {
  return publicListing(slug);
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const listing = await load((await params).slug);
  if (!listing)
    return {
      title: "Listing unavailable",
      robots: { index: false, follow: false },
    };
  const description = listing.summary ?? listing.description.slice(0, 155);
  const seoTitle = listing.title
    .toLowerCase()
    .includes(listing.city.toLowerCase())
    ? listing.title
    : `${listing.title} in ${listing.city}`;
  return {
    title: seoTitle,
    robots: { index: true, follow: true },
    description,
    alternates: { canonical: `/listings/${listing.slug}` },
    openGraph: {
      title: seoTitle,
      description,
      images: listing.photos[0]?.url
        ? [listing.photos[0].url]
        : ["/og-phase4.png"],
    },
    twitter: { card: "summary_large_image", title: listing.title, description },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const listing = await load((await params).slug);
  if (!listing) notFound();
  await recordListingView(listing.id);
  const reviews = await listListingReviews(listing.id, {
    page: 1,
    pageSize: 6,
    sort: "newest",
  });
  const session = await auth();
  const [similar, reviewIntelligence, match] = await Promise.all([
    similarListings(listing.id, listing.city, listing.type),
    listingReviewSummary(listing.slug),
    session?.user?.id
      ? compatibility(session.user.id, listing.slug, { guests: 1, limit: 8 })
      : null,
  ]);
  const location = [listing.city, listing.district, listing.province, "Nepal"]
    .filter(Boolean)
    .join(", ");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Accommodation",
    name: listing.title,
    description: listing.summary ?? listing.description,
    address: {
      "@type": "PostalAddress",
      addressLocality: listing.city,
      addressRegion: listing.province,
      addressCountry: "NP",
    },
    ...(reviews.summary.average && reviews.summary.count > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(reviews.summary.average),
            reviewCount: reviews.summary.count,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    occupancy: {
      "@type": "QuantitativeValue",
      maxValue: listing.maximumGuests,
    },
  };
  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-5 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <header>
        <p className="text-primary text-sm font-semibold">
          {listing.type.replaceAll("_", " ")}
        </p>
        <h1 className="font-display text-4xl font-semibold">{listing.title}</h1>
        <p className="text-muted-foreground mt-2">{location}</p>
        {session?.user?.id && (
          <div className="mt-3">
            <SaveButton type="LISTING" resourceId={listing.id} />
          </div>
        )}
      </header>
      <ListingGallery title={listing.title} photos={listing.photos} />
      {reviewIntelligence && <ReviewSummary data={reviewIntelligence} />}
      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-8">
          <section>
            <h2 className="font-display text-2xl font-semibold">
              About this home
            </h2>
            <p className="text-muted-foreground mt-3 whitespace-pre-line">
              {listing.description}
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl font-semibold">Amenities</h2>
            <ul className="mt-3 grid grid-cols-2 gap-2">
              {listing.amenities.map(({ amenity }) => (
                <li key={amenity.id}>{amenity.name}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="font-display text-2xl font-semibold">House rules</h2>
            <ul className="mt-3 grid gap-2">
              {listing.rules.map((rule) => (
                <li key={rule.id}>{rule.rule}</li>
              ))}
            </ul>
          </section>{" "}
          <section>
            <h2 className="font-display text-2xl font-semibold">
              Verified-stay reviews · {reviews.summary.count}
            </h2>
            {reviews.summary.average && (
              <p className="text-muted-foreground mt-1">
                Average {Number(reviews.summary.average).toFixed(1)} / 5
              </p>
            )}
            <div className="mt-4 grid gap-4">
              {reviews.items.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
              {!reviews.items.length && (
                <p className="text-muted-foreground">No reviews yet.</p>
              )}
            </div>
          </section>
        </div>
        <aside className="border-border bg-card h-fit rounded-3xl border p-6">
          <h2 className="font-display text-xl font-semibold">
            Hosting details
          </h2>
          <dl className="mt-4 grid gap-3 text-sm">
            <div>
              <dt className="text-muted-foreground">Availability</dt>
              <dd>{listing.availabilityStatus.replaceAll("_", " ")}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Guests</dt>
              <dd>Up to {listing.maximumGuests}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Host</dt>
              <dd>{listing.host.name ?? "Atithi host"}</dd>
            </div>
          </dl>
          {match && (
            <div className="bg-muted mt-5 rounded-2xl p-4">
              <p
                className="font-semibold"
                aria-label={`${match.score} percent, ${match.label}`}
              >
                {match.score}% — {match.label}
              </p>
              <ul className="text-muted-foreground mt-2 text-sm">
                {match.reasons.slice(0, 3).map((reason) => (
                  <li key={reason}>✓ {reason}</li>
                ))}
              </ul>
            </div>
          )}
          <p className="text-muted-foreground mt-5 text-xs">
            Exact address and private host notes are shared only in a future
            approved stay flow.
          </p>
          {session?.user?.id !== listing.host.id && (
            <div className="mt-5 grid gap-2">
              <Link
                href={
                  session?.user?.id
                    ? `/listings/${listing.slug}/request`
                    : `/login?callbackUrl=${encodeURIComponent(`/listings/${listing.slug}/request`)}`
                }
                className={`${buttonVariants()} w-full`}
              >
                Send stay request
              </Link>
              {session?.user?.id && (
                <StartConversationButton
                  recipientId={listing.host.id}
                  listingId={listing.id}
                />
              )}
            </div>
          )}
        </aside>
      </div>
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold">
          Similar stays you may like
        </h2>
        <RecommendationGrid items={similar} />
      </section>
    </main>
  );
}

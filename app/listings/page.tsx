import type { Metadata } from "next";
import { ListingStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/database/prisma";
import { ListingCard } from "@/features/listings/components/listing-card";
export const metadata: Metadata = {
  title: "Homestays in Nepal",
  description:
    "Discover welcoming family homes, village homestays, and trekking lodges across Nepal.",
  alternates: { canonical: "/listings" },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const pageSize = 12;
  const listings = await prisma.listing.findMany({
    where: {
      status: ListingStatus.PUBLISHED,
      deletedAt: null,
      host: { status: "ACTIVE", deletedAt: null },
    },
    skip: (page - 1) * pageSize,
    take: pageSize,
    orderBy: { publishedAt: "desc" },
    select: {
      slug: true,
      title: true,
      summary: true,
      type: true,
      city: true,
      district: true,
      province: true,
      maximumGuests: true,
      photos: {
        orderBy: { sortOrder: "asc" },
        take: 1,
        select: { url: true, altText: true },
      },
    },
  });
  return (
    <main className="mx-auto grid max-w-7xl gap-8 px-5 py-12">
      <header>
        <p className="text-primary text-sm font-semibold">Stay with locals</p>
        <h1 className="font-display text-4xl font-semibold">
          Homes and homestays across Nepal
        </h1>
        <p className="text-muted-foreground mt-2">
          Hospitality exchange rooted in local life—not anonymous hotel
          inventory.
        </p>
      </header>
      {listings.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <ListingCard key={listing.slug} listing={listing} />
          ))}
        </div>
      ) : (
        <div className="bg-muted rounded-3xl p-10 text-center">
          No published homes match this page yet.
        </div>
      )}
    </main>
  );
}

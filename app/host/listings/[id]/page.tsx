import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/database/prisma";
import { requireHost } from "@/features/listings/services/page-auth";
import { buttonVariants } from "@/components/ui/button";
import { UserRole } from "@/generated/prisma/enums";
import { ListingPhotoUploader } from "@/features/listings/components/listing-photo-uploader";
import { ListingAvailabilityForm } from "@/features/listings/components/listing-availability-form";
import { DeleteListingButton } from "@/features/listings/components/delete-listing-button";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireHost("/host/listings");
  const listing = await prisma.listing.findFirst({
    where: {
      id: (await params).id,
      deletedAt: null,
      ...(user.role === UserRole.ADMIN ? {} : { hostId: user.id }),
    },
    include: {
      photos: { orderBy: { sortOrder: "asc" } },
      amenities: { include: { amenity: true } },
      rules: true,
    },
  });
  if (!listing) notFound();
  return (
    <main className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-primary text-sm font-semibold">{listing.status}</p>
          <h1 className="font-display text-4xl font-semibold">
            {listing.title}
          </h1>
          <p className="text-muted-foreground">
            {listing.city}, {listing.province}, Nepal
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/host/listings/${listing.id}/edit`}
            className={buttonVariants()}
          >
            Edit listing
          </Link>
          <DeleteListingButton listingId={listing.id} />
        </div>
      </header>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="border-border rounded-2xl border p-5">
          {listing.maximumGuests} guests
        </div>
        <div className="border-border rounded-2xl border p-5">
          {listing.photos.length} photos
        </div>
        <div className="border-border rounded-2xl border p-5">
          {listing.availabilityStatus.replaceAll("_", " ")}
        </div>
      </div>
      <p className="text-muted-foreground whitespace-pre-line">
        {listing.description}
      </p>
      <ListingPhotoUploader listingId={listing.id} initial={listing.photos} />
      <ListingAvailabilityForm
        listingId={listing.id}
        initial={{
          status: listing.availabilityStatus,
          availableFrom:
            listing.availableFrom?.toISOString().slice(0, 10) ?? null,
          availableUntil:
            listing.availableUntil?.toISOString().slice(0, 10) ?? null,
        }}
      />
    </main>
  );
}

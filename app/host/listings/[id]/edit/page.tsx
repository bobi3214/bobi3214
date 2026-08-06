import { notFound } from "next/navigation";
import { prisma } from "@/lib/database/prisma";
import { ListingForm } from "@/features/listings/components/listing-form";
import { requireHost } from "@/features/listings/services/page-auth";
import { UserRole } from "@/generated/prisma/enums";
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
      amenities: true,
      languages: true,
      rules: { orderBy: { sortOrder: "asc" } },
      nearbyAttractions: true,
    },
  });
  if (!listing) notFound();
  const [amenities, languages] = await Promise.all([
    prisma.amenity.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.language.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);
  return (
    <main className="grid gap-6">
      <header>
        <p className="text-primary text-sm font-semibold">Host workspace</p>
        <h1 className="font-display text-4xl font-semibold">Edit listing</h1>
      </header>
      <ListingForm
        listingId={listing.id}
        amenities={amenities}
        languages={languages}
        initial={{
          title: listing.title,
          summary: listing.summary,
          description: listing.description,
          type: listing.type,
          status: listing.status,
          country: listing.country,
          province: listing.province,
          district: listing.district,
          municipality: listing.municipality,
          city: listing.city,
          generalArea: listing.generalArea,
          capacity: listing.capacity,
          maximumGuests: listing.maximumGuests,
          bedrooms: listing.bedrooms,
          beds: listing.beds,
          accessibility: listing.accessibility,
          emergencyNotes: listing.emergencyNotes,
          privateHostNotes: listing.privateHostNotes,
          transportationInfo: listing.transportationInfo,
          nearestAirport: listing.nearestAirport,
          nearestBusStation: listing.nearestBusStation,
          walkingInstructions: listing.walkingInstructions,
          publicTransportAvailable: listing.publicTransportAvailable,
          pickupAvailable: listing.pickupAvailable,
          firstAidAvailable: listing.firstAidAvailable,
          fireExtinguisher: listing.fireExtinguisher,
          womenFriendly: listing.womenFriendly,
          familyFriendly: listing.familyFriendly,
          approximateLatitude: listing.approximateLatitude
            ? Number(listing.approximateLatitude)
            : null,
          approximateLongitude: listing.approximateLongitude
            ? Number(listing.approximateLongitude)
            : null,
          bathrooms: listing.bathrooms ? Number(listing.bathrooms) : null,
          amenityIds: listing.amenities.map((x) => x.amenityId),
          languageIds: listing.languages.map((x) => x.languageId),
          rules: listing.rules.map((x) => x.rule),
          attractions: listing.nearbyAttractions.map(
            ({ name, type, distance }) => ({ name, type, distance }),
          ),
        }}
      />
    </main>
  );
}

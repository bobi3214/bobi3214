import { notFound } from "next/navigation";
import { requireVerifiedUser } from "@/lib/auth/current-user";
import { publicListing } from "@/features/listings/services/listing-service";
import { StayRequestForm } from "@/features/stays/components/stay-request-form";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const user = await requireVerifiedUser(
    `/listings/${(await params).slug}/request`,
  );
  const listing = await publicListing((await params).slug);
  if (!listing || listing.host.id === user.id) notFound();
  return (
    <main className="mx-auto grid max-w-2xl gap-6 px-5 py-10">
      <div>
        <p className="text-primary text-sm font-semibold">{listing.title}</p>
        <p className="text-muted-foreground">
          {listing.city}, {listing.district}, {listing.province}
        </p>
      </div>
      <StayRequestForm
        listingId={listing.id}
        maximumGuests={listing.maximumGuests}
      />
    </main>
  );
}

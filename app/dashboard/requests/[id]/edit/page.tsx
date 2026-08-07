import { notFound } from "next/navigation";
import { requireVerifiedUser } from "@/lib/auth/current-user";
import { getStayRequest } from "@/features/stays/services/stay-request-service";
import { StayRequestForm } from "@/features/stays/components/stay-request-form";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireVerifiedUser("/dashboard/requests/sent");
  const request = await getStayRequest((await params).id, user.id);
  if (
    !request ||
    request.traveler.id !== user.id ||
    request.status !== "PENDING"
  )
    notFound();
  const date = (value: Date) => value.toISOString().slice(0, 10);
  return (
    <main className="mx-auto max-w-2xl px-5 py-10">
      <StayRequestForm
        listingId={request.listing.id}
        maximumGuests={request.listing.maximumGuests}
        requestId={request.id}
        initial={{
          arrivalDate: date(request.arrivalDate),
          departureDate: date(request.departureDate),
          guestCount: request.guestCount,
          introduction: request.introduction,
          purpose: request.purpose,
          expectedArrivalTime: request.expectedArrivalTime ?? "",
          travelerNotes: request.travelerNotes ?? "",
        }}
      />
    </main>
  );
}

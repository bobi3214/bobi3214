import Link from "next/link";
import { notFound } from "next/navigation";
import { requireVerifiedUser } from "@/lib/auth/current-user";
import { getTrip } from "@/features/stays/services/stay-request-service";
import {
  CancellationDialog,
  TripCalendar,
  TripSummary,
} from "@/features/stays/components/trip-card";
import { TripTimeline } from "@/features/stays/components/trip-timeline";
import { RequestStatusBadge } from "@/features/stays/components/request-status-badge";
import { HostDecisionCard } from "@/features/stays/components/host-decision-card";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireVerifiedUser("/dashboard/trips");
  const trip = await getTrip((await params).id, user.id);
  if (!trip) notFound();
  const asCard = { ...trip, traveler: trip.traveler, host: trip.host };
  const isHost = trip.host.id === user.id;
  return (
    <main className="mx-auto grid max-w-4xl gap-6 px-5 py-10">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-primary text-sm font-semibold">Trip details</p>
          <h1 className="font-display text-4xl font-semibold">
            {trip.listing.title}
          </h1>
          <p className="text-muted-foreground">
            {[trip.listing.city, trip.listing.district, trip.listing.province]
              .filter(Boolean)
              .join(", ")}
          </p>
        </div>
        <RequestStatusBadge status={trip.status} />
      </header>
      <TripCalendar
        arrivalDate={trip.arrivalDate}
        departureDate={trip.departureDate}
      />
      <section className="border-border bg-card rounded-3xl border p-6">
        <h2 className="font-display mb-4 text-2xl font-semibold">
          Trip summary
        </h2>
        <TripSummary trip={asCard} />
      </section>
      <section className="border-border bg-card rounded-3xl border p-6">
        <h2 className="font-display mb-4 text-2xl font-semibold">Guests</h2>
        <ul className="grid gap-2">
          {trip.guests.map((guest) => (
            <li key={guest.id}>
              {guest.name}
              {guest.isPrimary ? " (primary traveler)" : ""}
            </li>
          ))}
        </ul>
      </section>
      <section className="border-border bg-card rounded-3xl border p-6">
        <h2 className="font-display mb-4 text-2xl font-semibold">Messages</h2>
        <p className="text-sm">{trip.stayRequest.introduction}</p>
        {trip.stayRequest.hostQuestion && (
          <p className="mt-3 text-sm">
            <strong>Host:</strong> {trip.stayRequest.hostQuestion}
          </p>
        )}
        {trip.stayRequest.travelerResponse && (
          <p className="mt-2 text-sm">
            <strong>Traveler:</strong> {trip.stayRequest.travelerResponse}
          </p>
        )}
      </section>
      <section className="border-border bg-card rounded-3xl border p-6">
        <h2 className="font-display mb-4 text-2xl font-semibold">Timeline</h2>
        <TripTimeline history={trip.history} />
      </section>
      <section className="bg-muted rounded-3xl p-6">
        <h2 className="font-display text-xl font-semibold">
          Meeting directions
        </h2>
        <p className="text-muted-foreground mt-2 text-sm">
          Exact meeting details will be shared through the approved-stay
          communication workflow. Private home addresses are not displayed here.
        </p>
      </section>
      {trip.status === "UPCOMING" && (
        <CancellationDialog>
          <HostDecisionCard
            requestId={trip.stayRequest.id}
            role={isHost ? "host" : "traveler"}
            status="APPROVED"
          />
        </CancellationDialog>
      )}
      {trip.status === "COMPLETED" && (
        <Link
          className="border-border hover:bg-muted w-fit rounded-full border px-5 py-3"
          href={`/reviews/write/${trip.id}`}
        >
          Write a verified-stay review
        </Link>
      )}
    </main>
  );
}

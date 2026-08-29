import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPinned, Users } from "lucide-react";
import { RequestStatusBadge } from "./request-status-badge";

export type TripCardData = {
  id: string;
  arrivalDate: Date;
  departureDate: Date;
  guestCount: number;
  purpose: string;
  status: string;
  cancellationReason: string | null;
  listing: {
    slug: string;
    title: string;
    city: string;
    district: string | null;
    province: string | null;
    photos: { url: string; altText: string | null }[];
  };
  traveler: { id: string; name: string | null; username: string | null };
  host: { id: string; name: string | null; username: string | null };
};
export function TripCard({
  trip,
  viewerId,
}: {
  trip: TripCardData;
  viewerId: string;
}) {
  const photo = trip.listing.photos[0];
  const counterpart = trip.traveler.id === viewerId ? trip.host : trip.traveler;
  return (
    <article className="border-border bg-card overflow-hidden rounded-3xl border">
      <div className="grid sm:grid-cols-[220px_1fr]">
        <div className="bg-muted relative aspect-[4/3] sm:aspect-auto">
          {photo && (
            <Image
              src={photo.url}
              alt={photo.altText ?? trip.listing.title}
              fill
              className="object-cover"
              sizes="220px"
            />
          )}
        </div>
        <div className="grid gap-3 p-5">
          <div className="flex flex-wrap justify-between gap-2">
            <Link
              href={`/dashboard/trips/${trip.id}`}
              className="font-display text-2xl font-semibold"
            >
              {trip.listing.title}
            </Link>
            <RequestStatusBadge status={trip.status} />
          </div>
          <p className="text-muted-foreground flex items-center gap-2 text-sm">
            <MapPinned className="size-4" />
            {[trip.listing.city, trip.listing.district, trip.listing.province]
              .filter(Boolean)
              .join(", ")}
          </p>
          <p className="text-sm">
            With {counterpart.name ?? counterpart.username ?? "Atithi member"}
          </p>
          <div className="text-muted-foreground flex flex-wrap gap-4 text-sm">
            <span className="flex gap-1">
              <CalendarDays className="size-4" />
              {trip.arrivalDate.toLocaleDateString()} –{" "}
              {trip.departureDate.toLocaleDateString()}
            </span>
            <span className="flex gap-1">
              <Users className="size-4" />
              {trip.guestCount}
            </span>
          </div>
          {trip.cancellationReason && (
            <p className="text-sm">
              <strong>Cancellation:</strong> {trip.cancellationReason}
            </p>
          )}
          {trip.status === "COMPLETED" && (
            <Link
              className="border-border hover:bg-muted w-fit rounded-full border px-4 py-2 text-sm"
              href={`/reviews/write/${trip.id}`}
            >
              Write a review
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
export function TripSummary({ trip }: { trip: TripCardData }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-3">
      <div>
        <dt className="text-muted-foreground text-xs">Purpose</dt>
        <dd>{trip.purpose.replaceAll("_", " ")}</dd>
      </div>
      <div>
        <dt className="text-muted-foreground text-xs">Dates</dt>
        <dd>
          {trip.arrivalDate.toLocaleDateString()} –{" "}
          {trip.departureDate.toLocaleDateString()}
        </dd>
      </div>
      <div>
        <dt className="text-muted-foreground text-xs">Guests</dt>
        <dd>{trip.guestCount}</dd>
      </div>
    </dl>
  );
}
export function TripCalendar({
  arrivalDate,
  departureDate,
}: {
  arrivalDate: Date;
  departureDate: Date;
}) {
  return (
    <div className="bg-muted rounded-2xl p-4 text-sm">
      <CalendarDays className="mb-2 size-5" />
      <strong>
        {arrivalDate.toLocaleDateString(undefined, { dateStyle: "long" })}
      </strong>
      <span className="mx-2">→</span>
      <strong>
        {departureDate.toLocaleDateString(undefined, { dateStyle: "long" })}
      </strong>
    </div>
  );
}
export function CancellationDialog({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <details className="border-border rounded-2xl border p-4">
      <summary className="cursor-pointer font-semibold">
        Cancellation options
      </summary>
      <div className="mt-4">{children}</div>
    </details>
  );
}

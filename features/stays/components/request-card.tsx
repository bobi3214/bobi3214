import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Users } from "lucide-react";
import type { GuestProfile } from "./guest-information-card";
import { GuestInformationCard } from "./guest-information-card";
import { HostDecisionCard } from "./host-decision-card";
import { RequestStatusBadge } from "./request-status-badge";
import { StartConversationButton } from "@/features/messaging/components/start-conversation-button";

export type RequestCardData = {
  id: string;
  arrivalDate: Date;
  departureDate: Date;
  guestCount: number;
  introduction: string;
  purpose: string;
  expectedArrivalTime: string | null;
  travelerNotes: string | null;
  hostQuestion: string | null;
  travelerResponse: string | null;
  cancellationReason: string | null;
  status: string;
  listing: {
    slug: string;
    title: string;
    city: string;
    district: string | null;
    province: string | null;
    maximumGuests: number;
    photos: { url: string; altText: string | null }[];
  };
  traveler: GuestProfile;
  host: { id: string; name: string | null; username: string | null };
  trip: { id: string; status: string } | null;
};
export function RequestCard({
  request,
  viewerId,
}: {
  request: RequestCardData;
  viewerId: string;
}) {
  const isHost = request.traveler.id !== viewerId;
  const photo = request.listing.photos[0];
  return (
    <article className="border-border bg-card grid gap-5 rounded-3xl border p-5">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="bg-muted relative aspect-[4/3] w-full overflow-hidden rounded-2xl sm:w-44">
          {photo && (
            <Image
              src={photo.url}
              alt={photo.altText ?? request.listing.title}
              fill
              className="object-cover"
              sizes="176px"
            />
          )}
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <Link
                href={`/listings/${request.listing.slug}`}
                className="font-display text-xl font-semibold"
              >
                {request.listing.title}
              </Link>
              <p className="text-muted-foreground text-sm">
                {[
                  request.listing.city,
                  request.listing.district,
                  request.listing.province,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </div>
            <RequestStatusBadge status={request.status} />
          </div>
          <div className="text-muted-foreground mt-4 flex flex-wrap gap-4 text-sm">
            <span className="flex items-center gap-1">
              <CalendarDays className="size-4" />
              {request.arrivalDate.toLocaleDateString()} –{" "}
              {request.departureDate.toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1">
              <Users className="size-4" />
              {request.guestCount}
            </span>
            <span>{request.purpose.replaceAll("_", " ")}</span>
          </div>
        </div>
      </div>
      <blockquote className="bg-muted rounded-2xl p-4 text-sm">
        {request.introduction}
      </blockquote>
      {request.hostQuestion && (
        <div className="grid gap-2 text-sm">
          <p>
            <strong>Host question:</strong> {request.hostQuestion}
          </p>
          {request.travelerResponse && (
            <p>
              <strong>Traveler reply:</strong> {request.travelerResponse}
            </p>
          )}
        </div>
      )}
      {request.cancellationReason && (
        <p className="text-sm">
          <strong>Cancellation:</strong> {request.cancellationReason}
        </p>
      )}
      {isHost && <GuestInformationCard traveler={request.traveler} />}
      {!isHost && request.status === "PENDING" && (
        <Link
          href={`/dashboard/requests/${request.id}/edit`}
          className="text-primary text-sm font-semibold"
        >
          Edit pending request
        </Link>
      )}
      <HostDecisionCard
        requestId={request.id}
        role={isHost ? "host" : "traveler"}
        status={request.status}
        hasQuestion={Boolean(request.hostQuestion)}
      />
      <StartConversationButton
        recipientId={isHost ? request.traveler.id : request.host.id}
        stayRequestId={request.id}
      />
      {request.trip && (
        <Link
          href={`/dashboard/trips/${request.trip.id}`}
          className="text-primary font-semibold"
        >
          Open trip →
        </Link>
      )}
    </article>
  );
}

export function RequestEmptyState({
  received = false,
}: {
  received?: boolean;
}) {
  return (
    <div className="bg-muted rounded-3xl p-10 text-center">
      <h2 className="font-display text-2xl font-semibold">
        No {received ? "incoming" : "sent"} requests
      </h2>
      <p className="text-muted-foreground mt-2">
        {received
          ? "New traveler requests will appear here."
          : "Explore Nepal and introduce yourself to a host."}
      </p>
      {!received && (
        <Link
          href="/explore"
          className="text-primary mt-4 inline-block font-semibold"
        >
          Explore stays →
        </Link>
      )}
    </div>
  );
}

import {
  ListingAvailabilityStatus,
  StayRequestStatus,
  UserStatus,
} from "@/generated/prisma/enums";

export function dateRangeValid(
  arrival: Date,
  departure: Date,
  now = new Date(),
) {
  const today = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  return arrival > today && departure > arrival;
}

export function stayLengthDays(arrival: Date, departure: Date) {
  return Math.round((departure.getTime() - arrival.getTime()) / 86_400_000);
}
export function rangesOverlap(
  startA: Date,
  endA: Date,
  startB: Date,
  endB: Date,
) {
  return startA < endB && endA > startB;
}
export function travelerCanEdit(status: StayRequestStatus) {
  return status === StayRequestStatus.PENDING;
}
export function travelerCanCancel(
  status: StayRequestStatus,
  arrival: Date,
  now = new Date(),
) {
  return (
    status === StayRequestStatus.PENDING ||
    (status === StayRequestStatus.APPROVED && now < arrival)
  );
}
export function hostCanDecide(status: StayRequestStatus) {
  return status === StayRequestStatus.PENDING;
}
export function listingAcceptsRequests(status: ListingAvailabilityStatus) {
  return (
    status === ListingAvailabilityStatus.ACCEPTING_GUESTS ||
    status === ListingAvailabilityStatus.SEASONAL
  );
}
export function travelerCanBeApproved(
  status: UserStatus,
  deletedAt: Date | null,
) {
  return status === UserStatus.ACTIVE && deletedAt === null;
}

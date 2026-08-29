import {
  ReviewType,
  TripStatus,
  type ReviewRatingCategory,
} from "@/generated/prisma/enums";

export const REVIEW_EDIT_WINDOW_MS = 48 * 60 * 60 * 1000;
export const HOST_CATEGORIES = [
  "COMMUNICATION",
  "HOSPITALITY",
  "ACCURACY",
  "CLEANLINESS",
  "SAFETY",
  "LOCATION_EXPERIENCE",
] as const;
export const TRAVELER_CATEGORIES = [
  "COMMUNICATION",
  "RESPECTFULNESS",
  "HOUSE_RULE_COMPLIANCE",
  "CLEANLINESS",
] as const;

export function categoriesFor(
  type: ReviewType,
): readonly ReviewRatingCategory[] {
  return type === ReviewType.TRAVELER_TO_HOST
    ? HOST_CATEGORIES
    : TRAVELER_CATEGORIES;
}
export function canEditReview(createdAt: Date, now = new Date()) {
  return now.getTime() - createdAt.getTime() <= REVIEW_EDIT_WINDOW_MS;
}
export function reviewIdentity(
  trip: { travelerId: string; hostId: string },
  actorId: string,
) {
  if (actorId === trip.travelerId)
    return { type: ReviewType.TRAVELER_TO_HOST, revieweeId: trip.hostId };
  if (actorId === trip.hostId)
    return { type: ReviewType.HOST_TO_TRAVELER, revieweeId: trip.travelerId };
  return null;
}
export function isReviewEligible(status: TripStatus, alreadyReviewed: boolean) {
  return status === TripStatus.COMPLETED && !alreadyReviewed;
}

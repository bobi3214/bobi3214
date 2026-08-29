import { describe, expect, it } from "vitest";
import { ReviewType, TripStatus } from "@/generated/prisma/enums";
import {
  canEditReview,
  categoriesFor,
  isReviewEligible,
  reviewIdentity,
} from "./review-policy";

describe("review policy", () => {
  const trip = { travelerId: "traveler", hostId: "host" };
  it("derives traveler-to-host reviews server-side", () =>
    expect(reviewIdentity(trip, "traveler")).toEqual({
      type: ReviewType.TRAVELER_TO_HOST,
      revieweeId: "host",
    }));
  it("derives host-to-traveler reviews server-side", () =>
    expect(reviewIdentity(trip, "host")).toEqual({
      type: ReviewType.HOST_TO_TRAVELER,
      revieweeId: "traveler",
    }));
  it("rejects unrelated reviewers", () =>
    expect(reviewIdentity(trip, "other")).toBeNull());
  it("uses role-appropriate categories", () =>
    expect(categoriesFor(ReviewType.HOST_TO_TRAVELER)).toContain(
      "HOUSE_RULE_COMPLIANCE",
    ));
  it("allows one review only after completion", () => {
    expect(isReviewEligible(TripStatus.COMPLETED, false)).toBe(true);
    expect(isReviewEligible(TripStatus.UPCOMING, false)).toBe(false);
    expect(isReviewEligible(TripStatus.COMPLETED, true)).toBe(false);
  });
  it("closes editing after 48 hours", () =>
    expect(canEditReview(new Date("2026-01-01"), new Date("2026-01-04"))).toBe(
      false,
    ));
});

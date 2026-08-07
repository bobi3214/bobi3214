import { describe, expect, it } from "vitest";
import {
  ListingAvailabilityStatus,
  StayRequestStatus,
  UserStatus,
} from "@/generated/prisma/enums";
import {
  dateRangeValid,
  hostCanDecide,
  listingAcceptsRequests,
  rangesOverlap,
  travelerCanBeApproved,
  travelerCanCancel,
  travelerCanEdit,
} from "./request-policy";

describe("stay request policy", () => {
  const future = new Date("2030-02-01T00:00:00Z");
  it("validates future chronological dates", () =>
    expect(
      dateRangeValid(
        future,
        new Date("2030-02-05T00:00:00Z"),
        new Date("2030-01-01T00:00:00Z"),
      ),
    ).toBe(true));
  it("detects overlapping stays", () =>
    expect(
      rangesOverlap(
        future,
        new Date("2030-02-05"),
        new Date("2030-02-04"),
        new Date("2030-02-08"),
      ),
    ).toBe(true));
  it("limits traveler modification to pending requests", () => {
    expect(travelerCanEdit(StayRequestStatus.PENDING)).toBe(true);
    expect(travelerCanEdit(StayRequestStatus.APPROVED)).toBe(false);
  });
  it("permits approved cancellation only before arrival", () => {
    expect(
      travelerCanCancel(
        StayRequestStatus.APPROVED,
        future,
        new Date("2030-01-01"),
      ),
    ).toBe(true);
    expect(
      travelerCanCancel(
        StayRequestStatus.APPROVED,
        future,
        new Date("2030-02-02"),
      ),
    ).toBe(false);
  });
  it("restricts host decisions and unavailable listings", () => {
    expect(hostCanDecide(StayRequestStatus.PENDING)).toBe(true);
    expect(listingAcceptsRequests(ListingAvailabilityStatus.CLOSED)).toBe(
      false,
    );
  });
  it("rejects suspended or deleted travelers", () => {
    expect(travelerCanBeApproved(UserStatus.SUSPENDED, null)).toBe(false);
    expect(travelerCanBeApproved(UserStatus.ACTIVE, new Date())).toBe(false);
  });
});

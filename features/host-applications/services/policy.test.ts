import { describe, expect, it } from "vitest";
import {
  HostApplicationStatus,
  UserRole,
  UserStatus,
} from "@/generated/prisma/enums";
import {
  applicationEligibility,
  canEditApplication,
  canReviewApplication,
} from "./policy";

const traveler = {
  role: UserRole.TRAVELER,
  status: UserStatus.ACTIVE,
  deletedAt: null,
  emailVerified: new Date(),
};

describe("host application policy", () => {
  it("allows an active verified traveler to apply", () =>
    expect(applicationEligibility(traveler)).toEqual({ allowed: true }));
  it("blocks guests", () =>
    expect(applicationEligibility(null)).toMatchObject({
      allowed: false,
      reason: "UNAUTHENTICATED",
    }));
  it("blocks hosts from applying again", () =>
    expect(
      applicationEligibility({ ...traveler, role: UserRole.HOST }),
    ).toMatchObject({ allowed: false, reason: "ALREADY_HOST" }));
  it.each([UserStatus.SUSPENDED, UserStatus.DEACTIVATED])(
    "blocks %s accounts",
    (status) =>
      expect(applicationEligibility({ ...traveler, status })).toMatchObject({
        allowed: false,
      }),
  );
  it("blocks unverified travelers", () =>
    expect(
      applicationEligibility({ ...traveler, emailVerified: null }),
    ).toMatchObject({ allowed: false, reason: "UNVERIFIED" }));
  it("prevents duplicate active application editing", () => {
    expect(canEditApplication(HostApplicationStatus.SUBMITTED)).toBe(false);
    expect(canEditApplication(HostApplicationStatus.UNDER_REVIEW)).toBe(false);
    expect(canEditApplication(HostApplicationStatus.APPROVED)).toBe(false);
  });
  it("only permits review from submitted states", () => {
    expect(canReviewApplication(HostApplicationStatus.SUBMITTED)).toBe(true);
    expect(canReviewApplication(HostApplicationStatus.UNDER_REVIEW)).toBe(true);
    expect(canReviewApplication(HostApplicationStatus.REJECTED)).toBe(false);
  });
  it("allows documented reapplication after rejection or withdrawal", () => {
    expect(canEditApplication(HostApplicationStatus.REJECTED)).toBe(true);
    expect(canEditApplication(HostApplicationStatus.WITHDRAWN)).toBe(true);
  });
});

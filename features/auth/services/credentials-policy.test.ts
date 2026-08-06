import { describe, expect, it } from "vitest";
import { UserStatus } from "@/generated/prisma/enums";
import { canCreateCredentialsSession } from "./credentials-policy";

describe("credentials session policy", () => {
  it("allows a pending user to authenticate for email verification", () => {
    expect(
      canCreateCredentialsSession({
        status: UserStatus.PENDING_VERIFICATION,
        deletedAt: null,
        emailVerified: null,
      }),
    ).toBe(true);
  });
  it("allows an active verified user", () => {
    expect(
      canCreateCredentialsSession({
        status: UserStatus.ACTIVE,
        deletedAt: null,
        emailVerified: new Date(),
      }),
    ).toBe(true);
  });
  it.each([UserStatus.SUSPENDED, UserStatus.DEACTIVATED])(
    "rejects %s users",
    (status) => {
      expect(
        canCreateCredentialsSession({
          status,
          deletedAt: null,
          emailVerified: new Date(),
        }),
      ).toBe(false);
    },
  );
  it("rejects deleted and improperly active-unverified users", () => {
    expect(
      canCreateCredentialsSession({
        status: UserStatus.ACTIVE,
        deletedAt: new Date(),
        emailVerified: new Date(),
      }),
    ).toBe(false);
    expect(
      canCreateCredentialsSession({
        status: UserStatus.ACTIVE,
        deletedAt: null,
        emailVerified: null,
      }),
    ).toBe(false);
  });
});

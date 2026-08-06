import { describe, expect, it } from "vitest";
import { UserStatus } from "@/generated/prisma/enums";
import { canGoogleSignIn } from "./oauth-policy";

describe("Google sign-in policy", () => {
  it("accepts a new user with a Google-verified email", () => {
    expect(
      canGoogleSignIn({
        email: "new@example.com",
        providerEmailVerified: true,
        storedUser: null,
      }),
    ).toBe(true);
  });
  it("accepts an existing active OAuth user without considering password hashes", () => {
    expect(
      canGoogleSignIn({
        email: "oauth@example.com",
        providerEmailVerified: true,
        storedUser: { status: UserStatus.ACTIVE, deletedAt: null },
      }),
    ).toBe(true);
  });
  it.each([UserStatus.SUSPENDED, UserStatus.DEACTIVATED])(
    "rejects %s users",
    (status) => {
      expect(
        canGoogleSignIn({
          email: "blocked@example.com",
          providerEmailVerified: true,
          storedUser: { status, deletedAt: null },
        }),
      ).toBe(false);
    },
  );
  it("rejects soft-deleted users and missing or unverified emails", () => {
    expect(
      canGoogleSignIn({
        email: "deleted@example.com",
        providerEmailVerified: true,
        storedUser: { status: UserStatus.ACTIVE, deletedAt: new Date() },
      }),
    ).toBe(false);
    expect(
      canGoogleSignIn({
        email: null,
        providerEmailVerified: true,
        storedUser: null,
      }),
    ).toBe(false);
    expect(
      canGoogleSignIn({
        email: "no@example.com",
        providerEmailVerified: false,
        storedUser: null,
      }),
    ).toBe(false);
  });
});

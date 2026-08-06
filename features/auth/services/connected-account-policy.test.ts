import { describe, expect, it } from "vitest";
import { UserStatus } from "@/generated/prisma/enums";
import {
  canDisconnectProvider,
  evaluateGoogleLink,
} from "./connected-account-policy";
const verifiedUser = {
  id: "user-1",
  email: "member@example.com",
  emailVerified: new Date(),
  status: UserStatus.ACTIVE,
  deletedAt: null,
};
describe("connected account policy", () => {
  it("does not treat an existing credentials user as automatically linked", () => {
    expect(
      evaluateGoogleLink({
        sessionUserId: null,
        sessionEmail: null,
        googleEmail: verifiedUser.email,
        googleEmailVerified: true,
        user: verifiedUser,
      }),
    ).toEqual({ allowed: false, reason: "AUTHENTICATION_REQUIRED" });
  });
  it("allows a verified authenticated user to link the same Google email", () => {
    expect(
      evaluateGoogleLink({
        sessionUserId: verifiedUser.id,
        sessionEmail: verifiedUser.email,
        googleEmail: verifiedUser.email,
        googleEmailVerified: true,
        user: verifiedUser,
      }),
    ).toEqual({ allowed: true });
  });
  it("rejects an unverified user", () => {
    expect(
      evaluateGoogleLink({
        sessionUserId: verifiedUser.id,
        sessionEmail: verifiedUser.email,
        googleEmail: verifiedUser.email,
        googleEmailVerified: true,
        user: {
          ...verifiedUser,
          emailVerified: null,
          status: UserStatus.PENDING_VERIFICATION,
        },
      }),
    ).toEqual({ allowed: false, reason: "EMAIL_UNVERIFIED" });
  });
  it("rejects a provider account owned by another user", () => {
    expect(
      evaluateGoogleLink({
        sessionUserId: verifiedUser.id,
        sessionEmail: verifiedUser.email,
        googleEmail: verifiedUser.email,
        googleEmailVerified: true,
        user: verifiedUser,
        providerAccountOwnerId: "user-2",
      }),
    ).toEqual({ allowed: false, reason: "PROVIDER_ACCOUNT_IN_USE" });
  });
  it("prevents disconnecting the only login method", () => {
    expect(
      canDisconnectProvider({
        hasVerifiedPassword: false,
        providerAccountCount: 1,
      }),
    ).toBe(false);
    expect(
      canDisconnectProvider({
        hasVerifiedPassword: true,
        providerAccountCount: 1,
      }),
    ).toBe(true);
  });
});

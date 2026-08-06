import { describe, expect, it } from "vitest";
import { UserStatus } from "@/generated/prisma/enums";
import { isEligibleForAuthentication, tokenState } from "./guards";

describe("authentication guards", () => {
  it("rejects suspended and deactivated users", () => {
    expect(
      isEligibleForAuthentication({
        status: UserStatus.SUSPENDED,
        deletedAt: null,
      }),
    ).toBe(false);
    expect(
      isEligibleForAuthentication({
        status: UserStatus.DEACTIVATED,
        deletedAt: null,
      }),
    ).toBe(false);
    expect(
      isEligibleForAuthentication({
        status: UserStatus.ACTIVE,
        deletedAt: null,
      }),
    ).toBe(true);
  });
  it("rejects expired and used tokens", () => {
    const now = new Date("2026-08-06T00:00:00Z");
    expect(
      tokenState({ usedAt: null, expiresAt: new Date("2026-08-05") }, now),
    ).toBe("expired");
    expect(
      tokenState({ usedAt: now, expiresAt: new Date("2026-08-07") }, now),
    ).toBe("used");
    expect(
      tokenState({ usedAt: null, expiresAt: new Date("2026-08-07") }, now),
    ).toBe("valid");
  });
});

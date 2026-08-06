import { describe, expect, it } from "vitest";
import { UserRole } from "@/generated/prisma/enums";
import { canManageListing } from "./permissions";
describe("listing authorization", () => {
  it("allows owners and admins", () => {
    expect(canManageListing({ id: "host", role: UserRole.HOST }, "host")).toBe(
      true,
    );
    expect(
      canManageListing({ id: "admin", role: UserRole.ADMIN }, "host"),
    ).toBe(true);
  });
  it("rejects other hosts and travelers", () => {
    expect(canManageListing({ id: "other", role: UserRole.HOST }, "host")).toBe(
      false,
    );
    expect(
      canManageListing({ id: "traveler", role: UserRole.TRAVELER }, "host"),
    ).toBe(false);
  });
});

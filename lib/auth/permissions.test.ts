import { describe, expect, it } from "vitest";
import { UserRole, UserStatus } from "@/generated/prisma/enums";
import { canAccessDashboard, hasRole, isAdmin, isHost } from "./permissions";

describe("role permissions", () => {
  it("recognizes admin and host capabilities", () => {
    expect(isAdmin(UserRole.ADMIN)).toBe(true);
    expect(isHost(UserRole.ADMIN)).toBe(true);
    expect(isHost(UserRole.HOST)).toBe(true);
    expect(hasRole(UserRole.TRAVELER, [UserRole.ADMIN])).toBe(false);
  });
  it("requires active verified dashboard users", () => {
    expect(canAccessDashboard(UserStatus.ACTIVE, new Date())).toBe(true);
    expect(canAccessDashboard(UserStatus.PENDING_VERIFICATION, null)).toBe(
      false,
    );
  });
});

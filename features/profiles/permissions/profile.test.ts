import { describe, expect, it } from "vitest";
import {
  ProfileVisibility,
  UserRole,
  UserStatus,
} from "@/generated/prisma/enums";
import {
  canEditHostingPreferences,
  canEditProfile,
  canSeeVisibility,
  isPublicProfileAvailable,
} from "./profile";
describe("profile authorization", () => {
  it("enforces ownership and host roles", () => {
    expect(canEditProfile("a", "a", UserRole.TRAVELER)).toBe(true);
    expect(canEditProfile("a", "b", UserRole.TRAVELER)).toBe(false);
    expect(canEditHostingPreferences(UserRole.TRAVELER)).toBe(false);
    expect(canEditHostingPreferences(UserRole.HOST)).toBe(true);
  });
  it("filters privacy for anonymous visitors", () => {
    expect(canSeeVisibility(ProfileVisibility.PUBLIC, false)).toBe(true);
    expect(canSeeVisibility(ProfileVisibility.MEMBERS_ONLY, false)).toBe(false);
    expect(canSeeVisibility(ProfileVisibility.PRIVATE, true)).toBe(false);
  });
  it("hides suspended, deactivated, and deleted profiles", () => {
    expect(isPublicProfileAvailable(UserStatus.SUSPENDED, null)).toBe(false);
    expect(isPublicProfileAvailable(UserStatus.DEACTIVATED, null)).toBe(false);
    expect(isPublicProfileAvailable(UserStatus.ACTIVE, new Date())).toBe(false);
  });
});

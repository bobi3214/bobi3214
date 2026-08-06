import { describe, expect, it } from "vitest";
import { ProfileVisibility, UserRole } from "@/generated/prisma/enums";
import { projectPublicProfile } from "./privacy";
describe("public projection", () => {
  const privacy = {
    fullName: ProfileVisibility.PUBLIC,
    city: ProfileVisibility.MEMBERS_ONLY,
    country: ProfileVisibility.PUBLIC,
    age: ProfileVisibility.PRIVATE,
    phone: ProfileVisibility.PRIVATE,
    occupation: ProfileVisibility.PUBLIC,
    education: ProfileVisibility.PUBLIC,
    lastActive: ProfileVisibility.MEMBERS_ONLY,
    languages: ProfileVisibility.PUBLIC,
    interests: ProfileVisibility.PUBLIC,
    socialLinks: ProfileVisibility.PUBLIC,
    travelPreferences: ProfileVisibility.MEMBERS_ONLY,
    hostingPreferences: ProfileVisibility.PUBLIC,
    availability: ProfileVisibility.PUBLIC,
  };
  const record = {
    id: "p",
    userId: "owner",
    username: "asha",
    role: UserRole.TRAVELER,
    avatar: null,
    coverPhoto: null,
    bio: "hello",
    joinedAt: new Date(),
    verifications: [],
    displayName: "Asha",
    city: "Lalitpur",
    country: "Nepal",
    phone: "private",
    age: 30,
  };
  it("does not expose private fields", () => {
    const out = projectPublicProfile(record, privacy);
    expect(out.phone).toBeUndefined();
    expect(out.age).toBeUndefined();
    expect(out.city).toBeUndefined();
    expect(out.country).toBe("Nepal");
  });
  it("allows owner private access", () => {
    const out = projectPublicProfile(record, privacy, {
      id: "owner",
      role: UserRole.TRAVELER,
    });
    expect(out.phone).toBe("private");
  });
});

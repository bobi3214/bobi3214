import { describe, expect, it } from "vitest";
import {
  interestUpdateSchema,
  languageUpdateSchema,
  profileUpdateSchema,
  socialLinksSchema,
} from "./profile";
const base = {
  displayName: "Asha Rai",
  username: "asha-rai",
  bio: "Traveler",
  phone: null,
  occupation: null,
  education: null,
  gender: null,
  birthDate: null,
  country: "Nepal",
  city: "Lalitpur",
  timezone: "Asia/Kathmandu",
  website: "https://example.com",
};
describe("profile validation", () => {
  it("normalizes and accepts a safe profile", () => {
    expect(
      profileUpdateSchema.parse({ ...base, username: "  ASHA-RAI " }).username,
    ).toBe("asha-rai");
  });
  it("rejects unsafe usernames and JavaScript URLs", () => {
    expect(
      profileUpdateSchema.safeParse({ ...base, username: "bad name" }).success,
    ).toBe(false);
    expect(
      socialLinksSchema.safeParse({
        links: [
          {
            platform: "WEBSITE",
            url: "javascript:alert(1)",
            visibility: "PUBLIC",
          },
        ],
      }).success,
    ).toBe(false);
  });
  it("prevents duplicate languages and interests", () => {
    expect(
      languageUpdateSchema.safeParse({
        languages: [
          { languageId: "ne", proficiency: "NATIVE", isNative: true },
          { languageId: "ne", proficiency: "FLUENT", isNative: false },
        ],
      }).success,
    ).toBe(false);
    expect(
      interestUpdateSchema.safeParse({ interestIds: ["travel", "travel"] })
        .success,
    ).toBe(false);
  });
  it("prevents duplicate social platforms", () => {
    expect(
      socialLinksSchema.safeParse({
        links: [
          {
            platform: "GITHUB",
            url: "https://github.com/a",
            visibility: "PUBLIC",
          },
          {
            platform: "GITHUB",
            url: "https://github.com/b",
            visibility: "PUBLIC",
          },
        ],
      }).success,
    ).toBe(false);
  });
});

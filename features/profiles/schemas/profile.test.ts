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
  it("accepts all seven Nepal provinces and rejects unknown provinces", () => {
    const provinces = [
      "Koshi Province",
      "Madhesh Province",
      "Bagmati Province",
      "Gandaki Province",
      "Lumbini Province",
      "Karnali Province",
      "Sudurpashchim Province",
    ];
    for (const province of provinces)
      expect(profileUpdateSchema.safeParse({ ...base, province }).success).toBe(
        true,
      );
    expect(
      profileUpdateSchema.safeParse({ ...base, province: "Unknown" }).success,
    ).toBe(false);
  });

  it("validates Nepal mobile numbers and ward ranges", () => {
    expect(
      profileUpdateSchema.safeParse({
        ...base,
        phone: "9812345678",
        wardNumber: 5,
      }).success,
    ).toBe(true);
    expect(
      profileUpdateSchema.safeParse({ ...base, phone: "+9779712345678" })
        .success,
    ).toBe(true);
    expect(
      profileUpdateSchema.safeParse({ ...base, phone: "12345" }).success,
    ).toBe(false);
    expect(
      profileUpdateSchema.safeParse({ ...base, wardNumber: 99 }).success,
    ).toBe(false);
  });
});

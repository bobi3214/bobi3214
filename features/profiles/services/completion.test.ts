import { describe, expect, it } from "vitest";
import { calculateProfileCompletion } from "./completion";
describe("profile completion", () => {
  it("is deterministic and excludes phone", () => {
    const profile = {
      bio: "Hello",
      city: "Pokhara",
      country: "Nepal",
      languages: [1],
      interests: [1],
      travelPreference: {},
    };
    expect(calculateProfileCompletion(profile)).toEqual(
      calculateProfileCompletion({ ...profile, phone: "+977" }),
    );
  });
  it("returns missing items without calling completion verification", () => {
    const result = calculateProfileCompletion({});
    expect(result.score).toBe(0);
    expect(result.missingItems).toContain("Complete one verification");
  });
});

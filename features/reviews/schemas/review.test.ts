import { describe, expect, it } from "vitest";
import { reviewBodySchema } from "./review";
const valid = {
  tripId: "trip-1",
  overallRating: 5,
  ratings: [{ category: "COMMUNICATION", rating: 5 }],
  comment: "A thoughtful and accurate review.",
  privateFeedback: null,
  recommend: true,
};
describe("review schema", () => {
  it("accepts bounded public and private feedback", () =>
    expect(reviewBodySchema.safeParse(valid).success).toBe(true));
  it("rejects ratings outside 1–5", () =>
    expect(
      reviewBodySchema.safeParse({ ...valid, overallRating: 6 }).success,
    ).toBe(false));
  it("rejects client supplied review identities", () =>
    expect(
      reviewBodySchema.safeParse({ ...valid, reviewerId: "forged" }).success,
    ).toBe(false));
  it("requires a substantive public comment", () =>
    expect(
      reviewBodySchema.safeParse({ ...valid, comment: "short" }).success,
    ).toBe(false));
});

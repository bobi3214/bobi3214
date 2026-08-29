import { describe, expect, it } from "vitest";
import { reportSchema } from "./report";
describe("report schema", () => {
  it("accepts a supported reason without client status", () =>
    expect(
      reportSchema.safeParse({
        type: "REVIEW",
        targetId: "review-1",
        reason: "HARASSMENT",
        details: "Repeated abusive language",
      }).success,
    ).toBe(true));
  it("rejects client controlled moderation status", () =>
    expect(
      reportSchema.safeParse({
        type: "REVIEW",
        targetId: "review-1",
        reason: "SPAM",
        status: "RESOLVED",
      }).success,
    ).toBe(false));
  it("rejects arbitrary report reasons", () =>
    expect(
      reportSchema.safeParse({
        type: "USER",
        targetId: "user-1",
        reason: "DISLIKE",
      }).success,
    ).toBe(false));
});

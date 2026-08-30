import { describe, expect, it } from "vitest";
import { listingActionSchema, reasonSchema, userActionSchema } from "./admin";
describe("admin input", () => {
  it("requires an auditable reason", () =>
    expect(reasonSchema.safeParse({ reason: "short" }).success).toBe(false));
  it("rejects unknown actions", () =>
    expect(
      userActionSchema.safeParse({
        action: "DELETE",
        reason: "A sufficiently clear reason",
      }).success,
    ).toBe(false));
  it("accepts listing moderation", () =>
    expect(
      listingActionSchema.safeParse({
        action: "HIDE",
        reason: "Reported content needs review",
      }).success,
    ).toBe(true));
});

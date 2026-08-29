import { describe, expect, it } from "vitest";
import { wishlistInputSchema, wishlistListSchema } from "./wishlist";
describe("wishlist validation", () => {
  it("accepts listing and host saves", () => {
    expect(
      wishlistInputSchema.safeParse({ type: "LISTING", resourceId: "listing" })
        .success,
    ).toBe(true);
    expect(
      wishlistInputSchema.safeParse({ type: "HOST", resourceId: "host" })
        .success,
    ).toBe(true);
  });
  it("rejects client ownership", () =>
    expect(
      wishlistInputSchema.safeParse({
        type: "HOST",
        resourceId: "host",
        userId: "forged",
      }).success,
    ).toBe(false));
  it("bounds pagination", () =>
    expect(wishlistListSchema.safeParse({ pageSize: 500 }).success).toBe(
      false,
    ));
});

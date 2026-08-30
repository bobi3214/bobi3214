import { describe, expect, it } from "vitest";
import {
  assertNotSelf,
  listingStatusFor,
  reviewVisibilityFor,
  reportStatusFor,
} from "./policy";
describe("admin moderation policy", () => {
  it("blocks self moderation", () =>
    expect(() => assertNotSelf("a", "a")).toThrow(/own account/));
  it("maps only explicit actions", () => {
    expect(listingStatusFor.HIDE).toBe("UNDER_REVIEW");
    expect(reviewVisibilityFor.REMOVE).toBe("REMOVED");
    expect(reportStatusFor.RESOLVE).toBe("RESOLVED");
  });
});

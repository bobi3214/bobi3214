import { describe, expect, it } from "vitest";
import {
  createTravelPlanSchema,
  planItemSchema,
  reorderSchema,
} from "./travel-plan";
describe("travel planning validation", () => {
  it("accepts an undated idea", () =>
    expect(
      createTravelPlanSchema.safeParse({
        title: "Pokhara idea",
        status: "IDEA",
      }).success,
    ).toBe(true));
  it("rejects reversed dates", () =>
    expect(
      createTravelPlanSchema.safeParse({
        title: "Bad dates",
        startDate: "2027-02-10",
        endDate: "2027-02-01",
        status: "PLANNING",
      }).success,
    ).toBe(false));
  it("rejects browser supplied ownership", () =>
    expect(
      createTravelPlanSchema.safeParse({
        title: "Forged",
        status: "IDEA",
        userId: "other",
      }).success,
    ).toBe(false));
  it("validates listing, host, and destination item types", () => {
    for (const type of ["LISTING", "HOST", "DESTINATION"])
      expect(
        planItemSchema.safeParse({
          type,
          resourceId: "resource",
          province: null,
          district: null,
          municipality: null,
          notes: null,
          plannedDate: null,
        }).success,
      ).toBe(true);
  });
  it("rejects empty reorder lists", () =>
    expect(reorderSchema.safeParse({ itemIds: [] }).success).toBe(false));
});

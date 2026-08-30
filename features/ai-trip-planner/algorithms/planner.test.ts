import { describe, expect, it } from "vitest";
import { buildItinerary } from "./planner";
const base = {
  destination: "Pokhara",
  startDate: "2026-10-01",
  endDate: "2026-10-05",
  guests: 2,
  travelPurpose: "TREKKING" as const,
  interests: ["TREKKING" as const, "CULTURE" as const],
  travelStyle: "ACTIVE" as const,
  save: false,
};
describe("trip planner", () => {
  it("builds deterministic inclusive days", () => {
    const a = buildItinerary(base, []);
    expect(a).toHaveLength(5);
    expect(a).toEqual(buildItinerary(base, []));
  });
  it("only references supplied database listings", () => {
    const l = {
      id: "1",
      slug: "real",
      title: "Real",
      city: "Pokhara",
      province: "Gandaki",
    };
    expect(
      buildItinerary(base, [l]).every((d) => d.suggestedListing?.id === "1"),
    ).toBe(true);
  });
});

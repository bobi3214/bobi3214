import { describe, expect, it } from "vitest";
import { availabilitySchema, listingSchema } from "./listing";
const base = {
  title: "Family home in Pokhara",
  summary: "Warm family home",
  description:
    "A welcoming family home with enough detail for travelers to understand the hospitality offered.",
  type: "FAMILY_HOME",
  status: "DRAFT",
  country: "Nepal",
  province: "Gandaki Province",
  district: "Kaski",
  municipality: "Pokhara Metropolitan City",
  city: "Pokhara",
  generalArea: null,
  approximateLatitude: 28.2,
  approximateLongitude: 83.98,
  capacity: 4,
  maximumGuests: 2,
  bedrooms: 1,
  beds: 2,
  bathrooms: 1,
  accessibility: null,
  emergencyNotes: null,
  privateHostNotes: null,
  transportationInfo: null,
  nearestAirport: null,
  nearestBusStation: null,
  walkingInstructions: null,
  publicTransportAvailable: true,
  pickupAvailable: false,
  firstAidAvailable: true,
  fireExtinguisher: false,
  womenFriendly: true,
  familyFriendly: true,
  amenityIds: [],
  languageIds: [],
  rules: [],
  attractions: [],
};
describe("listing validation", () => {
  it("accepts Nepal listing data", () =>
    expect(listingSchema.safeParse(base).success).toBe(true));
  it("rejects invalid provinces and capacity", () => {
    expect(
      listingSchema.safeParse({ ...base, province: "Unknown" }).success,
    ).toBe(false);
    expect(listingSchema.safeParse({ ...base, maximumGuests: 9 }).success).toBe(
      false,
    );
  });
  it("validates Nepal coordinate bounds", () =>
    expect(
      listingSchema.safeParse({ ...base, approximateLatitude: 50 }).success,
    ).toBe(false));
  it("validates availability ranges", () =>
    expect(
      availabilitySchema.safeParse({
        status: "SEASONAL",
        availableFrom: "2026-10-02",
        availableUntil: "2026-10-01",
      }).success,
    ).toBe(false));
});

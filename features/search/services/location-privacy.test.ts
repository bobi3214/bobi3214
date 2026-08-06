import { describe, expect, it } from "vitest";
import { approximatePublicCoordinates, haversineKm } from "./location";

describe("public listing coordinates", () => {
  it("returns a stable offset instead of the stored point", () => {
    const stored = { latitude: 27.7172, longitude: 85.324 };
    const first = approximatePublicCoordinates(
      "listing-1",
      stored.latitude,
      stored.longitude,
    );
    expect(first).toEqual(
      approximatePublicCoordinates(
        "listing-1",
        stored.latitude,
        stored.longitude,
      ),
    );
    expect(first).not.toEqual(stored);
    expect(
      haversineKm(
        stored.latitude,
        stored.longitude,
        first.latitude,
        first.longitude,
      ),
    ).toBeGreaterThan(0.2);
    expect(
      haversineKm(
        stored.latitude,
        stored.longitude,
        first.latitude,
        first.longitude,
      ),
    ).toBeLessThan(0.7);
  });
});

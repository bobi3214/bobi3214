import { describe, expect, it } from "vitest";
import { matchLevel, normalizeRatio, scoreFeatures } from "./scoring";
const empty = {
  interests: 0,
  languages: 0,
  destination: 0,
  purpose: 0,
  amenities: 0,
  availability: 0,
  rating: 0,
  trust: 0,
  history: 0,
};
describe("recommendation scoring", () => {
  it("is deterministic and bounded", () => {
    expect(scoreFeatures(empty)).toBe(0);
    expect(
      scoreFeatures(
        Object.fromEntries(
          Object.keys(empty).map((k) => [k, 2]),
        ) as typeof empty,
      ),
    ).toBe(100);
  });
  it("rewards actual matches", () =>
    expect(
      scoreFeatures({ ...empty, languages: 1, interests: 1, destination: 1 }),
    ).toBeGreaterThan(scoreFeatures(empty)));
  it("normalizes safely", () => {
    expect(normalizeRatio(2, 4)).toBe(0.5);
    expect(normalizeRatio(2, 0)).toBe(0);
  });
  it("labels thresholds", () => expect(matchLevel(87).level).toBe("GREAT"));
});

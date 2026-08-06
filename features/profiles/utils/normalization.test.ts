import { describe, expect, it } from "vitest";
import { normalizeNepalPhone } from "./normalization";

describe("Nepal phone normalization", () => {
  it("normalizes supported local and international mobile formats", () => {
    expect(normalizeNepalPhone("98 1234 5678")).toBe("+9779812345678");
    expect(normalizeNepalPhone("+977-97-1234-5678")).toBe("+9779712345678");
  });

  it("rejects unsupported phone numbers", () => {
    expect(normalizeNepalPhone("01-5555555")).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";
import { safeRedirectPath } from "./safe-redirect";
import { generateSecureToken, hashToken } from "./token";

describe("security utilities", () => {
  it("hashes and verifies passwords", async () => {
    const hash = await hashPassword("AtithiDemo@123");
    expect(hash).not.toContain("AtithiDemo@123");
    expect(await verifyPassword("AtithiDemo@123", hash)).toBe(true);
    expect(await verifyPassword("wrong", hash)).toBe(false);
  });
  it("allows only internal redirects", () => {
    expect(safeRedirectPath("/trips?tab=next")).toBe("/trips?tab=next");
    expect(
      safeRedirectPath(
        "http://localhost:3000/messages",
        "/dashboard",
        "http://localhost:3000",
      ),
    ).toBe("/messages");
    expect(safeRedirectPath("https://evil.example/path")).toBe("/dashboard");
    expect(safeRedirectPath("//evil.example")).toBe("/dashboard");
  });
  it("creates random tokens and deterministic non-raw hashes", () => {
    const token = generateSecureToken();
    expect(generateSecureToken()).not.toBe(token);
    expect(hashToken(token)).toBe(hashToken(token));
    expect(hashToken(token)).not.toBe(token);
  });
});

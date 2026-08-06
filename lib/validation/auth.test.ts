import { describe, expect, it } from "vitest";
import {
  normalizeEmail,
  passwordSchema,
  registrationSchema,
  usernameSchema,
} from "./auth";

describe("authentication validation", () => {
  it("normalizes email", () =>
    expect(normalizeEmail("  Person@Example.COM ")).toBe("person@example.com"));
  it("accepts a safe username", () =>
    expect(usernameSchema.parse("  Asha_Rai ")).toBe("asha_rai"));
  it("rejects unsafe usernames", () =>
    expect(usernameSchema.safeParse("bad name!").success).toBe(false));
  it("enforces strong passwords", () => {
    expect(passwordSchema.safeParse("weakpassword").success).toBe(false);
    expect(passwordSchema.safeParse("AtithiDemo@123").success).toBe(true);
  });
  it("requires matching passwords and terms", () => {
    expect(
      registrationSchema.safeParse({
        name: "Asha Rai",
        username: "asha",
        email: "asha@example.com",
        password: "AtithiDemo@123",
        passwordConfirmation: "different",
        acceptTerms: true,
      }).success,
    ).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { getAuthErrorPresentation } from "./auth-error";
describe("authentication error presentation", () => {
  it.each([
    "AccessDenied",
    "OAuthAccountNotLinked",
    "Configuration",
    "Verification",
  ])("distinguishes %s safely", (error) => {
    const result = getAuthErrorPresentation(error);
    expect(result.title).not.toBe("Google sign-in failed");
    expect(JSON.stringify(result)).not.toMatch(
      /access token|client secret|password hash/i,
    );
  });
  it("uses a generic message for unknown OAuth failures", () => {
    expect(getAuthErrorPresentation("OAuthCallbackError").title).toBe(
      "Google sign-in failed",
    );
  });
});

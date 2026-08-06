import { describe, expect, it } from "vitest";
import { apiError } from "./response";

describe("API errors", () => {
  it("returns a sanitized normalized error", async () => {
    const response = apiError("VALIDATION_ERROR", "Invalid request.", 400);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      success: false,
      error: { code: "VALIDATION_ERROR", message: "Invalid request." },
    });
  });
});

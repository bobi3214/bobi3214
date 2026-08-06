import { describe, expect, it } from "vitest";
import { validateListingImage } from "./uploads";
describe("listing photos", () => {
  it("accepts valid PNG content", async () => {
    const file = new File(
      [new Uint8Array([0x89, 0x50, 0x4e, 0x47])],
      "home.png",
      { type: "image/png" },
    );
    await expect(validateListingImage(file)).resolves.toBeUndefined();
  });
  it("rejects SVG and disguised files", async () => {
    await expect(
      validateListingImage(
        new File(["<svg/>"], "x.svg", { type: "image/svg+xml" }),
      ),
    ).rejects.toThrow("UNSUPPORTED_IMAGE");
    await expect(
      validateListingImage(new File(["bad"], "x.png", { type: "image/png" })),
    ).rejects.toThrow("INVALID_IMAGE_CONTENT");
  });
});

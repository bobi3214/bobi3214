import { describe, expect, it } from "vitest";
import { validateListingImage } from "@/features/listings/services/uploads";
describe("message image validation", () => {
  it("accepts PNG signature", async () => {
    const file = new File(
      [new Uint8Array([0x89, 0x50, 0x4e, 0x47])],
      "photo.png",
      { type: "image/png" },
    );
    await expect(validateListingImage(file)).resolves.toBeUndefined();
  });
  it("rejects SVG", async () => {
    const file = new File(["<svg/>"], "image.svg", { type: "image/svg+xml" });
    await expect(validateListingImage(file)).rejects.toThrow(
      "UNSUPPORTED_IMAGE",
    );
  });
  it("rejects spoofed content", async () => {
    const file = new File(["not-a-png"], "photo.png", { type: "image/png" });
    await expect(validateListingImage(file)).rejects.toThrow(
      "INVALID_IMAGE_CONTENT",
    );
  });
});

import { describe, expect, it } from "vitest";
import { validateImageFile } from "./uploads";
describe("profile upload validation", () => {
  it("accepts matching PNG metadata", async () => {
    const file = new File(
      [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a])],
      "avatar.png",
      { type: "image/png" },
    );
    await expect(validateImageFile(file, "avatar")).resolves.toBeUndefined();
  });
  it("rejects disguised and SVG files", async () => {
    const fake = new File(["not png"], "fake.png", { type: "image/png" });
    await expect(validateImageFile(fake, "avatar")).rejects.toThrow(
      "INVALID_IMAGE_CONTENT",
    );
    const svg = new File(["<svg/>"], "x.svg", { type: "image/svg+xml" });
    await expect(validateImageFile(svg, "cover")).rejects.toThrow(
      "UNSUPPORTED_IMAGE",
    );
  });
});

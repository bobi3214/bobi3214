const allowed = ["image/jpeg", "image/png", "image/webp"];
const signatures = {
  "image/jpeg": (b: Uint8Array) =>
    b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/png": (b: Uint8Array) =>
    b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  "image/webp": (b: Uint8Array) =>
    String.fromCharCode(...b.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...b.slice(8, 12)) === "WEBP",
} as const;
export async function validateListingImage(file: File) {
  if (!allowed.includes(file.type)) throw new Error("UNSUPPORTED_IMAGE");
  if (!file.size || file.size > 10 * 1024 * 1024)
    throw new Error("IMAGE_TOO_LARGE");
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (!signatures[file.type as keyof typeof signatures](bytes))
    throw new Error("INVALID_IMAGE_CONTENT");
}

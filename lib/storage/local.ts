import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const uploadRoot = path.resolve(
  process.cwd(),
  process.env.UPLOAD_DIR || "uploads",
);
const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
function safePath(key: string) {
  if (
    !/^(avatars|covers|listings|messages)\/[a-f0-9-]+\.(jpg|png|webp)$/.test(
      key,
    )
  )
    throw new Error("INVALID_STORAGE_KEY");
  const resolved = path.resolve(uploadRoot, key);
  if (!resolved.startsWith(uploadRoot + path.sep))
    throw new Error("INVALID_STORAGE_KEY");
  return resolved;
}
export async function saveProfileImage(kind: "avatar" | "cover", file: File) {
  const folder = kind === "avatar" ? "avatars" : "covers";
  const key = `${folder}/${randomUUID()}.${extensions[file.type]}`;
  const target = safePath(key);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, Buffer.from(await file.arrayBuffer()), {
    flag: "wx",
  });
  return key;
}
export async function saveListingImage(file: File) {
  const key = `listings/${randomUUID()}.${extensions[file.type]}`;
  const target = safePath(key);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, Buffer.from(await file.arrayBuffer()), {
    flag: "wx",
  });
  return key;
}
export async function saveMessageImage(file: File) {
  const key = `messages/${randomUUID()}.${extensions[file.type]}`;
  const target = safePath(key);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, Buffer.from(await file.arrayBuffer()), {
    flag: "wx",
  });
  return key;
}
export async function readProfileImage(key: string) {
  return readFile(safePath(key));
}
export async function deleteProfileImage(key: string | null | undefined) {
  if (!key || (!key.startsWith("avatars/") && !key.startsWith("covers/")))
    return;
  try {
    await unlink(safePath(key));
  } catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT"))
      throw error;
  }
}
export async function deleteListingImage(key: string | null | undefined) {
  if (!key?.startsWith("listings/")) return;
  try {
    await unlink(safePath(key));
  } catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT"))
      throw error;
  }
}
export const profileImageUrl = (key: string | null | undefined) =>
  key ? `/api/uploads/${key}` : null;

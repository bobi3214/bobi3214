import { apiError, apiSuccess } from "@/lib/api/response";
import { isSameOrigin } from "@/lib/security/request";
import { prisma } from "@/lib/database/prisma";
import { checkRateLimit, rateLimitKey } from "@/lib/security/rate-limit";
import {
  deleteProfileImage,
  profileImageUrl,
  saveProfileImage,
} from "@/lib/storage/local";
import { getApiUser } from "@/features/profiles/services/api-auth";
import { validateImageFile } from "@/features/profiles/services/uploads";
export async function POST(r: Request) {
  if (!isSameOrigin(r))
    return apiError("INVALID_ORIGIN", "Request origin is not allowed", 403);
  const u = await getApiUser();
  if (!u) return apiError("UNAUTHORIZED", "Authentication required", 401);
  if (!checkRateLimit(rateLimitKey(r, "avatar", u.id), 10, 3600000).allowed)
    return apiError("RATE_LIMITED", "Too many uploads", 429);
  const data = await r.formData();
  const file = data.get("file");
  if (!(file instanceof File))
    return apiError("FILE_REQUIRED", "Choose an image", 400);
  try {
    await validateImageFile(file, "avatar");
    const p = await prisma.profile.upsert({
      where: { userId: u.id },
      create: { userId: u.id },
      update: {},
    });
    const old = p.profilePhoto;
    const key = await saveProfileImage("avatar", file);
    await prisma.profile.update({
      where: { id: p.id },
      data: { profilePhoto: key },
    });
    await deleteProfileImage(old);
    return apiSuccess({ url: profileImageUrl(key) });
  } catch (e) {
    const code = e instanceof Error ? e.message : "UPLOAD_FAILED";
    return apiError(
      code,
      "The avatar could not be uploaded",
      code === "IMAGE_TOO_LARGE" ? 413 : 422,
    );
  }
}
export async function DELETE() {
  const u = await getApiUser();
  if (!u) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const p = await prisma.profile.findUnique({ where: { userId: u.id } });
  if (p) {
    await prisma.profile.update({
      where: { id: p.id },
      data: { profilePhoto: null },
    });
    await deleteProfileImage(p.profilePhoto);
  }
  return apiSuccess({ removed: true });
}

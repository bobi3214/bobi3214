import { apiError, apiSuccess } from "@/lib/api/response";
import { privacySchema } from "@/features/profiles/schemas/profile";
import { getApiUser } from "@/features/profiles/services/api-auth";
import { privateProfile } from "@/features/profiles/services/profile-service";
import { updatePrivacy } from "@/features/profiles/services/updates";
export async function GET() {
  const u = await getApiUser();
  if (!u) return apiError("UNAUTHORIZED", "Authentication required", 401);
  return apiSuccess((await privateProfile(u.id))?.profile?.privacy);
}
export async function PATCH(r: Request) {
  const u = await getApiUser();
  if (!u) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const p = privacySchema.safeParse(await r.json().catch(() => null));
  if (!p.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid privacy settings",
      422,
      p.error.flatten(),
    );
  return apiSuccess(await updatePrivacy(u.id, p.data));
}

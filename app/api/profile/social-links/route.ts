import { apiError, apiSuccess } from "@/lib/api/response";
import { socialLinksSchema } from "@/features/profiles/schemas/profile";
import { getApiUser } from "@/features/profiles/services/api-auth";
import { privateProfile } from "@/features/profiles/services/profile-service";
import { updateSocialLinks } from "@/features/profiles/services/updates";
export async function GET() {
  const u = await getApiUser();
  if (!u) return apiError("UNAUTHORIZED", "Authentication required", 401);
  return apiSuccess((await privateProfile(u.id))?.profile?.socialLinks ?? []);
}
export async function PUT(r: Request) {
  const u = await getApiUser();
  if (!u) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const p = socialLinksSchema.safeParse(await r.json().catch(() => null));
  if (!p.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid social links",
      422,
      p.error.flatten(),
    );
  await updateSocialLinks(u.id, p.data);
  return apiSuccess({ updated: true });
}

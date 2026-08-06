import { apiError, apiSuccess } from "@/lib/api/response";
import { preferencesSchema } from "@/features/profiles/schemas/profile";
import { getApiUser } from "@/features/profiles/services/api-auth";
import { privateProfile } from "@/features/profiles/services/profile-service";
import { updatePreferences } from "@/features/profiles/services/updates";
export async function GET() {
  const u = await getApiUser();
  if (!u) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const p = await privateProfile(u.id);
  return apiSuccess({
    travel: p?.profile?.travelPreference,
    hosting: p?.profile?.hostPreference,
    availability: p?.profile && {
      status: p.profile.availability,
      note: p.profile.availabilityNote,
      startDate: p.profile.availableFrom,
      endDate: p.profile.availableUntil,
    },
  });
}
export async function PATCH(r: Request) {
  const u = await getApiUser();
  if (!u) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const p = preferencesSchema.safeParse(await r.json().catch(() => null));
  if (!p.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid preferences",
      422,
      p.error.flatten(),
    );
  try {
    await updatePreferences(u.id, u.role, p.data);
    return apiSuccess({ updated: true });
  } catch (e) {
    if (e instanceof Error && e.message === "HOST_ROLE_REQUIRED")
      return apiError(
        "FORBIDDEN",
        "Host preferences require the host role",
        403,
      );
    return apiError("UPDATE_FAILED", "Preferences could not be updated", 500);
  }
}

import { apiError, apiSuccess } from "@/lib/api/response";
import { profileUpdateSchema } from "@/features/profiles/schemas/profile";
import { getApiUser } from "@/features/profiles/services/api-auth";
import {
  isUsernameConflict,
  privateProfile,
} from "@/features/profiles/services/profile-service";
import { updateGeneralProfile } from "@/features/profiles/services/updates";
export async function GET() {
  const user = await getApiUser();
  if (!user) return apiError("UNAUTHORIZED", "Authentication required", 401);
  return apiSuccess(await privateProfile(user.id));
}
export async function PATCH(request: Request) {
  const user = await getApiUser();
  if (!user) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const parsed = profileUpdateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Please correct the highlighted fields",
      422,
      parsed.error.flatten(),
    );
  try {
    await updateGeneralProfile(user.id, parsed.data);
    return apiSuccess(await privateProfile(user.id));
  } catch (error) {
    if (isUsernameConflict(error))
      return apiError("USERNAME_TAKEN", "That username is already in use", 409);
    return apiError("UPDATE_FAILED", "Profile could not be updated", 500);
  }
}

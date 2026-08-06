import { apiError, apiSuccess } from "@/lib/api/response";
import { auth } from "@/auth";
import { publicProfile } from "@/features/profiles/services/profile-service";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ username: string }> },
) {
  const { username } = await params;
  const s = await auth();
  const profile = await publicProfile(
    username.toLowerCase(),
    s?.user ? { id: s.user.id, role: s.user.role } : null,
  );
  if (!profile)
    return apiError("PROFILE_UNAVAILABLE", "Profile is unavailable", 404);
  return apiSuccess(profile);
}

import { apiError, apiSuccess } from "@/lib/api/response";
import { getApiUser } from "@/features/profiles/services/api-auth";
import { disconnectGoogleAccount } from "@/features/auth/services/connected-accounts";

export async function DELETE() {
  const user = await getApiUser();
  if (!user) return apiError("UNAUTHORIZED", "Authentication required", 401);
  try {
    return apiSuccess(await disconnectGoogleAccount(user.id));
  } catch (error) {
    if (error instanceof Error && error.message === "ACCOUNT_NOT_CONNECTED")
      return apiError("NOT_CONNECTED", "Google is not connected", 404);
    if (error instanceof Error && error.message === "ONLY_LOGIN_METHOD")
      return apiError(
        "ONLY_LOGIN_METHOD",
        "Set and verify a password before disconnecting your only login method",
        409,
      );
    return apiError(
      "DISCONNECT_FAILED",
      "Google could not be disconnected",
      500,
    );
  }
}

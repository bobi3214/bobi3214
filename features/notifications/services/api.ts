import { apiError } from "@/lib/api/response";
import { getCurrentUser } from "@/lib/auth/current-user";
export async function getNotificationActor() {
  const user = await getCurrentUser();
  return user?.status === "ACTIVE" && !user.deletedAt && user.emailVerified
    ? user
    : null;
}
export function notificationFailure(error: unknown) {
  if (process.env.NODE_ENV === "development")
    console.error("[notifications]", {
      type: error instanceof Error ? error.name : "UnknownError",
    });
  return apiError(
    "NOTIFICATION_FAILED",
    "The notification request could not be processed",
    500,
  );
}

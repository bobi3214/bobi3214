import { apiError, apiSuccess } from "@/lib/api/response";
import { getCurrentUser } from "@/lib/auth/current-user";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { createTripReminders } from "@/features/notifications/services/notification-service";
export async function POST() {
  const actor = await getCurrentUser();
  if (
    !actor ||
    actor.role !== "ADMIN" ||
    actor.status !== "ACTIVE" ||
    actor.deletedAt
  )
    return apiError("FORBIDDEN", "Administrator access required", 403);
  if (!checkRateLimit(`notification-reminders:${actor.id}`, 2, 60_000).allowed)
    return apiError(
      "RATE_LIMITED",
      "Reminder generation was recently run",
      429,
    );
  return apiSuccess({ created: await createTripReminders() });
}

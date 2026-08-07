import { apiError, apiSuccess } from "@/lib/api/response";
import { notificationPreferenceSchema } from "@/features/notifications/schemas/notification";
import {
  getPreferences,
  updatePreferences,
} from "@/features/notifications/repositories/notification-repository";
import { getNotificationActor } from "@/features/notifications/services/api";
export async function GET() {
  const actor = await getNotificationActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  return apiSuccess(await getPreferences(actor.id));
}
export async function PATCH(request: Request) {
  const actor = await getNotificationActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const parsed = notificationPreferenceSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid notification preferences",
      400,
      parsed.error.flatten(),
    );
  return apiSuccess(await updatePreferences(actor.id, parsed.data));
}

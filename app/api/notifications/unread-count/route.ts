import { apiError, apiSuccess } from "@/lib/api/response";
import { countUnread } from "@/features/notifications/repositories/notification-repository";
import { getNotificationActor } from "@/features/notifications/services/api";
export async function GET() {
  const actor = await getNotificationActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  return apiSuccess({ count: await countUnread(actor.id) });
}

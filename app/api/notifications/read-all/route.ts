import { apiError, apiSuccess } from "@/lib/api/response";
import { readAll } from "@/features/notifications/repositories/notification-repository";
import { getNotificationActor } from "@/features/notifications/services/api";
import { emitUserEvent } from "@/lib/socket/hub";
import { SOCKET_EVENTS } from "@/lib/socket/events";
export async function PATCH() {
  const actor = await getNotificationActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const result = await readAll(actor.id);
  emitUserEvent(actor.id, SOCKET_EVENTS.NOTIFICATION_READ_ALL, {});
  emitUserEvent(actor.id, SOCKET_EVENTS.NOTIFICATION_COUNT, { count: 0 });
  return apiSuccess({ updated: result.count });
}

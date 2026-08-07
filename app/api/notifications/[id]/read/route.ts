import { apiError, apiSuccess } from "@/lib/api/response";
import {
  readOne,
  countUnread,
} from "@/features/notifications/repositories/notification-repository";
import { getNotificationActor } from "@/features/notifications/services/api";
import { emitUserEvent } from "@/lib/socket/hub";
import { SOCKET_EVENTS } from "@/lib/socket/events";
export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const actor = await getNotificationActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const notification = await readOne(actor.id, (await params).id);
  if (!notification)
    return apiError("NOT_FOUND", "Notification not found", 404);
  const count = await countUnread(actor.id);
  emitUserEvent(actor.id, SOCKET_EVENTS.NOTIFICATION_READ, {
    id: notification.id,
  });
  emitUserEvent(actor.id, SOCKET_EVENTS.NOTIFICATION_COUNT, { count });
  return apiSuccess(notification);
}

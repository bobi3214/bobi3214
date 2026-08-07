import { apiError, apiSuccess } from "@/lib/api/response";
import {
  countUnread,
  deleteOne,
} from "@/features/notifications/repositories/notification-repository";
import { getNotificationActor } from "@/features/notifications/services/api";
import { SOCKET_EVENTS } from "@/lib/socket/events";
import { emitUserEvent } from "@/lib/socket/hub";
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const actor = await getNotificationActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const result = await deleteOne(actor.id, (await params).id);
  if (!result.count)
    return apiError("NOT_FOUND", "Notification not found", 404);
  emitUserEvent(actor.id, SOCKET_EVENTS.NOTIFICATION_COUNT, {
    count: await countUnread(actor.id),
  });
  return apiSuccess({ deleted: true });
}

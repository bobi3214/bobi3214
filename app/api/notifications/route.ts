import { apiError } from "@/lib/api/response";
import { notificationListSchema } from "@/features/notifications/schemas/notification";
import { findNotifications } from "@/features/notifications/repositories/notification-repository";
import {
  getNotificationActor,
  notificationFailure,
} from "@/features/notifications/services/api";
import { paginationMeta } from "@/features/notifications/services/policy";
export async function GET(request: Request) {
  const actor = await getNotificationActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const parsed = notificationListSchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid notification filters",
      400,
      parsed.error.flatten(),
    );
  try {
    const result = await findNotifications(actor.id, parsed.data);
    return Response.json({
      success: true,
      data: result.data,
      meta: paginationMeta(
        parsed.data.page,
        parsed.data.pageSize,
        result.total,
      ),
    });
  } catch (error) {
    return notificationFailure(error);
  }
}

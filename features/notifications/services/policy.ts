import type { NotificationType } from "@/generated/prisma/enums";

export type NotificationCategory =
  "stay" | "message" | "host" | "trip" | "review" | "system";
export function notificationCategory(
  type: NotificationType,
): NotificationCategory {
  if (
    [
      "BOOKING_REQUEST",
      "BOOKING_UPDATE",
      "STAY_REQUEST_CREATED",
      "STAY_REQUEST_APPROVED",
      "STAY_REQUEST_DECLINED",
      "STAY_REQUEST_CANCELLED",
    ].includes(type)
  )
    return "stay";
  if (["NEW_MESSAGE", "MESSAGE_RECEIVED"].includes(type)) return "message";
  if (type.startsWith("HOST_APPLICATION")) return "host";
  if (
    [
      "TRIP_REMINDER",
      "TRIP_UPCOMING",
      "TRIP_CANCELLED",
      "TRIP_COMPLETED",
    ].includes(type)
  )
    return "trip";
  if (["REVIEW_REMINDER", "REVIEW_RECEIVED"].includes(type)) return "review";
  return "system";
}
export function categoryEnabled(
  preference: Record<string, boolean>,
  category: NotificationCategory,
) {
  if (!preference.inAppEnabled) return false;
  return (
    preference[
      `${category === "stay" ? "stayRequest" : category}Notifications`
    ] ?? preference.systemNotifications
  );
}
export const ownsNotification = (recipientId: string, actorId: string) =>
  recipientId === actorId;
export const paginationMeta = (
  page: number,
  pageSize: number,
  total: number,
) => ({ page, pageSize, total, totalPages: Math.ceil(total / pageSize) });

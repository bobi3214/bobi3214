import { z } from "zod";
import { NotificationType } from "@/generated/prisma/enums";

export const safeActionUrl = z
  .string()
  .max(500)
  .refine(
    (value) =>
      value.startsWith("/") &&
      !value.startsWith("//") &&
      !/[\u0000-\u001f]/.test(value),
    "Action URL must be an internal path",
  );
export const notificationListSchema = z.object({
  status: z.enum(["all", "unread", "read"]).default("all"),
  type: z.enum(NotificationType).optional(),
  category: z
    .enum(["all", "stay", "message", "host", "trip", "review", "system"])
    .default("all"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});
export const notificationPreferenceSchema = z.object({
  inAppEnabled: z.boolean(),
  emailEnabled: z.boolean(),
  stayRequestNotifications: z.boolean(),
  messageNotifications: z.boolean(),
  tripNotifications: z.boolean(),
  hostNotifications: z.boolean(),
  reviewNotifications: z.boolean(),
  systemNotifications: z.boolean(),
  emailStayRequests: z.boolean(),
  emailMessages: z.boolean(),
  emailTrips: z.boolean(),
  emailHostUpdates: z.boolean(),
  emailReviewReminders: z.boolean(),
});
export type NotificationListInput = z.infer<typeof notificationListSchema>;
export type NotificationPreferenceInput = z.infer<
  typeof notificationPreferenceSchema
>;

import "server-only";
import { NotificationType, type Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/database/prisma";
import { serverEnv } from "@/lib/env/server";
import { sendMail } from "@/lib/mail/mailer";
import { notificationEmail } from "@/lib/mail/templates";
import { SOCKET_EVENTS } from "@/lib/socket/events";
import { emitUserEvent } from "@/lib/socket/hub";
import { safeActionUrl } from "../schemas/notification";
import { notificationSelect } from "../repositories/notification-repository";
import {
  categoryEnabled,
  notificationCategory,
  type NotificationCategory,
} from "./policy";

type CreateNotificationInput = {
  recipientId: string;
  type: NotificationType;
  title: string;
  message: string;
  actionUrl?: string | null;
  relatedEntityType?: string;
  relatedEntityId?: string;
  stayRequestId?: string;
  tripId?: string;
  metadata?: Prisma.InputJsonValue;
  expiresAt?: Date;
  emailImportant?: boolean;
};
const emailPreferenceKey: Record<
  NotificationCategory,
  | "emailStayRequests"
  | "emailMessages"
  | "emailHostUpdates"
  | "emailTrips"
  | "emailReviewReminders"
  | null
> = {
  stay: "emailStayRequests",
  message: "emailMessages",
  host: "emailHostUpdates",
  trip: "emailTrips",
  review: "emailReviewReminders",
  system: null,
};

export async function createNotification(input: CreateNotificationInput) {
  const actionUrl = input.actionUrl
    ? safeActionUrl.parse(input.actionUrl)
    : null;
  const preference = await prisma.notificationPreference.findUnique({
    where: { userId: input.recipientId },
  });
  const defaults = {
    inAppEnabled: true,
    stayRequestNotifications: true,
    messageNotifications: true,
    hostNotifications: true,
    tripNotifications: true,
    reviewNotifications: true,
    systemNotifications: true,
  };
  const category = notificationCategory(input.type);
  let notification = null;
  if (categoryEnabled(preference ?? defaults, category))
    notification = await prisma.notification.create({
      data: {
        recipientId: input.recipientId,
        type: input.type,
        title: input.title.slice(0, 160),
        message: input.message.slice(0, 500),
        url: actionUrl,
        relatedEntityType: input.relatedEntityType,
        relatedEntityId: input.relatedEntityId,
        stayRequestId: input.stayRequestId,
        tripId: input.tripId,
        metadata: input.metadata,
        expiresAt: input.expiresAt,
      },
      select: notificationSelect,
    });
  if (notification) emitCreatedNotification(input.recipientId, notification);
  if (input.emailImportant && (preference?.emailEnabled ?? true)) {
    const key = emailPreferenceKey[category];
    if (!key || preference?.[key] !== false) {
      const user = await prisma.user.findUnique({
        where: { id: input.recipientId },
        select: { email: true, name: true },
      });
      if (user) {
        const url = new URL(
          actionUrl ?? "/notifications",
          serverEnv.NEXT_PUBLIC_APP_URL,
        ).toString();
        await sendMail({
          to: user.email,
          ...notificationEmail(
            user.name ?? "Atithi member",
            input.title,
            input.message,
            url,
          ),
        }).catch(() => undefined);
      }
    }
  }
  return notification;
}
export async function createManyNotifications(
  inputs: CreateNotificationInput[],
) {
  return Promise.all(inputs.map((input) => createNotification(input)));
}

export function emitCreatedNotification(
  recipientId: string,
  notification: unknown,
) {
  emitUserEvent(recipientId, SOCKET_EVENTS.NOTIFICATION_NEW, notification);
  void prisma.notification
    .count({ where: { recipientId, isRead: false } })
    .then((count) =>
      emitUserEvent(recipientId, SOCKET_EVENTS.NOTIFICATION_COUNT, { count }),
    );
}
export async function emitNotificationsSince(
  recipientIds: string[],
  since: Date,
) {
  const notifications = await prisma.notification.findMany({
    where: { recipientId: { in: recipientIds }, createdAt: { gte: since } },
    select: {
      ...notificationSelect,
      recipientId: true,
      recipient: {
        select: { email: true, name: true, notificationPreference: true },
      },
    },
  });
  const important = new Set<NotificationType>([
    NotificationType.STAY_REQUEST_APPROVED,
    NotificationType.STAY_REQUEST_DECLINED,
    NotificationType.TRIP_CANCELLED,
    NotificationType.HOST_APPLICATION_APPROVED,
    NotificationType.HOST_APPLICATION_REJECTED,
    NotificationType.REVIEW_REMINDER,
  ]);
  for (const notification of notifications) {
    const category = notificationCategory(notification.type);
    const preference = notification.recipient.notificationPreference;
    const defaults = {
      inAppEnabled: true,
      stayRequestNotifications: true,
      messageNotifications: true,
      hostNotifications: true,
      tripNotifications: true,
      reviewNotifications: true,
      systemNotifications: true,
    };
    if (!categoryEnabled(preference ?? defaults, category)) {
      await prisma.notification.delete({ where: { id: notification.id } });
      continue;
    }
    emitCreatedNotification(notification.recipientId, notification);
    const emailKey = emailPreferenceKey[category];
    if (
      important.has(notification.type) &&
      (preference?.emailEnabled ?? true) &&
      (!emailKey || preference?.[emailKey] !== false)
    ) {
      const action = safeActionUrl.safeParse(
        notification.url ?? "/notifications",
      );
      const url = new URL(
        action.success ? action.data : "/notifications",
        serverEnv.NEXT_PUBLIC_APP_URL,
      ).toString();
      await sendMail({
        to: notification.recipient.email,
        ...notificationEmail(
          notification.recipient.name ?? "Atithi member",
          notification.title,
          notification.message,
          url,
        ),
      }).catch(() => undefined);
    }
  }
}

export async function createTripReminders(now = new Date()) {
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const inThreeDays = new Date(now);
  inThreeDays.setDate(inThreeDays.getDate() + 3);
  const trips = await prisma.trip.findMany({
    where: {
      status: "UPCOMING",
      arrivalDate: {
        gte: new Date(now.toISOString().slice(0, 10)),
        lte: inThreeDays,
      },
    },
    select: { id: true, travelerId: true, hostId: true, arrivalDate: true },
  });
  let created = 0;
  for (const trip of trips)
    for (const recipientId of [trip.travelerId, trip.hostId]) {
      const existing = await prisma.notification.findFirst({
        where: {
          recipientId,
          type: NotificationType.TRIP_UPCOMING,
          relatedEntityId: trip.id,
          createdAt: { gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) },
        },
        select: { id: true },
      });
      if (
        !existing &&
        (await createNotification({
          recipientId,
          type: NotificationType.TRIP_UPCOMING,
          title: "Upcoming Atithi stay",
          message: `Your stay begins ${trip.arrivalDate <= tomorrow ? "tomorrow" : "within three days"}.`,
          actionUrl: `/dashboard/trips/${trip.id}`,
          relatedEntityType: "Trip",
          relatedEntityId: trip.id,
          tripId: trip.id,
          emailImportant: true,
        }))
      )
        created++;
    }
  return created;
}

import "server-only";
import { NotificationType, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/database/prisma";
import type {
  NotificationListInput,
  NotificationPreferenceInput,
} from "../schemas/notification";
import { notificationCategory } from "../services/policy";

export const notificationSelect = {
  id: true,
  type: true,
  title: true,
  message: true,
  relatedEntityType: true,
  relatedEntityId: true,
  url: true,
  isRead: true,
  readAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.NotificationSelect;
const categoryTypes = (category: NotificationListInput["category"]) =>
  category === "all"
    ? undefined
    : Object.values(NotificationType).filter(
        (type) => notificationCategory(type) === category,
      );
export async function findNotifications(
  userId: string,
  input: NotificationListInput,
) {
  const types = categoryTypes(input.category);
  const where: Prisma.NotificationWhereInput = {
    recipientId: userId,
    ...(input.status === "unread"
      ? { isRead: false }
      : input.status === "read"
        ? { isRead: true }
        : {}),
    ...(input.type
      ? { type: input.type }
      : types
        ? { type: { in: types } }
        : {}),
  };
  const [data, total] = await prisma.$transaction([
    prisma.notification.findMany({
      where,
      select: notificationSelect,
      orderBy: { createdAt: "desc" },
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
    }),
    prisma.notification.count({ where }),
  ]);
  return { data, total };
}
export const countUnread = (userId: string) =>
  prisma.notification.count({ where: { recipientId: userId, isRead: false } });
export async function readOne(userId: string, id: string) {
  const current = await prisma.notification.findFirst({
    where: { id, recipientId: userId },
    select: { id: true, isRead: true, readAt: true },
  });
  if (!current) return null;
  return current.isRead
    ? current
    : prisma.notification.update({
        where: { id },
        data: { isRead: true, readAt: new Date() },
        select: notificationSelect,
      });
}
export const readAll = (userId: string) =>
  prisma.notification.updateMany({
    where: { recipientId: userId, isRead: false },
    data: { isRead: true, readAt: new Date() },
  });
export const deleteOne = (userId: string, id: string) =>
  prisma.notification.deleteMany({ where: { id, recipientId: userId } });
export const getPreferences = (userId: string) =>
  prisma.notificationPreference.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });
export const updatePreferences = (
  userId: string,
  data: NotificationPreferenceInput,
) =>
  prisma.notificationPreference.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  });

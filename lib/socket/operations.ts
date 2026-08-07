import { MessageType, NotificationType } from "@/generated/prisma/enums";
import type { CreateMessageInput } from "@/features/messaging/schemas/messaging";
import { socketPrisma } from "./database";
const selectMessage = {
  id: true,
  conversationId: true,
  senderId: true,
  type: true,
  content: true,
  mediaUrl: true,
  mediaStorageKey: true,
  createdAt: true,
  updatedAt: true,
  editedAt: true,
  deletedAt: true,
  reads: { select: { userId: true, readAt: true } },
} as const;
export async function socketMembership(userId: string, conversationId: string) {
  const participant = await socketPrisma.conversationParticipant.findFirst({
    where: {
      conversationId,
      userId,
      leftAt: null,
      user: { status: "ACTIVE", deletedAt: null, emailVerified: { not: null } },
    },
    select: { userId: true },
  });
  if (!participant) throw new Error("FORBIDDEN");
}
export async function socketParticipantIds(conversationId: string) {
  const participants = await socketPrisma.conversationParticipant.findMany({
    where: { conversationId, leftAt: null },
    select: { userId: true },
  });
  return participants.map(({ userId }) => userId);
}
export async function socketSendMessage(
  userId: string,
  conversationId: string,
  input: CreateMessageInput,
) {
  await socketMembership(userId, conversationId);
  return socketPrisma.$transaction(async (tx) => {
    const message = await tx.message.create({
      data: {
        conversationId,
        senderId: userId,
        type: input.type as MessageType,
        content: input.content,
        mediaStorageKey: input.imageKey,
        mediaUrl: input.imageKey ? `/api/uploads/${input.imageKey}` : undefined,
      },
      select: selectMessage,
    });
    await tx.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });
    const recipients = await tx.conversationParticipant.findMany({
      where: { conversationId, userId: { not: userId }, leftAt: null },
      select: {
        userId: true,
        user: { select: { notificationPreference: true } },
      },
    });
    const notifications = [];
    for (const recipient of recipients)
      if (
        recipient.user.notificationPreference?.inAppEnabled !== false &&
        recipient.user.notificationPreference?.messageNotifications !== false
      )
        notifications.push({
          recipientId: recipient.userId,
          notification: await tx.notification.create({
            data: {
              recipientId: recipient.userId,
              type: NotificationType.MESSAGE_RECEIVED,
              title: "New message",
              message:
                input.type === "IMAGE"
                  ? "Someone shared an image with you."
                  : "You received a new message.",
              url: `/messages/${conversationId}`,
              relatedEntityType: "Conversation",
              relatedEntityId: conversationId,
            },
            select: {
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
            },
          }),
        });
    return { message, notifications };
  });
}
export async function socketMarkRead(userId: string, conversationId: string) {
  await socketMembership(userId, conversationId);
  const unread = await socketPrisma.message.findMany({
    where: {
      conversationId,
      senderId: { not: userId },
      reads: { none: { userId } },
    },
    select: { id: true },
  });
  const readAt = new Date();
  if (unread.length)
    await socketPrisma.$transaction([
      socketPrisma.messageRead.createMany({
        data: unread.map(({ id }) => ({ messageId: id, userId, readAt })),
        skipDuplicates: true,
      }),
      socketPrisma.conversationParticipant.update({
        where: { conversationId_userId: { conversationId, userId } },
        data: { lastReadAt: readAt },
      }),
    ]);
  return {
    conversationId,
    userId,
    messageIds: unread.map(({ id }) => id),
    readAt,
  };
}

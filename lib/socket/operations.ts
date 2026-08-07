import { MessageType } from "@/generated/prisma/enums";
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
    return message;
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

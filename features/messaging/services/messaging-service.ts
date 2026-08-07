import "server-only";
import { MessageType, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/database/prisma";
import { emitConversationMessage, emitReadReceipt } from "@/lib/socket/hub";
import { emitCreatedNotification } from "@/features/notifications/services/notification-service";
import { notificationSelect } from "@/features/notifications/repositories/notification-repository";
import { NotificationType } from "@/generated/prisma/enums";
import type {
  CreateConversationInput,
  CreateMessageInput,
} from "../schemas/messaging";
import {
  cursorPage,
  directConversationKey,
  messagingEligibility,
} from "./policy";

export class MessagingError extends Error {
  constructor(
    public code: string,
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

const participantUser = {
  id: true,
  name: true,
  username: true,
  image: true,
  role: true,
  lastSeenAt: true,
} satisfies Prisma.UserSelect;
const messageSelect = {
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
} satisfies Prisma.MessageSelect;

export async function requireMessagingUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, status: true, deletedAt: true, emailVerified: true },
  });
  const eligibility = messagingEligibility(user);
  if (!eligibility.allowed)
    throw new MessagingError(
      eligibility.reason,
      "Messaging is unavailable for this account",
      eligibility.reason === "UNAUTHENTICATED" ? 401 : 403,
    );
  return user;
}

export async function requireMembership(
  userId: string,
  conversationId: string,
) {
  await requireMessagingUser(userId);
  const participant = await prisma.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId, userId } },
    select: { leftAt: true },
  });
  if (!participant || participant.leftAt)
    throw new MessagingError(
      "FORBIDDEN",
      "You cannot access this conversation",
      403,
    );
  return participant;
}

export async function createConversation(
  userId: string,
  input: CreateConversationInput,
) {
  await requireMessagingUser(userId);
  if (userId === input.recipientId)
    throw new MessagingError(
      "SELF_CONVERSATION",
      "You cannot message yourself",
      422,
    );
  const recipient = await prisma.user.findUnique({
    where: { id: input.recipientId },
    select: { id: true, status: true, deletedAt: true, emailVerified: true },
  });
  if (!messagingEligibility(recipient).allowed)
    throw new MessagingError(
      "RECIPIENT_UNAVAILABLE",
      "This member is unavailable",
      404,
    );
  let context = "direct";
  if (input.listingId) {
    const listing = await prisma.listing.findFirst({
      where: { id: input.listingId, deletedAt: null },
      select: { hostId: true },
    });
    if (!listing || listing.hostId !== input.recipientId)
      throw new MessagingError(
        "INVALID_CONTEXT",
        "Listing context is invalid",
        422,
      );
    context = `listing:${input.listingId}`;
  }
  if (input.stayRequestId) {
    const stay = await prisma.stayRequest.findUnique({
      where: { id: input.stayRequestId },
      select: { travelerId: true, hostId: true },
    });
    if (
      !stay ||
      ![stay.travelerId, stay.hostId].includes(userId) ||
      ![stay.travelerId, stay.hostId].includes(input.recipientId)
    )
      throw new MessagingError(
        "INVALID_CONTEXT",
        "Stay request context is invalid",
        422,
      );
    context = `stay:${input.stayRequestId}`;
  }
  if (input.tripId) {
    const trip = await prisma.trip.findUnique({
      where: { id: input.tripId },
      select: { travelerId: true, hostId: true },
    });
    if (
      !trip ||
      ![trip.travelerId, trip.hostId].includes(userId) ||
      ![trip.travelerId, trip.hostId].includes(input.recipientId)
    )
      throw new MessagingError(
        "INVALID_CONTEXT",
        "Trip context is invalid",
        422,
      );
    context = `trip:${input.tripId}`;
  }
  const directKey = directConversationKey(userId, input.recipientId, context);
  return prisma.conversation.upsert({
    where: { directKey },
    update: {},
    create: {
      directKey,
      listingId: input.listingId,
      stayRequestId: input.stayRequestId,
      tripId: input.tripId,
      participants: { create: [{ userId }, { userId: input.recipientId }] },
    },
    select: { id: true },
  });
}

export async function listConversations(userId: string, q = "") {
  await requireMessagingUser(userId);
  return prisma.conversation.findMany({
    where: {
      participants: { some: { userId, leftAt: null, archivedAt: null } },
      ...(q
        ? {
            OR: [
              {
                participants: {
                  some: {
                    userId: { not: userId },
                    user: {
                      OR: [
                        { name: { contains: q, mode: "insensitive" } },
                        { username: { contains: q, mode: "insensitive" } },
                      ],
                    },
                  },
                },
              },
              { listing: { title: { contains: q, mode: "insensitive" } } },
              {
                messages: {
                  some: {
                    content: { contains: q, mode: "insensitive" },
                    deletedAt: null,
                  },
                },
              },
            ],
          }
        : {}),
    },
    orderBy: { updatedAt: "desc" },
    take: 50,
    select: {
      id: true,
      updatedAt: true,
      listing: { select: { id: true, slug: true, title: true } },
      stayRequest: {
        select: {
          id: true,
          status: true,
          arrivalDate: true,
          departureDate: true,
        },
      },
      trip: { select: { id: true, status: true } },
      participants: {
        where: { userId: { not: userId } },
        select: { user: { select: participantUser } },
      },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: messageSelect,
      },
      _count: {
        select: {
          messages: {
            where: {
              senderId: { not: userId },
              deletedAt: null,
              reads: { none: { userId } },
            },
          },
        },
      },
    },
  });
}

export async function getConversation(userId: string, id: string) {
  await requireMembership(userId, id);
  return prisma.conversation.findUnique({
    where: { id },
    select: {
      id: true,
      updatedAt: true,
      listing: { select: { id: true, slug: true, title: true } },
      stayRequest: {
        select: {
          id: true,
          status: true,
          arrivalDate: true,
          departureDate: true,
        },
      },
      trip: { select: { id: true, status: true } },
      participants: { select: { user: { select: participantUser } } },
    },
  });
}

export async function listMessages(
  userId: string,
  conversationId: string,
  cursor: string | undefined,
  limit: number,
) {
  await requireMembership(userId, conversationId);
  const rows = await prisma.message.findMany({
    where: { conversationId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    select: messageSelect,
  });
  const { page, nextCursor } = cursorPage(rows, limit);
  return { data: page.reverse(), nextCursor };
}

export async function sendMessage(
  userId: string,
  conversationId: string,
  input: CreateMessageInput,
) {
  await requireMembership(userId, conversationId);
  const result = await prisma.$transaction(async (tx) => {
    const created = await tx.message.create({
      data: {
        conversationId,
        senderId: userId,
        type: input.type as MessageType,
        content: input.content,
        mediaStorageKey: input.imageKey,
        mediaUrl: input.imageKey ? `/api/uploads/${input.imageKey}` : undefined,
      },
      select: messageSelect,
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
    const notifications: {
      recipientId: string;
      notification: Prisma.NotificationGetPayload<{
        select: typeof notificationSelect;
      }>;
    }[] = [];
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
            select: notificationSelect,
          }),
        });
    return { message: created, notifications };
  });
  emitConversationMessage(conversationId, result.message);
  result.notifications.forEach(({ recipientId, notification }) =>
    emitCreatedNotification(recipientId, notification),
  );
  return result.message;
}

export async function markConversationRead(
  userId: string,
  conversationId: string,
) {
  await requireMembership(userId, conversationId);
  const unread = await prisma.message.findMany({
    where: {
      conversationId,
      senderId: { not: userId },
      reads: { none: { userId } },
    },
    select: { id: true },
  });
  const readAt = new Date();
  if (unread.length)
    await prisma.$transaction([
      prisma.messageRead.createMany({
        data: unread.map(({ id }) => ({ messageId: id, userId, readAt })),
        skipDuplicates: true,
      }),
      prisma.conversationParticipant.update({
        where: { conversationId_userId: { conversationId, userId } },
        data: { lastReadAt: readAt },
      }),
    ]);
  const receipt = {
    conversationId,
    userId,
    messageIds: unread.map(({ id }) => id),
    readAt,
  };
  emitReadReceipt(conversationId, receipt);
  return receipt;
}

export async function editMessage(
  userId: string,
  messageId: string,
  content: string,
) {
  const message = await prisma.message.findUnique({
    where: { id: messageId },
    select: {
      senderId: true,
      conversationId: true,
      type: true,
      deletedAt: true,
    },
  });
  if (
    !message ||
    message.senderId !== userId ||
    message.type !== "TEXT" ||
    message.deletedAt
  )
    throw new MessagingError("FORBIDDEN", "This message cannot be edited", 403);
  await requireMembership(userId, message.conversationId);
  return prisma.message.update({
    where: { id: messageId },
    data: { content, editedAt: new Date() },
    select: messageSelect,
  });
}

export async function deleteMessage(userId: string, messageId: string) {
  const message = await prisma.message.findUnique({
    where: { id: messageId },
    select: { senderId: true, conversationId: true },
  });
  if (!message || message.senderId !== userId)
    throw new MessagingError(
      "FORBIDDEN",
      "You can delete only your own messages",
      403,
    );
  await requireMembership(userId, message.conversationId);
  return prisma.message.update({
    where: { id: messageId },
    data: {
      content: null,
      mediaUrl: null,
      mediaStorageKey: null,
      deletedAt: new Date(),
    },
    select: messageSelect,
  });
}

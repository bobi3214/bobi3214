import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import {
  messageSchema,
  typingSchema,
} from "@/features/messaging/schemas/messaging";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { isAllowedSocketOrigin } from "@/lib/security/request";
import { authenticateSocket } from "./auth";
import { SOCKET_EVENTS, type Ack } from "./events";
import { registerSocketServer } from "./hub";
import { connectPresence, disconnectPresence, isOnline } from "./presence";
import { conversationRoom, userRoom } from "./rooms";
import { socketPrisma } from "./database";
import {
  socketMarkRead,
  socketMembership,
  socketParticipantIds,
  socketSendMessage,
} from "./operations";

const typingTimers = new Map<string, ReturnType<typeof setTimeout>>();
export function initializeSocketServer(server: HttpServer) {
  const io = new Server(server, {
    path: "/socket.io",
    cors: { origin: process.env.NEXT_PUBLIC_APP_URL, credentials: true },
    allowRequest: (request, callback) =>
      callback(null, isAllowedSocketOrigin(request.headers.origin)),
    maxHttpBufferSize: 1_000_000,
  });
  registerSocketServer(io);
  io.use(async (socket, next) => {
    try {
      const user = await authenticateSocket(socket.request.headers);
      if (!user) return next(new Error("unauthorized"));
      socket.data.userId = user.id;
      next();
    } catch {
      next(new Error("unauthorized"));
    }
  });
  io.on("connection", (socket) => {
    const userId = String(socket.data.userId);
    socket.join(userRoom(userId));
    if (connectPresence(userId))
      io.emit(SOCKET_EVENTS.PRESENCE_UPDATE, { userId, online: true });
    socket.on(
      SOCKET_EVENTS.CONVERSATION_JOIN,
      async (conversationId: unknown, ack?: Ack) => {
        if (!checkRateLimit(`socket:join:${userId}`, 30, 60_000).allowed)
          return ack?.({ ok: false, error: "Please slow down" });
        if (
          typeof conversationId !== "string" ||
          !/^[a-z0-9]{20,32}$/i.test(conversationId)
        )
          return ack?.({ ok: false, error: "Invalid conversation" });
        try {
          await socketMembership(userId, conversationId);
          await socket.join(conversationRoom(conversationId));
          for (const participantId of await socketParticipantIds(
            conversationId,
          ))
            if (participantId !== userId)
              socket.emit(SOCKET_EVENTS.PRESENCE_UPDATE, {
                userId: participantId,
                online: isOnline(participantId),
              });
          ack?.({ ok: true, data: { conversationId } });
        } catch {
          ack?.({ ok: false, error: "Conversation access denied" });
        }
      },
    );
    socket.on(SOCKET_EVENTS.CONVERSATION_LEAVE, (conversationId: unknown) => {
      if (typeof conversationId === "string")
        socket.leave(conversationRoom(conversationId));
    });
    socket.on(
      SOCKET_EVENTS.MESSAGE_SEND,
      async (payload: unknown, ack?: Ack) => {
        if (!checkRateLimit(`socket:message:${userId}`, 60, 60_000).allowed)
          return ack?.({ ok: false, error: "Please slow down" });
        const parsed = messageSchema.safeParse(
          typeof payload === "object" && payload ? payload : null,
        );
        const conversationId =
          typeof payload === "object" && payload && "conversationId" in payload
            ? String(payload.conversationId)
            : "";
        if (!parsed.success || !conversationId)
          return ack?.({ ok: false, error: "Invalid message" });
        try {
          const result = await socketSendMessage(
            userId,
            conversationId,
            parsed.data,
          );
          io.to(conversationRoom(conversationId)).emit(
            SOCKET_EVENTS.MESSAGE_NEW,
            result.message,
          );
          for (const { recipientId, notification } of result.notifications) {
            io.to(userRoom(recipientId)).emit(
              SOCKET_EVENTS.NOTIFICATION_NEW,
              notification,
            );
            const count = await socketPrisma.notification.count({
              where: { recipientId, isRead: false },
            });
            io.to(userRoom(recipientId)).emit(
              SOCKET_EVENTS.NOTIFICATION_COUNT,
              { count },
            );
          }
          ack?.({ ok: true, data: result.message });
        } catch {
          ack?.({ ok: false, error: "Message could not be sent" });
        }
      },
    );
    socket.on(
      SOCKET_EVENTS.MESSAGE_READ,
      async (conversationId: unknown, ack?: Ack) => {
        if (!checkRateLimit(`socket:join:${userId}`, 30, 60_000).allowed)
          return ack?.({ ok: false, error: "Please slow down" });
        if (
          typeof conversationId !== "string" ||
          !/^[a-z0-9]{20,32}$/i.test(conversationId)
        )
          return ack?.({ ok: false, error: "Invalid conversation" });
        try {
          const receipt = await socketMarkRead(userId, conversationId);
          io.to(conversationRoom(conversationId)).emit(
            SOCKET_EVENTS.MESSAGE_READ,
            receipt,
          );
          ack?.({ ok: true, data: receipt });
        } catch {
          ack?.({ ok: false, error: "Read receipt failed" });
        }
      },
    );
    for (const [event, typing] of [
      [SOCKET_EVENTS.TYPING_START, true],
      [SOCKET_EVENTS.TYPING_STOP, false],
    ] as const)
      socket.on(event, async (payload: unknown) => {
        if (!checkRateLimit(`socket:typing:${userId}`, 120, 60_000).allowed)
          return;
        const parsed = typingSchema.safeParse(
          typeof payload === "object" && payload ? payload : { typing },
        );
        const conversationId =
          typeof payload === "object" && payload && "conversationId" in payload
            ? String(payload.conversationId)
            : "";
        if (!parsed.success || !conversationId) return;
        try {
          await socketMembership(userId, conversationId);
          const key = `${conversationId}:${userId}`;
          const current = typingTimers.get(key);
          if (current) clearTimeout(current);
          socket
            .to(conversationRoom(conversationId))
            .emit(event, { conversationId, userId });
          if (typing)
            typingTimers.set(
              key,
              setTimeout(() => {
                socket
                  .to(conversationRoom(conversationId))
                  .emit(SOCKET_EVENTS.TYPING_STOP, { conversationId, userId });
                typingTimers.delete(key);
              }, 5000),
            );
          else typingTimers.delete(key);
        } catch {
          /* unauthorized typing is ignored */
        }
      });
    socket.on("disconnect", async () => {
      if (await disconnectPresence(userId))
        io.emit(SOCKET_EVENTS.PRESENCE_UPDATE, {
          userId,
          online: false,
          lastSeenAt: new Date(),
        });
    });
  });
  return io;
}

import type { Server } from "socket.io";
import { SOCKET_EVENTS } from "./events";
import { conversationRoom, userRoom } from "./rooms";

declare global {
  var atithiSocketServer: Server | undefined;
}
export const registerSocketServer = (io: Server) => {
  globalThis.atithiSocketServer = io;
};
export const emitConversationMessage = (
  conversationId: string,
  message: unknown,
) =>
  globalThis.atithiSocketServer
    ?.to(conversationRoom(conversationId))
    .emit(SOCKET_EVENTS.MESSAGE_NEW, message);
export const emitReadReceipt = (conversationId: string, receipt: unknown) =>
  globalThis.atithiSocketServer
    ?.to(conversationRoom(conversationId))
    .emit(SOCKET_EVENTS.MESSAGE_READ, receipt);
export const emitTyping = (
  conversationId: string,
  userId: string,
  typing: boolean,
) =>
  globalThis.atithiSocketServer
    ?.to(conversationRoom(conversationId))
    .emit(typing ? SOCKET_EVENTS.TYPING_START : SOCKET_EVENTS.TYPING_STOP, {
      conversationId,
      userId,
    });
export const emitUserEvent = (
  userId: string,
  event: string,
  payload: unknown,
) => globalThis.atithiSocketServer?.to(userRoom(userId)).emit(event, payload);

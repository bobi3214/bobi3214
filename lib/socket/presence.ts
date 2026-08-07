import { socketPrisma } from "./database";

const connections = new Map<string, number>();
export function connectPresence(userId: string) {
  const count = (connections.get(userId) ?? 0) + 1;
  connections.set(userId, count);
  return count === 1;
}
export async function disconnectPresence(userId: string) {
  const count = Math.max(0, (connections.get(userId) ?? 1) - 1);
  if (count) {
    connections.set(userId, count);
    return false;
  }
  connections.delete(userId);
  await socketPrisma.user
    .update({ where: { id: userId }, data: { lastSeenAt: new Date() } })
    .catch(() => undefined);
  return true;
}
export const isOnline = (userId: string) => (connections.get(userId) ?? 0) > 0;

import { UserStatus } from "@/generated/prisma/enums";

type MessagingUser = {
  status: UserStatus;
  deletedAt: Date | null;
  emailVerified: Date | null;
};
export function messagingEligibility(user: MessagingUser | null) {
  if (!user) return { allowed: false as const, reason: "UNAUTHENTICATED" };
  if (user.deletedAt) return { allowed: false as const, reason: "DELETED" };
  if (user.status === UserStatus.SUSPENDED)
    return { allowed: false as const, reason: "SUSPENDED" };
  if (user.status === UserStatus.DEACTIVATED)
    return { allowed: false as const, reason: "DEACTIVATED" };
  if (user.status !== UserStatus.ACTIVE || !user.emailVerified)
    return { allowed: false as const, reason: "UNVERIFIED" };
  return { allowed: true as const };
}

export const isConversationMember = (
  participantIds: readonly string[],
  userId: string,
) => participantIds.includes(userId);
export const directConversationKey = (
  firstId: string,
  secondId: string,
  context = "direct",
) => `${[firstId, secondId].sort().join(":")}:${context}`;
export const canDeleteMessage = (senderId: string | null, actorId: string) =>
  senderId === actorId;
export function cursorPage<T extends { id: string }>(rows: T[], limit: number) {
  const hasMore = rows.length > limit;
  const page = hasMore ? rows.slice(0, limit) : rows;
  return { page, nextCursor: hasMore ? (page.at(-1)?.id ?? null) : null };
}
export const isUnreadMessage = (
  senderId: string | null,
  viewerId: string,
  readerIds: readonly string[],
  deletedAt: Date | null,
) => !deletedAt && senderId !== viewerId && !readerIds.includes(viewerId);

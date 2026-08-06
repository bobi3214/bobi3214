import { UserStatus } from "@/generated/prisma/enums";

export type LinkDecision =
  | { allowed: true }
  | {
      allowed: false;
      reason:
        | "AUTHENTICATION_REQUIRED"
        | "EMAIL_MISMATCH"
        | "EMAIL_UNVERIFIED"
        | "ACCOUNT_BLOCKED"
        | "PROVIDER_ACCOUNT_IN_USE";
    };

export function evaluateGoogleLink({
  sessionUserId,
  sessionEmail,
  googleEmail,
  googleEmailVerified,
  user,
  providerAccountOwnerId,
}: {
  sessionUserId?: string | null;
  sessionEmail?: string | null;
  googleEmail?: string | null;
  googleEmailVerified: boolean;
  user: {
    id: string;
    email: string;
    emailVerified: Date | null;
    status: UserStatus;
    deletedAt: Date | null;
  } | null;
  providerAccountOwnerId?: string | null;
}): LinkDecision {
  if (!sessionUserId || !user || user.id !== sessionUserId)
    return { allowed: false, reason: "AUTHENTICATION_REQUIRED" };
  if (
    user.deletedAt ||
    user.status === UserStatus.SUSPENDED ||
    user.status === UserStatus.DEACTIVATED
  )
    return { allowed: false, reason: "ACCOUNT_BLOCKED" };
  if (
    !user.emailVerified ||
    user.status !== UserStatus.ACTIVE ||
    !googleEmailVerified
  )
    return { allowed: false, reason: "EMAIL_UNVERIFIED" };
  const expected = user.email.trim().toLowerCase();
  if (
    !sessionEmail ||
    !googleEmail ||
    sessionEmail.trim().toLowerCase() !== expected ||
    googleEmail.trim().toLowerCase() !== expected
  )
    return { allowed: false, reason: "EMAIL_MISMATCH" };
  if (providerAccountOwnerId && providerAccountOwnerId !== user.id)
    return { allowed: false, reason: "PROVIDER_ACCOUNT_IN_USE" };
  return { allowed: true };
}

export function canDisconnectProvider({
  hasVerifiedPassword,
  providerAccountCount,
}: {
  hasVerifiedPassword: boolean;
  providerAccountCount: number;
}) {
  return hasVerifiedPassword || providerAccountCount > 1;
}

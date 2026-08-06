import { UserStatus } from "@/generated/prisma/enums";

export type CredentialsAccount = {
  status: UserStatus;
  deletedAt: Date | null;
  emailVerified: Date | null;
};

export function canCreateCredentialsSession(user: CredentialsAccount) {
  if (
    user.deletedAt ||
    user.status === UserStatus.SUSPENDED ||
    user.status === UserStatus.DEACTIVATED
  )
    return false;
  if (user.status === UserStatus.PENDING_VERIFICATION) return true;
  return user.status === UserStatus.ACTIVE && Boolean(user.emailVerified);
}

export function credentialsAccountReason(
  user: CredentialsAccount | null,
  hasPasswordHash: boolean,
) {
  if (!user || !hasPasswordHash) return "ACCOUNT_OR_PASSWORD_UNAVAILABLE";
  if (user.deletedAt) return "SOFT_DELETED";
  if (user.status === UserStatus.SUSPENDED) return "SUSPENDED";
  if (user.status === UserStatus.DEACTIVATED) return "DEACTIVATED";
  if (user.status === UserStatus.ACTIVE && !user.emailVerified)
    return "ACTIVE_EMAIL_UNVERIFIED";
  return "ALLOWED";
}

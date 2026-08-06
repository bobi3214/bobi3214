import { UserStatus } from "@/generated/prisma/enums";

type StoredOAuthUser = { status: UserStatus; deletedAt: Date | null };

export function isBlockedOAuthUser(user: StoredOAuthUser) {
  return (
    Boolean(user.deletedAt) ||
    user.status === UserStatus.SUSPENDED ||
    user.status === UserStatus.DEACTIVATED
  );
}

export function canGoogleSignIn({
  email,
  providerEmailVerified,
  storedUser,
}: {
  email: string | null | undefined;
  providerEmailVerified: boolean;
  storedUser: StoredOAuthUser | null;
}) {
  if (!email || !providerEmailVerified) return false;
  return !storedUser || !isBlockedOAuthUser(storedUser);
}

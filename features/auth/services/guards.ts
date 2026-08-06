import { UserStatus } from "@/generated/prisma/enums";

export function isEligibleForAuthentication(user: {
  status: UserStatus;
  deletedAt: Date | null;
}) {
  return (
    !user.deletedAt &&
    user.status !== UserStatus.SUSPENDED &&
    user.status !== UserStatus.DEACTIVATED
  );
}

export function tokenState(
  token: { usedAt: Date | null; expiresAt: Date },
  now = new Date(),
) {
  if (token.usedAt) return "used" as const;
  if (token.expiresAt <= now) return "expired" as const;
  return "valid" as const;
}

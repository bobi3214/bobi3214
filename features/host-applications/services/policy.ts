import {
  HostApplicationStatus,
  UserRole,
  UserStatus,
} from "@/generated/prisma/enums";

type Applicant = {
  role: UserRole;
  status: UserStatus;
  deletedAt: Date | null;
  emailVerified: Date | null;
};

export function applicationEligibility(user: Applicant | null) {
  if (!user) return { allowed: false as const, reason: "UNAUTHENTICATED" };
  if (user.deletedAt) return { allowed: false as const, reason: "DELETED" };
  if (user.status === UserStatus.SUSPENDED)
    return { allowed: false as const, reason: "SUSPENDED" };
  if (user.status === UserStatus.DEACTIVATED)
    return { allowed: false as const, reason: "DEACTIVATED" };
  if (!user.emailVerified || user.status === UserStatus.PENDING_VERIFICATION)
    return { allowed: false as const, reason: "UNVERIFIED" };
  if (user.role === UserRole.HOST)
    return { allowed: false as const, reason: "ALREADY_HOST" };
  if (user.role === UserRole.ADMIN)
    return { allowed: false as const, reason: "ADMIN_NOT_REQUIRED" };
  return { allowed: true as const };
}

export const canEditApplication = (status: HostApplicationStatus) =>
  status === HostApplicationStatus.DRAFT ||
  status === HostApplicationStatus.REJECTED ||
  status === HostApplicationStatus.WITHDRAWN;

export const canReviewApplication = (status: HostApplicationStatus) =>
  status === HostApplicationStatus.SUBMITTED ||
  status === HostApplicationStatus.UNDER_REVIEW;

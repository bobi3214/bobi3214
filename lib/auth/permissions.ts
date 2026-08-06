import { UserRole, UserStatus } from "@/generated/prisma/enums";

export function hasRole(role: UserRole, allowed: readonly UserRole[]) {
  return allowed.includes(role);
}
export const isAdmin = (role: UserRole) => role === UserRole.ADMIN;
export const isHost = (role: UserRole) =>
  role === UserRole.HOST || role === UserRole.ADMIN;
export const canAccessDashboard = (
  status: UserStatus,
  emailVerified: Date | null,
) => status === UserStatus.ACTIVE && Boolean(emailVerified);
export const isAccountBlocked = (status: UserStatus, deletedAt: Date | null) =>
  Boolean(deletedAt) ||
  status === UserStatus.SUSPENDED ||
  status === UserStatus.DEACTIVATED;

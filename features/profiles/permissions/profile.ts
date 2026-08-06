import {
  ProfileVisibility,
  UserRole,
  UserStatus,
} from "@/generated/prisma/enums";

export const canEditProfile = (
  actorId: string,
  ownerId: string,
  role: UserRole,
) => actorId === ownerId || role === UserRole.ADMIN;
export const canEditHostingPreferences = (role: UserRole) =>
  role === UserRole.HOST || role === UserRole.ADMIN;
export const isPublicProfileAvailable = (
  status: UserStatus,
  deletedAt: Date | null,
) => status === UserStatus.ACTIVE && !deletedAt;
export const canSeeVisibility = (
  visibility: ProfileVisibility,
  authenticated: boolean,
  owner = false,
  admin = false,
) =>
  owner ||
  admin ||
  visibility === ProfileVisibility.PUBLIC ||
  (visibility === ProfileVisibility.MEMBERS_ONLY && authenticated);

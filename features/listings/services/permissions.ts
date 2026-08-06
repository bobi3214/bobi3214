import { UserRole } from "@/generated/prisma/enums";
export const canManageListing = (
  actor: { id: string; role: UserRole },
  hostId: string,
) => actor.role === UserRole.ADMIN || actor.id === hostId;

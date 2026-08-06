import "server-only";
import { auth } from "@/auth";
import { UserRole, UserStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/database/prisma";

export async function getListingManager() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, role: true, status: true, deletedAt: true },
  });
  return user &&
    !user.deletedAt &&
    user.status === UserStatus.ACTIVE &&
    (user.role === UserRole.HOST || user.role === UserRole.ADMIN)
    ? user
    : null;
}

export { canManageListing } from "./permissions";

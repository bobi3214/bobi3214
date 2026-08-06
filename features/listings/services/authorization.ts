import "server-only";
import { auth } from "@/auth";
import { UserRole, UserStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/database/prisma";

export async function getListingManagerAccess() {
  const session = await auth();
  if (!session?.user?.id) return { kind: "unauthenticated" as const };
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, role: true, status: true, deletedAt: true },
  });
  if (
    !user ||
    user.deletedAt ||
    user.status !== UserStatus.ACTIVE ||
    (user.role !== UserRole.HOST && user.role !== UserRole.ADMIN)
  )
    return { kind: "forbidden" as const };
  return { kind: "allowed" as const, user };
}

export { canManageListing } from "./permissions";
